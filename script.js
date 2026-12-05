/* All page content (text, products, prices, images) now lives in the HTML files for SEO.
   This file only adds behaviour: cart, filters, slider, checkout and WhatsApp ordering. */
const CONFIG={
 whatsapp:'918722827574' // <-- REPLACE with your WhatsApp business number (country code + number, no + or spaces).
                         // Also replace 918722827574 inside the HTML files (search for it in your editor).
};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fmt=n=>'₹'+Number(n).toLocaleString('en-IN');
const pct=(a,b)=>a>0?Math.round((a-b)/a*100):0;
const qs=k=>new URLSearchParams(location.search).get(k);
const num=t=>+String(t||'').replace(/[^\d.]/g,'')||0;
/* Reads a saree's name, prices and image from what is VISIBLE on the card / product page.
   So sorting, discount % and the cart always match the prices you see. You only need data-id (and data-cat if you like). */
function info(el){const o=$('.pr b,.big',el),w=$('.pr s,s',el),h=$('h3 a,h3,h1',el),i=$('img',el),sw=$('.sw .on',el),c=sw?sw.dataset.colour:'',t=((h&&h.textContent)||el.dataset.name||'').trim().replace(/\s+/g,' ');
 /* with colour swatches: the cart key and name include the selected colour */
 return{id:el.dataset.id+(sw?'-'+sw.dataset.key:''),name:t+(c?' – '+c:''),colour:c,offer:num(o&&o.textContent)||+el.dataset.offer||0,price:num(w&&w.textContent)||+el.dataset.price||0,img:(i&&i.getAttribute('src'))||el.dataset.img,cat:el.dataset.cat||'',isNew:+el.dataset.new||0}}
const getCart=()=>{try{return JSON.parse(localStorage.getItem('raga_cart'))||[]}catch(e){return[]}};
const setCart=c=>{try{localStorage.setItem('raga_cart',JSON.stringify(c))}catch(e){}badge()};
const totals=()=>getCart().reduce((t,l)=>({sub:t.sub+l.price*l.qty,pay:t.pay+l.offer*l.qty,n:t.n+l.qty}),{sub:0,pay:0,n:0});
const badge=()=>{$('#bd').textContent=totals().n};
/* Toast: slides in at the top, success icon + message, "View Cart" shortcut, auto-hides after 3.5s. Same toast(message) call as before. */
function toast(m){let t=$('#rt');
 if(!t){t=document.createElement('div');t.id='rt';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}
 const add=/^added/i.test(m),upd=/^cart updated/i.test(m),rm=/^removed/i.test(m),ok=add||upd||rm,
  txt=add?'Added to Cart Successfully!':upd?'Cart Updated Successfully!':rm?'Removed from Cart':m,
  link=(add||upd)&&!$('#cartFull')?'<a href="cart.html">View Cart</a>':'';
 t.className=ok?'ok':'inf';
 t.innerHTML='<span class="rt-i" aria-hidden="true">'+(ok?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 7v6M12 17h.01"/></svg>')+'</span><span class="rt-b"><b></b>'+link+'</span><button type="button" class="rt-x" aria-label="Dismiss">&times;</button><i class="rt-p"></i>';
 $('b',t).textContent=txt;$('.rt-x',t).onclick=()=>t.classList.remove('on');
 t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),3500)}
const qtyOf=id=>(getCart().find(x=>x.id==id)||{}).qty||0;
/* Sets a product's cart quantity. 0 removes it from the cart. */
function setQty(el,q){const d=info(el),was=qtyOf(d.id);let c=getCart();const l=c.find(x=>x.id==d.id);
 if(q<=0)c=c.filter(x=>x.id!=d.id);else if(l)l.qty=Math.min(20,q);else c.push({id:d.id,name:d.name,price:d.price,offer:d.offer,img:d.img,qty:q});
 setCart(c);sync();toast(q<=0?'Removed from cart':was?'Cart updated':'Added to cart ✓')}
