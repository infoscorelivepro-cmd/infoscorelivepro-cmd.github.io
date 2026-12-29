{const $=s=>document.querySelector(s);
let cart={},form={},done=null;
const KEY='shop-cart';
try{const c=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in c)if(by(k)&&c[k]>0)cart[k]=Math.min(20,c[k]|0)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}};
const lines=()=>Object.keys(cart).map(k=>({p:by(k),q:cart[k]}));
const sub=()=>lines().reduce((a,l)=>a+l.p.price*l.q,0);
const ship=()=>!sub()||sub()>=SITE.freeOver?0:SITE.ship;
const total=()=>sub()+ship();
// Tracking: one call feeds Meta, GA4 and TikTok. Nothing loads until an ID is set in catalog.js.
window.dataLayer=window.dataLayer||[];
const names={view_item:['ViewContent','ViewContent'],add_to_cart:['AddToCart','AddToCart'],begin_checkout:['InitiateCheckout','InitiateCheckout'],purchase:['Purchase','CompletePayment']};
function track(ev,items,value,id){const d={currency:'AUD',value:+value.toFixed(2),items:items.map(l=>({item_id:l.p.slug,item_name:l.p.name,price:l.p.price,quantity:l.q}))};if(id)d.transaction_id=id;
 window.dataLayer.push({event:ev,ecommerce:d});
 if(window.gtag)gtag('event',ev,d);
 const m={content_type:'product',content_ids:items.map(l=>l.p.slug),value:d.value,currency:'AUD'};
 if(window.fbq)fbq('track',names[ev][0],m,id?{eventID:id}:undefined);
 if(window.ttq)ttq.track(names[ev][1],m)}
function loadPixels(){const x=SITE.pixels,js=u=>{const s=document.createElement('script');s.async=true;s.src=u;document.head.append(s)};
 if(x.ga4){window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',x.ga4);js('https://www.googletagmanager.com/gtag/js?id='+x.ga4)}
 if(x.meta){const f=window.fbq=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};window._fbq=f;f.push=f;f.loaded=true;f.version='2.0';f.queue=[];js('https://connect.facebook.net/en_US/fbevents.js');fbq('init',x.meta);fbq('track','PageView')}
 if(x.tiktok){const t=window.ttq=[];window.TiktokAnalyticsObject='ttq';t.methods=['page','track','identify'];t.methods.forEach(m=>t[m]=function(){t.push([m].concat([].slice.call(arguments)))});t._i={[x.tiktok]:[]};t._t={[x.tiktok]:+new Date()};t._o={};js('https://analytics.tiktok.com/i18n/pixel/events.js?sdkid='+x.tiktok+'&lib=ttq');t.page()}}
const row=l=>`<li><span class="shot">${pic(l.p)}</span><div><b>${esc(l.p.name)}</b><small>${money(l.p.price)} each</small><div class="step"><button data-dec="${l.p.slug}" aria-label="One less ${esc(l.p.name)}">−</button><span>${l.q}</span><button data-inc="${l.p.slug}" aria-label="One more ${esc(l.p.name)}">+</button><button class="link" data-del="${l.p.slug}">Remove</button></div></div><strong>${money(l.p.price*l.q)}</strong></li>`;
const sums=()=>`<dl class="sum"><div><dt>Items</dt><dd>${money(sub())}</dd></div><div><dt>Delivery</dt><dd>${ship()?money(ship()):'Free'}</dd></div><div class="tot"><dt>Total, GST included</dt><dd>${money(total())}</dd></div></dl>`;
function draw(){$('#count').textContent=lines().reduce((a,l)=>a+l.q,0);
 const left=SITE.freeOver-sub();
 $('#cart').innerHTML=`<div class="top"><h2>Your cart</h2><button data-close>Close</button></div>`+(lines().length?`<ul class="lines">${lines().map(row).join('')}</ul><p>${left>0?`Add ${money(left)} more for free delivery.`:'You have free delivery.'}</p>${sums()}<a class="btn" data-close href="${U('checkout')}">Go to checkout</a>`:`<p>Your cart is empty.</p><a class="btn" data-close href="${U('shop')}">Start shopping</a>`);
 if($('#co'))checkout()}
