/* Локальный резервный режим для браузеров без встроенных диалогов. */
(function(){
  'use strict';
  var dialogs=document.querySelectorAll('dialog');
  if(!dialogs.length||typeof dialogs[0].showModal==='function')return;
  var active,trigger,shade=document.createElement('div');
  shade.className='demo-shade';
  shade.hidden=true;
  document.body.appendChild(shade);
  function open(){
    active=this;
    trigger=document.activeElement;
    active.setAttribute('open','');
    active.open=true;
    active.setAttribute('aria-modal','true');
    active.setAttribute('role','dialog');
    document.body.classList.add('demo-lock');
    shade.hidden=false;
    var start=active.querySelector('button');
    if(start)start.focus();
  }
  function close(){
    if(active!==this)return;
    this.removeAttribute('open');
    this.open=false;
    shade.hidden=true;
    active=null;
    document.body.classList.remove('demo-lock','lock');
    if(trigger&&trigger.focus)trigger.focus();
    this.dispatchEvent(new Event('close'));
  }
  for(var i=0;i<dialogs.length;i++){
    dialogs[i].classList.add('demo-legacy');
    dialogs[i].showModal=open;
    dialogs[i].close=close;
  }
  shade.onclick=function(){if(active)active.close()};
  document.addEventListener('keydown',function(e){
    if(!active)return;
    if(e.key==='Escape'){active.close();return}
    if(e.key!=='Tab')return;
    var items=Array.prototype.filter.call(active.querySelectorAll('button,input,select,a[href]'),function(x){return !x.disabled&&x.offsetWidth});
    var first=items[0],last=items[items.length-1];
    if(first&&e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(last&&!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  });
}());
