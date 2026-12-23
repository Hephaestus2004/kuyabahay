import type { IncomingMessage, ServerResponse } from "node:http";
export declare function handleCms(
  request: IncomingMessage,
  response: ServerResponse,
  next?: () => void,
): Promise<boolean>;
