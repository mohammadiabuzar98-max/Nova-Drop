const categories=[['Streetwear','Neuer Look','wear'],['Sneaker','Neue Styles','shoe'],['Accessoires','Details zählen','detail']];
const products=[['Nova Oversized Hoodie','Streetwear','79,99 €','Neu'],['Air Nova 360','Sneaker','129,99 €','Bestseller'],['Nightline Cap','Accessoires','29,99 €','Neu'],['Nova Essential Tee','Streetwear','39,99 €','Limited']];
const categoryGrid=document.querySelector('#categoryGrid');
categoryGrid.innerHTML=categories.map(([name,sub])=>`<a class="category-card" href="#bestseller"><h3>${name}</h3><span>${sub} →</span><i class="category-icon"></i></a>`).join('');
const productGrid=document.querySelector('#productGrid');
productGrid.innerHTML=products.map(([name,cat,price,tag])=>`<article class="product-card" data-name="${name}" data-price="${price}"><div class="product-image"><span class="product-tag">${tag}</span></div><div class="product-info"><h3>${name}</h3><p>${cat}</p><div class="product-bottom"><strong>${price}</strong><button class="add-btn" aria-label="${name} in den Warenkorb">+</button></div></div></article>`).join('');
const cart=[];
const drawer=document.querySelector('#cartDrawer'),overlay=document.querySelector('#overlay'),count=document.querySelector('#cartCount'),items=document.querySelector('#cartItems'),total=document.querySelector('#cartTotal');
function openCart(){drawer.classList.add('open');overlay.classList.add('open')}
function closeCart(){drawer.classList.remove('open');overlay.classList.remove('open')}
document.querySelector('#cartToggle').onclick=openCart;document.querySelector('#cartClose').onclick=closeCart;overlay.onclick=closeCart;
document.querySelector('#searchToggle').onclick=()=>document.querySelector('#searchPanel').classList.toggle('open');
document.querySelector('#searchInput').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.product-card').forEach(card=>card.style.display=card.dataset.name.toLowerCase().includes(q)?'':'none')});
document.querySelector('#menuToggle').onclick=()=>document.querySelector('.nav').classList.toggle('open');
document.querySelectorAll('.add-btn').forEach(btn=>btn.onclick=()=>{const card=btn.closest('.product-card');cart.push({name:card.dataset.name,price:card.dataset.price});renderCart();openCart();btn.textContent='✓';setTimeout(()=>btn.textContent='+',700)});
function renderCart(){count.textContent=cart.length;if(!cart.length){items.innerHTML='<p class="empty-cart">Dein Warenkorb ist leer.</p>';total.textContent='0,00 €';return}items.innerHTML=cart.map((item,i)=>`<div class="cart-item"><div><h4>${item.name}</h4><span>${item.price}</span></div><button onclick="removeItem(${i})" aria-label="Entfernen">×</button></div>`).join('');const sum=cart.reduce((n,item)=>n+Number(item.price.replace('.','').replace(',','.').replace(' €','')),0);total.textContent=sum.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'}
window.removeItem=i=>{cart.splice(i,1);renderCart()};
const hero=document.querySelector('#heroVisual'),logo=document.querySelector('.crystal-logo');
if(matchMedia('(pointer:fine)').matches){hero.addEventListener('mousemove',e=>{const r=hero.getBoundingMediaRect?hero.getBoundingMediaRect():hero.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;logo.style.animation='none';logo.style.transform=`translate(-50%,-50%) rotateX(${-y*12}deg) rotateY(${x*16}deg)`});hero.addEventListener('mouseleave',()=>{logo.style.animation='floatLogo 5s ease-in-out infinite';logo.style.transform=''})}
document.querySelector('#nextProducts').onclick=()=>productGrid.scrollBy({left:280,behavior:'smooth'});document.querySelector('#prevProducts').onclick=()=>productGrid.scrollBy({left:-280,behavior:'smooth'});
