import { appendFileSync } from 'node:fs';

function code(value) {
  return '`' + value.replaceAll('\\', '\\\\').replaceAll('`', '\\`') + '`';
}

export function message(env) {
  const url = env.GITHUB_SERVER_URL + '/' + env.GITHUB_REPOSITORY + '/actions/runs/' + env.GITHUB_RUN_ID;
  return [
    '*PaceKit* ' + (env.FAILED === 'true' ? '❌ Ошибка' : '✅ Готово'),
    'Ветка или тег — ' + code(env.GITHUB_REF_NAME),
    'Версия — ' + code(env.VERSION || env.GITHUB_SHA.slice(0, 7)),
    'Сборка — ' + code(env.BUILD),
    'Имитация деплоя — ' + code(env.SIMULATE),
    'Pages — ' + code(env.PAGES),
    'Релиз — ' + code(env.RELEASE),
    '[Открыть запуск](' + url + ')',
  ].join('\n');
}

export async function notify(env, send = fetch) {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chat = env.TELEGRAM_CHAT_ID;
  if (!token && !chat) return false;
  if (!token || !chat) throw new Error('Telegram requires both secrets');
  const response = await send('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text: message(env), parse_mode: 'MarkdownV2' }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => { throw new Error('Telegram request failed'); });
  if (!response.ok || !(await response.json()).ok) {
    throw new Error('Telegram rejected notification (HTTP ' + response.status + ')');
  }
  return true;
}

if (import.meta.main) {
  const env = process.env;
  appendFileSync(env.GITHUB_STEP_SUMMARY, message(env) + '\n\n');
  const sent = await notify(env);
  const status = sent ? 'Telegram — отправлено' : 'Telegram — пропуск, секреты не заданы';
  appendFileSync(env.GITHUB_STEP_SUMMARY, status + '\n');
  console.log(status);
}
