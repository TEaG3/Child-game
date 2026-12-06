/*
 * تبديل الصوت بين "المعلمة" و"الطفل" لحوار صفحة قراءتي الجديدة.
 * لا يتدخل في تشغيل التسجيلات الصوتية الحقيقية لأسماء وأصوات الحروف (playLetterAudio)؛
 * يُستخدم فقط لحوار الدرس ووضع "اقرأ معي".
 * ملاحظة: المتصفحات لا توفّر صوت طفل حقيقياً؛ يُستخدم صوت عربي متاح مع رفع الطبقة (pitch).
 */
(function () {
  'use strict';

  const KEY = 'littleMuslimVoiceRole';
  const ROLES = {
    teacher: { label: 'صوت المعلمة', pitch: 1.0, rate: 0.85 },
    child:   { label: 'صوت الطفل',   pitch: 1.7, rate: 1.0 }
  };

  function readRole() {
    try {
      return localStorage.getItem(KEY) === 'child' ? 'child' : 'teacher';
    } catch (_) {
      return 'teacher';
    }
  }

  let narrator = readRole();

  function setNarrator(role) {
    narrator = role === 'child' ? 'child' : 'teacher';
    try { localStorage.setItem(KEY, narrator); } catch (_) {}
    return narrator;
  }

  function toggleNarrator() {
    return setNarrator(narrator === 'teacher' ? 'child' : 'teacher');
  }

  function arabicVoice() {
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      return voices.find(v => /^ar/i.test(v.lang)) || null;
    } catch (_) {
      return null;
    }
  }

  // role: 'teacher' | 'child' | 'narrator' (يتبع الاختيار الحالي)
  function speak(text, role) {
    return new Promise(resolve => {
      try {
        if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
          resolve(false);
          return;
        }
        const content = String(text || '').trim();
        if (!content) { resolve(false); return; }

        const key = role === 'teacher' || role === 'child' ? role : narrator;
        const cfg = ROLES[key];
        window.speechSynthesis.cancel();

        const u = new SpeechSynthesisUtterance(content);
        u.lang = 'ar-SA';
        u.pitch = cfg.pitch;
        u.rate = cfg.rate;
        const v = arabicVoice();
        if (v) u.voice = v;
        u.onend = () => resolve(true);
        u.onerror = () => resolve(false);
        window.speechSynthesis.speak(u);
      } catch (_) {
        resolve(false);
      }
    });
  }

  window.VoiceRole = {
    ROLES,
    get: () => narrator,
    set: setNarrator,
    toggle: toggleNarrator,
    label: () => ROLES[narrator].label,
    speak
  };
})();
