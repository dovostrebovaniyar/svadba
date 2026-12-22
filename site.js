{
// ===== Настройки =====
// Адрес веб-приложения Google Apps Script, которое заносит ответы в Google Таблицу
const FORM_URL = 'https://script.google.com/macros/s/AKfycbwWeeuirT1vCXmsjrTdR3orYyrVzXJOoNDGbT5FHj2Y0bLsU3g3Z3mIbIZ0-mZqrWH6/exec';
// Фото дресс-кода: положите 10 квадратных файлов в папку photos и впишите имена, например ['01.jpg', '02.jpg']
const PHOTOS = [];
const WEDDING = new Date('2027-06-12T16:00:00+03:00');
const ADDRESS = 'Санкт-Петербург, улица Писарева, 3а';
const FOOD = ['Нет', 'Не ем мясо', 'Не ем рыбу'];
const DRINKS = ['Вино белое', 'Вино красное', 'Шампанское', 'Водка', 'Виски', 'Что-то эдакое', 'Не буду пить'];

const $ = id => document.getElementById(id);

// Стрелка на первом экране
$('down').addEventListener('click', e => { e.preventDefault(); $('guests').scrollIntoView(); });

// Выбор карт
document.querySelectorAll('#maps a').forEach(a => { a.href = a.dataset.u + encodeURIComponent(ADDRESS); });
$('openmap').addEventListener('click', () => $('maps').showModal());
$('closemap').addEventListener('click', () => $('maps').close());
$('maps').addEventListener('click', e => { if (e.target === $('maps') || e.target.tagName === 'A') $('maps').close(); });

// Карусель
const GOWN = '<path d="M80 36c-1-9 13-9 12-18-1-8-13-8-14 0M80 36 40 56h80ZM57 56c1 14-2 22-1 32 10 0 16-8 24-12 8 4 14 12 24 12 1-10-2-18-1-32M56 88c2 20 7 32 6 46-5 48-26 98-40 146 20 11 30 1 44 9 16 8 30 4 44-3 12-4 18 4 30-5-14-50-36-99-42-147 0-15 5-28 6-46M62 134q18 7 36 0M70 150c-2 44-12 86-19 126M88 150c4 44 12 86 21 128"/>';
const SUIT = '<path d="M80 36c-1-9 13-9 12-18-1-8-13-8-14 0M80 36 58 54M80 36l24 18M58 54c-18 6-32 10-38 22-8 34-12 84-14 128l20 3c2-34 5-60 10-84 3 40 2 84-2 122 30 9 62 9 94 0-5-40-6-82-3-122 6 26 8 52 10 84l20-3c-2-46-6-94-14-128-6-12-22-16-37-22M58 54c0 40 10 74 22 100 13-26 23-60 24-100M58 54 44 94l14 6-8 10 30 44 30-44-8-10 14-6-12-40M80 154v94M80 68c-10-9-18-8-17 1s8 8 17-1c9-9 18-8 17 1s-8 8-17-1M42 196h22M98 196h22"/>';
const slides = $('slides');
const cards = PHOTOS.length
  ? PHOTOS.map((p, i) => `<img src="photos/${p}" alt="Пример дресс-кода ${i + 1}" loading="lazy">`)
  : Array.from({ length: 10 }, (_, i) => `<div class="ph"><svg class="line" viewBox="0 0 160 300" aria-hidden="true">${i % 4 < 2 ? GOWN : SUIT}</svg>Здесь будет фото ${i + 1}</div>`);
// Лента идёт по кругу: слева и справа от основного набора стоят его копии,
// а когда листание останавливается на копии, лента незаметно переходит на основной набор
const N = cards.length;
slides.innerHTML = cards.concat(cards, cards).join('');
const items = [...slides.children];
items.forEach((s, i) => { if (i < N || i >= 2 * N) s.setAttribute('aria-hidden', 'true'); });
const offset = i => { // насколько карточка i смещена от середины ленты
  const a = items[i].getBoundingClientRect(), b = slides.getBoundingClientRect();
  return a.left + a.width / 2 - b.left - b.width / 2;
};
const current = () => {
  const d = items.map((_, i) => Math.abs(offset(i)));
  return d.indexOf(Math.min(...d));
};
const center = (i, behavior) => slides.scrollTo({ left: slides.scrollLeft + offset(i), behavior });
const shift = by => slides.scrollTo({ left: slides.scrollLeft + by * (offset(N) - offset(0)), behavior: 'instant' });
const home = () => { const i = current(); if (i < N) shift(1); else if (i >= 2 * N) shift(-1); };
// При открытии сайта: на телефоне по центру второе фото, на компьютере среднее
const wide = matchMedia('(min-width:1000px) and (hover:hover) and (pointer:fine)').matches;
let active = N + (wide ? Math.ceil(N / 2) - 1 : 1), idle, touching = false, width = 0;
const show = () => { $('pos').textContent = `${active % N + 1} из ${N}`; };
const settle = () => {
  clearTimeout(idle);
  idle = setTimeout(() => {
    if (touching) return;
    home();
    active = current();
    show();
  }, 160);
};
const go = step => {
  let i = current() + step;
  if (i < 1 || i > 3 * N - 2) { home(); i = current() + step; }
  center(i, 'auto');
};
$('prev').addEventListener('click', () => go(-1));
$('next').addEventListener('click', () => go(1));
slides.addEventListener('scroll', () => { active = current(); show(); settle(); }, { passive: true });
slides.addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const e of ['touchend', 'touchcancel']) slides.addEventListener(e, () => { touching = false; settle(); }, { passive: true });
slides.addEventListener('keydown', e => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (step) { e.preventDefault(); go(step); }
});
// Держим то же фото по центру, когда меняется ширина окна
new ResizeObserver(() => {
  if (slides.clientWidth === width) return;
  width = slides.clientWidth;
  center(active, 'instant');
}).observe(slides);
show();

