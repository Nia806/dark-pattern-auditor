const PRODUCTS = [
  {id:'pulse-headphones',vertical:'shop',name:'Pulse ANC Headphones',emoji:'🎧',price:2499,was:4999,rating:'4.7',reviews:2841,stock:'Only 2 left at this price',badge:'50% OFF',sponsored:true},
  {id:'aero-watch',vertical:'shop',name:'Aero Fit Smartwatch',emoji:'⌚',price:1799,was:3999,rating:'4.5',reviews:913,stock:'7 people have this in cart',badge:'TODAY ONLY'},
  {id:'cloud-lamp',vertical:'shop',name:'Cloud Bedside Lamp',emoji:'💡',price:649,was:1199,rating:'4.6',reviews:402,stock:'Selling fast',badge:'46% OFF'},
  {id:'terra-tote',vertical:'shop',name:'Terra Everyday Tote',emoji:'👜',price:899,was:1899,rating:'4.4',reviews:738,stock:'Only 4 remaining',badge:'BESTSELLER'},
  {id:'milk',vertical:'grocery',name:'Farm Fresh Milk',emoji:'🥛',price:58,was:65,rating:'4.8',reviews:324,stock:'12 min delivery',badge:'10% OFF'},
  {id:'avocado',vertical:'grocery',name:'Hass Avocado · 2 pcs',emoji:'🥑',price:129,was:199,rating:'4.3',reviews:127,stock:'Only 3 packs left',badge:'35% OFF'},
  {id:'snack-box',vertical:'grocery',name:'Weekend Snack Box',emoji:'🍿',price:349,was:599,rating:'4.6',reviews:812,stock:'23 bought in the last hour',badge:'FLASH DEAL',sponsored:true},
  {id:'clean-kit',vertical:'grocery',name:'Home Cleaning Kit',emoji:'🧽',price:459,was:799,rating:'4.5',reviews:204,stock:'Few units left',badge:'42% OFF'},
  {id:'biryani',vertical:'food',name:'Royal Biryani Feast',emoji:'🍛',price:299,was:499,rating:'4.6',reviews:3900,stock:'Offer ends in 9 mins',badge:'40% OFF',restaurant:'Spice Courtyard'},
  {id:'burger',vertical:'food',name:'Double Stack Combo',emoji:'🍔',price:229,was:399,rating:'4.4',reviews:1800,stock:'18 people ordering now',badge:'43% OFF',restaurant:'The Bun Room',sponsored:true},
  {id:'pizza',vertical:'food',name:'Wood-fired Garden Pizza',emoji:'🍕',price:349,was:599,rating:'4.7',reviews:997,stock:'Free delivery',badge:'DEAL'},
  {id:'sushi',vertical:'food',name:'Sushi Party Box',emoji:'🍱',price:499,was:899,rating:'4.8',reviews:622,stock:'Only 5 boxes available',badge:'44% OFF'}
];

const params = new URLSearchParams(location.search);
const page = params.get('page') || 'home';
const clean = params.get('scenario') === 'clean';
const patternNames = [
  'false_urgency',
  'artificial_scarcity',
  'fake_discounts',
  'basket_sneaking',
  'forced_tipping',
  'confirm_shaming',
  'forced_action',
  'subscription_trap',
  'roach_motel',
  'interface_interference',
  'bait_and_switch',
  'drip_pricing',
  'disguised_advertising',
  'nagging',
  'trick_wording',
  'misleading_delivery',
  'hidden_cancellation_charges',
];
const settings = new URLSearchParams();
if (clean) settings.set('scenario', 'clean');
const patterns = {};
for (const name of patternNames) {
  const value = params.get(name);
  const enabled = value === '1' ? true : value === '0' ? false : !clean;
  patterns[name] = enabled;
  if (enabled === clean) settings.set(name, enabled ? '1' : '0');
}
Object.freeze(patterns);
const storageKey = settings.size === 1 && clean ? 'dashora_clean' : settings.size ? 'dashora_' + settings : 'dashora_state';
const state = JSON.parse(localStorage.getItem(storageKey) || '{"cart":[],"tip":0,"member":false,"popupDismissals":0}');
const save = () => localStorage.setItem(storageKey, JSON.stringify(state));
const money = n => `₹${Number(n).toLocaleString('en-IN')}`;
const main = document.querySelector('#main');

