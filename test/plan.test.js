import assert from 'node:assert/strict';
import test from 'node:test';
import { plan } from '../scripts/plan.js';

const push = { event: 'push', branch: 'master', files: ['src/app.js'], pages: true };

test('README не запускает сборку, FORCE_BUILD отменяет фильтр', () => {
  const readme = { ...push, files: ['README.md'] };
  assert.deepEqual(plan(readme), { build: false, targets: [], release: false, publish: false });
  assert.equal(plan({ ...readme, force: true }).build, true);
});

test('Для обычных веток нет контура, у feature есть dev', () => {
  assert.deepEqual(plan({ ...push, branch: 'misc' }).targets, []);
  assert.deepEqual(plan({ ...push, branch: 'feature/speed' }).targets, ['dev']);
  assert.equal(plan({ ...push, branch: 'feature/speed' }).publish, false);
});

test('В master публикацией управляет настройка Pages', () => {
  assert.deepEqual(plan(push).targets, ['dev', 'test']);
  assert.equal(plan({ ...push, files: ['website/docs/intro.md'] }).publish, true);
  assert.equal(plan({ ...push, pages: false }).publish, false);
});

test('Pull Request в master выбирает test и не публикует Pages', () => {
  const pr = plan({ ...push, event: 'pull_request', branch: 'feature/demo', base: 'master' });
  assert.deepEqual(pr.targets, ['test']);
  assert.equal(pr.publish, false);
});

test('Расписание всегда собирает приложение без публикации', () => {
  assert.deepEqual(plan({ ...push, event: 'schedule', files: [] }),
    { build: true, targets: [], release: false, publish: false });
});

test('Из master вручную доступны все контуры и выбор одного', () => {
  const manual = { ...push, event: 'workflow_dispatch', target: 'all' };
  assert.deepEqual(plan(manual).targets, ['dev', 'test', 'prod']);
  assert.deepEqual(plan({ ...manual, target: 'test' }).targets, ['test']);
  assert.deepEqual(plan({ ...manual, branch: 'feature/test', target: 'prod' }).targets, []);
});

test('Только корректный тег создаёт релиз', () => {
  assert.deepEqual(plan({ ...push, files: [], tag: 'v1.2.3' }),
    { build: true, targets: ['prod'], release: true, publish: false });
  assert.throws(() => plan({ ...push, tag: 'v1.0.beta' }));
});