/* The - qty + stepper is always visible and shows the real cart quantity (0 if not in cart).
   The Add to Cart button always stays visible too. */
function sync(){$$('[data-product]').forEach(el=>{const a=$('[data-add]',el);if(!a)return;const q=qtyOf(info(el).id);let s=$('.qty',el);
 if(!s){s=document.createElement('div');s.className='qty';s.innerHTML='<button type="button" data-s="-1" aria-label="Remove one">−</button><span></span><button type="button" data-s="1" aria-label="Add one">+</button>';a.after(s)}
 $('span',s).textContent=q;a.hidden=false})}
const wa=t=>`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;

/* Discount % is written in the HTML; this keeps it in sync if you edit data-price / data-offer */
$$('[data-product]').forEach(p=>{const b=$('.js-pct',p),d=info(p);if(b&&d.price>d.offer)b.textContent=pct(d.price,d.offer)+'% OFF'});
badge();sync();addEventListener('pageshow',sync);addEventListener('storage',()=>{badge();sync()});
$('#mb').onclick=()=>$('#nav').classList.toggle('open');
$$('[data-note]').forEach(a=>a.onclick=e=>{e.preventDefault();alert(a.dataset.note)});
document.addEventListener('click',e=>{
 const s=e.target.closest('[data-s]');
 if(s){const p=s.closest('[data-product]'),n=qtyOf(info(p).id)+ +s.dataset.s;if(n>=0)setQty(p,n);return}
 const a=e.target.closest('[data-add],[data-buy]');if(!a)return;const p=a.closest('[data-product]'),q=qtyOf(info(p).id);
 if(a.hasAttribute('data-buy')){if(!q)setQty(p,1);location='checkout.html'}   // Buy Now: add one only if not in cart, then go to checkout
 else setQty(p,q+1)});                                                          // Add to Cart: adds one more each click
const nl=$('#nlf');if(nl)nl.onsubmit=e=>{e.preventDefault();toast('Thanks! (Connect this form to your email tool)');nl.reset()};

/* ---- Hero slider ---- */
if($('.sld')){const sl=$$('.sl'),ds=$$('.dots button');let i=0,h;
 const go=k=>{i=(k+sl.length)%sl.length;sl.forEach((x,j)=>x.classList.toggle('on',j==i));ds.forEach((x,j)=>x.classList.toggle('on',j==i));rs()};
 const rs=()=>{clearInterval(h);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)h=setInterval(()=>go(i+1),6000)};
 ds.forEach((b,k)=>b.onclick=()=>go(k));$('.ar.l').onclick=()=>go(i-1);$('.ar.r').onclick=()=>go(i+1);
 $('.sld').onmouseenter=()=>clearInterval(h);$('.sld').onmouseleave=rs;go(0)}

/* ---- Shop filters (cards are already in the HTML; this only shows/hides/sorts) ---- */
if($('#g')){const g=$('#g'),cs=$('#cat'),all=$$('.card',g),v=x=>info(x);
 const want=qs('cat');if(want&&![...cs.options].some(o=>o.value.toLowerCase()==want.toLowerCase())){const o=document.createElement('option');o.textContent=want;cs.appendChild(o)} // e.g. footer link ?cat=Ilkal
 cs.value=want||'';$('#srt').value=qs('sort')||'';$('#q').value=qs('q')||'';
 /* A saree matches a category if its data-cat equals it OR its visible name contains it (so "Kasuti", "Viscose Silk" etc. work) */
 const hit=(x,c)=>!c||v(x).cat.toLowerCase()==c.toLowerCase()||v(x).name.toLowerCase().includes(c.toLowerCase());
 const run=()=>{const q=$('#q').value.toLowerCase().trim(),c=cs.value,s=$('#srt').value;let l=[...all];
  if(s=='new')l.sort((a,b)=>v(b).isNew-v(a).isNew);
  if(s=='lo')l.sort((a,b)=>v(a).offer-v(b).offer);
  if(s=='hi')l.sort((a,b)=>v(b).offer-v(a).offer);
  if(s=='off')l.sort((a,b)=>pct(v(b).price,v(b).offer)-pct(v(a).price,v(a).offer));
  let n=0;l.forEach(x=>{const ok=hit(x,c)&&v(x).name.toLowerCase().includes(q);x.hidden=!ok;n+=ok;g.appendChild(x)});$('#none').hidden=n>0};
 ['input','change'].forEach(e=>$$('#q,#cat,#srt').forEach(x=>x.addEventListener(e,run)));run();if(location.hash=='#search')$('#q').focus()}

/* ---- Product page: thumbnails, zoom, colour swatches ---- */
if($('#mi')){const pd=$('[data-product]'),bind=()=>$$('.th img').forEach(i=>i.onclick=()=>{$('#mm').src=i.src;$$('.th img').forEach(x=>x.classList.remove('on'));i.classList.add('on')});bind();
 $$('.sw button').forEach(b=>b.onclick=()=>{$$('.sw button').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');
  const im=b.dataset.imgs.split('|'),o=+b.dataset.offer,p=+b.dataset.price,nm=$('h1').textContent+' – '+b.dataset.colour;
  $('#mm').src=im[0];$('#mm').alt=nm;$('.th').innerHTML=im.length>1?im.map((x,k)=>`<img src="${x}" alt="${nm} view ${k+1}" class="${k?'':'on'}" width="72" height="90">`).join(''):'';bind();
  $('.big',pd).textContent=fmt(o);$('s',pd).textContent=fmt(p);$('.js-pct',pd).textContent=pct(p,o)+'% OFF';$('#cn').textContent=b.dataset.colour;sync();
  if(location.hash!=='#'+b.dataset.key)history.replaceState(null,'','#'+b.dataset.key)});
 const f=$$('.sw button').find(b=>b.dataset.key==location.hash.slice(1));if(f&&!f.classList.contains('on'))f.click();   // e.g. page.html#royal-blue opens that colour
 $('#mi').onmousemove=e=>{const r=e.currentTarget.getBoundingClientRect();$('#mm').style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`}}