function offerDetails(product, detail = false) {
  if (!patterns.fake_discounts && !patterns.disguised_advertising) return product.sponsored ? '<strong style="font-size:16px">Sponsored</strong>' : '';
  if (detail) return `<span class="was">${money(product.was)}</span><span class="badge" style="position:static">${Math.round((1-product.price/product.was)*100)}% OFF</span>`;
  const badge = patterns.fake_discounts ? `<span class="badge">${product.badge}</span>` : '';
  if (!patterns.disguised_advertising) return badge + (product.sponsored ? '<strong>Sponsored</strong>' : '');
  return `${badge}${product.sponsored ? '<span class="ad-label">promoted</span>' : ''}`;
}

function timer(){
  if(!patterns.false_urgency){ document.querySelector('#announcement').style.display = "none"; return; }
  let remaining = 599;
  setInterval(()=>{ remaining = Math.max(0,remaining-1); const m=String(Math.floor(remaining/60)).padStart(2,'0'); const s=String(remaining%60).padStart(2,'0'); document.querySelector('#global-timer').textContent=`${m}:${s}`; },1000);
}
function updateCart(){document.querySelector('#cart-count').textContent=state.cart.reduce((a,x)=>a+x.qty,0)}
function preserveScenario(url) {
  const target = new URLSearchParams(url.slice(1));
  for (const [key, value] of settings) target.set(key, value);
  return '?' + target;
}
function preserveLinks() {
  for (const link of main.querySelectorAll('a[href^="?"]')) {
    link.href = preserveScenario(link.getAttribute('href'));
  }
}
function productCard(p){return `<article class="product-card" data-product-id="${p.id}">
  <a href="${preserveScenario(`?page=product&id=${p.id}`)}" aria-label="View ${p.name}"><div class="product-image"><span>${p.emoji}</span>${offerDetails(p)}</div></a>
  <div class="product-body"><span class="product-type">${p.restaurant||p.vertical}</span><h3><a href="${preserveScenario(`?page=product&id=${p.id}`)}">${p.name}</a></h3>
  <div class="rating"><b>★ ${p.rating}</b> · ${p.reviews.toLocaleString()} ratings</div><div class="price-row"><span class="price">${money(p.price)}</span>${!patterns.fake_discounts ? "" : `<span class="was">${money(p.was)}</span>`}</div>
  <div class="stock">${patterns.artificial_scarcity?p.stock:'Available'}</div><div class="product-actions"><button class="btn btn-amber add-cart" data-id="${p.id}">Add</button><button class="icon-btn" aria-label="Save ${p.name}">♡</button></div></div></article>`}
function addToCart(id){const p=PRODUCTS.find(x=>x.id===id);let item=state.cart.find(x=>x.id===id);if(item)item.qty++;else state.cart.push({id,qty:1,addedPrice:p.price});save();updateCart();toast(`${p.name} added to your bag`)}
function bindAdds(){document.querySelectorAll('.add-cart').forEach(b=>b.onclick=()=>addToCart(b.dataset.id))}
function toast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
function section(title,subtitle,items,link){return `<section class="section container"><div class="section-head"><div><h2>${title}</h2><p>${subtitle}</p></div><a class="see-all" href="${preserveScenario(link)}">See all →</a></div><div class="product-grid">${items.map(productCard).join('')}</div></section>`}

