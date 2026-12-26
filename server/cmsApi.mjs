import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { inquiryFields, invalidPublication, publicListings } from '../src/domain/publication.mjs';

const dataDir = join(process.cwd(), ".data");
const dataPath = join(dataDir, "cms.json");
const maxBytes = 2_000_000;
let writes = Promise.resolve();

async function load() {
  try {
    return JSON.parse(await readFile(dataPath, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { listings: [], articles: [], inquiries: [], subscribers: [],
      contact: { phone: '+639171234567', email: 'hello@kuyabahay.com', whatsapp: '+639171234567', about: '' } };
  }
}

function send(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(data));
}

function isLocalRequest(request, write) {
  const address = request.socket.remoteAddress;
  if (address !== "127.0.0.1" && address !== "::1" && address !== "::ffff:127.0.0.1")
    return false;
  const host = request.headers.host;
  if (!host || !/^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(host))
    return false;
  if (!write) return true;
  const fetchSite = request.headers["sec-fetch-site"];
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;
  const origin = request.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).origin === `http://${host}`;
  } catch {
    return false;
  }
}

export async function handleCms(request, response, next) {
  const pathname = new URL(request.url || "/", "http://localhost").pathname;
  if (pathname.startsWith("/uploads/")) {
    if (!isLocalRequest(request, false)) {
      send(response, 403, { error: "Local preview only" });
      return true;
    }
    if (
      request.method !== "GET" ||
      !/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(pathname)
    ) {
      send(response, 404, { error: "Not found" });
      return true;
    }
    try {
      const file = await readFile(join(dataDir, pathname.slice(1)));
      response.writeHead(200, {
        "Content-Type": pathname.endsWith(".png")
          ? "image/png"
          : pathname.endsWith(".webp")
            ? "image/webp"
            : "image/jpeg",
        "Cache-Control": "public, max-age=3600",
      });
      response.end(file);
    } catch {
      send(response, 404, { error: "Not found" });
    }
    return true;
  }
  if (pathname === "/api/uploads") {
    if (!isLocalRequest(request, true)) {
      send(response, 403, { error: "Local preview only" });
      return true;
    }
    if (request.method !== "POST") {
      send(response, 405, { error: "Method not allowed" });
      return true;
    }
    try {
      const mime = request.headers["content-type"];
      const extension =
        mime === "image/png"
          ? "png"
          : mime === "image/webp"
            ? "webp"
            : mime === "image/jpeg"
              ? "jpg"
              : null;
      if (!extension) {
        send(response, 415, { error: "Use a JPG, PNG, or WebP image" });
        return true;
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > 8_000_000) {
          send(response, 413, { error: "Image must be under 8 MB" });
          return true;
        }
        chunks.push(chunk);
      }
      if (size === 0) {
        send(response, 400, { error: "Image is empty" });
        return true;
      }
      await mkdir(join(dataDir, "uploads"), { recursive: true });
      const name = `${randomUUID()}.${extension}`;
      await writeFile(join(dataDir, "uploads", name), Buffer.concat(chunks));
      send(response, 201, { url: `/uploads/${name}` });
      return true;
    } catch {
      send(response, 500, { error: "Image storage unavailable" });
      return true;
    }
  }
  const inquiry = pathname === '/api/inquiries' && request.method === 'POST';
  if (pathname !== "/api/cms" && !inquiry) {
    next?.();
    return false;
  }
  if (!isLocalRequest(request, request.method !== "GET")) {
    send(response, 403, { error: "Local preview only" });
    return true;
  }
  try {
    if (request.method === "GET") {
      const { revision = 1, ...data } = await load();
      if (request.headers['x-cms-view'] === 'admin') {
        response.setHeader('X-CMS-Revision', String(revision));
        send(response, 200, data);
      } else {
        send(response, 200, { listings: publicListings(data.listings), contact: data.contact,
          articles: data.articles.filter(article => article.status === 'published'), inquiries: [], subscribers: [] });
      }
      return true;
    }
    if (request.method === "PUT" || inquiry) {
      const chunks = [];
      let size = 0;
      for await (const part of request) {
        size += part.length;
        if (size > (inquiry ? 20_000 : maxBytes)) {
          send(response, 413, {
            error: "Content exceeds preview storage limit",
          });
          return true;
        }
        chunks.push(part);
      }
      const input = JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)),
      );
      if (!inquiry && (
        !input ||
        !Array.isArray(input.listings) ||
        !Array.isArray(input.articles) ||
        !Array.isArray(input.inquiries) ||
        !input.contact ||
        !Array.isArray(input.subscribers))
      ) {
        send(response, 400, { error: "Invalid CMS data" });
        return true;
      }
      // Serialize read-modify-write operations so simultaneous inquiries aren't lost.
      const write = writes.then(async () => {
        const current = await load();
        const revision = current.revision ?? 1;
        const data = inquiry ? current : input;
        if (inquiry) {
          const fields = inquiryFields(input, current.listings);
          if (!fields) return send(response, 400, { error: 'Invalid inquiry or unavailable property.' });
          data.inquiries.unshift({ ...fields, id: randomUUID(), status: 'new', createdAt: new Date().toISOString() });
        } else {
          if (Number(request.headers['x-cms-revision']) !== revision) return send(response, 409, { error: 'Content changed' });
          const error = invalidPublication(data.listings, current.listings);
          if (error) return send(response, 400, { error });
        }
        data.revision = revision + 1;
        await mkdir(dataDir, { recursive: true });
        const tempPath = `${dataPath}.${randomUUID()}.tmp`;
        try {
          await writeFile(tempPath, JSON.stringify(data, null, 2), { flag: 'wx' });
          await rename(tempPath, dataPath);
        } finally {
          await unlink(tempPath).catch((error) => {
            if (error.code !== 'ENOENT') throw error;
          });
        }
        send(response, inquiry ? 201 : 200, { ok: true });
      });
      writes = write.catch(() => {});
      await write;
      return true;
    }
    send(response, 405, { error: "Method not allowed" });
    return true;
  } catch (error) {
    send(response, 500, {
      error:
        error instanceof SyntaxError || error instanceof TypeError
          ? "Invalid JSON"
          : "CMS storage unavailable",
    });
    return true;
  }
}