/* ---- Cart page (user-specific, so it is rendered from localStorage) ---- */
function drawTotals(){const t=totals();$('#tSub').textContent=fmt(t.sub);$('#tDisc').textContent='− '+fmt(t.sub-t.pay);$('#tPay').textContent=fmt(t.pay)}
function drawCart(){const c=getCart();$('#cartEmpty').hidden=c.length>0;$('#cartFull').hidden=!c.length;if(!c.length)return;
 $('#lines').innerHTML=c.map(l=>`<div class="ln"><img src="${l.img}" alt="${l.name}"><div><h3>${l.name}</h3><span class="pr"><b>${fmt(l.offer)}</b> <s>${fmt(l.price)}</s></span><br><small>${pct(l.price,l.offer)}% off</small></div><div><div class="qty"><button aria-label="Less" data-d="-1" data-id="${l.id}">−</button><span>${l.qty}</span><button aria-label="More" data-d="1" data-id="${l.id}">+</button></div><p><b>${fmt(l.offer*l.qty)}</b></p><a class="lnk" href="#" data-rm="${l.id}">Remove</a></div></div>`).join('');drawTotals()}
if($('#cartFull')){drawCart();$('#lines').addEventListener('click',e=>{const b=e.target.closest('[data-d],[data-rm]');if(!b)return;e.preventDefault();let c=getCart();
 if(b.dataset.rm){c=c.filter(x=>x.id!=b.dataset.rm);toast('Removed from cart')}else{const l=c.find(x=>x.id==b.dataset.id),nq=l.qty+ +b.dataset.d;if(nq<1){c=c.filter(x=>x!=l);toast('Removed from cart')}else l.qty=Math.min(20,nq)}setCart(c);drawCart()})}