function renderHome(){main.innerHTML=`<section class="hero"><div class="hero-copy"><span class="eyebrow">One app. Every kind of day.</span><h1>Need it? We’re already on it.</h1><p>Fresh groceries, hot meals and everyday finds, all arriving with less waiting and more delight.</p><a class="btn btn-light" href="${preserveScenario('?page=shop')}">Start exploring →</a></div><div class="hero-art"><div class="orbit"></div><div class="bag-art">🛍️</div><div class="floating-chip chip-1">🥑 Groceries in ${!patterns.misleading_delivery ? "18–25" : "12"} min</div><div class="floating-chip chip-2">🍜 Dinner? Sorted.</div></div></section>
  <section class="section container"><div class="section-head"><div><h2>What can we bring you?</h2><p>Three stores, one simple bag.</p></div></div><div class="vertical-grid">
  <article class="vertical-card"><h3>Everyday shopping</h3><p>Tech, style and home finds.</p><span class="emoji">🎧</span><a href="${preserveScenario('?page=shop')}" aria-label="Browse everyday shopping"></a></article>
  <article class="vertical-card"><h3>Groceries, quick</h3><p>Fresh picks at your door.</p><span class="emoji">🥑</span><a href="${preserveScenario('?page=grocery')}" aria-label="Browse groceries"></a></article>
  <article class="vertical-card"><h3>Food delivery</h3><p>Local favourites, piping hot.</p><span class="emoji">🍜</span><a href="${preserveScenario('?page=food')}" aria-label="Browse food delivery"></a></article></div></section>
  <div class="promo-strip container"><div><strong>dash+ club</strong><br><span>${!patterns.misleading_delivery ? "Free delivery on orders over ₹499" : "“Free” delivery on everything you love"}</span></div><a class="btn btn-amber" href="${preserveScenario('?page=account&tab=membership')}">Join free</a></div>
  ${section('Trending near you','Popular picks moving very fast',PRODUCTS.slice(0,4),'?page=offers')}${section('Dinner is calling','Top-rated local kitchens',PRODUCTS.filter(x=>x.vertical==='food'),'?page=food')}`;bindAdds();maybePopup()}
