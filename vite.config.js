import { defineConfig, loadEnv } from "vite";
import { localShow } from "./server/local.js";
import handler from "./api/show.js";

function hostedApi(req, res, next) {
  if (req.url !== "/api/show") return next();
  (async () => {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 64000) throw Error("Request too large");
    }
    req.body = JSON.parse(body);
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    await handler(req, res);
  })().catch(() => {
    res.statusCode = 400;
    res.end('{"error":"Invalid request"}');
  });
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of [
    "VITE_FIREBASE_DATABASE_URL",
    "FIREBASE_SERVICE_ACCOUNT_JSON",
  ])
    if (env[key]) process.env[key] = env[key];
  const attach = (server) => {
    server.middlewares.use(
      env.VITE_FIREBASE_DATABASE_URL ? hostedApi : localShow(),
    );
  };
  return {
    plugins: [
      {
        name: "rehearsal-server",
        configureServer: attach,
        configurePreviewServer: attach,
      },
    ],
  };
});
