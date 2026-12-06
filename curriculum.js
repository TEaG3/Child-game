/*
 * منهج "قراءتي الجديدة" - الصف الأول الابتدائي (جمهورية العراق - وزارة التربية)
 * ترتيب الوحدات والحروف مأخوذ من فهرس الكتاب. كلمات كل حرف تبقى في qiraati.html (D)؛
 * هذا الملف يوفر فقط بنية الوحدات والحوار المشترك بين المعلمة والطفل.
 */
(function () {
  'use strict';

  // الوحدات بالترتيب كما في الكتاب (الصفحات بين قوسين)
  const UNITS = [
    { id: 'u1', title: 'أسرتي', pages: '17-30', letters: ['ب', 'م', 'د', 'ف'] },
    { id: 'u2', title: 'مدرستي', pages: '31-48', letters: ['ر', 'س', 'ن', 'ت'] },
    { id: 'u3', title: 'وطني', pages: '49-70', letters: ['و', 'ي', 'ق', 'ل', 'ط', 'ع'] },
    { id: 'u4', title: 'صحتي وبيئتي', pages: '71-88', letters: ['ح', 'ش', 'ز', 'ج', 'ص'] },
    { id: 'u5', title: 'هواياتي وألعابي', pages: '89-108', letters: ['أ', 'ض', 'خ', 'ث', 'ك'] },
    { id: 'u6', title: 'العالم من حولي', pages: '109-128', letters: ['غ', 'ه', 'ذ', 'ظ'] }
  ];

  // حوار بين المعلمة والطفل لمقدمة كل درس
  function dialogue(letter, word) {
    return [
      { role: 'teacher', text: 'هيا نتعلم حرف ' + letter },
      { role: 'teacher', text: 'ما أول صوت في كلمة ' + word + '؟' },
      { role: 'child', text: word[0] + '… ' + word[0] + '…' },
      { role: 'teacher', text: 'أحسنت! هذا صوت ' + letter }
    ];
  }

  function lettersInOrder() {
    return UNITS.reduce((all, u) => all.concat(u.letters), []);
  }

  function unitOf(letter) {
    return UNITS.find(u => u.letters.includes(letter)) || null;
  }

  window.CURRICULUM = { UNITS, dialogue, lettersInOrder, unitOf };
})();