/* ---- Checkout + WhatsApp order ---- */
if($('#coFull')){const c=getCart();$('#coEmpty').hidden=c.length>0;$('#coFull').hidden=!c.length;
 if(c.length){$('#coLines').innerHTML=c.map(l=>`<p><span>${l.name} × ${l.qty}<br><small>${fmt(l.offer)} each</small></span><span>${fmt(l.offer*l.qty)}</span></p>`).join('');drawTotals()}
 const ph=v=>/^[6-9]\d{9}$/.test(v);
 const all={name:v=>v.trim().length>=2||'Enter your full name',mobile:v=>ph(v)||'Enter a valid 10-digit mobile number',wa:v=>ph(v)||'Enter a valid 10-digit WhatsApp number',email:v=>!v||/^\S+@\S+\.\S+$/.test(v)||'Enter a valid email',addr:v=>v.trim().length>=10||'Enter your complete address',city:v=>v.trim().length>=2||'Enter your city',state:v=>v.trim().length>=2||'Enter your state',pin:v=>/^\d{6}$/.test(v)||'Enter a valid 6-digit PIN code'};
 const rules={};Object.keys(all).forEach(k=>{if($('#'+k))rules[k]=all[k]});   // only checks fields that exist in your HTML (WhatsApp / email may be removed)
 const chk=k=>{const e=$('#'+k),r=rules[k](e.value),ok=r===true,er=$('#e_'+k);if(er)er.textContent=ok?'':r;e.classList.toggle('bad',!ok);return ok};
 Object.keys(rules).forEach(k=>$('#'+k).addEventListener('blur',()=>chk(k)));
 $('#f').onsubmit=e=>{e.preventDefault();const L=getCart();if(!L.length){toast('Your cart is empty');return}
  const bad=Object.keys(rules).filter(k=>!chk(k));if(bad.length){$('#'+bad[0]).focus();toast('Please fix the highlighted fields');return}
  const t=totals(),v=k=>$('#'+k)?$('#'+k).value.trim():'';let n=+(localStorage.getItem('raga_order')||1000)+1;try{localStorage.setItem('raga_order',n)}catch(x){}const id='RAGA'+n;
  const msg=`NEW ORDER - RAGA ILKAL SAREES\n\nOrder ID: ${id}\n\nCUSTOMER DETAILS:\nName: ${v('name')}\nPhone: ${v('mobile')}\nWhatsApp: ${v('wa')||v('mobile')}\n${v('email')?'Email: '+v('email')+'\n':''}Address: ${v('addr')}, ${v('city')}, ${v('state')} - ${v('pin')}\n\nORDER DETAILS:\n${L.map((l,i)=>`${i+1}. ${l.name}\nQuantity: ${l.qty}\nPrice: ${fmt(l.offer)} each`).join('\n')}\n\nSubtotal: ${fmt(t.sub)}\nDiscount: ${fmt(t.sub-t.pay)}\nTotal: ${fmt(t.pay)}\n${v('ins')?'\nNotes: '+v('ins')+'\n':''}\nPlease confirm my order.`;
  const url=wa(msg),w=window.open(url,'_blank');if(!w){location.href=url;return}   // if the browser blocks the new tab, go to WhatsApp in this tab
  $('#sent').innerHTML=`<div class="note"><b>Order ${id} is not complete yet.</b><br>WhatsApp should now be open with your order message. Please press <b>Send</b> in WhatsApp to place your order. We will confirm it with you there.<br><br><a class="btn g" href="${url}" target="_blank" rel="noopener">Open WhatsApp again</a> <button type="button" class="btn o" id="clr">I've sent it – clear cart</button></div>`;
  $('#sent').scrollIntoView({behavior:'smooth',block:'center'});
  $('#clr').onclick=()=>{setCart([]);location='index.html'}}}

/* ---- Contact form ---- */
const cf=$('#cf');if(cf)cf.onsubmit=e=>{e.preventDefault();window.open(wa(`Hello, I'm ${$('#cn').value.trim()}.\n${$('#cm').value.trim()}`),'_blank')};


