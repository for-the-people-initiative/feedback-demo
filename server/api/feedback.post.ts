import { createClient } from '@libsql/client';

let _tursoClient: ReturnType<typeof createClient> | null = null;

function getTursoClient() {
  if (!_tursoClient) {
    const config = useRuntimeConfig();
    _tursoClient = createClient({
      url: config.tursoUrl,
      authToken: config.tursoToken,
    });
  }
  return _tursoClient;
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (!body.type || !['bug', 'suggestion', 'question'].includes(body.type)) {
    throw createError({ statusCode: 400, message: 'Invalid feedback type' });
  }
  if (!body.title || body.title.trim().length === 0) {
    throw createError({ statusCode: 400, message: 'Title is required' });
  }

  const id = crypto.randomUUID();

  const feedback = {
    id,
    type: body.type,
    title: body.title.trim(),
    body: body.body?.trim() || null,
    status: 'new',
    user_id: body.metadata?.user_id || null,
    user_email: body.metadata?.user_email || null,
    page_url: body.metadata?.page_url || null,
    route: body.metadata?.route || null,
    user_agent: body.metadata?.user_agent || null,
    viewport: body.metadata?.viewport || null,
    console_errors: body.metadata?.console_errors ? JSON.stringify(body.metadata.console_errors) : null,
    app_version: body.metadata?.app_version || null,
    screenshot_base64: body.metadata?.screenshot || null,
  };

  // Save to Turso
  try {
    const client = getTursoClient();
    await client.execute({
      sql: `INSERT INTO feedback (id, type, title, body, status, user_id, user_email, page_url, route, user_agent, viewport, console_errors, app_version, screenshot_base64)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        feedback.id, feedback.type, feedback.title, feedback.body, feedback.status,
        feedback.user_id, feedback.user_email, feedback.page_url, feedback.route,
        feedback.user_agent, feedback.viewport, feedback.console_errors,
        feedback.app_version, feedback.screenshot_base64,
      ],
    });
  } catch (e: any) {
    console.error('[Feedback] Turso save failed:', e.message);
  }

  return { success: true, id };
});
