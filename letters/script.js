'use strict';
const lettersData=[
['alif','أ','أَلِف',[['أرنب','🐇'],['أسد','🦁'],['ألوان','🎨']],['بطة','🐤','باب','🚪']],
['baa','ب','بَاء',[['بطة','🦆'],['باب','🚪'],['باص','🚌']],['قطة','🐱','تفاحة','🍎']],
['taa','ت','تَاء',[['تفاحة','🍎'],['تمساح','🐊'],['تاج','👑']],['باب','🚪','أرنب','🐇']],
['thaa','ث','ثَاء',[['ثعلب','🦊'],['ثلج','❄️'],['ثوم','🧄']],['أسد','🦁','باص','🚌']],
['jeem','ج','جِيم',[['جمل','🐪'],['جزر','🥕'],['جرس','🔔']],['بطة','🦆','ثعلب','🦊']],
['haa','ح','حَاء',[['حصان','🐎'],['حليب','🥛'],['حوت','🐋']],['تفاحة','🍎','ثلج','❄️']],
['khaa','خ','خَاء',[['خروف','🐑'],['خبز','🍞'],['خيمة','⛺']],['جمل','🐪','أرنب','🐇']],
['daal','د','دَال',[['ديك','🐓'],['دراجة','🚲'],['دب','🐻']],['باب','🚪','جزر','🥕']],
['thaal','ذ','ذَال',[['ذئب','🐺'],['ذرة','🌽'],['ذهب','🪙']],['باص','🚌','حصان','🐎']],
['raa','ر','رَاء',[['رمان','🍎'],['ريشة','🪶'],['رجل','🧍']],['خروف','🐑','دراجة','🚲']],
['zay','ز','زَاي',[['زرافة','🦒'],['زهرة','🌸'],['زيتون','🫒']],['ديك','🐓','ذئب','🐺']],
['seen','س','سِين',[['سمكة','🐟'],['سيارة','🚗'],['ساعة','⌚']],['دب','🐻','خبز','🍞']],
['sheen','ش','شِين',[['شمس','☀️'],['شجرة','🌳'],['شمعة','🕯️']],['سمكة','🐟','ذهب','🪙']],
['saad','ص','صَاد',[['صقر','🦅'],['صندوق','📦'],['صابون','🧼']],['شمس','☀️','رجل','🧍']],
['daad','ض','ضَاد',[['ضفدع','🐸'],['ضرس','🦷'],['ضوء','💡']],['ساعة','⌚','زهرة','🌸']],
['taa2','ط','طَاء',[['طائرة','✈️'],['طاووس','🦚'],['طماطم','🍅']],['شجرة','🌳','صقر','🦅']],
['zhaa','ظ','ظَاء',[['ظرف','✉️'],['ظل','🌤️'],['ظبي','🦌']],['ضفدع','🐸','صندوق','📦']],
['ayn','ع','عَيْن',[['عصفور','🐦'],['عنب','🍇'],['عين','👁️']],['طائرة','✈️','ضرس','🦷']],
['ghayn','غ','غَيْن',[['غزالة','🦌'],['غسالة','🧺'],['غيوم','☁️']],['ظبي','🦌','طماطم','🍅']],
['faa','ف','فَاء',[['فيل','🐘'],['فراشة','🦋'],['فراولة','🍓']],['عصفور','🐦','ظرف','✉️']],
['qaaf','ق','قَاف',[['قرد','🐒'],['قطار','🚆'],['قلم','🖊️']],['غزالة','🦌','عين','👁️']],
['kaaf','ك','كَاف',[['كلب','🐕'],['كتاب','📚'],['كرسي','🪑']],['فيل','🐘','غسالة','🧺']],
['laam','ل','لَام',[['ليمون','🍋'],['لعبة','🧸'],['لسان','👅']],['قرد','🐒','فراشة','🦋']],
['meem','م','مِيم',[['موز','🍌'],['مفتاح','🔑'],['مسجد','🕌']],['كتاب','📚','قلم','🖊️']],
['noon','ن','نُون',[['نمر','🐅'],['نحلة','🐝'],['نجمة','⭐']],['ليمون','🍋','كرسي','🪑']],
['haa2','هـ','هَاء',[['هدهد','🐦'],['هدية','🎁'],['هلال','🌙']],['موز','🍌','لعبة','🧸']],
['waaw','و','وَاو',[['وردة','🌹'],['ولد','👦'],['وسادة','🛏️']],['نمر','🐅','مفتاح','🔑']],
['yaa','ي','يَاء',[['يد','✋'],['يقطين','🎃'],['يوسفي','🍊']],['هدية','🎁','نجمة','⭐']]
];
const $=id=>document.getElementById(id);let currentId=null,currentIndex=0,voice=null,sequence=[];
const LETTER_AUDIO_SLUGS={'أ':'alif','ا':'alif','ء':'alif','ب':'baa','ت':'taa','ث':'thaa','ج':'jeem','ح':'haa','خ':'khaa','د':'daal','ذ':'thaal','ر':'raa','ز':'zay','س':'seen','ش':'sheen','ص':'saad','ض':'daad','ط':'taa-emphatic','ظ':'zhaa','ع':'ayn','غ':'ghayn','ف':'faa','ق':'qaaf','ك':'kaaf','ل':'laam','م':'meem','ن':'noon','ه':'haa-light','هـ':'haa-light','و':'waaw','ي':'yaa'};
let activeRecording=null;
function speakFallback(text){
 if(typeof window.speakArabicText==='function')return window.speakArabicText(text,.82);
 if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window))return Promise.resolve(false);
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text||''));u.lang='ar-SA';u.rate=.82;const vs=speechSynthesis.getVoices();u.voice=vs.find(v=>/^ar/i.test(v.lang))||null;speechSynthesis.speak(u);return Promise.resolve(true)}catch(_){return Promise.resolve(false)}
}
function playLetterRecording(kind,letter,fallbackText){
 if(window.gameSoundEnabled===false)return Promise.resolve(false);
 const slug=LETTER_AUDIO_SLUGS[letter];
 if(!slug)return speakFallback(fallbackText||letter);
 if(activeRecording){activeRecording.pause();activeRecording.currentTime=0;activeRecording=null;}
 return new Promise(resolve=>{
  let settled=false,fallbackStarted=false;
  const finish=value=>{if(settled)return;settled=true;resolve(value)};
  const audio=new Audio('../assets/audio/letters/'+kind+'/'+slug+'.mp3');
  activeRecording=audio;audio.preload='auto';
  const fallback=()=>{if(fallbackStarted)return;fallbackStarted=true;if(activeRecording===audio)activeRecording=null;speakFallback(fallbackText||letter).then(finish)};
  audio.addEventListener('ended',()=>{if(activeRecording===audio)activeRecording=null;finish(true)},{once:true});
  audio.addEventListener('error',fallback,{once:true});
  try{const p=audio.play();if(p&&p.catch)p.catch(fallback)}catch(_){fallback()}
 });
}
function speak(text){
 if(window.gameSoundEnabled===false)return Promise.resolve(false);
 return speakFallback(text);
}
function speakGeneratedWord(text,index){
 if(window.gameSoundEnabled===false)return Promise.resolve(false);
 const path='../assets/audio/words/'+currentId+'-'+String(index+1).padStart(2,'0')+'.mp3';
 return new Promise(resolve=>{
  const audio=new Audio(path);audio.preload='auto';
  let fallbackStarted=false,settled=false;
  const finish=value=>{if(settled)return;settled=true;resolve(value)};
  const fallback=()=>{if(fallbackStarted)return;fallbackStarted=true;speakFallback(text).then(finish)};
  audio.addEventListener('ended',()=>finish(true),{once:true});
  audio.addEventListener('error',fallback,{once:true});
  try{const p=audio.play();if(p&&p.catch)p.catch(fallback)}catch(_){fallback()}
 });
}
function showPhase(n){['phase-intro','phase-words','phase-quiz'].forEach((id,i)=>$(id).classList.toggle('hidden',i!==n));$('phase-label').textContent='المرحلة '+(n+1)+' من 3';$('phase-progress').style.width=((n+1)*33.33)+'%';}
function startLesson(id){currentId=id;const d=lettersData.find(x=>x[0]===id);if(!d)return;$('selection-screen').classList.remove('active');$('lesson-screen').classList.add('active');$('celebration-screen').classList.add('hidden');$('big-letter').textContent=d[1];$('letter-name-display').textContent=d[2];document.querySelectorAll('.current-letter-text').forEach(e=>e.textContent=d[2]);$('quiz-feedback').textContent='';showPhase(0);playLetterRecording('names',d[1],'حرف '+d[2]);}
function card(word,emoji,click){const b=document.createElement('button');b.className='item-card';b.type='button';b.innerHTML='<span class="picture" aria-hidden="true">'+emoji+'</span><p></p>';b.querySelector('p').textContent=word;b.addEventListener('click',click);return b;}
function setupWords(){const d=lettersData.find(x=>x[0]===currentId);const c=$('words-container');c.innerHTML='';d[3].forEach(([w,e],i)=>c.appendChild(card(w,e,()=>speakGeneratedWord(w,i))));showPhase(1);speak('كلمات تبدأ بحرف '+d[2]);}
function setupQuiz(){const d=lettersData.find(x=>x[0]===currentId);const correct=d[3][0];const opts=[{word:correct[0],emoji:correct[1],ok:true},...[[d[4][0],d[4][1]],[d[4][2],d[4][3]]].map(x=>({word:x[0],emoji:x[1],ok:false}))];opts.sort(()=>Math.random()-.5);const c=$('quiz-options');c.replaceChildren();$('quiz-feedback').textContent='';opts.forEach(o=>c.appendChild(card(o.word,o.emoji,function(){if(o.ok){this.classList.add('correct-choice');c.querySelectorAll('button').forEach(b=>b.disabled=true);$('quiz-feedback').textContent='إجابة رائعة! أحسنت ⭐';if(typeof window.recordLetterProgress==='function')window.recordLetterProgress(d[0]);setTimeout(()=>$('celebration-screen').classList.remove('hidden'),500);speak('أحسنت! إجابة صحيحة');}else{this.classList.add('wrong-choice');$('quiz-feedback').textContent='حاول مرة أخرى، أنت تستطيع!';speak('حاول مرة أخرى');setTimeout(()=>this.classList.remove('wrong-choice'),500);}})));showPhase(2);speak('أي صورة تبدأ بحرف '+d[2]+'؟');}
function back(){if(window.speechSynthesis)window.speechSynthesis.cancel();$('celebration-screen').classList.add('hidden');$('lesson-screen').classList.remove('active');$('selection-screen').classList.add('active');}
function nextLetter(){const i=lettersData.findIndex(x=>x[0]===currentId);const d=lettersData[(i+1)%lettersData.length];startLesson(d[0]);}
window.addEventListener('DOMContentLoaded',()=>{const g=$('letters-grid');lettersData.forEach(d=>{const b=document.createElement('button');b.type='button';b.className='letter-btn';b.textContent=d[1];b.setAttribute('aria-label','تعلم حرف '+d[2]);b.addEventListener('click',()=>startLesson(d[0]));g.appendChild(b);});$('back-btn').addEventListener('click',back);$('speak-name').addEventListener('click',()=>{const d=lettersData.find(x=>x[0]===currentId);playLetterRecording('names',d[1],'حرف '+d[2]);});$('speak-sound').addEventListener('click',()=>{const d=lettersData.find(x=>x[0]===currentId);playLetterRecording('sounds',d[1],d[3][0][0]);});$('next-words').addEventListener('click',setupWords);$('next-quiz').addEventListener('click',setupQuiz);$('again-btn').addEventListener('click',()=>startLesson(currentId));$('next-letter-btn').addEventListener('click',nextLetter);});
