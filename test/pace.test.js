import assert from 'node:assert/strict';
import test from 'node:test';
import { formatTime, racePlan } from '../src/pace.js';

test('10 км за 50 минут дают темп 5:00 и скорость 12 км/ч', () => {
  const plan = racePlan(10, 0, 50, 0);
  assert.equal(plan.pace, '5:00');
  assert.equal(plan.speed, 12);
  assert.equal(plan.rows.length, 10);
  assert.deepEqual(plan.rows.at(-1), { km: 10, time: '0:50:00' });
});

test('Шаг 5 км и неполный последний отрезок', () => {
  assert.deepEqual(racePlan(12.5, 1, 2, 30, 5).rows, [
    { km: 5, time: '0:25:00' },
    { km: 10, time: '0:50:00' },
    { km: 12.5, time: '1:02:30' },
  ]);
});

test('Округление на полумарафоне не накапливается', () => {
  const { rows } = racePlan(21.0975, 2, 0, 0);
  assert.equal(rows[19].time, '1:53:45');
  assert.equal(rows.at(-1).time, '2:00:00');
});

test('Для дистанции короче шага остаётся финиш', () => {
  assert.deepEqual(racePlan(0.4, 0, 1, 20, 10).rows, [{ km: 0.4, time: '0:01:20' }]);
});

test('Округление темпа переносит секунды в минуты', () => {
  assert.equal(racePlan(5, 0, 24, 59).pace, '5:00');
  assert.equal(formatTime(3601), '1:00:01');
});

test('Некорректные дистанции отклоняются', () => {
  for (const km of [0, -2, Infinity, NaN, 101]) {
    assert.throws(() => racePlan(km, 1, 0, 0), RangeError);
  }
});

test('Время и шаг проходят проверку до расчёта', () => {
  for (const args of [[0, 0, 0], [1, 60, 0], [-1, 0, 0], [0, 1, 60], [0.5, 1, 2], [1, 0, 0, 0]]) {
    assert.throws(() => racePlan(10, ...args), RangeError);
  }
});

test('Finish is listed once when distance equals step', () => {
  const { rows } = racePlan(5, 0, 25, 0, 5);
  assert.deepEqual(rows, [{ km: 5, time: '0:25:00' }]);
});
