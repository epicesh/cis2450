import { initialShow, change } from "../src/show.js";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
} from "node:fs";
const file = ".stagehand/rehearsal-demo.json";
export function localShow() {
  let show = existsSync(file) ? JSON.parse(readFileSync(file)) : initialShow();
  const listeners = new Set(),
    pollers = new Set();
  return async (req, res, next) => {
    if (req.method === "GET" && req.url.split("?")[0] === "/api/snapshot") {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Type", "application/json");
      const revision = new URL(req.url, "http://localhost").searchParams.get(
        "revision",
      );
      if (String(show.revision) !== revision) {
        res.end(JSON.stringify(show));
        return;
      }
      const finish = () => {
        clearTimeout(timer);
        pollers.delete(finish);
        res.end(JSON.stringify(show));
      };
      const timer = setTimeout(finish, 15000);
      pollers.add(finish);
      res.on("close", () => {
        clearTimeout(timer);
        pollers.delete(finish);
      });
      return;
    }
    if (req.url !== "/api/live") return next();
    if (req.method === "GET") {
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-store",
      });
      res.write("data: " + JSON.stringify(show) + "\n\n");
      listeners.add(res);
      req.on("close", () => listeners.delete(res));
      return;
    }
    try {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 64000) throw Error("Request too large");
      }
      const { action, role } = JSON.parse(body),
        updated = change(show, action, role);
      mkdirSync(".stagehand", { recursive: true });
      writeFileSync(file + ".tmp", JSON.stringify(updated));
      renameSync(file + ".tmp", file);
      show = updated;
      for (const finish of pollers) finish();
      for (const client of listeners)
        client.write("data: " + JSON.stringify(show) + "\n\n");
      res.end(JSON.stringify({ show }));
    } catch (e) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: e.message }));
    }
  };
}
