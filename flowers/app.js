(() => {
  const menu = document.querySelector('.let-nav');
  const toggle = document.querySelector('.let-toggle');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.onclick = event => {
    const opening = !menu.classList.contains('is-open');
    setMenu(opening);
    if (opening && event.detail === 0) menu.querySelector('a').focus();
  };
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
  });
  menu.querySelector('[href="#delivery"]').onclick = () => {
    document.querySelector('#delivery details').open = true;
  };

  const cards = [...document.querySelectorAll('.let-card')];
  const filters = document.querySelectorAll('.let-filters button');
  filters.forEach(filter => {
    filter.onclick = () => {
      filters.forEach(button => button.setAttribute('aria-pressed', String(filter === button)));
      const tone = filter.dataset.filter;
      cards.forEach(card => { card.hidden = tone !== 'all' && card.dataset.tone !== tone; });
    };
  });

  const modal = document.querySelector('.let-modal');
  const heading = modal.querySelector('h2');
  const close = modal.querySelector('.let-close');
  const panel = modal.querySelector('.let-panel');
  const basket = document.querySelector('.let-basket');
  const cart = new Map();
  const sizes = [
    {label: 'S', width: 20, extra: 0},
    {label: 'M', width: 30, extra: 1200},
    {label: 'L', width: 40, extra: 2400}
  ];
  const rubles = value => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  const deliveryFee = 390;
  let shipping = true;
  const subtotal = () => [...cart.values()].reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = () => rubles(subtotal() + (shipping ? deliveryFee : 0));
  const back = '<button type="button" class="let-link" data-action="back">К букетам</button>';
  const note = '<p class="let-note">Демо. Без оплаты и отправки заказа.</p>';
  const priceLine = () => '<div class="let-total" aria-live="polite">Итого <span>' + total() + '</span></div>';
  function display(title, content) {
    heading.textContent = title;
    panel.innerHTML = content;
    if (!modal.open) modal.showModal();
    close.focus({preventScroll: true});
    modal.scrollTop = 0;
  }
  close.onclick = () => modal.close();
  modal.onclick = event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) modal.close();
  };
  function updateCount() {
    const qty = [...cart.values()].reduce((sum, item) => sum + item.qty, 0);
    basket.querySelector('.let-number').textContent = qty;
  }
  cards.forEach((card, index) => {
    const img = card.querySelector('img');
    const name = card.querySelector('.let-name').textContent;
    const price = Number(card.dataset.price);
    card.onclick = () => {
      display(name, `
        <div class="let-preview">
          <img src="${img.getAttribute('src')}" alt="">
          <p>${img.alt}. Открытка в подарок.</p>
        </div>
        <fieldset>
          <legend>Размер и диаметр букета</legend>
          <div class="let-sizes">
            ${sizes.map(({label, width}, id) => `
              <label>
                <input type="radio" name="size" value="${id}" ${id === 0 ? 'checked' : ''}>
                <strong>${label}</strong>≈ ${width} см
              </label>`).join('')}
          </div>
        </fieldset>
        <button type="button" class="let-primary">В корзину · <span aria-live="polite">${rubles(price)}</span></button>
        ${note}`);
      const add = panel.querySelector('.let-primary');
      const selectedSize = () => sizes[panel.querySelector(':checked').value];
      panel.querySelector('fieldset').onchange = () => {
        add.querySelector('span').textContent = rubles(price + selectedSize().extra);
      };
      add.onclick = () => {
        const {label, extra} = selectedSize();
        const key = index + label;
        const prev = cart.get(key);
        cart.set(key, {
          name: name + ' · ' + label, image: img.getAttribute('src'),
          price: price + extra, qty: prev ? prev.qty + 1 : 1
        });
        updateCount();
        showBasket();
      };
    };
  });

  function renderItems(edit) {
    return [...cart].map(([key, item]) => `
      <div class="let-row" data-id="${key}">
        <img src="${item.image}" alt="">
        <div>${item.name}
          ${edit ? `<div class="let-quantity">
            <button type="button" data-action="minus" aria-label="Убрать один букет ${item.name}">−</button>
            <span>${item.qty}</span>
            <button type="button" data-action="plus" aria-label="Добавить один букет ${item.name}">+</button>
          </div>` : `<br>${item.qty} шт.`}
        </div>
        <strong>${rubles(item.price * item.qty)}</strong>
      </div>`).join('');
  }
  function showBasket() {
    if (!cart.size) {
      display('Корзина пуста', '<p>Выберите букет и размер на витрине.</p><button class="let-primary" type="button" data-action="back">К букетам</button>');
      return;
    }
    display('Корзина', `
      ${renderItems(true)}
      <fieldset class="let-shipping">
        <legend>Как заберёте?</legend>
        <label><input type="radio" name="shipping" value="courier" ${shipping ? 'checked' : ''}> Курьер по Казани <span>${rubles(deliveryFee)}</span></label>
        <label><input type="radio" name="shipping" value="pickup" ${shipping ? '' : 'checked'}> Самовывоз <span>Бесплатно</span></label>
      </fieldset>
      ${priceLine()}
      <button type="button" class="let-primary" data-action="calculate">Показать расчёт</button>
      ${back}${note}`);
    panel.querySelector('.let-shipping').onchange = event => {
      shipping = event.target.value === 'courier';
      panel.querySelector('.let-total span').textContent = total();
    };
  }
  function showResult() {
    display('Расчёт готов', `
      <p>Это пример расчёта. Заказ не отправлен, оплата не требуется.</p>
      ${renderItems(false)}
      <div class="let-result">${shipping ? 'Курьер по Казани' : 'Самовывоз'} <span>${rubles(shipping ? deliveryFee : 0)}</span></div>
      ${priceLine()}
      <button class="let-primary" type="button" data-action="edit">Изменить заказ</button>
      ${back}`);
  }
  basket.onclick = showBasket;
  panel.onclick = event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'back') {
      modal.close();
      document.querySelector('.let-card:not([hidden])').focus({preventScroll: true});
      document.querySelector('#bouquets').scrollIntoView();
    } else if (action === 'calculate') {
      showResult();
    } else if (action === 'edit') {
      showBasket();
    } else if (action === 'minus' || action === 'plus') {
      const row = button.closest('.let-row');
      const item = cart.get(row.dataset.id);
      item.qty += action === 'plus' ? 1 : -1;
      if (item.qty === 0) {
        cart.delete(row.dataset.id);
        if (!cart.size) showBasket();
        else {
          const adjacent = row.nextElementSibling.querySelector('button') || row.previousElementSibling.querySelector('button');
          row.remove();
          adjacent.focus();
        }
      } else {
        row.querySelector('.let-quantity span').textContent = item.qty;
        row.querySelector('strong').textContent = rubles(item.qty * item.price);
      }
      updateCount();
      if (cart.size) panel.querySelector('.let-total span').textContent = total();
    }
  };
})();
