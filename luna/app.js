(function(){
"use strict";
var id=function(n){return document.getElementById(n)};
var cards=document.querySelectorAll('.piece'), selected, dialog=id('detail');
function filter(){
 var count=0;
 for(var i=0;i<cards.length;i++){
  var c=cards[i],match=(!id('type').value||id('type').value===c.dataset.type)&&Number(c.dataset.price)<=Number(id('price').value);
  c.hidden=!match;
  if(match) count++;
 }
 id('count').textContent='Найдено '+count;
 id('empty').hidden=count>0;
}
function total(){
 var p=Number(selected.dataset.price)+(id('pack').checked?250:0);
 id('total').textContent='Итого '+Math.floor(p/1000)+' '+String(p).slice(-3)+' ₽';
}
function edit(){
 id('choices').hidden=false;
 id('done').hidden=true;
 total();
}
function show(c){
 selected=c;
 id('image').src=c.querySelector('img').src;
 id('name').textContent=c.dataset.name;
 id('kind').textContent=c.dataset.type==='Кольца'?'Кольцо':c.dataset.type==='Браслеты'?'Браслет':c.dataset.type;
 id('note').textContent=c.dataset.note;
 id('pack').checked=false;
 id('size').value='17';
 id('sizes').hidden=c.dataset.type!=='Кольца';
 edit();
 document.body.classList.add('lock');
 if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
 dialog.scrollTop=0;
 id('close').focus();
}
function close(){
 if(dialog.close)dialog.close();else dialog.removeAttribute('open');
 document.body.classList.remove('lock');
}
id('type').onchange=id('price').onchange=filter;
id('reset').onclick=function(){id('type').selectedIndex=id('price').selectedIndex=0;filter();id('type').focus()};
for(var i=0;i<cards.length;i++)cards[i].onclick=function(){show(this)};
id('moon').onclick=function(e){e.preventDefault();show(cards[4])};
id('pack').onchange=total;
id('close').onclick=close;
dialog.onclose=function(){document.body.classList.remove('lock')};
dialog.onclick=function(e){if(e.target===dialog)close()};
id('order').onclick=function(){
 id('result').textContent='Хочу заказать '+id('kind').textContent.toLowerCase()+' «'+selected.dataset.name+'»'+(id('sizes').hidden?'':', размер '+id('size').value)+'.\n'+(id('pack').checked?'В подарочной упаковке.':'В обычной упаковке.')+'\n'+id('total').textContent+' без доставки.';
 id('choices').hidden=true;id('done').hidden=false;
 document.querySelector('#done h3').focus();
};
id('change').onclick=function(){edit();id('pack').focus()};
window.addEventListener('pageshow',filter);
filter();
}());
