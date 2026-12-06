(()=> {
'use strict';
if(window.__littleMuslimSmartTeacher) return;
window.__littleMuslimSmartTeacher=true;
const script=document.currentScript;
const root=script&&script.src?new URL('.',script.src).href:'./';
const avatar=new URL('aisha.webp',root).href;
const KEY='littleMuslimTeacherAutoRead';
let autoRead=true, lastText='', timer=0, recognition=null, expanded=false, activeLesson=null;
try{const saved=localStorage.getItem(KEY);if(saved==='0')autoRead=false;else if(saved==='1')autoRead=true;}catch(_){}
const style=document.createElement('style');
style.textContent=`
#lmTeacher{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:10020;direction:rtl;font-family:Tahoma,Arial,sans-serif;color:#183b35}
#lmTeacher *{box-sizing:border-box}
#lmTeacher .lm-launch{display:flex;align-items:center;gap:9px;border:2px solid #fff;background:linear-gradient(135deg,#17664c,#145b48);color:#fff;border-radius:999px;padding:8px 15px 8px 9px;min-height:54px;box-shadow:0 8px 26px #103b2f45;font-weight:800;cursor:pointer}
#lmTeacher .lm-launch img{width:36px;height:36px;object-fit:contain;background:#fff;border-radius:50%;padding:2px}
#lmTeacher .lm-panel{display:none;width:min(350px,calc(100vw - 28px));margin-bottom:10px;background:#fff;border:2px solid #cdebd8;border-radius:22px;box-shadow:0 14px 38px #102d2340;overflow:hidden}
#lmTeacher.open .lm-panel{display:block}
#lmTeacher .lm-head{display:flex;align-items:center;gap:10px;padding:12px;background:linear-gradient(120deg,#e5f8ec,#fff4d7)}
#lmTeacher .lm-head img{width:58px;height:58px;object-fit:contain;flex:none}
#lmTeacher .lm-head strong{display:block;font-size:16px;color:#145b48}
#lmTeacher .lm-head small{display:block;color:#567366;margin-top:4px}
#lmTeacher .lm-message{padding:12px 14px;min-height:60px;line-height:1.8;font-size:14px;color:#24483d}
#lmTeacher .lm-status{padding:0 14px 8px;font-size:11px;color:#6b8076}
#lmTeacher .lm-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:0 12px 12px}
#lmTeacher button.lm-action{min-height:44px;border:0;border-radius:12px;padding:9px 10px;background:#e8f5ec;color:#174f3e;font:700 13px Tahoma,Arial;cursor:pointer}
#lmTeacher button.lm-action.primary{background:#145b48;color:#fff}
#lmTeacher button.lm-action[aria-pressed="true"]{background:#fff0c9;color:#654b0a}
#lmTeacher button:focus-visible{outline:3px solid #e6a400;outline-offset:2px}
#lmTeacher .lm-answer{display:flex;gap:7px;padding:0 12px 12px}
#lmTeacher .lm-answer[hidden]{display:none}
#lmTeacher .lm-answer input{flex:1;min-width:0;width:100%;border:1px solid #cde1d3;border-radius:12px;padding:10px;font:14px Tahoma,Arial;background:#fff;color:#183b35}

@media(max-width:420px){#lmTeacher .lm-panel{width:min(320px,calc(100vw - 28px))}#lmTeacher .lm-launch{min-height:50px}}
@media(prefers-reduced-motion:no-preference){#lmTeacher .lm-panel{animation:lmTeacherIn .2s ease-out}@keyframes lmTeacherIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}
`;
document.head.appendChild(style);
const host=document.createElement('aside');
host.id='lmTeacher';host.setAttribute('aria-label','المعلمة الصوتية');
host.innerHTML=`
 <section class="lm-panel" aria-label="لوحة المعلمة">
  <div class="lm-head"><img src="${avatar}" alt="المعلمة عائشة"><div><strong>المعلمة عائشة 🌸</strong><small>أرافقك في صفحات الرحلة</small></div></div>
  <div class="lm-message" id="lmTeacherMessage">مرحباً يا بطل! اضغط «اقرئي الصفحة» لأشرح لك ما يظهر أمامك.</div>
  <div class="lm-status" id="lmTeacherStatus" role="status" aria-live="polite">الاستماع يبدأ فقط عند الضغط على زر الميكروفون، وقد يتطلب إذناً واتصالاً بالإنترنت.</div>
  <div class="lm-controls">
   <button type="button" class="lm-action primary" id="lmTeacherRead">📖 اقرئي الصفحة</button>
   <button type="button" class="lm-action" id="lmTeacherAsk">❓ اختبريني</button>
   <button type="button" class="lm-action" id="lmTeacherListen">🎙️ أجيبيني</button>
   <button type="button" class="lm-action" id="lmTeacherAuto" aria-pressed="${autoRead}">🔁 القراءة التلقائية: ${autoRead?'مفعّلة':'متوقفة'}</button>
   <button type="button" class="lm-action" id="lmTeacherStop">⏹ إيقاف الصوت</button>
  </div>
  <div class="lm-answer" id="lmTeacherAnswerArea" hidden><input id="lmTeacherAnswer" type="text" inputmode="text" autocomplete="off" placeholder="اكتب إجابتك هنا"><button type="button" class="lm-action primary" id="lmTeacherSubmit">إرسال</button></div>
 </section>
 <button type="button" class="lm-launch" id="lmTeacherToggle" aria-expanded="false"><img src="${avatar}" alt=""><span>المعلمة عائشة</span><span aria-hidden="true">💬</span></button>`;
document.body.appendChild(host);
const $=id=>document.getElementById(id);
function status(t){$('lmTeacherStatus').textContent=t;}
function say(t){
 const text=String(t||'').trim();
 $('lmTeacherMessage').textContent=text||'هيا نتعلم معاً!';
 if(!('speechSynthesis' in window)){status('ميزة القراءة الصوتية غير متاحة في هذا المتصفح.');return;}
 try{
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang='ar-SA';utterance.rate=.86;utterance.pitch=1.08;utterance.volume=1;
  const voices=window.speechSynthesis.getVoices();
  const voice=voices.find(v=>/^ar(-|$)/i.test(v.lang))||voices.find(v=>/arab/i.test(v.name));
  if(voice)utterance.voice=voice;
  utterance.onstart=()=>status('المعلمة تقرأ لك الآن…');
  utterance.onend=()=>status(autoRead?'القراءة التلقائية مفعّلة عند الانتقال بين الصفحات.':'اضغط «اقرئي الصفحة» للاستماع مرة أخرى.');
  utterance.onerror=()=>status('تعذّر تشغيل الصوت؛ جرّب زر القراءة مرة أخرى.');
  window.speechSynthesis.speak(utterance);
 }catch(_){status('تعذّر تشغيل القراءة الصوتية على هذا الجهاز.');}
}
function visible(el){return !!(el&&(el.offsetWidth||el.offsetHeight||el.getClientRects().length))&&!el.hidden;}
function currentScope(){
 const active=document.querySelector('main .panel.active,.screen.on,.screen.active,[role="tabpanel"]:not([hidden])');
 if(active&&visible(active))return active;
 const app=document.querySelector('#app');
 if(app&&app.textContent.trim())return app;
 const chooser=document.querySelector('#activityChooser:not([hidden])');
 if(chooser)return chooser;
 const category=document.querySelector('#categoryChooser:not([hidden])');
 if(category)return category;
 return document.querySelector('main')||document.body;
}
function clean(s){return String(s||'').replace(/\s+/g,' ').replace(/[▶◀⬅➡]+/g,' ').trim();}
function pageText(){
 const scope=currentScope();
 const title=scope.querySelector('h1,h2,h3,.panel-head h2,.q')||document.querySelector('main h1,main h2,h1');
 const heading=clean(title&&title.textContent);
 const selectors=['#readWord','.read-word','.word','#mathQuestion','#islamText','.dua','#big-letter','#chosenLetter','#writeTarget','.huge-letter','.question','.prompt','.hint','.q','p','[data-teacher-text]'];
 let detail='';
 for(const selector of selectors){
  const nodes=scope.querySelectorAll(selector);
  for(const node of nodes){
   if(!visible(node)||node.closest('#lmTeacher'))continue;
   const value=clean(node.textContent);
   if(value&&value!==heading&&value.length>5){detail=value;break;}
  }
  if(detail)break;
 }
 if(!detail){
  const candidate=scope.querySelector('.big,.letter-card,.word-card,.question-text');
  if(candidate&&visible(candidate))detail=clean(candidate.textContent);
 }
 const parts=[];
 if(heading)parts.push('وصلنا إلى '+heading+'.');
 if(detail)parts.push(detail.slice(0,260));
 if(parts.length===0){
  const titleText=clean(document.title);
  parts.push('أهلاً بك في '+titleText+'. اختر نشاطاً وسأساعدك على التعلم.');
 }
 parts.push('استمع جيداً، ثم حاول أن تكرر أو تجيب بنفسك. أنت تستطيع!');
 return parts.join(' ');
}
function normalizeArabic(value){
 return String(value||'').toLowerCase().normalize('NFD')
  .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
  .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
  .replace(/[^\p{L}\p{N}]/gu,'');
}
function lessonContext(){
 const scope=currentScope();
 const text=clean(scope.innerText||scope.textContent||'');
 const readWord=scope.querySelector('#readWord,.read-word,.word,[data-current-word]');
 const math=scope.querySelector('#mathQuestion,.math-question,[data-math-question]');
 const islam=scope.querySelector('#islamText,.dua,[data-dua]');
 const bigLetter=scope.querySelector('#big-letter,#chosenLetter,#writeTarget,.big-letter,.letter-card .big');
 const letterName=scope.querySelector('#letter-name-display,.current-letter-text');
 const options=[...scope.querySelectorAll('#readChoices button,#mathChoices button,#quiz-options button,#choices button,.choices button,.opts button,.wc,[data-answer-option]')]
  .filter(visible).map(b=>clean(b.innerText||b.textContent)).filter(Boolean);
 let kind='general', expected='', question='', explanation='';
 if(math){
  kind='math';const q=clean(math.textContent);
  const digits=q.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const m=digits.match(/(\d+)\s*([+＋−-])\s*(\d+)/);
  if(m){const a=+m[1],b=+m[3];expected=String(m[2]==='+'||m[2]==='＋'?a+b:a-b);}
  question='كم ناتج هذه المسألة؟ '+q;explanation='فكر في العملية الحسابية ثم قل الناتج.';
 }else if(readWord){
  kind='reading';expected=clean(readWord.textContent);question='اقرأ الكلمة الظاهرة أمامك.';explanation='حاول أن تنطق الكلمة بوضوح.';
 }else if(islam){
  kind='islam';expected=clean(islam.textContent);question='ردد هذا الذكر بعدي: '+expected;explanation='استمع إلى الذكر وحاول ترديده بهدوء.';
 }else if(letterName||bigLetter){
  kind='letter';
  const glyph=clean((bigLetter&&bigLetter.textContent)||'');
  const letterNames={'ا':'ألف','أ':'ألف','إ':'ألف','آ':'ألف','ب':'باء','ت':'تاء','ث':'ثاء','ج':'جيم','ح':'حاء','خ':'خاء','د':'دال','ذ':'ذال','ر':'راء','ز':'زاي','س':'سين','ش':'شين','ص':'صاد','ض':'ضاد','ط':'طاء','ظ':'ظاء','ع':'عين','غ':'غين','ف':'فاء','ق':'قاف','ك':'كاف','ل':'لام','م':'ميم','ن':'نون','ه':'هاء','ة':'تاء مربوطة','و':'واو','ي':'ياء','ى':'ألف مقصورة'};
  expected=clean((letterName&&letterName.textContent)||letterNames[glyph]||glyph);
  question='ما اسم هذا الحرف؟';explanation='انظر إلى الحرف وحاول أن تقول اسمه.';
 }else if(options.length){
  kind='choice';question='انظر إلى الاختيارات، ثم أخبرني أي إجابة تراها صحيحة.';explanation='فكر جيداً قبل الإجابة.';
 }
 return {kind,expected,question,explanation,options,text};
}
function askLesson(){
 activeLesson=lessonContext();
 let prompt=activeLesson.question||'ماذا تعلمت في هذه الصفحة؟ أخبرني بكلمة واحدة.';
 if(activeLesson.kind==='general')prompt+=' '+pageText();
 say('هيا يا بطل! '+prompt);
}
function evaluateAnswer(answer){
 const spoken=clean(answer), a=normalizeArabic(spoken), lesson=activeLesson||lessonContext();
 if(!a){say('لم أسمع إجابتك بوضوح. حاول مرة أخرى يا بطل.');return;}
 let correct=false,known=false;
 if(lesson.expected){
  known=true;const expected=normalizeArabic(lesson.expected);
  if(lesson.kind==='math'){
   const numberWords={'صفر':'0','واحد':'1','واحدة':'1','اثنان':'2','اثنين':'2','اثنتان':'2','ثلاثة':'3','ثلاث':'3','اربعة':'4','أربعة':'4','اربعه':'4','خمسة':'5','خمس':'5','ستة':'6','ست':'6','سبعة':'7','سبع':'7','ثمانية':'8','ثمان':'8','تسعة':'9','تسع':'9','عشرة':'10'};
   const spokenNumber=numberWords[spoken.trim()]||spoken.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).match(/\d+/)?.[0];
   correct=spokenNumber===lesson.expected;
  }else{
   correct=a===expected||a.includes(expected)||expected.includes(a);
  }
 }
 if(!known){
  say('أحسنت يا بطل على المشاركة! سمعت إجابتك: '+spoken+'. دعنا نراجع الدرس معاً ونحاول مرة أخرى.');
 }else if(correct){
  say('رائع جداً! إجابتك صحيحة. '+(lesson.kind==='math'?'أنت بطل في الحساب!':'أحسنت، واصل التعلم!'));
 }else{
  const hint=lesson.kind==='math'?'تذكر أن تجمع أو تطرح العددين بهدوء.':lesson.kind==='letter'?'استمع إلى اسم الحرف مرة أخرى ثم حاول.':'استمع إلى الكلمة مرة أخرى ورددها ببطء.';
  say('محاولة جميلة! لا بأس، نتعلم من المحاولة. '+hint+(lesson.expected?' الإجابة التي نتدرب عليها هي: '+lesson.expected+'.':''));
 }
}

function readPage(force){
 const text=pageText();
 if(!force&&text===lastText)return;
 lastText=text;
 say(text);
}
function scheduleRead(force){
 clearTimeout(timer);
 timer=setTimeout(()=>{if(autoRead)readPage(!!force);},650);
}
$('lmTeacherToggle').addEventListener('click',()=>{
 expanded=!expanded;host.classList.toggle('open',expanded);
 $('lmTeacherToggle').setAttribute('aria-expanded',String(expanded));
 if(expanded){say('مرحباً يا بطل! أنا المعلمة عائشة. أستطيع قراءة الصفحة ومساعدتك على التعلم.');}
});
$('lmTeacherRead').addEventListener('click',()=>readPage(true));
$('lmTeacherAsk').addEventListener('click',askLesson);
$('lmTeacherStop').addEventListener('click',()=>{
 if('speechSynthesis'in window)window.speechSynthesis.cancel();
 if(recognition)try{recognition.stop()}catch(_){}
 status('تم إيقاف الصوت.');
});
$('lmTeacherAuto').addEventListener('click',()=>{
 autoRead=!autoRead;
 try{localStorage.setItem(KEY,autoRead?'1':'0')}catch(_){}
 $('lmTeacherAuto').setAttribute('aria-pressed',String(autoRead));
 $('lmTeacherAuto').textContent='🔁 القراءة التلقائية: '+(autoRead?'مفعّلة':'متوقفة');
 status(autoRead?'ستقرأ المعلمة المحتوى عند الانتقال بين الأنشطة.':'لن تقرأ تلقائياً؛ يمكنك تشغيل القراءة يدوياً.');
 if(autoRead)readPage(true);
});
function submitTypedAnswer(){
 const field=$('lmTeacherAnswer'),answer=field.value.trim();
 if(!answer){status('اكتب إجابتك أولاً.');field.focus();return;}
 evaluateAnswer(answer);field.value='';
}
$('lmTeacherSubmit').addEventListener('click',submitTypedAnswer);
$('lmTeacherAnswer').addEventListener('keydown',e=>{if(e.key==='Enter')submitTypedAnswer();});
$('lmTeacherListen').addEventListener('click',()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('lmTeacherAnswerArea').hidden=false;status('التعرّف الصوتي غير متاح هنا. يمكنك كتابة إجابتك في المربع.');return;}
 $('lmTeacherAnswerArea').hidden=true;
 try{
  if(recognition)recognition.stop();
  recognition=new SR();recognition.lang='ar-SA';recognition.interimResults=false;recognition.maxAlternatives=1;
  status('أنا أستمع إليك… تكلّم بوضوح.');
  recognition.onresult=e=>{
   const answer=e.results&&e.results[0]&&e.results[0][0]?e.results[0][0].transcript:'';
   if(answer)evaluateAnswer(answer);
   else status('لم أسمع إجابة واضحة. حاول مرة أخرى.');
  };
  recognition.onerror=()=>status('لم أتمكن من سماعك. تأكد من إذن الميكروفون ثم حاول مجدداً.');
  recognition.onend=()=>{if(!$('lmTeacherStatus').textContent.includes('سمعتك'))status('انتهى الاستماع.');};
  recognition.start();
 }catch(_){status('تعذّر تشغيل الميكروفون. تحقق من أذونات المتصفح.');}
});
document.addEventListener('click',e=>{
 const target=e.target.closest('button,a,[role="tab"],[data-tab],[data-open]');
 if(!target||host.contains(target))return;
 const navigates=target.matches('[data-open],[role="tab"],[data-tab],.tile,.category-card,.back,#categoryBack,a[href],button[data-nav]');
 if(navigates)scheduleRead(true);
},true);
const observeTarget=document.querySelector('main')||document.querySelector('#app')||document.body;
if(window.MutationObserver&&observeTarget){
 const observer=new MutationObserver(()=>scheduleRead(false));
 observer.observe(observeTarget,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-selected']});
}
window.addEventListener('popstate',()=>scheduleRead(true));
window.addEventListener('hashchange',()=>scheduleRead(true));
window.addEventListener('load',()=>{if(autoRead)setTimeout(()=>readPage(false),1100);});
window.LittleMuslimTeacher={read:()=>readPage(true),stop:()=>('speechSynthesis'in window)&&window.speechSynthesis.cancel(),setAutoRead(value){autoRead=!!value;try{localStorage.setItem(KEY,autoRead?'1':'0')}catch(_){}}};
})();