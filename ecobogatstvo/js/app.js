const P=[
{id:1,c:'honey',n:'Липовый мёд, 500 г',d:'Светлый, ароматный',p:650,e:'🍯',t:'Хит',k:''},
{id:2,c:'honey',n:'Гречишный мёд, 500 г',d:'Тёмный, насыщенный',p:700,e:'🌻',t:'Новинка',k:'b'},
{id:3,c:'honey',n:'Мёд с травами, 250 г',d:'Иммунитет и сон',p:480,e:'🌿',t:'',k:'g'},
{id:4,c:'honey',n:'Мёд в сотах, 400 г',d:'Прямо из улья',p:890,e:'🧱',t:'Хит',k:''},
{id:5,c:'perga',n:'Перга пчелиная, 100 г',d:'Пчелиный хлеб',p:750,e:'🌰',t:'',k:'b'},
{id:6,c:'perga',n:'Цветочная пыльца, 150 г',d:'Витаминная',p:420,e:'🌼',t:'',k:''},
{id:7,c:'prop',n:'Настойка прополиса, 50 мл',d:'На спирту 70%',p:390,e:'🧪',t:'',k:'g'},
{id:8,c:'prop',n:'Прополис натуральный, 30 г',d:'Для настоек и чая',p:350,e:'🟤',t:'',k:'b'},
{id:9,c:'wax',n:'Свеча из вощины',d:'100% воск',p:320,e:'🕯️',t:'',k:''},
{id:10,c:'wax',n:'Бальзам для губ с воском',d:'Мёд и масло ши',p:290,e:'💄',t:'',k:'g'},
{id:11,c:'gift',n:'Набор «Медовый»',d:'3 сорта по 250 г',p:1690,e:'🎁',t:'Хит',k:''},
{id:12,c:'gift',n:'Набор «Здоровье»',d:'Мёд, перга, прополис',p:1990,e:'🎀',t:'',k:'g'}];
const C={all:'Все',honey:'Мёд',perga:'Перга и пыльца',prop:'Прополис',wax:'Воск и свечи',gift:'Подарки'};
const $=s=>document.querySelector(s),rub=n=>n.toLocaleString('ru-RU')+' ₽';
let cat='all',cart=(()=>{try{return JSON.parse(localStorage.getItem('cart')||'{}')}catch(e){return {}}})();
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800)}
function tabs(){$('#tabs').innerHTML=Object.entries(C).map(([k,v])=>`<button data-k="${k}" class="${k==cat?'on':''}">${v}</button>`).join('')}
function grid(){$('#grid').innerHTML=P.filter(x=>cat=='all'||x.c==cat).map(x=>`<div class="card"><div class="ph ${x.k}">${x.t?`<b>${x.t}</b>`:''}${x.e}</div><h3>${x.n}</h3><small>${x.d}</small><div class="price">${rub(x.p)}</div><button class="btn sm" data-add="${x.id}">В корзину</button></div>`).join('')}
function save(){try{localStorage.setItem('cart',JSON.stringify(cart))}catch(e){}draw()}
function draw(){
 const ids=Object.keys(cart),n=ids.reduce((a,i)=>a+cart[i],0),sum=ids.reduce((a,i)=>a+cart[i]*P.find(x=>x.id==i).p,0);
 $('#cnt').style.display=n?'grid':'none';$('#cnt').textContent=n;$('#sum').textContent=rub(sum);
 $('#items').innerHTML=ids.length?ids.map(i=>{const x=P.find(y=>y.id==i);return `<div class="row"><div class="t">${x.e}</div><div><b>${x.n}</b><div class="q"><button data-m="${i}">−</button>${cart[i]}<button data-p="${i}">+</button></div></div><b>${rub(x.p*cart[i])}</b></div>`}).join(''):'<div class="empty">Корзина пуста</div>'}
document.addEventListener('click',e=>{
 const t=e.target;
 if(t.dataset.k){cat=t.dataset.k;tabs();grid()}
 if(t.dataset.add){cart[t.dataset.add]=(cart[t.dataset.add]||0)+1;save();toast('Добавлено в корзину')}
 if(t.dataset.p){cart[t.dataset.p]++;save()}
 if(t.dataset.m){if(--cart[t.dataset.m]<=0)delete cart[t.dataset.m];save()}
 const ct=t.closest('.cat');if(ct){cat=ct.dataset.c;tabs();grid()}
 if(t.closest('#cartBtn'))$('#drawer').classList.add('open');
 if(t.id=='close'||t.id=='drawer')$('#drawer').classList.remove('open');
 if(t.closest('#burger'))$('#nav').classList.toggle('open');
 if(t.closest('#nav a'))$('#nav').classList.remove('open');
});
$('#order').onsubmit=e=>{e.preventDefault();
 if(!Object.keys(cart).length)return toast('Корзина пуста');
 const f=new FormData(e.target),lines=Object.keys(cart).map(i=>{const x=P.find(y=>y.id==i);return `${x.n} × ${cart[i]} = ${rub(x.p*cart[i])}`});
 const msg=`Заказ с сайта\n${lines.join('\n')}\nИтого: ${$('#sum').textContent}\nИмя: ${f.get('name')}\nКонтакт: ${f.get('phone')}\nАдрес: ${f.get('addr')}`;
 $('#rtext').value=msg;$('#res').style.display='block';// TODO: отправка заявки в Telegram/на почту магазина
 cart={};save();toast('Заявка сформирована');e.target.reset()};
$('#copy').onclick=()=>{const t=$('#rtext');t.select();try{navigator.clipboard.writeText(t.value);toast('Скопировано')}catch(_){document.execCommand('copy')}};
tabs();grid();draw();
