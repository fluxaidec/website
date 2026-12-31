const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('sections');
function closeNav() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) closeNav();
});
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) closeNav();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeNav();
    menu.focus();
  }
});

document.querySelectorAll('.popup').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
});

const inspection = document.getElementById('inspect');
const checks = [
  ['Кузов', 'Измеряем толщину краски, сравниваем зазоры между деталями и осматриваем сварные швы. Отмечаем, где есть следы косметического ремонта и где возможны последствия серьёзного ДТП.'],
  ['Ходовая часть', 'Смотрим износ шин и тормозных дисков, на тест-драйве слушаем подвеску. На подъёмнике проверяем люфты, состояние амортизаторов, рычагов и шарниров.'],
  ['Двигатель', 'Просим продавца оставить двигатель холодным до встречи. Слушаем запуск, ищем следы утечек и подключаем сканер, чтобы прочитать ошибки и посмотреть параметры работы мотора.']
];
let section = 0;
function showPart(index) {
  section = (index + checks.length) % checks.length;
  document.getElementById('part-number').textContent = (section + 1) + ' / ' + checks.length;
  document.getElementById('part').textContent = checks[section][0];
  document.getElementById('description').textContent = checks[section][1];
}
document.querySelectorAll('[data-inspect]').forEach(button => {
  button.addEventListener('click', () => {
    showPart(Number(button.dataset.inspect));
    inspection.showModal();
  });
});
inspection.querySelectorAll('[data-dir]').forEach(button => {
  button.addEventListener('click', () => showPart(section + Number(button.dataset.dir)));
});

const popup = document.getElementById('request');
const form = document.getElementById('options');
const title = document.getElementById('request-title');
const stages = form.querySelectorAll('.stage');
const back = document.getElementById('previous');
const choices = Array.from(document.querySelectorAll('.rate'), (card, i) => {
  const name = card.querySelector('h3').textContent;
  const price = card.querySelector('button span').textContent;
  const label = document.createElement('label');
  const radio = document.createElement('input');
  const amount = document.createElement('span');
  radio.type = 'radio';
  radio.name = 'service';
  radio.value = String(i);
  amount.textContent = price;
  label.append(radio, name, amount);
  document.getElementById('service-list').append(label);
  return { name, price, radio };
});
let stage = 0;
function changeStep(index) {
  stage = index;
  stages.forEach((element, i) => element.hidden = i !== stage);
  document.getElementById('status').textContent = ['Шаг 1 из 2', 'Шаг 2 из 2', 'Демо · Предварительный расчёт'][stage];
  title.textContent = ['Какая услуга нужна?', 'Какой автомобиль?', 'Ваша заявка'][stage];
  back.hidden = stage === 0;
  document.getElementById('next').textContent = ['Дальше', 'Показать заявку', 'Готово'][stage];
  if (stage === 2) {
    const data = new FormData(form);
    const service = choices[data.get('service')];
    const fields = [service.name, data.get('body'), data.get('budget'), service.price];
    form.querySelectorAll('dd').forEach((value, i) => value.textContent = fields[i]);
  }
  popup.scrollTop = 0;
  title.focus({ preventScroll: true });
}
document.querySelectorAll('[data-start]').forEach(button => {
  button.addEventListener('click', () => {
    const service = button.dataset.start;
    choices[service || 1].radio.checked = true;
    popup.showModal();
    changeStep(service ? 1 : 0);
  });
});
back.addEventListener('click', () => changeStep(stage - 1));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (stage === 2) popup.close();
  else changeStep(stage + 1);
});
