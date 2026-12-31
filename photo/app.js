(function(){
"use strict";
var byId=function(s){return document.getElementById(s)};
var all=document.querySelectorAll('.frame'), filters=document.querySelectorAll('.filters button'), list,index;
var viewer=byId('viewer');
function show(n){
 index=(n+list.length)%list.length;
 var card=list[index],img=byId('full');
 img.src=card.href;
 img.alt=card.querySelector('img').alt;
 byId('label').textContent=card.dataset.title+'  ·  '+(index+1)+' / '+list.length;
}
for(var i=0;i<filters.length;i++) filters[i].onclick=function(){
 for(var j=0;j<filters.length;j++)filters[j].setAttribute('aria-pressed',String(this===filters[j]));
 var cards=document.querySelectorAll('.grid .frame');
 for(var k=0;k<cards.length;k++)cards[k].hidden=this!==filters[0]&&cards[k].dataset.kind!==this.textContent;
};
for(var p=0;p<all.length;p++)all[p].onclick=function(e){
 if(!viewer.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();
 list=Array.prototype.filter.call(this.parentNode.children,function(a){return !a.hidden});
 show(list.indexOf(this));
 viewer.showModal();
 document.body.classList.add('lock');
};
viewer.onclose=function(){document.body.classList.remove('lock')};
document.querySelector('.close').onclick=function(){viewer.close()};
viewer.onkeydown=function(e){
 if(e.key==='ArrowRight')show(index+1);
 if(e.key==='ArrowLeft')show(index-1);
};
var startX=0,startY=0;
viewer.ontouchstart=function(e){startX=e.touches[0].clientX;startY=e.touches[0].clientY};
viewer.ontouchend=function(e){
 var dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
 if(!e.touches.length&&Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))show(index+(dx<0?1:-1));
};
byId('next').onclick=function(){show(index+1)};
byId('prev').onclick=function(){show(index-1)};
var plan=byId('format'),extras=byId('extra'),sum=byId('sum'),answer=byId('answer'),order=byId('order');
function update(){
 byId('info').textContent=['1 час · 15 кадров в ретуши','1 час · 20 кадров в ретуши','2 часа · 30 кадров в ретуши'][plan.selectedIndex];
 sum.textContent=(Number(plan.value)+Number(extras.value)).toLocaleString('ru-RU')+' ₽';
 answer.hidden=true;order.textContent='Составить заявку ↗';
}
plan.onchange=extras.onchange=update;
order.onclick=function(){
 if(!answer.hidden){answer.hidden=true;order.textContent='Составить заявку ↗';return}
 answer.textContent='Пример заявки. Интересует «'+plan.options[plan.selectedIndex].text+'». '+extras.options[extras.selectedIndex].text+'. Итого '+sum.textContent+'. Какие даты свободны?';
 answer.hidden=false;order.textContent='Скрыть заявку ↑';
};
window.addEventListener('pageshow',update);update();
}());