const F=[['name','Full name','name','text'],['email','Email','email','email'],['phone','Mobile','tel','tel'],['street','Street address','street-address','text'],['suburb','Suburb','address-level2','text'],['state','State','address-level1','select'],['postcode','Postcode','postal-code','text']];
const ST=['ACT','NSW','NT','QLD','SA','TAS','VIC','WA'];
function checkout(){const c=$('#co');
 if(done){c.innerHTML=`<div class="ok"><h2>Order simulated</h2><p>This is where the customer returns after paying ${money(done.total)}. In this draft nothing was charged and no order was sent.</p><a class="btn" href="${U('shop')}">Back to the shop</a></div>`;return}
 if(!lines().length){c.innerHTML=`<p>Your cart is empty.</p><a class="btn" href="${U('shop')}">Start shopping</a>`;return}
 c.innerHTML=`<div class="co"><form id="coForm" novalidate><h2>Where should we send it?</h2>${F.map(f=>`<p><label for="f-${f[0]}">${f[1]}</label>${f[3]==='select'?`<select id="f-${f[0]}" name="${f[0]}" autocomplete="${f[2]}"><option value="">Choose</option>${ST.map(s=>`<option${form.state===s?' selected':''}>${s}</option>`).join('')}</select>`:`<input id="f-${f[0]}" name="${f[0]}" type="${f[3]}" autocomplete="${f[2]}" value="${esc(form[f[0]]||'')}"${f[0]==='postcode'?' inputmode="numeric" maxlength="4"':''}>`}<span class="err" id="e-${f[0]}"></span></p>`).join('')}<h2>Payment</h2><p>Paid in full before dispatch, on a secure payment page by card, Apple Pay, Google Pay or PayPal. The payment provider is connected when the shop goes live.</p><button class="btn">Pay ${money(total())} (demo)</button></form><aside><h2>Your order</h2><ul class="lines">${lines().map(row).join('')}</ul>${sums()}</aside></div>`}
function check(){const e={};F.forEach(f=>{if(!(form[f[0]]||'').trim())e[f[0]]='Please fill this in'});
 if(!e.email&&!/^\S+@\S+\.\S+$/.test(form.email))e.email='Check the email address';
 if(!e.postcode&&!/^\d{4}$/.test(form.postcode))e.postcode='Australian postcodes have 4 digits';
 F.forEach(f=>{$('#e-'+f[0]).textContent=e[f[0]]||'';$('#f-'+f[0]).setAttribute('aria-invalid',!!e[f[0]])});
 const k=F.find(f=>e[f[0]]);if(k)$('#f-'+k[0]).focus();return !k}
let tt;const toast=t=>{$('#toast').textContent=t;$('#toast').className='on';clearTimeout(tt);tt=setTimeout(()=>$('#toast').className='',2200)};
const page=()=>MODE==='hash'?(location.hash.slice(1)||'home'):document.body.dataset.page;
function entered(){const n=page();done=n==='checkout'?done:null;draw();
 if(n.startsWith('p-')&&by(n.slice(2)))track('view_item',[{p:by(n.slice(2)),q:1}],by(n.slice(2)).price);
 if(n==='checkout'&&lines().length&&!done)track('begin_checkout',lines(),total())}
function go(){$('#main').innerHTML=route(page());const h=$('#main h1');if(MODE==='hash')document.title=page()==='home'?SITE.name:h.textContent+' | '+SITE.name;scrollTo(0,0);entered()}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(b.id==='cartBtn')$('#cart').showModal();
 if(d.add){const q='qty' in d?Math.max(1,Math.min(20,+$('#qty').value||1)):1;cart[d.add]=Math.min(20,(cart[d.add]||0)+q);save();draw();track('add_to_cart',[{p:by(d.add),q}],by(d.add).price*q);toast(by(d.add).name+' added to cart')}
 if(d.inc)cart[d.inc]=Math.min(20,cart[d.inc]+1);
 if(d.dec&&--cart[d.dec]<1)delete cart[d.dec];
 if(d.del)delete cart[d.del];
 if(d.inc||d.dec||d.del){save();draw()}
 if('close' in d)$('#cart').close()});
document.addEventListener('click',e=>{if(e.target.id==='cart')e.target.close()});
document.addEventListener('input',e=>{if(e.target.form&&e.target.form.id==='coForm'){form[e.target.name]=e.target.value;e.target.removeAttribute('aria-invalid');$('#e-'+e.target.name).textContent=''}});
document.addEventListener('submit',e=>{if(e.target.id!=='coForm')return;e.preventDefault();if(!check())return;done={total:total()};
 if(SITE.live)track('purchase',lines(),total(),'order-'+Date.now()); // on the live shop this fires only after the provider confirms payment
 cart={};save();draw();scrollTo(0,0)});
function start(s){if(s&&s.form)form=s.form;
 if(MODE==='hash'){document.getElementById('app').innerHTML=shell('');addEventListener('hashchange',go);go()}else entered();
 loadPixels()}
const h=window.claude&&window.claude.hot;
if(h&&h.snapshot)h.snapshot(()=>({form}));
if(h&&h.ready)h.ready(start);else start(h&&h.data);
if(MODE==='static'&&'serviceWorker' in navigator)navigator.serviceWorker.register(BASE+'/sw.js');
}
