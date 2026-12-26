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
/* Edit 134: certificate decorations (laurel, stars, confetti, ribbon, watermark). Edit 133: many certificate types, NAME ONLY -- no points/streak/
   answers/lectures/exams/photo/date on the certificate. Wording and
   colours/shape change with the type Abouda picks in the cert maker. */
window.CERT_TYPES={
 daily:{icon:'🌅',label:'الصدارة اليومية',title:'شهادة الصدارة اليومية',accent:'#d97706',accent2:'#f59e0b',bg:'#fffbeb',word:'قد حقق الصدارة في اللوحة اليومية على موقع ONYX، تقديرًا لاجتهاده وتميّزه اليوم 🌅'},
 weekly:{icon:'📅',label:'الصدارة الأسبوعية',title:'شهادة الصدارة الأسبوعية',accent:'#2563eb',accent2:'#7c3aed',bg:'#eff6ff',word:'قد حقق الصدارة في اللوحة الأسبوعية على موقع ONYX، تقديرًا لاستمراره واجتهاده طوال الأسبوع 📅'},
 monthly:{icon:'👑',label:'الصدارة الشهرية',title:'شهادة الصدارة الشهرية',accent:'#047857',accent2:'#0d9488',bg:'#ecfdf5',word:'قد حقق الصدارة في اللوحة الشهرية على موقع ONYX، تقديرًا لتميّزه واستمراره طوال الشهر 👑'},
 subject:{icon:'📚',label:'صدارة مادة',title:'شهادة صدارة مادة',accent:'#be185d',accent2:'#db2777',bg:'#fdf2f8',word:null},
 overall:{icon:'🏆',label:'الصدارة العامة',title:'شهادة الصدارة العامة',accent:'#92400e',accent2:'#c9a227',bg:'#fffdf4',word:'قد حقق الصدارة العامة على موقع ONYX، تقديرًا لاجتهاده وتميّزه بين زملائه 🏆'},
 general:{icon:'🎓',label:'شهادة إنجاز',title:'شهادة إنجاز',accent:'#4c1d95',accent2:'#7c3aed',bg:'#f5f3ff',word:'تقديرًا لاجتهاده وتميّزه في مذاكرة مواد الدفعة على موقع ONYX 🎓'}};
