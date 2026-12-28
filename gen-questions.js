/* ONYX gen-questions.js — deterministic question expansion (>5000 displayed total).
   Load AFTER data.js/code-data.js/extra-data.js and BEFORE the main inline
   script in index.html (primary placement), or right after the main script
   (then real SVG flowcharts via [[FLOW:id]] + one re-render happen).
   Progress safety: generated questions are APPENDED to the END of
   EXTRA[subject].bank / .training and CODEQ only. core_questions are never
   touched: bank progress keys are subject+'q'+index in allQ()
   (core first, then EXTRA bank), training keys are 10000+index in trainQ(),
   and code drafts are keyed by CODEQ index — appending preserves all three.
   Raw SVG/HTML in question text does NOT render (qRich -> trWrap -> esc()),
   so diagrams are textual maps/chains, upgraded to [[FLOW:id]] SVG specs
   only when FLOW_SPECS is already defined. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.__ONYX_GEN_DONE) return;
  var DATA = window.DATA, EXTRA = window.EXTRA, CODEQ = window.CODEQ;
  if (!Array.isArray(DATA) || !EXTRA || !Array.isArray(CODEQ)) return;
  window.__ONYX_GEN_DONE = true;
  var FLOW = (typeof FLOW_SPECS !== 'undefined' && FLOW_SPECS && typeof FLOW_SPECS === 'object') ? FLOW_SPECS : null;

  /* ---------- deterministic helpers ---------- */
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuf(arr, seed) { var a = arr.slice(), r = rng(seed); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(s) { return String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' '); }
  /* Edit 131: never truncate question/choice/answer/explanation text.
     cap() used to cut long options at 120 chars and end them with '…',
     so a student solving a long question could not read its completion.
     It now only normalises whitespace and returns the FULL text.
     Verified: generated count/order per subject are unchanged, so saved
     progress indices do not shift. */
  function cap(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function title(u) { return (u && (u.title_ar || u.title || u.title_en)) || 'محاضرة'; }
  /* Edit 157: topic label for association questions, source-free. */
  function topicOf(u) {
    return cap(title(u), 90)
      .replace(/^(Chapter|Lecture|Unit|Week)\s*[0-9]+\s*[.:—–-]?\s*/i, '')
      .replace(/^(الفصل|المحاضرة|محاضرة|الأسبوع|اسبوع)\s*\S+\s*[:：—–-]?\s*/, '')
      .replace(/\s*\([^)]*(Week|أسبوع|محاضرة|slides)[^)]*\)\s*/gi, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  /* Edit 125: generated questions never reveal their source — strip
     lecture/chapter/week/page/sheet references from question, choices,
     answer and explanation alike (same transform, so answer still
     matches its choice). */
  function cleanSource(s) {
    return String(s == null ? '' : s)
      .replace(/Unit Two في الكتاب/g, 'الثقافة السيبرانية')
      .replace(/Exercises Unit One \+ Two/g, 'Exercises')
      .replace(/أي تدريبات على وحدتي الذكاء الاصطناعي والثقافة السيبرانية من الكتاب؛ نص التدريبات نفسه غير موجود في المادة، فالأسئلة من محتوى الوحدتين في الكتاب\/المصدر/g, 'تدريبات على الذكاء الاصطناعي والثقافة السيبرانية')
      .replace(/Cyberculture p\.9/g, 'Cyberculture')
      .replace(/^Unit Two$/g, 'Cyberculture')
      .replace(/^Unit One$/g, 'Artificial Intelligence')
      .replace(/^Unit Three$/g, 'ChatGPT')
      .replace(/Exercises \+ Two/g, 'Exercises')
      .replace(/تدريبات الوحدتين الأولى والثانية/g, 'تدريبات')
      .replace(/وحدات 1–3 ص2–24 \+ جرامر \+ كتابة/g, 'موضوعات + جرامر + كتابة')
      .replace(/Mid Term 20 marks/g, 'Mid Term')
      .replace(/مهمة المحاضرة الختامية/g, 'مهمة ختامية')
      .replace(/مهمة المحاضرة/g, 'مهمة')
      .replace(/سؤالا المحاضرة الختاميان/g, 'سؤالان ختاميان')
      .replace(/سؤال المحاضرة/g, 'سؤال')
      .replace(/أمثلة المحاضرة/g, 'أمثلة')
      .replace(/مثال المحاضرة/g, 'مثال')
      .replace(/أجندة المحاضرة/g, 'الأجندة')
      .replace(/جدول الملخص في آخر المحاضرة/g, 'جدول الملخص')
      .replace(/حسب جدول المحاضرة/g, '')
      .replace(/في آخر المحاضرة/g, '')
      .replace(/في المحاضرة/g, '')
      .replace(/المحاضرة وقفت/g, 'الشرح وقف')
      .replace(/المحاضرة/g, 'الشرح')
      .replace(/الشرائح/g, 'الشرح')
      .replace(/ملف WEEK\d+ \(نفس الفصل\)/g, 'جزء تاني')
      .replace(/\bWEEK\d+\b/g, '')
      .replace(/سؤال الشيت/g, 'سؤال')
      .replace(/من الشيت/g, '')
      .replace(/\bChapter\s*\d+\b/gi, '')
      .replace(/\bWeek\s*\d+\b/gi, '')
      .replace(/\bUnit\s*(One|Two|Three|Four|Five|Six|\d+)\b/gi, '')
      .replace(/\blecture\b/gi, '')
      .replace(/\(p\.\s*\d+\)/gi, '')
      .replace(/\bpage\s*\d+\b/gi, '')
      .replace(/صفحة\s*\d+/g, '')
      .replace(/⚠️ الفصل ده موجود في الكتاب بس، مفيش شرح مسلّمة له، ومظهرش في امتحاني 2023\/2024 — فأولويته أقل لكنه داخل الكتاب رسميًا/g, '⚠️ الموضوع ده أولويته أقل لكنه داخل المنهج رسميًا')
      .replace(/⚠️ الفصل ده موجود في الكتاب بس، مفيش محاضرة مسلّمة له، ومظهرش في امتحاني 2023\/2024 — فأولويته أقل لكنه داخل الكتاب رسميًا/g, '⚠️ الموضوع ده أولويته أقل لكنه داخل المنهج رسميًا')
      .replace(/شرائح/g, 'الشرح')
      .replace(/السلايد/g, 'الجزء')
      .replace(/سلايد/g, 'جزء')
      .replace(/الشيت بيغطيه/g, 'التدريب بيغطيه')
      .replace(/الشيت/g, 'التدريب')
      .replace(/أخطاء مطبعية في الكتاب/g, 'أخطاء مطبعية')
      .replace(/أخطاء الكتاب/g, 'أخطاء مطبعية')
      .replace(/الكتاب بيشرحه/g, 'الشرح بيشرحه')
      .replace(/في الكتاب/g, '')
      .replace(/داخل الكتاب/g, 'داخل المنهج')
      .replace(/ص\d+/g, '')
      .replace(/\(جدول العلاقة 0-F\s*\)/g, '(جدول العلاقة 0-F)')
      .replace(/Final\s*20\d\d(?:\s*Q[\d\-a-z]+)?/gi, '')
      .replace(/\(صح\/غلط 2024\)/g, '(صح/غلط)')
      .replace(/سؤال 2024:/g, 'سؤال:')
      .replace(/في امتحان 2023/g, 'في الامتحان')
      .replace(/امتحاني 2023\/2024/g, 'الامتحانات السابقة')
      .replace(/\(عبارة بنك الأسئلة والامتحان بالنص\)/g, '')
      .replace(/بنود أجندة \d+ و\d+/g, 'بنود الأجندة')
      .replace(/\bPart\s*\d+\b/g, '')
      .replace(/في فصل \d+/g, '')
      .replace(/فصل \d+/g, '')
      .replace(/صورة سبورة واحدة: /g, '')
      .replace(/صورة سبورة: /g, '')
      .replace(/سبورة: /g, '')
      .replace(/بند الأجندة رقم 10 \(Using Multiple Case Labels\) ما ظهرش في الشرح — الشرح وقف قبلها/g, 'موضوع Using Multiple Case Labels ما اتشرحش')
      .replace(/بنود الأجندة/g, 'الموضوعات')
      .replace(/الأجندة وعدت/g, 'الخطة شملت')
      .replace(/الأجندة ذكرت/g, 'الخطة شملت')
      .replace(/الأجندة/g, 'الخطة')
      .replace(/أجندة/g, 'خطة')
      .replace(/مش موجود في الشرح ولا/g, 'مش موجود نظريًا')
      .replace(/الشرح وقفت/g, 'الشرح وقف')
      .replace(/الأسئلة أدناه/g, 'الأسئلة')
      .replace(/غير موجود في المادة/g, 'غير موجود')
      .replace(/لا توجد تفاصيل مكتوبة أخرى في المادة/g, 'لا توجد تفاصيل مكتوبة أخرى')
      .replace(/أرقام مسائل مذكورة على السبورة/g, 'أرقام مسائل مهمة')
      .replace(/ \(من الكتاب غالبًا\)/g, '')
      .replace(/ \(السبورة كتبت صورة قريبة منها\)/g, '')
      .replace(/يظهر على السبورة/g, 'مكتوب')
      .replace(/عنوان السبورة فقط وليست نقلًا عن شرح/g, 'الموضوع نفسه')
      .replace(/على السبورة/g, '')
      .replace(/السبورة/g, 'الشرح')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([:：؟?.,،؛])/g, '$1')
      .trim();
  }
  function fmt(n) { if (typeof n !== 'number') return String(n); var r = Math.round(n * 100) / 100; return String(r); }

  var stats = { generated: 0, bank: 0, training: 0, code: 0, flowSvg: 0, bySubject: {}, byType: {} };
  var seenQ = new Set();
  DATA.forEach(function (x) { x.units.forEach(function (u) { (u.core_questions || []).forEach(function (q) { seenQ.add(norm(q.q || q.question)); }); }); });
  Object.keys(EXTRA).forEach(function (id) { ['bank', 'training'].forEach(function (k) { (EXTRA[id][k] || []).forEach(function (e) { seenQ.add(norm(e.q)); }); }); });
  CODEQ.forEach(function (c) { seenQ.add(norm(c.q + '|' + (c.code || ''))); });
  var seenStaticQ = new Set(seenQ), seenGenKey = new Set();

  function validChoices(choices, answer) {
    if (!Array.isArray(choices) || choices.length !== 4) return false;
    var ns = choices.map(norm);
    if (new Set(ns).size !== 4) return false;
    if (ns.indexOf(norm(answer)) < 0) return false;
    return choices.every(function (c) { return String(c).trim().length > 0 && String(c).indexOf('\n') < 0; });
  }
  function bump(subj, kind, type) {
    stats.generated++; stats[kind]++; stats.bySubject[subj] = (stats.bySubject[subj] || 0) + 1;
    stats.byType[type] = (stats.byType[type] || 0) + 1;
  }
  function addExtra(subj, kind, unit, type, q, choices, answer, explain, dedupeKey) {
    var x = DATA.find(function (v) { return v.id === subj; });
    if (!x || !(unit >= 0 && unit < x.units.length)) return false;
    if (!Array.isArray(choices)) return false;
    q = cleanSource(String(q).replace(/\s+/g, ' ')); answer = cleanSource(answer);
    choices = choices.map(function (c) { return cleanSource(c); });
    /* Edit 125: source-free prompts can collide as text while remaining
       distinct questions (pairing per unit; cleaned spot-error/exam-mcq
       with different answers). Dedupe on an internal key so count and
       order — hence saved-progress indices — stay exactly as before,
       without showing the source to the student. */
    var key = dedupeKey ? norm(dedupeKey) : norm(q);
    var altKey = norm(q) + '|' + norm(answer) + '|' + choices.map(norm).sort().join('|');
    var dup = dedupeKey ? seenGenKey.has(key)
      : seenQ.has(norm(q)) && !((type === 'spot-error' || type === 'exam-mcq') && !seenStaticQ.has(norm(q)) && !seenGenKey.has(altKey));
    if (!q || dup || !validChoices(choices, answer)) return false;
    seenQ.add(norm(q)); seenGenKey.add(key); seenGenKey.add(altKey);
    EXTRA[subj] = EXTRA[subj] || {}; EXTRA[subj][kind] = EXTRA[subj][kind] || [];
    EXTRA[subj][kind].push({ unit: unit, type: type, q: q, choices: choices, answer: answer, explain: cleanSource(explain || '') });
    bump(subj, kind, type); return true;
  }
  function addCode(subj, unitLabel, q, code, choices, answer, explain) {
    q = cleanSource(q); answer = cleanSource(answer); choices = choices.map(cleanSource);
    if (seenQ.has(norm(q + '|' + code)) || !validChoices(choices, answer)) return false;
    seenQ.add(norm(q + '|' + code));
    CODEQ.push({ subject: subj, unit: unitLabel, type: 'output', q: q, code: code, answer: answer, explain: cleanSource(explain || ''), choices: choices, sheet: false });
    bump(subj, 'code', 'code-output'); return true;
  }
  /* 3 distractors from tiered pools (same unit first), then shuffled 4 choices */
  function makeChoices(answer, tiers, seed) {
    var ans = cap(answer), picked = [], used = new Set([norm(ans)]);
    for (var t = 0; t < tiers.length && picked.length < 3; t++) {
      var pool = shuf(tiers[t] || [], seed + ':t' + t);
      for (var i = 0; i < pool.length && picked.length < 3; i++) {
        var c = cap(pool[i]), n = norm(c);
        if (!c || used.has(n)) continue;
        if (n.length > 8 && norm(ans).length > 8 && (n.indexOf(norm(ans)) >= 0 || norm(ans).indexOf(n) >= 0)) continue;
        used.add(n); picked.push(c);
      }
    }
    if (picked.length < 3) return { choices: [], answer: ans }; /* never null: addExtra/codeQ reject <4 */
    return { choices: shuf([ans].concat(picked), seed + ':ord'), answer: ans };
  }
  function numChoices(answer, distractors, seed, suffix) {
    suffix = suffix || '';
    var vals = [answer], used = new Set([fmt(answer)]);
    distractors.forEach(function (d) { if (vals.length < 4 && isFinite(d) && !used.has(fmt(d))) { used.add(fmt(d)); vals.push(d); } });
    var k = 2;
    while (vals.length < 4) { var d = answer + k; if (!used.has(fmt(d))) { used.add(fmt(d)); vals.push(d); } k++; }
    return { choices: shuf(vals.map(function (v) { return fmt(v) + suffix; }), seed), answer: fmt(answer) + suffix };
  }
  function strChoices(answer, distractors, seed) {
    var vals = [String(answer)], used = new Set([norm(answer)]);
    distractors.forEach(function (d) { d = String(d); if (vals.length < 4 && !used.has(norm(d))) { used.add(norm(d)); vals.push(d); } });
    if (vals.length < 4) return { choices: [], answer: String(answer) }; /* never null */
    return { choices: shuf(vals, seed), answer: String(answer) };
  }

  /* ---------- 1) triggers: forward / reverse / pairing / spot-error ---------- */
  var FWD = ['لو شفت «%s»، تفتكر إيه؟', 'علامة «%s» توصّلك لإيه؟', '«%s» معناها تفتكر إيه؟'];
  var REV = ['أنهي علامة توصّلك لـ«%s»؟', 'عشان تفتكر «%s»، تدوّر على أنهي مفتاح؟', '«%s» دي إجابة أنهي علامة؟'];
  DATA.forEach(function (x) {
    var all = [];
    x.units.forEach(function (u, ui) {
      (u.triggers || []).forEach(function (t) {
        var see = String(t.see || t.if_you_see || '').trim(), rem = String(t.remember || t.recall || t.recall_ar || '').trim();
        if (see && rem) all.push({ see: see, rem: rem, ui: ui });
      });
    });
    var remCount = {}, seeCount = {};
    all.forEach(function (t) { remCount[norm(t.rem)] = (remCount[norm(t.rem)] || 0) + 1; seeCount[norm(t.see)] = (seeCount[norm(t.see)] || 0) + 1; });
    all.forEach(function (t, i) {
      var same = all.filter(function (o) { return o.ui === t.ui && o !== t; });
      var other = all.filter(function (o) { return o.ui !== t.ui; });
      var seed = x.id + ':trig:' + i, ut = cap(title(x.units[t.ui]), 60);
      var ex = '«' + t.see + '» ← ' + t.rem;
      var c;
      if (seeCount[norm(t.see)] === 1) { /* forward -> bank */
        c = makeChoices(t.rem, [same.map(function (o) { return o.rem; }), other.map(function (o) { return o.rem; })], seed + 'f');
        if (c) addExtra(x.id, 'bank', t.ui, 'exam-mcq', FWD[i % 3].replace('%s', t.see), c.choices, c.answer, ex);
      }
      if (remCount[norm(t.rem)] === 1) { /* reverse -> training */
        c = makeChoices(t.see, [same.map(function (o) { return o.see; }), other.map(function (o) { return o.see; })], seed + 'r');
        if (c) addExtra(x.id, 'training', t.ui, 'reverse', REV[i % 3].replace('%s', cap(t.rem, 90)), c.choices, c.answer, ex);
      }
      if (i % 2 === 0) { /* pairing -> bank */
        var wrong = shuf(other.concat(same), seed + 'p').filter(function (o) { return norm(o.rem) !== norm(t.rem) && norm(o.see) !== norm(t.see); });
        if (wrong.length >= 2) {
          c = strChoices(cap(t.see, 55) + ' ← ' + cap(t.rem, 60),
            [cap(t.see, 55) + ' ← ' + cap(wrong[0].rem, 60), cap(t.see, 55) + ' ← ' + cap(wrong[1].rem, 60), cap(wrong[0].see, 55) + ' ← ' + cap(t.rem, 60)], seed + 'po');
          if (c) addExtra(x.id, 'bank', t.ui, 'compare', 'أنهي ربط صح؟', c.choices, c.answer, ex, 'pair-bank|' + x.id + '|' + t.ui);
        }
      } else { /* spot-error -> training */
        var w = shuf(other.concat(same), seed + 's').find(function (o) { return norm(o.rem) !== norm(t.rem); });
        if (w) {
          c = makeChoices(t.rem, [[w.rem], same.map(function (o) { return o.rem; }), other.map(function (o) { return o.rem; })], seed + 'so');
          if (c) addExtra(x.id, 'training', t.ui, 'spot-error',
            'طالب ربط «' + t.see + '» بـ«' + cap(w.rem, 70) + '». التصحيح الصح إيه؟', c.choices, c.answer, ex);
        }
      }
    });
  });


  /* Edit 159: topic-matching stems («أنهي جملة/فكرة مرتبطة بموضوع…») removed
     entirely at Abouda's request. Each such slot becomes a real question on
     the SAME statement at the SAME generated index: a term statement asks
     for the term's description; any other statement asks «أي عبارة صحيحة؟»
     with close false variants mutated from the statement itself (swapped
     terms/antonyms/numbers/arrow direction/relation), filled if needed by
     mutated statements from the same unit. Count/order unchanged. */
  var ANTONYMS = [['مؤقت','دائم'],['يزيد','يقل'],['تزيد','تقل'],['أكبر','أصغر'],['قبل','بعد'],['داخل','خارج'],['موجب','سالب'],['موجبة','سالبة'],['أول','آخر'],['أعلى','أقل'],['تزايد','تناقص'],['تزايدية','تناقصية'],['جمع','طرح'],['ضرب','قسمة'],['مفتوح','مغلق'],['عام','خاص'],['داخلي','خارجي'],['أمامي','عكسي'],['التوالي','التوازي'],['سريع','بطيء'],['حديث','قديم'],['صحيح','خاطئ'],['صح','غلط'],['يبدأ','ينتهي'],['بداية','نهاية'],['فوق','تحت'],['يمين','شمال'],['زيادة','نقصان'],['يرتفع','ينخفض'],['أقوى','أضعف'],['أسهل','أصعب'],['مباشر','غير مباشر'],['مركزي','لامركزي'],['ثابت','متغير'],['حقيقي','وهمي'],['كامل','ناقص'],['واضح','غامض'],['آمن','خطير'],['مجاني','مدفوع'],['محلي','عالمي'],['فردي','جماعي'],['يدوي','تلقائي'],['ورقي','إلكتروني']];
  function latinTerms(s) {
    var out = [], seen = {};
    (String(s).match(/[A-Za-z][A-Za-z0-9+#]{1,}/g) || []).forEach(function (t) {
      var n = norm(t); if (!seen[n]) { seen[n] = 1; out.push(t); }
    });
    return out;
  }
  function swapAll(s, a, b) {
    return s.split(a).join('\u0001').split(b).join(a).split('\u0001').join(b);
  }
  function mutateVariants(s, pool) {
    s = cap(s); var out = [], seen = {}; seen[norm(s)] = 1;
    function add(v) { v = cap(v); if (v && !seen[norm(v)]) { seen[norm(v)] = 1; out.push(v); } }
    ANTONYMS.forEach(function (pr) {
      if (s.indexOf(pr[0]) >= 0 && s.indexOf(pr[1]) >= 0) add(swapAll(s, pr[0], pr[1]));
      else if (s.indexOf(pr[0]) >= 0) add(s.replace(pr[0], pr[1]));
      else if (s.indexOf(pr[1]) >= 0) add(s.replace(pr[1], pr[0]));
    });
    var terms = latinTerms(s);
    var nums = s.match(/\d+(?:\.\d+)?/g) || [];
    nums.slice(0, 3).forEach(function (n) {
      var v = parseFloat(n), nv = v >= 100 ? v + 10 : v + 1;
      add(s.replace(n, String(nv)));
    });
    if (nums.length >= 2 && nums[0] !== nums[1]) add(swapAll(s, nums[0], nums[1]));
    ['→', '←'].forEach(function (ar) {
      if (s.indexOf(ar) >= 0 && s.indexOf('،') < 0 && s.indexOf('(') < 0) {
        var parts = s.split(ar).map(function (x) { return x.trim(); });
        if (parts.length >= 2) add(parts.slice().reverse().join(' ' + ar + ' '));
      }
    });
    if (s.indexOf('≠') >= 0) add(s.replace(/≠/g, '='));
    if (s.indexOf('≥') >= 0) add(s.replace(/≥/g, '≤'));
    if (s.indexOf('≤') >= 0 && s.indexOf('≥') < 0) add(s.replace(/≤/g, '≥'));
    var eq = s.split('=');
    if (eq.length === 2 && eq[0].trim().length > 1 && eq[1].trim().length > 1)
      add(eq[1].trim() + ' = ' + eq[0].trim());
    var vs = s.split(/\s+vs\s+|\s+مقابل\s+/);
    if (vs.length === 2) add(vs[1].trim() + ' مقابل ' + vs[0].trim());
    [[' هي ', ' ليست '], [' هو ', ' ليس '], [' يعني ', ' لا يعني '], [' تكون ', ' لا تكون '], [' يكون ', ' لا يكون '], [' يجب ', ' لا يجب '], [' يمكن ', ' لا يمكن ']].forEach(function (pr) {
      if (s.indexOf(pr[0]) >= 0) add(s.replace(pr[0], pr[1]));
    });
    [' لا ', ' ليس ', ' ليست ', ' مش ', ' بدون ', ' أبدًا', ' فقط'].forEach(function (w) {
      if (s.indexOf(w) >= 0) add(s.replace(w, ' '));
    });
    if (s.indexOf(' + ') >= 0) add(s.replace(' + ', ' − '));
    if (s.indexOf(' × ') >= 0) add(s.replace(' × ', ' ÷ '));
    /* replace a key Latin term with another term from the same unit */
    var poolTerms = [];
    (pool || []).forEach(function (t) { latinTerms(t).forEach(function (x) { if (poolTerms.indexOf(x) < 0) poolTerms.push(x); }); });
    terms.slice(0, 2).forEach(function (t) {
      var alt = poolTerms.find(function (x) { return norm(x) !== norm(t) && norm(s).indexOf(norm(x)) < 0; });
      if (alt) add(s.replace(t, alt));
    });
    for (var i = 0; i < terms.length && i < 4; i++)
      for (var j = i + 1; j < terms.length && j < 5; j++) add(s.replace(terms[i], '\u0001').replace(terms[j], terms[i]).replace('\u0001', terms[j]));
    /* generic close variants: swap a content word with one from the unit */
    var stop = { 'التي':1,'الذي':1,'هذا':1,'هذه':1,'على':1,'إلى':1,'من':1,'في':1,'أن':1,'إن':1,'ما':1,'لا':1,'هو':1,'هي':1,'كل':1,'بعد':1,'قبل':1,'عند':1,'لدى':1,'بين':1,'غير':1,'أي':1,'ذو':1,'ذات':1 };
    var words = (s.match(/[\u0600-\u06FF]{4,}/g) || []).filter(function (w) { return !stop[w]; });
    var poolWords = [];
    (pool || []).forEach(function (t) {
      (String(t).match(/[\u0600-\u06FF]{4,}/g) || []).forEach(function (w) {
        if (!stop[w] && poolWords.indexOf(w) < 0 && s.indexOf(w) < 0) poolWords.push(w);
      });
    });
    words.slice(0, 3).forEach(function (w, wi) {
      var alt = poolWords[(wi * 7 + 3) % Math.max(1, poolWords.length)];
      if (alt) add(s.replace(w, alt));
    });
    return out;
  }
  function pickChoices(answer, candidates, seed) {
    var ans = cap(answer), picked = [], used = {}; used[norm(ans)] = 1;
    shuf(candidates || [], seed).forEach(function (cand) {
      cand = cap(cand);
      if (picked.length < 3 && cand && !used[norm(cand)]) { used[norm(cand)] = 1; picked.push(cand); }
    });
    return { choices: picked.length === 3 ? shuf([ans].concat(picked), seed + ':ord') : [], answer: ans };
  }
  function statementQuestion(statement, pool, seed) {
    statement = cleanSource(cap(statement)); pool = (pool || []).map(function (t) { return cleanSource(cap(t)); });
    var m = statement.match(/^([^=:\n]{2,45}?)\s*(?:=|:|—|–)\s*(.{15,})$/s);
    if (m && m[1].trim().length <= 40 && !/^[0-9]/.test(m[1].trim()) && m[1].indexOf('؟') < 0) {
      var term = m[1].trim(), def = m[2].trim(), defs = [];
      pool.forEach(function (t) {
        var mm = cap(t).match(/^([^=:\n]{2,45}?)\s*(?:=|:|—|–)\s*(.{15,})$/s);
        if (mm && norm(mm[1]) !== norm(term)) defs.push(mm[2].trim());
      });
      var c = pickChoices(def, defs.concat(mutateVariants(def, pool)), seed + ':def');
      if (c.choices.length === 4)
        return { q: 'إيه الوصف الصح لـ«' + term + '»؟', choices: c.choices, answer: c.answer };
    }
    var variants = mutateVariants(statement, pool);
    if (variants.length < 3) {
      pool.forEach(function (t) {
        if (variants.length >= 6) return;
        mutateVariants(t, pool).slice(0, 2).forEach(function (v) {
          if (variants.map(norm).indexOf(norm(v)) < 0) variants.push(v);
        });
      });
    }
    var cc = pickChoices(statement, variants, seed + ':stmt');
    return { q: 'أي عبارة من دول صحيحة؟', choices: cc.choices, answer: cc.answer };
  }

  /* ---------- 2) key points: unit membership + term/definition ---------- */
  DATA.forEach(function (x) {
    var kps = [];
    x.units.forEach(function (u, ui) {
      (u.key_points || u.key_ideas || []).forEach(function (k) { kps.push({ k: String(k).trim(), ui: ui }); });
    });
    if (!kps.length) return;
    var terms = [], termDefs = [];
    kps.forEach(function (o) {
      var m = o.k.match(/^([^=:\n]{2,45}?)\s*(?:=|:|—|–)\s*(.{15,})$/s);
      if (m) {
        var term = m[1].trim(), def = m[2].trim();
        if (term.length <= 34 && term.indexOf('؟') < 0 && !/^[0-9]/.test(term)) { o.term = term; o.def = def; terms.push(term); termDefs.push(def); }
      }
    });
    /* Edit 157: the old bank stem quoted the opening words of the correct
       choice («أنهي فكرة بتكمل: IS definition keywords: collect…»), so the
       answer was readable from the stem by prefix matching. Replaced with
       real questions at the SAME generated index (progress keys are
       index-based, so order/count must not change): term points ask for
       the term's description among other descriptions; statement points
       ask which idea belongs to the topic, distractors from other topics.
       Definition/fill-blank stems blank out the term itself if the
       definition repeats it. */
    kps.forEach(function (o, i) {
      var seed = x.id + ':kp:' + i, ut = cap(title(x.units[o.ui]), 60), c;
      if (o.term) {
        c = makeChoices(o.def, [termDefs], seed + 'm');
        if (c) addExtra(x.id, 'bank', o.ui, 'exam-mcq', 'إيه الوصف الصح لـ«' + o.term + '»؟', c.choices, c.answer, cap(o.k, 160));
      } else {
        var sq = statementQuestion(o.k, kps.filter(function (p) { return p !== o; }).sort(function (a, b) { return (a.ui === o.ui ? 0 : 1) - (b.ui === o.ui ? 0 : 1); }).map(function (p) { return p.k; }), seed + 'm');
        addExtra(x.id, 'bank', o.ui, 'exam-mcq', sq.q, sq.choices, sq.answer, cap(o.k, 160), 'stmt159|' + x.id + '|kp|' + i);
      }
      if (o.term) {
        c = makeChoices(o.term, [terms], seed + 't');
        if (!c) return;
        if (i % 2 === 0) addExtra(x.id, 'training', o.ui, 'fill-blank',
          '«' + cap(o.def, 110) + '» — ده وصف إيه؟', c.choices, c.answer, o.term + ' : ' + cap(o.def, 160),
          'أكمل: ___ : ' + cap(o.def, 110)); /* old stem as dedupe key: count/order unchanged */
        else addExtra(x.id, 'bank', o.ui, 'definition',
          '«' + cap(o.def, 110) + '» — ده وصف إيه؟', c.choices, c.answer, o.term + ' : ' + cap(o.def, 160));
      }
    });
  });

  /* ---------- 3) formulas: physics named + calculus sub-rules ---------- */
  (function () {
    var ph = DATA.find(function (v) { return v.id === 'physics'; });
    if (ph) {
      var all = [];
      ph.units.forEach(function (u, ui) { (u.formulas || []).forEach(function (f) { if (f && f.name && f.formula) all.push({ name: String(f.name), formula: String(f.formula), notes: String(f.notes_ar || ''), ui: ui }); }); });
      all.forEach(function (f, i) {
        var same = all.filter(function (o) { return o.ui === f.ui && o !== f; }), other = all.filter(function (o) { return o.ui !== f.ui; });
        var seed = 'physics:formula:' + i, ex = f.name + ': ' + f.formula + (f.notes ? ' — ' + f.notes : ''), c;
        c = makeChoices(f.formula, [same.map(function (o) { return o.formula; }), other.map(function (o) { return o.formula; })], seed + 'a');
        if (c) addExtra('physics', 'bank', f.ui, 'exam-mcq', 'قانون «' + f.name + '» صيغته إيه؟', c.choices, c.answer, ex);
        c = makeChoices(f.name, [same.map(function (o) { return o.name; }), other.map(function (o) { return o.name; })], seed + 'b');
        if (c) addExtra('physics', 'training', f.ui, 'reverse', 'الصيغة «' + f.formula + '» دي قانون إيه؟', c.choices, c.answer, ex);
      });
    }
    var ca = DATA.find(function (v) { return v.id === 'calculus'; });
    if (ca) {
      var rules = [], seenL = new Set();
      ca.units.forEach(function (u, ui) {
        (u.formulas || []).forEach(function (f) {
          String(f).split(';').forEach(function (part) {
            var eq = part.indexOf('='); if (eq < 1) return;
            var L = part.slice(0, eq).trim(), R = part.slice(eq + 1).trim();
            if (L.length > 28 || R.length < 1 || R.length > 42) return;
            if (/[؀-ۿ]/.test(L) || /[؀-ۿ]/.test(R)) return;
            if (seenL.has(norm(L))) return; seenL.add(norm(L));
            rules.push({ L: L, R: R, ui: ui });
          });
        });
      });
      var rhsCount = {}; rules.forEach(function (r) { rhsCount[norm(r.R)] = (rhsCount[norm(r.R)] || 0) + 1; });
      rules.forEach(function (r, i) {
        var seed = 'calculus:rule:' + i, c;
        if (i % 2 === 0) {
          c = makeChoices(r.R, [rules.filter(function (o) { return o !== r; }).map(function (o) { return o.R; })], seed);
          if (c) addExtra('calculus', 'bank', r.ui, 'fill-blank', 'أكمل القاعدة: ' + r.L + ' = ___', c.choices, c.answer, 'القاعدة: ' + r.L + ' = ' + r.R);
        } else if (rhsCount[norm(r.R)] === 1) {
          c = makeChoices(r.L, [rules.filter(function (o) { return o !== r; }).map(function (o) { return o.L; })], seed);
          if (c) addExtra('calculus', 'training', r.ui, 'reverse', 'الناتج «' + r.R + '» ده قاعدة إيه؟ (الطرف الشمال)', c.choices, c.answer, 'القاعدة: ' + r.L + ' = ' + r.R);
        }
      });
    }
  })();

  /* ---------- 4) computed numeric / code families ---------- */
  var codeCounter = 0;
  function codeQ(subj, ui, unitLabel, codeOneLine, codeMulti, choices, answer, explain, type) {
    if (!Array.isArray(choices) || choices.length !== 4) return false;
    var mode = codeCounter++ % 3;
    if (mode === 2) return addCode(subj, unitLabel, 'ما ناتج الكود؟', codeMulti, choices, answer, explain);
    return addExtra(subj, mode === 0 ? 'bank' : 'training', ui, type || 'compute',
      'ما ناتج الكود ده؟ ' + codeOneLine, choices, answer, explain);
  }
  function pairs(list, capN) { return list.slice(0, capN); }

  /* programming (C#) */
  (function () {
    var S = 'programming';
    var grid = [];
    [2, 3, 4, 5, 6, 7].forEach(function (a) { [3, 4, 5, 6].forEach(function (b) { grid.push([a, b]); }); });
    pairs(grid, 24).forEach(function (p, i) {
      var a = p[0], b = p[1], ans = a + b * 2;
      var c = numChoices(ans, [(a + b) * 2, a * b + 2, ans + 2], S + 'prec' + i);
      codeQ(S, 3, 'Operators', 'int x = ' + a + '; int y = ' + b + '; Console.WriteLine(x + y * 2);',
        'int x = ' + a + ';\nint y = ' + b + ';\nConsole.WriteLine(x + y * 2);', c.choices, c.answer,
        'الضرب قبل الجمع: ' + a + ' + ' + b + '×2 = ' + ans + '.');
    });
    pairs(grid, 24).forEach(function (p, i) {
      var a = p[0] * 3 + 1, b = p[1], ans = a % b;
      var c = numChoices(ans, [Math.floor(a / b), ans + 1, b - ans], S + 'mod' + i);
      codeQ(S, 3, 'Operators', 'Console.WriteLine(' + a + ' % ' + b + ');',
        'Console.WriteLine(' + a + ' % ' + b + ');', c.choices, c.answer,
        'الـ % باقي القسمة: ' + a + ' ÷ ' + b + ' فيها ' + Math.floor(a / b) + ' والباقي ' + ans + '.');
    });
    [3, 5, 7, 9, 12, 15, 20, 8, 11, 14, 6, 10].forEach(function (a, i) {
      var pre = i % 2 === 0, ans = pre ? a + 1 : a;
      var c = numChoices(ans, [a - 1, a + 2, pre ? a : a + 1], S + 'inc' + i);
      var expr = pre ? '++x' : 'x++';
      codeQ(S, 3, 'Operators', 'int x = ' + a + '; Console.WriteLine(' + expr + ');',
        'int x = ' + a + ';\nConsole.WriteLine(' + expr + ');', c.choices, c.answer,
        pre ? 'الـ ++ قبل المتغير: بيزيد الأول وبعدين يطبع ' + ans + '.' : 'الـ ++ بعد المتغير: بيطبع القيمة القديمة ' + a + ' الأول وبعدين يزيد.');
    });
    pairs(grid, 18).forEach(function (p, i) {
      var a = p[0], b = p[1], ans = (a + b) * 3;
      var c = numChoices(ans, [a + b * 3, ans + 3, a * b * 3], S + 'comp' + i);
      codeQ(S, 3, 'Operators', 'int x = ' + a + '; x += ' + b + '; x *= 3; Console.WriteLine(x);',
        'int x = ' + a + ';\nx += ' + b + ';\nx *= 3;\nConsole.WriteLine(x);', c.choices, c.answer,
        'x بقت ' + (a + b) + ' بعد +=، وبعدين ×3 = ' + ans + '.');
    });
    pairs(grid, 24).forEach(function (p, i) {
      var a = p[0] * 2, b = p[1] * 3, yes = a > b, ans = yes ? 'Big' : 'Small';
      var c = strChoices(ans, [yes ? 'Small' : 'Big', 'Error', 'Nothing'], S + 'if' + i);
      codeQ(S, 4, 'Conditional Statements',
        'int x = ' + a + '; if (x > ' + b + ') Console.WriteLine("Big"); else Console.WriteLine("Small");',
        'int x = ' + a + ';\nif (x > ' + b + ') Console.WriteLine("Big");\nelse Console.WriteLine("Small");',
        c.choices, c.answer, 'الشرط ' + a + ' > ' + b + ' ' + (yes ? 'صح فبيتنفذ فرع if' : 'غلط فبيتنفذ فرع else') + ' وبيتطبع ' + ans + '.');
    });
    [4, 5, 6, 7, 8, 9, 10, 12].forEach(function (n, i) {
      [1, 2].forEach(function (st, k) {
        var sum = 0, seq = []; for (var v = 1; v <= n; v += st) { sum += v; seq.push(v); }
        var c = numChoices(sum, [sum + st, sum - st, seq.length], S + 'loop' + i + '_' + k);
        codeQ(S, 6, 'Loops', 'int s = 0; for (int i = 1; i <= ' + n + '; i += ' + st + ') s += i; Console.WriteLine(s);',
          'int s = 0;\nfor (int i = 1; i <= ' + n + '; i += ' + st + ') s += i;\nConsole.WriteLine(s);',
          c.choices, c.answer, 'الحلقة بتجمع ' + seq.join(' + ') + ' = ' + sum + '.');
      });
    });
    [10, 16, 20, 25, 30, 12, 18, 24].forEach(function (n, i) {
      var cnt = 0, v = n; while (v > 1) { v = Math.floor(v / 2); cnt++; }
      var c = numChoices(cnt, [cnt + 1, cnt - 1, n], S + 'while' + i);
      codeQ(S, 6, 'Loops', 'int n = ' + n + '; int c = 0; while (n > 1) { n = n / 2; c++; } Console.WriteLine(c);',
        'int n = ' + n + ';\nint c = 0;\nwhile (n > 1) { n = n / 2; c++; }\nConsole.WriteLine(c);',
        c.choices, c.answer, 'كل لفة n بتتقسم على 2 (قسمة صحيحة) لحد ما توصل 1، وده بيحصل ' + cnt + ' مرات.');
    });
    pairs(grid, 18).forEach(function (p, i) {
      var arr = [p[0], p[1], p[0] + p[1], p[0] * 2], ans = arr[1] + arr.length;
      var c = numChoices(ans, [arr[0] + arr.length, arr[1] + arr.length - 1, arr[2]], S + 'arr' + i);
      codeQ(S, 7, 'Arrays and Loops', 'int[] a = {' + arr.join(', ') + '}; Console.WriteLine(a[1] + a.Length);',
        'int[] a = {' + arr.join(', ') + '};\nConsole.WriteLine(a[1] + a.Length);', c.choices, c.answer,
        'a[1] هو العنصر التاني = ' + arr[1] + '، وLength = ' + arr.length + '، المجموع ' + ans + '.');
    });
    ['Hello', 'Onyx', 'CSharp', 'Student', 'Computer', 'Program', 'Exam', 'Success'].forEach(function (w, i) {
      var ans = w.length, c = numChoices(ans, [ans + 1, ans - 1, ans + 2], S + 'strlen' + i);
      codeQ(S, 9, 'Strings', 'string s = "' + w + '"; Console.WriteLine(s.Length);',
        'string s = "' + w + '";\nConsole.WriteLine(s.Length);', c.choices, c.answer,
        'Length بيعد الحروف: «' + w + '» فيها ' + ans + ' حروف.');
      var ch = w[1], others = 'XYZQ'.split('').filter(function (o) { return o.toLowerCase() !== ch.toLowerCase(); });
      var c2 = strChoices(ch, [w[0], w[2], others[0]], S + 'stridx' + i);
      if (c2) codeQ(S, 9, 'Strings', 'string s = "' + w + '"; Console.WriteLine(s[1]);',
        'string s = "' + w + '";\nConsole.WriteLine(s[1]);', c2.choices, c2.answer,
        'الفهرس بيبدأ من صفر، فـ s[1] هو الحرف التاني «' + ch + '».');
    });
    [[true, true], [true, false], [false, true], [false, false]].forEach(function (p, i) {
      ['&&', '||'].forEach(function (op, k) {
        var res = op === '&&' ? (p[0] && p[1]) : (p[0] || p[1]);
        var ans = res ? 'True' : 'False';
        var c = strChoices(ans, [res ? 'False' : 'True', '1', '0'], S + 'bool' + i + k);
        codeQ(S, 3, 'Operators', 'Console.WriteLine(' + p[0] + ' ' + op + ' ' + p[1] + ');',
          'Console.WriteLine(' + p[0] + ' ' + op + ' ' + p[1] + ');', c.choices, c.answer,
          op === '&&' ? 'الـ && محتاجة الطرفين صح عشان النتيجة تبقى True.' : 'الـ || يكفي طرف واحد صح عشان النتيجة تبقى True.');
      });
    });
    [1, 2, 3, 4, 5, 6].forEach(function (d, i) {
      var days = { 1: 'Saturday', 2: 'Sunday', 3: 'Monday' };
      var ans = days[d] || 'Other Day';
      var others = ['Saturday', 'Sunday', 'Monday', 'Other Day'].filter(function (o) { return o !== ans; });
      var c = strChoices(ans, others, S + 'switch' + i);
      codeQ(S, 5, 'Switch', 'int d = ' + d + '; switch (d) { case 1: Console.WriteLine("Saturday"); break; case 2: Console.WriteLine("Sunday"); break; case 3: Console.WriteLine("Monday"); break; default: Console.WriteLine("Other Day"); break; }',
        'int d = ' + d + ';\nswitch (d) {\n  case 1: Console.WriteLine("Saturday"); break;\n  case 2: Console.WriteLine("Sunday"); break;\n  case 3: Console.WriteLine("Monday"); break;\n  default: Console.WriteLine("Other Day"); break;\n}',
        c.choices, c.answer, d <= 3 ? 'قيمة d بتطابق case ' + d + ' فبيتطبع ' + ans + ' والـ break بيوقف.' : 'مفيش case بتطابق ' + d + ' فبيتنفذ default وبيتطبع Other Day.');
    });
    pairs(grid, 18).forEach(function (p, i) {
      var a = p[0], b = p[1], ans = a * a + b;
      var c = numChoices(ans, [a * b + b, ans + a, (a + b) * (a + b)], S + 'method' + i);
      codeQ(S, 8, 'Methods', 'static int Calc(int a, int b) { return a * a + b; } Console.WriteLine(Calc(' + a + ', ' + b + '));',
        'static int Calc(int a, int b) { return a * a + b; }\nConsole.WriteLine(Calc(' + a + ', ' + b + '));',
        c.choices, c.answer, 'Calc بترجع a²+b = ' + (a * a) + '+' + b + ' = ' + ans + '.');
    });
    pairs(grid, 18).forEach(function (p, i) {
      var a = p[0] * 2, b = p[1] * 2 + 1, ans = Math.max(a, b);
      var c = numChoices(ans, [Math.min(a, b), a + b, ans + 1], S + 'tern' + i);
      codeQ(S, 4, 'Conditional Statements', 'int x = ' + a + '; int y = ' + b + '; int m = x > y ? x : y; Console.WriteLine(m);',
        'int x = ' + a + ';\nint y = ' + b + ';\nint m = x > y ? x : y;\nConsole.WriteLine(m);',
        c.choices, c.answer, 'الـ ternary بيختار الأكبر: ' + ans + '.');
    });
  })();

  /* cs: C++ output + number systems + logic gates + storage */
  (function () {
    var S = 'cs';
    [3, 4, 5, 6, 7, 8].forEach(function (a, i) {
      [2, 3].forEach(function (b, k) {
        var ans = a * b + a;
        var c = numChoices(ans, [a * (b + a), ans + a, a * b], S + 'cpp' + i + k);
        codeQ(S, 7, 'C++ Basics', 'int x = ' + a + '; cout << x * ' + b + ' + x;',
          'int x = ' + a + ';\ncout << x * ' + b + ' + x;', c.choices, c.answer,
          'في C++ الضرب قبل الجمع: ' + a + '×' + b + '+' + a + ' = ' + ans + '.');
      });
    });
    [4, 5, 6, 7, 8].forEach(function (n, i) {
      var sum = n * (n + 1) / 2;
      var c = numChoices(sum, [sum + n, sum - 1, n * n], S + 'cpploop' + i);
      codeQ(S, 7, 'C++ Basics', 'int s = 0; for (int i = 1; i <= ' + n + '; i++) s += i; cout << s;',
        'int s = 0;\nfor (int i = 1; i <= ' + n + '; i++) s += i;\ncout << s;', c.choices, c.answer,
        'مجموع 1 لحد ' + n + ' = ' + sum + '.');
    });
    var bins = [5, 9, 10, 12, 13, 15, 17, 19, 21, 25, 27, 30, 33, 42, 50, 63];
    bins.forEach(function (n, i) {
      var bin = n.toString(2);
      var c = numChoices(n, [n + 2, n - 2, n + 8], S + 'bin2dec' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 1, 'compute', 'العدد الثنائي ' + bin + ' قيمته بالعشري كام؟',
        c.choices, c.answer, 'بنضرب كل بت في قيمته المكانية (…16،8،4،2،1) ونجمع: ' + bin + ' = ' + n + '.');
      var c2 = strChoices(bin, [(n + 1).toString(2), (n - 1).toString(2), (n + 4).toString(2)], S + 'dec2bin' + i);
      if (c2) addExtra(S, i % 2 ? 'bank' : 'training', 1, 'compute', 'العدد العشري ' + n + ' بالثنائي يبقى إيه؟',
        c2.choices, c2.answer, 'بنقسم على 2 وناخد البواقي من تحت لفوق: ' + n + ' = ' + bin + '₂.');
    });
    [10, 15, 26, 31, 42, 47, 58, 63, 90, 120, 171, 255].forEach(function (n, i) {
      var hex = n.toString(16).toUpperCase();
      var c = numChoices(n, [n + 6, n - 6, n + 16], S + 'hex2dec' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 1, 'compute', 'العدد السادس عشر ' + hex + ' قيمته بالعشري كام؟',
        c.choices, c.answer, 'في السداسي عشر A=10 لحد F=15، وكل خانة ×16: ' + hex + ' = ' + n + '.');
      var c2 = strChoices(hex, [(n + 1).toString(16).toUpperCase(), (n - 1).toString(16).toUpperCase(), (n + 16).toString(16).toUpperCase()], S + 'dec2hex' + i);
      if (c2) addExtra(S, i % 2 ? 'bank' : 'training', 1, 'compute', 'العدد العشري ' + n + ' بالسادس عشر يبقى إيه؟',
        c2.choices, c2.answer, 'بنقسم على 16 والبواقي 10-15 بتتكتب A-F: ' + n + ' = ' + hex + '₁₆.');
    });
    [8, 9, 15, 17, 27, 35, 63, 64].forEach(function (n, i) {
      var oct = n.toString(8);
      var c = numChoices(n, [n + 8, n - 1, n + 1], S + 'oct' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 2, 'compute', 'العدد الثماني ' + oct + ' قيمته بالعشري كام؟',
        c.choices, c.answer, 'كل خانة في الثماني ×8: ' + oct + '₈ = ' + n + '.');
    });
    [['AND', function (a, b) { return a & b; }], ['OR', function (a, b) { return a | b; }],
     ['XOR', function (a, b) { return a ^ b; }], ['NAND', function (a, b) { return (a & b) ^ 1; }]].forEach(function (g, gi) {
      [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(function (p, i) {
        var ans = g[1](p[0], p[1]);
        var c = strChoices(String(ans), [String(ans ^ 1), '2', 'Error'], S + 'gate' + gi + i);
        addExtra(S, (gi + i) % 2 ? 'training' : 'bank', 8, 'compute',
          'بوابة ' + g[0] + ' مدخلاتها A=' + p[0] + ' و B=' + p[1] + '، المخرج كام؟', c.choices, c.answer,
          'جدول الحقيقة لبوابة ' + g[0] + ': عند A=' + p[0] + ' وB=' + p[1] + ' المخرج ' + ans + '.');
      });
    });
    [1, 2, 4, 8, 16, 32].forEach(function (kb, i) {
      var c = numChoices(kb * 1024, [kb * 1000, kb * 512, kb * 2048], S + 'kb' + i, ' Byte');
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'compute', kb + ' KB تساوي كام Byte؟', c.choices, c.answer,
        'كل 1 KB = 1024 Byte، فـ ' + kb + '×1024 = ' + (kb * 1024) + '.');
      var c2 = numChoices(kb * 8, [kb * 4, kb * 16, kb * 10], S + 'byte' + i, ' bit');
      addExtra(S, i % 2 ? 'bank' : 'training', 0, 'compute', kb + ' Byte تساوي كام bit؟', c2.choices, c2.answer,
        'كل Byte = 8 bit، فـ ' + kb + '×8 = ' + (kb * 8) + '.');
    });
  })();

  /* math numeric */
  (function () {
    var S = 'math';
    function fact(n) { var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }
    [4, 5, 6, 7, 8].forEach(function (n, i) {
      var ans = fact(n), c = numChoices(ans, [fact(n - 1), n * n, ans + n], S + 'fact' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'compute', 'قيمة ' + n + '! تساوي كام؟', c.choices, c.answer,
        n + '! = ' + Array.from({ length: n }, function (_, k) { return n - k; }).join('×') + ' = ' + ans + '.');
    });
    [[6, 2], [7, 3], [8, 2], [8, 3], [9, 2], [9, 3], [10, 2], [10, 3], [7, 2], [6, 3], [11, 2], [12, 2]].forEach(function (p, i) {
      var n = p[0], r = p[1], ans = fact(n) / fact(n - r), comb = ans / fact(r);
      var c = numChoices(ans, [comb, ans + n, Math.pow(n, r)], S + 'perm' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'compute', 'قيمة ' + n + 'P' + r + ' تساوي كام؟ (الترتيب مهم)',
        c.choices, c.answer, n + 'P' + r + ' = ' + n + '!/' + (n - r) + '! = ' + ans + ' (عدد العوامل ' + r + ').');
      var c2 = numChoices(comb, [ans, comb + r, comb * 2], S + 'comb' + i);
      addExtra(S, i % 2 ? 'bank' : 'training', 0, 'compute', 'قيمة ' + n + 'C' + r + ' تساوي كام؟ (الترتيب مش مهم)',
        c2.choices, c2.answer, n + 'C' + r + ' = ' + n + 'P' + r + '/' + r + '! = ' + comb + '.');
    });
    [4, 5, 6, 7, 8].forEach(function (n, i) {
      var ans = fact(n - 1), c = numChoices(ans, [fact(n), ans + n, n * n], S + 'circ' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'scenario', n + ' أشخاص هيقعدوا حوالين طاولة دائرية، كام ترتيب مختلف؟',
        c.choices, c.answer, 'حوالين طاولة دائرية بنثبّت واحد: (' + n + '−1)! = ' + ans + '.');
    });
    [[2, 3, 1, 4], [3, 1, 2, 5], [4, 2, 1, 3], [5, 3, 2, 1], [1, 4, 3, 2], [6, 2, 3, 4], [3, 3, 1, 2], [2, 5, 1, 3], [4, 1, 2, 2], [5, 2, 3, 1]].forEach(function (m, i) {
      var ans = m[0] * m[3] - m[1] * m[2];
      var c = numChoices(ans, [m[0] * m[3] + m[1] * m[2], ans + 2, m[0] * m[2] - m[1] * m[3]], S + 'det' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 1, 'compute',
        'محدد المصفوفة [[ ' + m[0] + ' , ' + m[1] + ' ] , [ ' + m[2] + ' , ' + m[3] + ' ]] يساوي كام؟',
        c.choices, c.answer, 'الرئيسي ناقص غير الرئيسي: ' + m[0] + '×' + m[3] + ' − ' + m[1] + '×' + m[2] + ' = ' + ans + '.');
    });
    [5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19].forEach(function (n, i) {
      var ans = ['1', 'i', '-1', '-i'][n % 4];
      var c = strChoices(ans, ['1', 'i', '-1', '-i'].filter(function (o) { return o !== ans; }), S + 'ipow' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 5, 'compute', 'قيمة i^' + n + ' تساوي إيه؟ (i هي الوحدة التخيلية)',
        c.choices, c.answer, 'قوى i بتتكرر كل 4: i, −1, −i, 1. و' + n + ' باقي قسمتها على 4 = ' + (n % 4) + ' فالناتج ' + ans + '.');
    });
    [[3, 4], [6, 8], [5, 12], [9, 12], [8, 15], [7, 24]].forEach(function (p, i) {
      var ans = Math.sqrt(p[0] * p[0] + p[1] * p[1]);
      var c = numChoices(ans, [p[0] + p[1], ans + 2, Math.abs(p[1] - p[0])], S + 'mod' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 5, 'compute', 'مقياس العدد المركب ' + p[0] + ' + ' + p[1] + 'i يساوي كام؟',
        c.choices, c.answer, 'المقياس = √(a²+b²) = √(' + (p[0] * p[0]) + '+' + (p[1] * p[1]) + ') = ' + ans + '.');
    });
    [['sin 30°', '1/2'], ['cos 60°', '1/2'], ['sin 90°', '1'], ['cos 0°', '1'], ['tan 45°', '1'],
     ['sin 0°', '0'], ['cos 90°', '0'], ['tan 0°', '0'], ['sin 60°', '√3/2'], ['cos 30°', '√3/2'],
     ['sin 45°', '√2/2'], ['cos 45°', '√2/2'], ['tan 60°', '√3'], ['tan 30°', '1/√3']].forEach(function (p, i) {
      var pool = ['0', '1/2', '√2/2', '√3/2', '1', '√3', '1/√3'].filter(function (o) { return o !== p[1]; });
      var c = strChoices(p[1], shuf(pool, S + 'trig' + i).slice(0, 3), S + 'trigo' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 4, 'compute', 'قيمة ' + p[0] + ' تساوي إيه؟', c.choices, c.answer,
        'من الزوايا الخاصة المشهورة: ' + p[0] + ' = ' + p[1] + '.');
    });
  })();

  /* calculus numeric */
  (function () {
    var S = 'calculus';
    function pow(n) { return n === 0 ? '' : n === 1 ? 'x' : 'x^' + n; }
    [2, 3, 4, 5, 6, 7].forEach(function (n, i) {
      var ans = n + pow(n - 1);
      var c = strChoices(ans, [pow(n - 1), n + pow(n), (n - 1) + pow(n - 1)], S + 'dxn' + i);
      if (c) addExtra(S, i % 2 ? 'training' : 'bank', 0, 'compute', 'مشتقة y = x^' + n + ' هي إيه؟', c.choices, c.answer,
        'بننزل الأس وننقصه واحد: ' + n + 'x^' + (n - 1) + '.');
      [2, 3, 5].forEach(function (a, k) {
        var ans2 = (a * n) + pow(n - 1);
        var c2 = strChoices(ans2, [a + pow(n - 1), (a * n) + pow(n), n + pow(n - 1)], S + 'daxn' + i + k);
        if (c2) addExtra(S, (i + k) % 2 ? 'bank' : 'training', 0, 'compute', 'مشتقة y = ' + a + 'x^' + n + ' هي إيه؟', c2.choices, c2.answer,
          'الثابت بيطلع بره: ' + a + '×' + n + 'x^' + (n - 1) + ' = ' + ans2 + '.');
      });
    });
    [2, 3, 4, 5].forEach(function (a, i) {
      var c = strChoices(a + 'cos ' + a + 'x', ['-cos ' + a + 'x', 'cos ' + a + 'x', a + 'sin ' + a + 'x'], S + 'dsin' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 1, 'compute', 'مشتقة y = sin ' + a + 'x هي إيه؟', c.choices, c.answer,
        'مشتقة sin هي cos مضروبة في مشتقة اللي جوه (' + a + '): ' + a + 'cos ' + a + 'x.');
      var c2 = strChoices('-' + a + 'sin ' + a + 'x', [a + 'sin ' + a + 'x', '-sin ' + a + 'x', a + 'cos ' + a + 'x'], S + 'dcos' + i);
      addExtra(S, i % 2 ? 'bank' : 'training', 1, 'compute', 'مشتقة y = cos ' + a + 'x هي إيه؟', c2.choices, c2.answer,
        'مشتقة cos هي −sin مضروبة في مشتقة اللي جوه: −' + a + 'sin ' + a + 'x.');
      var c3 = strChoices(a + 'e^(' + a + 'x)', ['e^(' + a + 'x)', a + 'e^x', 'e^x'], S + 'dexp' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'compute', 'مشتقة y = e^(' + a + 'x) هي إيه؟', c3.choices, c3.answer,
        'مشتقة e^f هي e^f × f′، فالناتج ' + a + 'e^(' + a + 'x).');
    });
    [1, 2, 3, 4].forEach(function (n, i) {
      var ans = 'x^' + (n + 1) + '/' + (n + 1) + ' + C';
      var c = strChoices(ans, ['x^' + n + '/' + n + ' + C', (n + 1) + 'x^' + n + ' + C', 'x^' + (n + 1) + ' + C'], S + 'int' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 4, 'compute', 'تكامل ∫ x^' + n + ' dx يساوي إيه؟', c.choices, c.answer,
        'في التكامل بنزود الأس واحد ونقسم عليه: ' + ans + '.');
    });
    [2, 3, 4, 6].forEach(function (a, i) {
      var ans = a * a / 2, c = numChoices(ans, [a * a, ans + a, a], S + 'def1' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 10, 'compute', 'قيمة التكامل المحدد ∫ من 0 إلى ' + a + ' لـ x dx تساوي كام؟',
        c.choices, c.answer, '∫x dx = x²/2، بالتعويض من 0 لـ' + a + ': ' + (a * a) + '/2 = ' + ans + '.');
      var ans2 = a * a * a / 3, c2 = numChoices(ans2, [a * a * a, ans2 + a, a * a], S + 'def2' + i);
      addExtra(S, i % 2 ? 'bank' : 'training', 10, 'compute', 'قيمة التكامل المحدد ∫ من 0 إلى ' + a + ' لـ x² dx تساوي كام؟',
        c2.choices, c2.answer, '∫x² dx = x³/3، بالتعويض: ' + (a * a * a) + '/3 = ' + fmt(ans2) + '.');
    });
    [[2, 3], [3, 1], [1, 5], [4, 2], [2, 7], [5, 0]].forEach(function (p, i) {
      var a = p[0], b = p[1], ans = a * a + b;
      var c = numChoices(ans, [2 * a + b, ans + a, a * b], S + 'lim' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'compute', 'نهاية (x² + ' + b + ') لما x تقرب من ' + a + ' تساوي كام؟',
        c.choices, c.answer, 'الدالة متصلة فبنعوّض على طول: ' + (a * a) + '+' + b + ' = ' + ans + '.');
    });
  })();

  /* physics numeric */
  (function () {
    var S = 'physics';
    [[12, 4], [24, 6], [9, 3], [20, 5], [15, 5], [18, 3], [10, 2], [36, 9]].forEach(function (p, i) {
      var V = p[0], R = p[1], I = V / R;
      var c = numChoices(I, [V * R, I + 1, R], S + 'ohmI' + i, ' A');
      addExtra(S, i % 2 ? 'training' : 'bank', 2, 'numeric-application',
        'دائرة فيها جهد ' + V + 'V ومقاومة ' + R + 'Ω، التيار كام؟', c.choices, c.answer,
        'قانون أوم I = V/R = ' + V + '/' + R + ' = ' + I + 'A.');
      var c2 = numChoices(V, [I * R + R, V + R, I + R], S + 'ohmV' + i, ' V');
      addExtra(S, i % 2 ? 'bank' : 'training', 2, 'numeric-application',
        'تيار ' + I + 'A بيعدي في مقاومة ' + R + 'Ω، الجهد عليها كام؟', c2.choices, c2.answer,
        'V = I×R = ' + I + '×' + R + ' = ' + V + 'V.');
      var P = V * I, c3 = numChoices(P, [V + I, P + V, V * R], S + 'pow' + i, ' W');
      addExtra(S, i % 2 ? 'training' : 'bank', 2, 'numeric-application',
        'جهاز شغال بجهد ' + V + 'V وبيسحب تيار ' + I + 'A، قدرته كام؟', c3.choices, c3.answer,
        'القدرة P = V×I = ' + V + '×' + I + ' = ' + P + 'W.');
    });
    [[10, 20], [5, 15], [30, 40], [12, 8], [25, 25], [6, 9]].forEach(function (p, i) {
      var ans = p[0] + p[1], c = numChoices(ans, [Math.abs(p[0] - p[1]), p[0] * p[1], ans + 10], S + 'series' + i, ' Ω');
      addExtra(S, i % 2 ? 'training' : 'bank', 2, 'numeric-application',
        'مقاومتان ' + p[0] + 'Ω و' + p[1] + 'Ω على التوالي، المقاومة الكلية كام؟', c.choices, c.answer,
        'على التوالي بنجمع: ' + p[0] + '+' + p[1] + ' = ' + ans + 'Ω، والتيار ثابت في الكل.');
    });
    [10, 20, 30, 40, 12, 24].forEach(function (r, i) {
      var ans = r / 2, c = numChoices(ans, [r * 2, r, ans + 5], S + 'par' + i, ' Ω');
      addExtra(S, i % 2 ? 'training' : 'bank', 2, 'numeric-application',
        'مقاومتان متساويتان كل واحدة ' + r + 'Ω على التوازي، المقاومة الكلية كام؟', c.choices, c.answer,
        'على التوازي 1/R = 1/' + r + '+1/' + r + ' فـ R = ' + ans + 'Ω، والجهد ثابت على الكل.');
    });
    [1, 2, 3, 4].forEach(function (n, i) {
      var ans = 2 * n * n, c = numChoices(ans, [n * n, ans + 2, 2 * n], S + 'shell' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'numeric-application',
        'أقصى عدد إلكترونات في الغلاف رقم ' + n + ' كام؟', c.choices, c.answer,
        'القانون 2n² = 2×' + (n * n) + ' = ' + ans + '.');
    });
    [[50, 0.02], [100, 0.01], [25, 0.04], [20, 0.05], [10, 0.1], [5, 0.2]].forEach(function (p, i) {
      var c = strChoices(p[1] + ' s', [(p[1] * 2) + ' s', (p[1] / 2) + ' s', p[0] + ' s'], S + 'period' + i);
      if (c) addExtra(S, i % 2 ? 'training' : 'bank', 0, 'numeric-application',
        'موجة ترددها ' + p[0] + 'Hz، زمنها الدوري T كام؟', c.choices, c.answer, 'T = 1/f = 1/' + p[0] + ' = ' + p[1] + 's.');
    });
    [[100, 10], [47, 10], [220, 20], [10, 10], [330, 30], [56, 8]].forEach(function (p, i) {
      var gain = -p[0] / p[1];
      var c = numChoices(gain, [-gain, gain - 1, -p[0] / (p[1] * 2)], S + 'opamp' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 5, 'numeric-application',
        'مكبر عاكس Inverting Amplifier فيه Rf=' + p[0] + 'kΩ و Rin=' + p[1] + 'kΩ، الكسب Av كام؟',
        c.choices, c.answer, 'Av = −Rf/Rin = −' + p[0] + '/' + p[1] + ' = ' + fmt(gain) + '، والسالب يعني الخرج معكوس.');
    });
    [[2, 5], [3, 4], [5, 2], [4, 10], [6, 5], [10, 3]].forEach(function (p, i) {
      var Q = p[0] * p[1], c = numChoices(Q, [p[0] + p[1], Q + p[0], p[1] * p[1]], S + 'charge' + i, ' C');
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'numeric-application',
        'تيار ' + p[0] + 'A ماشي لمدة ' + p[1] + ' ثواني، الشحنة اللي عدت كام؟', c.choices, c.answer,
        'Q = I×t = ' + p[0] + '×' + p[1] + ' = ' + Q + 'C.');
    });
  })();

  /* english grammar (curated) */
  (function () {
    var S = 'english';
    [['apple', 'an'], ['university', 'a'], ['hour', 'an'], ['book', 'a'], ['engineer', 'an'], ['computer', 'a'],
     ['umbrella', 'an'], ['orange', 'an'], ['teacher', 'a'], ['idea', 'an'], ['hospital', 'a'], ['European country', 'a']]
      .forEach(function (p, i) {
        var c = strChoices(p[1], ['a', 'an', 'the', '—'].filter(function (o) { return o !== p[1]; }), S + 'art' + i);
        addExtra(S, i % 2 ? 'training' : 'bank', 0, 'fill-blank', 'Choose the correct article: ___ ' + p[0] + '.',
          c.choices, c.answer, 'بنستخدم an قبل صوت متحرك وa قبل صوت ساكن: ' + p[1] + ' ' + p[0] + '.');
      });
    [['He', 'play', 'plays', 'football every day'], ['She', 'study', 'studies', 'English at night'],
     ['It', 'rain', 'rains', 'a lot in winter'], ['He', 'watch', 'watches', 'the match on TV'],
     ['She', 'teach', 'teaches', 'computer science'], ['He', 'go', 'goes', 'to the institute by bus'],
     ['She', 'write', 'writes', 'reports every week'], ['He', 'fix', 'fixes', 'computers'],
     ['She', 'try', 'tries', 'hard every day'], ['He', 'pass', 'passes', 'the ball quickly'],
     ['They', 'play', 'play', 'football every Friday'], ['We', 'study', 'study', 'together']]
      .forEach(function (p, i) {
        var wrong = [p[1], p[2], p[1] + 'ing', p[1] + 'ed'].filter(function (o, k, a) { return a.indexOf(o) === k && o !== p[2]; });
        var c = strChoices(p[2], wrong, S + 'verbs' + i);
        if (c) addExtra(S, i % 2 ? 'training' : 'bank', 17, 'fill-blank',
          'Choose the correct form: ' + p[0] + ' ___ (' + p[1] + ') ' + p[3] + '.', c.choices, c.answer,
          'مع he/she/it في المضارع البسيط بنزود s للفعل، ومع they/we الفعل زي ما هو: ' + p[0] + ' ' + p[2] + '.');
      });
    [['go', 'went', 'gone'], ['see', 'saw', 'seen'], ['take', 'took', 'taken'], ['write', 'wrote', 'written'],
     ['buy', 'bought', 'bought'], ['think', 'thought', 'thought'], ['teach', 'taught', 'taught'],
     ['bring', 'brought', 'brought'], ['speak', 'spoke', 'spoken'], ['eat', 'ate', 'eaten'],
     ['give', 'gave', 'given'], ['run', 'ran', 'run'], ['sing', 'sang', 'sung'], ['begin', 'began', 'begun'],
     ['make', 'made', 'made'], ['win', 'won', 'won'], ['meet', 'met', 'met'], ['choose', 'chose', 'chosen']]
      .forEach(function (p, i) {
        var wrong = [p[0], p[0] + 'ed', p[2]].filter(function (o, k, a) { return a.indexOf(o) === k && o !== p[1]; });
        var c = strChoices(p[1], wrong, S + 'past' + i);
        if (c) addExtra(S, i % 2 ? 'training' : 'bank', 17, 'fill-blank',
          'What is the past simple of "' + p[0] + '"?', c.choices, c.answer,
          'فعل شاذ Irregular: ' + p[0] + ' → ' + p[1] + ' (مش ' + p[0] + 'ed).');
      });
    [['child', 'children', 'childs', 'childes'], ['man', 'men', 'mans', 'mens'], ['tooth', 'teeth', 'tooths', 'toothes'],
     ['foot', 'feet', 'foots', 'feets'], ['mouse', 'mice', 'mouses', 'mices'], ['city', 'cities', 'citys', 'cityes'],
     ['leaf', 'leaves', 'leafs', 'leafes'], ['knife', 'knives', 'knifes', 'knifees'], ['box', 'boxes', 'boxs', 'boxies'],
     ['photo', 'photos', 'photoes', 'photoies'], ['story', 'stories', 'storys', 'storyes'], ['woman', 'women', 'womans', 'womens']]
      .forEach(function (p, i) {
        var c = strChoices(p[1], [p[2], p[3], p[0]], S + 'plural' + i);
        addExtra(S, i % 2 ? 'training' : 'bank', 0, 'fill-blank', 'What is the plural of "' + p[0] + '"?', c.choices, c.answer,
          'جمع «' + p[0] + '» هو «' + p[1] + '».');
      });
    [['big', 'bigger'], ['happy', 'happier'], ['fast', 'faster'], ['good', 'better'], ['bad', 'worse'],
     ['easy', 'easier'], ['hot', 'hotter'], ['large', 'larger'], ['careful', 'more careful'], ['important', 'more important']]
      .forEach(function (p, i) {
        var wrong = [p[0] + 'er', 'more ' + p[0], p[0] + 'est'].filter(function (o, k, a) { return a.indexOf(o) === k && o !== p[1]; });
        var c = strChoices(p[1], wrong, S + 'comp' + i);
        if (c) addExtra(S, i % 2 ? 'training' : 'bank', 17, 'fill-blank',
          'What is the comparative of "' + p[0] + '"?', c.choices, c.answer, 'المقارنة من «' + p[0] + '» هي «' + p[1] + '».');
      });
    [['The exam is ___ Monday.', 'on'], ['The lecture starts ___ 11:30.', 'at'], ['We study physics ___ January.', 'in'],
     ['The book is ___ the table.', 'on'], ['She lives ___ Kafr El-Sheikh.', 'in'], ['Meet me ___ the door.', 'at'],
     ['I study ___ the morning.', 'in'], ['He works ___ night.', 'at'], ['The picture is ___ the wall.', 'on'],
     ['She was born ___ April.', 'in'], ['My birthday is ___ 5 April.', 'on'], ['We meet ___ noon.', 'at']]
      .forEach(function (p, i) {
        var c = strChoices(p[1], ['in', 'on', 'at', 'under'].filter(function (o) { return o !== p[1]; }), S + 'prep' + i);
        addExtra(S, i % 2 ? 'training' : 'bank', 17, 'fill-blank', 'Choose the correct preposition: ' + p[0],
          c.choices, c.answer, 'at للساعة ونقطة محددة، on لليوم والتاريخ، in للشهر والسنة والفترة: «' + p[1] + '».');
      });
  })();

  /* IS scenario classification (curated, standard textbook) */
  (function () {
    var S = 'is';
    var cases = [
      ['تسجيل كل عملية بيع لحظة بلحظة عند الكاشير', 'TPS', 0], ['تقرير شهري للإدارة عن إجمالي المبيعات', 'MIS', 0],
      ['تحليل «ماذا لو» غيّرنا السعر قبل اتخاذ القرار', 'DSS', 0], ['لوحة متابعة للإدارة العليا عن وضع الشركة الاستراتيجي', 'ESS', 0],
      ['ربط المالية والمخازن والموارد البشرية في نظام واحد', 'ERP', 4], ['متابعة شكاوى العملاء وبرامج الولاء', 'CRM', 4],
      ['تنسيق الموردين والشحن والمخزون عبر سلسلة التوريد', 'SCM', 4], ['تحليل مواقع الفروع على الخريطة', 'GIS', 8],
      ['فهرس المكتبة ومتابعة الاستعارة', 'LIS', 8], ['سحب نقدي من ماكينة ATM وتسجيله فورًا', 'TPS', 0],
      ['حملة تسويقية موجهة حسب تاريخ شراء كل عميل', 'CRM', 4], ['جدولة الإنتاج مع المخزون والمشتريات في قاعدة واحدة', 'ERP', 4]];
    var pool = ['TPS', 'MIS', 'DSS', 'ESS', 'ERP', 'CRM', 'SCM', 'GIS', 'LIS'];
    cases.forEach(function (p, i) {
      var c = strChoices(p[1], shuf(pool.filter(function (o) { return o !== p[1]; }), S + 'case' + i).slice(0, 3), S + 'caseo' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', p[2], 'scenario',
        'سيناريو: ' + p[0] + '. ده مثال على أنهي نظام؟', c.choices, c.answer,
        'الموقف ده من شغل ' + p[1] + ' حسب وظيفته في المؤسسة.');
    });
    var comp = [['الموظفون اللي بيدخلوا البيانات وبيستخدموا النظام', 'People'], ['السيرفرات والشبكة وأجهزة الكمبيوتر', 'Technology'],
      ['سجلات العملاء الخام قبل ما تتحول لمعلومات', 'Data'], ['خطوات اعتماد الطلب من الاستلام للتسليم', 'Processes'],
      ['المدير اللي بيقرأ التقارير وياخد القرار', 'People'], ['برنامج قاعدة البيانات نفسه', 'Technology']];
    comp.forEach(function (p, i) {
      var c = strChoices(p[1], ['People', 'Technology', 'Data', 'Processes'].filter(function (o) { return o !== p[1]; }), S + 'cbis' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 1, 'scenario',
        'في مكونات CBIS الأربعة، «' + p[0] + '» تتبع أنهي مكوّن؟', c.choices, c.answer,
        'مكونات CBIS: People وTechnology وData وProcesses، والمثال ده ' + p[1] + '.');
    });
  })();

  /* ---------- 5) diagrams / maps (textual; SVG when FLOW_SPECS exists) ---------- */
  function flowQ(subj, kind, ui, qText, textDiagram, spec, choices, answer, explain) {
    var q = qText, type = 'flowchart';
    if (FLOW && spec) {
      var id = 'gq' + Object.keys(FLOW).length;
      FLOW[id] = spec; q = qText + ' [[FLOW:' + id + ']]'; stats.flowSvg++;
    } else q = qText + ' ' + textDiagram;
    return addExtra(subj, kind, ui, type, q, choices, answer, explain);
  }
  (function () {
    /* grade chain traces (programming + cs) */
    [95, 88, 76, 63, 52, 44, 91, 79, 68, 57, 83, 71].forEach(function (x, i) {
      var ans = x >= 90 ? 'A' : x >= 75 ? 'B' : x >= 60 ? 'C' : x >= 50 ? 'D' : 'F';
      var c = strChoices(ans, ['A', 'B', 'C', 'D', 'F'].filter(function (o) { return o !== ans; }).slice(i % 2, i % 2 + 3), 'flowgrade' + i);
      var subj = i % 2 ? 'cs' : 'programming', ui = subj === 'programming' ? 5 : 6;
      flowQ(subj, i % 4 < 2 ? 'bank' : 'training', ui,
        'تتبّع خريطة القرار: لو x = ' + x + '، إيه اللي هيتطبع؟',
        '🗺️ Start ➜ Read x ➜ [x>=90?]—Yes➜Print A / No➜[x>=75?]—Yes➜Print B / No➜[x>=60?]—Yes➜Print C / No➜[x>=50?]—Yes➜Print D / No➜Print F ➜ End',
        { kind: 'chain', var: 'x', steps: [['x >= 90 ?', 'A'], ['x >= 75 ?', 'B'], ['x >= 60 ?', 'C'], ['x >= 50 ?', 'D']], last: 'F' },
        c.choices, c.answer, 'بنمشي على الشروط من فوق، أول شرط صح بيتنفذ: x=' + x + ' فالناتج ' + ans + '.');
    });
    /* loop traces */
    [[1, 6, 1], [2, 8, 2], [1, 5, 1], [3, 12, 3], [0, 10, 2], [1, 7, 2], [5, 20, 5], [2, 9, 1]].forEach(function (p, i) {
      var sum = 0, seq = []; for (var v = p[0]; v <= p[1]; v += p[2]) { sum += v; seq.push(v); }
      var c = numChoices(sum, [sum + p[2], sum - p[2], seq.length], 'flowloop' + i);
      var subj = i % 2 ? 'cs' : 'programming', ui = subj === 'programming' ? 6 : 7;
      flowQ(subj, i % 4 < 2 ? 'training' : 'bank', ui,
        'تتبّع خريطة الحلقة: قيمة sum النهائية اللي هتتطبع كام؟',
        '🗺️ Start ➜ i=' + p[0] + ', sum=0 ➜ [i<=' + p[1] + '?]—Yes➜ sum=sum+i ➜ i=i+' + p[2] + ' ↩ ارجع للشرط / No➜ Print sum ➜ End',
        { kind: 'loop', init: 'i = ' + p[0] + ' , sum = 0', cond: 'i <= ' + p[1] + ' ?', body: 'sum = sum + i', inc: 'i = i + ' + p[2], out: 'sum' },
        c.choices, c.answer, 'الحلقة بتجمع ' + seq.join(' + ') + ' = ' + sum + '، ولما الشرط يبقى No بنطبع sum.');
    });
    /* if/else traces */
    [[17, 18], [21, 18], [49, 50], [75, 50], [9, 10], [30, 18]].forEach(function (p, i) {
      var yes = p[0] >= p[1], ans = yes ? 'Adult' : 'Minor';
      var c = strChoices(ans, [yes ? 'Minor' : 'Adult', 'Error', 'Nothing'], 'flowif' + i);
      var subj = i % 2 ? 'cs' : 'programming', ui = subj === 'programming' ? 4 : 6;
      flowQ(subj, i % 4 < 2 ? 'bank' : 'training', ui,
        'تتبّع خريطة القرار: لو age = ' + p[0] + '، إيه اللي هيتطبع؟',
        '🗺️ Start ➜ Read age ➜ [age>=' + p[1] + '?]—Yes➜ Print "Adult" / No➜ Print "Minor" ➜ End',
        { kind: 'ifelse', var: 'age', cond: 'age >= ' + p[1] + ' ?', yes: 'Print "Adult"', no: 'Print "Minor"' },
        c.choices, c.answer, 'الشرط age >= ' + p[1] + ' ' + (yes ? 'صح فبنمشي Yes' : 'غلط فبنمشي No') + ' وبيتطبع ' + ans + '.');
    });
    /* missing-box maps */
    var maps = [
      ['cs', 4, '🗺️ خريطة الحاسب: Input ➜ [ ؟ ] ➜ Output، والمربع الناقص جواه ALU وCU وRegisters. إيه هو؟', 'CPU', ['RAM', 'HDD', 'Monitor'], 'الـ CPU هي وحدة المعالجة المركزية وجواها ALU للحساب والمنطق وCU للتحكم وRegisters.'],
      ['cs', 4, '🗺️ خريطة الحاسب: Input ➜ CPU ➜ [ ؟ ]، والمربع الناقص هو اللي بيعرض النتيجة للمستخدم. إيه هو؟', 'Output', ['Memory', 'ALU', 'Register'], 'بعد المعالجة النتيجة بتخرج من وحدة الإخراج Output.'],
      ['programming', 0, '🗺️ خريطة الخوارزمية: Input ➜ [ ؟ ] ➜ Output. المرحلة الناقصة إيه؟', 'Process', ['Decision', 'Compiler', 'Variable'], 'الخوارزمية: مدخلات ثم معالجة Process ثم مخرجات.'],
      ['is', 0, '🗺️ هرم النظم من تحت لفوق: TPS ➜ MIS/DSS ➜ [ ؟ ]. القمة إيه؟', 'ESS', ['CRM', 'GIS', 'LIS'], 'قمة الهرم ESS للإدارة العليا والقرارات الاستراتيجية.'],
      ['is', 0, '🗺️ هرم النظم من تحت لفوق: [ ؟ ] ➜ MIS/DSS ➜ ESS. القاعدة إيه؟', 'TPS', ['ERP', 'SCM', 'CRM'], 'قاعدة الهرم TPS لمعالجة العمليات اليومية.'],
      ['math', 0, '🗺️ خريطة اختيار: الترتيب مهم؟ —Yes➜ تباديل P / No➜ [ ؟ ]. الناقص إيه؟', 'توافيق C', ['محددات', 'مصفوفات', 'استقراء'], 'لو الترتيب مش مهم تبقى توافيق C، ولو مهم تبقى تباديل P.'],
      ['english', 1, '🗺️ خريطة الكتابة: Introduction ➜ [ ؟ ] ➜ Conclusion. الجزء اللي في النص إيه؟', 'Body', ['Title', 'References', 'Abstract'], 'بنية الكتابة: مقدمة ثم متن Body ثم خاتمة.'],
      ['physics', 2, '🗺️ خريطة دائرة توالي: V ── R1 ── R2 ── (نفس السلك). اللي ثابت في R1 وR2 إيه؟', 'التيار', ['الجهد', 'القدرة', 'المقاومة'], 'في التوالي التيار ثابت والجهد بيتقسم على المقاومات.'],
      ['physics', 2, '🗺️ خريطة دائرة توازي: R1 وR2 كل واحدة على فرع لوحدها بين نفس النقطتين. اللي ثابت عليهم إيه؟', 'الجهد', ['التيار', 'المقاومة الكلية', 'الشحنة'], 'في التوازي الجهد ثابت والتيار بيتقسم على الفروع.'],
      ['calculus', 0, '🗺️ خريطة المشتقة: ميل المماس عند نقطة = [ ؟ ]. الناقص إيه؟', 'f′(x) قيمة المشتقة', ['f(x) قيمة الدالة', 'المساحة تحت المنحنى', 'طول القوس'], 'المشتقة عند نقطة هي ميل خط المماس، والتكامل هو المساحة.'],
      ['calculus', 4, '🗺️ خريطة التكامل: المساحة تحت المنحنى بين حدين = [ ؟ ]. الناقص إيه؟', 'التكامل المحدد ∫', ['المشتقة f′', 'الميل', 'النهاية'], 'التكامل المحدد بيحسب المساحة تحت المنحنى.'],
      ['cs', 0, '🗺️ خريطة مكونات الحاسب الخمسة حوالين CPU: Input وOutput وI/O Ports وCPU و[ ؟ ]. الناقص إيه؟', 'Memory', ['Printer', 'Scanner', 'Speaker'], 'الأجزاء الخمسة: Input, Output, I/O Ports, CPU, Memory.']
    ];
    maps.forEach(function (m, i) {
      var c = strChoices(m[3], m[4], 'map' + i);
      addExtra(m[0], i % 2 ? 'training' : 'bank', m[1], 'scenario', m[2], c.choices, c.answer, m[5]);
    });
    /* circuit numeric diagrams */
    [[6, 3, 12], [10, 10, 20], [4, 8, 24], [5, 15, 20]].forEach(function (p, i) {
      var R = p[0] + p[1], I = p[2] / R;
      var c = numChoices(I, [p[2] / p[0], p[2] / p[1], I + 1], 'circuit' + i, ' A');
      addExtra('physics', i % 2 ? 'training' : 'bank', 2, 'numeric-application',
        '🗺️ دائرة توالي: مصدر ' + p[2] + 'V ── مقاومة ' + p[0] + 'Ω ── مقاومة ' + p[1] + 'Ω ── راجع للمصدر. التيار في الدائرة كام؟',
        c.choices, c.answer, 'المقاومة الكلية ' + p[0] + '+' + p[1] + '=' + R + 'Ω، والتيار I=V/R=' + p[2] + '/' + R + '=' + fmt(I) + 'A.');
    });
  })();

  /* ---------- 6) expansion: second forms + summaries + more families ----------
     seenQ blocks anything already added above, so re-running a form here
     only adds the half that section 1-3 alternated away. */
  DATA.forEach(function (x) { /* triggers: pairing AND spot-error for all */
    var all = [];
    x.units.forEach(function (u, ui) {
      (u.triggers || []).forEach(function (t) {
        var see = String(t.see || t.if_you_see || '').trim(), rem = String(t.remember || t.recall || t.recall_ar || '').trim();
        if (see && rem) all.push({ see: see, rem: rem, ui: ui });
      });
    });
    all.forEach(function (t, i) {
      var same = all.filter(function (o) { return o.ui === t.ui && o !== t; });
      var other = all.filter(function (o) { return o.ui !== t.ui; });
      var seed = x.id + ':trig2:' + i, ut = cap(title(x.units[t.ui]), 60);
      var ex = '«' + t.see + '» ← ' + t.rem, c;
      var wrong = shuf(other.concat(same), seed + 'p').filter(function (o) { return norm(o.rem) !== norm(t.rem) && norm(o.see) !== norm(t.see); });
      if (wrong.length >= 2) {
        c = strChoices(cap(t.see, 55) + ' ← ' + cap(t.rem, 60),
          [cap(t.see, 55) + ' ← ' + cap(wrong[0].rem, 60), cap(t.see, 55) + ' ← ' + cap(wrong[1].rem, 60), cap(wrong[0].see, 55) + ' ← ' + cap(t.rem, 60)], seed + 'po');
        addExtra(x.id, 'training', t.ui, 'compare', 'أنهي ربط صح؟ (تدريب)', c.choices, c.answer, ex, 'pair-training|' + x.id + '|' + t.ui);
      }
      var w = shuf(other.concat(same), seed + 's').find(function (o) { return norm(o.rem) !== norm(t.rem); });
      if (w) {
        c = makeChoices(t.rem, [[w.rem], same.map(function (o) { return o.rem; }), other.map(function (o) { return o.rem; })], seed + 'so');
        addExtra(x.id, 'bank', t.ui, 'spot-error',
          'طالب ربط «' + t.see + '» بـ«' + cap(w.rem, 70) + '». التصحيح الصح إيه؟', c.choices, c.answer, ex);
      }
    });
  });
  DATA.forEach(function (x) { /* key points: fill-blank AND definition for all */
    var kps = [];
    x.units.forEach(function (u, ui) { (u.key_points || u.key_ideas || []).forEach(function (k) { kps.push({ k: String(k).trim(), ui: ui }); }); });
    var terms = [];
    kps.forEach(function (o) {
      var m = o.k.match(/^([^=:\n]{2,45}?)\s*(?:=|:|—|–)\s*(.{15,})$/s);
      if (m && m[1].trim().length <= 34 && m[1].indexOf('؟') < 0 && !/^[0-9]/.test(m[1].trim())) { o.term = m[1].trim(); o.def = m[2].trim(); terms.push(o.term); }
    });
    kps.forEach(function (o, i) {
      if (!o.term) return;
      var ut = cap(title(x.units[o.ui]), 60);
      var c = makeChoices(o.term, [terms], x.id + ':kp2:' + i);
      addExtra(x.id, 'bank', o.ui, 'fill-blank', 'المصطلح اللي وصفه «' + cap(o.def, 110) + '» هو إيه؟', c.choices, c.answer, o.term + ' : ' + cap(o.def, 160),
        'أكمل: ___ : ' + cap(o.def, 110));
      addExtra(x.id, 'training', o.ui, 'definition', '«' + cap(o.def, 110) + '» — ده وصف إيه؟ (تدريب)', c.choices, c.answer, o.term + ' : ' + cap(o.def, 160));
    });
  });
  (function () { /* calculus rules: both directions */
    var ca = DATA.find(function (v) { return v.id === 'calculus'; }); if (!ca) return;
    var rules = [], seenL = new Set();
    ca.units.forEach(function (u, ui) {
      (u.formulas || []).forEach(function (f) {
        String(f).split(';').forEach(function (part) {
          var eq = part.indexOf('='); if (eq < 1) return;
          var L = part.slice(0, eq).trim(), R = part.slice(eq + 1).trim();
          if (L.length > 28 || R.length < 1 || R.length > 42 || /[؀-ۿ]/.test(L) || /[؀-ۿ]/.test(R) || seenL.has(norm(L))) return;
          seenL.add(norm(L)); rules.push({ L: L, R: R, ui: ui });
        });
      });
    });
    var rhsCount = {}; rules.forEach(function (r) { rhsCount[norm(r.R)] = (rhsCount[norm(r.R)] || 0) + 1; });
    rules.forEach(function (r, i) {
      var c = makeChoices(r.R, [rules.filter(function (o) { return o !== r; }).map(function (o) { return o.R; })], 'calculus:rule2:' + i);
      addExtra('calculus', 'training', r.ui, 'fill-blank', 'أكمل القاعدة (تدريب): ' + r.L + ' = ___', c.choices, c.answer, 'القاعدة: ' + r.L + ' = ' + r.R);
      if (rhsCount[norm(r.R)] === 1) {
        c = makeChoices(r.L, [rules.filter(function (o) { return o !== r; }).map(function (o) { return o.L; })], 'calculus:rule2r:' + i);
        addExtra('calculus', 'bank', r.ui, 'reverse', 'الناتج «' + r.R + '» ده قاعدة إيه؟ (الطرف الشمال)', c.choices, c.answer, 'القاعدة: ' + r.L + ' = ' + r.R);
      }
    });
  })();
  DATA.forEach(function (x) { /* summary-sentence membership */
    var sents = [];
    x.units.forEach(function (u, ui) {
      var raw = u.summary_ar || u.summary || '';
      var text = (Array.isArray(raw) ? raw.join(' ') : String(raw)).replace(/\*\*/g, '').replace(/\s+/g, ' ');
      var parts = text.split(/(?<=[.!؟])\s+/).map(function (s) { return s.trim(); })
        .filter(function (s) { return s.length >= 35 && s.length <= 170; });
      var seenLocal = new Set(), uniq = [];
      parts.forEach(function (s) { if (!seenLocal.has(norm(s))) { seenLocal.add(norm(s)); uniq.push(s); } });
      var step = Math.max(1, Math.floor(uniq.length / 6));
      for (var i = 0, picked = 0; i < uniq.length && picked < 6; i += step, picked++) sents.push({ s: uniq[i], ui: ui });
    });
    var sentCount = {}; sents.forEach(function (o) { sentCount[norm(o.s)] = (sentCount[norm(o.s)] || 0) + 1; });
    sents.forEach(function (o, i) {
      if (sentCount[norm(o.s)] > 1) return;
      var ut = cap(title(x.units[o.ui]), 60);
      var sq = statementQuestion(o.s, sents.filter(function (p) { return p !== o; }).sort(function (a, b) { return (a.ui === o.ui ? 0 : 1) - (b.ui === o.ui ? 0 : 1); }).map(function (p) { return p.s; }), x.id + ':sum:' + i);
      addExtra(x.id, i % 2 ? 'training' : 'bank', o.ui, 'exam-mcq', sq.q, sq.choices, sq.answer, cap(o.s, 170), 'stmt159|' + x.id + '|sum|' + i);
    });
  });
  DATA.forEach(function (x) { /* worked examples + code examples membership */
    var worked = [];
    x.units.forEach(function (u, ui) {
      (u.worked_examples || []).forEach(function (w) {
        var label = String((w && (w.problem || w.q || w.title)) || '').trim();
        if (label.length >= 12) worked.push({ label: label, ui: ui, sol: String((w && w.solution) || '') });
      });
    });
    worked.forEach(function (o, i) {
      var ut = cap(title(x.units[o.ui]), 60);
      var c = makeChoices(o.label, [worked.filter(function (p) { return p.ui !== o.ui; }).map(function (p) { return p.label; })], x.id + ':worked:' + i);
      if (o.sol) addExtra(x.id, 'training', o.ui, 'application', 'أنهي مثال محلول حله: «' + cap(o.sol, 110) + '»؟', c.choices, c.answer, 'الحل: ' + cap(o.sol, 140));
      else { var wsq = statementQuestion(o.label, worked.filter(function (p) { return p !== o; }).map(function (p) { return p.label; }), x.id + ':worked:' + i);
        addExtra(x.id, 'training', o.ui, 'application', wsq.q, wsq.choices, wsq.answer, cap(o.label, 140), 'stmt159|' + x.id + '|worked|' + i); }
    });
    var codes = [], codeCount = {};
    x.units.forEach(function (u, ui) {
      (u.code_examples || []).forEach(function (cd) {
        var s = String(cd).trim(); if (s.length < 10) return;
        codeCount[norm(s)] = (codeCount[norm(s)] || 0) + 1; codes.push({ s: s, ui: ui });
      });
    });
    var constructs = ['حلقة تكرار (Loop)', 'شرط واختيار (if / switch)', 'دالة (Method)', 'نصوص (Strings)', 'مصفوفة (Array)', 'إدخال وإخراج (Input / Output)', 'متغيرات وإسناد (Variables)'];
    codes.forEach(function (o, i) {
      if (codeCount[norm(o.s)] > 1) return;
      var code = o.s, ans = /\b(for|while|foreach|do)\b/.test(code) ? constructs[0]
        : /\b(if|else|switch|case)\b/.test(code) ? constructs[1]
        : /\b(string|Substring|ToUpper|ToLower|Trim|Length|IndexOf|Replace|Split)\b/.test(code) ? constructs[3]
        : /\[\s*\]|\[\d+\]|new\s+\w+\s*\[/.test(code) ? constructs[4]
        : /\b(Console\.(Write|Read)|cout|cin)\b/.test(code) ? constructs[5]
        : /\b(void|int|double|string|bool)\s+\w+\s*\([^)]*\)\s*\{/.test(code) ? constructs[2]
        : constructs[6];
      var c = makeChoices(ans, [constructs.filter(function (v) { return v !== ans; })], x.id + ':codeex:' + i);
      addExtra(x.id, 'training', o.ui, 'application', 'الكود ده بيستخدم أنهي تركيب أساسًا؟ ' + cap(o.s.replace(/\\/g, ' '), 110), c.choices, c.answer,
        'التركيب الأساسي هنا: ' + ans + '.');
    });
  });
  (function () { /* more programming families */
    var S = 'programming', grid = [];
    [8, 9, 10, 11, 12, 13].forEach(function (a) { [3, 4, 5, 6].forEach(function (b) { grid.push([a, b]); }); });
    pairs(grid, 24).forEach(function (p, i) {
      var a = p[0], b = p[1], ans = a * b - a, c = numChoices(ans, [(a - a) * b, a * b + a, ans + b], S + 'prec2_' + i);
      codeQ(S, 3, 'Operators', 'int x = ' + a + '; Console.WriteLine(x * ' + b + ' - x);',
        'int x = ' + a + ';\nConsole.WriteLine(x * ' + b + ' - x);', c.choices, c.answer, 'الضرب قبل الطرح: ' + (a * b) + '−' + a + ' = ' + ans + '.');
    });
    [[17, 5], [23, 4], [29, 6], [31, 7], [19, 3], [26, 8], [35, 9], [22, 7], [40, 6], [27, 5], [33, 8], [38, 7]].forEach(function (p, i) {
      var ans = Math.floor(p[0] / p[1]), c = numChoices(ans, [ans + 1, p[0] % p[1], ans - 1], S + 'intdiv' + i);
      codeQ(S, 3, 'Operators', 'Console.WriteLine(' + p[0] + ' / ' + p[1] + ');', 'Console.WriteLine(' + p[0] + ' / ' + p[1] + ');',
        c.choices, c.answer, 'قسمة أعداد صحيحة بتتجاهل الكسر: ' + p[0] + '/' + p[1] + ' = ' + ans + ' والباقي ' + (p[0] % p[1]) + '.');
    });
    [5, 6, 7, 8, 9, 10].forEach(function (n, i) {
      var sum = n * (n + 1) / 2, c = numChoices(sum, [sum - n, sum + 1, n * n], S + 'countdown' + i);
      codeQ(S, 6, 'Loops', 'int s = 0; for (int i = ' + n + '; i >= 1; i--) s += i; Console.WriteLine(s);',
        'int s = 0;\nfor (int i = ' + n + '; i >= 1; i--) s += i;\nConsole.WriteLine(s);', c.choices, c.answer,
        'الحلقة بتنزل من ' + n + ' لـ1 وبتجمعهم = ' + sum + '.');
      var ev = 0; for (var v = 2; v <= n * 2; v += 2) ev += v;
      var c2 = numChoices(ev, [ev - 2, ev + 2, sum], S + 'evens' + i);
      codeQ(S, 6, 'Loops', 'int s = 0; for (int i = 2; i <= ' + (n * 2) + '; i += 2) s += i; Console.WriteLine(s);',
        'int s = 0;\nfor (int i = 2; i <= ' + (n * 2) + '; i += 2) s += i;\nConsole.WriteLine(s);', c2.choices, c2.answer,
        'مجموع الأعداد الزوجية لحد ' + (n * 2) + ' = ' + ev + '.');
    });
    pairs(grid, 12).forEach(function (p, i) {
      var arr = [p[0], p[1], p[0] + 5, p[1] + 9], ans = arr[3];
      var c = numChoices(ans, [arr[0], arr[2], ans + 1], S + 'arrlast' + i);
      codeQ(S, 7, 'Arrays and Loops', 'int[] a = {' + arr.join(', ') + '}; Console.WriteLine(a[a.Length - 1]);',
        'int[] a = {' + arr.join(', ') + '};\nConsole.WriteLine(a[a.Length - 1]);', c.choices, c.answer,
        'آخر فهرس هو Length−1 = 3، وقيمته ' + ans + '.');
    });
    [['Hi', 'Onyx'], ['Good', 'Luck'], ['C', 'Sharp'], ['Data', 'Base'], ['Web', 'Site'], ['Exam', 'Time']].forEach(function (p, i) {
      var ans = (p[0] + p[1]).length, c = numChoices(ans, [ans + 1, ans - 1, p[0].length], S + 'concat' + i);
      codeQ(S, 9, 'Strings', 'string s = "' + p[0] + '" + "' + p[1] + '"; Console.WriteLine(s.Length);',
        'string s = "' + p[0] + '" + "' + p[1] + '";\nConsole.WriteLine(s.Length);', c.choices, c.answer,
        'الدمج بيكوّن «' + p[0] + p[1] + '» وطوله ' + ans + ' حروف.');
    });
    [3, 4, 5, 6, 7, 8].forEach(function (a, i) {
      var ans = a * a * a, c = numChoices(ans, [a * a, ans + a, a * 3], S + 'cube' + i);
      codeQ(S, 8, 'Methods', 'static int Cube(int n) { return n * n * n; } Console.WriteLine(Cube(' + a + '));',
        'static int Cube(int n) { return n * n * n; }\nConsole.WriteLine(Cube(' + a + '));', c.choices, c.answer,
        'Cube بترجع n³ = ' + ans + '.');
    });
  })();
  (function () { /* more cs */
    var S = 'cs';
    [37, 45, 58, 64, 85, 100, 127, 128, 200, 255].forEach(function (n, i) {
      var bin = n.toString(2), c = numChoices(n, [n + 2, n - 2, n + 16], S + 'bin2_' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 1, 'compute', 'العدد الثنائي ' + bin + ' قيمته بالعشري كام؟', c.choices, c.answer,
        'بنجمع قيم البتات اللي فيها 1: ' + bin + ' = ' + n + '.');
      var c2 = strChoices(bin, [(n + 1).toString(2), (n - 1).toString(2), (n + 8).toString(2)], S + 'dec2_' + i);
      addExtra(S, i % 2 ? 'bank' : 'training', 1, 'compute', 'العدد العشري ' + n + ' بالثنائي يبقى إيه؟', c2.choices, c2.answer,
        'بالقسمة المتكررة على 2: ' + n + ' = ' + bin + '₂.');
    });
    [16, 32, 64, 128, 200, 254].forEach(function (n, i) {
      var hex = n.toString(16).toUpperCase(), c = numChoices(n, [n + 6, n - 6, n + 16], S + 'hex2_' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 1, 'compute', 'العدد السادس عشر ' + hex + ' قيمته بالعشري كام؟', c.choices, c.answer,
        hex + '₁₆ = ' + n + ' بالعشري.');
    });
    [['NOT', function (a) { return a ^ 1; }]].forEach(function (g) {
      [0, 1].forEach(function (a, i) {
        var ans = g[1](a), c = strChoices(String(ans), [String(ans ^ 1), '2', 'Error'], S + 'not' + i);
        addExtra(S, i ? 'training' : 'bank', 8, 'compute', 'بوابة NOT مدخلها A=' + a + '، المخرج كام؟', c.choices, c.answer,
          'الـ NOT بتعكس المدخل: ' + a + ' تبقى ' + ans + '.');
      });
    });
    [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(function (p, i) {
      var ans = (p[0] | p[1]) ^ 1, c = strChoices(String(ans), [String(ans ^ 1), '2', 'Error'], S + 'nor' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 8, 'compute', 'بوابة NOR مدخلاتها A=' + p[0] + ' و B=' + p[1] + '، المخرج كام؟',
        c.choices, c.answer, 'NOR هي OR وبعدها NOT: المخرج 1 بس لما المدخلين صفر، وهنا المخرج ' + ans + '.');
    });
    [1, 2, 4, 8].forEach(function (mb, i) {
      var c = numChoices(mb * 1024, [mb * 1000, mb * 512, mb * 2048], S + 'mb' + i, ' KB');
      addExtra(S, i % 2 ? 'training' : 'bank', 0, 'compute', mb + ' MB تساوي كام KB؟', c.choices, c.answer,
        'كل 1 MB = 1024 KB، فـ ' + mb + '×1024 = ' + (mb * 1024) + '.');
    });
    [6, 7, 8, 9, 10, 11].forEach(function (a, i) {
      var ans = a % 3, c = numChoices(ans, [Math.floor(a / 3), ans + 1, 3 - ans], S + 'cppmod' + i);
      codeQ(S, 7, 'C++ Basics', 'int x = ' + a + '; cout << x % 3;', 'int x = ' + a + ';\ncout << x % 3;',
        c.choices, c.answer, 'باقي قسمة ' + a + ' على 3 هو ' + ans + '.');
    });
  })();
  (function () { /* more math / calculus / physics */
    function fact(n) { var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }
    [[13, 2], [13, 3], [14, 2], [15, 3], [8, 4], [9, 4], [10, 4], [12, 3]].forEach(function (p, i) {
      var n = p[0], r = p[1], perm = fact(n) / fact(n - r), comb = perm / fact(r);
      var c = numChoices(perm, [comb, perm + n, Math.pow(n, r)], 'math:perm2_' + i);
      addExtra('math', i % 2 ? 'training' : 'bank', 0, 'compute', 'قيمة ' + n + 'P' + r + ' تساوي كام؟ (الترتيب مهم)', c.choices, c.answer,
        n + 'P' + r + ' = ' + perm + '.');
      var c2 = numChoices(comb, [perm, comb + r, comb * 2], 'math:comb2_' + i);
      addExtra('math', i % 2 ? 'bank' : 'training', 0, 'compute', 'قيمة ' + n + 'C' + r + ' تساوي كام؟ (الترتيب مش مهم)', c2.choices, c2.answer,
        n + 'C' + r + ' = ' + n + 'P' + r + '/' + r + '! = ' + comb + '.');
    });
    [[2, 1, 3, 4], [3, 2, 1, 1], [4, 3, 2, 1], [5, 1, 1, 2], [1, 2, 3, 4], [6, 1, 2, 3], [3, 4, 1, 2], [2, 2, 2, 3]].forEach(function (m, i) {
      var ans = m[0] * m[3] - m[1] * m[2], c = numChoices(ans, [m[0] * m[3] + m[1] * m[2], ans + 2, m[0] * m[2] - m[1] * m[3]], 'math:det2_' + i);
      addExtra('math', i % 2 ? 'training' : 'bank', 1, 'compute',
        'محدد المصفوفة [[ ' + m[0] + ' , ' + m[1] + ' ] , [ ' + m[2] + ' , ' + m[3] + ' ]] يساوي كام؟', c.choices, c.answer,
        'الرئيسي ناقص غير الرئيسي: ' + m[0] + '×' + m[3] + ' − ' + m[1] + '×' + m[2] + ' = ' + ans + '.');
    });
    [2, 3, 4].forEach(function (a, i) {
      [2, 3].forEach(function (n, k) {
        var ans = n + '(' + a + 'x+1)^' + (n - 1) + ' × ' + a;
        var c = strChoices(ans, [n + '(' + a + 'x+1)^' + (n - 1), '(' + a + 'x+1)^' + (n - 1), a + '(' + a + 'x+1)^' + n], 'calculus:chain' + i + k);
        addExtra('calculus', (i + k) % 2 ? 'training' : 'bank', 0, 'compute', 'مشتقة y = (' + a + 'x+1)^' + n + ' هي إيه؟', c.choices, c.answer,
          'قاعدة السلسلة: بننزل الأس ونضرب في مشتقة اللي جوه (' + a + ').');
      });
      var ans2 = a + 'x^3/3 + C', c2 = strChoices(ans2, ['x^3/3 + C', (a * 3) + 'x^3 + C', a + 'x^2/2 + C'], 'calculus:int2_' + i);
      addExtra('calculus', i % 2 ? 'training' : 'bank', 4, 'compute', 'تكامل ∫ ' + a + 'x² dx يساوي إيه؟', c2.choices, c2.answer,
        'الثابت بيطلع بره وتكامل x² هو x³/3: ' + ans2 + '.');
      var c3 = strChoices('-cos ' + a + 'x/' + a + ' + C', ['cos ' + a + 'x + C', 'sin ' + a + 'x/' + a + ' + C', '-sin ' + a + 'x + C'], 'calculus:intsin' + i);
      addExtra('calculus', i % 2 ? 'bank' : 'training', 4, 'compute', 'تكامل ∫ sin ' + a + 'x dx يساوي إيه؟', c3.choices, c3.answer,
        'تكامل sin هو −cos، وبنقسم على مشتقة اللي جوه (' + a + ').');
    });
    [2, 3, 4, 5].forEach(function (a, i) {
      var ans = 2 * a, c = numChoices(ans, [a * a, ans + 2, a], 'calculus:lim2_' + i);
      addExtra('calculus', i % 2 ? 'training' : 'bank', 0, 'compute',
        'نهاية (x² − ' + (a * a) + ')/(x − ' + a + ') لما x تقرب من ' + a + ' تساوي كام؟', c.choices, c.answer,
        'بنحلّل: (x−' + a + ')(x+' + a + ')/(x−' + a + ') = x+' + a + '، وبالتعويض = ' + ans + '.');
    });
    [[10, 15], [12, 6], [20, 30], [8, 24], [6, 3], [30, 15], [9, 18], [4, 12]].forEach(function (p, i) {
      var ans = p[0] * p[1] / (p[0] + p[1]), c = numChoices(ans, [p[0] + p[1], ans + 2, Math.abs(p[0] - p[1])], 'physics:par2_' + i, ' Ω');
      addExtra('physics', i % 2 ? 'training' : 'bank', 2, 'numeric-application',
        'مقاومتان ' + p[0] + 'Ω و' + p[1] + 'Ω على التوازي، المقاومة الكلية كام؟', c.choices, c.answer,
        'على التوازي R = (R1×R2)/(R1+R2) = ' + (p[0] * p[1]) + '/' + (p[0] + p[1]) + ' = ' + fmt(ans) + 'Ω.');
    });
    [[2, 10], [3, 10], [1, 4], [3, 4], [5, 10], [2, 5]].forEach(function (p, i) {
      var ans = p[0] / p[1] * 100, c = numChoices(ans, [100 - ans, ans + 10, p[0] * 10], 'physics:duty' + i, '%');
      addExtra('physics', i % 2 ? 'training' : 'bank', 0, 'numeric-application',
        'نبضة عرضها ' + p[0] + 'ms ودورتها الكلية ' + p[1] + 'ms، الـ Duty Cycle كام؟', c.choices, c.answer,
        'Duty cycle = pulse width/period = ' + p[0] + '/' + p[1] + ' = ' + fmt(ans) + '%.');
    });
    [[60, 2], [100, 4], [45, 3], [80, 5], [36, 3], [90, 6]].forEach(function (p, i) {
      var ans = p[0] / p[1], c = numChoices(ans, [p[0] * p[1], ans + 2, p[1]], 'physics:batt' + i, ' h');
      addExtra('physics', i % 2 ? 'training' : 'bank', 0, 'numeric-application',
        'بطارية سعتها ' + p[0] + 'Ah وبتغذي حمل بيسحب ' + p[1] + 'A، هتشتغل كام ساعة؟', c.choices, c.answer,
        'الزمن = Ah rating / التيار = ' + p[0] + '/' + p[1] + ' = ' + fmt(ans) + ' ساعة.');
    });
    [[5, 2], [10, 1], [3, 2], [4, 3], [2, 5], [6, 1]].forEach(function (p, i) {
      var ans = p[0] - (-p[1]), c = numChoices(ans, [p[0] - p[1], p[0] + p[1] + 2, p[0]], 'physics:vpp' + i, ' V');
      addExtra('physics', i % 2 ? 'training' : 'bank', 0, 'numeric-application',
        'موجة أعلى قيمة ليها ' + p[0] + 'V وأقل قيمة −' + p[1] + 'V، قيمة Peak-to-Peak كام؟', c.choices, c.answer,
        'Vp-p = Vmax − Vmin = ' + p[0] + ' − (−' + p[1] + ') = ' + ans + 'V.');
    });
  })();
  (function () { /* more english + IS + diagrams */
    var S = 'english';
    [['study', 'studied'], ['stop', 'stopped'], ['play', 'played'], ['watch', 'watched'], ['carry', 'carried'],
     ['try', 'tried'], ['plan', 'planned'], ['live', 'lived']].forEach(function (p, i) {
      var wrong = [p[0] + 'ed', p[0] + 'd', p[0] + 'ing'].filter(function (o, k, a) { return a.indexOf(o) === k && o !== p[1]; });
      var c = strChoices(p[1], wrong, S + 'pastreg' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 17, 'fill-blank', 'What is the past simple of "' + p[0] + '"?', c.choices, c.answer,
        'فعل منتظم: ' + p[0] + ' → ' + p[1] + ' مع مراعاة قواعد الإملاء.');
    });
    [['big', 'large', ['small', 'tiny', 'narrow']], ['fast', 'quick', ['slow', 'late', 'weak']],
     ['happy', 'glad', ['sad', 'angry', 'tired']], ['start', 'begin', ['finish', 'stop', 'close']],
     ['buy', 'purchase', ['sell', 'give', 'take']], ['difficult', 'hard', ['easy', 'simple', 'light']],
     ['smart', 'clever', ['slow', 'weak', 'quiet']], ['rich', 'wealthy', ['poor', 'young', 'busy']]].forEach(function (p, i) {
      var c = strChoices(p[1], p[2], S + 'syn' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 7, 'definition', 'Which word is closest in meaning to "' + p[0] + '"?', c.choices, c.answer,
        '«' + p[0] + '» قريبة في المعنى من «' + p[1] + '».');
    });
    [['hot', 'cold', ['warm', 'dry', 'bright']], ['easy', 'difficult', ['simple', 'clear', 'light']],
     ['open', 'close', ['start', 'push', 'enter']], ['always', 'never', ['often', 'usually', 'sometimes']],
     ['early', 'late', ['soon', 'fast', 'ready']], ['strong', 'weak', ['hard', 'heavy', 'loud']]].forEach(function (p, i) {
      var c = strChoices(p[1], p[2], S + 'ant' + i);
      addExtra(S, i % 2 ? 'training' : 'bank', 7, 'definition', 'Which word is the opposite of "' + p[0] + '"?', c.choices, c.answer,
        'عكس «' + p[0] + '» هو «' + p[1] + '».');
    });
    var cases = [
      ['التنبؤ بنتيجة قرار إقراض قبل الموافقة عليه', 'DSS', 0], ['قرار دخول سوق جديد على مستوى الشركة كلها', 'ESS', 0],
      ['حجز تذكرة وتسجيل الدفع فورًا', 'TPS', 0], ['تقرير أسبوعي للإدارة عن مستوى المخزون', 'MIS', 0],
      ['برنامج نقاط لتشجيع العملاء يرجعوا يشتروا تاني', 'CRM', 4], ['تتبع شحنة من المورد لحد العميل', 'SCM', 4],
      ['خريطة مناطق معرضة للسيول للتخطيط العمراني', 'GIS', 8], ['تنبيهات الكتب المتأخرة في المكتبة', 'LIS', 8],
      ['قاعدة بيانات واحدة لكل أقسام الشركة', 'ERP', 4], ['تقرير يومي مجمع للمبيعات لكل مدير فرع', 'MIS', 0]];
    var pool = ['TPS', 'MIS', 'DSS', 'ESS', 'ERP', 'CRM', 'SCM', 'GIS', 'LIS'];
    cases.forEach(function (p, i) {
      var c = strChoices(p[1], shuf(pool.filter(function (o) { return o !== p[1]; }), 'is:case2_' + i).slice(0, 3), 'is:case2o_' + i);
      addExtra('is', i % 2 ? 'training' : 'bank', p[2], 'scenario', 'سيناريو: ' + p[0] + '. ده مثال على أنهي نظام؟', c.choices, c.answer,
        'الموقف ده من شغل ' + p[1] + ' حسب وظيفته في المؤسسة.');
    });
    [99, 90, 74, 60, 50, 49, 86, 72, 65, 55, 93, 81].forEach(function (x, i) {
      var ans = x >= 90 ? 'A' : x >= 75 ? 'B' : x >= 60 ? 'C' : x >= 50 ? 'D' : 'F';
      var c = strChoices(ans, ['A', 'B', 'C', 'D', 'F'].filter(function (o) { return o !== ans; }).slice(i % 2, i % 2 + 3), 'flowgrade2_' + i);
      var subj = i % 2 ? 'programming' : 'cs', ui = subj === 'programming' ? 5 : 6;
      flowQ(subj, i % 4 < 2 ? 'training' : 'bank', ui, 'تتبّع خريطة القرار (تدريب إضافي): لو x = ' + x + '، إيه اللي هيتطبع؟',
        '🗺️ Start ➜ Read x ➜ [x>=90?]—Yes➜Print A / No➜[x>=75?]—Yes➜Print B / No➜[x>=60?]—Yes➜Print C / No➜[x>=50?]—Yes➜Print D / No➜Print F ➜ End',
        { kind: 'chain', var: 'x', steps: [['x >= 90 ?', 'A'], ['x >= 75 ?', 'B'], ['x >= 60 ?', 'C'], ['x >= 50 ?', 'D']], last: 'F' },
        c.choices, c.answer, 'أول شرط صح من فوق هو اللي بيتنفذ: x=' + x + ' فالناتج ' + ans + '.');
    });
    [[60, 50], [35, 50], [50, 50], [88, 50], [12, 18], [18, 18]].forEach(function (p, i) {
      var yes = p[0] >= p[1], ans = yes ? 'Pass' : 'Fail';
      var c = strChoices(ans, [yes ? 'Fail' : 'Pass', 'Error', 'Nothing'], 'flowpass' + i);
      var subj = i % 2 ? 'cs' : 'programming', ui = subj === 'programming' ? 4 : 6;
      flowQ(subj, i % 4 < 2 ? 'training' : 'bank', ui, 'تتبّع خريطة القرار: لو score = ' + p[0] + '، إيه اللي هيتطبع؟',
        '🗺️ Start ➜ Read score ➜ [score>=' + p[1] + '?]—Yes➜ Print "Pass" / No➜ Print "Fail" ➜ End',
        { kind: 'ifelse', var: 'score', cond: 'score >= ' + p[1] + ' ?', yes: 'Print "Pass"', no: 'Print "Fail"' },
        c.choices, c.answer, 'الشرط score >= ' + p[1] + ' ' + (yes ? 'صح فبنمشي Yes' : 'غلط فبنمشي No') + ' وبيتطبع ' + ans + '.');
    });
  })();

  window.ONYX_GEN_STATS = stats;
  if (typeof console !== 'undefined' && console.info) console.info('[ONYX gen-questions]', JSON.stringify(stats));
  /* If loaded after the main script, home counts were already rendered. */
  if (typeof render === 'function') { try { render(); } catch (e) { /* keep page as-is */ } }
})();