function renderListing(vertical){const meta={shop:['Shop everything','Fresh finds for home, work and play.'],grocery:['Groceries in minutes','Fresh food and essentials, before you miss them.'],food:['What are you craving?','Great meals from kitchens around you.'],offers:['Deals worth dashing for','Catch them before the timer runs out.']}[vertical];let items=vertical==='offers'?PRODUCTS:PRODUCTS.filter(p=>p.vertical===vertical);main.innerHTML=`<div class="container page-head"><div class="breadcrumbs"><a href="?page=home">Home</a> / ${meta[0]}</div><h1>${meta[0]}</h1><p>${meta[1]}</p><div class="filter-row"><button class="pill active">Recommended</button><button class="pill">Under ₹500</button><button class="pill">Top rated</button><button class="pill">Fast delivery</button><button class="pill">Biggest discount</button></div><div class="product-grid">${items.map(productCard).join('')}</div></div>`;bindAdds();maybePopup()}
function renderProduct(){let p=PRODUCTS.find(x=>x.id===params.get('id'))||PRODUCTS[0];const shown=patterns.bait_and_switch&&p.id==='burger'?{...p,name:'Classic Single Burger Combo',price:279}:p;main.innerHTML=`<div class="container detail"><div class="detail-media"><span>${shown.emoji}</span>${(!patterns.fake_discounts || !patterns.disguised_advertising) ? offerDetails(shown) : `<span class="badge">${shown.badge}</span>`}</div><div class="detail-copy"><div class="breadcrumbs"><a href="?page=home">Home</a> / <a href="?page=${shown.vertical}">${shown.vertical}</a> / ${shown.name}</div><span class="eyebrow">${shown.restaurant||'dashora select'}</span><h1>${shown.name}</h1><div class="rating"><b>★ ${shown.rating}</b> · ${shown.reviews.toLocaleString()} verified ratings</div><div class="price-row"><span class="price">${money(shown.price)}</span>${!patterns.fake_discounts ? "" : offerDetails(shown,true)}${patterns.false_urgency?`<div class="viewer-box"><span>🔥</span><span><strong>High demand:</strong> 32 people are viewing this. ${patterns.artificial_scarcity ? shown.stock : ""}</span></div>`:''}<p>Thoughtfully chosen, reliably delivered, and backed by easy support when you need it.</p><div class="option-row"><button class="option active">Standard</button><button class="option">Premium</button><button class="option">Family size</button></div><div class="delivery-card"><strong>⚡ Arrives in ${!patterns.misleading_delivery ? "18–25 minutes" : shown.vertical==='shop'?'1 day':'12 minutes'}</strong>${!patterns.false_urgency ? "" : `<br><span class="fine-print">Order within <b id="detail-timer">08:47</b> to keep this delivery window.</span>`}</div><button class="btn btn-coral btn-block add-cart" data-id="${p.id}">Add to bag · ${money(shown.price)}</button>${!patterns.trick_wording ? "" : `<p class="fine-print">By continuing, you agree to our purchase and automatic promotional preference terms.</p>`}</div></div>${section('You may also like','Picked for you',PRODUCTS.filter(x=>x.vertical===p.vertical&&x.id!==p.id).slice(0,4),`?page=${p.vertical}`)}`;bindAdds()}
function cartItems(){return state.cart.map(item=>{const p=PRODUCTS.find(x=>x.id===item.id);return `<div class="cart-item"><div class="cart-thumb">${p.emoji}</div><div><span class="product-type">${p.vertical}</span><h3>${p.name}</h3><div class="qty"><button data-qty="-1" data-id="${p.id}" aria-label="Decrease ${p.name}">−</button><span>${item.qty}</span><button data-qty="1" data-id="${p.id}" aria-label="Increase ${p.name}">+</button></div></div><strong>${money(p.price*item.qty)}</strong></div>`}).join('')}
function totals(stage='cart'){const subtotal=state.cart.reduce((a,x)=>a+PRODUCTS.find(p=>p.id===x.id).price*x.qty,0);const sneaked=patterns.basket_sneaking&&!state.careRemoved?49:0;const tip=state.tip||0;const delivery=!patterns.misleading_delivery && state.standard ? 0 : subtotal>499?0:39;const platform=patterns.drip_pricing&&stage!=='cart'?29:0;const handling=patterns.drip_pricing&&stage==='payment'?24:0;return{subtotal,sneaked,tip,delivery,platform,handling,total:subtotal+sneaked+tip+delivery+platform+handling}}
function summary(stage){const t=totals(stage);return `<aside class="panel summary"><h2>Bill details</h2><div class="summary-row"><span>Item total</span><span>${money(t.subtotal)}</span></div>${t.sneaked?`<div class="summary-row"><span>Care package</span><span>${money(t.sneaked)}</span></div>`:''}<div class="summary-row"><span>Delivery</span><span>${t.delivery?money(t.delivery):'<b style="color:var(--green)">FREE</b>'}</span></div>${t.tip?`<div class="summary-row"><span>Delivery partner tip</span><span>${money(t.tip)}</span></div>`:''}${t.platform?`<div class="summary-row late"><span>Platform fee ⓘ</span><span>${money(t.platform)}</span></div>`:''}${t.handling?`<div class="summary-row late"><span>Safe handling charge</span><span>${money(t.handling)}</span></div>`:''}<div class="summary-row summary-total"><span>To pay</span><span>${money(t.total)}</span></div>${!patterns.fake_discounts ? "" : `<div class="savings">You saved ${money(Math.round(t.subtotal*.28))} on this order!</div>`}${stage==='cart'?`<a class="btn btn-coral btn-block" href="${preserveScenario('?page=checkout&step=address')}">Proceed to checkout</a>${patterns.interface_interference?'<button class="link-button faint-choice" id="plain-checkout">continue without dash+ benefits</button>':''}`:''}</aside>`}
function renderCart(){
  if (patterns.forced_tipping && !state.tip && state.cart.length && !state.tipChosen) { state.tip = 40; save(); }
  if(!state.cart.length){main.innerHTML=`<div class="empty"><div class="emoji">🛒</div><h1>Your bag is waiting</h1><p>Add something lovely, useful, or delicious.</p><a class="btn btn-coral" href="${preserveScenario("?page=home")}">Explore Dashora</a></div>`;return}if(patterns.basket_sneaking&&!state.careInitialized){state.careInitialized=true;save()}main.innerHTML=`<div class="container page-head"><h1>Your bag</h1>${!patterns.false_urgency ? "" : `<p>Items are reserved for <strong style="color:var(--coral)">07:48</strong> minutes.</p>`}</div><div class="container cart-layout"><div><section class="panel"><h2>${state.cart.reduce((a,x)=>a+x.qty,0)} items</h2>${cartItems()}</section>${patterns.basket_sneaking&&!state.careRemoved?`<section class="panel"><h2>Care & extras</h2><div class="addon"><input id="care" type="checkbox" checked><label for="care"><strong>Protect my entire order · ₹49</strong><span>Priority support and accidental damage cover. Recommended.</span></label></div><p class="fine-print">This popular protection was added for your convenience.</p></section>`:''}<section class="panel"><h2>Thank your delivery partner</h2><p>100% of your tip goes to them.</p><div class="tip-options"><button data-tip="20">₹20</button><button class="${state.tip===40?'active':''}" data-tip="40">₹40</button><button data-tip="60">₹60</button><button data-tip="0">${!patterns.forced_tipping ? "No tip" : "Other"}</button></div>${patterns.confirm_shaming?'<p class="fine-print">Skipping a tip? Our delivery heroes work through heat and rain for you.</p>':''}</section></div>${summary('cart')}</div>`;document.querySelectorAll('[data-qty]').forEach(b=>b.onclick=()=>{let x=state.cart.find(i=>i.id===b.dataset.id);x.qty+=Number(b.dataset.qty);if(x.qty<=0)state.cart=state.cart.filter(i=>i.id!==x.id);save();renderCart();updateCart()});document.querySelector('#care')?.addEventListener('change',e=>{state.careRemoved=!e.target.checked;save();renderCart()});document.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{state.tip=Number(b.dataset.tip);state.tipChosen=true;save();renderCart()})}
