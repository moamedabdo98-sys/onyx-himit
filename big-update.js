/* ONYX Big Update v27 — 16 features, local-first + progress sync via existing store() */
(function(){
const $=s=>document.querySelector(s);
function B(){let s=store();s.big=s.big||{};let b=s.big;b.notes=b.notes||{};b.days=b.days||[];b.rooms=b.rooms||[];b.challenges=b.challenges||[];b.plan=b.plan||null;b.font=b.font||100;return[s,b]}
function saveB(s){save(s)}
function today(){return new Date().toISOString().slice(0,10)}
function checkin(){let[s,b]=B();if(!b.days.includes(today())){b.days.push(today());saveB(s)}}
function streak(b){let set=new Set(b.days),n=0,d=new Date();if(!set.has(today()))d.setDate(d.getDate()-1);while(set.has(d.toISOString().slice(0,10))){n++;d.setDate(d.getDate()-1)}return n}
function points(s){let right=Object.values(s.ans||{}).filter(Boolean).length,done=Object.values(s.done||{}).filter(Boolean).length;return right*10+done*20+examPtsOf(s)+((s.big&&s.big.bonus)||0)} /* edit 132: exam pts per correct by difficulty */
function seeded(seed){let h=2166136261;for(let c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return(h>>>0)/4294967296}}
function pool(){let out=[];DATA.forEach(x=>allQ(x).forEach((o,i)=>{let q=o.q;let opts=q.choices||q.options;if(q&&opts&&opts.length&&typeof q.answer==='string'&&opts.includes(q.answer))out.push({subject:x.ar,q:q.question||q.q,options:opts,answer:q.answer,explain:q.explain_ar||q.explain||''})}));return out}
function sample(seed,n){let r=seeded(seed),a=pool().slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}
function card(t,body){return `<section class="glass anim-rise" style="padding:20px;margin-top:16px;border-radius:20px"><h2 style="margin:0 0 12px">${t}</h2>${body}</section>`}
function head(t){return `<section style="padding-top:20px"><button class="pressable" style="font-weight:800;color:var(--accent)" onclick="goBack()">→ رجوع</button><h1 style="font-size:30px;font-weight:900;margin:10px 0">${t}</h1>`}
const feats=[['leaderboard','🏆','لوحة الصدارة'],['daily','🎯','تحدي اليوم'],['flash','🃏','فلاش كاردز'],['plan','🗓️','خطة مذاكرة'],['pomo','🍅','بومودورو'],['search','🔍','بحث فوري'],['voice','🎙️','أسئلة صوتية'],['profile','👤','ملفي وإنجازاتي'],['room','👥','غرفة مذاكرة'],['friend','⚔️','تحدي صديق'],['notes','📝','ملاحظاتي'],['offline','📴','وضع أوفلاين'],['access','🔠','خط واختصارات'],['points','🔥','نقاط وسلسلة'],['settings','⚙️','الإعدادات']];
window.showBigHub=function(){if(!user)return;checkin();navEnter('big');paintChrome();let[s,b]=B();
app.innerHTML=head('🚀 مركز ONYX — التحديث الكبير')+`<p class="dim">نقاطك <b>${points(s)}</b> ⭐ • سلسلة مذاكرة <b>${streak(b)}</b> يوم 🔥</p><div class="grid">${feats.map(f=>`<button class="glass subj shine pressable" onclick="bigView('${f[0]}')"><span style="font-size:34px">${f[1]}</span><b style="display:block;margin-top:8px">${f[2]}</b></button>`).join('')}</div></section>`;};
let quiz=null,flashI=0,flashFlip=false,pomoT=null,pomoLeft=25*60;
function quizHtml(title,qs,doneFn){quiz={qs,i:0,score:0,doneFn};return head(title)+`<div id="bigQuiz"></div></section>`}
window.bigQuizRender=function(){let q=quiz.qs[quiz.i];quiz.answered=false;if(!q){let[s,b]=B();/* Edit 82: legacy quiz path pays NO bonus (daily/friend bonus lives in edits-29 myQuiz, once per key) */ quiz.bonusPaid=true;$('#bigQuiz').innerHTML=card('🎉 خلصت!',`<p style="font-size:22px">نتيجتك <b>${quiz.score}/${quiz.qs.length}</b> — تدريب من غير نقط</p>${quiz.doneFn?`<p>كود نتيجتك للمقارنة: <code dir="ltr">${quiz.doneFn(quiz.score)}</code></p>`:''}<button class="pill pressable" onclick="showBigHub()">رجوع للمركز</button>`);return}
$('#bigQuiz').innerHTML=card(`سؤال ${quiz.i+1} من ${quiz.qs.length} • ${esc(q.subject)}`,`<p dir="${qDir(q.q)}" style="font-size:19px;font-weight:800">${esc(q.q)}</p><button class="pill pressable" onclick="bigSpeak()">🔊 اسمع السؤال</button><div class="list" style="margin-top:12px">${q.options.map((o,i)=>`<button class="card pressable" dir="${qDir(o)}" style="text-align:start" onclick="bigAnswer(${i})">${esc(String(o))}</button>`).join('')}</div><div id="bigFb"></div>`)};
window.bigSpeak=function(){let q=quiz&&quiz.qs[quiz.i];if(q&&speechSynthesis){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(q.q+'. '+q.options.join('. '));u.lang=/[\u0600-\u06FF]/.test(q.q)?'ar-EG':'en-US';speechSynthesis.speak(u)}};
window.bigAnswer=function(i){if(quiz.answered)return;quiz.answered=true;let q=quiz.qs[quiz.i],ok=String(q.options[i])===String(q.answer)||i===q.answer;if(ok)quiz.score++;document.querySelectorAll('#bigQuiz .list button').forEach(b=>{b.disabled=true;b.style.opacity=.65});$('#bigFb').innerHTML=`<p style="font-weight:900;color:${ok?'var(--good)':'#e11d48'}">${ok?'✅ صح يا بطل!':'❌ الصح: '+esc(String(q.answer))}</p><p class="dim">${esc(q.explain||'')}</p><button class="pill pressable" onclick="quiz.i++;bigQuizRender()">التالي ←</button>`};
window.bigView=function(v){if(!user)return;checkin();navEnter('big-'+v);paintChrome();let[s,b]=B(),h='';
if(v==='leaderboard'){let rows=[];try{Object.keys(localStorage).filter(k=>k.startsWith('onyx_')&&!k.startsWith('onyx_backup_')&&!['onyx_user','onyx_users','onyx_token','onyx_admin_token','onyx_feedback','onyx_reset_codes','onyx_user_dates','onyx_pinned_msgs','onyx_dismissed_build'].includes(k)).forEach(k=>{let d=JSON.parse(localStorage.getItem(k)||'{}');if(d.ans||d.done)rows.push({name:k.slice(5),pts:points(d)})})}catch(e){}
if(!rows.find(r=>r.name===user))rows.push({name:user,pts:points(s)});rows.sort((a,b)=>b.pts-a.pts);
h=card('🏆 لوحة الصدارة',rows.map((r,i)=>`<p style="font-size:18px">${['🥇','🥈','🥉'][i]||(i+1)+'.'} <b>${esc(r.name)}</b> — ${r.pts} ⭐</p>`).join('')+'<p class="dim">الصدارة من تقدم الحسابات على الجهاز ده، ونقاطك بتتزامن مع حسابك.</p>')}
else if(v==='daily'){app.innerHTML=quizHtml('🎯 تحدي اليوم — 10 أسئلة',sample('daily-'+today(),10));bigQuizRender();return}
else if(v==='flash'){let cards=[];DATA.forEach(x=>x.units.forEach(u=>(u.triggers||[]).forEach(t=>cards.push({s:x.ar,f:t.see,b:t.recall_ar}))));window.__cards=cards;let c=cards[flashI%cards.length];
h=card('🃏 فلاش كاردز — لو شفت افتكر',`<button class="card pressable" style="width:100%;min-height:180px;font-size:22px" onclick="flashFlip=!flashFlip;bigView('flash')"><span class="dim">${esc(c.s)}</span><br><b dir="${qDir(flashFlip?c.b:c.f)}">${esc(flashFlip?c.b:c.f)}</b><br><span class="dim">دوس عشان تقلب الكارت</span></button><div style="display:flex;gap:8px;margin-top:12px"><button class="pill pressable" onclick="flashI++;flashFlip=false;bigView('flash')">التالي ←</button><button class="pill pressable" onclick="flashI=Math.floor(Math.random()*__cards.length);flashFlip=false;bigView('flash')">🎲 عشوائي</button></div><p class="dim">${flashI%cards.length+1} من ${cards.length}</p>`)}
else if(v==='plan'){h=card('🗓️ خطة مذاكرة حسب الامتحان',`<label>المادة</label><select id="planSub" style="width:100%;padding:12px;border-radius:12px">${DATA.map(x=>`<option value="${x.id}">${x.icon} ${x.ar}</option>`).join('')}</select><label>تاريخ الامتحان</label><input type="date" id="planDate" value="${b.plan?b.plan.date:''}"><button class="submit pressable" onclick="bigPlan()">اعمل الخطة 🚀</button><div id="planOut">${b.plan?esc(b.plan.text):''}</div>`)}
else if(v==='pomo'){h=card('🍅 بومودورو تركيز',`<div id="pomoClock" dir="ltr" style="font-size:56px;font-weight:900;text-align:center">${String(Math.floor(pomoLeft/60)).padStart(2,'0')}:${String(pomoLeft%60).padStart(2,'0')}</div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="pill pressable" onclick="bigPomo(25)">25 دقيقة</button><button class="pill pressable" onclick="bigPomo(50)">50 دقيقة</button><button class="pill pressable" onclick="bigPomo(5)">راحة 5</button><button class="pill pressable" onclick="clearInterval(pomoT)">⏸️ وقف</button></div>`)}
else if(v==='search'){h=card('🔍 بحث فوري',`<input autofocus placeholder="اكتب أي كلمة…" oninput="bigSearch(this.value)" style="width:100%"><div id="bigSr" class="list" style="margin-top:12px"></div>`)}
else if(v==='voice'){app.innerHTML=quizHtml('🎙️ أسئلة صوتية',sample('voice-'+Date.now(),10));bigQuizRender();setTimeout(bigSpeak,300);return}
else if(v==='cert'){if(typeof isPrimary==='function'&&isPrimary()){showCertMaker();return}h=card('🎓 شهادة إنجاز ONYX','<p class="dim" style="text-align:center;font-weight:800">🔒 الشهادات بتطلع من البرايمري أدمن بس</p>')}
else if(v==='profile'){let right=Object.values(s.ans||{}).filter(Boolean).length,ans=Object.keys(s.ans||{}).length,done=Object.values(s.done||{}).filter(Boolean).length;
h=card('👤 ملفي وإنجازاتي',`<p style="font-size:20px"><b>${esc(user)}</b>${isAdmin?adminBadge(user):''}</p><p>⭐ النقاط: <b>${points(s)}</b> • 🔥 السلسلة: <b>${streak(b)} يوم</b></p><p>✅ إجابات صح: ${right} من ${ans} • 🎓 محاضرات خلصتها: ${done} • 📝 امتحانات: ${(s.exams||[]).length}</p><p>${points(s)>=1000?'🏆 أسطورة ONYX':points(s)>=500?'🥇 نجم الدفعة':points(s)>=200?'🥈 ماشي صح':'🌱 البداية دايمًا صعبة، كمل!'}</p>`)}
else if(v==='room'){h=card('👥 غرفة مذاكرة',`<p class="dim">اعمل غرفة وشارك الكود مع صحابك، أو ادخل بكود غرفة. كل واحد باسمه الفريد وحسابه الخاص.</p><input id="roomName" placeholder="اسم الغرفة…"><button class="submit pressable" onclick="bigRoom()">اعمل / ادخل الغرفة</button><div>${b.rooms.map(r=>`<p>👥 <b>${esc(r.name)}</b> — كود: <code dir="ltr">${esc(r.code)}</code> • أعضاء: ${r.members.map(esc).join('، ')}</p>`).join('')||'<p class="dim">لسه مفيش غرف.</p>'}</div>`)}
else if(v==='friend'){h=card('⚔️ تحدي صديق',`<p class="dim">اعمل تحدي وابعث الكود لصاحبك: نفس الـ10 أسئلة بالظبط، وقارنوا أكواد النتيجة.</p><button class="submit pressable" onclick="bigFriend()">اعمل تحدي جديد</button><label>معاك كود تحدي؟</label><input id="friendCode" dir="ltr" placeholder="ONYX-XXXXXX"><button class="pill pressable" onclick="bigFriendJoin()">ادخل التحدي ⚔️</button><div id="friendOut"></div>`)}
else if(v==='notes'){h=card('📝 ملاحظاتي',DATA.map(x=>`<label>${x.icon} ${x.ar}</label><textarea rows="3" style="width:100%;border-radius:12px;padding:10px" placeholder="اكتب ملاحظتك…" oninput="bigNote('${x.id}',this.value)">${esc(b.notes[x.id]||'')}</textarea>`).join('')+'<p class="dim">بتتحفظ تلقائيًا مع تقدمك.</p><button class="submit pressable" onclick="exportSectionPdf(\'ملاحظاتي - ONYX\')">📄 صدّر ملاحظاتي PDF</button>')}
else if(v==='offline'){h=card('📴 وضع أوفلاين',`<p>${navigator.onLine?'🟢 انت أونلاين دلوقتي':'🔴 انت أوفلاين — الموقع شغال من النسخة المحفوظة'}</p><p class="dim">بعد أول فتح، المحاضرات والأسئلة بتتحفظ على جهازك وتشتغل من غير نت، والتقدم يتزامن لما النت يرجع. تقدر كمان تضيف الموقع لشاشتك الرئيسية من متصفحك.</p><button class="pill pressable" onclick="bigView('offline')">حدّث الحالة</button>`)}
else if(v==='access'){h=card('🔠 خط واختصارات',`<p>حجم الخط: <b>${b.font}%</b></p><div style="display:flex;gap:8px"><button class="pill pressable" onclick="bigFont(-10)">A−</button><button class="pill pressable" onclick="bigFont(10)">A+</button><button class="pill pressable" onclick="bigFont(0)">رجوع للأصلي</button></div><p class="dim">اختصارات: <code>/</code> بحث فوري • <code>Esc</code> رجوع • <code>+</code>/<code>-</code> حجم الخط • <code>h</code> الرئيسية</p>`)}
else if(v==='settings'){h=card('⚙️ الإعدادات',`<p>👤 الحساب: <b>${esc(user)}</b></p><div style="display:grid;gap:10px"><button class="pill pressable" onclick="toggleTheme()">🌙/☀️ تبديل المظهر</button><button class="pill pressable" onclick="bigView('access')">🔠 حجم الخط والاختصارات</button><button class="pill pressable" onclick="bigNotify()">🔔 تفعيل الإشعارات</button><button class="pill pressable" onclick="bigView('offline')">📴 وضع الأوفلاين</button><button class="pill pressable" onclick="bigView('notes')">📝 ملاحظاتي</button><button class="pill pressable" style="background:#e11d48;color:#fff;font-weight:900" onclick="if(confirm('تسجل خروج؟'))logout()">🚪 تسجيل الخروج</button></div><p class="dim" id="notifyOut">${'Notification' in window?'حالة الإشعارات: '+Notification.permission:'الإشعارات مش مدعومة في المتصفح ده'}</p>`)}
else if(v==='points'){h=card('🔥 نقاط وسلسلة أيام',`<p style="font-size:24px">⭐ ${points(s)} نقطة</p><p style="font-size:20px">🔥 سلسلة ${streak(b)} يوم — أيام مذاكرتك: ${b.days.length}</p><p class="dim">كل إجابة صح 10 نقاط، محاضرة تخلصها 20، وفي الامتحان كل إجابة صح على حسب صعوبتها: سهل 5، متوسط 10، صعب 20 — وتحدي اليوم بونص.</p>`)}
app.innerHTML=head(feats.find(f=>f[0]===v)[1]+' '+feats.find(f=>f[0]===v)[2])+h+'</section>';};
/* Edit 138: cert content compressed so word line stays on ivory and footer (date right / Prepared by left) is never clipped (screenshot: dark word text on navy arch, footer cut off).
   Edit 137: manual certificate date bottom-right, opposite Prepared by.
   Edit 136: ONE certificate per student per rank -- 1st, 2nd and 3rd are
   three separate certificates for EVERY type (Abouda corrected edit 135's
   single podium certificate). The site ONYX logo itself replaces the
   star/icon circles. NAME + RANK ONLY -- no points/streak/answers/lectures/
   exams (photo if present; date is manual, edit 137). Wording/colours change with type and rank. */
window.CERT_TYPES={
 daily:{icon:'🌅',label:'الصدارة اليومية',title:'شهادة الصدارة اليومية',accent:'#b45309',accent2:'#d97706',bg:'#fffbeb',word:'قد حقق {rank} في اللوحة اليومية على موقع ONYX، تقديرًا لاجتهاده وتميّزه اليوم'},
 weekly:{icon:'📅',label:'الصدارة الأسبوعية',title:'شهادة الصدارة الأسبوعية',accent:'#1d4ed8',accent2:'#2563eb',bg:'#eff6ff',word:'قد حقق {rank} في اللوحة الأسبوعية على موقع ONYX، تقديرًا لاستمراره واجتهاده طوال الأسبوع'},
 monthly:{icon:'👑',label:'الصدارة الشهرية',title:'شهادة الصدارة الشهرية',accent:'#047857',accent2:'#059669',bg:'#ecfdf5',word:'قد حقق {rank} في اللوحة الشهرية على موقع ONYX، تقديرًا لتميّزه واستمراره طوال الشهر'},
 subject:{icon:'📚',label:'صدارة مادة',title:'شهادة صدارة مادة',accent:'#be185d',accent2:'#db2777',bg:'#fdf2f8',word:null},
 overall:{icon:'🏆',label:'الصدارة العامة',title:'شهادة الصدارة العامة',accent:'#92400e',accent2:'#b45309',bg:'#fffdf4',word:'قد حقق {rank} في الصدارة العامة على موقع ONYX، تقديرًا لاجتهاده وتميّزه بين زملائه'},
 general:{icon:'🎓',label:'شهادة إنجاز',title:'شهادة إنجاز',accent:'#4c1d95',accent2:'#6d28d9',bg:'#f5f3ff',word:'قد حقق {rank}، تقديرًا لاجتهاده وتميّزه في مذاكرة مواد الدفعة على موقع ONYX'}};
window.CERT_RANKS=[{n:1,label:'المركز الأول',icon:'🥇',c1:'#f59e0b',c2:'#92400e'},{n:2,label:'المركز الثاني',icon:'🥈',c1:'#cbd5e1',c2:'#64748b'},{n:3,label:'المركز الثالث',icon:'🥉',c1:'#d97706',c2:'#7c2d12'}];
window.certHtml=function(name,opt){opt=opt||{};let t=CERT_TYPES[opt.type]||CERT_TYPES.general;
 let student=String(Array.isArray(name)?(name[0]||''):name||'').trim();
 let rank=CERT_RANKS.find(r=>r.n===Number(opt.rank))||null;
 let subj=opt.type==='subject'?((DATA.find(x=>x.id===opt.subject)||{}).ar||opt.subject||'المادة'):'';
 let title=opt.type==='subject'?('شهادة صدارة مادة '+subj):t.title;
 let word=opt.type==='subject'
   ?('قد حقق '+(rank?rank.label:'الصدارة')+' في مادة «'+subj+'» على موقع ONYX، تقديرًا لاجتهاده وتميّزه فيها')
   :(rank?t.word.replace('{rank}',rank.label)
          :(opt.type==='general'?'تقديرًا لاجتهاده وتميّزه في مذاكرة مواد الدفعة على موقع ONYX'
                                :t.word.replace('{rank}','الصدارة')));
 let logoEl=document.getElementById('logo'),logoSrc=logoEl?logoEl.src:'';
 let photo=(opt.photo&&/^data:image\//.test(opt.photo))?opt.photo:'';
 let certDate=String(opt.date||'').trim();
 let rankBadge=rank?`<div class="cert-rankbadge"><span class="cert-medal" style="background:radial-gradient(circle at 35% 30%,${rank.c1},${rank.c2})">${rank.n}</span><span>${rank.icon} ${rank.label}</span></div>`:'';
return `<style>
#certBox{position:relative;overflow:hidden;box-sizing:border-box;aspect-ratio:297/210;max-width:980px;margin:auto;border-radius:14px;text-align:center;color:#172554;
 background:linear-gradient(180deg,#fffdf7 0%,${t.bg} 58%,#fffaf0 100%);
 border:2px solid #b45309;box-shadow:0 24px 60px rgba(23,37,84,.35),inset 0 0 0 5px #fffdf7,inset 0 0 0 7px ${t.accent}88;
 padding:clamp(10px,2.2%,20px) clamp(16px,5%,54px) clamp(10px,2%,18px);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:clamp(3px,.9%,8px);
 -webkit-print-color-adjust:exact;print-color-adjust:exact}
#certBox *{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}
#certBox>*{position:relative;z-index:1}
#certBox .cert-bg{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
#certBox .cert-brand{font-weight:900;letter-spacing:.38em;color:#fde68a;font-size:clamp(11px,1.9vw,16px)}
#certBox .cert-logo{height:clamp(52px,7.5vw,80px);width:auto;object-fit:contain;filter:drop-shadow(0 8px 16px rgba(23,37,84,.28))}
#certBox .cert-title{margin:0;font-size:clamp(24px,4.4vw,42px);font-weight:900;line-height:1.25;color:#172554}
#certBox .cert-rule{width:min(520px,72%);height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,#b45309 22%,${t.accent2} 50%,#b45309 78%,transparent)}
#certBox .cert-sub{margin:0;color:#44403c;font-weight:700;font-size:clamp(12px,2vw,18px);line-height:1.55;max-width:840px}
#certBox .cert-name{margin:0;font-size:clamp(26px,4.6vw,46px);font-weight:900;color:#172554;overflow-wrap:anywhere;
 border-bottom:3px solid;border-image:linear-gradient(90deg,transparent,#b45309,transparent) 1;padding:0 clamp(18px,6%,64px) 8px}
#certBox .cert-photo{width:clamp(56px,7.5vw,80px);height:clamp(56px,7.5vw,80px);border-radius:50%;object-fit:cover;border:4px solid #b45309;box-shadow:0 0 0 3px #fffdf7,0 12px 26px rgba(146,64,14,.35)}
#certBox .cert-rankbadge{display:flex;align-items:center;gap:12px;font-weight:900;color:#172554;font-size:clamp(17px,2.7vw,27px);
 background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(255,251,235,.85));border:2px solid #b45309;border-radius:999px;padding:6px 22px 6px 8px;box-shadow:0 10px 24px rgba(146,64,14,.22)}
#certBox .cert-medal{width:clamp(36px,5vw,48px);height:clamp(36px,5vw,48px);border-radius:50%;display:grid;place-items:center;
 color:#fffdf7;font-weight:900;font-size:clamp(18px,2.6vw,26px);border:3px solid #fffdf7;box-shadow:0 6px 16px rgba(23,37,84,.28)}
#certBox .cert-word{color:#172554;font-weight:800;background:rgba(255,253,247,.88);border:1px solid ${t.accent}55;border-radius:999px;padding:4px 20px}
#certBox .cert-foot{width:100%;direction:ltr;display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:auto;padding-top:4px;color:#fff7ed;font-weight:800;font-size:clamp(11px,1.8vw,15px);text-shadow:0 1px 4px rgba(0,0,0,.45)}
#certBox .cert-prepared{text-align:left;min-width:clamp(110px,18%,170px)}
#certBox .cert-date{text-align:right;min-width:clamp(110px,18%,170px)}
#certBox .cert-date b{font-size:clamp(13px,2.1vw,18px);color:#fde68a;white-space:nowrap}
#certBox .cert-foot-logo{height:clamp(38px,5.5vw,54px);width:auto;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,.35))}
@media print{
 @page{size:A4 landscape;margin:0}
 body:not(.print-cert) #certBox{display:none!important}
 body.print-cert{margin:0;background:#fff}
 body.print-cert>*:not(#certBox){display:none!important}
 body.print-cert #certBox{position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;max-width:none;aspect-ratio:auto;border-radius:0;box-shadow:none;margin:0}
}
</style><div id="certBox">
<svg class="cert-bg" viewBox="0 0 1000 707" preserveAspectRatio="none" aria-hidden="true">
<defs>
<pattern id="certLattice" width="72" height="72" patternUnits="userSpaceOnUse">
<g fill="none" stroke="${t.accent}" stroke-width="1.4" opacity=".16">
<path d="M36 4 L44 28 L68 36 L44 44 L36 68 L28 44 L4 36 L28 28 Z"/>
<circle cx="36" cy="36" r="7"/></g></pattern>
<linearGradient id="certArch" x1="0" x2="1"><stop offset="0" stop-color="#172554"/><stop offset=".5" stop-color="#1e3a8a"/><stop offset="1" stop-color="#172554"/></linearGradient>
</defs>
<rect width="1000" height="707" fill="url(#certLattice)"/>
<path d="M0 0 H1000 V58 Q500 118 0 58 Z" fill="url(#certArch)"/>
<path d="M0 64 Q500 124 1000 64" fill="none" stroke="#d97706" stroke-width="5"/>
<path d="M0 707 V648 Q500 588 1000 648 V707 Z" fill="url(#certArch)" opacity=".94"/>
<path d="M0 642 Q500 582 1000 642" fill="none" stroke="#d97706" stroke-width="5"/>
<g fill="none" stroke="#b45309" stroke-width="3" opacity=".9">
<path d="M18 132 V580 M982 132 V580"/>
<path d="M18 132 h44 M18 580 h44 M982 132 h-44 M982 580 h-44"/></g>
<g fill="#d97706"><circle cx="500" cy="88" r="5"/><circle cx="120" cy="50" r="4"/><circle cx="880" cy="50" r="4"/><circle cx="500" cy="620" r="5"/></g>
</svg>
<div class="cert-brand" dir="ltr">ONYX • HIMIT</div>
${logoSrc?`<img class="cert-logo" src="${logoSrc}" alt="ONYX">`:`<div style="font-size:44px">${t.icon}</div>`}
<h2 class="cert-title">${esc(title)}</h2>
<div class="cert-rule" aria-hidden="true"></div>
<p class="cert-sub">تشهد <b>ONYX</b> بأن الطالب/ة</p>
${photo?`<img class="cert-photo" src="${photo}" alt="">`:''}
<h2 class="cert-name">${esc(student)}</h2>
${rankBadge}
<p class="cert-sub cert-word">${esc(word)}</p>
<div class="cert-foot"><span class="cert-prepared" dir="ltr">Prepared by<br><b>Team: ONYX</b></span>
${logoSrc?`<img class="cert-foot-logo" src="${logoSrc}" alt="ONYX">`:''}
<span class="cert-date">التاريخ<br><b class="cert-date-value" dir="ltr">${esc(certDate||'__ / __ / ____')}</b></span></div>
</div>${isAdmin&&adminId(user)==='elsamahy'
 ?`<button class="submit pressable" onclick="printCert()">🖨️ اطبع الشهادة / احفظها PDF</button>
<p class="dim">الطباعة بتطلع الشهادة بس على صفحة A4 بالعرض — فعّل «رسومات الخلفية» في نافذة الطباعة عشان الألوان تظهر كاملة 🎨</p>`
 :`<p class="dim" style="text-align:center;font-weight:800">🔒 طباعة الشهادة متاحة للإدارة الرئيسية بس</p>`}`};
window.printCert=function(){
 /* Edit 43: only the PRIMARY ADMIN (Abouda) may print certificates. */
 if(!(isAdmin&&adminId(user)==='elsamahy'))return alert('طباعة الشهادة متاحة للبرايمري أدمن بس 🔒');
 let cert=document.getElementById('certBox');if(!cert)return;
 /* move cert to <body>: transformed ancestors would trap position:fixed
    and clip it in print; restore it exactly where it was afterwards */
 let parent=cert.parentNode,next=cert.nextSibling;
 document.body.appendChild(cert);document.body.classList.add('print-cert');
 let done=()=>{document.body.classList.remove('print-cert');
  if(parent){if(next&&next.parentNode===parent)parent.insertBefore(cert,next);else parent.appendChild(cert)}
  removeEventListener('afterprint',done)};
 addEventListener('afterprint',done);setTimeout(done,60000);window.print()};
window.bigPlan=function(){let x=DATA.find(v=>v.id===$('#planSub').value),d=$('#planDate').value;if(!d)return alert('اختار تاريخ الامتحان');let days=Math.max(1,Math.ceil((new Date(d)-new Date(today()))/864e5)),per=Math.ceil(x.units.length/days);
let text=`خطة ${x.ar}: ${days} يوم لحد الامتحان، ${per} محاضرة/يوم. `+x.units.map((u,i)=>`يوم ${Math.floor(i/per)+1}: ${title(u)}`).join(' • ');
let[s,b]=B();b.plan={subject:x.id,date:d,text};saveB(s);$('#planOut').innerHTML=`<p style="line-height:2">${esc(text)}</p>`};
window.bigPomo=function(min){clearInterval(pomoT);pomoLeft=min*60;let tick=()=>{let el=$('#pomoClock');if(el)el.textContent=String(Math.floor(pomoLeft/60)).padStart(2,'0')+':'+String(pomoLeft%60).padStart(2,'0');if(pomoLeft--<=0){clearInterval(pomoT);try{new AudioContext().createOscillator().start()}catch(e){}alert('خلص الوقت يا بطل 🎉')}};tick();pomoT=setInterval(tick,1000)};
window.bigSearch=function(q){q=q.trim().toLowerCase();let out=$('#bigSr');if(q.length<2)return out.innerHTML='';let r=[];
DATA.forEach(x=>x.units.forEach((u,i)=>{if(JSON.stringify(u).toLowerCase().includes(q))r.push({x,label:title(u),fn:`curTab='lectures';openUnit=${i};subject('${x.id}')`})}));
out.innerHTML=r.slice(0,20).map(o=>`<button class="card pressable" style="text-align:start" onclick="${o.fn}">${o.x.icon} <b dir="auto">${esc(o.label)}</b><br><span class="dim">${esc(o.x.ar)}</span></button>`).join('')||'<p class="dim">مفيش نتيجة</p>'};
window.bigRoom=function(){let name=$('#roomName').value.trim();if(!name)return alert('اكتب اسم الغرفة');let[s,b]=B(),code='ROOM-'+Math.abs([...name].reduce((a,c)=>a*31+c.charCodeAt(0),7)%1000000);let r=b.rooms.find(r=>r.code===code);if(!r){r={name,code,members:[]};b.rooms.push(r)}if(!r.members.includes(user))r.members.push(user);saveB(s);try{syncRooms()}catch(e){}bigView('room')};
window.bigFriend=function(){let code='ONYX-'+Math.random().toString(36).slice(2,8).toUpperCase();$('#friendOut').innerHTML=`<p>كود التحدي: <code dir="ltr" style="font-size:20px">${code}</code></p><button class="pill pressable" onclick="bigFriendStart('${code}')">ابدأ التحدي ⚔️</button>`};
window.bigFriendJoin=function(){let c=$('#friendCode').value.trim().toUpperCase();if(!c.startsWith('ONYX-'))return alert('الكود مش مظبوط');bigFriendStart(c)};
window.bigFriendStart=function(code){app.innerHTML=quizHtml('⚔️ تحدي '+code,sample(code,10),score=>code+'='+score+'/10');bigQuizRender()};
window.bigNotify=async function(){if(!('Notification' in window))return alert('مش مدعومة');let p=await Notification.requestPermission();if(p==='granted')new Notification('ONYX HIMIT 🎓',{body:'الإشعارات اشتغلت! هنفكرك بالمذاكرة والامتحانات.'});bigView('settings')};
window.bigNote=function(id,val){let[s,b]=B();b.notes[id]=val;saveB(s)};
window.bigFont=function(d){let[s,b]=B();b.font=d===0?100:Math.min(150,Math.max(80,b.font+d));saveB(s);document.documentElement.style.fontSize=b.font+'%';bigView('access')};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
if(e.key==='/'){e.preventDefault();if(user)bigView('search')}else if(e.key==='Escape')goBack();else if(e.key==='h'||e.key==='H')goHome();
else if(e.key==='+'||e.key==='=')bigFont(10);else if(e.key==='-')bigFont(-10)});
try{let[s,b]=B();if(b.font&&b.font!==100)document.documentElement.style.fontSize=b.font+'%'}catch(e){}
let gear=document.createElement('button');gear.textContent='⚙️';gear.title='الإعدادات';gear.setAttribute('aria-label','الإعدادات');gear.className='pressable';
gear.style.cssText='position:fixed;inset-inline-end:14px;top:50%;transform:translateY(-50%);z-index:60;width:52px;height:52px;border-radius:50%;font-size:24px;background:linear-gradient(135deg,var(--gold),var(--accent));color:#fff;box-shadow:var(--shadow)';
gear.onclick=()=>{if(window.user||typeof user!=='undefined'&&user)bigView('settings');else alert('سجل دخولك الأول يا بطل 🎓')};document.body.appendChild(gear);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
