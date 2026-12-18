"use strict";
/* 2026-12-07 리뉴얼: GNB/병의원찾기 동작은 renewal.js로 이전. 이 파일은 FAQ 펼치기·맨위로만 담당 */
(function(){
  var btnTop=document.querySelector('.btn-top');
  var main=document.querySelector('main');
  window.addEventListener('scroll',function(){
    if(!btnTop||!main) return;
    btnTop.classList.toggle('active',main.getBoundingClientRect().top<10);
  },{passive:true});
  if(btnTop) btnTop.addEventListener('click',function(){window.scrollTo(0,0);});
  function setAll(type,open){
    document.querySelectorAll('#'+type+'-faq .faq').forEach(function(f){open?f.setAttribute('open',''):f.removeAttribute('open');});
  }
  document.querySelectorAll('.faq-btn__open').forEach(function(b){b.addEventListener('click',function(e){setAll(e.currentTarget.dataset.type,true);});});
  document.querySelectorAll('.faq-btn__close').forEach(function(b){b.addEventListener('click',function(e){setAll(e.currentTarget.dataset.type,false);});});
})();
