/* Vistara storefront interactions — frontend MVP */
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  let cart = read('vistara_cart', []);
  let toastTimer;
  const products = [
    {id:'p1',name:'Wireless Everyday Headphones',category:'Electronics',price:1499,old:1999,emoji:'🎧',description:'Comfortable everyday audio for music, calls and focus.'},
    {id:'p2',name:'Everyday Casual Sneakers',category:'Fashion',price:1199,old:1599,emoji:'👟',description:'An easy everyday style preview for your wardrobe.'},
    {id:'p3',name:'Minimal Desk Lamp',category:'Home',price:899,old:1199,emoji:'💡',description:'A clean, minimal desk-lighting idea for your workspace.'},
    {id:'p4',name:'Daily Care Essentials',category:'Beauty',price:599,old:799,emoji:'🧴',description:'A sample listing for daily personal-care essentials.'}
  ];
  const money = n => '₹' + Number(n).toLocaleString('en-IN');
  function notify(message) {
    const el=$('#toast'); if(!el) return;
    el.textContent=message; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2500);
  }
  function count(){ $('#cartCount').textContent=cart.reduce((n,x)=>n+x.qty,0); }
  function add(id){
    const p=products.find(x=>x.id===id); if(!p)return;
    const item=cart.find(x=>x.id===id);
    if(item)item.qty++; else cart.push({id:p.id,qty:1});
    save('vistara_cart',cart);count();notify(p.name+' added to your cart');
  }
  function modal(id,html){
    let el=document.getElementById(id);
    if(!el){el=document.createElement('div');el.id=id;el.className='vm-overlay';document.body.append(el);}
    el.innerHTML='<div class="vm-modal" role="dialog" aria-modal="true">'+html+'</div>';
    el.classList.add('open');
    el.addEventListener('click',e=>{if(e.target===el)el.classList.remove('open')},{once:true});
  }
  function close(id){const el=document.getElementById(id);if(el)el.classList.remove('open');}
  function openCart(){
    const rows=cart.map(item=>{const p=products.find(x=>x.id===item.id);return p?'<div class="vm-cart-row"><span class="vm-emoji">'+p.emoji+'</span><div class="vm-grow"><b>'+p.name+'</b><small>'+money(p.price)+' each</small><div class="vm-qty"><button data-qty="-1" data-id="'+p.id+'">−</button><span>'+item.qty+'</span><button data-qty="1" data-id="'+p.id+'">+</button><button class="vm-remove" data-remove="'+p.id+'">Remove</button></div></div><b>'+money(p.price*item.qty)+'</b></div>':''}).join('');
    const total=cart.reduce((sum,item)=>sum+(products.find(p=>p.id===item.id)?.price||0)*item.qty,0);
    modal('vistara-cart','<button class="vm-close" data-close="vistara-cart">×</button><span class="vm-kicker">YOUR BAG</span><h2>Shopping cart</h2>'+(rows||'<p class="vm-muted">Your cart is waiting for its first discovery.</p>')+'<div class="vm-total"><span>Subtotal</span><b>'+money(total)+'</b></div><p class="vm-note">Sample storefront only. No payment is collected in this preview.</p><button class="vm-primary" '+(!cart.length?'disabled':'')+' data-checkout>Continue to checkout →</button>');
  }
  function checkout(){
    const total=cart.reduce((sum,item)=>sum+(products.find(p=>p.id===item.id)?.price||0)*item.qty,0);
    modal('vistara-checkout','<button class="vm-close" data-close="vistara-checkout">×</button><span class="vm-kicker">ORDER DETAILS</span><h2>Checkout preview</h2><form id="vm-checkout-form" class="vm-form"><label>Full name<input name="name" required placeholder="Your name"></label><label>Mobile number<input name="phone" required inputmode="tel" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit mobile number"></label><label>Delivery address<textarea name="address" required rows="3" placeholder="House, street, city, PIN code"></textarea></label><div class="vm-total"><span>Order total</span><b>'+money(total)+'</b></div><p class="vm-note">This is a demo checkout. It will not place a real order or request payment.</p><button class="vm-primary">Save demo order</button></form>');
  }
  function productDetail(id){
    const p=products.find(x=>x.id===id);if(!p)return;
    modal('vistara-detail','<button class="vm-close" data-close="vistara-detail">×</button><div class="vm-detail-art">'+p.emoji+'</div><span class="vm-kicker">'+p.category+'</span><h2>'+p.name+'</h2><p class="vm-muted">'+p.description+'</p><div class="vm-detail-price">'+money(p.price)+' <del>'+money(p.old)+'</del></div><p class="vm-note">Sample product listing. Seller, stock and delivery details will be connected in a later step.</p><button class="vm-primary" data-add="'+p.id+'">＋ Add to cart</button>');
  }
  function auth(){
    modal('vistara-auth','<button class="vm-close" data-close="vistara-auth">×</button><span class="vm-kicker">WELCOME TO VISTARA</span><h2>Sign in / Create account</h2><form id="vm-auth-form" class="vm-form"><label>Your name<input name="name" required placeholder="Full name"></label><label>Email address<input name="email" type="email" required placeholder="you@example.com"></label><p class="vm-note">Account sign-in is a UI preview only. Secure authentication will be connected before launch. Do not enter a password here.</p><button class="vm-primary">Continue</button></form>');
  }
  function seller(){
    modal('vistara-seller','<button class="vm-close" data-close="vistara-seller">×</button><span class="vm-kicker">SELL ON VISTARA</span><h2>Tell us about your business</h2><form id="vm-seller-form" class="vm-form"><label>Business / store name<input name="business" required placeholder="Your business name"></label><label>Contact person<input name="contact" required placeholder="Full name"></label><label>Mobile number<input name="phone" required inputmode="tel" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit mobile number"></label><label>Product category<select name="category" required><option value="">Choose category</option><option>Electronics</option><option>Fashion</option><option>Home & Living</option><option>Beauty</option><option>Sports</option><option>Books</option><option>Other</option></select></label><label>City<input name="city" required placeholder="City"></label><button class="vm-primary">Submit seller interest</button><p class="vm-note">Preview form: details are saved only in this browser, not sent to Vistara.</p></form>');
  }
  function filter(term){
    let shown=0;$$('.product').forEach(card=>{const ok=!term||card.dataset.name.includes(term.toLowerCase())||card.dataset.category.toLowerCase().includes(term.toLowerCase());card.style.display=ok?'':'none';if(ok)shown++;});
    $('#resultCount').textContent=shown+' '+(shown===1?'pick':'picks');
  }
  document.addEventListener('click',e=>{
    const addBtn=e.target.closest('[data-add]');if(addBtn){add(addBtn.dataset.add);close('vistara-detail');return;}
    const qty=e.target.closest('[data-qty]');if(qty){const item=cart.find(x=>x.id===qty.dataset.id);if(item){item.qty+=Number(qty.dataset.qty);if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);save('vistara_cart',cart);count();openCart();}return;}
    const remove=e.target.closest('[data-remove]');if(remove){cart=cart.filter(x=>x.id!==remove.dataset.remove);save('vistara_cart',cart);count();openCart();return;}
    const closeBtn=e.target.closest('[data-close]');if(closeBtn){close(closeBtn.dataset.close);return;}
    const detail=e.target.closest('[data-detail]');if(detail){productDetail(detail.dataset.detail);return;}
    if(e.target.closest('[data-checkout]')){close('vistara-cart');checkout();return;}
    if(e.target.closest('[data-open-cart]')){openCart();return;}
    if(e.target.closest('[data-open-auth]')){auth();return;}
    if(e.target.closest('[data-open-seller]')){seller();return;}
  });
  document.addEventListener('submit',e=>{
    if(e.target.id==='vm-checkout-form'){
      e.preventDefault();const data=Object.fromEntries(new FormData(e.target));
      const orders=read('vistara_demo_orders',[]);orders.push({...data,items:cart,createdAt:new Date().toISOString()});save('vistara_demo_orders',orders);
      cart=[];save('vistara_cart',cart);count();close('vistara-checkout');notify('Demo order saved in this browser only.');return;
    }
    if(e.target.id==='vm-auth-form'){
      e.preventDefault();const data=Object.fromEntries(new FormData(e.target));save('vistara_demo_profile',{name:data.name,email:data.email});close('vistara-auth');notify('Welcome, '+data.name+'! Demo profile saved.');return;
    }
    if(e.target.id==='vm-seller-form'){
      e.preventDefault();const apps=read('vistara_seller_interest',[]);apps.push({...Object.fromEntries(new FormData(e.target)),createdAt:new Date().toISOString()});save('vistara_seller_interest',apps);close('vistara-seller');notify('Seller interest saved in this browser preview.');return;
    }
  });
  const search=$('#search');if(search)search.addEventListener('input',()=>filter(search.value));
  $$('.category').forEach(el=>el.addEventListener('click',()=>{if(search)search.value=el.dataset.category;filter(el.dataset.category);$('#products').scrollIntoView({behavior:'smooth'});}));
  $$('.product').forEach((card,i)=>{const p=products[i];if(!p)return;const title=$('h3',card);if(title&&!$('.vm-details',card)){const b=document.createElement('button');b.className='vm-details';b.dataset.detail=p.id;b.textContent='View details';title.after(b);}});
  const sign=$$('.text-btn')[0];if(sign){sign.removeAttribute('onclick');sign.dataset.openAuth='';}
  const cartBtn=$('.cart');if(cartBtn){cartBtn.removeAttribute('onclick');cartBtn.dataset.openCart='';}
  const sellerBtn=$('.seller button');if(sellerBtn){sellerBtn.removeAttribute('onclick');sellerBtn.dataset.openSeller='';}
  count();
})();