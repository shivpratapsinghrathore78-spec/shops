document.getElementById('year').textContent = new Date().getFullYear();

/* =====================================================
   1) PRODUCT DATA
   To use local images instead of the remote links below,
   drop your files into the images/ folder and change each
   "img" value to something like "images/product1.jpg"
   ===================================================== */
const PRODUCTS = [
  {
    id: 'p1',
    name: 'Rajputi Traditional Suit Set',
    price: 1299,
    img: 'https://i.ibb.co/mV8K4Gsq/Screenshot-2026-07-27-230953.png',
    tag: 'Bestseller'
  },
  {
    id: 'p2',
    name: 'Embroidered Ethnic Kurti',
    price: 899,
    img: 'https://i.ibb.co/84mbkVdH/Screenshot-2026-07-27-230937.png',
    tag: 'New'
  },
  {
    id: 'p3',
    name: 'Printed Festive Dress',
    price: 1099,
    img: 'https://i.ibb.co/7JsQCKkW/Screenshot-2026-07-27-231025.png',
    tag: 'Trending'
  },
  {
    id: 'p4',
    name: 'Designer Party Wear Outfit',
    price: 1599,
    img: 'https://i.ibb.co/hx84t0Vs/Screenshot-2026-07-27-231008.png',
    tag: 'Limited'
  }
];

/* =====================================================
   2) EMAILJS CONFIG  —  ⚠️ REPLACE WITH YOUR OWN KEYS
   Sign up free at https://www.emailjs.com
   1. Add an Email Service (Gmail) connected to
      shivshivpratap429@gmail.com  ->  copy the "Service ID"
   2. Create an Email Template with variables matching the ones
      used below (customer_name, customer_phone, pin_code, state,
      city, house_number, order_items, order_total) -> copy "Template ID"
   3. Copy your Public Key from Account > API Keys
   ===================================================== */
const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const SHOP_OWNER_EMAIL    = 'shivshivpratap429@gmail.com';

if (window.emailjs && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

/* =====================================================
   3) CART STATE (in-memory)
   ===================================================== */
let cart = {}; // { productId: qty }

function scrollToProducts(){
  document.getElementById('products').scrollIntoView({behavior:'smooth'});
}

function renderCarousel(){
  const wrap = document.getElementById('carousel');
  wrap.innerHTML = PRODUCTS.map(p => `
    <div class="product-card">
      <div class="product-img-wrap">
        <span class="product-tag">${p.tag}</span>
        <img src="${p.img}" alt="${p.name}" loading="lazy">
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-price">₹${p.price}</div>
        <button class="btn-add" id="add-${p.id}" onclick="addToCart('${p.id}')">
          <span>＋</span> Add to Cart
        </button>
      </div>
    </div>
  `).join('');
}

function scrollCarousel(dir){
  const wrap = document.getElementById('carousel');
  wrap.scrollBy({ left: dir * 260, behavior:'smooth' });
}

function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  updateCartUI();
  const btn = document.getElementById('add-'+id);
  if(btn){
    btn.classList.add('added');
    btn.innerHTML = '✓ Added';
    setTimeout(()=>{
      btn.classList.remove('added');
      btn.innerHTML = '<span>＋</span> Add to Cart';
    }, 900);
  }
}

function changeQty(id, delta){
  if(!cart[id]) return;
  cart[id] += delta;
  if(cart[id] <= 0) delete cart[id];
  updateCartUI();
}

function removeItem(id){
  delete cart[id];
  updateCartUI();
}

function getCartEntries(){
  return Object.keys(cart).map(id => {
    const p = PRODUCTS.find(x => x.id === id);
    return { ...p, qty: cart[id] };
  });
}

function getTotal(){
  return getCartEntries().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getItemCount(){
  return Object.values(cart).reduce((a,b)=>a+b, 0);
}

function updateCartUI(){
  const count = getItemCount();
  document.getElementById('cartBadge').textContent = count;
  document.getElementById('itemCount').textContent = count;
  document.getElementById('cartTotal').textContent = '₹' + getTotal();

  const body = document.getElementById('drawerBody');
  const entries = getCartEntries();
  const form = document.getElementById('orderForm');

  let itemsHtml;
  if(entries.length === 0){
    itemsHtml = `<div class="cart-empty">Your cart is empty 🛍️<br>Add some pretty pieces!</div>`;
  } else {
    itemsHtml = entries.map(item => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price} × ${item.qty} = ₹${item.price*item.qty}</div>
          <div class="qty-row">
            <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
            <button class="remove-btn" onclick="removeItem('${item.id}')">Remove</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  body.innerHTML = itemsHtml;
  body.appendChild(form); // keep the form after the item list
}

/* =====================================================
   4) DRAWER OPEN / CLOSE
   ===================================================== */
function openDrawer(){
  document.getElementById('drawer').classList.add('open');
  document.getElementById('overlay').classList.add('open');
}
function closeDrawer(){
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('overlay').classList.remove('open');
}

/* =====================================================
   5) SEND ORDER VIA EMAILJS
   ===================================================== */
function sendOrder(){
  const errEl = document.getElementById('formError');
  const statusEl = document.getElementById('sendStatus');
  statusEl.textContent = '';
  statusEl.className = 'send-status';
  errEl.textContent = '';

  const entries = getCartEntries();
  if(entries.length === 0){
    errEl.textContent = 'Your cart is empty — add an item first.';
    return;
  }

  const name  = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const pin   = document.getElementById('custPin').value.trim();
  const state = document.getElementById('custState').value.trim();
  const city  = document.getElementById('custCity').value.trim();
  const house = document.getElementById('custHouse').value.trim();

  if(!name || !phone || !pin || !state || !city || !house){
    errEl.textContent = 'Please fill in every delivery detail before sending.';
    return;
  }
  if(!/^[0-9]{10}$/.test(phone)){
    errEl.textContent = 'Enter a valid 10-digit phone number.';
    return;
  }
  if(!/^[0-9]{6}$/.test(pin)){
    errEl.textContent = 'Enter a valid 6-digit PIN code.';
    return;
  }

  const itemsList = entries.map(i => `• ${i.name}  ×${i.qty}  —  ₹${i.price*i.qty}`).join('\n');
  const total = getTotal();

  const templateParams = {
    customer_name: name,
    customer_phone: phone,
    pin_code: pin,
    state: state,
    city: city,
    house_number: house,
    order_items: itemsList,
    order_total: '₹' + total,
    to_email: SHOP_OWNER_EMAIL
  };

  const sendBtn = document.getElementById('sendBtn');

  if(!window.emailjs || EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY'){
    // EmailJS not configured yet — show the shopkeeper what needs to happen
    statusEl.textContent = '⚠️ EmailJS keys not set up yet — see comments in script.js (search "EMAILJS_PUBLIC_KEY").';
    statusEl.classList.add('err');
    console.log('Order that would be sent:', templateParams);
    return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending…';

  emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
    .then(() => {
      statusEl.textContent = '✅ Order sent! We will contact you shortly.';
      statusEl.classList.add('ok');
      cart = {};
      updateCartUI();
      document.getElementById('orderForm').reset();
      sendBtn.disabled = false;
      sendBtn.textContent = '📩 Send Order';
      setTimeout(closeDrawer, 1800);
    })
    .catch((err) => {
      console.error('EmailJS error:', err);
      statusEl.textContent = '❌ Could not send order. Please try again or WhatsApp us.';
      statusEl.classList.add('err');
      sendBtn.disabled = false;
      sendBtn.textContent = '📩 Send Order';
    });
}

/* =====================================================
   6) INIT
   ===================================================== */
renderCarousel();
updateCartUI();