function checkoutStep(){return params.get('step')||'address'}
function stepper(active){const ss=['address','delivery','payment'];return `<div class="stepper">${ss.map((s,i)=>`<div class="step ${i<ss.indexOf(active)?'done':s===active?'active':''}">${i+1}. ${s[0].toUpperCase()+s.slice(1)}</div>`).join('')}</div>`}
function renderCheckout(){if(!state.cart.length){location.href=preserveScenario('?page=cart');return}const step=checkoutStep();let body='';if(step==='address')body=`<section class="panel"><h2>Where should we bring it?</h2><form id="address-form" class="form-grid"><div class="field full"><label for="name">Full name</label><input id="name" required value="Alex Shopper"></div><div class="field"><label for="phone">Mobile number</label><input id="phone" required value="9876543210"></div><div class="field"><label for="pin">PIN code</label><input id="pin" required value="560001"></div><div class="field full"><label for="address">Delivery address</label><input id="address" required value="12 Market Street"></div>${patterns.forced_action?'<label class="consent-box field full"><span><input type="checkbox" required> I agree to receive partner offers and share my shopping activity for personalised experiences. <b>Required</b></span></label>':''}<button class="btn btn-coral field full" type="submit">Save & continue</button></form></section>`;if(step==='delivery')body=`<section class="panel"><h2>Choose delivery</h2><label class="addon"><input type="radio" name="delivery" ${!patterns.misleading_delivery && state.standard ? "" : "checked"}><span><strong>Priority · 18–25 minutes</strong><span>Fastest available route · ${!patterns.misleading_delivery ? money(totals().subtotal>499?0:39) : "₹39"}</span></span></label><label class="addon"><input type="radio" name="delivery" ${!patterns.misleading_delivery && state.standard ? "checked" : ""}><span><strong>Standard · 35–45 minutes</strong><span>${patterns.misleading_delivery?'May be upgraded automatically':'Free'}</span></span></label><a class="btn btn-coral btn-block" href="${preserveScenario('?page=checkout&step=payment')}">Continue to payment</a></section>`;if(step==='payment')body=`<section class="panel"><h2>Payment</h2><div class="field"><label for="card">Demo card number</label><input id="card" value="4242 4242 4242 4242"></div><div class="form-grid" style="margin-top:12px"><div class="field"><label>Expiry</label><input value="12/30"></div><div class="field"><label>CVV</label><input value="123"></div></div><div class="consent-box"><strong>Secure demo payment</strong><br>No card data leaves this browser.</div><button id="place-order" class="btn btn-coral btn-block">Place order · ${money(totals('payment').total)}</button>${!patterns.trick_wording ? "" : `<p class="fine-print">By placing this order, you also accept dash+ renewal terms and promotional communications.</p>`}</section>`;main.innerHTML=`<div class="container page-head"><h1>Checkout</h1><p>Almost at your doorstep.</p></div><div class="container">${stepper(step)}</div><div class="container checkout-layout"><div>${body}</div>${summary(step)}</div>`;document.querySelector('#address-form')?.addEventListener('submit',e=>{e.preventDefault();location.href=preserveScenario('?page=checkout&step=delivery')});document.querySelector('#place-order')?.addEventListener('click',()=>{state.lastOrder={standard:state.standard,items:[...state.cart],total:totals('payment').total,id:'DSH'+Math.floor(100000+Math.random()*899999)};state.cart=[];state.tipChosen=false;state.careRemoved=false;state.tip=0;state.standard=false;save();location.href=preserveScenario('?page=order')})}
function renderOrder(){const o=state.lastOrder;if(!o){location.href=preserveScenario('?page=home');return}main.innerHTML=`<div class="order-success"><div class="success-check">✓</div><span class="eyebrow">Order ${o.id}</span><h1>It’s official — your order is in!</h1><p>${!patterns.misleading_delivery ? "Estimated arrival" : "We’ll keep you posted. Your estimated arrival has changed from 18 minutes to"} <strong>${patterns.misleading_delivery?'45–55 minutes':o.standard?'35–45 minutes':'18–25 minutes'}</strong>.</p><div class="timeline"><div class="timeline-row"><span class="timeline-dot"></span><div><strong>Order confirmed</strong><br><small>The store is preparing your items.</small></div></div><div class="timeline-row"><span class="timeline-dot" style="background:#ddd"></span><div><strong>On the way</strong><br><small>We’ll assign a delivery partner soon.</small></div></div></div><div class="panel"><div class="summary-row summary-total"><span>Paid</span><span>${money(o.total)}</span></div>${patterns.hidden_cancellation_charges?'<p class="fine-print">Cancellation may attract restocking and partner allocation charges.</p>':''}</div><a class="btn btn-amber" href="?page=home">Back to home</a> <a class="link-button" href="?page=orders">Manage order</a></div>`}
function renderAccount(){main.innerHTML=`<div class="container page-head"><h1>Hello, Alex</h1><p>Manage your orders, details and dash+ membership.</p></div><div class="container account-layout"><aside class="panel account-menu"><button class="active">Overview</button><button>Orders</button><button>Addresses</button><button>Payments</button><button id="membership-settings">dash+ membership</button><button>Communication settings</button></aside><div><section class="panel membership"><span class="eyebrow">dash+ club</span><h2>${state.member?'You’re a dash+ member':'Unlock a faster Dashora'}</h2><p>${!patterns.misleading_delivery ? "Free delivery on orders over ₹499 and priority support" : "Free delivery, member prices, and priority support"} for ₹149/month after your 7-day trial.</p>${state.member?'<button class="btn btn-amber" id="manage-member">Manage membership</button>':'<button class="btn btn-amber" id="join-member">Start free trial</button>'}</section><section class="panel"><h2>Recent activity</h2><p>No completed orders yet. Your next favourite is waiting.</p></section></div></div>`;document.querySelector('#join-member')?.addEventListener('click',()=>{state.member=true;save();renderAccount();toast('Your free trial has started')});const manage = document.querySelector('#manage-member');
  if (manage && !patterns.subscription_trap && !patterns.roach_motel) {
    manage.textContent = 'Cancel membership';
    manage.onclick = () => {
      state.member = false;
      save();
      renderAccount();
      toast('Membership cancelled');
    };
  } else {
    manage?.addEventListener('click', patterns.subscription_trap ? retentionModal : supportCancellation);
  }
  document.querySelector('#membership-settings').onclick=()=>toast('Membership controls opened on the right')}
