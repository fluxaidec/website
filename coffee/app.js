(() => {
  const root = document.querySelector('.brew');
  const sheet = root.querySelector('.sheet');
  const heading = sheet.querySelector('h2');
  const content = sheet.querySelector('#contents');
  const cart = [];
  const milk = ['Обычное', 'Овсяное', 'Кокосовое'];
  const rub = amount => amount + ' ₽';
  const total = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const notice = '<p class="hint">Демо кофейни. Заказ никуда не отправится, оплата не нужна.</p>';
  const addMore = '<button class="subtle" data-menu>Ещё напиток</button>';
  let pickupTime;

  function updateButtons() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    root.querySelectorAll('[data-count]').forEach(n => n.textContent = count);
    root.querySelector('[data-total]').textContent = count ? rub(total()) : 'Мой заказ';
    root.querySelector('.mast .basket').setAttribute('aria-label', 'Мой заказ, напитков ' + count);
  }

  function open(title, html) {
    heading.textContent = title;
    content.innerHTML = html;
    if (!sheet.open) sheet.showModal();
    else sheet.querySelector('[data-close]').focus({ preventScroll: true });
    sheet.scrollTop = 0;
  }

  function variants(label, key, values) {
    return '<fieldset><legend>' + label + '</legend><div class="options">' +
      values.map((value, i) => '<label><input type="radio" name="' + key +
        '" value="' + i + '" ' + (i ? '' : 'checked') + '>' + value + '</label>').join('') +
      '</div></fieldset>';
  }

  function customize(card) {
    const name = card.querySelector('strong').textContent;
    const size = Number(card.dataset.size);
    const hasMilk = card.hasAttribute('data-milk');
    open(name,
      variants('Объём', 'size', [size + ' мл', (size + 100) + ' мл  +50 ₽']) +
      (hasMilk ? variants('Молоко', 'milk', [milk[0], milk[1] + ' +60 ₽', milk[2] + ' +60 ₽']) : '') +
      '<label class="discount"><input type="checkbox" name="cup">В свою кружку −10%</label>' +
      '<button class="primary" data-add aria-live="polite"></button>' + notice);

    const add = content.querySelector('[data-add]');
    const chosen = key => Number((content.querySelector('input[name="' + key + '"]:checked') || {}).value || 0);
    function selection() {
      const big = chosen('size');
      const kind = chosen('milk');
      const own = content.querySelector('[name="cup"]').checked;
      const base = Number(card.dataset.price) + big * 50 + (kind ? 60 : 0);
      const description = [(size + big * 100) + ' мл'];
      if (hasMilk) description.push(milk[kind].toLowerCase() + ' молоко');
      if (own) description.push('своя кружка −10%');
      return {
        key: [card.dataset.item, big, kind, own].join('-'),
        name, description: description.join(' · '), qty: 1,
        price: own ? Math.round(base * .9) : base
      };
    }
    function showPrice() {
      add.textContent = 'Добавить за ' + rub(selection().price);
    }
    showPrice();
    content.querySelectorAll('input').forEach(input => input.addEventListener('change', showPrice));
    add.addEventListener('click', () => {
      const item = selection();
      const match = cart.find(row => row.key === item.key);
      if (match) match.qty++;
      else cart.push(item);
      showCart();
    });
  }

  // Петербург, UTC+3. До выдачи должно оставаться хотя бы 15 минут.
  function slots() {
    const now = Date.now();
    const offset = 3 * 60 * 60 * 1000;
    const midnight = new Date(now + offset).setUTCHours(0, 0, 0, 0) - offset;
    const list = [];
    for (let day = 0; day <= 1; day++) {
      for (let min = 8 * 60; min < 21 * 60; min += 15) {
        const time = midnight + (day * 1440 + min) * 60000;
        if (time < now + 15 * 60000) continue;
        const label = (day ? 'Завтра' : 'Сегодня') + ' в ' +
          String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
        list.push({ time, label });
      }
    }
    return list;
  }

  function lines(editable) {
    return cart.map(({ name, description, price, qty }, i) =>
      '<div class="line"><div class="title-row"><strong>' + name +
      (editable ? '' : ' × ' + qty) + '</strong><b>' + rub(price * qty) +
      '</b></div><p>' + description + '</p>' +
      (editable ? '<div class="stepper">' +
        '<button aria-label="Уменьшить количество, ' + name + '" data-minus="' + i + '">−</button>' +
        '<output>' + qty + '</output>' +
        '<button aria-label="Увеличить количество, ' + name + '" data-plus="' + i + '">+</button>' +
        '<button class="remove" data-remove="' + i + '">Убрать</button></div>' : '') + '</div>'
    ).join('');
  }

  function showCart(warning = '') {
    updateButtons();
    if (!cart.length) {
      open('Мой заказ', '<p>Здесь пока пусто. Выбери напиток и добавь его в заказ.</p>' +
        '<button class="primary" data-menu>Выбрать кофе</button>' + notice);
      return;
    }
    const times = slots();
    if (!times.some(slot => slot.time === pickupTime)) pickupTime = times[0].time;
    open('Мой заказ', warning + lines(true) +
      '<label class="pickup" for="pickup">Когда заберёшь?</label>' +
      '<select id="pickup">' + times.map(({ time, label }) =>
        '<option value="' + time + '"' + (time === pickupTime ? ' selected' : '') + '>' + label + '</option>'
      ).join('') + '</select>' +
      '<p class="hint">Самовывоз · Каменноостровский пр., 40</p>' +
      '<button class="primary" data-preview>Предзаказ за ' + rub(total()) + '</button>' + addMore + notice);
    content.querySelector('#pickup').addEventListener('change', event => {
      pickupTime = Number(event.target.value);
    });
  }

  function preview() {
    const slot = slots().find(item => item.time === pickupTime);
    if (!slot) {
      showCart('<p class="notice">Это время уже прошло или слишком близко. Проверь новое время выдачи.</p>');
      return;
    }
    open('Демо заказа',
      '<p class="notice"><b>Заказ не отправлен.</b> Это пример предзаказа. Оплаты и выдачи не будет.</p>' +
      '<strong>' + slot.label + '</strong><p>Каменноостровский пр., 40</p>' + lines(false) +
      '<div class="title-row summary"><strong>Итого</strong><strong>' + rub(total()) + '</strong></div>' +
      '<button class="primary" data-done>Завершить демо</button>' +
      '<button class="subtle" data-back>Изменить заказ</button>');
  }

  root.querySelectorAll('.drink').forEach(card => card.addEventListener('click', () => customize(card)));
  root.querySelectorAll('[data-basket]').forEach(button => button.addEventListener('click', () => showCart()));
  sheet.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const data = button.dataset;
    if ('done' in data) {
      cart.length = 0;
      pickupTime = null;
      updateButtons();
    }
    if ('close' in data || 'done' in data || 'menu' in data) {
      sheet.close();
      if ('menu' in data) {
        root.querySelector('.drink').focus({ preventScroll: true });
        root.querySelector('#menu').scrollIntoView();
      }
    }
    if ('preview' in data) preview();
    if ('back' in data) showCart();
    const action = ['plus', 'minus', 'remove'].find(key => key in data);
    if (action) {
      const index = Number(data[action]);
      const y = sheet.scrollTop;
      cart[index].qty += action === 'plus' ? 1 : -1;
      if (!cart[index].qty || action === 'remove') cart.splice(index, 1);
      showCart();
      sheet.scrollTop = y;
      const again = content.querySelector('[data-' + action + '="' + index + '"]'); if (again) again.focus({ preventScroll: true });
    }
  });
})();

