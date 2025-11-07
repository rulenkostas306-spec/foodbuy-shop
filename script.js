
const tg = window.Telegram.WebApp;
tg.expand();

const statusEl = document.getElementById('status');
const productsEl = document.getElementById('products');
const cartListEl = document.getElementById('cart-list');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');
const checkoutForm = document.getElementById('checkoutForm');
const cancelCheckout = document.getElementById('cancelCheckout');

let products = [];
let cart = {};

// load products.json
fetch('products.json')
  .then(r=>r.json())
  .then(data=>{
    products = data;
    renderProducts();
    updateStatus();
  })
  .catch(err=>{
    console.error(err);
    statusEl.textContent = 'Помилка завантаження даних';
  });

function updateStatus(){
  // Telegram WebApp не має прямого доступу до статусу бота;
  // статус контролюється ботом (при кнопці відкриття WebApp).
  statusEl.textContent = 'Магазин онлайн';
}

function renderProducts(){
  productsEl.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('div'); card.className='card';
    if(p.image){
      const img = document.createElement('img'); img.src = p.image; card.appendChild(img);
    }
    const h = document.createElement('h3'); h.textContent = p.name; card.appendChild(h);
    const d = document.createElement('p'); d.textContent = p.description || ''; card.appendChild(d);
    const pr = document.createElement('div'); pr.className='price'; pr.textContent = p.price + ' EUR'; card.appendChild(pr);
    const add = document.createElement('button'); add.textContent = 'Замовити'; add.onclick = ()=> addToCart(p.id); card.appendChild(add);
    productsEl.appendChild(card);
  });
}

function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
}

function renderCart(){
  if(Object.keys(cart).length === 0){
    cartListEl.innerHTML = 'Кошик порожній';
    cartTotalEl.textContent = '';
    checkoutBtn.disabled = true;
    return;
  }
  let html = '<ul>';
  let total = 0;
  for(const id in cart){
    const qty = cart[id];
    const p = products.find(x=>x.id == id);
    if(!p) continue;
    html += `<li>${p.name} × ${qty} — ${(p.price*qty).toFixed(2)} EUR</li>`;
    total += p.price * qty;
  }
  html += '</ul>';
  cartListEl.innerHTML = html;
  cartTotalEl.textContent = 'Разом: ' + total.toFixed(2) + ' EUR';
  checkoutBtn.disabled = false;
}

checkoutBtn.addEventListener('click', ()=>{
  checkoutModal.classList.remove('hidden');
});

cancelCheckout.addEventListener('click', ()=>{
  checkoutModal.classList.add('hidden');
});

checkoutForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const form = new FormData(checkoutForm);
  const name = form.get('name');
  const room = form.get('room');
  const payment = form.get('payment');
  // build order
  const items = [];
  let total = 0;
  for(const id in cart){
    const qty = cart[id];
    const p = products.find(x=>x.id == id);
    if(!p) continue;
    items.push({ id: p.id, name: p.name, qty: qty, price: p.price });
    total += p.price * qty;
  }
  const order = {
    user: { id: tg.initDataUnsafe?.user?.id || null, username: tg.initDataUnsafe?.user?.username || null, first_name: tg.initDataUnsafe?.user?.first_name || null },
    items: items,
    total_eur: Number(total.toFixed(2)),
    payment_method: payment,
    room: room,
    name: name,
    timestamp: new Date().toISOString()
  };
  // send order to bot
  try{
    tg.sendData(JSON.stringify(order));
    // show confirmation to user in webapp
    tg.close();
    alert('Дякуємо! Замовлення відправлено адміністратору.');
  }catch(err){
    console.error(err);
    alert('Не вдалося надіслати замовлення. Спробуйте ще раз.');
  }
});