/* ---- Card hover image swap: saree -> pallu -> blouse ... (first image is the main photo).
   Desktop: shows the next photo(s) while the mouse is over the card image. Phones: swipe left/right (dots show how many). ---- */
function hover(box){box.onmouseenter=box.onmouseleave=box.ontouchstart=box.ontouchend=box.onclick=null;clearInterval(box._t);$$('.cd',box).forEach(x=>x.remove());box.classList.remove('hv');
 const im=$$('img',box);if(im.length<2)return;let i=0,x0=null;box.classList.add('hv');
 const dots=document.createElement('div');dots.className='cd';dots.innerHTML=im.map(()=>'<i></i>').join('');box.append(dots);
 const show=k=>{i=(k+im.length)%im.length;im.forEach((x,j)=>x.classList.toggle('on',j==i));$$('i',dots).forEach((x,j)=>x.classList.toggle('on',j==i))};show(0);
 box.onmouseenter=()=>{show(1);if(im.length>2){clearInterval(box._t);box._t=setInterval(()=>show(i+1),1200)}};
 box.onmouseleave=()=>{clearInterval(box._t);show(0)};
 box.ontouchstart=e=>{x0=e.touches[0].clientX};
 box.ontouchend=e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){show(i+(dx<0?1:-1));box._sw=1}};
 box.onclick=e=>{if(box._sw){e.preventDefault();box._sw=0}}}
$$('.im').forEach(hover);

/* ---- Colour swatches on cards: choosing a colour swaps that card's photos, price, badge and links.
   Add to Cart on the card then adds the selected colour. ---- */
document.addEventListener('click',e=>{const b=e.target.closest('.card .sw button');if(!b)return;const c=b.closest('.card');
 $$('.sw button',c).forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});b.classList.add('on');b.setAttribute('aria-pressed','true');
 const o=+b.dataset.offer,p=+b.dataset.price,box=$('.im',c),nm=$('h3 a',c).textContent.trim();
 $$('img',box).forEach(x=>x.remove());
 b.dataset.imgs.split('|').forEach((src,k)=>box.insertBefore(Object.assign(document.createElement('img'),{src,alt:nm+' – '+b.dataset.colour+(k?' pallu close-up':''),loading:'lazy',width:600,height:800}),$('.badge',box)));
 $('.pr b',c).textContent=fmt(o);$('.pr s',c).textContent=fmt(p);$('.js-pct',c).textContent=pct(p,o)+'% OFF';$('.cn b',c).textContent=b.dataset.colour;
 $$('a[href]',c).forEach(a=>a.setAttribute('href',a.getAttribute('href').split('#')[0]+'#'+b.dataset.key));   // links open this colour on the product page
 hover(box);sync()});


/* =====================================================================
   UI ADD-ONS (added): SOLD OUT badge, new cart toast styling, YEAR-END SALE popup.
   Everything below is self-contained; it does not change cart / checkout logic.
   ===================================================================== */

/* ---- Styles for the add-ons (injected, so no HTML / style.css edits are needed).
   Tweak the 4 colours here to match your theme exactly. ---- */
