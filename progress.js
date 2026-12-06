(() => {
  'use strict';
  // يمنع إنشاء الواجهة أو ربط الأحداث مرتين إذا أُدرج الملف أكثر من مرة.
  if (window.__littleMuslimProgressLoaded) return;
  window.__littleMuslimProgressLoaded = true;

  const KEY = 'littleMuslimProgressV1';
  const fresh = () => ({ childName: '', letters: [], reading: 0, math: 0, writing: 0, updatedAt: null });
  const normalize = value => {
    const v = value && typeof value === 'object' ? value : {};
    return {
      ...fresh(),
      childName: typeof v.childName === 'string' ? v.childName.slice(0, 60) : '',
      letters: Array.isArray(v.letters) ? [...new Set(v.letters.filter(x => typeof x === 'string'))] : [],
      reading: Math.max(0, Number(v.reading) || 0),
      math: Math.max(0, Number(v.math) || 0),
      writing: Math.max(0, Number(v.writing) || 0),
      updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : null
    };
  };
  let data;
  try { data = normalize(JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (_) { data = fresh(); }

  const save = () => {
    data.updatedAt = new Date().toISOString();
    localStorage.setItem(KEY, JSON.stringify(data));
    render();
  };

  const tracks = [
    { id: 'letters', name: 'الحروف', icon: '🔤', levels: [['مستكشف الحروف', 8], ['صديق الحروف', 16], ['بطل الحروف', 28]], count: () => data.letters.length },
    { id: 'reading', name: 'القراءة', icon: '📖', levels: [['قارئ مبتدئ', 5], ['قارئ متميز', 12], ['قارئ ماهر', 20]], count: () => data.reading },
    { id: 'math', name: 'الحساب', icon: '🧮', levels: [['محب الأرقام', 5], ['بطل الجمع والطرح', 12], ['عبقري الحساب', 20]], count: () => data.math },
    { id: 'writing', name: 'الكتابة', icon: '✍️', levels: [['خطاط ناشئ', 5], ['خطاط متميز', 12], ['فنان الحروف', 20]], count: () => data.writing }
  ];

  const style = document.createElement('style');
  style.textContent = `
    .extra-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}
    .extra-tools button{border:2px solid white;border-radius:18px;padding:13px 9px;background:#fff;box-shadow:var(--shadow);color:var(--ink);font-weight:bold;min-height:90px}
    .extra-tools button span{display:block;font-size:27px;margin-bottom:5px}
    .extra-tools small{display:block;font-size:11px;font-weight:normal;color:#60776e;margin-top:4px}
    .progress-screen{display:none;background:white;border:2px solid white;border-radius:24px;padding:18px;box-shadow:var(--shadow);margin-top:16px}
    .progress-screen.active{display:block}
    .track-card{border:1px solid #dceee3;border-radius:16px;padding:13px;margin:10px 0;background:#fbfffc}
    .track-top{display:flex;justify-content:space-between;gap:8px;align-items:center;font-weight:bold}
    .track-line{height:10px;background:#e9f0eb;border-radius:20px;overflow:hidden;margin:10px 0 6px}
    .track-line i{display:block;height:100%;background:linear-gradient(90deg,#34b77a,#ffc857);border-radius:20px}
    .level-chips{display:flex;gap:6px;flex-wrap:wrap}
    .level-chip{font-size:11px;background:#edf5ef;border-radius:20px;padding:5px 8px}
    .level-chip.done{background:#dcf7e6;color:#155b3e;font-weight:bold}
    .parent-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:12px 0}
    .parent-stat{background:#f2faf5;border-radius:14px;padding:12px;text-align:center}
    .parent-stat b{font-size:24px;display:block;color:#145b48}
    .name-box{display:flex;gap:8px;margin:12px 0;align-items:center;flex-wrap:wrap;background:#fffaf0;padding:12px;border-radius:14px;border:1px solid #f2d48b}
    .name-box input{flex:1;padding:10px 12px;border:1px solid #c5dfd0;border-radius:10px;font:inherit;min-width:140px}
    .screen-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:14px}
    .offline-note{background:#eff7ff;padding:12px;border-radius:14px;line-height:1.7;margin:12px 0;font-size:13px}
    .certificate{display:none;position:fixed;inset:0;z-index:20;background:#0009;overflow:auto;padding:16px;align-items:center;justify-content:center}
    .certificate.open{display:flex}
    .certificate-paper{background:#fffdf5;border:9px double #c79b37;border-radius:18px;max-width:720px;width:100%;padding:clamp(20px,5vw,48px);text-align:center;color:#244c3b}
    .certificate-paper h2{font-size:clamp(25px,5vw,40px);color:#986f17;margin:10px 0}
    .certificate-paper .cert-name{font-size:clamp(23px,5vw,34px);font-weight:bold;margin:20px 0;color:#145b48}
    .certificate-paper p{line-height:2}
    @media(max-width:650px){.extra-tools,.parent-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media print{body>*:not(#certificate){display:none!important}#certificate{display:flex!important;position:static;background:white;padding:0}#certificate .certificate-paper{max-width:none;border-radius:0;box-shadow:none}.no-print{display:none!important}}
  `;
  if (!document.getElementById('littleMuslimProgressStyle')) {
    style.id = 'littleMuslimProgressStyle';
    document.head.appendChild(style);
  }

  const home = document.getElementById('home');
  if (home && !document.getElementById('progressTools')) {
    const tools = document.createElement('div');
    tools.id = 'progressTools';
    tools.className = 'extra-tools';
    tools.innerHTML = `
      <button id="levelsBtn"><span>🗺️</span>طريق المراحل<small>تعلم خطوة بخطوة</small></button>
      <button id="parentsBtn"><span>👨‍👩‍👧</span>لوحة الأهل<small>متابعة التقدم</small></button>
      <button id="offlineBtn"><span>📥</span>تنزيل المحتوى<small>للاستخدام دون إنترنت</small></button>
      <button id="certBtn"><span>🏅</span>شهادة الإنجاز<small>اطبع إنجازك</small></button>
      <button id="installBtn"><span>📲</span>تثبيت اللعبة<small>على الجهاز</small></button>
    `;
    home.appendChild(tools);
  }

  let screen = document.getElementById('progressScreen');
  if (!screen) {
    screen = document.createElement('section');
    screen.id = 'progressScreen';
    screen.className = 'progress-screen';
    screen.innerHTML = `
      <div class="panel-head">
        <h2 id="progressTitle">🗺️ طريق المراحل التعليمية</h2>
        <button class="back progress-back">الرئيسية ←</button>
      </div>
      <div id="progressContent"></div>
      <div class="screen-actions">
        <button class="primary" id="screenCert">🏅 عرض الشهادة</button>
        <button class="secondary" id="downloadData">📥 تنزيل بيانات اللعبة</button>
      </div>
    `;
    var mainElement=document.querySelector('main');if(mainElement)mainElement.appendChild(screen);
  }

  let cert = document.getElementById('certificate');
  if (!cert) {
    cert = document.createElement('div');
    cert.id = 'certificate';
    cert.className = 'certificate';
    cert.innerHTML = `
      <div class="certificate-paper">
        <div style="font-size:48px">🌙 ⭐ 🏅</div>
        <div>رحلة المسلم الصغير</div>
        <h2>شهادة إنجاز وتفوّق</h2>
        <p>نمنح هذه الشهادة إلى</p>
        <div class="cert-name" id="certChildName">بطل المعرفة</div>
        <p>لإتمام المرحلة التأسيسية في الحروف والقراءة والكتابة والحساب<br>بالمثابرة والتعلّم والمحاولة المستمرة.</p>
        <div style="font-size:30px">🌟 🌟 🌟</div>
        <p id="certDate"></p>
        <div class="screen-actions no-print">
          <button class="primary" id="printCert">🖨️ طباعة / حفظ PDF</button>
          <button class="secondary" id="closeCert">إغلاق</button>
        </div>
      </div>
    `;
    document.body.appendChild(cert);
  }

  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });

  function stageCount(t) { return t.levels.filter(x => t.count() >= x[1]).length; }
  function completedAll() { return data.letters.length >= 5 && data.reading >= 5 && data.math >= 5 && data.writing >= 5; }

  function render() {
    const c = document.getElementById('progressContent');
    if (!c) return;
    c.innerHTML = tracks.map(t => {
      const n = t.count(), pct = Math.min(100, Math.round(n / t.levels[2][1] * 100)), done = stageCount(t);
      return `
        <div class="track-card">
          <div class="track-top"><span>${t.icon} ${t.name}</span><span>${n} / ${t.levels[2][1]}</span></div>
          <div class="track-line"><i style="width:${pct}%"></i></div>
          <div class="level-chips">
            ${t.levels.map((l, i) => `<span class="level-chip ${done > i ? 'done' : ''}">${done > i ? '✓' : '🔒'} ${l[0]} (${l[1]})</span>`).join('')}
          </div>
        </div>`;
    }).join('');
    const totalStages = tracks.length * 3;
    const completed = tracks.reduce((s, t) => s + stageCount(t), 0);
    c.insertAdjacentHTML('beforeend', `<div class="offline-note">⭐ مجموع المراحل المكتملة: <b>${completed} من ${totalStages}</b>. تُحفظ هذه النتائج على هذا الجهاز فقط، ولا تُرسل إلى أي خادم.</div>`);
  }

  function showScreen(kind) {
    document.getElementById('home').style.display = 'none';
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    screen.classList.add('active');
    document.getElementById('progressTitle').textContent = kind === 'parents' ? '👨‍👩‍👧 لوحة متابعة الأهل' : '🗺️ طريق المراحل التعليمية';

    if (kind === 'parents') {
      const c = document.getElementById('progressContent');
      c.innerHTML = `
        <div class="name-box">
          <label for="childNameInput"><b>👶 اسم الطفل (يظهر في الشهادة):</b></label>
          <input id="childNameInput" type="text" maxlength="60" placeholder="اكتب اسم البطل هنا...">
          <button class="primary" id="saveChildName" type="button">حفظ الاسم</button>
        </div>
        <div class="parent-grid">
          <div class="parent-stat"><b>${data.letters.length}</b>حرف تمت زيارته</div>
          <div class="parent-stat"><b>${data.reading}</b>إجابة قراءة</div>
          <div class="parent-stat"><b>${data.math}</b>إجابة حساب</div>
          <div class="parent-stat"><b>${data.writing}</b>تدريب كتابة</div>
        </div>
        ${tracks.map(t => `<div class="track-card"><b>${t.icon} ${t.name}</b><p class="hint">المستوى الحالي: ${t.levels[Math.min(stageCount(t), 2)][0]} — ${stageCount(t)} من 3 مراحل مكتملة</p></div>`).join('')}
        <div class="offline-note">خصوصية الطفل: لا يوجد حساب ولا إرسال بيانات. يمكنك تصدير أو استعادة نسخة احتياطية من بيانات التقدم في أي وقت.</div>
        <div class="screen-actions">
          <button class="secondary" id="exportProgress">📤 تصدير نسخة احتياطية</button>
          <button class="secondary" id="importProgressBtn">📥 استعادة نسخة احتياطية</button>
          <input type="file" id="importProgressFile" accept=".json,application/json" hidden>
          <button class="secondary" id="resetProgress">🔄 إعادة ضبط التقدم</button>
        </div>
      `;
      document.getElementById('childNameInput').value = data.childName;

      document.getElementById('saveChildName').onclick = () => {
        data.childName = document.getElementById('childNameInput').value.trim().slice(0, 60);
        save();
        alert('تم حفظ اسم الطفل بنجاح!');
        showScreen('parents');
      };

      document.getElementById('exportProgress').onclick = () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = 'little-muslim-progress.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };

      const fileInput = document.getElementById('importProgressFile');
      document.getElementById('importProgressBtn').onclick = () => fileInput.click();
      fileInput.onchange = e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          try {
            const imported = JSON.parse(ev.target.result);
            if (!imported || typeof imported !== 'object' || Array.isArray(imported)) throw new Error('invalid backup');
            data = normalize(imported);
            save();
            showScreen('parents');
            alert('تم استعادة التقدم بنجاح!');
          } catch (_) {
            alert('ملف النسخة الاحتياطية غير صالح.');
          }
          fileInput.value = '';
        };
        reader.onerror = () => alert('تعذرت قراءة ملف النسخة الاحتياطية.');
        reader.readAsText(file);
      };

      document.getElementById('resetProgress').onclick = () => {
        if (confirm('هل تريد إعادة ضبط تقدم الطفل على هذا الجهاز؟')) {
          data = fresh();
          localStorage.removeItem(KEY);
          render();
          showScreen('parents');
        }
      };
    } else {
      render();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showCert() {
    if (!completedAll()) {
      alert('أكمل ٥ حروف على الأقل، و٥ تدريبات قراءة، و٥ مسائل حساب، و٥ تدريبات كتابة لتحصل على الشهادة.');
      return;
    }
    if (!data.childName) {
      const entered = prompt('اكتب اسم البطل ليظهر في شهادة التقدير:', 'بطل المعرفة');
      if (entered && entered.trim()) {
        data.childName = entered.trim().slice(0, 60);
        save();
      }
    }
    document.getElementById('certChildName').textContent = data.childName || 'بطل المعرفة';
    document.getElementById('certDate').textContent = 'تاريخ الإنجاز: ' + new Intl.DateTimeFormat('ar-IQ', { dateStyle: 'long' }).format(new Date());
    cert.classList.add('open');
  }

  var el_levelsBtn=document.getElementById('levelsBtn');if(el_levelsBtn)el_levelsBtn.addEventListener('click', () => showScreen('levels'));
  var el_parentsBtn=document.getElementById('parentsBtn');if(el_parentsBtn)el_parentsBtn.addEventListener('click', () => showScreen('parents'));
  var progressBack=document.querySelector('.progress-back');if(progressBack)progressBack.addEventListener('click', () => {
    screen.classList.remove('active');
    home.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  var el_certBtn=document.getElementById('certBtn');if(el_certBtn)el_certBtn.addEventListener('click', showCert);
  var el_screenCert=document.getElementById('screenCert');if(el_screenCert)el_screenCert.addEventListener('click', showCert);
  var el_closeCert=document.getElementById('closeCert');if(el_closeCert)el_closeCert.addEventListener('click', () => cert.classList.remove('open'));
  var el_printCert=document.getElementById('printCert');if(el_printCert)el_printCert.addEventListener('click', () => window.print());
  var el_offlineBtn=document.getElementById('offlineBtn');if(el_offlineBtn)el_offlineBtn.addEventListener('click', downloadOffline);
  var el_downloadData=document.getElementById('downloadData');if(el_downloadData)el_downloadData.addEventListener('click', downloadOffline);

  var installButton=document.getElementById('installBtn');if(installButton)installButton.addEventListener('click', async () => {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      return;
    }
    alert(/iphone|ipad|ipod/i.test(navigator.userAgent)
      ? 'على iPhone أو iPad: افتح الموقع في Safari، اضغط زر المشاركة، ثم اختر إضافة إلى الشاشة الرئيسية.'
      : 'من قائمة المتصفح اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية إذا ظهر الخيار.');
  });

  async function downloadOffline() {
    try {
      if (!('serviceWorker' in navigator) || !('caches' in window)) throw Error('المتصفح لا يدعم التخزين دون اتصال');
      await navigator.serviceWorker.ready;
      const cache = await caches.open('little-muslim-v54');
      const files = [
        './', './index.html', './letters/index.html', './letters/style.css', './letters/script.js',
        './games.html', './qiraati.html', './progress.js', './education-enhancements.js',
        './voice-preferences.js', './game-audio.js', './cinematic-fx.js', './character-rotation.js',
        './assets/audio/click.ogg', './assets/audio/correct.ogg', './assets/audio/incorrect.ogg',
        './assets/audio/sparkle.ogg', './assets/audio/reward.ogg', './assets/audio/transition.ogg',
        './assets/audio/open.ogg', './assets/audio/select.ogg', './manifest.webmanifest', './version.json', './icon.svg',
        './abdulhay.webp', './abdulmuhaimin.webp', './aisha.webp', './rabbit.png', './cat.png', './boy.jpg', './girl.png', './girl.jpg', './rabbit.jpg', './cat.jpg', './themes.css', './theme-manager.js', './sw.js'
      ];
      const letterAudioKeys = [
        'alif','baa','taa','thaa','jeem','haa','khaa','daal','thaal','raa','zay','seen','sheen',
        'saad','daad','taa-emphatic','zhaa','ayn','ghayn','faa','qaaf','kaaf','laam','meem',
        'noon','haa-light','waaw','yaa'
      ];
      const letterAudioFiles = letterAudioKeys.flatMap(key => [
        './assets/audio/letters/names/' + key + '.mp3',
        './assets/audio/letters/sounds/' + key + '.mp3'
      ]);
      const results = await Promise.allSettled([...new Set([...files, ...letterAudioFiles])].map(file => cache.add(file)));
      const failed = results.filter(x => x.status === 'rejected').length;
      let size = '';
      if (navigator.storage && navigator.storage.estimate) {
        const e = await navigator.storage.estimate();
        size = ' المساحة المستخدمة تقريباً: ' + Math.round((e.usage || 0) / 1024 / 1024 * 10) / 10 + ' MB.';
      }
      alert('اكتمل تنزيل الملفات المتاحة. الملفات التي تعذر تنزيلها: ' + failed + '. يمكنك فتح ما تم تخزينه دون إنترنت.' + size);
    } catch (e) {
      alert('تعذر إكمال التنزيل: ' + e.message + '. افتح اللعبة أولاً مع اتصال بالإنترنت ثم أعد المحاولة.');
    }
  }

  function record(id) {
    if (!['reading', 'math', 'writing'].includes(id)) return;
    data[id] = (Number(data[id]) || 0) + 1;
    save();
  }
  function recordLetterProgress(letter) {
    const keyToLetter = {
      alif:'ا', baa:'ب', taa:'ت', thaa:'ث', jeem:'ج', haa:'ح', khaa:'خ',
      daal:'د', thaal:'ذ', raa:'ر', zay:'ز', seen:'س', sheen:'ش', saad:'ص',
      daad:'ض', taa2:'ط', 'taa-emphatic':'ط', zhaa:'ظ', ayn:'ع', ghayn:'غ',
      faa:'ف', qaaf:'ق', kaaf:'ك', laam:'ل', meem:'م', noon:'ن',
      haa2:'ه', 'haa-light':'ه', waaw:'و', yaa:'ي'
    };
    const raw = String(letter || '').trim();
    const value = keyToLetter[raw] || raw;
    const alphabet = ['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي'];
    if (!alphabet.includes(value)) return false;
    if (!data.letters.includes(value)) {
      data.letters.push(value);
      save();
    }
    return true;
  }
  window.recordActivityProgress = record;
  window.recordLetterProgress = recordLetterProgress;

  const oldCoach = window.coachFeedback;
  if (typeof oldCoach === 'function') {
    window.coachFeedback = function (ok, activity) {
      oldCoach(ok, activity);
      if (ok) {
        const activePanel = document.querySelector('.panel.active');const active = activePanel ? activePanel.id : null;
        if (active === 'reading') {
          const box = document.getElementById('readChoices');
          if (box && !box.dataset.progressDone) { box.dataset.progressDone = '1'; record('reading'); }
        }
        if (active === 'math') {
          const box = document.getElementById('mathChoices');
          if (box && !box.dataset.progressDone) { box.dataset.progressDone = '1'; record('math'); }
        }
      }
    };
  }

  const oldRead = window.newRead;
  if (typeof oldRead === 'function') {
    window.newRead = function () {
      oldRead();
      const box = document.getElementById('readChoices');
      if (box) delete box.dataset.progressDone;
    };
  }
  const oldMath = window.newMath;
  if (typeof oldMath === 'function') {
    window.newMath = function () {
      oldMath();
      const box = document.getElementById('mathChoices');
      if (box) delete box.dataset.progressDone;
    };
  }

  var letterGrid=document.getElementById('letterGrid');
  if (letterGrid) letterGrid.addEventListener('click', e => {
    const b = e.target.closest('[data-letter]');
    if (!b || !letterGrid.contains(b)) return;
    const letters = ['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي'];
    const audioKeyToLetter = {
      alif:'ا', baa:'ب', taa:'ت', thaa:'ث', jeem:'ج', haa:'ح', khaa:'خ',
      daal:'د', thaal:'ذ', raa:'ر', zay:'ز', seen:'س', sheen:'ش', saad:'ص',
      daad:'ض', 'taa-emphatic':'ط', zhaa:'ظ', ayn:'ع', ghayn:'غ', faa:'ف',
      qaaf:'ق', kaaf:'ك', laam:'ل', meem:'م', noon:'ن', 'haa-light':'ه',
      waaw:'و', yaa:'ي'
    };
    const rawIndex = b.dataset.index !== undefined ? b.dataset.index : b.dataset.letter;
    const index = rawIndex !== '' && Number.isInteger(Number(rawIndex)) ? Number(rawIndex) : -1;
    const rawKey = b.dataset.letter;
    const letter = index >= 0 && index < letters.length
      ? letters[index]
      : (audioKeyToLetter[rawKey] || (letters.includes(rawKey) ? rawKey : null));
    if (letter && !data.letters.includes(letter)) {
      data.letters.push(letter);
      save();
    }
  });

  render();
})();