import assert from 'node:assert/strict';
import test from 'node:test';
import { notify } from '../scripts/notify.js';

const env = {
  TELEGRAM_BOT_TOKEN: 'dummy', TELEGRAM_CHAT_ID: '101',
  GITHUB_SERVER_URL: 'https://github.com', GITHUB_REPOSITORY: 'example/pacekit',
  GITHUB_RUN_ID: '42', GITHUB_REF_NAME: 'feature/demo', VERSION: 'v1.0.0',
  FAILED: 'false', BUILD: 'success', SIMULATE: 'success', PAGES: 'skipped', RELEASE: 'skipped',
};

test('Telegram получает MarkdownV2 со статусом, версией и ссылкой', async () => {
  const sent = await notify(env, async (url, options) => {
    assert.equal(url, 'https://api.telegram.org/botdummy/sendMessage');
    assert.equal(options.method, 'POST');
    const body = JSON.parse(options.body);
    assert.equal(body.chat_id, '101');
    assert.equal(body.parse_mode, 'MarkdownV2');
    assert.match(body.text, /✅ Готово/);
    assert.match(body.text, /v1\.0\.0/);
    assert.match(body.text, /actions\/runs\/42/);
    return Response.json({ ok: true });
  });
  assert.equal(sent, true);
});

test('Без секретов сообщение пропускается, ошибка API не замалчивается', async () => {
  assert.equal(await notify({}, () => assert.fail('Unexpected request')), false);
  await assert.rejects(() => notify(env, async () => Response.json({ ok: false }, { status: 403 })), /403/);
});
