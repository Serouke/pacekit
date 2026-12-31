export function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const pad = (value) => String(value).padStart(2, '0');
  return [hours, pad(minutes), pad(seconds % 60)].join(':');
}

export function racePlan(km, hours, minutes, seconds, step = 1) {
  if (!Number.isFinite(km) || km < 0.1 || km > 100) {
    throw new RangeError('Укажите дистанцию от 0,1 до 100 км.');
  }
  if (![hours, minutes, seconds].every(Number.isInteger) ||
      hours < 0 || hours > 23 || minutes < 0 || minutes > 59 ||
      seconds < 0 || seconds > 59) {
    throw new RangeError('Проверьте время. Часы от 0 до 23, минуты и секунды от 0 до 59.');
  }
  const total = hours * 3600 + minutes * 60 + seconds;
  if (total < 1) throw new RangeError('Укажите время больше нуля.');
  if (![1, 5, 10].includes(step)) throw new RangeError('Недопустимый шаг.');

  const pace = total / km;
  const rows = [];
  // Округляем только время на отметке, чтобы финиш совпал с целью.
  for (let mark = step; mark < km; mark += step) {
    rows.push({ km: mark, time: formatTime(Math.round(mark * pace)) });
  }
  rows.push({ km, time: formatTime(total) });
  const rounded = Math.round(pace);
  return {
    pace: Math.floor(rounded / 60) + ':' + String(rounded % 60).padStart(2, '0'),
    speed: 3600 / pace,
    rows,
  };
}
