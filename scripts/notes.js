import { execFileSync } from 'node:child_process';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

const tag = process.env.GITHUB_REF_NAME;
const isRelease = value => /^v\d+\.\d+\.\d+$/.test(value);
if (!isRelease(tag) || git('rev-parse', tag + '^{commit}') !== git('rev-parse', 'HEAD')) {
  throw new Error('Expected a release tag pointing at HEAD');
}
const previous = git('tag', '--merged', 'HEAD', '--sort=-version:refname')
  .split('\n').find(value => isRelease(value) && value !== tag);
const range = previous ? previous + '..HEAD' : 'HEAD';
const commits = git('log', '--format=%H%x09%s', range);
const repo = process.env.GITHUB_SERVER_URL + '/' + process.env.GITHUB_REPOSITORY;
console.log('## Изменения ' + (previous ? 'после ' + previous : 'в первом выпуске') + '\n');
for (const line of commits.split('\n').filter(Boolean)) {
  const sha = line.slice(0, 40);
  const subject = line.slice(41).replaceAll('`', 'ˋ');
  console.log('- [' + sha.slice(0, 7) + '](' + repo + '/commit/' + sha + ') `' + subject + '`');
}
if (!commits) console.log('Новых коммитов нет.');
if (previous) console.log('\n[Сравнить версии](' + repo + '/compare/' + previous + '...' + tag + ')');
