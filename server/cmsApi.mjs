import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

const dataDir = join(process.cwd(), ".data");
const dataPath = join(dataDir, "cms.json");
const maxBytes = 2_000_000;

function send(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(data));
}

export async function handleCms(request, response, next) {
  const pathname = new URL(request.url || "/", "http://localhost").pathname;
  if (pathname.startsWith("/uploads/")) {
    if (
      request.method !== "GET" ||
      !/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(pathname)
    ) {
      send(response, 404, { error: "Not found" });
      return true;
    }
    try {
      const { readFile } = await import("node:fs/promises");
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
  if (pathname === "/api/uploads" && request.method === "POST") {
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
  if (pathname !== "/api/cms") {
    next?.();
    return false;
  }
  try {
    if (request.method === "GET") {
      try {
        send(response, 200, JSON.parse(await readFile(dataPath, "utf8")));
      } catch (error) {
        if (error.code === "ENOENT")
          send(response, 404, { error: "Not initialized" });
        else throw error;
      }
      return true;
    }
    if (request.method === "PUT") {
      let raw = "";
      for await (const part of request) {
        raw += part;
        if (raw.length > maxBytes) {
          send(response, 413, {
            error: "Content exceeds preview storage limit",
          });
          return true;
        }
      }
      const data = JSON.parse(raw);
      if (
        !data ||
        !Array.isArray(data.listings) ||
        !Array.isArray(data.articles) ||
        !Array.isArray(data.inquiries) ||
        !data.contact ||
        !Array.isArray(data.subscribers)
      ) {
        send(response, 400, { error: "Invalid CMS data" });
        return true;
      }
      await mkdir(dataDir, { recursive: true });
      const tempPath = `${dataPath}.tmp`;
      await writeFile(tempPath, JSON.stringify(data, null, 2));
      await rename(tempPath, dataPath);
      send(response, 200, { ok: true });
      return true;
    }
    send(response, 405, { error: "Method not allowed" });
    return true;
  } catch (error) {
    send(response, 500, {
      error:
        error instanceof SyntaxError
          ? "Invalid JSON"
          : "CMS storage unavailable",
    });
    return true;
  }
}