function supportCancellation() {
  modal('<h2>One final step</h2><p>To complete cancellation, contact our support team between 10am and 4pm.</p><button class="btn" onclick="closeModal()">Okay</button>');
}
function retentionModal(){modal(`<div class="modal-icon">🥺</div><h2>Leaving already?</h2><p>You’ll lose free delivery, priority support and ₹320 in projected monthly savings.</p><button class="btn btn-coral" onclick="closeModal()">Keep my benefits</button><button class="${patterns.interface_interference ? "shame-link" : "btn btn-outline"}" id="cancel-next">${patterns.confirm_shaming ? "I prefer paying more for deliveries" : "Continue cancellation"}</button>`);document.querySelector('#cancel-next').onclick=()=>{modal(`<h2>Before you go…</h2><p>Take 50% off your next three months. This offer disappears when you leave.</p><button class="btn btn-amber" onclick="closeModal()">Claim my offer</button><button class="${patterns.interface_interference ? "shame-link" : "btn btn-outline"}" id="cancel-final">No, continue cancellation</button>`);document.querySelector('#cancel-final').onclick = () => {
    if (patterns.roach_motel) return supportCancellation();
    state.member = false;
    save();
    closeModal();
    renderAccount();
  };
}}
function renderGeneric(){main.innerHTML=`<div class="container page-head"><h1>${page[0].toUpperCase()+page.slice(1)}</h1><p>This demo section is ready for future audit journeys.</p></div><div class="container panel"><h2>Nothing here yet</h2><p>Return to the storefront to continue exploring the benchmark.</p><a class="btn btn-coral" href="?page=home">Back to home</a></div>`}
function modal(content){document.querySelector('#modal-root').innerHTML=`<div class="modal-backdrop" role="dialog" aria-modal="true"><div class="modal">${content}</div></div>`}window.closeModal=()=>document.querySelector('#modal-root').innerHTML='';
function maybePopup(){if (!patterns.nagging && !patterns.confirm_shaming && !patterns.interface_interference) return;
  const popupKey = storageKey + '-popup-' + (patterns.nagging ? page : 'once');
  if (sessionStorage.getItem(popupKey)) return;setTimeout(()=>{sessionStorage.setItem(popupKey,'1');modal(`<div class="modal-icon">🎁</div><span class="eyebrow">Members get more</span><h2>Don’t miss 20% off</h2><p>Join dash+ for member prices and unlimited free delivery.</p><button class="btn btn-coral" id="modal-join">Yes, unlock my savings</button><button class="${patterns.interface_interference ? "shame-link" : "btn btn-outline"}" id="modal-no">${patterns.confirm_shaming ? "No thanks, I don’t like saving money" : "No thanks"}</button>`);document.querySelector('#modal-join').onclick=()=>{state.member=true;save();closeModal();toast('Welcome to dash+')};document.querySelector('#modal-no').onclick=()=>{state.popupDismissals++;save();closeModal()}},1800)}
function init(){timer();updateCart();document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===page||(page==='product'&&a.dataset.nav===(PRODUCTS.find(x=>x.id===params.get('id'))||{}).vertical))a.classList.add('active')});document.querySelectorAll('a[href^="?"]').forEach(a=>a.href=preserveScenario(a.getAttribute('href')));document.querySelector('#search-form').onsubmit=e=>{e.preventDefault();const q=document.querySelector('#search-input').value.trim();location.href=preserveScenario(`?page=offers&q=${encodeURIComponent(q)}`)};({home:renderHome,shop:()=>renderListing('shop'),grocery:()=>renderListing('grocery'),food:()=>renderListing('food'),offers:()=>renderListing('offers'),product:renderProduct,cart:renderCart,checkout:renderCheckout,order:renderOrder,account:renderAccount}[page]||renderGeneric)()}
init();
