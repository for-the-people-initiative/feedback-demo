import { d as defineEventHandler, r as readBody, c as createError, u as useRuntimeConfig } from '../../nitro/nitro.mjs';
import { createClient } from '@libsql/client';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';

let _tursoClient = null;
function getTursoClient() {
  if (!_tursoClient) {
    const config = useRuntimeConfig();
    _tursoClient = createClient({
      url: config.tursoUrl,
      authToken: config.tursoToken
    });
  }
  return _tursoClient;
}
const feedback_post = defineEventHandler(async (event) => {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  const body = await readBody(event);
  if (!body.type || !["bug", "suggestion", "question"].includes(body.type)) {
    throw createError({ statusCode: 400, message: "Invalid feedback type" });
  }
  if (!body.title || body.title.trim().length === 0) {
    throw createError({ statusCode: 400, message: "Title is required" });
  }
  const id = crypto.randomUUID();
  const feedback = {
    id,
    type: body.type,
    title: body.title.trim(),
    body: ((_a = body.body) == null ? void 0 : _a.trim()) || null,
    status: "new",
    user_id: ((_b = body.metadata) == null ? void 0 : _b.user_id) || null,
    user_email: ((_c = body.metadata) == null ? void 0 : _c.user_email) || null,
    page_url: ((_d = body.metadata) == null ? void 0 : _d.page_url) || null,
    route: ((_e = body.metadata) == null ? void 0 : _e.route) || null,
    user_agent: ((_f = body.metadata) == null ? void 0 : _f.user_agent) || null,
    viewport: ((_g = body.metadata) == null ? void 0 : _g.viewport) || null,
    console_errors: ((_h = body.metadata) == null ? void 0 : _h.console_errors) ? JSON.stringify(body.metadata.console_errors) : null,
    app_version: ((_i = body.metadata) == null ? void 0 : _i.app_version) || null,
    screenshot_base64: ((_j = body.metadata) == null ? void 0 : _j.screenshot) || null
  };
  try {
    const client = getTursoClient();
    await client.execute({
      sql: `INSERT INTO feedback (id, type, title, body, status, user_id, user_email, page_url, route, user_agent, viewport, console_errors, app_version, screenshot_base64)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        feedback.id,
        feedback.type,
        feedback.title,
        feedback.body,
        feedback.status,
        feedback.user_id,
        feedback.user_email,
        feedback.page_url,
        feedback.route,
        feedback.user_agent,
        feedback.viewport,
        feedback.console_errors,
        feedback.app_version,
        feedback.screenshot_base64
      ]
    });
  } catch (e) {
    console.error("[Feedback] Turso save failed:", e.message);
  }
  return { success: true, id };
});

export { feedback_post as default };
//# sourceMappingURL=feedback.post.mjs.map
