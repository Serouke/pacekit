import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

const all = ['dev', 'test', 'prod'];
const buildPath = /^(src\/|website\/|scripts\/|e2e\/|test\/|\.github\/|package(-lock)?\.json$|(?:playwright|eslint)\.config\.js$)/;

export function plan({ event, branch, base, tag, files, force, pages, target }) {
  const manual = event === 'workflow_dispatch';
  const main = branch === 'master' && !tag && event !== 'pull_request';
  const release = event === 'push' && Boolean(tag);
  if (release && !/^v\d+\.\d+\.\d+$/.test(tag)) {
    throw new Error('Expected vMAJOR.MINOR.PATCH');
  }
  const build = manual || release || event === 'schedule' || force ||
    files === null || files.some(file => buildPath.test(file));
  let targets = [];
  if (build) {
    if (release) targets = ['prod'];
    else if (manual && main) targets = target === 'all' ? all : all.filter(t => t === target);
    else if (event === 'pull_request' && base === 'master') targets = ['test'];
    else if (event === 'push' && main) targets = ['dev', 'test'];
    else if (event === 'push' && /^(develop$|(?:feature|fix)\/.+)/.test(branch)) targets = ['dev'];
  }
  return {
    build, targets, release,
    publish: build && main && pages && (manual || event === 'push'),
  };
}

function changedFiles(event, payload) {
  let range;
  if (event === 'pull_request') {
    range = payload.pull_request.base.sha + '...' + payload.pull_request.head.sha;
  } else if (event === 'push' && !/^0+$/.test(payload.before)) {
    range = payload.before + '..' + payload.after;
  } else {
    return null; // No previous commit on a new branch.
  }
  try {
    return execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', range, '--'],
      { encoding: 'utf8' }).split('\0').filter(Boolean);
  } catch {
    // The old commit may no longer be reachable after a force-push.
    return null;
  }
}

if (import.meta.main) {
  const env = process.env;
  const event = env.GITHUB_EVENT_NAME;
  const payload = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
  const result = plan({
    event,
    branch: env.GITHUB_HEAD_REF || env.GITHUB_REF_NAME,
    base: env.GITHUB_BASE_REF,
    tag: env.GITHUB_REF_TYPE === 'tag' ? env.GITHUB_REF_NAME : '',
    files: changedFiles(event, payload),
    force: env.FORCE_BUILD === 'true',
    pages: env.PUBLISH_PAGES === 'true',
    target: env.TARGET || 'all',
  });
  for (const [name, value] of Object.entries(result)) {
    appendFileSync(env.GITHUB_OUTPUT, name + '=' + JSON.stringify(value) + '\n');
  }
  appendFileSync(env.GITHUB_STEP_SUMMARY, '### План запуска\n\n' +
    '- Сборка — ' + (result.build ? 'да' : 'пропущена по путям') + '\n' +
    '- Имитация деплоя — ' + (result.targets.join(', ') || 'нет') + '\n' +
    '- GitHub Pages — ' + (result.publish ? 'да' : 'нет') + '\n');
}