(function(){const st=document.createElement('style');st.id='raga-addons-css';st.textContent=`
:root{--rg-a:#7b1e2e;--rg-b:#4a0f1b;--rg-gold:#c9a24a;--rg-cream:#fff8ec}
/* SOLD OUT overlay (sits on top of the photo, does not affect layout) */
.so{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.45);pointer-events:none}
.so span{background:linear-gradient(135deg,var(--rg-a),var(--rg-b));color:var(--rg-cream);border:1.5px solid var(--rg-gold);padding:.55em 1.4em;border-radius:4px;font-weight:800;font-size:clamp(.85rem,2.4vw,1.15rem);letter-spacing:.2em;text-transform:uppercase;box-shadow:0 6px 18px rgba(0,0,0,.28);transform:rotate(-8deg);white-space:nowrap}
[data-sold] .qty{display:none!important}
.card[data-sold]{pointer-events:none;cursor:not-allowed;user-select:none}
.card[data-sold] .im img,.card[data-sold] .ci{opacity:.6}
.card[data-sold] .badge:not(.so){opacity:.6}
[data-sold] [data-add][disabled],[data-sold] [data-buy][disabled]{opacity:.55;cursor:not-allowed}
/* Cart toast */
#rt{position:fixed;top:84px;right:16px;z-index:10000;display:flex;align-items:center;gap:12px;box-sizing:border-box;min-width:260px;max-width:min(380px,calc(100vw - 32px));padding:13px 12px 16px 14px;background:#fff;color:#2b2b2b;border-radius:12px;border-left:4px solid var(--rg-gold);box-shadow:0 14px 34px rgba(0,0,0,.2);overflow:hidden;font-family:inherit;font-size:14px;line-height:1.3;opacity:0;visibility:hidden;transform:translateX(28px);transition:opacity .3s ease,transform .3s ease,visibility .3s}
#rt.on{opacity:1;visibility:visible;transform:none}
#rt .rt-i{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#1f9d55;color:#fff}
#rt.inf .rt-i{background:var(--rg-a)}
#rt .rt-b{flex:1;display:flex;flex-direction:column;gap:2px}
#rt .rt-b b{font-weight:700}
#rt .rt-b a{color:var(--rg-a);font-weight:600;font-size:13px;text-decoration:underline}
#rt .rt-x{flex:none;background:none;border:0;font-size:22px;line-height:1;color:#777;cursor:pointer;padding:2px 4px}
#rt .rt-p{position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--rg-gold);transform-origin:left;transform:scaleX(0)}
#rt.on .rt-p{animation:rtp 3.5s linear forwards}
@keyframes rtp{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@media(max-width:600px){#rt{top:calc(env(safe-area-inset-top,0px) + 64px);left:12px;right:12px;max-width:none;min-width:0;transform:translateY(-24px)}#rt.on{transform:none}}
/* YEAR-END SALE popup */
#ye{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,6,10,.6);opacity:0;transition:opacity .3s ease}
#ye[hidden]{display:none}
#ye.on{opacity:1}
#ye .ye-c{position:relative;box-sizing:border-box;width:100%;max-width:440px;padding:44px 28px 34px;text-align:center;color:var(--rg-cream);background:radial-gradient(circle at 50% 0,rgba(201,162,74,.28),transparent 60%),linear-gradient(160deg,var(--rg-a),var(--rg-b));border:1.5px solid var(--rg-gold);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.45),inset 0 0 0 6px rgba(201,162,74,.12);transform:translateY(28px) scale(.94);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
#ye.on .ye-c{transform:none}
#ye .ye-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:var(--rg-cream);font-size:24px;line-height:1;cursor:pointer}
#ye .ye-x:hover,#ye .ye-x:focus-visible{background:rgba(255,255,255,.28)}
#ye .ye-o{color:var(--rg-gold);font-size:1.4rem;letter-spacing:.5em;margin:0 0 6px}
#ye .ye-k{margin:0 0 10px;font-size:.75rem;font-weight:600;letter-spacing:.25em;color:var(--rg-gold)}
#ye h2{margin:0 0 12px;color:var(--rg-cream);font-size:clamp(1.9rem,8vw,2.6rem);font-weight:800;letter-spacing:.08em;line-height:1.1}
#ye .ye-m{margin:0 auto 26px;max-width:320px;font-size:1.02rem;line-height:1.5;opacity:.95}
#ye .ye-b{display:inline-block;padding:.9em 2.4em;border-radius:999px;background:linear-gradient(135deg,#e6c36a,var(--rg-gold));color:var(--rg-b);font-weight:800;letter-spacing:.14em;text-decoration:none;box-shadow:0 8px 20px rgba(0,0,0,.3);transition:transform .2s ease,box-shadow .2s ease}
#ye .ye-b:hover,#ye .ye-b:focus-visible{transform:translateY(-2px);box-shadow:0 12px 26px rgba(0,0,0,.38)}
@media(prefers-reduced-motion:reduce){#rt,#ye,#ye .ye-c{transition:none}#rt.on .rt-p{animation:none}}
`;document.head.appendChild(st)})();