// Таймер
const plural = (n, [one, few, many]) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many;
};
const tick = () => {
  const s = Math.max(0, Math.floor((WEDDING - Date.now()) / 1000));
  $('timer').innerHTML = [
    [Math.floor(s / 86400), ['день', 'дня', 'дней']],
    [Math.floor(s / 3600) % 24, ['час', 'часа', 'часов']],
    [Math.floor(s / 60) % 60, ['минута', 'минуты', 'минут']],
    [s % 60, ['секунда', 'секунды', 'секунд']],
  ].map(([n, w]) => `<span><b>${String(n).padStart(2, '0')}</b>${plural(n, w)}</span>`).join('<i>:</i>');
};
tick();
setInterval(tick, 1000);

// Анкета
const options = (list, type, name) => list.map((t, i) =>
  `<label for="${name}${i}"><input type="${type}" name="${name}" id="${name}${i}" value="${t}">${t}</label>`).join('');
$('food').innerHTML = options(FOOD, 'radio', 'food');
$('drinks').innerHTML = options(DRINKS, 'checkbox', 'drinks');
const form = $('form');
form.addEventListener('change', () => { $('menu').hidden = $('no').checked; });
form.addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(form), status = $('status'), btn = form.querySelector('.btn');
  const yes = f.get('coming') === 'Да';
  const body = new URLSearchParams({
    name: f.get('name').trim(),
    coming: f.get('coming'),
    food: yes ? f.get('food') || '' : '',
    drinks: yes ? f.getAll('drinks').join(', ') : '',
    note: yes ? f.get('note').trim() : '',
  });
  if (!FORM_URL) {
    status.textContent = 'Анкета ещё не подключена к таблице, ответ не отправлен.';
    return;
  }
  btn.disabled = true;
  status.textContent = 'Отправляем…';
  try {
    const r = await fetch(FORM_URL, { method: 'POST', body });
    if (!r.ok || !(await r.json()).ok) throw new Error('not saved');
    form.reset();
    $('menu').hidden = false;
    status.textContent = yes ? 'Спасибо! Ждём вас 12 июня.' : 'Спасибо, что ответили. Нам будет вас не хватать.';
  } catch {
    status.textContent = 'Не получилось отправить. Проверьте интернет и попробуйте ещё раз.';
  }
  btn.disabled = false;
});
}
