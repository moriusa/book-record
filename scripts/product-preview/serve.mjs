// Serve only this standalone preview, never the worktree or other .blog data.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const preview = new URL("../../.blog/product-preview/index.html", import.meta.url);
createServer((request, response) => {
  if (request.url.split("?")[0] !== "/" || !["GET","HEAD"].includes(request.method)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(readFileSync(preview));
}).listen(4317, "127.0.0.1", () => console.log("http://127.0.0.1:4317/"));