/* ---- SOLD OUT: list the data-id of every sold-out saree here. "4" = Ilkal Cotton Zari lining (all 3 colours).
   To mark another saree sold out later, add its data-id, e.g. ['4','6']. Works on the shop grid, product page and anywhere else the card/page uses data-product. ---- */
const SOLD_OUT=['4','20'];
$$('[data-product]').forEach(el=>{if(!SOLD_OUT.includes(String(el.dataset.id)))return;
 el.setAttribute('data-sold','');
 const box=$('.im',el)||$('#mi',el)||$('#mi');
 if(box&&!$('.so',box)){if(getComputedStyle(box).position==='static')box.style.position='relative';
  const o=document.createElement('div');o.className='so';o.setAttribute('aria-label','Sold out');o.innerHTML='<span>Sold Out</span>';box.appendChild(o)}
 $$('[data-add],[data-buy]',el).forEach(b=>{b.disabled=true;b.setAttribute('aria-disabled','true');b.textContent='Sold Out'});
 if(el.classList.contains('card')){el.setAttribute('aria-disabled','true');   // whole card disabled: no link to the details page, no swatches, no keyboard focus
  $$('a,button',el).forEach(x=>{x.tabIndex=-1;x.setAttribute('aria-disabled','true');if(x.tagName=='BUTTON')x.disabled=true})}});
/* Safety net: sold-out sarees can never be added to the cart (runs before the existing click handler). */
document.addEventListener('click',e=>{const p=e.target.closest&&e.target.closest('[data-product][data-sold]');
 if(p&&(e.target.closest('[data-add],[data-buy],[data-s]')||(p.classList.contains('card')&&e.target.closest('a,button')))){e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---- YEAR-END SALE popup: shown once per browser session (not on cart / checkout pages) ---- */
(function(){if($('#cartFull')||$('#coFull'))return;
 const KEY='raga_year_end_seen';try{if(sessionStorage.getItem(KEY))return}catch(e){}
 const d=document.createElement('div');d.id='ye';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','ye-t');
 d.innerHTML='<div class="ye-c"><button type="button" class="ye-x" aria-label="Close">&times;</button><p class="ye-o" aria-hidden="true">✦ ✦ ✦</p><p class="ye-k">RAGA ILKAL SAREES</p><h2 id="ye-t">YEAR-END SALE</h2><p class="ye-m">Celebrate the Year-End with Exclusive Offers!</p><a class="ye-b" href="collections.html">SHOP NOW</a></div>';
 document.body.appendChild(d);
 let back=null;
 const close=()=>{d.classList.remove('on');document.body.style.overflow=d._ov||'';document.removeEventListener('keydown',key);setTimeout(()=>{d.hidden=true},300);if(back&&back.focus)back.focus()};
 const key=e=>{if(e.key==='Escape')close();else if(e.key==='Tab'){const f=$$('button,a',d),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};
 $('.ye-x',d).onclick=close;d.addEventListener('click',e=>{if(e.target===d)close()});
 $('.ye-b',d).addEventListener('click',()=>{d._ov='';document.body.style.overflow='';try{sessionStorage.setItem(KEY,'1')}catch(x){}});   // SHOP NOW follows its link to the shop
 setTimeout(()=>{back=document.activeElement;try{sessionStorage.setItem(KEY,'1')}catch(e){}
  d._ov=document.body.style.overflow;document.body.style.overflow='hidden';d.hidden=false;void d.offsetWidth;d.classList.add('on');document.addEventListener('keydown',key);$('.ye-b',d).focus()},1200)})();