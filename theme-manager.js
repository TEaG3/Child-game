(()=>{'use strict';
const KEY='littleMuslimTheme';
const themes=[
 {id:'morning',name:'صبحي',icon:'☀️',color:'#145b48'},
 {id:'night',name:'ليلي',icon:'🌙',color:'#101820'},
 {id:'beige',name:'بيج',icon:'🟤',color:'#796044'},
 {id:'mint',name:'أخضر فاتح',icon:'🌿',color:'#17664c'}
];
let selected='morning';
try{const saved=localStorage.getItem(KEY);if(themes.some(t=>t.id===saved))selected=saved;}catch(_){}
function ensureButton(){
 if(document.querySelector('[data-theme-toggle]'))return;
 const header=document.querySelector('header');if(!header)return;
 const theme=themes.find(t=>t.id===selected)||themes[0];
 const btn=document.createElement('button');btn.type='button';btn.className='theme-toggle';btn.setAttribute('data-theme-toggle','');
 btn.textContent=theme.icon;btn.title='المظهر الحالي: '+theme.name+' — اضغط للتغيير';btn.setAttribute('aria-label','المظهر الحالي '+theme.name+'، اضغط للتغيير');
 header.appendChild(btn);
}
function apply(){
 const theme=themes.find(t=>t.id===selected)||themes[0];
 document.documentElement.dataset.theme=theme.id;
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',theme.color);
 ensureButton();
 document.querySelectorAll('[data-theme-toggle]').forEach(btn=>{
  btn.textContent=theme.icon;btn.title='المظهر الحالي: '+theme.name+' — اضغط للتغيير';
  btn.setAttribute('aria-label','المظهر الحالي '+theme.name+'، اضغط للتغيير');
 });
}
function next(){const i=themes.findIndex(t=>t.id===selected);selected=themes[(i+1)%themes.length].id;try{localStorage.setItem(KEY,selected)}catch(_){}apply();}
apply();
if(window.MutationObserver){const observer=new MutationObserver(()=>{if(!document.querySelector('[data-theme-toggle]'))ensureButton();});observer.observe(document.documentElement,{childList:true,subtree:true});}
document.addEventListener('click',e=>{const btn=e.target.closest&&e.target.closest('[data-theme-toggle]');if(btn){e.preventDefault();next();}});
window.LittleMuslimThemes={get current(){return selected;},set(id){if(themes.some(t=>t.id===id)){selected=id;try{localStorage.setItem(KEY,id)}catch(_){}apply();}},list:themes.map(t=>({id:t.id,name:t.name}))};
})();