window.certHtml=function(name,opt){opt=opt||{};let t=CERT_TYPES[opt.type]||CERT_TYPES.general;
 let subj=opt.type==='subject'?((DATA.find(x=>x.id===opt.subject)||{}).ar||opt.subject||'المادة'):'';
 let title=opt.type==='subject'?('شهادة صدارة مادة '+subj):t.title;
 let word=opt.type==='subject'?('قد حقق الصدارة في مادة «'+subj+'» على موقع ONYX، تقديرًا لاجتهاده وتميّزه فيها 📚'):t.word;
return `<style>
#certBox{position:relative;overflow:hidden;box-sizing:border-box;aspect-ratio:297/210;max-width:980px;margin:auto;border-radius:18px;text-align:center;color:#1e1b4b;
 background:radial-gradient(ellipse at 15% 0%,${t.accent2}33,transparent 55%),radial-gradient(ellipse at 85% 100%,${t.accent}40,transparent 55%),linear-gradient(135deg,#fff,${t.bg} 55%,#fff);
 border:3px solid ${t.accent};box-shadow:0 24px 60px rgba(30,27,75,.35),inset 0 0 0 6px #fff,inset 0 0 0 8px ${t.accent}99;
 padding:clamp(18px,4.5%,44px) clamp(16px,5%,56px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,1.6%,16px);
 -webkit-print-color-adjust:exact;print-color-adjust:exact}
#certBox *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
#certBox>*{position:relative;z-index:1}
#certBox .cert-cap{font-size:clamp(40px,6vw,64px);line-height:1;margin:0}
#certBox .corner{position:absolute;width:64px;height:64px;border:4px solid ${t.accent2};opacity:.85;pointer-events:none}
#certBox .c1{top:12px;inset-inline-start:12px;border-inline-end:0;border-bottom:0;border-start-start-radius:14px}
#certBox .c2{top:12px;inset-inline-end:12px;border-inline-start:0;border-bottom:0;border-start-end-radius:14px}
#certBox .c3{bottom:12px;inset-inline-start:12px;border-inline-end:0;border-top:0;border-end-start-radius:14px}
#certBox .c4{bottom:12px;inset-inline-end:12px;border-inline-start:0;border-top:0;border-end-end-radius:14px}
#certBox .cert-brand{font-weight:900;letter-spacing:.35em;color:${t.accent2};font-size:clamp(12px,2vw,17px)}
#certBox .cert-title{margin:0;font-size:clamp(30px,6vw,58px);font-weight:900;line-height:1.2;color:${t.accent}}
#certBox .cert-sub{margin:0;color:#44403c;font-weight:700;font-size:clamp(14px,2.4vw,21px);line-height:1.7;max-width:820px}
#certBox .cert-name{margin:0;font-size:clamp(30px,5.6vw,56px);font-weight:900;color:#1e1b4b;
 border-bottom:3px solid;border-image:linear-gradient(90deg,transparent,${t.accent},transparent) 1;padding:0 clamp(18px,6%,64px) 8px}
#certBox .cert-foot{width:100%;display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-top:2px;color:#57534e;font-weight:700;font-size:clamp(11px,1.8vw,15px)}
#certBox .seal{position:relative;width:clamp(72px,11vw,104px);height:clamp(72px,11vw,104px);flex:none;border-radius:50%;
 background:radial-gradient(circle at 35% 30%,#fde68a,${t.accent} 55%,#78350f);border:3px dashed rgba(255,253,244,.9);
 box-shadow:0 10px 24px rgba(146,64,14,.45),inset 0 0 0 5px rgba(146,64,14,.35);
 display:grid;place-items:center;color:#fffdf4;font-weight:900;text-align:center;line-height:1.1}
#certBox .seal small{display:block;font-size:9px;letter-spacing:.25em}
#certBox .seal::before,#certBox .seal::after{content:'';position:absolute;bottom:-26px;width:22px;height:38px;z-index:-1;
 background:linear-gradient(${t.accent2},${t.accent});clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}
#certBox .seal::before{inset-inline-start:12px;transform:rotate(14deg)}
#certBox .seal::after{inset-inline-end:12px;transform:rotate(-14deg)}

#certBox .cert-deco{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
#certBox .cert-watermark{position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(220px,42vw,430px);opacity:.07;z-index:0;pointer-events:none;line-height:1}
#certBox .cert-divider{display:flex;align-items:center;gap:12px;width:min(560px,78%);color:${t.accent2};font-size:20px;line-height:1}
#certBox .cert-divider::before,#certBox .cert-divider::after{content:'';flex:1;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,${t.accent2},${t.accent},transparent)}
#certBox .cert-ribbon{position:relative;color:#fffdf4;font-weight:900;font-size:clamp(13px,2vw,18px);padding:7px 34px;border-radius:999px;background:linear-gradient(90deg,${t.accent},${t.accent2},${t.accent});box-shadow:0 8px 20px ${t.accent}55}
#certBox .cert-ribbon::before,#certBox .cert-ribbon::after{content:'';position:absolute;top:50%;width:34px;height:18px;background:${t.accent};z-index:-1}
#certBox .cert-ribbon::before{inset-inline-start:-26px;clip-path:polygon(0 0,100% 18%,100% 82%,0 100%,22% 50%)}
#certBox .cert-ribbon::after{inset-inline-end:-26px;clip-path:polygon(0 18%,100% 0,78% 50%,100% 100%,0 82%)}
#certBox .cert-name{background:linear-gradient(90deg,${t.accent},#1e1b4b 45%,${t.accent2});-webkit-background-clip:text;background-clip:text;color:transparent}
#certBox .corner::after{content:'✦';position:absolute;font-size:22px;color:${t.accent2};line-height:1}
#certBox .c1::after{top:-13px;inset-inline-start:-8px}#certBox .c2::after{top:-13px;inset-inline-end:-8px}
#certBox .c3::after{bottom:-13px;inset-inline-start:-8px}#certBox .c4::after{bottom:-13px;inset-inline-end:-8px}
@media print{
 @page{size:A4 landscape;margin:0}
 body:not(.print-cert) #certBox{display:none!important}
 body.print-cert{margin:0;background:#fff}
 body.print-cert>*:not(#certBox){display:none!important}
 body.print-cert #certBox{position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;max-width:none;aspect-ratio:auto;border-radius:0;box-shadow:none;margin:0}
}
</style><div id="certBox">
<span class="corner c1"></span><span class="corner c2"></span><span class="corner c3"></span><span class="corner c4"></span>
<svg class="cert-deco" viewBox="0 0 1000 707" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="certGold" x1="0" x2="1"><stop offset="0" stop-color="${t.accent}"/><stop offset=".5" stop-color="${t.accent2}"/><stop offset="1" stop-color="${t.accent}"/></linearGradient></defs>
<g fill="none" stroke="url(#certGold)" stroke-width="5" opacity=".55">
<path d="M70 610 Q35 430 78 250"/><path d="M930 610 Q965 430 922 250"/></g>
<g fill="${t.accent2}" opacity=".75">
${[0,1,2,3,4,5,6,7].map(i=>`<ellipse cx="${62+i%2*22}" cy="${585-i*46}" rx="26" ry="11" transform="rotate(${-38-i*4} ${62+i%2*22} ${585-i*46})"/><ellipse cx="${938-i%2*22}" cy="${585-i*46}" rx="26" ry="11" transform="rotate(${38+i*4} ${938-i%2*22} ${585-i*46})"/>`).join('')}
</g>
<g fill="${t.accent}" opacity=".5">
${[[150,90],[850,90],[120,620],[880,620],[500,52],[250,58],[750,58],[205,650],[795,650]].map((p,i)=>`<text x="${p[0]}" y="${p[1]}" font-size="${i%2?26:36}" text-anchor="middle">✦</text>`).join('')}
</g>
<g opacity=".55">${[[180,140,'#f59e0b'],[820,140,'#db2777'],[150,520,'#2563eb'],[850,520,'#059669'],[330,72,'#7c3aed'],[670,72,'#d97706'],[300,640,'#db2777'],[700,640,'#2563eb']].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${p[2]}"/>`).join('')}</g>
<g fill="none" stroke="${t.accent2}" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round" opacity=".65"><rect x="26" y="26" width="948" height="655" rx="16"/></g>
</svg><div class="cert-watermark" aria-hidden="true">${t.icon}</div>
<div class="cert-brand" dir="ltr">ONYX • HIMIT</div>
<div class="cert-cap" aria-hidden="true">${t.icon}</div>
<div class="cert-ribbon">✦ ${esc(t.label)} ✦</div>
<h2 class="cert-title">${esc(title)}</h2>
<p class="cert-sub">تشهد <b>ONYX</b> بأن الطالب/ة</p>
<h2 class="cert-name">${esc(name)}</h2>
<div class="cert-divider" aria-hidden="true">✦ ◆ ✦</div>
<p class="cert-sub">${esc(word)}</p>
<div class="cert-foot"><span></span>
<span class="seal"><span>ONYX<small>★ HIMIT ★</small></span></span>
<span dir="ltr">Prepared by<br><b>Team: ONYX</b></span></div>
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
