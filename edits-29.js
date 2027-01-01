/* ONYX edit 29 — Abouda's batch on the big update.
   Loaded after big-update.js; overrides/wraps globals, never edits data. */
(function(){
'use strict';

const $q=s=>document.querySelector(s), $$q=s=>[...document.querySelectorAll(s)];
const OWNER_WA='MjAxMDY2NDc3MDYx'; /* encoded, never displayed */
const escH=s=>String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
#onyxBurger{width:44px;height:44px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;background:var(--surface)!important;border:2px solid var(--border)!important;box-shadow:var(--shadow)!important;padding:0!important}
#onyxBurger i{display:block;width:22px;height:3px;border-radius:3px;background:var(--gold);transition:.25s}
#onyxBurger:hover i{background:var(--accent)}
#onyxSealBtn{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;line-height:0}
#onyxClock{display:inline-flex;align-items:center;gap:5px;direction:ltr;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:900;font-size:15px;letter-spacing:1px;padding:6px 11px;border-radius:999px;background:var(--surface);border:2px solid var(--gold);color:var(--gold);box-shadow:var(--shadow);white-space:nowrap}
@media(max-width:640px){#onyxClock{font-size:11px;padding:4px 7px;gap:3px}#onyxClock .clkSec{display:none}}
#onyxDrawerWrap{position:fixed;inset:0;z-index:90;display:none}
#onyxDrawerWrap.open{display:block}
#onyxDrawerBg{position:absolute;inset:0;background:rgba(5,5,20,.55);backdrop-filter:blur(3px)}
#onyxDrawer{position:absolute;top:0;inset-inline-start:0;height:100%;width:min(330px,88vw);overflow-y:auto;padding:18px;background:var(--surface);border-inline-end:3px solid var(--gold);box-shadow:0 0 60px rgba(0,0,0,.45);animation:drawerIn .28s cubic-bezier(.22,1,.36,1) both}
@keyframes drawerIn{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
.ditem{display:flex;align-items:center;gap:12px;width:100%;text-align:start;padding:13px 14px;margin-top:8px;border-radius:16px;font-weight:900;font-size:16px;background:var(--surface2);border:2px solid transparent;color:inherit;cursor:pointer}
.ditem:hover{border-color:var(--gold);transform:translateX(-3px)}
.ditem .di{font-size:22px;width:30px;text-align:center}
.dhead{font-size:13px;font-weight:900;color:var(--dim);margin:20px 4px 2px}
.avatarImg{width:42px;height:42px;border-radius:50%;object-fit:cover;border:3px solid var(--gold);vertical-align:middle}
.avatarBig{width:110px;height:110px;border-radius:50%;object-fit:cover;border:4px solid var(--gold);box-shadow:var(--shadow)}
.dotOnline,.dotOffline{display:inline-block;width:13px;height:13px;border-radius:50%;margin-inline-end:5px;vertical-align:middle;border:2px solid rgba(255,255,255,.55)}
.dotOnline{background:#22c55e;box-shadow:0 0 10px #22c55e}.dotOffline{background:#ef4444;box-shadow:0 0 8px rgba(239,68,68,.75)}
.presenceLbl{font-size:12px;font-weight:900;vertical-align:middle;margin-inline-end:6px}.presenceLbl.on{color:#22c55e}.presenceLbl.off{color:#ef4444}
.seg{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
.seg button{padding:9px 16px;border-radius:999px;font-weight:900;background:var(--surface2);border:2px solid var(--border);cursor:pointer;color:inherit}
.seg button.on{background:linear-gradient(135deg,var(--accent),var(--gold));color:#fff;border-color:transparent}
.lbrow{display:flex;align-items:center;gap:12px;padding:12px 14px;margin-top:10px;border-radius:16px;background:var(--surface2);border:2px solid var(--border)}
.lbrow.me{border-color:var(--gold);background:rgba(201,162,39,.12)}
.statgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:14px}
.statbox{padding:16px;border-radius:18px;background:var(--surface2);border:2px solid var(--border);text-align:center}
.statbox b{font-size:26px;display:block}
.planDay{padding:16px;border-radius:18px;margin-top:12px;border:2px solid var(--border);background:var(--surface2)}
.flashCard{width:100%;min-height:230px;border-radius:24px;padding:26px;font-size:23px;font-weight:900;cursor:pointer;color:inherit;
background:linear-gradient(145deg,var(--surface2),var(--surface));border:3px solid var(--gold);box-shadow:var(--shadow);transition:transform .35s}
.flashCard.flip{transform:rotateY(360deg)}
.lbPager{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap}
.lbPager button{padding:9px 20px;border-radius:999px;font-weight:900;background:var(--surface2);border:2px solid var(--border);color:inherit;cursor:pointer}
.lbPager button:disabled{opacity:.4;cursor:default}
#lbPrintArea{display:none}
/* Edit 60: leaderboard print = ONLY the top-10 rows, exactly like the
   dark screenshot: navy rows, rank/medal, photo, name, stars. No header,
   no footer, no rooms, no seg chips, no pager, no +/friend buttons, no
   ADMIN/PRIMARY ADMIN badge, and the owner's own row is a plain row like
   everyone else (no gold box). Always dark, whatever the current theme. */
@media print{@page{size:A4 portrait;margin:0}
body.print-lb>*:not(#lbPrintArea){display:none!important}
body.print-lb{margin:0;background:linear-gradient(180deg,#0b1020,#0e1430 55%,#101736)!important;color:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body.print-lb #lbPrintArea{display:block;max-width:none;margin:0;padding:9mm 10mm;color:#fff;font-family:inherit;line-height:1.65;background:linear-gradient(180deg,#0b1020,#0e1430 55%,#101736)}
#lbPrintArea,#lbPrintArea *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
#lbPrintArea .lbPrintRow{display:flex;align-items:center;gap:12px;padding:14px 16px;margin-top:12px;border-radius:16px;background:#171f3d;border:2px solid #2a3560;color:#fff;break-inside:avoid;page-break-inside:avoid}
#lbPrintArea .lbPrintRow:first-child{margin-top:0}
#lbPrintArea .lbPrintRank{font-size:20px;font-weight:900;width:38px;text-align:center;flex:none}
#lbPrintArea .lbPrintName{font-weight:900;text-decoration:underline;text-decoration-color:#c9a227;text-underline-offset:4px}
#lbPrintArea .lbPrintStars{margin-inline-start:auto;font-weight:900;font-size:17px;flex:none}
#lbPrintArea .avatarImg{border-color:#c9a227}}
/* Edit 73: per-section PDF export. The old general export page called a
   bare window.print() on the whole app (with the certificate's landscape
   @page rules in play) and did nothing useful. Now every exportable
   section has its own button that clones just that section into a print
   area -- the same proven pattern as the leaderboard print -- strips the
   interactive controls, and prints only it.
   Edit 77: the clone RESTARTED the cards' rise animation (opacity 0 ->
   1) and print fired 80ms in, so the PDF froze near-invisible cards on
   a white page; break-inside:avoid on whole sections also pushed them
   to later pages leaving page 1 empty, and dark-theme near-white text
   sat on the white print page. Print now kills every animation/
   transition/transform, forces opacity 1, uses a light readable palette
   whatever the theme, and only avoids breaking inside small rows. */
#pdfPrintArea{display:none}
@media print{
@page onyx-pdf{size:A4 portrait;margin:0}
body.print-pdf>*:not(#pdfPrintArea){display:none!important}
body.print-pdf{margin:0;background:#fff!important;color:#101828!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body.print-pdf #pdfPrintArea{page:onyx-pdf;display:block;max-width:none;margin:0;padding:10mm;font-family:inherit;line-height:1.7;background:#fff;color:#101828;
 --bg:#fff;--surface:#fff;--surface2:#fff7ea;--text:#101828;--dim:#4b5563;--border:#e7dcc4;--accent:#6d28d9;--onaccent:#fff;--gold:#b8912a;--golddeep:#8a6d14;--good:#15803d;--goodbg:#dcfce7;--bad:#b91c1c;--badbg:#fee2e2;--shadow:none}
#pdfPrintArea,#pdfPrintArea *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;
 animation:none!important;transition:none!important;transform:none!important;opacity:1!important}
#pdfPrintArea tr,#pdfPrintArea .statbox,#pdfPrintArea .lbrow{break-inside:avoid;page-break-inside:avoid}
#pdfPrintArea section,#pdfPrintArea article,#pdfPrintArea .glass{break-inside:auto;page-break-inside:auto;box-shadow:none!important}
#pdfPrintArea table{width:100%}
body.print-lb *,body.print-cert *{animation:none!important;transition:none!important;opacity:1!important}
}
.addFriendBtn{flex:none;width:38px;height:38px;border-radius:50%;border:2px solid var(--gold);background:rgba(201,162,39,.15);color:inherit;font-size:22px;font-weight:900;line-height:1;cursor:pointer;display:grid;place-items:center}
.addFriendBtn:hover{background:var(--gold);color:#2e2203}
.addFriendBtn:disabled{opacity:.75;cursor:default;font-size:15px;width:auto;padding:0 12px;border-radius:999px}
.notifBadge{margin-inline-start:auto;min-width:26px;height:26px;padding:0 7px;border-radius:999px;background:#e11d48;color:#fff;font-size:14px;font-weight:900;display:none;place-items:center}
.notifBadge.on{display:grid}
.chatQuote{background:rgba(0,0,0,.18);border-inline-start:4px solid var(--gold);border-radius:10px;padding:6px 10px;margin:6px 0;opacity:.92;cursor:pointer}
.chatQuote b{font-size:12px;display:block}
.chatQuote span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.5;opacity:.85}
.chatSeen{font-size:11px;font-weight:900;opacity:.92;margin-top:2px}
.chatReplyBtn{margin-top:6px;border:0;border-radius:999px;padding:3px 12px;font-weight:900;font-size:12px;cursor:pointer;background:rgba(201,162,39,.25);color:inherit}
.chatReplyBar{display:flex;align-items:center;gap:8px;margin-top:10px}
.chatReplyBar .chatQuote{flex:1;margin:0;cursor:default}
.chatReplyCancel{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid var(--border);background:var(--surface2);color:inherit;font-weight:900;cursor:pointer}
.chatMsgFlash{outline:3px solid var(--gold);outline-offset:2px}
.chatReactBar{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;align-items:center}
.chatReactBtn{border:0;background:rgba(0,0,0,.15);border-radius:999px;padding:2px 7px;font-size:15px;cursor:pointer;line-height:1.4}
.chatReactBtn:hover{transform:scale(1.2)}
.onyxStars{display:inline-flex;gap:1px;align-items:center;vertical-align:middle;margin-inline-start:6px;font-size:20px;line-height:1}
.onyxStar{filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}
.onyxTitle{display:inline-flex;align-items:center;gap:4px;margin-inline-start:6px;padding:2px 9px;border-radius:999px;border:1.5px solid var(--gold);background:linear-gradient(135deg,rgba(255,215,0,.28),rgba(201,162,39,.12));color:inherit;font-size:12.5px;font-weight:900;line-height:1.5;vertical-align:middle;white-space:nowrap;box-shadow:0 0 10px rgba(255,183,0,.35)}
.onyxStarGold{color:#ffd700;text-shadow:0 0 6px #ffd700,0 0 14px rgba(255,183,0,.95),0 0 24px rgba(255,140,0,.65);animation:onyxGoldShine 1.6s ease-in-out infinite alternate}
@keyframes onyxGoldShine{from{filter:brightness(1) drop-shadow(0 0 3px #ffd700)}to{filter:brightness(1.45) drop-shadow(0 0 10px #ffb700)}}
.starTable{width:100%;border-collapse:collapse;margin-top:10px;overflow:hidden;border-radius:14px}
.starTable th,.starTable td{padding:10px 12px;border:1px solid var(--border);text-align:center;font-weight:900}
.starTable th{background:rgba(201,162,39,.18)}
.onyxShields{display:inline-flex;gap:1px;align-items:center;vertical-align:middle;margin-inline-start:6px;line-height:1}
.onyxShield{display:inline-flex;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}
.onyxShieldGold{animation:onyxGoldShine 1.6s ease-in-out infinite alternate}
.chatReactChip{background:rgba(0,0,0,.22);border:1.5px solid var(--gold);border-radius:999px;padding:1px 8px;font-size:13px;font-weight:900}
#onyxToast{position:fixed;bottom:22px;inset-inline-start:50%;transform:translateX(50%);z-index:99;background:var(--surface);color:inherit;border:3px solid var(--gold);border-radius:16px;padding:13px 20px;font-weight:900;box-shadow:var(--shadow);cursor:pointer;animation:drawerIn .3s both;max-width:92vw}
`;document.head.appendChild(css);

/* ---------- helpers on existing store ---------- */
function B(){let s=store();s.big=s.big||{};let b=s.big;b.notes=b.notes||{};b.days=b.days||[];b.rooms=b.rooms||[];b.challenges=b.challenges||[];b.ledger=b.ledger||[];b.flashKnown=b.flashKnown||{};b.deletedRooms=b.deletedRooms||{};return[s,b]}
function subjPoints(s,id){let right=Object.keys(s.ans||{}).filter(k=>k.startsWith(id+'q')&&s.ans[k]).length;
 let done=Object.keys(s.done||{}).filter(k=>k.startsWith(id)&&s.done[k]&&/^\d+$/.test(k.slice(id.length))).length;
 return right*10+done*20+examPtsOf(s,id)}
/* Edit 46: ONE points formula everywhere (same as big-update points()
   and server onyx_progress_points): right*10 + done*20 + exam points
   + bonus. Edit 132: exam points are per correct question by
   difficulty (easy 5 / medium 10 / hard 20, stored as pts on the
   record); pre-132 exams keep their old flat 50.
   totalPoints used to sum per-subject points, silently dropping exams/
   answers whose subject key matched no DATA subject, so profile,
   leaderboard and certificate could show different totals. */
function statsBreakdown(s){let right=Object.values(s.ans||{}).filter(Boolean).length,
 done=Object.values(s.done||{}).filter(Boolean).length,exams=(s.exams||[]).length,
 examPts=examPtsOf(s),bonus=(s.big&&s.big.bonus)||0;
 return{right,ansN:Object.keys(s.ans||{}).length,doneN:done,exams,examPts,bonus,
  total:right*10+done*20+examPts+bonus}}
function totalPoints(s){return statsBreakdown(s).total}
/* Edit 165: DISPLAY ONLY. Menu/profile use this device's local total,
   while the public/admin profile used the server computed total, so
   the same student saw 5120 in the menu and 3220 inside. For your OWN
   profile show the larger (true) total with its local breakdown, the
   same rule edit 151 uses. Leaderboard period calculations,
   baselines and archive are NOT touched. */
function selfStatsIfHigher(name,st){try{
 if(!user||!sameName(name,user))return st;
 let[s,b]=B(),loc=statsBreakdown(s);
 if(loc.total<=(st.pts||0))return st;
 return Object.assign({},st,{pts:loc.total,solved:loc.ansN,right:loc.right,
  ansN:loc.ansN,doneN:loc.doneN,exams:loc.exams,examPts:loc.examPts,
  bonus:loc.bonus,days:b.days||st.days||[]});
}catch(e){return st}}
window.onyxSelfStatsIfHigher=selfStatsIfHigher;
/* Edit 70, retuned in edit 71: star tiers beside the name. Every 200
   points = a star in a new colour; 2000 = shiny gold. Above 2000 it
   accumulates: 2200 = shiny gold (2000) + bronze (200), 2400 = gold +
   silver, 4000 = two shiny golds, and so on. Below 200 no tier star. */
const STAR_TIERS=[[200,'برونزية','#cd7f32'],[400,'فضية','#c0c8d4'],[600,'زمردية','#10b981'],[800,'زرقاء','#3b82f6'],[1000,'بنفسجية','#a855f7'],[1200,'وردية','#ec4899'],[1400,'برتقالية','#f97316'],[1600,'سماوية','#06b6d4'],[1800,'ياقوتية','#e11d48']];
function starTierList(pts){pts=Math.max(0,Math.floor(+pts||0));let out=[],gold=Math.floor(pts/2000),rem=pts%2000;
 for(let i=0;i<gold;i++)out.push({pts:2000,name:'ذهبية برّاقة',color:'#ffd700',gold:true});
 let t=Math.floor(rem/200);if(t>0){let x=STAR_TIERS[t-1];out.push({pts:x[0],name:x[1],color:x[2]})}
 return out}
/* Edit 144: surprise titles. At 10000 points (five shiny gold stars)
   the stars turn into a title, then a new title every 10000 up to
   100000; above that the highest title stays. Deliberately NO titles
   table anywhere on the site -- reaching one is the surprise. */
const ONYX_TITLES=[[10000,'فارس الأونيكس','⚔️'],[20000,'حارس العرش','🛡️'],[30000,'سيد الظلال','🌑'],[40000,'أمير النجوم','✨'],[50000,'ملك الأونيكس','👑'],[60000,'إمبراطور المعرفة','📚'],[70000,'أسطورة الدفعة','🔥'],[80000,'حكيم الأونيكس','🔮'],[90000,'تاج الأونيكس','👑'],[100000,'الأونيكس الأعظم','💎']];
function onyxTitleFor(pts){pts=Math.max(0,Math.floor(+pts||0));let t=null;
 for(let x of ONYX_TITLES)if(pts>=x[0])t=x;return t}
function starTierHtml(pts){let title=onyxTitleFor(pts);
 if(title)return `<span class="onyxTitle" role="img" aria-label="لقب ${title[1]}" title="لقب ${title[1]}">${title[2]} ${title[1]}</span>`;
 let list=starTierList(pts);if(!list.length)return'';
 let label=list.map(x=>'نجمة '+x.name+' ('+x.pts+')').join(' + ');
 return `<span class="onyxStars" role="img" aria-label="${label}" title="${label}">${list.map(x=>x.gold?'<span class="onyxStar onyxStarGold">★</span>':`<span class="onyxStar" style="color:${x.color}">★</span>`).join('')}</span>`}
function starTableHtml(){let rows=STAR_TIERS.map(x=>`<tr><td><span class="onyxStar" style="color:${x[2]};font-size:24px">★</span></td><td>${x[1]}</td><td>${x[0]} نقطة</td></tr>`).join('')
 +`<tr><td><span class="onyxStar onyxStarGold" style="font-size:26px">★</span></td><td>ذهبية برّاقة ✨</td><td>2000 نقطة</td></tr>`;
 return `<p class="dim" style="font-weight:800">كل 200 نقطة نجمة بلون جديد جنب اسمك، وعند 2000 بتبقى <b>ذهبية برّاقة</b>. فوق 2000 النجوم بتتجمع: 2200 = ذهبية برّاقة + برونزية، 2400 = ذهبية + فضية، 4000 = ذهبيتين برّاقتين، وهكذا.</p>
 <table class="starTable"><thead><tr><th>النجمة</th><th>اسمها</th><th>من كام نقطة</th></tr></thead><tbody>${rows}</tbody></table>
 <p class="dim" style="font-weight:800;margin-top:10px">أمثلة للتجميع: 2200 ${starTierHtml(2200)} • 3000 ${starTierHtml(3000)} • 4000 ${starTierHtml(4000)} • 4200 ${starTierHtml(4200)}</p>`}
window.onyxStarTierHtml=starTierHtml;window.onyxStarTierList=starTierList;window.onyxTitleFor=onyxTitleFor;
/* Edit 128: rooms get shields with swords instead of stars. A room's
   points are its members' average; the shield colour changes every
   1000 average points, 10000 = shiny gold, and above 10000 a second
   shield accumulates beside it (11000 = gold + bronze, 20000 = two
   golds). The number of swords behind the shield = the room's member
   count, so a 5-member room shows 5 swords. */
const SHIELD_TIERS=[[1000,'برونزي','#cd7f32'],[2000,'فضي','#c0c8d4'],[3000,'زمردي','#10b981'],[4000,'أزرق','#3b82f6'],[5000,'بنفسجي','#a855f7'],[6000,'وردي','#ec4899'],[7000,'برتقالي','#f97316'],[8000,'سماوي','#06b6d4'],[9000,'ياقوتي','#e11d48']];
function shieldTierList(avg){avg=Math.max(0,Math.floor(+avg||0));let out=[],gold=Math.floor(avg/10000),rem=avg%10000;
 for(let i=0;i<gold;i++)out.push({pts:10000,name:'ذهبي برّاق',color:'#ffd700',gold:true});
 let t=Math.floor(rem/1000);if(t>0){let x=SHIELD_TIERS[t-1];out.push({pts:x[0],name:x[1],color:x[2]})}
 return out}
function shieldSvg(x,size,members){size=size||26;let n=Math.max(1,Math.min(10,Math.round(+members||2)));
 let angles=n===1?[0]:Array.from({length:n},(_,i)=>-55+110*i/(n-1));
 let swords=angles.map(a=>`<g transform="rotate(${a.toFixed(1)} 24 27)"><path d="M24 1 L26.2 8 L25.2 29 L22.8 29 L21.8 8 Z" fill="#dbe4f0" stroke="#94a3b8" stroke-width=".7"/><rect x="18.6" y="29" width="10.8" height="2.8" rx="1.4" fill="#c9a227"/><rect x="22.9" y="31.8" width="2.2" height="5.4" fill="#8a6d14"/><circle cx="24" cy="38.6" r="2" fill="#c9a227"/></g>`).join('');
 return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${swords}<path d="M24 7 L37 11.5 V23 C37 31.5 31.5 37.5 24 42 C16.5 37.5 11 31.5 11 23 V11.5 Z" fill="${x.color}" stroke="rgba(255,255,255,.85)" stroke-width="2"/><path d="M24 15 L28.5 24 L24 33 L19.5 24 Z" fill="rgba(255,255,255,.9)"/></svg>`}
function shieldTierHtml(avg,members){let list=shieldTierList(avg);if(!list.length)return'';
 let n=Math.max(1,Math.min(10,Math.round(+members||2)));
 let label=list.map(x=>'درع '+x.name+' ('+x.pts+')').join(' + ')+' — '+n+' سيف بعدد الأعضاء';
 return `<span class="onyxShields" role="img" aria-label="${label}" title="${label}">${list.map(x=>`<span class="onyxShield${x.gold?' onyxShieldGold':''}">${shieldSvg(x,26,n)}</span>`).join('')}</span>`}
function shieldTableHtml(){let rows=SHIELD_TIERS.map(x=>`<tr><td><span class="onyxShield">${shieldSvg({color:x[2]},38,2)}</span></td><td>درع ${x[1]}</td><td>${x[0]} نقطة متوسط</td></tr>`).join('')
 +`<tr><td><span class="onyxShield onyxShieldGold">${shieldSvg({color:'#ffd700'},40,2)}</span></td><td>درع ذهبي برّاق ✨</td><td>10000 نقطة متوسط</td></tr>`;
 return `<p class="dim" style="font-weight:800">نقاط الغرفة = <b>متوسط نقاط أعضائها</b> (مجموع نقاطهم ÷ عددهم). لون الدرع بيتغير كل <b>1000 نقطة متوسط</b>، وعند 10000 بيبقى <b>ذهبي برّاق</b>، وبعد 10000 بيظهر <b>درع تاني</b> جنبه بيكبر مع النقط: 11000 = ذهبي + برونزي، 15000 = ذهبي + بنفسجي، 20000 = درعين ذهبيين برّاقين. و<b>عدد السيوف اللي ورا الدرع = عدد أعضاء الغرفة</b> ⚔️</p>
 <table class="starTable"><thead><tr><th>الدرع ⚔️</th><th>اسمه</th><th>من كام نقطة متوسط</th></tr></thead><tbody>${rows}</tbody></table>
 <p class="dim" style="font-weight:800;margin-top:10px">السيوف بعدد الأعضاء: عضو واحد ${shieldTierHtml(3000,1)} • عضوان ${shieldTierHtml(3000,2)} • 5 أعضاء ${shieldTierHtml(3000,5)} • 10 أعضاء ${shieldTierHtml(3000,10)}</p>
 <p class="dim" style="font-weight:800;margin-top:10px">أمثلة الدرعين: 11000 ${shieldTierHtml(11000,5)} • 15000 ${shieldTierHtml(15000,5)} • 20000 ${shieldTierHtml(20000,5)} • 21000 ${shieldTierHtml(21000,5)}</p>`}
window.onyxShieldTierHtml=shieldTierHtml;window.onyxShieldTierList=shieldTierList;
/* Edit 73: export the current section as PDF (print dialog -> save PDF).
   Edit 77: scope 'card' exports only the card holding the button (the
   star table, the flash card); content-bearing buttons (flash card,
   answer options, tiles) become plain divs instead of being deleted
   with the controls; and cleanup waits for afterprint (long fallback
   only) -- removing the print area 1.5s after print() while Chrome's
   preview was still open blanked the preview. */
window.exportSectionPdf=function(title,btn,scope){
 let src=(scope==='card'&&btn&&btn.closest('section.glass,article'))||
  document.querySelector('#app > section')||document.getElementById('app');
 if(!src)return;
 let old=document.getElementById('pdfPrintArea');if(old)old.remove();
 let area=document.createElement('div');area.id='pdfPrintArea';area.dir='rtl';
 let clone=src.cloneNode(true);
 clone.querySelectorAll('textarea').forEach(t=>{let d=document.createElement('div');
  d.style.cssText='white-space:pre-wrap;border:1px solid var(--border);border-radius:12px;padding:10px;margin:6px 0';
  d.textContent=t.value||'—';t.replaceWith(d)});
 clone.querySelectorAll('input').forEach(i=>{let d=document.createElement('span');
  d.textContent=i.value||'';i.replaceWith(d)});
 clone.querySelectorAll('button.flashCard,button.opt,button.tile,button.subj,button.card').forEach(b=>{
  let d=document.createElement('div');d.className=b.className.replace(/\bpressable\b/g,'');
  d.setAttribute('style',b.getAttribute('style')||'');d.innerHTML=b.innerHTML;b.replaceWith(d)});
 clone.querySelectorAll('button,select,.tabs,.seg,#newVer').forEach(el=>el.remove());
 clone.querySelectorAll('details').forEach(d=>d.open=true);
 clone.querySelectorAll('[onclick]').forEach(el=>el.removeAttribute('onclick'));
 clone.querySelectorAll('.anim-rise,.anim-pop,.shine').forEach(el=>
  el.classList.remove('anim-rise','anim-pop','shine'));
 area.appendChild(clone);document.body.appendChild(area);
 let prevTitle=document.title;if(title)document.title=title;
 document.body.classList.add('print-pdf');
 let done=false,cleanup=()=>{if(done)return;done=true;
  document.body.classList.remove('print-pdf');document.title=prevTitle;area.remove()};
 window.addEventListener('afterprint',cleanup,{once:true});
 setTimeout(()=>{try{window.print()}catch(e){cleanup();return}
  setTimeout(cleanup,120000)},80)};
window.exportPdfBtn=function(title,label,scope){
 return `<button class="pill pressable" style="background:var(--gold);color:#2e2203;font-weight:900" onclick="exportSectionPdf('${title}',this,'${scope||''}')">📄 ${label||'صدّر القسم ده PDF'}</button>`};
window.onyxStats=statsBreakdown;
window.onyxBreakdownHtml=function(st){if(!st||st.right==null)return'';
 let ep=st.examPts!=null?st.examPts:(st.pts!=null?Math.max(0,st.pts-st.right*10-(st.doneN||0)*20-(st.bonus||0)):(st.exams||0)*50);
 let t=st.right*10+(st.doneN||0)*20+ep+(st.bonus||0);
 return `<p class="dim" style="font-weight:800">⭐ النقاط = ✅ ${st.right} صح ×10 + 🎓 ${st.doneN||0} محاضرة ×20 + 📝 ${st.exams||0} امتحان (${ep} نقطة: سهل 5 / متوسط 10 / صعب 20 لكل صح) + 🎁 بونص ${st.bonus||0} = <b>${t}</b></p>`};
function avatarHtml(cls){try{let[,b]=B();if(b.avatar)return `<img class="${cls||'avatarImg'}" src="${b.avatar}" alt="">`}catch(e){}
 return `<span style="font-size:${cls==='avatarBig'?'84px':'30px'}">👤</span>`}
function head(t){return `<section style="padding-top:20px"><button class="pressable" style="font-weight:800;color:var(--accent)" onclick="goBack()">→ رجوع</button><h1 style="font-size:30px;font-weight:900;margin:10px 0">${t}</h1>`}
function card(t,body){return `<section class="glass anim-rise" style="padding:20px;margin-top:16px;border-radius:20px"><h2 style="margin:0 0 12px">${t}</h2>${body}</section>`}

/* ---------- device-bound registration: max 2 NEW accounts / device ----------
   Edit 129: the old "fingerprint" was computed from phone model +
   browser + screen, so every phone of the same model shared ONE
   fingerprint and the 2-account limit became 2 accounts per MODEL
   for the whole cohort (a student with one account was refused).
   Now each device/browser gets its OWN random code, generated once
   and kept in localStorage + a 1-year cookie (either store heals the
   other, so clearing only one does not mint a new code). It is not
   derived from the model, so identical phones never collide.
   Honest limit: clearing ALL site data (or another browser) mints a
   new code -- no website can read a hardware serial.
   Edit 130: v129 only counted accounts created in the last hour, so
   someone who already had 2 accounts could create 2 MORE (4 total).
   Now the device sends its local account list (onyx_device_accounts)
   with the claim; the server (v130 SQL) seeds those existing names
   onto this device code and counts them, and records the current
   account too. Only a FRESH account is ever refused (when the device
   already holds 2 others); logging in with an existing account is
   never blocked, on any phone. */
function deviceCode(){let ok=v=>/^dev2-[0-9a-f]{32}$/.test(v||'');let code='';
 try{code=localStorage.getItem('onyx_device_code')||''}catch(e){}
 if(!ok(code)){let m=document.cookie.match(/(?:^|; )onyx_dc=([^;]+)/);
  try{code=m?decodeURIComponent(m[1]):''}catch(e){code=''}}
 if(!ok(code)){let b=new Uint8Array(16);
  try{crypto.getRandomValues(b)}catch(e){for(let i=0;i<16;i++)b[i]=Math.floor(Math.random()*256)}
  code='dev2-'+[...b].map(x=>x.toString(16).padStart(2,'0')).join('')}
 try{localStorage.setItem('onyx_device_code',code)}catch(e){}
 try{document.cookie='onyx_dc='+encodeURIComponent(code)+';max-age='+(86400*365)+';path=/;SameSite=Lax'+(location.protocol==='https:'?';Secure':'')}catch(e){}
 return code}
const DEV_FP=deviceCode();
function deviceAccounts(){let a=[];try{a=JSON.parse(localStorage.getItem('onyx_device_accounts')||'[]')}catch(e){}
 if(!a.length){let m=document.cookie.match(/onyx_da=([^;]+)/);if(m)try{a=JSON.parse(decodeURIComponent(m[1]))}catch(e){}}
 return Array.isArray(a)?a:[]}
function saveDeviceAccounts(a){localStorage.setItem('onyx_device_accounts',JSON.stringify(a));
 document.cookie='onyx_da='+encodeURIComponent(JSON.stringify(a))+';max-age='+(86400*365)+';path=/;SameSite=Lax'}
const origLogin=window.login;
window.login=async function(){
 /* Edit 129: no pre-login local block -- it refused EXISTING accounts
    too when this browser listed 2 names. The server claim below is
    the only gate, and it only limits freshly created accounts. */
 await origLogin();
 if(user&&!isAdmin){
  /* Edit 130: send this browser's known account list so the server
     seeds + counts the OLD accounts on this device code too (v129
     counted only fresh ones, allowing 2 old + 2 new). The current
     name joins the local list only if the claim is not refused, so a
     blocked fresh account never takes a local slot. Before the v130
     SQL the 4-arg call errors and falls back to the v129 3-arg claim. */
  let accs=deviceAccounts(),limited=false;
  try{let tok=localStorage.getItem('onyx_token');
   if(tok){let r=await rpc('onyx_device_claim',{p_name:user,p_token:tok,p_device:DEV_FP,p_known:accs});
    if(r.err)r=await rpc('onyx_device_claim',{p_name:user,p_token:tok,p_device:DEV_FP});
    if(!r.err&&r.v&&r.v.status==='limit')limited=true}}catch(e){}
  if(limited){alert('الجهاز ده عليه حسابين بالفعل، ومش هينفع حساب جديد تالت 🔐 لو عندك حساب قديم ادخل بيه عادي.');logout(true);return}
  if(!accs.includes(user)&&accs.length<2){accs.push(user);saveDeviceAccounts(accs)}
  heartbeat();syncLedger();
 }
};

/* ---------- presence heartbeat (online dots: PRIMARY ADMIN + Elhalwany, edit 97) ---------- */
function heartbeat(){if(!user)return;
 try{let p=JSON.parse(localStorage.getItem('onyx_presence')||'{}');p[user]=Date.now();localStorage.setItem('onyx_presence',JSON.stringify(p))}catch(e){}
 try{let tok=isAdmin?localStorage.getItem('onyx_admin_token'):localStorage.getItem('onyx_token');
  if(tok)rpc('onyx_heartbeat',{p_name:user,p_aid:isAdmin?adminId(user):null,p_token:tok,p_device:DEV_FP})}catch(e){}}
setInterval(heartbeat,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)heartbeat()});
async function presenceMap(){
 let map={};try{map=JSON.parse(localStorage.getItem('onyx_presence')||'{}')}catch(e){}
 try{let tok=localStorage.getItem('onyx_admin_token');
  if(tok){let r=await rpc('onyx_presence_list',{p_aid:adminId(user),p_token:tok});
   if(!r.err&&Array.isArray(r.v))r.v.forEach(o=>{map[o.name]=new Date(o.last_seen).getTime()})}}catch(e){}
 return map}
/* Edit 52: the dots never showed for the PRIMARY ADMIN because his student
   names render as <button> (edit 43), not <b>, so the old '#app .glass b'
   selector matched nothing in the list. Rows now carry a placeholder
   [data-presence] dot + label rendered in index.html (primary + Elhalwany), and
   this paints them by exact name; fallback creates them if missing. */
/* Edit 98: admin student sort. Default on entry: online first, the rest
   in registration order. Sort box options: online / last-seen (PRIMARY
   ONLY, with a "منذ كذا" label) / alphabetical (Arabic names first, then
   English, each alphabetical) / registration. DOM reorder only --
   adminUsers order and every row index (reset/view/select) are untouched.
   Choice is kept in memory for this page load, so re-renders keep it but
   a fresh entry starts online-first again. No new SQL: presence_list
   already returns last_seen. */
function agoLabel(ts,now){if(!ts)return 'لسه ما اتصلش';
 let m=Math.floor((now-ts)/60000);
 if(m<1)return 'آخر اتصال: دلوقتي';
 if(m<60)return 'آخر اتصال: منذ '+(m===1?'دقيقة':m===2?'دقيقتين':m+(m<=10?' دقائق':' دقيقة'));
 let h=Math.floor(m/60);
 if(h<24)return 'آخر اتصال: منذ '+(h===1?'ساعة':h===2?'ساعتين':h+(h<=10?' ساعات':' ساعة'));
 let d=Math.floor(h/24);
 return 'آخر اتصال: منذ '+(d===1?'يوم':d===2?'يومين':d+(d<=10?' أيام':' يوم'))}
function adminSortMode(){/* edit 99: no sort at all without presence (Yassmen) */
 if(!(typeof canSeePresence==='function'&&canSeePresence()))return 'reg';
 let sel=document.getElementById('adminUserSort');
 let v=(sel&&sel.value)||window.__adminSortChoice||'online';
 if(v==='last'&&!(typeof isPrimary==='function'&&isPrimary()))v='online';
 return v}
window.applyAdminSort=function(){
 let list=document.getElementById('adminUserList');if(!list)return;
 let rows=$$q('#app .admin-user-row');if(rows.length<2)return;
 let mode=adminSortMode(),now=Date.now();
 let reg=r=>Number(r.dataset.reg||0),seen=r=>Number(r.dataset.lastseen||0);
 let on=r=>seen(r)&&(now-seen(r)<90000)?1:0;
 rows.sort((a,b)=>{
  if(mode==='online')return (on(b)-on(a))||(reg(a)-reg(b));
  if(mode==='last')return (seen(b)-seen(a))||(reg(a)-reg(b));
  if(mode==='alpha')return a.dataset.name.localeCompare(b.dataset.name,['ar','en'],{numeric:true,sensitivity:'base'})||(reg(a)-reg(b));
  return reg(a)-reg(b)});
 rows.forEach(r=>list.appendChild(r))};
window.adminSortUsers=function(v){window.__adminSortChoice=v;applyAdminSort()};
async function paintOnlineDots(){
 if(!(typeof canSeePresence==='function'?canSeePresence():(isAdmin&&adminId(user)==='elsamahy')))return; /* edit 97: primary + Elhalwany only; Yassmen no */
 let rows=$$q('#app .admin-user-row').filter(r=>!window.__adminAcctTab||r.dataset.acct===window.__adminAcctTab); /* edit 105: count current section only */
 let map=await presenceMap(),now=Date.now(),onCount=0;
 rows.forEach(row=>{let name=row.dataset.name;if(!name)return;
  let on=!!(map[name]&&(now-map[name]<90000));if(on)onCount++;
  row.dataset.lastseen=map[name]||0; /* edit 98: sort + منذ كذا */
  let ls=row.querySelector('[data-lastseen-lbl]');
  if(ls)ls.textContent=on?'':agoLabel(map[name]||0,now);
  let dot=row.querySelector('[data-presence]'),lbl=row.querySelector('[data-presence-lbl]');
  if(!dot){dot=document.createElement('span');dot.dataset.presence=name;
   lbl=document.createElement('span');lbl.dataset.presenceLbl=name;
   let anchor=row.querySelector('button,b');if(anchor){anchor.before(dot,lbl)}else row.prepend(dot,lbl)}
  dot.className='presenceDot '+(on?'dotOnline':'dotOffline');
  dot.title=on?'متصل دلوقتي 🟢':'غير متصل 🔴';
  if(lbl){lbl.className='presenceLbl '+(on?'on':'off');lbl.textContent=on?'متصل':'غير متصل'}});
 let oc=document.getElementById('onlineCount');
 if(oc)oc.textContent='🟢 متصل دلوقتي: '+onCount+' من '+rows.length+' (والباقي '+(rows.length-onCount)+' غير متصل)';
 /* Edit 88: online count as a stat box beside students/messages boxes */
 let osn=document.getElementById('onlineStatNum'),oss=document.getElementById('onlineStatSub');
 if(osn)osn.textContent=onCount;
 if(oss)oss.textContent='من '+rows.length+' • '+(rows.length-onCount)+' غير متصل';
 applyAdminSort() /* edit 98: keep online-first / last-seen live every 10s */}
window.paintOnlineDots=paintOnlineDots;
setInterval(paintOnlineDots,10000);

/* ---------- points ledger (per subject, timestamped) ---------- */
let snap=null;
/* Edit 82: points audit. The old ledger double-counted across devices:
   every device seeded the same historical points under a different
   seed35-<subject>-<total> id, progress merge unioned them all, and
   periodPoints summed them -- side menu 930 (real total) vs daily
   leaderboard 1820. Fixes: (1) reconcile on first tick: drop every old
   seed entry and re-seed the unrecorded remainder ONCE under a fixed
   seed82-<subject> id (same id on every device, so merges dedupe);
   bonus remainder seeded the same way as seed82-bonus. (2) delta
   entries get deterministic ids (subject+from->to) so the same jump
   seen on two devices dedupes, and negative deltas are recorded too
   (un-marking a lecture / resetting a section must net out, not farm
   period points). (3) periodPoints caps at the real total.
   Edit 91: the reconcile dropped seed82 too and re-seeded it dated
   TODAY on every page load, so historical points counted in the DAILY
   leaderboard every day forever (daily always equalled the total).
   seed82 entries now keep their original date; only pre-82 seeds are
   dropped, and a later unrecorded remainder lands as a dated adj82.
   Delta ids also carry the day, so the same jump dedupes across
   devices that day but a genuine repeat on a later day still counts.
   Edit 94: that still leaked historical points into TODAY. A device
   first opened after Cairo midnight seeded yesterday's remainder
   dated now, and periodPoints/server added any unrecorded remainder
   (computed - recorded) to the CURRENT period -- so five students
   who had done nothing today showed 50/20/20/20/10 daily, exactly
   their totals. Baseline seed82/adj82 entries are now dated epoch
   (t=0), existing ones are re-dated on reconcile, and period sums
   count ONLY real dated delta/bonus entries in the period: no seed,
   no remainder. Historical points stay in the all-time total only. */
function snapshot(s){let o={};DATA.forEach(x=>o[x.id]=subjPoints(s,x.id));return o}
function ledgerTick(){if(!user)return;let[s,b]=B(),cur=snapshot(s);
 if(!snap){snap=cur;
  let before=JSON.stringify(b.ledger);
  let seen=new Set();b.ledger=b.ledger.filter(e=>{if(!e||seen.has(e.id))return false;seen.add(e.id);return true});
  b.ledger=b.ledger.filter(e=>!/^seed/.test(e.id||'')||/^seed82-/.test(e.id||''));
  b.ledger.forEach(e=>{if(/^(seed82|adj82)-/.test(e.id||''))e.t=0}); /* Edit 94/116: ONLY baseline seed/adj entries are epoch. Pre-115 d-/bonus- entries KEEP their original timestamps: edit 115 zeroed them and wiped genuine same-day earning (Mazen earned 1000+ after midnight) along with the leak. The server (v116 SQL) now tells them apart -- genuine earning is a continuous chain of small from->to steps spread over time, the leak is fast merge jumps -- and restores only the genuine rows. Never destroy the timestamps again. */
  let seed=(subject,total)=>{let recorded=b.ledger.filter(e=>e.subject===subject).reduce((a,e)=>a+(+e.pts||0),0);
   let missing=total-recorded;
   if(missing>0&&!b.ledger.some(e=>e.id==='seed82-'+subject))
    b.ledger.push({id:'seed82-'+subject,t:0,subject,pts:missing}); /* Edit 94: epoch-dated baseline */
   else if(missing!==0){let id='adj82-'+subject+'-'+total;
    if(!b.ledger.some(e=>e.id===id))b.ledger.push({id,t:0,subject,pts:missing})}}; /* Edit 94: epoch-dated baseline */
  DATA.forEach(x=>seed(x.id,cur[x.id]));
  seed('bonus',(s.big&&s.big.bonus)||0);
  if(JSON.stringify(b.ledger)!==before){save(s);syncLedger()}
  return}
 let changed=false,day=cairoDayKey(); /* Edit 93: fixed Cairo day, same for everyone */
 /* Edit 115: subtract the measured merge jump (server pull / other
    device) from each delta before dating anything. The merged part
    keeps its own original dated entries if they merged too; any
    unrecorded merged remainder becomes epoch baseline below. */
 let jump=window.__onyxMergeJump||{};window.__onyxMergeJump={};
 DATA.forEach(x=>{let d=cur[x.id]-(snap[x.id]||0)-(jump[x.id]||0);
  if(jump[x.id]){let recorded=b.ledger.filter(e=>e.subject===x.id).reduce((a,e)=>a+(+e.pts||0),0);
   let missing=cur[x.id]-recorded-Math.max(0,Math.min(d,1200));
   if(missing>0){let id='adj82-'+x.id+'-'+cur[x.id];
    if(!b.ledger.some(e=>e.id===id)){b.ledger.push({id,t:0,subject:x.id,pts:missing});changed=true}}}
  if(d>1200){/* Edit 114/115, cap raised in edit 132: a jump this big in
     one 4s tick is not earning (answer 10, lecture 20, one exam at
     most 60 hard x 20 = 1200 since edit 132); it is merged
     progress. Epoch baseline, never today. The merge marker above
     still subtracts measured merge jumps before this cap applies. */
   let id='adj82-'+x.id+'-'+cur[x.id];
   if(!b.ledger.some(e=>e.id===id)){b.ledger.push({id,t:0,subject:x.id,pts:d});changed=true}}
  else if(d!==0){let id='d132-'+x.id+'-'+(cur[x.id]-d)+'-'+cur[x.id]+'-'+day; /* Edit 132: dated deltas up to 1200 (one full hard exam); d115 entries (<=60) still trusted, pre-115 d- never count */
   if(!b.ledger.some(e=>e.id===id)){b.ledger.push({id,t:Date.now(),subject:x.id,pts:d});changed=true}}});
 if(jump.bonus){let recorded=b.ledger.filter(e=>e.subject==='bonus').reduce((a,e)=>a+(+e.pts||0),0);
  let missing=((s.big&&s.big.bonus)||0)-recorded;
  if(missing>0){let id='adj82-bonus-'+((s.big&&s.big.bonus)||0);
   if(!b.ledger.some(e=>e.id===id)){b.ledger.push({id,t:0,subject:'bonus',pts:missing});changed=true}}}
 snap=cur;if(changed){save(s);syncLedger()}}
setInterval(ledgerTick,4000);
async function syncLedger(){if(!user)return;
 try{let[,b]=B(),events=b.ledger.slice(-300);
  /* Edit 82: admins never synced their ledger (early return), so the
     server had no period data for them and daily always equalled the
     all-time total. Admins sync through their own RPC (v82 SQL);
     before it runs this errors harmlessly and retries next tick. */
  if(isAdmin){let aid=adminId(user),tok=localStorage.getItem('onyx_admin_token');
   if(aid&&tok)await rpc('onyx_admin_points_sync',{p_aid:aid,p_token:tok,p_events:events});
   return}
  let tok=localStorage.getItem('onyx_token');if(!tok)return;
  await rpc('onyx_points_sync',{p_name:user,p_token:tok,p_events:events})}catch(e){}}

/* ---------- back navigation: fix everywhere incl. ONYX centre ---------- */
const origNavEnter=window.navEnter;
window.navEnter=function(view,id){origNavEnter(view,id);if(lastView){lastView.view=view;lastView.id=id||''}};
window.goBack=function(){
 closeDrawer();
 let st=navStack.pop();if(!st){render();return}
 navRestoring=true;
 ({curTab,sumMode,trainMode,trainPage,bankFilter,bankPage,codePage,codeSheet,trigFilter,hideTrig,openUnit}=st);
 trainPage=trainPage||0;bankPage=bankPage||0;codePage=codePage||0;
 try{
  if(st.view==='subject')subject(st.id);
  else if(st.view==='search'){window.__sq=st.searchQ||'';showSearch()}
  else if(st.view==='admin')adminPanel();
  else if(st.view==='exams')showExams();
  else if(st.view==='big')showBigHub();
  else if(st.view&&st.view.startsWith('big-'))bigView(st.view.slice(4));
  else render();
 }finally{navRestoring=false}
 if(lastView)lastView.scroll=st.scroll||0;
 requestAnimationFrame(()=>scrollTo(0,st.scroll||0));setTimeout(()=>scrollTo(0,st.scroll||0),350);
};

/* ---------- header: hamburger where seal was, seal where theme was ---------- */
function buildHeader(){
 let theme=$q('#themeBtn'),search=$q('#searchBtn'),sealSpan=$q('#seal');
 if(theme)theme.style.display='none';               /* theme moves into drawer */
 if(search)search.style.display='none';              /* search moves into drawer */
 if(!sealSpan||$q('#onyxBurger'))return;
 let burger=document.createElement('button');burger.id='onyxBurger';burger.className='pressable';
 burger.setAttribute('aria-label','القائمة');burger.innerHTML='<i></i><i></i><i></i>';
 burger.onclick=openDrawer;
 let sealBtn=document.createElement('button');sealBtn.id='onyxSealBtn';sealBtn.className='pressable';
 sealBtn.setAttribute('aria-label','AE');sealBtn.appendChild(sealSpan.cloneNode(true));
 sealBtn.onclick=()=>{try{open('https://wa.me/'+atob(OWNER_WA),'_blank')}catch(e){}};
 sealSpan.replaceWith(burger);burger.after(sealBtn);
 /* remove yesterday's floating settings gear */
 $$q('body>button').forEach(b=>{if(b.textContent.trim()==='⚙️')b.remove()});
}
/* Edit 95: digital clock at the top-left of the header, Cairo time
   (same fixed timezone as the leaderboard periods), ticking every
   second. Appended last in the end side so it sits at the far left,
   beside the institute logo. Edit 96: 12-hour format with ص/م. */
function ensureClock(){
 let end=$q('.hside.end');if(!end||$q('#onyxClock'))return;
 let clk=document.createElement('span');clk.id='onyxClock';
 clk.title='الساعة بتوقيت مصر';clk.setAttribute('aria-label','الساعة بتوقيت مصر');
 clk.innerHTML='🕐 <span class="clkHm">--:--</span><span class="clkSec">:--</span> <span class="clkAmpm"></span>';
 end.appendChild(clk);
 let tick=()=>{let o=cairoParts(Date.now()),pad=n=>String(n).padStart(2,'0');
  let hm=clk.querySelector('.clkHm'),sec=clk.querySelector('.clkSec'),ampm=clk.querySelector('.clkAmpm');
  if(hm)hm.textContent=pad(o.hour%12||12)+':'+pad(o.minute);
  if(sec)sec.textContent=':'+pad(o.second);
  if(ampm)ampm.textContent=o.hour<12?'ص':'م'};
 tick();setInterval(tick,1000)}
const origPaintChrome=window.paintChrome;
window.paintChrome=function(){origPaintChrome();buildHeader();ensureClock();
 /* Edit 103: group button only for logged-in students, never visitors/logged-out */
 let gb=$q('.groupbtn');if(gb)gb.style.display=(user&&accountTypeOf(user)==='student')?'':'none';
 let sb=$q('#searchBtn');if(sb)sb.style.display='none';
 let hu=$q('#huser');
 if(hu&&user){try{let[,b]=B();if(b.avatar&&!hu.querySelector('img.avatarImg')){
   let img=document.createElement('img');img.className='avatarImg';img.src=b.avatar;img.alt='';hu.prepend(img)}}catch(e){}}
 paintOnlineDots();
};

/* Edit 112: visitor access is study-only. Visitors may browse subjects
   and solve bank/training/exam questions, use flashcards/plan/pomodoro/
   search/notes, and see a limited profile/account. Leaderboard, rooms,
   friends/chat, challenges, notifications, voice questions, certificates
   and points/stars displays are students-only (group already was). */
function isVisitorAccount(){return !!user&&accountTypeOf(user)!=='student'}
const VISITOR_BLOCKED_VIEWS=new Set(['leaderboard','daily','voice','friends','notifications','friendchat','room','roomchat','friend','points','cert']);
function visitorLocked(){navEnter('big-visitor-locked');paintChrome();
 app.innerHTML=head('👀 وضع الزائر')+card('🔒 دي للطلاب بس',
 `<p style="font-weight:800;line-height:1.9">انت داخل كزائر، فتقدر تشوف المواد وتحل بنك الأسئلة والتدريبات والامتحانات وتجرّب الموقع. الصدارة والغرف والأصدقاء والتحديات والتنبيهات والأسئلة الصوتية والنقط والنجوم دي للطلاب بس.</p>
  <button class="submit pressable" onclick="goHome()">🏠 ارجع للمواد</button>`)+'</section>';}
/* ---------- side drawer ---------- */
function drawerHtml(){
 let[s,b]=user?B():[{},{}];
 let item=(icon,label,fn)=>`<button class="ditem pressable" onclick="closeDrawer();${fn}"><span class="di">${icon}</span>${label}</button>`;
 return `<div id="onyxDrawerBg" onclick="closeDrawer()"></div><aside id="onyxDrawer" aria-label="القائمة الجانبية">
  <div style="display:flex;align-items:center;gap:14px">${user?avatarHtml('avatarImg'):''}
   <div><b style="font-size:19px">${user?escH(user):'أهلًا بيك 👋'}</b>${user?adminBadge(user):''}
   ${user?(isVisitorAccount()?`<div class="dim" style="font-size:13px;font-weight:800">👀 حساب زائر</div>`:`<div class="dim" style="font-size:13px;font-weight:800">⭐ ${totalPoints(s)} نقطة${starTierHtml(totalPoints(s))}</div>`):''}</div>
   <button class="pressable" style="margin-inline-start:auto;font-size:22px;background:transparent;border:0;color:inherit;cursor:pointer" onclick="closeDrawer()" aria-label="إغلاق">✕</button></div>
  ${item('🏠','الرئيسية','goHome()')}
  ${item('📝','الامتحانات','showExams()')}
  <div class="dhead">🚀 مركز ONYX</div>
  ${item('🚀','مركز ONYX كله','showBigHub()')}
  ${isVisitorAccount()?'':item('🏆','لوحة الصدارة','bigView(\'leaderboard\')')}
  ${isVisitorAccount()?'':item('🎯','تحدي اليوم','bigView(\'daily\')')}
  ${item('🃏','فلاش كاردز','bigView(\'flash\')')}
  ${item('🗓️','خطة مذاكرة','bigView(\'plan\')')}
  ${item('🍅','بومودورو','bigView(\'pomo\')')}
  ${isVisitorAccount()?'':item('🎙️','أسئلة صوتية','bigView(\'voice\')')}
  ${isVisitorAccount()?'':`<div class="dhead">👥 الأصدقاء</div>
  ${item('👥','الأصدقاء والغرف والتحديات','bigView(\'friends\')')}
  ${user?`<button class="ditem pressable" onclick="closeDrawer();bigView('notifications')"><span class="di">🔔</span>التنبيهات<span id="notifBadge" class="notifBadge${notifCount?' on':''}">${notifCount||''}</span></button>`:''}`}
  <div class="dhead">👤 حسابي</div>
  ${item('👤','ملفي وإنجازاتي','bigView(\'profile\')')}
  ${item('🖼️','الصورة الشخصية وإعدادات الحساب','bigView(\'account\')')}
  ${item('📝','ملاحظاتي','bigView(\'notes\')')}
  ${typeof isPrimary==='function'&&isPrimary()?item('🎓','شهادة إنجاز','showCertMaker()'):''}
  <div class="dhead">⚙️ الإعدادات</div>
  ${item('⚙️','الإعدادات','bigView(\'settings\')')}
  ${item('🌙','الوضع الليلي / النهاري','toggleTheme()')}
  ${item('🔍','بحث في المنهج','showSearch()')}
  ${isAdmin?item('🛠️','لوحة الإدارة','adminPanel()'):''}
  ${user?item('🚪','تسجيل الخروج','askLogout()'):''}
 </aside>`;
}
window.openDrawer=function(){let w=$q('#onyxDrawerWrap');
 if(!w){w=document.createElement('div');w.id='onyxDrawerWrap';document.body.appendChild(w)}
 w.innerHTML=drawerHtml();w.classList.add('open');refreshNotifications()};
window.closeDrawer=function(){let w=$q('#onyxDrawerWrap');if(w)w.classList.remove('open')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer()});


/* ---------- Edit 65 classic preset avatars (kept for existing choices) ----------
   Drawn as inline SVG (no external images): different skin tones, hair,
   hijab, glasses, beard, cap and colours. Stored in b.avatar as a
   data:image/svg+xml URI, so it syncs and displays everywhere a photo
   does (drawer, profile, leaderboard, certificate, print). */
const AVATAR_CLASSIC=[
 {bg:['#7c3aed','#312e81'],skin:'#f1c27d',hair:'#1f2937',style:'short',shirt:'#f59e0b'},
 {bg:['#0ea5e9','#164e63'],skin:'#8d5524',hair:'#111827',style:'curly',shirt:'#22c55e'},
 {bg:['#ec4899','#831843'],skin:'#ffdbac',hair:'#7c2d12',style:'long',shirt:'#38bdf8'},
 {bg:['#f59e0b','#92400e'],skin:'#c68642',hair:'#111827',style:'hijab',shirt:'#7c3aed',hijab:'#f8fafc'},
 {bg:['#22c55e','#14532d'],skin:'#e0ac69',hair:'#374151',style:'short',shirt:'#ef4444',glasses:1},
 {bg:['#6366f1','#1e1b4b'],skin:'#5c3836',hair:'#000000',style:'bun',shirt:'#facc15'},
 {bg:['#14b8a6','#134e4a'],skin:'#f1c27d',hair:'#92400e',style:'spiky',shirt:'#ffffff'},
 {bg:['#e11d48','#4c0519'],skin:'#ffdbac',hair:'#111827',style:'ponytail',shirt:'#a78bfa'},
 {bg:['#334155','#020617'],skin:'#c68642',hair:'#111827',style:'short',shirt:'#0ea5e9',beard:1},
 {bg:['#a855f7','#581c87'],skin:'#8d5524',hair:'#1f2937',style:'hijab',shirt:'#f59e0b',hijab:'#312e81'},
 {bg:['#f97316','#7c2d12'],skin:'#e0ac69',hair:'#78350f',style:'curly',shirt:'#164e63',glasses:1},
 {bg:['#06b6d4','#155e75'],skin:'#ffdbac',hair:'#f59e0b',style:'long',shirt:'#e11d48'},
 {bg:['#84cc16','#365314'],skin:'#5c3836',hair:'#111827',style:'cap',shirt:'#f8fafc',cap:'#dc2626'},
 {bg:['#d946ef','#701a75'],skin:'#f1c27d',hair:'#4a044e',style:'bun',shirt:'#14b8a6'},
 {bg:['#64748b','#0f172a'],skin:'#c68642',hair:'#9ca3af',style:'bald',shirt:'#7c3aed',beard:1,glasses:1}
];
function avatarClassic(i){let a=AVATAR_CLASSIC[i];if(!a)return'';
 let hair='';
 if(a.style==='short')hair=`<path d="M68 112c-4-48 24-74 60-74s64 26 60 74c-10-30-24-42-60-42s-50 12-60 42z" fill="${a.hair}"/>`;
 else if(a.style==='curly')hair=[78,102,128,154,178].map(x=>`<circle cx="${x}" cy="${x===128?48:62}" r="26" fill="${a.hair}"/>`).join('')+`<path d="M66 104c0-38 28-58 62-58s62 20 62 58c-16-24-34-32-62-32s-46 8-62 32z" fill="${a.hair}"/>`;
 else if(a.style==='long')hair=`<path d="M58 218V112c0-48 30-78 70-78s70 30 70 78v106h-34V118c0-30-14-46-36-46s-36 16-36 46v100z" fill="${a.hair}"/>`;
 else if(a.style==='ponytail')hair=`<path d="M66 116c-4-50 26-80 62-80s66 30 62 80c-12-32-28-44-62-44s-50 12-62 44z" fill="${a.hair}"/><path d="M184 62c34 22 36 78 14 118-16-34-20-78-14-118z" fill="${a.hair}"/>`;
 else if(a.style==='bun')hair=`<circle cx="128" cy="34" r="26" fill="${a.hair}"/><path d="M66 114c-2-48 26-76 62-76s64 28 62 76c-12-30-28-42-62-42s-50 12-62 42z" fill="${a.hair}"/>`;
 else if(a.style==='spiky')hair=`<path d="M64 108l12-48 20 28 14-44 22 34 18-40 20 42 18-24 6 52c-18-24-38-34-66-34s-48 10-64 34z" fill="${a.hair}"/>`;
 else if(a.style==='hijab')hair=`<path d="M48 232V118c0-54 34-88 80-88s80 34 80 88v114h-38V122c0-34-16-54-42-54s-42 20-42 54v110z" fill="${a.hijab}"/>`;
 else if(a.style==='cap')hair=`<path d="M62 96c4-38 30-58 66-58s62 20 66 58z" fill="${a.cap}"/><path d="M48 98h160c10 0 14 14 4 18H44c-10-4-6-18 4-18z" fill="${a.cap}"/>`;
 let beard=a.beard?`<path d="M78 142c4 44 24 66 50 66s46-22 50-66c-12 22-28 32-50 32s-38-10-50-32z" fill="${a.hair}" opacity=".92"/>`:'';
 let glasses=a.glasses?`<g fill="none" stroke="#111827" stroke-width="6"><circle cx="102" cy="126" r="20"/><circle cx="154" cy="126" r="20"/><path d="M122 126h12M82 122l-14-6M174 122l14-6"/></g>`:'';
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.bg[0]}"/><stop offset="1" stop-color="${a.bg[1]}"/></linearGradient></defs><rect width="256" height="256" fill="url(#g)"/><circle cx="42" cy="42" r="5" fill="#fff" opacity=".55"/><circle cx="216" cy="58" r="7" fill="#fff" opacity=".4"/><circle cx="202" cy="202" r="4" fill="#fff" opacity=".5"/><path d="M28 256c8-48 46-72 100-72s92 24 100 72z" fill="${a.shirt}"/><path d="M104 176h48l-24 30z" fill="#fff" opacity=".85"/><rect x="112" y="158" width="32" height="38" rx="12" fill="${a.skin}"/><circle cx="66" cy="128" r="13" fill="${a.skin}"/><circle cx="190" cy="128" r="13" fill="${a.skin}"/><ellipse cx="128" cy="122" rx="62" ry="70" fill="${a.skin}"/>${hair}${beard}<circle cx="102" cy="126" r="6" fill="#111827"/><circle cx="154" cy="126" r="6" fill="#111827"/><path d="M88 108q14-8 28 0M140 108q14-8 28 0" fill="none" stroke="#111827" stroke-width="5" stroke-linecap="round"/><path d="M128 132q-6 16 4 20" fill="none" stroke="#00000055" stroke-width="5" stroke-linecap="round"/><path d="M106 164q22 18 44 0" fill="none" stroke="#7f1d1d" stroke-width="7" stroke-linecap="round"/><circle cx="84" cy="152" r="10" fill="#fb7185" opacity=".45"/><circle cx="172" cy="152" r="10" fill="#fb7185" opacity=".45"/>${glasses}</svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}

/* ---------- Edit 69: 15 avatars in each of five styles ----------
   Anime, glossy 3D cartoon, pixel art, animals and ONYX symbols:
   75 new choices, all drawn as inline SVG (no external images), plus
   the 15 classic Edit-65 avatars kept so existing choices remain
   selectable. Stored in b.avatar as a data:image/svg+xml URI, so a
   chosen avatar syncs and displays everywhere a photo does. */
const AV_BG=[['#7c3aed','#312e81'],['#0ea5e9','#164e63'],['#ec4899','#831843'],['#f59e0b','#92400e'],['#22c55e','#14532d'],['#6366f1','#1e1b4b'],['#14b8a6','#134e4a'],['#e11d48','#4c0519'],['#334155','#020617'],['#a855f7','#581c87'],['#f97316','#7c2d12'],['#06b6d4','#155e75'],['#84cc16','#365314'],['#d946ef','#701a75'],['#facc15','#854d0e']];
function avSvg(inner,i){let b=AV_BG[i%15];return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b[0]}"/><stop offset="1" stop-color="${b[1]}"/></linearGradient><radialGradient id="r" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs><rect width="256" height="256" fill="url(#g)"/><circle cx="38" cy="40" r="5" fill="#fff" opacity=".6"/><circle cx="218" cy="56" r="7" fill="#fff" opacity=".45"/><circle cx="204" cy="208" r="4" fill="#fff" opacity=".5"/>${inner}</svg>`)}
const ANIME_HAIR=['#2563eb','#ec4899','#7c3aed','#111827','#f59e0b','#dc2626','#06b6d4','#f8fafc','#22c55e','#92400e','#f472b6','#312e81','#eab308','#0f766e','#991b1b'];
const AV_SKIN=['#ffdbac','#f1c27d','#e0ac69','#c68642','#8d5524'];
function avatarAnime(i){let h=ANIME_HAIR[i],skin=AV_SKIN[i%5],eye=['#2563eb','#7c3aed','#059669','#dc2626','#d97706'][i%5],st=i%5;
 let back=st===1||st===3?`<path d="M52 236V112c0-52 32-84 76-84s76 32 76 84v124h-36V120c0-34-16-52-40-52s-40 18-40 52v116z" fill="${h}"/>`:'';
 let top=st===0?`<path d="M58 116l10-58 24 30 12-52 24 40 20-46 20 48 22-28 8 66c-18-30-40-42-70-42s-52 12-70 42z" fill="${h}"/>`
  :st===2?`<circle cx="128" cy="34" r="27" fill="${h}"/><path d="M60 118c-2-52 28-82 68-82s70 30 68 82c-14-34-34-46-68-46s-54 12-68 46z" fill="${h}"/>`
  :st===4?`<path d="M58 120c-4-56 28-88 70-88s74 32 70 88l-22-34-16 24-18-34-20 30-18-32-20 28-12-20z" fill="${h}"/>`
  :`<path d="M58 120c-2-54 30-86 70-86s72 32 70 86c-16-36-38-50-70-50s-54 14-70 50z" fill="${h}"/><path d="M72 92l18 34 14-30 16 28 16-32 16 30 14-28 18 30 8-38c-18-20-40-28-64-28s-46 10-56 34z" fill="${h}"/>`;
 let acc=i%5===0?`<path d="M70 58L58 18l38 24zM186 58l12-40-38 24z" fill="${h}"/><path d="M72 48L66 30l18 12zM184 48l6-18-18 12z" fill="#fbcfe8"/>`
  :i%5===1?`<circle cx="184" cy="62" r="17" fill="#facc15"/><circle cx="184" cy="62" r="7" fill="#fff7cc"/>`
  :i%5===2?`<g fill="none" stroke="#111827" stroke-width="6"><rect x="76" y="112" width="42" height="34" rx="12"/><rect x="138" y="112" width="42" height="34" rx="12"/><path d="M118 124h20"/></g>`
  :i%5===3?`<path d="M58 128c-8-58 24-96 70-96s78 38 70 96" fill="none" stroke="#111827" stroke-width="13"/><rect x="42" y="118" width="30" height="52" rx="14" fill="#111827"/><rect x="184" y="118" width="30" height="52" rx="14" fill="#111827"/><circle cx="57" cy="144" r="8" fill="#facc15"/><circle cx="199" cy="144" r="8" fill="#facc15"/>`
  :`<path d="M164 48l34-20-4 38 30 14-36 12-6 34-18-32-36 6 24-28-20-30 34 12z" fill="#facc15"/>`;
 let mouth=i%3===0?`<path d="M112 174q16 14 32 0" fill="none" stroke="#9f1239" stroke-width="6" stroke-linecap="round"/>`:i%3===1?`<ellipse cx="128" cy="176" rx="10" ry="13" fill="#9f1239"/>`:`<path d="M110 172q18 20 36 0q-4 20-18 20t-18-20z" fill="#fff" stroke="#9f1239" stroke-width="4"/>`;
 return avSvg(`${back}<path d="M30 256c8-46 44-68 98-68s90 22 98 68z" fill="${['#111827','#f8fafc','#7c3aed','#0ea5e9','#e11d48'][i%5]}"/><path d="M104 184h48l-24 28z" fill="#facc15"/><rect x="112" y="162" width="32" height="36" rx="12" fill="${skin}"/><ellipse cx="128" cy="126" rx="64" ry="72" fill="${skin}"/>${top}<ellipse cx="98" cy="132" rx="13" ry="19" fill="#fff"/><ellipse cx="158" cy="132" rx="13" ry="19" fill="#fff"/><ellipse cx="98" cy="134" rx="8" ry="15" fill="${eye}"/><ellipse cx="158" cy="134" rx="8" ry="15" fill="${eye}"/><circle cx="98" cy="138" r="4" fill="#111827"/><circle cx="158" cy="138" r="4" fill="#111827"/><circle cx="94" cy="126" r="4" fill="#fff"/><circle cx="154" cy="126" r="4" fill="#fff"/><path d="M82 116q16-10 32-2M142 114q16-8 32 2" fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round"/><circle cx="78" cy="160" r="12" fill="#fb7185" opacity=".55"/><circle cx="178" cy="160" r="12" fill="#fb7185" opacity=".55"/>${mouth}${acc}`,i)}
function avatar3d(i){let skin=AV_SKIN[(i+2)%5],hair=ANIME_HAIR[(i*4)%15],shirt=['#ef4444','#2563eb','#22c55e','#f59e0b','#a855f7'][i%5];
 let top=i%5===0?`<path d="M54 104c6-46 36-70 74-70s68 24 74 70z" fill="${hair}"/><path d="M38 106h180c12 0 16 16 4 20H34c-12-4-8-20 4-20z" fill="${hair}"/>`
  :i%5===1?`<path d="M56 112c0-48 32-78 72-78s72 30 72 78c-18-28-40-40-72-40s-54 12-72 40z" fill="${hair}"/><circle cx="128" cy="42" r="24" fill="${hair}"/>`
  :i%5===2?`<path d="M52 118l14-52 24 28 16-48 24 38 20-42 22 44 20-24 12 56c-20-28-44-40-76-40s-56 12-76 40z" fill="${hair}"/>`
  :i%5===3?`<path d="M50 230V116c0-52 34-84 78-84s78 32 78 84v114h-36V122c0-34-16-52-42-52s-42 18-42 52v108z" fill="${hair}"/>`
  :`<path d="M58 112c2-46 32-72 70-72s68 26 70 72c-16-30-38-42-70-42s-54 12-70 42z" fill="${hair}"/>`;
 let eyes=i%4===0?`<g><rect x="66" y="116" width="52" height="34" rx="16" fill="#111827"/><rect x="138" y="116" width="52" height="34" rx="16" fill="#111827"/><path d="M118 128h20" stroke="#111827" stroke-width="8"/><path d="M76 124l24 16M148 124l24 16" stroke="#fff" stroke-width="6" opacity=".65"/></g>`
  :`<ellipse cx="98" cy="130" rx="11" ry="15" fill="#111827"/><ellipse cx="158" cy="130" rx="11" ry="15" fill="#111827"/><circle cx="94" cy="124" r="4" fill="#fff"/><circle cx="154" cy="124" r="4" fill="#fff"/>`;
 let mouth=i%3===0?`<path d="M104 168q24 24 48 0q-4 28-24 28t-24-28z" fill="#fff" stroke="#9f1239" stroke-width="5"/>`:i%3===1?`<path d="M106 172q22 18 44 0" fill="none" stroke="#9f1239" stroke-width="8" stroke-linecap="round"/>`:`<ellipse cx="128" cy="176" rx="14" ry="17" fill="#9f1239"/><ellipse cx="128" cy="184" rx="9" ry="7" fill="#fb7185"/>`;
 return avSvg(`<ellipse cx="128" cy="238" rx="82" ry="14" fill="#000" opacity=".22"/><path d="M28 256c8-50 46-74 100-74s92 24 100 74z" fill="${shirt}"/><ellipse cx="82" cy="218" rx="34" ry="16" fill="#fff" opacity=".25"/><rect x="110" y="162" width="36" height="40" rx="14" fill="${skin}"/><circle cx="58" cy="132" r="16" fill="${skin}"/><circle cx="198" cy="132" r="16" fill="${skin}"/><ellipse cx="128" cy="126" rx="72" ry="76" fill="${skin}"/><ellipse cx="128" cy="126" rx="72" ry="76" fill="url(#r)"/>${top}${eyes}<path d="M82 108q16-9 32 0M142 108q16-9 32 0" fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round"/><ellipse cx="128" cy="150" rx="9" ry="13" fill="#000" opacity=".12"/><circle cx="78" cy="158" r="14" fill="#fb7185" opacity=".5"/><circle cx="178" cy="158" r="14" fill="#fb7185" opacity=".5"/>${mouth}<ellipse cx="88" cy="76" rx="34" ry="18" fill="#fff" opacity=".28" transform="rotate(-18 88 76)"/>`,i+3)}
const PIXEL_MAPS=[
['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'],
['00011111000','01111111110','11111111111','11011011011','11111111111','01111111110','00101110100','00010001000'],
['01110001110','11111011111','11111111111','01111111110','00111111100','00011111000','00001110000','00000100000'],
['10000000001','11000000011','11100000111','11110001111','11111011111','11111111111','01111111110','00111111100'],
['00111111100','01111111110','11011011011','11111111111','11101110111','01111111110','00110001100','01100000110']];
function avatarPixel(i){let map=PIXEL_MAPS[i%5],pal=[['#facc15','#111827','#fff'],['#22c55e','#052e16','#bbf7d0'],['#ec4899','#500724','#fff'],['#38bdf8','#082f49','#e0f2fe'],['#a78bfa','#2e1065','#ede9fe']][Math.floor(i/5)%5];
 let cells='';map.forEach((row,y)=>{[...row].forEach((c,x)=>{if(c==='1'){let eye=(y===3&&(x===3||x===7));cells+=`<rect x="${26+x*19}" y="${42+y*21}" width="19" height="21" fill="${eye?pal[1]:pal[0]}"/>`}})});
 let deco=i%3===0?`<rect x="34" y="34" width="14" height="14" fill="${pal[2]}"/><rect x="208" y="34" width="14" height="14" fill="${pal[2]}"/><rect x="34" y="208" width="14" height="14" fill="${pal[2]}"/><rect x="208" y="208" width="14" height="14" fill="${pal[2]}"/>`:i%3===1?`<path d="M128 18l8 18 18 2-14 12 4 18-16-10-16 10 4-18-14-12 18-2z" fill="${pal[2]}"/>`:`<rect x="112" y="18" width="32" height="14" fill="${pal[2]}"/><rect x="121" y="32" width="14" height="18" fill="${pal[2]}"/>`;
 return avSvg(`<g shape-rendering="crispEdges">${deco}${cells}<rect x="83" y="190" width="19" height="21" fill="${pal[0]}"/><rect x="154" y="190" width="19" height="21" fill="${pal[0]}"/></g>`,i+6)}
const ANIMALS=[['ثعلب','#f97316','pointy','#fff7ed'],['قطة','#64748b','pointy','#f8fafc'],['باندا','#f8fafc','round','#111827'],['بومة','#92400e','tuft','#fef3c7'],['أرنب','#e2e8f0','long','#fbcfe8'],['دب','#92400e','round','#fde68a'],['ضفدع','#22c55e','eyes','#dcfce7'],['بطريق','#1e293b','none','#f8fafc'],['أسد','#f59e0b','mane','#fef3c7'],['نمر','#fb923c','pointy','#fff7ed'],['كوالا','#94a3b8','fluffy','#f1f5f9'],['كلب','#b45309','floppy','#fef3c7'],['قرد','#a16207','round','#fde68a'],['فيل','#94a3b8','big','#e2e8f0'],['زرافة','#facc15','horns','#fef9c3']];
function avatarAnimal(i){let[name,base,ear,muzzle]=ANIMALS[i],dark='#111827';
 let ears=ear==='pointy'?`<path d="M66 78L52 24l52 34zM190 78l14-54-52 34z" fill="${base}"/><path d="M68 64L62 38l26 18zM188 64l6-26-26 18z" fill="#fbcfe8"/>`
  :ear==='round'?`<circle cx="66" cy="66" r="30" fill="${i===2?dark:base}"/><circle cx="190" cy="66" r="30" fill="${i===2?dark:base}"/><circle cx="66" cy="66" r="15" fill="${muzzle}"/><circle cx="190" cy="66" r="15" fill="${muzzle}"/>`
  :ear==='long'?`<ellipse cx="82" cy="52" rx="22" ry="52" fill="${base}" transform="rotate(-12 82 52)"/><ellipse cx="174" cy="52" rx="22" ry="52" fill="${base}" transform="rotate(12 174 52)"/><ellipse cx="82" cy="54" rx="10" ry="36" fill="#fbcfe8" transform="rotate(-12 82 54)"/><ellipse cx="174" cy="54" rx="10" ry="36" fill="#fbcfe8" transform="rotate(12 174 54)"/>`
  :ear==='tuft'?`<path d="M64 76L54 28l44 30zM192 76l10-48-44 30z" fill="${base}"/>`
  :ear==='eyes'?`<circle cx="82" cy="58" r="27" fill="${base}"/><circle cx="174" cy="58" r="27" fill="${base}"/><circle cx="82" cy="58" r="17" fill="#fff"/><circle cx="174" cy="58" r="17" fill="#fff"/><circle cx="82" cy="60" r="8" fill="${dark}"/><circle cx="174" cy="60" r="8" fill="${dark}"/>`
  :ear==='mane'?`<circle cx="128" cy="128" r="104" fill="#b45309"/><circle cx="128" cy="128" r="104" fill="none" stroke="#92400e" stroke-width="18" stroke-dasharray="18 14"/>`
  :ear==='fluffy'?`<circle cx="58" cy="92" r="38" fill="${base}"/><circle cx="198" cy="92" r="38" fill="${base}"/><circle cx="58" cy="92" r="22" fill="#e2e8f0"/><circle cx="198" cy="92" r="22" fill="#e2e8f0"/>`
  :ear==='floppy'?`<ellipse cx="54" cy="126" rx="28" ry="62" fill="#78350f" transform="rotate(14 54 126)"/><ellipse cx="202" cy="126" rx="28" ry="62" fill="#78350f" transform="rotate(-14 202 126)"/>`
  :ear==='big'?`<ellipse cx="52" cy="132" rx="42" ry="66" fill="${base}"/><ellipse cx="204" cy="132" rx="42" ry="66" fill="${base}"/><ellipse cx="56" cy="132" rx="24" ry="46" fill="#fbcfe8"/><ellipse cx="200" cy="132" rx="24" ry="46" fill="#fbcfe8"/>`
  :ear==='horns'?`<path d="M88 62V24M168 62V24" stroke="#92400e" stroke-width="13" stroke-linecap="round"/><circle cx="88" cy="22" r="15" fill="#92400e"/><circle cx="168" cy="22" r="15" fill="#92400e"/><ellipse cx="62" cy="82" rx="24" ry="15" fill="${base}" transform="rotate(-28 62 82)"/><ellipse cx="194" cy="82" rx="24" ry="15" fill="${base}" transform="rotate(28 194 82)"/>`:'';
 let marks=i===9?`<path d="M82 66l10 24M128 58v28M174 66l-10 24M58 128h30M168 128h30" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>`
  :i===14?`<circle cx="82" cy="104" r="17" fill="#d97706" opacity=".65"/><circle cx="176" cy="92" r="13" fill="#d97706" opacity=".65"/><circle cx="168" cy="176" r="18" fill="#d97706" opacity=".5"/>`
  :i===2?`<ellipse cx="94" cy="122" rx="24" ry="30" fill="${dark}" transform="rotate(-18 94 122)"/><ellipse cx="162" cy="122" rx="24" ry="30" fill="${dark}" transform="rotate(18 162 122)"/>`
  :i===3?`<circle cx="94" cy="124" r="34" fill="${muzzle}"/><circle cx="162" cy="124" r="34" fill="${muzzle}"/>`:'';
 let nose=i===13?`<path d="M116 150c0 48-8 70-28 82" fill="none" stroke="${base}" stroke-width="34" stroke-linecap="round"/>`
  :i===7?`<path d="M108 146h40l-20 24z" fill="#f59e0b"/>`
  :i===3?`<path d="M112 150h32l-16 24z" fill="#f59e0b"/>`
  :`<ellipse cx="128" cy="158" rx="17" ry="12" fill="${i===6?'#166534':'#111827'}"/><path d="M128 170v12M128 182q-14 14-30 4M128 182q14 14 30 4" fill="none" stroke="#111827" stroke-width="6" stroke-linecap="round"/>`;
 let eyes=ear==='eyes'?'':`<circle cx="94" cy="124" r="10" fill="${dark}"/><circle cx="162" cy="124" r="10" fill="${dark}"/><circle cx="90" cy="120" r="3.5" fill="#fff"/><circle cx="158" cy="120" r="3.5" fill="#fff"/>`;
 return avSvg(`${ears}<ellipse cx="128" cy="140" rx="82" ry="78" fill="${base}"/><ellipse cx="128" cy="140" rx="82" ry="78" fill="url(#r)"/>${marks}${eyes}<ellipse cx="128" cy="176" rx="46" ry="36" fill="${muzzle}" opacity="${i===7?.95:.82}"/>${nose}<circle cx="72" cy="164" r="11" fill="#fb7185" opacity=".45"/><circle cx="184" cy="164" r="11" fill="#fb7185" opacity=".45"/>`,i+9)}
const ONYX_SYMBOLS=['◆','✦','♛','⚡','☾','★','⬢','♞','✚','♜','☀','♠','⬣','✧','♟'];
function avatarOnyx(i){let sym=ONYX_SYMBOLS[i],gold=['#facc15','#f59e0b','#fde68a','#d97706','#fef08a'][i%5],shape=i%3;
 let gem=shape===0?`<path d="M128 28l72 58-72 142L56 86z" fill="#111827" stroke="${gold}" stroke-width="7"/><path d="M56 86h144M128 28L92 86l36 142 36-142zM92 86h72" fill="none" stroke="${gold}" stroke-width="4" opacity=".75"/>`
  :shape===1?`<circle cx="128" cy="128" r="96" fill="#111827" stroke="${gold}" stroke-width="8"/><circle cx="128" cy="128" r="76" fill="none" stroke="${gold}" stroke-width="3" stroke-dasharray="8 10" opacity=".8"/>`
  :`<path d="M128 24l90 52v104l-90 52-90-52V76z" fill="#111827" stroke="${gold}" stroke-width="8"/><path d="M128 48l68 40v80l-68 40-68-40V88z" fill="none" stroke="${gold}" stroke-width="3" opacity=".75"/>`;
 return avSvg(`${gem}<text x="128" y="154" text-anchor="middle" font-family="Arial,sans-serif" font-size="76" font-weight="900" fill="${gold}">${sym}</text><text x="128" y="204" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="900" letter-spacing="5" fill="#f8fafc">ONYX</text>`,i+12)}
const AVATAR_GROUPS=[
 {id:'anime',label:'🧑‍🎤 أنمي',make:avatarAnime},
 {id:'cartoon3d',label:'😎 كرتون 3D',make:avatar3d},
 {id:'pixel',label:'👾 بيكسل',make:avatarPixel},
 {id:'animals',label:'🦊 حيوانات لطيفة',make:avatarAnimal},
 {id:'onyx',label:'◆ رموز ONYX الذهبية',make:avatarOnyx},
 {id:'classic',label:'👤 الكلاسيك',make:avatarClassic}
];
function avatarPreset(kind,i){let g=AVATAR_GROUPS.find(x=>x.id===kind);return g?g.make(i):''}
function avatarPickerHtml(step){let cur='';try{cur=B()[1].avatar||''}catch(e){}
 return AVATAR_GROUPS.map((g,gi)=>{
  let items=Array.from({length:15},(_,i)=>{let src=g.make(i),sel=cur===src;
   let title=g.id==='animals'?ANIMALS[i][0]:g.label.replace(/^[^ ]+ /,'')+' '+(i+1);
   return `<button type="button" class="pressable" title="${title}" aria-label="اختيار أفاتار ${title}" onclick="chooseAvatar('${g.id}',${i},${step?'true':'false'})" style="padding:3px;border-radius:50%;border:3px solid ${sel?'var(--gold)':'transparent'};background:${sel?'var(--gold)':'transparent'};cursor:pointer;line-height:0"><img loading="lazy" src="${src}" alt="" style="width:100%;aspect-ratio:1;border-radius:50%;display:block"></button>`}).join('');
  let hasSel=Array.from({length:15},(_,i)=>g.make(i)).includes(cur);
  return `<details ${gi===0||hasSel?'open':''} style="margin:12px 0;text-align:right"><summary class="pill pressable" style="cursor:pointer;font-weight:900;padding:10px 16px">${g.label} — 15 أفاتار</summary><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:14px 0" role="group" aria-label="${g.label}">${items}</div></details>`}).join('')}
window.chooseAvatar=function(kind,i,step){let[s,b]=B();b.avatar=avatarPreset(kind,i);b.avatarPrompted=true;save(s);paintChrome();
 if(step){closeAvatarStep();render()}else bigView('account')};

/* ---------- profile picture ---------- */
function closeAvatarStep(){let w=$q('#avatarStep');if(w)w.remove()}
window.skipAvatarStep=function(){let[s,b]=B();b.avatarPrompted=true;save(s);closeAvatarStep()};
/* Edit 42: optional step shown once right after registration (login()
   calls it only for a brand-new account). Skip is a first-class choice:
   backdrop tap = skip, and it never asks again (avatarPrompted syncs
   with progress). Picture can be added later from account settings. */
window.avatarStep=function(){if(!user||$q('#avatarStep'))return;let[,b]=B();
 if(b.avatar||b.avatarPrompted)return;
 let w=document.createElement('div');w.id='avatarStep';w.setAttribute('role','dialog');w.setAttribute('aria-label','إضافة صورة شخصية اختيارية');
 w.style.cssText='position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,5,20,.6);backdrop-filter:blur(3px)';
 w.innerHTML=`<section class="glass anim-pop" style="max-width:560px;width:100%;padding:26px;max-height:92vh;overflow:auto;text-align:center;border-radius:24px">
  <div style="font-size:64px;line-height:1">🖼️</div>
  <h2 style="margin:12px 0 6px;font-size:24px;font-weight:900">أهلًا بيك في ONYX 🎉</h2>
  <p style="margin:0;font-weight:800">تحب تضيف صورة شخصية لحسابك؟ اختار أفاتار جاهز أو ارفع صورتك</p>${avatarPickerHtml(true)}
  <p class="dim" style="font-size:14px">اختيارية تمامًا — هتظهر في القائمة وملفك ولوحة الصدارة، وتقدر تضيفها أو تغيّرها في أي وقت من إعدادات الحساب.</p>
  <label class="submit pressable" style="display:block;cursor:pointer;margin-top:16px">📷 اختار صورة
   <input type="file" accept="image/*" style="display:none" onchange="pickAvatar(this,true)"></label>
  <button type="button" class="pill pressable" style="margin-top:12px;padding:12px 28px;font-weight:900" onclick="skipAvatarStep()">تخطي دلوقتي ⏭️</button>
 </section>`;
 w.addEventListener('click',e=>{if(e.target===w)skipAvatarStep()});
 document.body.appendChild(w)};
window.pickAvatar=function(input,step){let f=input.files&&input.files[0];if(!f)return;
 let img=new Image(),url=URL.createObjectURL(f);
 img.onload=()=>{let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d');
  let m=Math.min(img.width,img.height);x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,256,256);
  let[s,b]=B();b.avatar=c.toDataURL('image/jpeg',.82);b.avatarPrompted=true;save(s);URL.revokeObjectURL(url);
  paintChrome();if(step){closeAvatarStep();render()}else{bigView('account');alert('اتحطت صورتك الشخصية ✅')}};
 img.onerror=()=>{URL.revokeObjectURL(url);alert('الصورة دي ما اتقرتش، جرّب صورة تانية 📷')};
 img.src=url};
window.removeAvatar=function(){let[s,b]=B();b.avatar=null;save(s);paintChrome();bigView('account')};

/* ---------- bigView overrides ---------- */
const origBigView=window.bigView;
let lbSubject='all',lbPeriod='daily',flashSub='all',flashIdx=0,flashFlipped=false,flashDeck=[];
let lbPage=0,roomLbPage=0,lbCache=[],roomLbCache=[];const LB_PAGE=10; /* Edit 54: 10 per page */
window.lbSet=function(k,v){if(k==='s')lbSubject=v;else lbPeriod=v;lbPage=0;bigView('leaderboard')};
/* Edit 93: leaderboard periods run on ONE fixed clock for everyone --
   Africa/Cairo (Egypt) time -- never the device timezone. A device set
   to another zone used to start its "day" at a different instant than
   the rest of the cohort (after Cairo midnight the daily board still
   showed yesterday's points). Daily = 00:00 Cairo, weekly = Friday
   00:00 Cairo to Friday, monthly = 25th 00:00 Cairo each month (edit 149), DST-aware via Intl. Ledger
   entries carry epoch timestamps and the server gets this same instant
   as p_from, so local and central rankings cut at the identical
   moment for every student. No SQL change needed. */
const CAIRO_TZ='Africa/Cairo';
function cairoParts(t){let o={};
 new Intl.DateTimeFormat('en-CA',{timeZone:CAIRO_TZ,year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
  .formatToParts(new Date(t)).forEach(x=>o[x.type]=+x.value);return o}
function cairoDayKey(t){let o=cairoParts(t==null?Date.now():t);
 return o.year+'-'+String(o.month).padStart(2,'0')+'-'+String(o.day).padStart(2,'0')}
function cairoMidnight(y,m,d){
 /* First instant of that Cairo calendar day. Binary search on the
    Cairo day key (monotonic in time) instead of offset arithmetic:
    on the spring DST day Cairo midnight is skipped (00:00 -> 01:00),
    and offset iteration lands an hour early, inside the previous day. */
 let target=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 let lo=Date.UTC(y,m-1,d)-14*3600e3,hi=Date.UTC(y,m-1,d)+14*3600e3;
 while(hi-lo>1000){let mid=lo+Math.floor((hi-lo)/2000)*1000;
  if(cairoDayKey(mid)<target)lo=mid;else hi=mid}
 return hi}
function periodStart(p){let o=cairoParts(Date.now());
 if(p==='daily')return cairoMidnight(o.year,o.month,o.day);
 let start;
 if(p==='weekly'){let dow=(new Date(Date.UTC(o.year,o.month-1,o.day)).getUTCDay()+2)%7; /* Edit 149: Friday 00:00 Cairo to Friday */
  let fri=new Date(Date.UTC(o.year,o.month-1,o.day-dow));
  start=cairoMidnight(fri.getUTCFullYear(),fri.getUTCMonth()+1,fri.getUTCDate())}
 else{ /* Edit 149: monthly renews on the 25th 00:00 Cairo each month */
  if(o.day>=25)start=cairoMidnight(o.year,o.month,25);
  else{let prev=new Date(Date.UTC(o.year,o.month-2,25));
   start=cairoMidnight(prev.getUTCFullYear(),prev.getUTCMonth()+1,25)}}
 /* Edit 150: the FIRST weekly/monthly period contains launch day
    (Thu 2026-12-24). The seeded 25th baseline equalled the 26th
    baseline for every account (reconstructed Friday daily board was
    zero), so starting at Fri 25th silently dropped every point earned
    Thu+Fri (Ziad 1410 of 8780). Starting this first period at launch
    midnight makes weekly/monthly equal the real total for everyone;
    from Fri 2027-01-01 / 25 Jan the exact midnight baselines apply. */
 if(start===cairoMidnight(2026,12,25))return cairoMidnight(2026,12,24);
 return start}
/* Edit 35: internal localStorage keys (onyx_code_draft_<n> code drafts etc.)
   are not students, and known test accounts never appear in rankings. */
const LB_INTERNAL=new Set(['user','users','token','admin_token','feedback','reset_codes','user_dates','pinned_msgs','dismissed_build','device_accounts','presence','theme','build','group_announce_seen']);
const isTestName=n=>/^(code_draft(_\d+)?|reemtest|test|tester|demo|طالب تجريبي)$/i.test(String(n||'').trim());
function localAccountNames(){
 let names=new Set([user,...deviceAccounts()]);
 Object.keys(localStorage).forEach(k=>{
  if(!k.startsWith('onyx_')||k.startsWith('onyx_backup_')||k.startsWith('onyx_code_draft_'))return;
  let name=k.slice(5);if(LB_INTERNAL.has(name)||isTestName(name))return;
  let d=null;try{d=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
  if(d&&typeof d==='object'&&(d.ans||d.done||d.exams||d.big))names.add(name)});
 return [...names].filter(n=>n&&!isTestName(n))}
/* Period points for one progress object. Edit 94: ONLY real dated
   entries inside the period count. Baseline seed82/adj82 entries and
   any unrecorded remainder (computed - recorded) are historical --
   they belong to the all-time total, never to today/this week/this
   month (before this, opening the site after midnight put yesterday's
   points on today's board). Edit 82 cap still applies. */
const isBaselineEntry=e=>{let id=(e&&e.id)||'';return !(/^(d115|bonus115)-/.test(id)&&+e.pts<=60)&&!(/^d132-/.test(id)&&+e.pts<=1200)}; /* Edit 115/132: only trusted dated entries count in periods (d115 <=60, d132 <=1200 = one exam); everything older/bigger is baseline */
function periodPoints(d,from){
 /* Edit 117: weekly/monthly showed 0 (or far under the total) for
    accounts whose points sit in the epoch baseline (seed82/adj82 and
    pre-115 rows the server could not date). Every point on the site
    was earned after launch (2026-12-24), inside the current week and
    month, so a period that starts at or before launch contains ALL
    points: return the real total. Daily periods after launch day
    still count only real dated entries, so yesterday never leaks
    into today; next week / next month start after launch and the
    baseline falls out by itself. Server mirrors this in v117 SQL. */
 if(from<=Date.UTC(2026,11,23,22,0))return lbSubject==='all'?totalPoints(d):subjPoints(d,lbSubject);
 let led=(d.big&&d.big.ledger)||[],subjects=lbSubject==='all'?DATA.map(x=>x.id):[lbSubject],pts=0;
 let seen=new Set();led=led.filter(e=>{if(!e||seen.has(e.id))return false;seen.add(e.id);return true});
 subjects.forEach(id=>{
  let inPeriod=led.filter(e=>e.t>=from&&e.subject===id&&!isBaselineEntry(e)).reduce((a,e)=>a+(+e.pts||0),0);
  pts+=Math.min(subjPoints(d,id),Math.max(0,inPeriod))});
 if(lbSubject==='all'){
  let bonus=(d.big&&d.big.bonus)||0;
  let bPer=led.filter(e=>e.subject==='bonus'&&e.t>=from&&!isBaselineEntry(e)).reduce((a,e)=>a+(+e.pts||0),0);
  pts+=Math.min(bonus,Math.max(0,bPer));
  pts=Math.min(totalPoints(d),Math.max(0,pts))}
 return pts}
/* Edit 90 (El-Halawany feedback): admins may log in under any alias
   (El-Halawany / الحلواني) but the server ranks/friends them under the
   canonical Arabic name. Merge/display under that one name so the same
   person never appears twice and friend requests land on the right row. */
const ADMIN_CANON={elsamahy:'السماحي',yassmen:'ياسمين',elhalawany:'الحلواني'};
function canonName(n){let aid=typeof adminId==='function'?adminId(n):null;return aid?ADMIN_CANON[aid]:n}
function sameName(a,b){return canonName(a)===canonName(b)}
/* Edit 90: a stale/expired session token (e.g. admin offline-fallback
   login keeping an old token) makes every central RPC answer 'auth'.
   Say so plainly with the one recovery action instead of a generic
   «حصلت مشكلة». Local progress is untouched by re-login (merge). */
function sessionExpired(){try{syncWarn()}catch(e){}
 alert('جلستك على الجهاز ده منتهية أو قديمة 🔐 سجّل خروج ودخول مرة واحدة بنفس الاسم وكلمة السر، وبعدها جرّب تاني — تقدمك المحفوظ على الجهاز مش هيضيع وهيترفع بعد الدخول.')}
async function leaderboardRows(){
 /* Edit 36: pull-merge first, so a fresh phone shows the account's real
    points instead of its empty local copy. */
 try{ledgerTick();syncLedger()}catch(e){} /* Edit 151: never block the board on sync; local unsynced points are added in the merge below */
 let from=periodStart(lbPeriod),byName=new Map();
 /* local device accounts first (always correct for this device, incl. admin) */
 localAccountNames().forEach(rawName=>{
  let d={};try{d=JSON.parse(localStorage.getItem('onyx_'+rawName)||'{}')}catch(e){}
  if(rawName===user){try{d=store()}catch(e){}}
  let name=canonName(rawName),cap=lbSubject==='all'?totalPoints(d):subjPoints(d,lbSubject);
  let cur=byName.get(name);
  if(!cur)byName.set(name,{name,pts:periodPoints(d,from),cap,solved:Object.keys(d.ans||{}).length,avatar:d.big&&d.big.avatar});
  else{cur.pts=Math.max(cur.pts,periodPoints(d,from));cur.cap=Math.max(cur.cap||0,cap);
   cur.solved=Math.max(cur.solved||0,Object.keys(d.ans||{}).length);if(!cur.avatar)cur.avatar=d.big&&d.big.avatar}});
 /* central (after v35 SQL): every student + admin, historical included.
    Merge by name taking the larger value so nobody present locally is lost
    when the server copy is older, and vice versa. */
 try{let r=await rpc('onyx_leaderboard',{p_subject:lbSubject,p_from:new Date(from).toISOString()});
  if(!r.err&&Array.isArray(r.v))r.v.forEach(o=>{
   if(!o||!o.name||isTestName(o.name))return;
   let cur=byName.get(o.name);
   /* Edit 82 invariant, edit-90 corrected: period <= real total, where
      the real total is the LARGER of server computed and this device's
      local total -- a stale server copy (computed 0) must not erase
      points just earned locally before they sync. */
   let cap=Math.max(o.computed!=null?+o.computed:0,cur&&cur.cap||0);
   if(o.computed==null&&!cur)cap=Infinity;
   /* Edit 118: the SERVER period figure is authoritative (midnight
      baseline snapshot, v118 SQL: daily = total now - total at Cairo
      midnight). The old max(local,server) merge let a device whose
      ledger had leaked yesterday into today outvote the server.
      Local only adds points earned on this device that have not
      synced yet (local total above the server computed total). */
   let cpts=Math.min(cap,Math.max(0,+o.pts||0));
   if(cur&&o.computed!=null&&cur.cap>+o.computed)
     cpts=Math.min(cap,cpts+(cur.cap-+o.computed));
   let full={computed:o.computed!=null?+o.computed:null,right:o.right!=null?+o.right:null,
    done_n:o.done_n!=null?+o.done_n:null,exams_n:o.exams_n!=null?+o.exams_n:null,
    bonus:o.bonus!=null?+o.bonus:null,days:o.days||[]};
   if(!cur)byName.set(o.name,{name:o.name,pts:cpts,solved:+o.solved||0,avatar:o.avatar,...full});
   else{cur.pts=cpts;cur.solved=Math.max(cur.solved||0,+o.solved||0);Object.assign(cur,full);
    if(!cur.avatar)cur.avatar=o.avatar}})}catch(e){}
 return [...byName.values()].sort((a,b)=>b.pts-a.pts||(b.solved||0)-(a.solved||0)||a.name.localeCompare(b.name))}
/* Edit 45: the same room showed twice -- once as its name (ONYX) and once
   as its code (ROOM-895941, which is exactly the code derived from ONYX):
   joining by typing the code created a second room named after the code,
   and a chat-send could create the room row named after its code.
   Merge duplicates by code, by name==another row's code, and by
   normalised name; members union, totals not double-counted. */
function dedupeRoomRows(rows){
 let out=[];
 for(let r of rows||[]){
  if(!r||!r.code)continue;
  let key=String(r.name||'').trim().toLowerCase();
  let cur=out.find(o=>o.code===r.code||o.name===r.code||r.name===o.code
    ||String(o.name||'').trim().toLowerCase()===key);
  if(!cur){out.push({...r,members:[...(r.members||[])]});continue}
  let before=new Set(cur.members),overlap=(r.members||[]).some(m=>before.has(m));
  cur.members=[...new Set([...cur.members,...(r.members||[])])];
  cur.total=overlap?Math.max(cur.total||0,r.total||0):(cur.total||0)+(r.total||0);
  cur.member_count=cur.members.length||Math.max(cur.member_count||0,r.member_count||0);
  cur.average=cur.member_count?Math.round(cur.total/cur.member_count*10)/10:0;
  if(!cur.creator&&r.creator)cur.creator=r.creator;
  if(!cur.avatar&&r.avatar)cur.avatar=r.avatar;
  if(cur.name===cur.code&&r.name!==r.code){cur.name=r.name;cur.code=r.code}
  else if(r.name===cur.code){/* keep real name/code pair */}
 }
 return out.sort((a,b)=>b.average-a.average||b.total-a.total)}
async function roomLeaderboardRows(){
 /* central first (after v33 SQL): average = total member points / count */
 try{let r=await rpc('onyx_rooms_leaderboard',{});if(!r.err&&Array.isArray(r.v)&&r.v.length)return dedupeRoomRows(r.v)}catch(e){}
 /* local fallback: merge rooms from this device's accounts */
 let rooms=new Map(),pts={},names=new Set(localAccountNames());
 names.forEach(name=>{if(!name)return;let d={};try{d=JSON.parse(localStorage.getItem('onyx_'+name)||'{}')}catch(e){}
  pts[name]=totalPoints(d);
  ((d.big&&d.big.rooms)||[]).forEach(r=>{if(!r||!r.code)return;
   let cur=rooms.get(r.code)||{code:r.code,name:r.name,creator:r.creator||null,avatar:r.avatar||null,members:new Set()};
   (r.members||[]).forEach(m=>{if(!isTestName(m))cur.members.add(m)});rooms.set(r.code,cur)})});
 return dedupeRoomRows([...rooms.values()].map(r=>{let members=[...r.members],total=members.reduce((a,m)=>a+(pts[m]||0),0);
  return{code:r.code,name:r.name,creator:r.creator||null,avatar:r.avatar||null,members,member_count:members.length,total,
   average:members.length?Math.round(total/members.length*10)/10:0}}))}
window.refreshLeaderboard=function(){let b=$q('#lbRefresh');
 if(b){b.disabled=true;b.textContent='⏳ بيحدّث…'}renderLeaderboard()};

function lbPagerHtml(kind,page,total){
 let pages=Math.max(1,Math.ceil(total/LB_PAGE));
 return total>LB_PAGE?`<div class="lbPager" dir="ltr">
  <button ${page<=0?'disabled':''} onclick="lbPageGo('${kind}',-1)">← السابق</button>
  <b>صفحة ${page+1} من ${pages} • ${page*LB_PAGE+1}–${Math.min(total,(page+1)*LB_PAGE)} من ${total}</b>
  <button ${page>=pages-1?'disabled':''} onclick="lbPageGo('${kind}',1)">التالي →</button></div>`:''}
window.lbPageGo=function(kind,delta){
 if(kind==='lb'){lbPage=Math.max(0,Math.min(Math.ceil(lbCache.length/LB_PAGE)-1,lbPage+delta));paintLbRows()}
 else{roomLbPage=Math.max(0,Math.min(Math.ceil(roomLbCache.length/LB_PAGE)-1,roomLbPage+delta));paintRoomLbRows()}};
function paintLbRows(){let el=$q('#lbRows');if(!el)return;let rows=lbCache,off=lbPage*LB_PAGE;
 el.innerHTML=rows.length?rows.slice(off,off+LB_PAGE).map((r,j)=>{let i=off+j;return `<div class="lbrow ${sameName(r.name,user)?'me':''}">
   <b style="font-size:20px;width:38px;text-align:center">${['🥇','🥈','🥉'][i]||(i+1)}</b>
   <button type="button" class="lbNameBtn" data-public-profile="${escH(r.name)}" title="شوف ملفه" aria-label="ملف ${escH(r.name)}" style="display:flex;align-items:center;gap:10px;background:none;border:0;padding:0;color:inherit;font:inherit;cursor:pointer;text-align:start">
   ${r.avatar&&/^data:image\//.test(r.avatar)?`<img class="avatarImg" src="${escH(r.avatar)}" alt="">`:'<span style="font-size:28px">👤</span>'}
   <b style="text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:4px">${escH(r.name)}</b>${adminBadge(r.name)}${starTierHtml(r.pts)}</button>${friendBtnHtml(r.name)}<span style="margin-inline-start:auto;font-weight:900">⭐ ${r.pts}</span></div>`}).join('')
   +lbPagerHtml('lb',lbPage,rows.length)
   :'<p class="dim">لسه مفيش نقاط في الفترة دي — حل أول سؤال وافتح الصدارة 💪</p>'}
/* Edit 56: public profile from the leaderboard. Clicking a name shows ONLY
   name + photo + stars + friend-request action. No solved/correct/lecture/
   exam stats for anyone -- except the primary admin, who additionally sees
   the full stats (same aggregates as admin student view, no password). */
function publicFriendActionHtml(name){
 if(!user)return '<p class="dim" style="font-weight:800">سجّل دخولك عشان تبعت طلب صداقة 🤝</p>';
 if(sameName(name,user))return '<p class="dim" style="font-weight:800">ده ملفك انت 😄</p>';
 let d=friendState||localFriends(),has=a=>(a||[]).some(f=>sameName(f.name,name));
 if(has(d.friends))return `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center"><button class="pill" disabled style="padding:12px 28px;font-weight:900">🤝 صديق</button><button class="submit pressable" data-friend-chat="${escH(name)}" style="padding:12px 28px">💬 افتح الشات</button></div>`;
 if(has(d.outgoing))return '<button class="pill" disabled style="padding:12px 28px;font-weight:900">⏳ طلبك مستني الرد</button>';
 if(has(d.incoming))return `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
   <button class="pill pressable" data-friend-accept="${escH(name)}" style="background:var(--goodbg);color:var(--good);padding:12px 28px;font-weight:900">✅ اقبل طلب الصداقة</button>
   <button class="pill pressable" data-friend-reject="${escH(name)}" style="background:var(--badbg);color:var(--bad);padding:12px 28px;font-weight:900">❌ ارفض</button></div>`;
 return `<button class="submit pressable" data-friend-add="${escH(name)}" style="padding:12px 28px">🤝 ابعت طلب صداقة</button>`}
window.closePublicProfile=function(){let w=$q('#publicProfile');if(w)w.remove()};
window.openPublicProfile=function(name){
 let r=lbCache.find(x=>x.name===name)||{name,pts:0,avatar:null};
 closePublicProfile();
 let w=document.createElement('div');w.id='publicProfile';w.setAttribute('role','dialog');
 w.setAttribute('aria-label','ملف '+name);
 w.style.cssText='position:fixed;inset:0;z-index:96;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,5,20,.6);backdrop-filter:blur(3px);overflow:auto';
 let primary=typeof isPrimary==='function'&&isPrimary();
 let dispPts=selfStatsIfHigher(name,{pts:r.computed!=null?r.computed:(r.pts||0)}).pts;
 w.innerHTML=`<section class="glass anim-pop" style="max-width:440px;width:100%;padding:28px 24px;text-align:center;border-radius:24px;position:relative">
  <button type="button" aria-label="اقفل" onclick="closePublicProfile()" style="position:absolute;top:12px;inset-inline-end:12px;background:none;border:0;font-size:22px;cursor:pointer;color:inherit">✕</button>
  ${r.avatar&&/^data:image\//.test(r.avatar)?`<img src="${escH(r.avatar)}" alt="" style="width:110px;height:110px;border-radius:50%;object-fit:cover;border:4px solid var(--gold)">`:'<div style="font-size:84px;line-height:1">👤</div>'}
  <h2 style="margin:12px 0 4px;font-size:26px;font-weight:900">${escH(r.name)}${adminBadge(r.name)}</h2>
  <div style="font-size:30px;font-weight:900;margin:8px 0 4px">⭐ ${dispPts}${starTierHtml(dispPts)}</div>
  <p class="dim" style="font-weight:800;margin:0 0 14px">إجمالي النقط${r.computed!=null&&r.pts!=null&&r.computed!==r.pts?' • في الفترة دي: '+r.pts:''}</p>
  <div id="publicFriendAction">${publicFriendActionHtml(r.name)}</div>
  ${primary?`<div id="publicFullStats" style="margin-top:22px;text-align:start">
    <h3 style="margin:0 0 10px;text-align:center">👑 إحصائيات كاملة — ليك انت بس</h3>
    <p class="dim" style="text-align:center;font-weight:800">⏳ بجيب الإحصائيات…</p></div>`:''}
 </section>`;
 w.addEventListener('click',e=>{if(e.target===w)closePublicProfile()});
 document.body.appendChild(w);
 /* Edit 154: a stray `if(campaign)` here (campaign only exists inside
    showGroupAnnounce) threw ReferenceError before loadPublicFullStats
    ever ran, so the modal sat on «بجيب الإحصائيات…» forever. */
 if(primary)loadPublicFullStats(r)};
async function loadPublicFullStats(r){
 /* Edit 151: paint instantly from the leaderboard row (it already
    carries computed/right/done_n/exams_n/bonus/days); the admin RPC
    only refreshes in the background, so the modal never sits on
    «بجيب الإحصائيات…» waiting for a slow server. */
 let st={pts:r.computed!=null?r.computed:(r.pts||0),solved:r.solved||0,
  right:r.right!=null?r.right:null,ansN:r.solved||0,
  doneN:r.done_n!=null?r.done_n:null,exams:r.exams_n!=null?r.exams_n:null,
  bonus:r.bonus!=null?r.bonus:null,days:r.days||[]};
 try{paintPublicFullStats(r,st)}catch(e){let el=$q('#publicFullStats');
  if(el)el.innerHTML='<h3 style="margin:0 0 10px;text-align:center">👑 إحصائيات كاملة — ليك انت بس</h3><p class="dim" style="text-align:center;font-weight:800">⭐ '+(st.pts||0)+' نقطة — التفاصيل مش متاحة دلوقتي، جرّب تفتح الملف تاني.</p>'}
 let atok=localStorage.getItem('onyx_admin_token');
 if(atok){try{let rr=await rpc('onyx_admin_student_account',{p_aid:'elsamahy',p_token:atok,p_name:r.name},6000);
  if(!rr.err&&rr.v&&$q('#publicProfile'))paintPublicFullStats(r,rr.v)}catch(e){}}}
function paintPublicFullStats(r,st){st=selfStatsIfHigher(r.name,st);
 let el=$q('#publicFullStats');if(!el)return;
 let stat=(n,label)=>`<div class="glass" style="padding:12px;text-align:center"><div style="font-size:22px;font-weight:900">${n}</div><div class="dim" style="font-size:13px;font-weight:700">${label}</div></div>`;
 el.innerHTML=`<h3 style="margin:0 0 10px;text-align:center">👑 إحصائيات كاملة — ليك انت بس</h3>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px">
   ${stat('⭐ '+(st.pts||0),'نقطة')}${stat('❓ '+(st.solved||0),'سؤال حلّه')}
   ${stat('✅ '+(st.right==null?'—':st.right+'/'+(st.ansN||0)),'إجابة صح')}
   ${stat('🎓 '+(st.doneN==null?'—':st.doneN),'محاضرة خلصها')}
   ${stat('📝 '+(st.exams==null?'—':st.exams),'امتحان')}
   ${stat('🔥 '+(typeof streakFromDays==='function'?streakFromDays(st.days):0),'يوم سلسلة')}
  </div>
  ${(()=>{try{return window.onyxBreakdownHtml?onyxBreakdownHtml(st):''}catch(e){return ''}})()}
  ${st.right==null?'<p class="dim" style="font-weight:800;text-align:center">تفاصيل أكتر هتظهر بعد تشغيل ملف SQL الجديد مرة واحدة.</p>':''}
  <button class="pill pressable" style="display:block;margin:16px auto 0;background:var(--gold);color:#2e2203;padding:12px 26px;font-weight:900"
   onclick="closePublicProfile();adminStudentName('${escH(r.name).replace(/'/g,"\\'")}')">👁️ عرض الحساب والشهادة</button>`}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePublicProfile()});
function paintRoomLbRows(){let el=$q('#roomLbRows');if(!el)return;let rows=roomLbCache,off=roomLbPage*LB_PAGE;
 el.innerHTML=rows.length?rows.slice(off,off+LB_PAGE).map((r,j)=>{let i=off+j;return `<div class="lbrow ${(r.members||[]).includes(user)?'me':''}">
   <b style="font-size:20px;width:38px;text-align:center">${['🥇','🥈','🥉'][i]||(i+1)}</b>
   ${r.avatar&&/^data:image\//.test(r.avatar)?`<img class="avatarImg" src="${escH(r.avatar)}" alt="">`:'<span style="font-size:28px">👥</span>'}
   <span><b>${escH(r.name)}</b>${shieldTierHtml(r.average,r.member_count)}<br><span class="dim" style="font-size:13px;font-weight:700">${r.member_count} عضو • مجموع ${r.total} نقطة${(r.members||[]).length?' • '+r.members.map(escH).join('، '):''}</span></span>
   <span style="margin-inline-start:auto;font-weight:900">متوسط ${(+r.average).toFixed(1).replace(/\.0$/,'')} نقطة</span></div>`}).join('')
   +lbPagerHtml('room',roomLbPage,rows.length)
   :'<p class="dim">لسه مفيش غرف — اعمل غرفة من «الأصدقاء والغرف» وشارك الكود مع صحابك 👥</p>'}
/* Edit 60: print ONLY ranks 1-10 as plain dark rows (rank/medal, photo,
   name, stars) -- nothing above, nothing below, no rooms. No +/friend
   buttons, no admin badges, no gold "me" box on the owner's row. */
function printLbRows(rows){
 let old=document.getElementById('lbPrintArea');if(old)old.remove();
 let div=document.createElement('div');div.id='lbPrintArea';div.dir='rtl';
 div.innerHTML=rows;
 document.body.appendChild(div);
 document.body.classList.add('print-lb');
 let done=()=>{document.body.classList.remove('print-lb');div.remove();removeEventListener('afterprint',done)};
 addEventListener('afterprint',done);
 setTimeout(()=>window.print(),80);
 setTimeout(done,120000)}
window.printLeaderboardPage=function(){
 /* Edit 79: leaderboard export is PRIMARY ADMIN only. */
 if(!(typeof isPrimary==='function'&&isPrimary()))return alert('تصدير الصدارة للبرايمري أدمن بس 🔒');
 printLbRows(lbCache.slice(0,10).map((r,i)=>`<div class="lbPrintRow">
   <b class="lbPrintRank">${['🥇','🥈','🥉'][i]||(i+1)}</b>
   ${r.avatar&&/^data:image\//.test(r.avatar)?`<img class="avatarImg" src="${escH(r.avatar)}" alt="">`:'<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="14" r="8" fill="#5b3a8e"/><path d="M5 40c2-9 8-13 16-13s14 4 16 13z" fill="#5b3a8e"/></svg>'}
   <b class="lbPrintName">${escH(r.name)}</b>${starTierHtml(r.pts)}
   <span class="lbPrintStars">${r.pts} ⭐</span></div>`).join('')
   ||'<p style="color:#fff;font-weight:900">لسه مفيش نقاط في الفترة دي 💪</p>')};
/* Edit 126: rooms leaderboard export too, same top-10 dark rows and the
   same primary-admin-only rule as the main leaderboard (edit 79). */
window.printRoomLeaderboardPage=async function(){
 if(!(typeof isPrimary==='function'&&isPrimary()))return alert('تصدير صدارة الغرف للبرايمري أدمن بس 🔒');
 if(!roomLbCache.length)roomLbCache=await roomLeaderboardRows();
 printLbRows(roomLbCache.slice(0,10).map((r,i)=>`<div class="lbPrintRow">
   <b class="lbPrintRank">${['🥇','🥈','🥉'][i]||(i+1)}</b>
   ${r.avatar&&/^data:image\//.test(r.avatar)?`<img class="avatarImg" src="${escH(r.avatar)}" alt="">`:'<span style="font-size:28px">👥</span>'}
   <span><b class="lbPrintName">${escH(r.name)}</b>${shieldTierHtml(r.average,r.member_count)}<br>
   <span style="font-size:13px;font-weight:700;opacity:.75">${r.member_count} عضو • مجموع ${r.total} نقطة</span></span>
   <span class="lbPrintStars">متوسط ${(+r.average).toFixed(1).replace(/\.0$/,'')} نقطة</span></div>`).join('')
   ||'<p style="color:#fff;font-weight:900">لسه مفيش غرف 👥</p>')};
function renderLeaderboard(){
 if(isVisitorAccount())return visitorLocked(); /* Edit 113: guard the view itself, not only its entry points */
 navEnter('big-leaderboard');paintChrome();
 app.innerHTML=head('🏆 لوحة الصدارة')+
 `<div style="display:flex;justify-content:flex-end;margin-bottom:12px">
   ${typeof isPrimary==='function'&&isPrimary()?`<button class="pill pressable" style="background:var(--surface);box-shadow:var(--shadow);font-weight:900;padding:10px 22px;margin-inline-end:8px" onclick="printLeaderboardPage()">📄 صدّر الصدارة PDF</button>`:''}
   <button id="lbRefresh" class="pill pressable" style="background:var(--gold);color:#2e2203;font-weight:900;padding:10px 22px" onclick="refreshLeaderboard()">🔄 حدّث الصدارة</button></div>`+
 (isAdmin?'<div id="adminDayBoard"></div>':'')+
 card('🏆 صدارة '+(lbSubject==='all'?'كل المواد':DATA.find(x=>x.id===lbSubject).ar),
 `<div class="seg">${[['all','🌟 الكل'],...DATA.map(x=>[x.id,x.icon+' '+x.ar])].map(([id,l])=>`<button class="${lbSubject===id?'on':''}" onclick="lbSet('s','${id}')">${l}</button>`).join('')}</div>
  <div class="seg">${[['daily','📅 يومية'],['weekly','🗓️ أسبوعية'],['monthly','🌙 شهرية']].map(([id,l])=>`<button class="${lbPeriod===id?'on':''}" onclick="lbSet('p','${id}')">${l}</button>`).join('')}</div>
  <div id="lbRows"><p class="dim">بنجيب الترتيب…</p></div>
  <p class="dim">النقاط بتتحسب من إجاباتك الصح والمحاضرات والامتحانات في كل مادة لوحدها. والفترات (يومية/أسبوعية/شهرية) بتتحسب بتوقيت مصر الثابت للكل — اليومية بتبدأ 12 بالليل، والأسبوعية من الجمعة 12 بالليل للجمعة، والشهرية بتتجدد يوم 25 من كل شهر 12 بالليل — كلها بتوقيت مصر مهما كان توقيت جهازك 🕛. وجنب اسمك نجمة مستواك: كل 200 نقطة لون جديد، و2000 ذهبية برّاقة، وفوقها النجوم بتتجمع (جدول الألوان كله في الإعدادات ⚙️).</p>`)+
 card('👥 صدارة الغرف — متوسط نقاط الأعضاء',
  `${typeof isPrimary==='function'&&isPrimary()?`<div style="display:flex;justify-content:flex-end;margin-bottom:12px"><button class="pill pressable" style="background:var(--surface);box-shadow:var(--shadow);font-weight:900;padding:10px 22px" onclick="printRoomLeaderboardPage()">📄 صدّر صدارة الغرف PDF</button></div>`:''}
   <div id="roomLbRows"><p class="dim">بنجيب ترتيب الغرف…</p></div>
   <p class="dim">نقاط الغرفة = مجموع نقاط كل أعضائها ÷ عددهم، عشان الغرفة الصغيرة الشاطرة تنافس الكبيرة بعدل ⚖️ وجنب اسم الغرفة درعها ⚔️: لونه بيتغير كل 1000 نقطة متوسط، و10000 درع ذهبي برّاق وبعدها درع تاني، وعدد السيوف اللي ورا الدرع = عدد أعضاء الغرفة (جدول الدروع كله في الإعدادات ⚙️).</p>`)+'</section>';
 if(isAdmin&&window.paintAdminDayBoard)paintAdminDayBoard();
 if(lbCache.length)paintLbRows(); /* Edit 151: instant paint from cache, refresh behind it */
 if(roomLbCache.length)paintRoomLbRows();
 setTimeout(()=>{roomLeaderboardRows().then(rows=>{roomLbCache=rows;
  roomLbPage=Math.max(0,Math.min(Math.max(0,Math.ceil(rows.length/LB_PAGE)-1),roomLbPage));paintRoomLbRows()})},250);
 leaderboardRows().then(rows=>{lbCache=rows;
  lbPage=Math.max(0,Math.min(Math.max(0,Math.ceil(rows.length/LB_PAGE)-1),lbPage));paintLbRows()});
 friendData().then(fd=>{setFriendState(fd);paintLbRows()});
}
function buildDeck(){flashDeck=[];
 DATA.filter(x=>flashSub==='all'||x.id===flashSub).forEach(x=>x.units.forEach(u=>(u.triggers||[]).forEach(t=>{
  let f=trigSee(t),bk=trigRem(t);if(f&&bk)flashDeck.push({s:x.ar,icon:x.icon,hue:x.hue,f,b:bk,key:x.id+'|'+f})})));
 for(let i=flashDeck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[flashDeck[i],flashDeck[j]]=[flashDeck[j],flashDeck[i]]}
 flashIdx=0;flashFlipped=false}
window.flashSet=function(v){flashSub=v;buildDeck();bigView('flash')};
window.flashFlipCard=function(){flashFlipped=!flashFlipped;bigView('flash')};
window.flashMove=function(d){flashIdx=(flashIdx+d+flashDeck.length)%flashDeck.length;flashFlipped=false;bigView('flash')};
window.flashShuffle=function(){buildDeck();bigView('flash')};
/* Edit 72: flashcards known/review marking only — never awards points
   (no bonus, no ledger entry); it just remembers the card state. */
window.flashKnow=function(known){let c=flashDeck[flashIdx];if(c){let[s,b]=B();b.flashKnown[c.key]=known;save(s)}flashMove(1)};
function renderFlash(){
 if(!flashDeck.length)buildDeck();
 navEnter('big-flash');paintChrome();let[,b]=B(),c=flashDeck[flashIdx%flashDeck.length];
 let knownN=Object.values(b.flashKnown).filter(Boolean).length,reviewN=Object.values(b.flashKnown).filter(v=>v===false).length,curState=c?b.flashKnown[c.key]:undefined;
 app.innerHTML=head('🃏 فلاش كاردز — لو شفت افتكر')+
 `<div class="seg">${[['all','🌟 الكل'],...DATA.map(x=>[x.id,x.icon+' '+x.ar])].map(([id,l])=>`<button class="${flashSub===id?'on':''}" onclick="flashSet('${id}')">${l}</button>`).join('')}</div>`+
 card(`🃏 كارت ${flashIdx%flashDeck.length+1} من ${flashDeck.length} • ✅ عارفها: ${knownN} • 🔁 هراجعها: ${reviewN}`,
  c?`<button class="flashCard ${flashFlipped?'flip':''}" style="border-color:${c.hue}" onclick="flashFlipCard()">
     <span class="dim" style="font-size:15px">${c.icon} ${escH(c.s)} ${flashFlipped?'• الإجابة':'• لو شفت…'}${curState===true?' • ✅ عارفها':curState===false?' • 🔁 هراجعها':''}</span>
     <div dir="${qDir(flashFlipped?c.b:c.f)}" style="margin:18px 0;line-height:1.7">${escH(flashFlipped?c.b:c.f)}</div>
     <span class="dim" style="font-size:14px">دوس على الكارت عشان ${flashFlipped?'ترجع للسؤال':'تشوف الإجابة'} 🔄</span></button>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
     <button class="pill pressable" onclick="flashMove(-1)">→ اللي قبله</button>
     <button class="pill pressable" onclick="flashMove(1)">التالي ←</button>
     <button class="pill pressable" onclick="flashShuffle()">🎲 اخلط الكروت</button>
     <button class="pill pressable" style="background:var(--goodbg);color:var(--good);font-weight:900" onclick="flashKnow(true)">✅ عارفها</button>
     <button class="pill pressable" style="background:var(--badbg);color:var(--bad);font-weight:900" onclick="flashKnow(false)">🔁 هراجعها</button>
     ${exportPdfBtn('فلاش كاردز - ONYX','صدّر الفلاش كاردز PDF','card')}
    </div><p class="dim" style="font-weight:800;margin-top:12px">✅ عارفها / 🔁 هراجعها دي علامات لتنظيم مراجعتك بس — مفيش عليها أي نقط ⭐</p>`:'<p class="dim">مفيش كروت في المادة دي.</p>')+'</section>';
}
function renderProfile(){
 navEnter('big-profile');paintChrome();let[s,b]=B();
 let days=b.days||[],set=new Set(days),streak=0,d=new Date();
 if(!set.has(d.toISOString().slice(0,10)))d.setDate(d.getDate()-1);
 while(set.has(d.toISOString().slice(0,10))){streak++;d.setDate(d.getDate()-1)}
 let exams=s.exams||[],avg=exams.length?Math.round(exams.reduce((a,e)=>a+(e.pct||0),0)/exams.length):0;
 let rows=DATA.map(x=>{let qs=allQ(x),ans=Object.keys(s.ans||{}).filter(k=>k.startsWith(x.id+'q')),
   right=ans.filter(k=>s.ans[k]).length,done=x.units.filter((u,i)=>s.done[x.id+i]).length,
   ex=exams.filter(e=>e.subject===x.id),exAvg=ex.length?Math.round(ex.reduce((a,e)=>a+(e.pct||0),0)/ex.length):null;
  return{x,total:qs.length,ans:ans.length,right,acc:ans.length?Math.round(right/ans.length*100):0,
   done,units:x.units.length,ex:ex.length,exAvg,pts:subjPoints(s,x.id)}});
 app.innerHTML=head('👤 ملفي وإنجازاتي')+
 card('👤 حسابي',`<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">${avatarHtml('avatarBig')}
   <div><h2 style="margin:0">${escH(user)}${adminBadge(user)}${isVisitorAccount()?'':starTierHtml(totalPoints(s))}</h2>
   ${isVisitorAccount()?`<p style="font-size:19px;margin:8px 0">👀 حساب زائر • 🔥 سلسلة <b>${streak}</b> يوم • 📅 أيام مذاكرة <b>${days.length}</b></p>`
   :`<p style="font-size:19px;margin:8px 0">⭐ <b>${totalPoints(s)}</b> نقطة • 🔥 سلسلة <b>${streak}</b> يوم • 📅 أيام مذاكرة <b>${days.length}</b></p>
   ${onyxBreakdownHtml(statsBreakdown(s))}
   <p class="dim" style="font-weight:800">${totalPoints(s)>=1000?'🏆 أسطورة ONYX':totalPoints(s)>=500?'🥇 نجم الدفعة':totalPoints(s)>=200?'🥈 ماشي صح يا بطل':'🌱 البداية دايمًا صعبة، كمل وهتوصل'}</p>`}
   <button class="pill pressable" onclick="bigView('account')">🖼️ غيّر صورتك وإعدادات حسابك</button>
   ${exportPdfBtn('ملفي وإنجازاتي - ONYX','صدّر ملفي PDF')}</div></div>
  <div class="statgrid">
   <div class="statbox"><b>${rows.reduce((a,r)=>a+r.right,0)}</b>✅ إجابة صح</div>
   <div class="statbox"><b>${rows.reduce((a,r)=>a+r.ans,0)}</b>📝 سؤال حليته</div>
   <div class="statbox"><b>${rows.reduce((a,r)=>a+r.done,0)}/${rows.reduce((a,r)=>a+r.units,0)}</b>🎓 محاضرة خلصتها</div>
   <div class="statbox"><b>${exams.length}</b>📄 امتحان</div>
   <div class="statbox"><b>${avg}%</b>🎯 متوسط امتحاناتك</div>
   <div class="statbox"><b>${Object.values(b.flashKnown||{}).filter(Boolean).length}</b>🃏 كارت عرفته</div>
  </div>`)+
 card('📊 إحصائياتي في كل مادة',rows.map(r=>`
  <div class="planDay" style="border-color:${r.x.hue}">
   <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
    <b style="font-size:18px">${r.x.icon} ${r.x.ar}</b>${isVisitorAccount()?'':`<b>⭐ ${r.pts} نقطة</b>`}</div>
   <div class="progress" style="margin:10px 0"><i style="width:${r.total?Math.round(r.ans/r.total*100):0}%;background:linear-gradient(90deg,${r.x.hue},var(--gold))"></i></div>
   <p class="dim" style="font-weight:800;margin:0">📝 حليت ${r.ans} من ${r.total} • ✅ صح ${r.right} (${r.acc}%) •
    🎓 محاضرات ${r.done}/${r.units} • 📄 امتحانات ${r.ex}${r.exAvg!==null?' • متوسط '+r.exAvg+'%':''}</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
    <button class="pill pressable" onclick="curTab='bank';subject('${r.x.id}')">🏦 بنك الأسئلة</button>
    <button class="pill pressable" onclick="curTab='exams';subject('${r.x.id}')">📝 امتحن المادة</button>
    ${isVisitorAccount()?'':`<button class="pill pressable" onclick="lbSet('s','${r.x.id}')">🏆 صدارة المادة</button>`}
   </div></div>`).join(''))+
 (exams.length?card('🕘 آخر امتحاناتك',exams.slice(-5).reverse().map(e=>`<p>📄 <b>${escH((DATA.find(x=>x.id===e.subject)||{}).ar||e.subject)}</b> — ${e.score}/${e.total} (${e.pct}%)</p>`).join('')):'')+
 '</section>';
}
function renderAccount(){
 navEnter('big-account');paintChrome();let accs=deviceAccounts();
 app.innerHTML=head('🖼️ إعدادات الحساب')+card('🖼️ الصورة الشخصية',
  `<div style="text-align:center">${avatarHtml('avatarBig')}
   <p class="dim" style="font-weight:800">${escH(user)}${adminBadge(user)}</p>
   <label class="submit pressable" style="display:inline-block;cursor:pointer;padding:12px 24px">📷 اختار صورة
    <input type="file" accept="image/*" style="display:none" onchange="pickAvatar(this)"></label>
   <button class="pill pressable" onclick="removeAvatar()">🗑️ شيل الصورة</button>
   <p style="font-weight:900;margin:18px 0 0">🎭 أو اختار أفاتار جاهز — 15 من كل نوع:</p>${avatarPickerHtml(false)}
   <p class="dim">${isVisitorAccount()?'الصورة أو الأفاتار بيتحفظ مع حسابك ويظهر في القائمة وملفك.':'الصورة أو الأفاتار بيتحفظ مع حسابك ويظهر في القائمة وملفك والصدارة والشهادة.'}</p></div>`)+
 card('🔐 أمان الحساب والجهاز',
  `<p>👤 الاسم الفريد: <b>${escH(user)}</b></p>
   <p>📱 حسابات الجهاز ده: <b>${accs.length} من 2</b>${accs.length?' — '+accs.map(escH).join('، '):''}</p>
   <p class="dim">كل جهاز يقدر يعمل حسابين بس، عشان محدش يعمل حسابات وهمية بمجرد لينك الموقع.</p>
   <button class="pill pressable" onclick="bigView('settings')">⚙️ باقي الإعدادات</button>
   <button class="pill pressable" style="background:#e11d48;color:#fff;font-weight:900" onclick="askLogout()">🚪 تسجيل الخروج</button>`)+'</section>';
}
function renderSettings(){
 navEnter('big-settings');paintChrome();let[,b]=B();
 app.innerHTML=head('⚙️ الإعدادات')+card('⚙️ الإعدادات',
 `<p>👤 الحساب: <b>${escH(user)}</b>${adminBadge(user)}</p>
  <div style="display:grid;gap:10px">
   <button class="ditem pressable" onclick="bigView('account')"><span class="di">🖼️</span>الصورة الشخصية وإعدادات الحساب</button>
   <button class="ditem pressable" onclick="toggleTheme()"><span class="di">🌙</span>الوضع الليلي / النهاري</button>
   <button class="ditem pressable" onclick="showSearch()"><span class="di">🔍</span>بحث في المنهج</button>
   <button class="ditem pressable" onclick="bigView('access')"><span class="di">🔠</span>حجم الخط والاختصارات</button>
   ${isVisitorAccount()?'':`<button class="ditem pressable" onclick="bigNotify()"><span class="di">🔔</span>تفعيل الإشعارات</button>`}
   <button class="ditem pressable" onclick="bigView('offline')"><span class="di">📴</span>وضع الأوفلاين</button>
   <button class="ditem pressable" onclick="bigView('notes')"><span class="di">📝</span>ملاحظاتي</button>
   <button class="ditem pressable" style="background:#e11d48;color:#fff" onclick="askLogout()"><span class="di">🚪</span>تسجيل الخروج</button>
  </div>`)+(isVisitorAccount()?'':card('⭐ جدول قيم النجوم',starTableHtml()+`<div style="margin-top:12px">${exportPdfBtn('جدول قيم النجوم - ONYX','صدّر جدول النجوم PDF','card')}</div>`)+card('🛡️ جدول دروع الغرف ⚔️',shieldTableHtml()+`<div style="margin-top:12px">${exportPdfBtn('جدول دروع الغرف - ONYX','صدّر جدول الدروع PDF','card')}</div>`))+'</section>';
}
/* ---------- friend requests: send / accept / reject (edit 49) ----------
   Central via onyx_friend_* RPCs (v49 SQL). Pre-SQL/offline fallback:
   requests are kept in own progress (big.friendOut/friendIn/friends) so
   the UI still works on this device; central sync takes over after SQL. */
function friendAuth(extra){return{p_name:canonName(user),p_aid:isAdmin?adminId(user):null,
 p_token:isAdmin?localStorage.getItem('onyx_admin_token'):localStorage.getItem('onyx_token'),...(extra||{})}}
function localFriends(){let[,b]=B();return{incoming:(b.friendIn||[]).map(name=>({name})),
 outgoing:(b.friendOut||[]).map(name=>({name})),friends:(b.friends||[]).map(name=>({name})),central:false}}
async function friendData(){
 try{let r=await rpc('onyx_friend_list',friendAuth(),10000);
  if(!r.err&&r.v&&typeof r.v==='object')return{...r.v,central:true}
  if(!r.err&&r.v===null){try{syncWarn()}catch(e){} /* edit 90: null = 'auth', session stale */}}catch(e){}
 return localFriends()}
/* Edit 51: friend state shared by leaderboard (+) and notifications bell.
   The general leaderboard stays as-is; beside every other name a + button
   sends a friend request, and incoming requests land under 🔔 التنبيهات
   in the side drawer with a red count badge. */
let friendState=null,notifCount=0,lastBigView='',dmUnread={},dmUnreadTotal=0,prevDmUnread=null;
function setFriendState(d){friendState=d;notifCount=(d&&d.incoming||[]).length+dmUnreadTotal;paintNotifBadge()}
function paintNotifBadge(){let b=$q('#notifBadge');if(b){b.textContent=notifCount||'';b.classList.toggle('on',!!notifCount)}}
/* Edit 67: in-site notifications — unread friend-chat messages join the
   bell badge, list under التنبيهات, and pop a toast while the site is open.
   (Push while the site is closed would need Web Push + a push server.) */
function showChatToast(name,n){let old=$q('#onyxToast');if(old)old.remove();
 let t=document.createElement('button');t.id='onyxToast';t.type='button';
 t.textContent='💬 رسالة جديدة من '+name+(n>1?' ('+n+')':'')+' — دوس عشان تفتح الشات';
 t.onclick=()=>{t.remove();openFriendChat(name)};document.body.appendChild(t);
 setTimeout(()=>{if(t.parentNode)t.remove()},8000)}
async function refreshNotifications(){if(!user||isVisitorAccount())return;try{
 let r=await rpc('onyx_friend_unread',friendAuth(),8000);
 if(!r.err&&r.v&&typeof r.v==='object'){let nu={};
  Object.keys(r.v).forEach(k=>{let n=+r.v[k]||0;if(n>0)nu[k]=n});
  if(prevDmUnread)Object.keys(nu).forEach(k=>{
   if(nu[k]>(prevDmUnread[k]||0)&&!($q('#dmBox')&&dmFriend===k))showChatToast(k,nu[k])});
  prevDmUnread=nu;dmUnread=nu;dmUnreadTotal=Object.values(nu).reduce((a,n)=>a+n,0)}
 setFriendState(await friendData())}catch(e){}}
setInterval(()=>{if(user&&!document.hidden)refreshNotifications()},30000);
setTimeout(refreshNotifications,2500);
/* Edit 57: private chat between friends. Chat button beside every friend
   (friends section, notifications, public profile); opens a 1-to-1 chat
   only the two friends can read/send (server checks accepted friendship).
   Pre-SQL/offline: messages kept on this device with a clear note. */
function friendChatBtnHtml(name){return `<button class="pill pressable" data-friend-chat="${escH(name)}" style="background:var(--gold);color:#2e2203;font-weight:900;padding:8px 18px">💬 شات<span data-dm-badge="${escH(name)}"></span></button>`}
function friendBtnHtml(name){
 if(!user||sameName(name,user))return'';
 let d=friendState||localFriends(),has=a=>(a||[]).some(f=>sameName(f.name,name));
 if(has(d.friends))return `<button class="addFriendBtn" disabled title="أصحاب">🤝 صديق</button>`;
 if(has(d.outgoing))return `<button class="addFriendBtn" disabled title="طلبك مستني الرد">⏳ مستني</button>`;
 if(has(d.incoming))return `<button class="addFriendBtn" data-friend-accept="${escH(name)}" title="اقبل طلب الصداقة" aria-label="اقبل طلب صداقة ${escH(name)}">✅</button>`;
 return `<button class="addFriendBtn" data-friend-add="${escH(name)}" title="ابعت طلب صداقة" aria-label="ابعت طلب صداقة لـ${escH(name)}">+</button>`}
document.addEventListener('click',async e=>{
 let prof=e.target.closest&&e.target.closest('[data-public-profile]');
 if(prof){openPublicProfile(prof.dataset.publicProfile);return}
 let dm=e.target.closest&&e.target.closest('[data-friend-chat]');
 if(dm){closePublicProfile();openFriendChat(dm.dataset.friendChat);return}
 let add=e.target.closest&&e.target.closest('[data-friend-add]');
 let acc=e.target.closest&&e.target.closest('[data-friend-accept]');
 let rej=e.target.closest&&e.target.closest('[data-friend-reject]');
 let inProfile=!!(e.target.closest&&e.target.closest('#publicProfile'));
 let inAdmin=!!(e.target.closest&&e.target.closest('#adminStudentFriend'));
 if(add){add.disabled=true;let oldT=add.textContent;add.textContent='⏳';
  let st=await sendFriendRequest(add.dataset.friendAdd);
  if(st){if(inAdmin)paintAdminStudentFriend(add.dataset.friendAdd);
   else if(inProfile)openPublicProfile(add.dataset.friendAdd);else renderLeaderboard()}
  else{add.disabled=false;add.textContent=oldT}}
 else if(acc){acc.disabled=true;await friendRespond(acc.dataset.friendAccept,true);
  if(inAdmin)paintAdminStudentFriend(acc.dataset.friendAccept);
  else if(inProfile)openPublicProfile(acc.dataset.friendAccept)}
 else if(rej){rej.disabled=true;await friendRespond(rej.dataset.friendReject,false);
  if(inAdmin)paintAdminStudentFriend(rej.dataset.friendReject);
  else if(inProfile)openPublicProfile(rej.dataset.friendReject)}});
/* Edit 62: friend button inside the primary-admin student view, so he can
   send/accept a friend request (and open the chat once friends) without
   leaving the student's account page. Same states as everywhere else. */
window.paintAdminStudentFriend=async function(name){
 let el=$q('#adminStudentFriend');if(!el||!name)return;
 if(name===user){el.innerHTML='<span class="dim" style="font-weight:800">ده حسابك انت 👑</span>';return}
 el.innerHTML='<span class="dim" style="font-weight:800">⏳</span>';
 let d=await friendData();setFriendState(d);
 if(!$q('#adminStudentFriend'))return;
 let has=a=>(a||[]).some(f=>f.name===name);
 if(has(d.friends))el.innerHTML=`<button class="pill pressable" disabled style="font-weight:900;padding:10px 22px">🤝 صديق</button>`+friendChatBtnHtml(name);
 else if(has(d.outgoing))el.innerHTML=`<button class="pill pressable" disabled style="font-weight:900;padding:10px 22px">⏳ طلب الصداقة مستني الرد</button>`;
 else if(has(d.incoming))el.innerHTML=
  `<button class="pill pressable" data-friend-accept="${escH(name)}" style="background:var(--goodbg);color:var(--good);font-weight:900;padding:10px 22px">✅ اقبل طلب الصداقة</button>
   <button class="pill pressable" data-friend-reject="${escH(name)}" style="background:var(--badbg);color:var(--bad);font-weight:900;padding:10px 22px">❌ ارفض</button>`;
 else el.innerHTML=`<button class="pill pressable" data-friend-add="${escH(name)}" style="background:var(--gold);color:#2e2203;font-weight:900;padding:10px 22px">🤝 ابعت طلب صداقة</button>`};
async function sendFriendRequest(to){if(isVisitorAccount())return null; /* Edit 112 */
 let r=await rpc('onyx_friend_send',friendAuth({p_to:to}),10000);
 if(!r.err&&r.v){let st=r.v.status||r.v;
  if(st==='ok')alert('اتبعت طلب الصداقة لـ«'+(r.v.name||to)+'» 🤝');
  else if(st==='pending')alert('طلبك لـ«'+to+'» لسه مستني الرد ⏳');
  else if(st==='accepted')alert('انت و«'+to+'» أصحاب أصلًا 🤝');
  else if(st==='notfound'){alert('مفيش حساب بالاسم ده — اتأكد من الاسم بالظبط 🔍');return null}
  else if(st==='self')return null;
  else if(st==='auth'){sessionExpired();return null} /* edit 90 */
  else{alert('حصلت مشكلة، حاول تاني 📡');return null}
  await refreshNotifications();return st}
 let[s,b]=B();b.friendOut=b.friendOut||[];
 if(!b.friendOut.includes(to))b.friendOut.push(to);save(s);
 alert('اتسجل الطلب على الجهاز ده — هيتبعت مركزيًا بعد تشغيل ملف SQL الجديد 🤝');
 await refreshNotifications();return 'local'}
function renderNotifications(){
 navEnter('big-notifications');paintChrome();
 app.innerHTML=head('🔔 التنبيهات')+
  card('💬 رسائل جديدة','<div id="notifMsgBox"><p class="dim">بنجيب رسائلك…</p></div>')+
  card('🔔 طلبات الصداقة',`<div id="notifBox"><p class="dim">بنجيب تنبيهاتك…</p></div>
   <button class="pill pressable" onclick="bigView('notifications')">🔄 حدّث التنبيهات</button>
   <button class="pill pressable" onclick="bigView('friends')">👥 الأصدقاء والغرف</button>`)+'</section>';
 refreshNotifications().then(()=>{let mb=$q('#notifMsgBox');if(!mb)return;
  let names=Object.keys(dmUnread);
  mb.innerHTML=names.length?names.map(n=>friendRow({name:n},
   `<span style="font-weight:900;color:#e11d48">${dmUnread[n]} جديدة</span>`+friendChatBtnHtml(n))).join('')
   :'<p class="dim" style="font-weight:800">مفيش رسائل جديدة 💬</p>'});
 friendData().then(d=>{setFriendState(d);let el=$q('#notifBox');if(!el)return;
  let inc=d.incoming||[],out=d.outgoing||[],fr=d.friends||[];
  el.innerHTML=
   (inc.length?`<h3 style="margin:6px 0">📩 طلبات صداقة جايالك (${inc.length})</h3>`+inc.map(f=>friendRow(f,
     `<button class="pill pressable" style="background:var(--goodbg);color:var(--good);font-weight:900" onclick="friendRespond('${escH(f.name).replace(/'/g,"\\'")}',true)">✅ اقبل</button>
      <button class="pill pressable" style="background:var(--badbg);color:var(--bad);font-weight:900" onclick="friendRespond('${escH(f.name).replace(/'/g,"\\'")}',false)">❌ ارفض</button>`)).join('')
     :'<p class="dim" style="font-weight:800">مفيش طلبات صداقة جديدة 🔔 ابعت طلب من علامة + جنب أي اسم في لوحة الصدارة 🏆</p>')+
   (out.length?`<h3 style="margin:14px 0 6px">⏳ طلباتك المستنية الرد (${out.length})</h3>`+out.map(f=>friendRow(f)).join(''):'')+
   (fr.length?`<h3 style="margin:14px 0 6px">🤝 أصحابك (${fr.length})</h3>`+fr.map(f=>friendRow(f,friendChatBtnHtml(f.name))).join(''):'')+
   (d.central?'':'<p class="dim" style="font-size:13px">الطلبات على الجهاز ده بس لحد ما يتشغّل ملف SQL الجديد، وبعدها هتبقى مركزية بين كل الأجهزة.</p>');paintDmBadges()});
}
window.friendSend=async function(){
 let to=($q('#friendReqName')||{}).value?.trim();if(!to)return alert('اكتب اسم صاحبك بالظبط ✍️');
 if(to===user)return alert('مش هتبعت طلب صداقة لنفسك 😄');
 if(await sendFriendRequest(to))renderFriends()};
window.friendRespond=async function(from,accept){
 let r=await rpc('onyx_friend_respond',friendAuth({p_from:from,p_accept:!!accept}),10000);
 let st=!r.err&&r.v?(r.v.status||r.v):null;
 if(st==='auth'){sessionExpired();return} /* edit 90: was fake «بقيتوا أصحاب» */
 if(st==='none'||st==='notfound'){alert('الطلب ده مش موجود أو اترد عليه قبل كده 🔍 حدّث الصفحة وجرّب تاني');await refreshNotifications();return}
 if(r.err||!r.v){let[s,b]=B();b.friendIn=(b.friendIn||[]).filter(n=>n!==from);
  if(accept){b.friends=b.friends||[];if(!b.friends.includes(from))b.friends.push(from)}
  save(s)}
 alert(accept?'بقيتوا أصحاب 🤝🎉':'اترفض الطلب');
 await refreshNotifications();
 if($q('#adminStudentFriend'))return; /* edit 62: stay on the student view */
 if(lastBigView==='notifications')renderNotifications();
 else if(lastBigView==='leaderboard')renderLeaderboard();
 else renderFriends()};
function friendRow(f,btns){return `<div class="lbrow">
 ${f.avatar&&/^data:image\//.test(f.avatar)?`<img class="avatarImg" src="${escH(f.avatar)}" alt="">`:'<span style="font-size:28px">👤</span>'}
 <b>${escH(f.name)}${adminBadge(f.name)}${f.pts!=null?starTierHtml(f.pts):''}</b>
 ${f.pts!=null?`<span class="dim" style="font-size:13px;font-weight:700">⭐ ${f.pts}</span>`:''}
 <span style="margin-inline-start:auto;display:flex;gap:8px;flex-wrap:wrap">${btns||''}</span></div>`}
function renderFriends(){
 navEnter('big-friends');paintChrome();
 app.innerHTML=head('👥 الأصدقاء')+
  card('🤝 طلبات الصداقة',`<div id="friendReqBox"><p class="dim">بنجيب طلباتك…</p></div>
   <label style="font-weight:900">ابعت طلب صداقة بالاسم الفريد</label>
   <input id="friendReqName" placeholder="اسم صاحبك بالظبط…" onkeydown="if(event.key==='Enter')friendSend()">
   <button class="submit pressable" onclick="friendSend()">🤝 ابعت الطلب</button>`)+
  card('⚔️ تحدي صديق','<p class="dim" style="font-weight:800">نفس الأسئلة ليك ولصاحبك بالكود، وكل واحد باسمه الفريد وحسابه الخاص.</p><button class="submit pressable" onclick="bigView(\'friend\')">⚔️ اعمل أو ادخل تحدي</button>')+
  card('👥 غرفة مذاكرة','<p class="dim" style="font-weight:800">اعمل غرفة وشارك الكود مع صحابك وذاكروا مع بعض.</p><button class="submit pressable" onclick="bigView(\'room\')">👥 افتح الغرف</button>')+
  card('🏆 صدارة الأصدقاء','<button class="submit pressable" onclick="bigView(\'leaderboard\')">🏆 شوف الصدارة</button>')+'</section>';
 friendData().then(d=>{let el=$q('#friendReqBox');if(!el)return;
  let inc=d.incoming||[],out=d.outgoing||[],fr=d.friends||[];
  el.innerHTML=
   (inc.length?`<h3 style="margin:6px 0">📩 طلبات جايالك (${inc.length})</h3>`+inc.map(f=>friendRow(f,
     `<button class="pill pressable" style="background:var(--goodbg);color:var(--good);font-weight:900" onclick="friendRespond('${escH(f.name).replace(/'/g,"\\'")}',true)">✅ اقبل</button>
      <button class="pill pressable" style="background:var(--badbg);color:var(--bad);font-weight:900" onclick="friendRespond('${escH(f.name).replace(/'/g,"\\'")}',false)">❌ ارفض</button>`)).join(''):'')+
   (fr.length?`<h3 style="margin:14px 0 6px">🤝 أصحابك (${fr.length})</h3>`+fr.map(f=>friendRow(f,friendChatBtnHtml(f.name))).join('')
     :'<p class="dim" style="font-weight:800">لسه مفيش أصحاب — ابعت أول طلب 🤝</p>')+
   (out.length?`<h3 style="margin:14px 0 6px">⏳ طلبات مستنية الرد (${out.length})</h3>`+out.map(f=>friendRow(f)).join(''):'')+
   (d.central?'':'<p class="dim" style="font-size:13px">الطلبات على الجهاز ده بس لحد ما يتشغّل ملف SQL الجديد، وبعدها هتبقى مركزية بين كل الأجهزة.</p>');paintDmBadges()});
}

/* ---------- edit 57: private friend chat (1-to-1) ---------- */
let dmFriend=null,dmTimer=null,dmLastId=0,dmCentral=true,dmReply=null,dmSeenId=0;
window.openFriendChat=function(name){dmFriend=name;dmLastId=0;dmSeenId=0;dmCentral=true;dmReply=null;bigView('friendchat')};
async function paintDmBadges(){
 try{let r=await rpc('onyx_friend_unread',friendAuth(),8000);
  if(r.err||!r.v||typeof r.v!=='object')return;
  document.querySelectorAll('[data-dm-badge]').forEach(el=>{
   let n=+r.v[el.dataset.dmBadge]||0;
   el.textContent=n?' ('+n+' جديدة)':''})}catch(e){}}
function renderFriendChat(){
 if(!dmFriend)return renderFriends();
 navEnter('big-friendchat');paintChrome();
 app.innerHTML=head('💬 شات '+escH(dmFriend))+
  card('💬 '+escH(dmFriend),
  `<p class="dim" style="font-weight:700;margin:0">شات خاص بينك وبين ${escH(dmFriend)} بس 🤝</p>
   <div id="dmBox" style="max-height:52vh;overflow-y:auto;padding:6px 2px"><p class="dim">بنجيب الرسائل…</p></div>
   <p class="dim" id="dmNote" style="font-size:12px;font-weight:700"></p>
   <div id="dmReplyBar"></div>
   <div style="display:flex;gap:8px;margin-top:10px">
    <input id="dmInput" placeholder="اكتب رسالتك لصاحبك…" maxlength="500" style="flex:1;min-width:0;margin:0"
     onkeydown="if(event.key==='Enter')sendFriendChat()">
    <button class="pill pressable" style="background:var(--gold);color:#2e2203;font-weight:900;padding:10px 22px" onclick="sendFriendChat()">ابعت 📩</button>
   </div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
    <button class="pill pressable" onclick="bigView('friends')">→ الأصدقاء</button>
    <button class="pill pressable" onclick="loadFriendChat(true)">🔄 حدّث الشات</button>
   </div>`)+'</section>';
 loadFriendChat(true);
 clearInterval(dmTimer);
 dmTimer=setInterval(()=>{if(!$q('#dmBox')){clearInterval(dmTimer);return}loadFriendChat(false)},5000)}
window.loadFriendChat=async function(first){
 let box=$q('#dmBox');if(!box||!dmFriend)return;
 let r=await rpc('onyx_friend_chat_list',friendAuth({p_friend:dmFriend,p_after:first?0:dmLastId}),10000);
 if(!r.err&&r.v&&r.v.status==='auth'){try{syncWarn()}catch(e){} /* edit 90 */
  let note=$q('#dmNote');if(note)note.textContent='🔐 جلستك على الجهاز ده منتهية أو قديمة، فالشات المركزي واقف — سجّل خروج ودخول مرة واحدة. اللي تحت نسخة الجهاز ده بس.'}
 if(!r.err&&r.v&&r.v.status==='not_friends'){
  alert('الشات ده بين الأصحاب بس — ابعت طلب صداقة الأول 🤝');return renderFriends()}
 if(!r.err&&r.v&&Array.isArray(r.v.messages)){
  dmCentral=true;let note=$q('#dmNote');if(note)note.textContent='';if(r.v.seen_id!=null)dmSeenId=Math.max(dmSeenId,+r.v.seen_id||0);
  let msgs=processChatMsgs(applyQuoteCache('dm:'+dmFriend,r.v.messages),'dm',first);
  if(first)box.innerHTML=msgs.length?msgs.map(m=>chatMsgHtml(m,'dm')).join(''):'<p class="dim">لسه مفيش رسائل — ابعت أول رسالة 💬</p>';
  else if(msgs.length){if(dmLastId===0)box.innerHTML='';box.insertAdjacentHTML('beforeend',msgs.map(m=>chatMsgHtml(m,'dm')).join(''))}
  if(msgs.length){dmLastId=Math.max(dmLastId,...msgs.map(m=>+m.id||0));box.scrollTop=box.scrollHeight}
  paintSeen('dm');return}
 /* pre-v57 SQL / offline: this device's local copy only */
 dmCentral=false;let note=$q('#dmNote');
 if(note&&!r.v?.status)note.textContent='📴 الشات شغال على الجهاز ده بس لحد ما يتشغّل ملف SQL الجديد (supabase-v57.sql)، وبعده هيبقى بينك وبين صاحبك على كل الأجهزة.';
 let[,b]=B(),msgs=processChatMsgs(((b.dm||{})[dmFriend])||[],'dm',true);
 box.innerHTML=msgs.length?msgs.map(m=>chatMsgHtml(m,'dm')).join(''):'<p class="dim">لسه مفيش رسائل — ابعت أول رسالة 💬</p>';
 box.scrollTop=box.scrollHeight};
window.sendFriendChat=async function(){
 let inp=$q('#dmInput');if(!inp||!dmFriend)return;
 let msg=(inp.value||'').trim();if(!msg)return;
 inp.value='';let reply=dmReply;
 let r=await rpc('onyx_friend_chat_send',friendAuth(reply&&reply.id?{p_friend:dmFriend,p_msg:encodeQuoteMsg(msg,reply),p_reply_id:reply.id}:{p_friend:dmFriend,p_msg:msg}),10000);
 if(r.err&&reply&&reply.id) /* pre-v61 SQL: resend without quote rather than lose the message */
  r=await rpc('onyx_friend_chat_send',friendAuth({p_friend:dmFriend,p_msg:encodeQuoteMsg(msg,reply)}),10000);
 if(!r.err&&r.v&&r.v.status==='ok'){dmCentral=true;saveQuoteCache('dm:'+dmFriend,r.v.id,reply,msg);dmReply=null;paintReplyBar('dm');await loadFriendChat(false);return}
 if(!r.err&&r.v&&r.v.status==='not_friends')
  return alert('الشات ده بين الأصحاب بس — ابعت طلب صداقة الأول 🤝');
 if(!r.err&&r.v&&r.v.status==='auth'){let i2=$q('#dmInput');if(i2)i2.value=msg;sessionExpired();return} /* edit 90 */
 /* fallback: keep it on this device */
 let[s,b]=B();b.dm=b.dm||{};b.dm[dmFriend]=[...(b.dm[dmFriend]||[]),{id:Date.now(),name:user,msg,at:Date.now(),reply_name:reply?reply.name:null,reply_msg:reply?reply.msg:null}].slice(-200);dmReply=null;
 save(s);loadFriendChat(true)};

function renderPlan(){
 navEnter('big-plan');paintChrome();let[,b]=B(),p=b.plan2||null;
 let x=p?DATA.find(v=>v.id===p.subject):DATA[1];
 let days=p?Math.max(1,Math.ceil((new Date(p.date)-new Date(new Date().toISOString().slice(0,10)))/864e5)):7;
 let per=Math.ceil(x.units.length/days),s=store();
 let dayCards='';for(let d=0;d<days;d++){let us=x.units.slice(d*per,(d+1)*per);if(!us.length)break;
  let date=new Date();date.setDate(date.getDate()+d);
  dayCards+=`<div class="planDay" style="border-color:${x.hue}">
   <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
    <b style="font-size:18px">${d===days-1?'🌙':'📅'} يوم ${d+1} — ${date.toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long'})}</b>
    <span class="badge" style="background:${x.soft};color:${x.hue}">${us.length} محاضرة</span></div>
   <table style="width:100%;margin-top:10px"><thead><tr><th>المحاضرة</th><th>الحالة</th><th>ابدأ</th></tr></thead><tbody>
   ${us.map(u=>{let i=x.units.indexOf(u),done=!!s.done[x.id+i];
     return `<tr><td dir="auto"><b>${escH(title(u))}</b></td><td>${done?'✅ خلصتها':'⏳ لسه'}</td>
      <td><button class="pill pressable" onclick="curTab='lectures';openUnit=${i};subject('${x.id}')">▶️ ذاكر</button></td></tr>`}).join('')}
   </tbody></table>
   <p class="dim" style="font-weight:800;margin:10px 0 0">${d===days-1?'🌙 ليلة الامتحان: تلخيص ليلة الامتحان + امتحان شامل، ونام بدري.':'🎯 بعد المحاضرات: 20 سؤال بنك + فلاش كاردز المادة.'}</p></div>`}
 app.innerHTML=head('🗓️ خطة مذاكرة حسب الامتحان')+
 card('🗓️ اعمل خطتك',`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">
   <label>المادة<select id="planSub2" style="width:100%;padding:12px;border-radius:12px">${DATA.map(v=>`<option value="${v.id}" ${v.id===x.id?'selected':''}>${v.icon} ${v.ar}</option>`).join('')}</select></label>
   <label>تاريخ الامتحان<input type="date" id="planDate2" value="${p?p.date:''}" style="width:100%"></label></div>
  <button class="submit pressable" onclick="bigPlan2()">اعمل الخطة 🚀</button>
  ${p?`<div class="statgrid">
    <div class="statbox"><b>${x.icon}</b>${x.ar}</div>
    <div class="statbox"><b>${days}</b>📅 يوم لحد الامتحان</div>
    <div class="statbox"><b>${x.units.length}</b>🎓 محاضرة</div>
    <div class="statbox"><b>${per}</b>🎯 محاضرة / يوم</div></div>
   <div style="font-size:44px;text-align:center;margin-top:8px">${x.icon} 🗓️ 🏆</div>${dayCards}
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
    <button class="pill pressable" onclick="curTab='exams';subject('${x.id}')">📝 امتحن المادة</button>
    <button class="pill pressable" onclick="flashSet('${x.id}')">🃏 فلاش كاردز المادة</button>
    ${exportPdfBtn('خطة مذاكرة - ONYX','صدّر الخطة PDF')}</div>`
  :'<p class="dim" style="font-weight:800">اختار المادة وتاريخ الامتحان، والخطة هتتوزع على الأيام بجداول وروابط لكل محاضرة.</p>'}`)+'</section>';
}
window.bigPlan2=function(){let sub=$q('#planSub2').value,date=$q('#planDate2').value;
 if(!date)return alert('اختار تاريخ الامتحان الأول 📅');
 let[s,b]=B();b.plan2={subject:sub,date};save(s);bigView('plan')};


/* ---------- own quiz (daily / voice / friend) — closure-safe ---------- */
let myQuiz=null;window.myQuiz=null;
function quizPool(){let out=[];DATA.forEach(x=>{[...allQ(x),...trainQ(x)].forEach(o=>{let q=o.q;
 let opts=q.choices||q.options;if(q&&opts&&opts.length>=2&&typeof q.answer==='string'&&opts.includes(q.answer))
  out.push({subject:x.ar,icon:x.icon,q:q.q||q.question,options:opts.slice(),answer:q.answer,explain:q.explain_ar||q.explain||''})})});return out}
function seededSample(seed,n){let h=2166136261;for(let c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 let rnd=()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
 let a=quizPool();for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}
window.myQuizStart=function(title,qs,code,bonusKey){myQuiz={title,qs,i:0,score:0,code:code||null,bonusKey:bonusKey||null,answered:false};window.myQuiz=myQuiz;myQuizRender()};
window.myQuizRender=function(){let q=myQuiz.qs[myQuiz.i];
 if(!q){let[s,b]=B();b.bonusKeys=b.bonusKeys||[];
  /* Edit 82: bonus was paid on EVERY replay (daily/voice/friend could be
     farmed forever). Now: daily pays once per day, a friend code pays
     once, voice is practice with no points. Paid keys persist + merge. */
  let paid=0;
  if(myQuiz.bonusKey&&!myQuiz.bonusPaid&&!b.bonusKeys.includes(myQuiz.bonusKey)){
   myQuiz.bonusPaid=true;b.bonusKeys.push(myQuiz.bonusKey);paid=myQuiz.score*5;
   b.bonus=(b.bonus||0)+paid;
   b.ledger=b.ledger||[];if(paid>0)b.ledger.push({id:'bonus115-'+myQuiz.bonusKey,t:Date.now(),subject:'bonus',pts:paid});
   save(s);syncLedger()}
  app.innerHTML=head(myQuiz.title)+card('🎉 خلصت!',`<p style="font-size:22px">نتيجتك <b>${myQuiz.score}/${myQuiz.qs.length}</b>${paid?` وكسبت ${paid} نقطة ⭐`:myQuiz.bonusKey?' — بونص التحدي ده اتاخد قبل كده، دي محاولة تدريب':' — تدريب من غير نقط'}</p>
  ${myQuiz.code?`<p>كود نتيجتك للمقارنة: <code dir="ltr">${escH(myQuiz.code)}=${myQuiz.score}/${myQuiz.qs.length}</code></p>`:''}
  <button class="pill pressable" onclick="showBigHub()">رجوع للمركز</button>`)+'</section>';return}
 myQuiz.answered=false;
 app.innerHTML=head(myQuiz.title)+card(`سؤال ${myQuiz.i+1} من ${myQuiz.qs.length} • ${q.icon} ${escH(q.subject)}`,
 `<p dir="${qDir(q.q)}" style="font-size:19px;font-weight:800">${escH(q.q)}</p>
  <div id="voiceCtl"></div>
  <div class="list" style="margin-top:12px">${q.options.map((o,i)=>`<button class="card pressable" dir="${qDir(o)}" style="text-align:start" onclick="myQuizAnswer(${i})">${escH(String(o))}</button>`).join('')}</div>
  <div id="myFb"></div>`)+'</section>';injectVoiceControls(true)};
window.myQuizAnswer=function(i){if(!myQuiz||myQuiz.answered)return;myQuiz.answered=true;$$q('#app .list button').forEach(b=>{b.disabled=true;b.style.opacity=.65});
 let q=myQuiz.qs[myQuiz.i],ok=String(q.options[i])===String(q.answer);if(ok)myQuiz.score++;
 $q('#myFb').innerHTML=`<p style="font-weight:900;color:${ok?'var(--good)':'#e11d48'}">${ok?'✅ صح يا بطل!':'❌ الصح: '+escH(String(q.answer))}</p>
 <p class="dim">${escH(q.explain||'')}</p>
 <button class="pill pressable" onclick="myQuiz.i++;myQuizRender()">${myQuiz.i+1>=myQuiz.qs.length?'شوف النتيجة 🎉':'التالي ←'}</button>`};
window.bigFriendStart=function(code){if(isVisitorAccount())return visitorLocked();navEnter('big-friend');paintChrome();
 myQuizStart('⚔️ تحدي '+code,seededSample(code,10),code,'friend-'+code)};
/* ---------- Edit 127: rich pomodoro ---------- */
let pomoTimer=null;
let pomo={mode:'focus',total:25*60,left:25*60,running:false,endAt:0,cycle:0,task:'',subject:'',auto:true,sound:true,focusMin:25,shortMin:5,longMin:15,goal:4};
let pomoStats={day:'',sessions:0,focusSecs:0,breaks:0,history:[]};
function pomoKey(){return 'onyx_pomo_'+(typeof user!=='undefined'&&user?user:'guest')}
function pomoSave(){try{localStorage.setItem(pomoKey(),JSON.stringify({pomo:pomo,stats:pomoStats}))}catch(e){}}
function pomoLoad(){try{let d=JSON.parse(localStorage.getItem(pomoKey())||'null');if(d){Object.assign(pomo,d.pomo||{});Object.assign(pomoStats,d.stats||{})}}catch(e){}
 let today='';try{today=cairoDayKey()}catch(e){today=new Date().toDateString()}
 if(pomoStats.day!==today){pomoStats={day:today,sessions:0,focusSecs:0,breaks:0,history:pomoStats.history||[]}}
 if(pomo.running&&pomo.endAt){pomo.left=Math.max(0,Math.round((pomo.endAt-Date.now())/1000));if(pomo.left<=0){pomo.running=false;pomoFinish(true);return}}
 pomoEnsureTimer()}
function pomoEnsureTimer(){if(pomoTimer)return;pomoTimer=setInterval(()=>{if(!pomo.running)return;
  pomo.left=Math.max(0,Math.round((pomo.endAt-Date.now())/1000));
  if(pomo.left<=0){pomo.running=false;pomoFinish(false)}else pomoPaint()},500)}
function pomoDur(mode){return (mode==='focus'?pomo.focusMin:mode==='long'?pomo.longMin:pomo.shortMin)*60}
function pomoModeName(m){return m==='focus'?'🎯 وقت التركيز':m==='long'?'🌙 راحة طويلة':'☕ راحة قصيرة'}
function pomoFmt(sec){sec=Math.max(0,Math.round(sec));return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
function pomoBeep(){if(!pomo.sound)return;try{let ctx=new (window.AudioContext||window.webkitAudioContext)(),o=ctx.createOscillator(),g=ctx.createGain();
 o.connect(g);g.connect(ctx.destination);o.frequency.value=880;g.gain.setValueAtTime(.15,ctx.currentTime);
 g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+1.2);o.start();o.stop(ctx.currentTime+1.2)}catch(e){}}
function pomoNotify(msg){try{if(window.Notification&&Notification.permission==='granted')new Notification('🍅 ONYX بومودورو',{body:msg})}catch(e){}}
function pomoFinish(silent){let doneMode=pomo.mode;pomoBeep();
 if(doneMode==='focus'){pomoStats.sessions++;pomoStats.focusSecs+=pomo.total;pomo.cycle++;
  pomoStats.history.unshift({t:Date.now(),task:pomo.task||'جلسة تركيز',subject:pomo.subject||'',mins:Math.round(pomo.total/60)});
  pomoStats.history=pomoStats.history.slice(0,8);
  pomo.mode=(pomo.cycle>=pomo.goal)?'long':'short';if(pomo.mode==='long')pomo.cycle=0;
 }else{pomoStats.breaks++;pomo.mode='focus'}
 pomo.total=pomoDur(pomo.mode);pomo.left=pomo.total;
 let msg=doneMode==='focus'?'خلصت جلسة التركيز يا بطل 🎉 خد راحتك':'خلصت الراحة 💪 يلا جلسة تركيز جديدة';
 pomoNotify(msg);pomoSave();
 if(pomo.auto&&!silent){pomoStart()}else{pomoPaint();if(!silent)alert(msg)}}
window.pomoStart=function(){if(pomo.left<=0){pomo.total=pomoDur(pomo.mode);pomo.left=pomo.total}
 pomo.running=true;pomo.endAt=Date.now()+pomo.left*1000;pomoEnsureTimer();pomoSave();pomoPaint()};
window.pomoPause=function(){if(pomo.running)pomo.left=Math.max(0,Math.round((pomo.endAt-Date.now())/1000));
 pomo.running=false;pomoSave();pomoPaint()};
window.pomoReset=function(){pomo.running=false;pomo.total=pomoDur(pomo.mode);pomo.left=pomo.total;pomoSave();pomoPaint()};
window.pomoSkip=function(){pomo.running=false;
 if(pomo.mode==='focus'){pomo.cycle++;pomo.mode=(pomo.cycle>=pomo.goal)?'long':'short';if(pomo.mode==='long')pomo.cycle=0}
 else pomo.mode='focus';
 pomo.total=pomoDur(pomo.mode);pomo.left=pomo.total;pomoSave();pomoPaint()};
window.pomoAddMin=function(){pomo.left+=60;pomo.total+=60;if(pomo.running)pomo.endAt+=60000;pomoSave();pomoPaint()};
window.pomoSetMode=function(m){pomo.mode=m;pomo.running=false;pomo.total=pomoDur(m);pomo.left=pomo.total;pomoSave();pomoPaint()};
window.pomoPreset=function(f,s,l){pomo.focusMin=f;pomo.shortMin=s;pomo.longMin=l;pomo.running=false;
 pomo.total=pomoDur(pomo.mode);pomo.left=pomo.total;pomoSave();pomoPaint()};
window.pomoApplyCustom=function(){let f=parseInt(($q('#pomoFocusMin')||{}).value,10),s=parseInt(($q('#pomoShortMin')||{}).value,10),
 l=parseInt(($q('#pomoLongMin')||{}).value,10),g=parseInt(($q('#pomoGoal')||{}).value,10);
 if(f>0)pomo.focusMin=Math.min(180,f);if(s>0)pomo.shortMin=Math.min(60,s);if(l>0)pomo.longMin=Math.min(90,l);
 if(g>0)pomo.goal=Math.min(12,g);pomo.running=false;pomo.total=pomoDur(pomo.mode);pomo.left=pomo.total;pomoSave();pomoPaint()};
window.pomoField=function(){let t=$q('#pomoTask'),sb=$q('#pomoSubject');
 if(t)pomo.task=t.value.slice(0,80);if(sb)pomo.subject=sb.value;pomoSave()};
window.pomoToggle=function(k){pomo[k]=!pomo[k];pomoSave();pomoPaint()};
window.pomoAskNotify=function(){try{if(window.Notification)Notification.requestPermission().then(()=>pomoPaint())}catch(e){}};
window.pomoClearStats=function(){if(!confirm('تصفّر إحصائيات البومودورو بتاعة النهاردة؟'))return;
 pomoStats.sessions=0;pomoStats.focusSecs=0;pomoStats.breaks=0;pomoStats.history=[];pomoSave();pomoPaint()};
function pomoPaint(){let w=$q('#pomoWrap');if(!w)return;
 let pct=pomo.total>0?Math.min(100,Math.round((pomo.total-pomo.left)/pomo.total*100)):0;
 let circ=2*Math.PI*84,off=circ*(1-pct/100);
 let endTxt=pomo.running?new Date(pomo.endAt).toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}):'—';
 let dots='';for(let i=0;i<pomo.goal;i++)dots+='<span style="font-size:22px;opacity:'+(i<pomo.cycle?1:.25)+'">🍅</span>';
 let subjOpts='<option value="">من غير مادة</option>'+((typeof DATA!=='undefined'?DATA:[]).map(d=>
  '<option value="'+escH(d.ar||d.id)+'"'+(pomo.subject===(d.ar||d.id)?' selected':'')+'>'+escH((d.icon||'')+' '+(d.ar||d.id))+'</option>').join(''));
 let hist=pomoStats.history.length?pomoStats.history.map(h=>'<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--border,#3333)"><span>🍅 '+escH(h.task)+(h.subject?' • '+escH(h.subject):'')+'</span><b dir="ltr">'+h.mins+' min</b></div>').join(''):'<p class="dim">لسه مفيش جلسات خلصت النهاردة — أول جلسة هي الأهم 💪</p>';
 let focusH=Math.floor(pomoStats.focusSecs/3600),focusM=Math.round(pomoStats.focusSecs%3600/60);
 w.innerHTML=
 card('🍅 بومودورو تركيز',
  '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px">'
  +['focus','short','long'].map(m=>'<button class="pill pressable" style="'+(pomo.mode===m?'outline:2px solid var(--gold,#d4af37);font-weight:900':'')+'" onclick="pomoSetMode(\''+m+'\')">'+pomoModeName(m)+' ('+Math.round(pomoDur(m)/60)+')</button>').join('')
  +'</div>'
  +'<div style="position:relative;width:200px;height:200px;margin:0 auto">'
  +'<svg width="200" height="200" viewBox="0 0 200 200" style="transform:rotate(-90deg)"><circle cx="100" cy="100" r="84" fill="none" stroke="rgba(127,127,127,.25)" stroke-width="14"/>'
  +'<circle cx="100" cy="100" r="84" fill="none" stroke="'+(pomo.mode==='focus'?'#e11d48':'#16a34a')+'" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+circ+'" stroke-dashoffset="'+off+'"/></svg>'
  +'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">'
  +'<div dir="ltr" style="font-size:48px;font-weight:900;line-height:1">'+pomoFmt(pomo.left)+'</div>'
  +'<div class="dim" style="font-weight:800">'+pomoModeName(pomo.mode)+' • '+pct+'%</div>'
  +'<div class="dim">يخلص الساعة: '+endTxt+'</div></div></div>'
  +'<div style="text-align:center;margin:8px 0">'+dots+'<div class="dim">الدورة '+Math.min(pomo.cycle+ (pomo.mode==='focus'?1:0),pomo.goal)+' من '+pomo.goal+' — بعدها راحة طويلة 🌙</div></div>'
  +'<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
  +(pomo.running?'<button class="pill pressable" onclick="pomoPause()">⏸️ إيقاف مؤقت</button>'
                :'<button class="pill pressable" onclick="pomoStart()">▶️ '+(pomo.left<pomo.total?'كمّل':'ابدأ')+'</button>')
  +'<button class="pill pressable" onclick="pomoReset()">↺ من الأول</button>'
  +'<button class="pill pressable" onclick="pomoSkip()">⏭️ تخطي</button>'
  +'<button class="pill pressable" onclick="pomoAddMin()">+1 دقيقة</button></div>'
  +'<div style="display:grid;gap:8px;margin-top:14px">'
  +'<label>🎯 هتركز في إيه؟ <input id="pomoTask" maxlength="80" placeholder="مثال: مراجعة محاضرة اللوبس" value="'+escH(pomo.task)+'" oninput="pomoField()" style="width:100%;padding:10px;border-radius:12px"></label>'
  +'<label>📚 المادة <select id="pomoSubject" onchange="pomoField()" style="width:100%;padding:10px;border-radius:12px">'+subjOpts+'</select></label></div>')
 +card('⏱️ خطط جاهزة وإعداداتك',
  '<div style="display:flex;gap:8px;flex-wrap:wrap">'
  +'<button class="pill pressable" onclick="pomoPreset(25,5,15)">الكلاسيك 25/5</button>'
  +'<button class="pill pressable" onclick="pomoPreset(50,10,20)">العميق 50/10</button>'
  +'<button class="pill pressable" onclick="pomoPreset(15,3,10)">الخفيف 15/3</button>'
  +'<button class="pill pressable" onclick="pomoPreset(90,15,30)">الامتحان 90/15</button></div>'
  +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:12px">'
  +'<label>تركيز (د) <input id="pomoFocusMin" type="number" min="1" max="180" value="'+pomo.focusMin+'" style="width:100%;padding:8px;border-radius:10px"></label>'
  +'<label>راحة قصيرة (د) <input id="pomoShortMin" type="number" min="1" max="60" value="'+pomo.shortMin+'" style="width:100%;padding:8px;border-radius:10px"></label>'
  +'<label>راحة طويلة (د) <input id="pomoLongMin" type="number" min="1" max="90" value="'+pomo.longMin+'" style="width:100%;padding:8px;border-radius:10px"></label>'
  +'<label>جلسات قبل الراحة الطويلة <input id="pomoGoal" type="number" min="1" max="12" value="'+pomo.goal+'" style="width:100%;padding:8px;border-radius:10px"></label></div>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">'
  +'<button class="pill pressable" onclick="pomoApplyCustom()">✔️ طبّق إعداداتي</button>'
  +'<button class="pill pressable" onclick="pomoToggle(\'auto\')">'+(pomo.auto?'✅':'⬜')+' تشغيل تلقائي للجلسة اللي بعدها</button>'
  +'<button class="pill pressable" onclick="pomoToggle(\'sound\')">'+(pomo.sound?'🔔':'🔕')+' صوت التنبيه</button>'
  +'<button class="pill pressable" onclick="pomoAskNotify()">🔔 فعّل إشعارات المتصفح</button></div>'
  +'<p class="dim">إعداداتك ومهمتك وإحصائياتك بتتحفظ على جهازك، والمؤقت بيكمل حتى لو خرجت من الصفحة ورجعت.</p>')
 +card('📊 إنجازك النهاردة',
  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;text-align:center">'
  +'<div class="glass" style="padding:12px;border-radius:14px"><div style="font-size:28px;font-weight:900">'+pomoStats.sessions+'</div><div class="dim">جلسة تركيز خلصت 🍅</div></div>'
  +'<div class="glass" style="padding:12px;border-radius:14px"><div style="font-size:28px;font-weight:900" dir="ltr">'+focusH+'h '+focusM+'m</div><div class="dim">وقت تركيز فعلي</div></div>'
  +'<div class="glass" style="padding:12px;border-radius:14px"><div style="font-size:28px;font-weight:900">'+pomoStats.breaks+'</div><div class="dim">راحة خلصت ☕</div></div></div>'
  +'<h3 style="margin:14px 0 4px">آخر جلساتك</h3>'+hist
  +'<button class="pill pressable" style="margin-top:10px" onclick="pomoClearStats()">🗑️ صفّر إحصائيات النهاردة</button>')
 +card('💡 إزاي تستفيد منه صح؟',
  '<ul style="line-height:2;margin:0;padding-inline-start:20px">'
  +'<li>اكتب مهمة واحدة بس قبل ما تبدأ، واقفل أي حاجة تشتتك.</li>'
  +'<li>في وقت التركيز: مذاكرة بس — لو جت فكرة في دماغك اكتبها في «ملاحظاتي» وكمل.</li>'
  +'<li>في الراحة القصيرة: قوم اتحرك، اشرب مية، بص بعيد عن الشاشة — بلاش موبايل.</li>'
  +'<li>بعد '+pomo.goal+' جلسات خد الراحة الطويلة كاملة، دي اللي بتشحنك بجد 🌙</li>'
  +'<li>لو المادة تقيلة جرّب الخطة العميقة 50/10، ولو تعبان ابدأ بالخفيف 15/3.</li></ul>')
 +'</section>'}
function renderPomo(){navEnter('big-pomo');paintChrome();pomoLoad();
 app.innerHTML=head('🍅 بومودورو تركيز')+'<div id="pomoWrap"></div>';pomoPaint()}

window.bigView=function(v){
 if(!user)return;closeDrawer();lastBigView=v;
 if(isVisitorAccount()&&VISITOR_BLOCKED_VIEWS.has(v))return visitorLocked();
 if(v==='leaderboard')return renderLeaderboard();
 if(v==='flash')return renderFlash();
 if(v==='profile')return renderProfile();
 if(v==='account')return renderAccount();
 if(v==='settings')return renderSettings();
 if(v==='friends')return renderFriends();
 if(v==='notifications')return renderNotifications();
 if(v==='friendchat')return renderFriendChat();
 if(v==='plan')return renderPlan();
 if(v==='pomo')return renderPomo();
 if(v==='room')return renderRooms();
 if(v==='roomchat')return renderRoomChat();
 if(v==='daily'){navEnter('big-daily');paintChrome();let dk='daily-'+cairoDayKey(); /* Edit 93: fixed Cairo day */return myQuizStart('🎯 تحدي اليوم — 10 أسئلة',seededSample(dk,10),null,dk)}
 if(v==='voice'){navEnter('big-voice');paintChrome();myQuizStart('🎙️ أسئلة صوتية',seededSample('voice-'+Date.now(),10));setTimeout(()=>bigSpeak(),350);return}
 return origBigView(v);
};
/* Edit 112: filtered ONYX centre for visitors (study tools only, no
   points/streak header); students keep the original hub untouched. */
const origShowBigHub=window.showBigHub;
window.showBigHub=function(){
 if(!isVisitorAccount())return origShowBigHub();
 closeDrawer();navEnter('big');paintChrome();
 let feats=[['flash','🃏','فلاش كاردز'],['plan','🗓️','خطة مذاكرة'],['pomo','🍅','بومودورو'],
  ['search','🔍','بحث فوري'],['profile','👤','ملفي وإنجازاتي'],['account','🖼️','الصورة الشخصية وإعدادات الحساب'],
  ['notes','📝','ملاحظاتي'],['offline','📴','وضع أوفلاين'],['access','🔠','خط واختصارات'],['settings','⚙️','الإعدادات']];
 app.innerHTML=head('🚀 مركز ONYX')+`<p class="dim" style="font-weight:800">👀 وضع الزائر: أدوات المذاكرة بس — الصدارة والغرف والأصدقاء والتحديات والتنبيهات والأسئلة الصوتية للطلاب.</p><div class="grid">${feats.map(f=>`<button class="glass subj shine pressable" onclick="bigView('${f[0]}')"><span style="font-size:34px">${f[1]}</span><b style="display:block;margin-top:8px">${f[2]}</b></button>`).join('')}</div></section>`;};

/* ---------- study rooms: max 10 members + chat (edit 44);
   edit 55: max 3 rooms per user (create+join), creator/primary delete,
   primary-admin-only oversight of ALL rooms. Other admins are normal
   room users: no bypass anywhere. ---------- */
const ROOM_MAX=10,ROOM_USER_MAX=3;
let chatCode=null,chatTimer=null,chatLastId=0,chatCentral=true,roomReply=null;
let primaryViewRoom=null,primaryRoomsCache=[];
function roomTok(){return isAdmin?localStorage.getItem('onyx_admin_token'):localStorage.getItem('onyx_token')}
function roomAuth(code,extra){return{p_name:user,p_aid:isAdmin?adminId(user):null,p_token:roomTok(),p_code:code,...(extra||{})}}
function visibleRooms(b){let del=b.deletedRooms||{};
 return (b.rooms||[]).filter(r=>r&&r.code&&!((r.blockedAt||0)>(r.joinedAt||0))
  &&!(del[r.code]&&del[r.code]>=(r.joinedAt||0)))}
function roomLimitMsg(){return 'وصلت لحد الغرف: 3 غرف بس لكل واحد، الإنشاء والدخول مع بعض 👥 مش هتقدر تعمل أو تدخل غرفة جديدة غير لما عدد غرفك يقل عن 3.'}
function canDeleteRoom(r){return !!r&&(isPrimary()||(!!r.creator&&r.creator===user))}
/* Edit 75: room settings -- the room CREATOR or the PRIMARY ADMIN only
   (other admins manage only rooms they created, like delete). Change the
   room avatar (preset picker or uploaded photo) and remove members.
   Server enforces the same rule (v75 SQL); pre-SQL the change is local
   to this device and the note in the panel says so. A removed member is
   blocked from rejoining (server room_removed list + local tombstone). */
function canManageRoom(r){return canDeleteRoom(r)}
function roomAvatarHtml(r,size){let px=size||42;
 return r&&r.avatar&&/^data:image\//.test(r.avatar)
  ?`<img src="${escH(r.avatar)}" alt="" style="width:${px}px;height:${px}px;border-radius:50%;object-fit:cover;border:3px solid var(--gold);vertical-align:middle">`
  :`<span style="font-size:${Math.round(px*.72)}px;line-height:1">👥</span>`}
function findRoomAny(code){let[,b]=B();
 return (b.rooms||[]).find(x=>x.code===code)
  ||primaryRoomsCache.find(x=>x.code===code)
  ||(primaryViewRoom&&primaryViewRoom.code===code?primaryViewRoom:null)}
function roomAvatarPickerHtml(code,cur){
 return AVATAR_GROUPS.map((g,gi)=>{
  let items=Array.from({length:15},(_,i)=>{let src=g.make(i),sel=cur===src;
   return `<button type="button" class="pressable" aria-label="أفاتار غرفة ${g.label} ${i+1}" onclick="chooseRoomAvatar('${code}','${g.id}',${i})" style="padding:3px;border-radius:50%;border:3px solid ${sel?'var(--gold)':'transparent'};background:${sel?'var(--gold)':'transparent'};cursor:pointer;line-height:0"><img loading="lazy" src="${src}" alt="" style="width:100%;aspect-ratio:1;border-radius:50%;display:block"></button>`}).join('');
  return `<details ${gi===0?'open':''} style="margin:12px 0;text-align:right"><summary class="pill pressable" style="cursor:pointer;font-weight:900;padding:10px 16px">${g.label} — 15 أفاتار</summary><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:14px 0">${items}</div></details>`}).join('')}
window.closeRoomSettings=function(){let w=$q('#roomSettings');if(w)w.remove();
 if($q('#roomName'))renderRooms();else if($q('#chatBox')&&chatCode)renderRoomChat()};
window.roomSettings=function(code){let r=findRoomAny(code);if(!r)return;
 if(!canManageRoom(r))return alert('إعدادات الغرفة للي عملها أو البرايمري أدمن بس 🔒');
 closeRoomSettingsSilent();
 let members=[...new Set(r.members||[])];
 let w=document.createElement('div');w.id='roomSettings';w.setAttribute('role','dialog');
 w.setAttribute('aria-label','إعدادات غرفة '+r.name);
 w.style.cssText='position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,5,20,.6);backdrop-filter:blur(3px)';
 w.innerHTML=`<section class="glass anim-pop" style="max-width:560px;width:100%;padding:26px;max-height:92vh;overflow:auto;text-align:center;border-radius:24px">
  <h2 style="margin:6px 0;font-size:24px;font-weight:900">⚙️ إعدادات الغرفة</h2>
  <div>${roomAvatarHtml(r,110)}</div>
  <p style="font-weight:900;font-size:19px;margin:8px 0 0">${escH(r.name)}</p>
  <p class="dim" style="font-weight:700;margin:4px 0">كود: <code dir="ltr">${escH(r.code)}</code>${r.creator?' • اللي عملها: '+escH(r.creator):''} • ${members.length}/${ROOM_MAX} عضو</p>
  <p class="dim" style="font-size:13px;font-weight:700">الإعدادات دي للي عمل الغرفة أو البرايمري أدمن بس 🔒</p>
  <h3 style="font-weight:900;margin:18px 0 0">🎭 أفاتار الغرفة</h3>
  ${roomAvatarPickerHtml(code,r.avatar||'')}
  <label class="submit pressable" style="display:block;cursor:pointer;margin-top:14px">📷 ارفع صورة للغرفة
   <input type="file" accept="image/*" style="display:none" onchange="pickRoomAvatar(this,'${code}')"></label>
  ${r.avatar?`<button type="button" class="pill pressable" style="margin-top:12px;padding:10px 22px;font-weight:900" onclick="setRoomAvatar('${code}',null)">🗑️ شيل أفاتار الغرفة</button>`:''}
  <h3 style="font-weight:900;margin:22px 0 8px">👥 الأعضاء (${members.length}/${ROOM_MAX})</h3>
  <div style="display:grid;gap:8px;text-align:right">${members.map(m=>{
   let isCreator=r.creator&&m===r.creator,isSelf=m===user;
   let canRemove=!isSelf&&(!isCreator||isPrimary());
   return `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
    <b style="flex:1;min-width:120px">${escH(m)}${isCreator?' 👑 اللي عمل الغرفة':''}${isSelf?' (انت)':''}</b>
    ${canRemove?`<button type="button" class="pill pressable" style="background:var(--badbg);color:var(--bad);font-weight:900;padding:8px 16px" onclick="removeRoomMember('${code}','${escH(m).replace(/'/g,"\\'")}')">🚫 شيله من الغرفة</button>`:''}
   </div>`}).join('')||'<p class="dim">لسه مفيش أعضاء.</p>'}</div>
  <p class="dim" style="font-size:13px;font-weight:700">اللي يتشال من الغرفة مش هيقدر يدخلها تاني بالكود.</p>
  <p class="dim" id="roomSettingsNote" style="font-size:13px;font-weight:800"></p>
  <button type="button" class="pill pressable" style="margin-top:14px;padding:12px 28px;font-weight:900" onclick="closeRoomSettings()">اقفل ✖️</button>
 </section>`;
 w.addEventListener('click',e=>{if(e.target===w)closeRoomSettings()});
 document.body.appendChild(w)};
function closeRoomSettingsSilent(){let w=$q('#roomSettings');if(w)w.remove()}
async function applyRoomAvatar(code,avatar){
 let[s,b]=B(),local=(b.rooms||[]).find(x=>x.code===code);
 if(local){local.avatar=avatar;local.avatarAt=Date.now();local.avatarPending=true;save(s)}
 [primaryRoomsCache.find(x=>x.code===code),
  primaryViewRoom&&primaryViewRoom.code===code?primaryViewRoom:null]
  .forEach(r=>{if(r)r.avatar=avatar});
 let res=await rpc('onyx_room_set_avatar',{...roomAuth(code),p_avatar:avatar},10000);
 let status=res.v&&typeof res.v==='object'?res.v.status:res.v;
 if(!res.err&&status==='forbidden'){alert('إعدادات الغرفة للي عملها أو البرايمري أدمن بس 🔒');return}
 if(!res.err&&status==='ok'){let[s2,b2]=B(),l2=(b2.rooms||[]).find(x=>x.code===code);
  if(l2&&l2.avatarPending){l2.avatarPending=false;save(s2)}}
 roomSettings(code);
 let note=$q('#roomSettingsNote');
 if(note)note.textContent=(!res.err&&status==='ok')
  ?'✅ اتحفظ أفاتار الغرفة عند كل الأعضاء.'
  :'📴 اتحفظ على الجهاز ده بس دلوقتي — هيبقى عند الكل بعد تشغيل ملف SQL الجديد (v75) مرة واحدة.'}
window.chooseRoomAvatar=function(code,kind,i){applyRoomAvatar(code,avatarPreset(kind,i))};
window.setRoomAvatar=function(code,avatar){applyRoomAvatar(code,avatar)};
window.pickRoomAvatar=function(input,code){let f=input.files&&input.files[0];if(!f)return;
 let img=new Image(),url=URL.createObjectURL(f);
 img.onload=()=>{let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d');
  let m=Math.min(img.width,img.height);x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,256,256);
  URL.revokeObjectURL(url);applyRoomAvatar(code,c.toDataURL('image/jpeg',.82))};
 img.onerror=()=>{URL.revokeObjectURL(url);alert('الصورة دي ما اتقرتش، جرّب صورة تانية 📷')};
 img.src=url};
window.removeRoomMember=async function(code,name){let r=findRoomAny(code);if(!r)return;
 if(!canManageRoom(r))return alert('إعدادات الغرفة للي عملها أو البرايمري أدمن بس 🔒');
 if(name===user)return alert('مش هتقدر تشيل نفسك من الغرفة.');
 if(r.creator&&name===r.creator&&!isPrimary())
  return alert('مش هتقدر تشيل اللي عمل الغرفة 👑');
 if(!confirm('متأكد؟ «'+name+'» هيتشال من غرفة «'+r.name+'» ومش هيقدر يدخلها تاني بالكود.'))return;
 let res=await rpc('onyx_room_remove_member',{...roomAuth(code),p_member:name},10000);
 let status=res.v&&typeof res.v==='object'?res.v.status:res.v;
 if(!res.err&&status==='forbidden')
  return alert('إعدادات الغرفة للي عملها أو البرايمري أدمن بس 🔒');
 if(!res.err&&status==='creator')
  return alert('مش هتقدر تشيل اللي عمل الغرفة 👑');
 let[s,b]=B(),local=(b.rooms||[]).find(x=>x.code===code);
 if(local){local.members=(local.members||[]).filter(m=>m!==name);
  local.removed=local.removed||{};local.removed[name]=Date.now();save(s)}
 [primaryRoomsCache.find(x=>x.code===code),
  primaryViewRoom&&primaryViewRoom.code===code?primaryViewRoom:null]
  .forEach(x=>{if(x){x.members=(x.members||[]).filter(m=>m!==name);
   if(x.member_count!=null)x.member_count=Math.max(0,x.member_count-1)}});
 paintRoomMembers();roomSettings(code);
 let note=$q('#roomSettingsNote');
 if(note)note.textContent=(!res.err&&['ok','notfound'].includes(status))
  ?'✅ اتشال «'+name+'» من الغرفة ومش هيقدر يدخلها تاني بالكود.'
  :'📴 اتشال من عندك على الجهاز ده بس دلوقتي — الإزالة المركزية ومنع الرجوع هيشتغلوا بعد تشغيل ملف SQL الجديد (v75) مرة واحدة.'};
function markRoomRemoved(code){let[s,b]=B();
 b.deletedRooms=b.deletedRooms||{};b.deletedRooms[code]=Date.now();
 b.rooms=(b.rooms||[]).filter(x=>x.code!==code);save(s)}
function markRoomDeleted(code){
 let[s,b]=B();b.deletedRooms=b.deletedRooms||{};b.deletedRooms[code]=Date.now();
 b.rooms=(b.rooms||[]).filter(x=>x.code!==code);save(s)}
async function roomJoinRpc(name,code){
 let res=await rpc('onyx_room_join3',{...roomAuth(code),p_room_name:name});
 if(res.err||!(res.v&&typeof res.v==='object'&&res.v.status))
  res=await rpc('onyx_room_join2',{...roomAuth(code),p_room_name:name});
 return{res,status:res.v&&typeof res.v==='object'?res.v.status:res.v}}
function applyRoomRpc(code,v){
 if(!v||typeof v!=='object')return;
 let[s,b]=B(),r=(b.rooms||[]).find(x=>x.code===code);if(!r)return;let ch=false;
 if(v.name&&r.name===code&&v.name!==code){r.name=v.name;ch=true}
 if(v.creator&&r.creator!==v.creator){r.creator=v.creator;ch=true}
 if('avatar' in v&&!r.avatarPending&&r.avatar!==(v.avatar||null)){r.avatar=v.avatar||null;r.avatarAt=Date.now();ch=true}
 if(Array.isArray(v.members)&&v.members.length){
  let m=[...new Set([...(r.members||[]),...v.members])].filter(x=>!(r.removed||{})[x]);
  if(m.length!==(r.members||[]).length){r.members=m;ch=true}}
 if(ch)save(s)}
/* Edit 74: room names are unique (normalised like usernames: case,
   spaces, hamza/taa-marbuta variants) -- a second "ONYX" is rejected,
   "ONYX 2" is a different name and allowed. Server enforces it too
   (v74 SQL, status name_taken); this local check catches known rooms. */
function normRoomName(n){return String(n||'').trim().toLowerCase()
 .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
 .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[ـًٌٍَُِّْٰ]/g,'')
 .replace(/\s+/g,' ')}
window.createRoom=async function(){if(isVisitorAccount())return visitorLocked();
 /* Edit 50: creating takes a NAME and mints a random code; joining an
    existing room is by CODE ONLY (below), so knowing/guessing a room
    name no longer lets anyone in. */
 let name=($q('#roomCreateName')||{}).value?.trim();
 if(!name)return alert('اكتب اسم الغرفة الجديدة ✍️');
 let[,bKnown]=B();
 if((bKnown.rooms||[]).some(r=>r.name&&r.name!==r.code&&normRoomName(r.name)===normRoomName(name)))
  return alert('في غرفة بنفس الاسم «'+name+'» أصلًا 👥 أسماء الغرف لازم تبقى فريدة — جرّب اسم مختلف زي «'+name+' 2»');
 let[,b0]=B(),code;
 do{code='ROOM-'+Math.floor(100000+Math.random()*900000)}
 while(b0.rooms.some(r=>r.code===code)||(b0.deletedRooms||{})[code]);
 return joinRoomByCode(name,code,false,true)};
window.bigRoom=async function(){if(isVisitorAccount())return visitorLocked();
 /* Edit 50: room entry by code only, straight into the room chat. */
 let code=($q('#roomName')||{}).value?.trim().toUpperCase();
 if(!code)return alert('اكتب كود الغرفة ✍️');
 if(!/^ROOM-\d+$/.test(code))
  return alert('الدخول للغرفة بالكود بس 🔐 اكتب الكود زي ROOM-123456 — الاسم لوحده ما يدخّلكش');
 return joinRoomByCode(code,code,true,false)};
async function joinRoomByCode(name,code,direct,isCreate){
 let[s,b]=B();
 if((b.deletedRooms||{})[code])
  return alert('الغرفة دي اتمسحت ومش هينفع تدخلها تاني 🗑️');
 let r=b.rooms.find(r=>r.code===code);
 let visible=!!r&&visibleRooms(b).includes(r);
 /* Edit 55: 3 rooms total per user; primary admin exempt. Rooms already
    joined over the limit are grandfathered -- only NEW create/join stops. */
 if(!visible&&!isPrimary()&&visibleRooms(b).length>=ROOM_USER_MAX)
  return alert(roomLimitMsg());
 if(r&&(r.blockedAt||0)>(r.joinedAt||0)){ /* was full/limited: ask server before unblocking */
  let{res,status}=await roomJoinRpc(name,code);
  if(!res.err&&status==='deleted'){markRoomDeleted(code);
   alert('الغرفة دي اتمسحت من اللي عملها أو الإدارة الرئيسية 🗑️');return renderRooms()}
  if(!res.err&&status==='removed'){markRoomRemoved(code);
   alert('انت اتشلت من الغرفة دي من اللي عملها أو البرايمري أدمن 🚫 ومش هتقدر تدخلها تاني.');return renderRooms()}
  if(!res.err&&status==='full')return alert('الغرفة دي لسه كاملة ('+ROOM_MAX+'/'+ROOM_MAX+' أعضاء) 👥');
  if(!res.err&&status==='room_limit')return alert(roomLimitMsg());
  if(!res.err&&status==='ok'){let[s2,b2]=B(),r2=b2.rooms.find(x=>x.code===code);
   r2.joinedAt=Date.now();if(res.v.name&&r2.name===code)r2.name=res.v.name;
   if(!r2.members.includes(user))r2.members.push(user);save(s2);
   applyRoomRpc(code,res.v);
   return direct?openRoomChat(code):renderRooms()}
  return alert('السيرفر مش بيرد دلوقتي، حاول تاني 📡')}
 if(!r){r={name,code,members:[],joinedAt:Date.now()};if(isCreate)r.creator=user;b.rooms.push(r)}
 if(!r.members.includes(user)){
  if(r.members.length>=ROOM_MAX)return alert('الغرفة دي كاملة ('+ROOM_MAX+'/'+ROOM_MAX+' أعضاء) 👥 اعمل غرفة تانية أو استنى مكان يفضى');
  r.members.push(user)}
 save(s);
 /* central authority on the 10-member cap + 3-room limit + deleted
    tombstone (v55 SQL); pre-SQL/offline the local rules above apply */
 let{res,status}=await roomJoinRpc(name,code);
 applyRoomRpc(code,res.v);
 if(!res.err&&status==='deleted'){markRoomDeleted(code);
  alert('الغرفة دي اتمسحت من اللي عملها أو الإدارة الرئيسية 🗑️');return renderRooms()}
 if(!res.err&&status==='removed'){markRoomRemoved(code);
  alert('انت اتشلت من الغرفة دي من اللي عملها أو البرايمري أدمن 🚫 ومش هتقدر تدخلها تاني.');
  return renderRooms()}
 if(!res.err&&status==='name_taken'){
  let[s2,b2]=B();b2.rooms=(b2.rooms||[]).filter(x=>x.code!==code);save(s2);
  alert('في غرفة بنفس الاسم «'+name+'» أصلًا 👥 أسماء الغرف لازم تبقى فريدة — جرّب اسم مختلف زي «'+name+' 2»');
  return renderRooms()}
 if(!res.err&&(status==='full'||status==='room_limit')){
  let[s2,b2]=B(),r2=b2.rooms.find(x=>x.code===code);
  if(r2){r2.blockedAt=Date.now();save(s2)}
  alert(status==='full'?'الغرفة دي كاملة ('+ROOM_MAX+'/'+ROOM_MAX+' أعضاء) 👥 ما قدرتش تدخلها':roomLimitMsg());
  return renderRooms()}
 if(!res.err&&status==='ok'){let[s2,b2]=B(),r2=b2.rooms.find(x=>x.code===code);
  if(r2){r2.joinedAt=Date.now();save(s2)}}
 await syncRoomMembers(true);
 if(direct)return openRoomChat(code);
 renderRooms()}

/* Edit 55: delete a room -- creator or PRIMARY ADMIN only, enforced again
   on the server. Other admins delete only rooms they created. */
window.deleteRoom=async function(code,fromAdmin){
 let[,b]=B();
 let room=(b.rooms||[]).find(x=>x.code===code)
  ||primaryRoomsCache.find(x=>x.code===code)
  ||(primaryViewRoom&&primaryViewRoom.code===code?primaryViewRoom:null);
 if(!room)return;
 if(!canDeleteRoom(room))
  return alert('حذف الغرفة للي عملها أو البرايمري أدمن بس 🔒');
 if(!confirm('متأكد؟ غرفة «'+room.name+'» هتتمسح نهائيًا بالشات بتاعها عند كل الأعضاء، ومش هترجع تاني.'))return;
 let res=await rpc('onyx_room_delete',roomAuth(code),10000);
 let status=res.v&&typeof res.v==='object'?res.v.status:res.v;
 if(!res.err&&status==='forbidden')
  return alert('حذف الغرفة للي عملها أو البرايمري أدمن بس 🔒');
 let central=!res.err&&['ok','deleted','notfound'].includes(status);
 markRoomDeleted(code);
 if(primaryViewRoom&&primaryViewRoom.code===code)primaryViewRoom=null;
 alert(central?'اتمسحت الغرفة نهائيًا 🗑️'
  :'اتمسحت الغرفة من عندك 🗑️ الحذف ما وصلش للسيرفر دلوقتي (نت أو ملف SQL الجديد لسه ما اتشغلش)، فممكن تفضل ظاهرة عند الباقيين لحد ما الحذف المركزي يتفعل.');
 if(fromAdmin){paintPrimaryRooms();return}
 renderRooms()};

/* Edit 55: PRIMARY ADMIN ONLY -- every room, open any chat for oversight
   without joining (no member seat, no 3-room count), delete any room.
   The section is not rendered for Yassmen/El-Halawany and the server
   RPCs reject them; they use rooms like normal users. */
window.paintPrimaryRooms=async function(){
 let el=$q('#primaryRooms');if(!el||!isPrimary())return;
 el.innerHTML=card('👑 كل الغرف — برايمري أدمن بس','<p class="dim" style="font-weight:800">بنجيب كل الغرف…</p>');
 let res=await rpc('onyx_primary_rooms_list',
  {p_aid:'elsamahy',p_token:localStorage.getItem('onyx_admin_token')},15000);
 el=$q('#primaryRooms');if(!el)return;
 if(res.err||!Array.isArray(res.v)){
  el.innerHTML=card('👑 كل الغرف — برايمري أدمن بس',
   '<p class="dim" style="font-weight:800">⚠️ قائمة كل الغرف ومراقبة الشات محتاجة تشغيل <b dir="ltr">supabase-v55.sql</b> مرة واحدة في Supabase. القسم ده بيظهر ليك انت بس كبرايمري أدمن، وياسمين والحلواني ما يشوفوهوش أصلًا.</p>');
  return}
 primaryRoomsCache=res.v;
 el.innerHTML=card('👑 كل الغرف ('+res.v.length+') — برايمري أدمن بس',
  (res.v.map((r,i)=>`<div class="planDay">
    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center">
     <b style="font-size:18px">${roomAvatarHtml(r,42)} ${escH(r.name)}</b>
     <span class="badge" style="background:var(--goodbg);color:var(--good)">${r.member_count}/${ROOM_MAX} عضو</span></div>
    <p class="dim" style="font-weight:700;margin:8px 0">كود: <code dir="ltr">${escH(r.code)}</code> • اللي عملها: ${escH(r.creator||'—')} • الأعضاء: ${(r.members||[]).map(escH).join('، ')||'—'}${r.last_activity?' • آخر نشاط: '+fmtDate(new Date(r.last_activity).getTime()):''}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
     <button class="pill pressable" style="background:var(--gold);color:#2e2203;font-weight:900;padding:10px 20px" onclick="primaryOpenRoom(${i})">👁️ افتح الشات للمراقبة</button>
     <button class="pill pressable" style="font-weight:900;padding:10px 20px" onclick="roomSettings('${r.code}')">⚙️ إعدادات الغرفة</button>
     <button class="pill pressable" style="background:var(--badbg);color:var(--bad);font-weight:900;padding:10px 20px" onclick="deleteRoom('${r.code}',true)">🗑️ امسح الغرفة</button>
    </div></div>`).join('')
   ||'<p class="dim" style="font-weight:800">لسه مفيش غرف.</p>')
  +'<p class="dim" style="font-weight:700">تقدر تفتح شات أي غرفة للمراقبة من غير ما تدخل عضو فيها، وتمسح أي غرفة لو لقيت تجاوز. ده ليك انت بس كبرايمري أدمن.</p>')};
window.primaryOpenRoom=function(i){
 if(!isPrimary())return alert('مراقبة الغرف للبرايمري أدمن بس 🔒');
 let room=primaryRoomsCache[i];if(!room)return;
 let[s,b]=B(),local=(b.rooms||[]).find(x=>x.code===room.code);
 if(local)return openRoomChat(room.code);
 if((room.members||[]).includes(user)){ /* already a member centrally */
  b.rooms.push({name:room.name,code:room.code,creator:room.creator||null,
   members:[...(room.members||[])],joinedAt:Date.now()});save(s);
  return openRoomChat(room.code)}
 /* view-only placeholder: never saved, never auto-joined by syncRooms */
 primaryViewRoom={...room,members:[...(room.members||[])]};
 chatCode=room.code;chatLastId=0;chatCentral=true;bigView('roomchat')};

/* Edit 53: room leaderboard said 3 members while inside the room showed 1.
   Local room.members only ever contained SELF (joining adds only you), and
   nothing merged the central room_members back in -- renderRooms only
   healed the room NAME from the leaderboard RPC. Now every rooms/chat
   open unions central members (same RPC the leaderboard uses, so counts
   always agree) into the local copy and repaints. */
let roomSyncAt=0;
async function syncRoomMembers(force){
 if(!force&&Date.now()-roomSyncAt<10000)return false;
 roomSyncAt=Date.now();
 try{let r=await rpc('onyx_rooms_leaderboard',{},10000);
  if(r.err||!Array.isArray(r.v))return false;
  let rows=dedupeRoomRows(r.v),[s2,b2]=B(),changed=false;
  rows.forEach(o=>{
   let room=b2.rooms.find(x=>x.code===o.code||x.name===o.code||o.name===x.code);
   if(!room)return;
   /* Edit 75: central member list is authoritative, so a removed
      member disappears here too (union would resurrect them). */
   let merged=[...new Set((o.members||[]).filter(m=>m&&!isTestName(m)&&!(room.removed||{})[m]))];
   if(merged.length&&(merged.length!==(room.members||[]).length
     ||merged.some(m=>!(room.members||[]).includes(m)))){
     room.members=merged;changed=true}
   if(o.creator&&room.creator!==o.creator){room.creator=o.creator;changed=true}
   if('avatar' in o&&!room.avatarPending&&room.avatar!==(o.avatar||null)){room.avatar=o.avatar||null;room.avatarAt=Date.now();changed=true}
   if(room.name===room.code&&o.name&&o.name!==o.code){room.name=o.name;changed=true}});
  if(changed)save(s2);
  return changed}catch(e){return false}}
function paintRoomMembers(){
 let[,b]=B(),r=(b.rooms||[]).find(x=>x.code===chatCode)
  ||(primaryViewRoom&&primaryViewRoom.code===chatCode?primaryViewRoom:null);
 if(!r)return;
 let c=$q('#roomMemberCount'),l=$q('#roomMembersLine');
 if(c)c.textContent=(r.member_count!=null?r.member_count:(r.members||[]).length)+'/'+ROOM_MAX+' عضو';
 if(l)l.textContent='الأعضاء: '+(r.members||[]).join('، ')}
let healedRoomCodes=new Set();
function renderRooms(){
 primaryViewRoom=null;
 navEnter('big-room');paintChrome();let[,b]=B();
 /* Edit 45: local duplicate named after another room's code -> hide it
    (blocked stamp sticks through progress merge) and heal code-names. */
 let codes=new Set(b.rooms.map(r=>r.code)),changed=false;
 b.rooms.forEach(r=>{if(r.name!==r.code&&codes.has(r.name)&&(r.blockedAt||0)<=(r.joinedAt||0)){
   r.blockedAt=Date.now();changed=true}});
 if(changed){let[s]=B();save(s)}
 syncRoomMembers(true).then(ch=>{if(ch&&$q('#roomName'))renderRooms()});
 let mine=visibleRooms(b);
 app.innerHTML=head('👥 غرفة مذاكرة')+
 card('👥 غرف المذاكرة',`<p class="dim" style="font-weight:800">اعمل غرفة وشارك كودها مع صحابك، والدخول بالكود بس على طول. كل غرفة <b>10 أعضاء كحد أقصى</b> وفيها شات للأعضاء 💬 وكل واحد ليه <b>3 غرف بس</b> إنشاء ودخول مع بعض${isPrimary()?' — وانت كبرايمري أدمن من غير حد 👑':` (انت في ${mine.length}/3)`}.</p>
  <label style="font-weight:900">🔐 ادخل غرفة موجودة بالكود بس</label>
  <input id="roomName" dir="ltr" placeholder="ROOM-123456" onkeydown="if(event.key==='Enter')bigRoom()">
  <button class="submit pressable" onclick="bigRoom()">ادخل بالكود على طول 🚪</button>
  <label style="font-weight:900;display:block;margin-top:16px">✨ اعمل غرفة جديدة</label>
  <input id="roomCreateName" placeholder="اسم الغرفة الجديدة…" onkeydown="if(event.key==='Enter')createRoom()">
  <button class="pill pressable" style="font-weight:900;padding:12px 22px" onclick="createRoom()">اعمل غرفة وطلّع كودها 👥</button>
  <p class="dim" style="font-weight:700">شارك الكود بس مع اللي عايزهم يدخلوا — الاسم لوحده ما يدخّلش حد.</p>
  <div style="display:grid;gap:12px;margin-top:16px">${mine.map(r=>`
   <div class="planDay">
    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center">
     <b style="font-size:18px">${roomAvatarHtml(r,42)} ${escH(r.name)}</b>
     <span class="badge" style="background:${(r.members||[]).length>=ROOM_MAX?'var(--badbg)':'var(--goodbg)'};color:${(r.members||[]).length>=ROOM_MAX?'var(--bad)':'var(--good)'}">${(r.members||[]).length}/${ROOM_MAX} عضو${(r.members||[]).length>=ROOM_MAX?' — كاملة':''}</span></div>
    <p class="dim" style="font-weight:700;margin:8px 0">كود: <code dir="ltr">${escH(r.code)}</code>${r.creator?' • اللي عملها: '+escH(r.creator):''} • الأعضاء: ${(r.members||[]).map(escH).join('، ')||'—'}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
     <button class="pill pressable" style="background:var(--gold);color:#2e2203;font-weight:900;padding:10px 20px" onclick="openRoomChat('${r.code}')">💬 افتح شات الغرفة</button>
     ${canManageRoom(r)?`<button class="pill pressable" style="font-weight:900;padding:10px 20px" onclick="roomSettings('${r.code}')">⚙️ إعدادات الغرفة</button>`:''}
     ${canDeleteRoom(r)?`<button class="pill pressable" style="background:var(--badbg);color:var(--bad);font-weight:900;padding:10px 20px" onclick="deleteRoom('${r.code}')">🗑️ امسح الغرفة</button>`:''}
    </div>
   </div>`).join('')||'<p class="dim">لسه مفيش غرف — اعمل أول غرفة وشارك اسمها مع صحابك 👥</p>'}</div>`)+'</section>';
 }
window.openRoomChat=function(code){primaryViewRoom=null;chatCode=code;chatLastId=0;chatCentral=true;roomReply=null;bigView('roomchat')};
/* Edit 61: WhatsApp-style reply — quote a specific earlier message.
   The quoted snapshot (reply_name/reply_msg) travels with the new
   message; the server re-derives it from the quoted id inside the
   same conversation, so nobody can forge a quote. */
/* Edit 64: seen indicator under my messages. Friend chat: server
   returns seen_id (highest of my messages the friend opened the chat
   past); room chat: server returns each member's last-read id. The
   5s poll repaints the labels in place, no re-render needed. */
let roomReads=[];
function seenLabel(ctx,id){
 if(ctx==='dm')return (+id<=dmSeenId)?'✓✓ تمت المشاهدة 👁️':'✓ اتبعتت';
 let names=(roomReads||[]).filter(r=>r.name!==user&&+r.last_read_id>=+id).map(r=>r.name);
 return names.length?'👁️ شافها '+names.join('، '):'✓ اتبعتت'}
function paintSeen(ctx){
 document.querySelectorAll('[data-seen-ctx="'+ctx+'"]').forEach(el=>{
  el.textContent=seenLabel(ctx,el.dataset.seenId)})}
/* Edit 63: quote must survive sending. Before supabase-v61.sql runs,
   the central send falls back to the old function WITHOUT the quote,
   so the sent message came back plain. Keep a local quote cache keyed
   by conversation + message id and merge it into every central load;
   once v61 runs the server returns the quote itself and the cache is
   just a no-op backup. */
function quoteCache(){try{return JSON.parse(localStorage.getItem('onyx_quote_cache')||'{}')}catch(e){return{}}}
function saveQuoteCache(key,id,reply,msg){
 if(!reply||!reply.msg)return;
 let c=quoteCache();c[key]=c[key]||{};
 c[key][id||('pending:'+Date.now())]={reply_id:reply.id||null,reply_name:reply.name||'',reply_msg:reply.msg,msg:msg,at:Date.now()};
 let ks=Object.keys(c[key]);if(ks.length>100)ks.slice(0,ks.length-100).forEach(k=>delete c[key][k]);
 try{localStorage.setItem('onyx_quote_cache',JSON.stringify(c))}catch(e){}}
function applyQuoteCache(key,msgs){
 let c=quoteCache()[key];if(!c||!Array.isArray(msgs))return msgs;
 let changed=false;
 msgs.forEach(m=>{
  if(m.reply_msg)return;
  let q=m.id&&c[m.id];
  if(!q){let pk=Object.keys(c).find(k=>k.startsWith('pending:')&&c[k].msg===m.msg&&m.name===user);
   if(pk){q=c[pk];if(m.id){c[m.id]=q;delete c[pk];changed=true}}}
  if(q){m.reply_id=q.reply_id;m.reply_name=q.reply_name;m.reply_msg=q.reply_msg}});
 if(changed){let all=quoteCache();all[key]=c;
  try{localStorage.setItem('onyx_quote_cache',JSON.stringify(all))}catch(e){}}
 return msgs}
function paintReplyBar(ctx){
 let el=$q(ctx==='dm'?'#dmReplyBar':'#roomReplyBar');if(!el)return;
 let r=ctx==='dm'?dmReply:roomReply;
 el.innerHTML=r?`<div class="chatReplyBar"><div class="chatQuote"><b>↩️ رد على ${escH(r.name)}</b><span dir="auto">${escH(r.msg)}</span></div><button type="button" class="chatReplyCancel" data-cancel-reply="${ctx}" aria-label="إلغاء الرد">✕</button></div>`:'';
}
document.addEventListener('click',e=>{
 let c=e.target.closest&&e.target.closest('[data-cancel-reply]');
 if(c){if(c.dataset.cancelReply==='dm')dmReply=null;else roomReply=null;
  paintReplyBar(c.dataset.cancelReply);return}
 let b=e.target.closest&&e.target.closest('[data-chat-reply]');
 if(b){let r={id:+b.dataset.replyId||null,name:b.dataset.replyName||'',msg:b.dataset.replyMsg||''};
  if(b.dataset.chatReply==='dm'){dmReply=r;paintReplyBar('dm');let i=$q('#dmInput');if(i)i.focus()}
  else{roomReply=r;paintReplyBar('room');let i=$q('#chatInput');if(i)i.focus()}
  return}
 let q=e.target.closest&&e.target.closest('[data-quote-jump]');
 if(q){let t=document.getElementById(q.dataset.quoteJump);
  if(t){t.scrollIntoView({behavior:'smooth',block:'center'});
   t.classList.add('chatMsgFlash');setTimeout(()=>t.classList.remove('chatMsgFlash'),1600)}}
});

/* Edit 66: the quote must be visible to the OTHER person too. Before the
   v61/v64 SQL runs the server stores no quote columns, so the quote rides
   inside the message text itself as a tiny invisible marker (reply id, or
   a compact snapshot for local messages). Every updated client strips the
   marker and renders the quote box — sender and receiver alike.
   Edit 68: emoji reactions the same way — a reaction is a tiny encoded
   message targeting a message id; clients aggregate the latest reaction
   per person and render chips under the target. Sending the same emoji
   again removes it. No SQL needed for either. */
const QMARK='\u2063ONYXQ:',RMARK='\u2063ONYXR:';
const REACT_EMOJIS=['❤️','😂','😮','😢','👍','🔥'];
let chatIndex={dm:{},room:{}},chatReactions={dm:{},room:{}};
function encodeQuoteMsg(msg,reply){if(!reply||!reply.msg)return msg;
 if(reply.id)return (msg+QMARK+reply.id).slice(0,500);
 try{let snap=btoa(unescape(encodeURIComponent(JSON.stringify({n:reply.name||'',m:String(reply.msg).slice(0,100)}))));
  return (msg+QMARK+'~'+snap).slice(0,500)}catch(e){return msg}}
function reactionChipsHtml(ctx,id){let r=(chatReactions[ctx]||{})[id]||{};
 let by={};Object.keys(r).forEach(n=>{if(r[n]){(by[r[n]]=by[r[n]]||[]).push(n)}});
 return Object.keys(by).map(e=>`<span class="chatReactChip" title="${escH(by[e].join('، '))}">${e} ${by[e].length}</span>`).join('')}
function paintReactions(ctx,id){let el=document.querySelector('[data-reactions="'+ctx+'-'+id+'"]');
 if(el)el.innerHTML=reactionChipsHtml(ctx,id)}
function processChatMsgs(msgs,ctx,first){
 if(first){chatIndex[ctx]={};chatReactions[ctx]={}}
 let normal=[];
 (msgs||[]).forEach(m=>{if(!m||typeof m.msg!=='string')return;
  if(m.msg.startsWith(RMARK)){let rest=m.msg.slice(RMARK.length),i=rest.indexOf(':');
   if(i>0){let target=rest.slice(0,i),emoji='';try{emoji=decodeURIComponent(rest.slice(i+1))}catch(e){}
    chatReactions[ctx][target]=chatReactions[ctx][target]||{};
    if(emoji)chatReactions[ctx][target][m.name]=emoji;else delete chatReactions[ctx][target][m.name];
    if(!first)paintReactions(ctx,target)}
   return}
  let qi=m.msg.indexOf(QMARK);
  if(qi>=0){let tail=m.msg.slice(qi+QMARK.length);m.msg=m.msg.slice(0,qi);
   if(/^\d+$/.test(tail)){m.reply_id=+tail;
    let orig=chatIndex[ctx][tail];
    if(orig&&!m.reply_msg){m.reply_name=orig.name;m.reply_msg=orig.msg}}
   else if(tail.startsWith('~')){try{let snap=JSON.parse(decodeURIComponent(escape(atob(tail.slice(1)))));
     if(!m.reply_msg){m.reply_name=snap.n;m.reply_msg=snap.m}}catch(e){}}}
  if(m.id)chatIndex[ctx][m.id]={name:m.name,msg:m.msg};
  normal.push(m)});
 /* second pass: quotes whose original arrived in the same batch */
 normal.forEach(m=>{if(m.reply_id&&!m.reply_msg){let orig=chatIndex[ctx][m.reply_id];
  if(orig){m.reply_name=orig.name;m.reply_msg=orig.msg}}});
 return normal}
async function sendReaction(ctx,targetId,emoji){
 let cur=((chatReactions[ctx]||{})[targetId]||{})[user]||'';
 let next=cur===emoji?'':emoji;
 let body=RMARK+targetId+':'+encodeURIComponent(next);
 if(ctx==='dm'){let r=await rpc('onyx_friend_chat_send',friendAuth({p_friend:dmFriend,p_msg:body}),10000);
  if(!r.err&&r.v&&r.v.status==='ok'){await loadFriendChat(false);return}
  let[s,b]=B();b.dm=b.dm||{};b.dm[dmFriend]=[...(b.dm[dmFriend]||[]),{id:Date.now(),name:user,msg:body,at:Date.now()}].slice(-200);
  save(s);loadFriendChat(true);return}
 let r=await rpc('onyx_room_chat_send',{...roomAuth(chatCode),p_msg:body},10000);
 if(!r.err&&r.v&&r.v.status==='ok'){await loadRoomChat(false);return}
 let[s,b]=B(),room=(b.rooms||[]).find(x=>x.code===chatCode);if(!room)return;
 room.chat=[...(room.chat||[]),{id:Date.now(),name:user,msg:body,at:Date.now()}].slice(-200);
 save(s);loadRoomChat(true)}
document.addEventListener('click',e=>{
 let b=e.target.closest&&e.target.closest('[data-react]');if(!b)return;
 sendReaction(b.dataset.react,b.dataset.reactId,b.dataset.reactEmoji)});

function chatMsgHtml(m,ctx){
 let mine=m.name===user,at=m.at?new Date(m.at):null;
 let qName=m.reply_name||(m.reply&&m.reply.name),qMsg=m.reply_msg||(m.reply&&m.reply.msg);
 let viewOnly=ctx==='room'&&primaryViewRoom&&primaryViewRoom.code===chatCode&&
  !(B()[1].rooms||[]).some(x=>x.code===chatCode);
 return `<div ${m.id?`id="cmsg-${ctx}-${m.id}"`:''} style="display:flex;${mine?'justify-content:flex-start':'justify-content:flex-end'}">
  <div style="max-width:82%;padding:10px 14px;border-radius:16px;margin-top:8px;${mine?'background:linear-gradient(135deg,var(--accent),var(--gold));color:#fff':'background:var(--surface2);border:2px solid var(--border)'}">
   <b style="font-size:13px">${escH(m.name)}${adminBadge(m.name)}</b>
   ${qMsg?`<div class="chatQuote" ${m.reply_id?`data-quote-jump="cmsg-${ctx}-${m.reply_id}" title="روح للرسالة الأصلية"`:''}><b>${escH(qName||'')}</b><span dir="auto">${escH(qMsg)}</span></div>`:''}
   <div dir="auto" style="white-space:pre-wrap;line-height:1.7">${escH(m.msg)}</div>
   ${at?`<div style="font-size:11px;opacity:.75;font-weight:700">${at.toLocaleTimeString('ar-EG-u-nu-latn',{hour:'numeric',minute:'2-digit'})}</div>`:''}
   ${mine&&m.id?`<div class="chatSeen" data-seen-ctx="${ctx}" data-seen-id="${m.id}">${seenLabel(ctx,m.id)}</div>`:''}
   ${viewOnly?'':`<button type="button" class="chatReplyBtn" data-chat-reply="${ctx}" data-reply-id="${m.id||''}" data-reply-name="${escH(m.name)}" data-reply-msg="${escH(m.msg)}">↩️ رد</button>`}
   ${m.id?`<div class="chatReactBar"><span data-reactions="${ctx}-${m.id}" style="display:flex;gap:4px;flex-wrap:wrap">${reactionChipsHtml(ctx,m.id)}</span>${viewOnly?'':REACT_EMOJIS.map(e=>`<button type="button" class="chatReactBtn" data-react="${ctx}" data-react-id="${m.id}" data-react-emoji="${e}" title="تفاعل ${e}" aria-label="تفاعل ${e}">${e}</button>`).join('')}</div>`:''}
  </div></div>`}
function renderRoomChat(){
 navEnter('big-roomchat');paintChrome();let[,b]=B();
 let local=(b.rooms||[]).find(x=>x.code===chatCode);
 let viewing=!!primaryViewRoom&&primaryViewRoom.code===chatCode&&!local;
 let r=local||(viewing?primaryViewRoom:null);
 if(!r)return renderRooms();
 let viewOnly=viewing&&!(r.members||[]).includes(user);
 app.innerHTML=head('💬 شات غرفة '+escH(r.name))+
 card(roomAvatarHtml(r,42)+' '+escH(r.name)+` — <span id="roomMemberCount">${r.member_count!=null?r.member_count:(r.members||[]).length}/${ROOM_MAX} عضو</span>`,
  `${viewOnly?'<p style="font-weight:900;background:var(--badbg);color:var(--bad);border-radius:12px;padding:10px 14px">👑 مراقبة برايمري أدمن: انت بتتفرج على الشات بس ومش عضو في الغرفة دي، فمش هتقدر تبعت. لو لقيت تجاوز امسح الغرفة من الزرار تحت.</p>':''}
   <p class="dim" id="roomMembersLine" style="font-weight:700;margin:0">الأعضاء: ${(r.members||[]).map(escH).join('، ')}</p>
   ${r.creator?`<p class="dim" style="font-weight:700;margin:4px 0 0">اللي عمل الغرفة: ${escH(r.creator)} • كود: <code dir="ltr">${escH(r.code)}</code></p>`:''}
   <div id="chatBox" style="max-height:52vh;overflow-y:auto;padding:6px 2px"><p class="dim">بنجيب الرسائل…</p></div>
   <p class="dim" id="chatNote" style="font-size:12px;font-weight:700"></p>
   ${viewOnly?'':'<div id="roomReplyBar"></div>'}
   ${viewOnly?'':`<div style="display:flex;gap:8px;margin-top:10px">
    <input id="chatInput" placeholder="اكتب رسالتك للغرفة…" maxlength="500" style="flex:1;min-width:0;margin:0"
     onkeydown="if(event.key==='Enter')sendRoomChat()">
    <button class="pill pressable" style="background:var(--gold);color:#2e2203;font-weight:900;padding:10px 22px" onclick="sendRoomChat()">ابعت 📩</button>
   </div>`}
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
    <button class="pill pressable" onclick="${viewing?'adminPanel()':"bigView('room')"}">→ ${viewing?'لوحة الإدارة':'كل الغرف'}</button>
    ${canManageRoom(r)?`<button class="pill pressable" style="font-weight:900" onclick="roomSettings('${r.code}')">⚙️ إعدادات الغرفة</button>`:''}
    ${canDeleteRoom(r)?`<button class="pill pressable" style="background:var(--badbg);color:var(--bad);font-weight:900" onclick="deleteRoom('${r.code}')">🗑️ امسح الغرفة</button>`:''}
   </div>`)+'</section>';
 loadRoomChat(true);syncRoomMembers(true).then(()=>paintRoomMembers());
 clearInterval(chatTimer);
 chatTimer=setInterval(()=>{if(!$q('#chatBox')){clearInterval(chatTimer);return}loadRoomChat(false);syncRoomMembers().then(()=>paintRoomMembers())},5000)}
async function loadRoomChat(first){
 let box=$q('#chatBox');if(!box||!chatCode)return;
 let r=await rpc('onyx_room_chat_list',{...roomAuth(chatCode),p_after:first?0:chatLastId},10000);
 if(!r.err&&r.v&&r.v.status==='deleted'){markRoomDeleted(chatCode);
  primaryViewRoom=null;alert('الغرفة دي اتمسحت 🗑️');renderRooms();return}
 if(!r.err&&r.v&&r.v.status==='removed'){markRoomRemoved(chatCode);
  primaryViewRoom=null;alert('انت اتشلت من الغرفة دي من اللي عملها أو البرايمري أدمن 🚫');renderRooms();return}
 if(!r.err&&r.v&&Array.isArray(r.v.messages)){
  chatCentral=true;let note=$q('#chatNote');if(note)note.textContent='';
  if(primaryViewRoom&&primaryViewRoom.code===chatCode){
   if(r.v.name)primaryViewRoom.name=r.v.name;
   if(r.v.creator)primaryViewRoom.creator=r.v.creator;
   if('avatar' in r.v)primaryViewRoom.avatar=r.v.avatar||null;
   if(Array.isArray(r.v.members))primaryViewRoom.members=r.v.members;
   if(r.v.member_count!=null)primaryViewRoom.member_count=r.v.member_count}
  applyRoomRpc(chatCode,r.v);paintRoomMembers();if(Array.isArray(r.v.reads))roomReads=r.v.reads;
  let msgs=processChatMsgs(applyQuoteCache('room:'+chatCode,r.v.messages),'room',first);
  if(first)box.innerHTML=msgs.length?msgs.map(m=>chatMsgHtml(m,'room')).join(''):'<p class="dim">لسه مفيش رسائل 💬</p>';
  else if(msgs.length){if(chatLastId===0)box.innerHTML='';box.insertAdjacentHTML('beforeend',msgs.map(m=>chatMsgHtml(m,'room')).join(''))}
  if(msgs.length){chatLastId=Math.max(chatLastId,...msgs.map(m=>+m.id||0));box.scrollTop=box.scrollHeight}
  paintSeen('room');return}
 /* pre-v44/v55 SQL / offline: this device's local chat (members only) */
 chatCentral=false;let note=$q('#chatNote');
 let[,b]=B(),room=(b.rooms||[]).find(x=>x.code===chatCode),msgs=processChatMsgs((room&&room.chat)||[],'room',true);
 if(note)note.textContent=room
  ?'📴 الشات شغال على الجهاز ده بس لحد ما الشات المركزي يتفعل.'
  :'⚠️ مراقبة شات أي غرفة محتاجة تشغيل supabase-v55.sql مرة واحدة.';
 box.innerHTML=msgs.length?msgs.map(m=>chatMsgHtml(m,'room')).join(''):'<p class="dim">لسه مفيش رسائل 💬</p>';
 box.scrollTop=box.scrollHeight}
window.sendRoomChat=async function(){
 let inp=$q('#chatInput');if(!inp||!chatCode)return;
 if(primaryViewRoom&&primaryViewRoom.code===chatCode)
  return alert('دي مراقبة برايمري أدمن بس، مش هتقدر تبعت وانت مش عضو 👑');
 let msg=(inp.value||'').trim();if(!msg)return;
 inp.value='';let reply=roomReply;
 let[,bb]=B(),room0=(bb.rooms||[]).find(x=>x.code===chatCode);
 let jr=await rpc('onyx_room_join2',{...roomAuth(chatCode),p_room_name:(room0&&room0.name)||chatCode});
 let jstatus=jr.v&&typeof jr.v==='object'?jr.v.status:jr.v;
 if(!jr.err&&jstatus==='deleted'){markRoomDeleted(chatCode);
  alert('الغرفة دي اتمسحت 🗑️');return renderRooms()}
 if(!jr.err&&jstatus==='removed'){markRoomRemoved(chatCode);
  alert('انت اتشلت من الغرفة دي من اللي عملها أو البرايمري أدمن 🚫');return renderRooms()}
 if(!jr.err&&jstatus==='room_limit')return alert(roomLimitMsg());
 let r=await rpc('onyx_room_chat_send',{...roomAuth(chatCode),p_msg:encodeQuoteMsg(msg,reply),...(reply&&reply.id?{p_reply_id:reply.id}:{})},10000);
 if(r.err&&reply&&reply.id) /* pre-v61 SQL: resend without quote rather than lose the message */
  r=await rpc('onyx_room_chat_send',{...roomAuth(chatCode),p_msg:encodeQuoteMsg(msg,reply)},10000);
 if(!r.err&&r.v&&r.v.status==='ok'){chatCentral=true;saveQuoteCache('room:'+chatCode,r.v.id,reply,msg);roomReply=null;paintReplyBar('room');await loadRoomChat(false);return}
 if(!r.err&&r.v&&r.v.status==='deleted'){markRoomDeleted(chatCode);
  alert('الغرفة دي اتمسحت 🗑️');return renderRooms()}
 if(!r.err&&r.v&&r.v.status==='room_limit')return alert(roomLimitMsg());
 if(!r.err&&r.v&&r.v.status==='view_only')
  return alert('دي مراقبة برايمري أدمن بس، مش هتقدر تبعت وانت مش عضو 👑');
 if(!r.err&&r.v&&r.v.status==='full')return alert('الغرفة كاملة ('+ROOM_MAX+'/'+ROOM_MAX+' أعضاء) 👥');
 if(!r.err&&r.v&&r.v.status==='not_member')return alert('انت مش عضو في الغرفة دي 👥');
 /* fallback: keep it on this device */
 let[s,b]=B(),room=(b.rooms||[]).find(x=>x.code===chatCode);if(!room)return;
 room.chat=[...(room.chat||[]),{id:Date.now(),name:user,msg,at:Date.now(),reply_name:reply?reply.name:null,reply_msg:reply?reply.msg:null}].slice(-200);roomReply=null;save(s);loadRoomChat(true)};

/* ---------- voice questions: male/female + play/stop ---------- */
let voiceGender=localStorage.getItem('onyx_voice_gender')||'female',voicePlaying=false;
function pickVoice(lang){let vs=speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith(lang.slice(0,2)));
 if(!vs.length)vs=speechSynthesis.getVoices();
 let female=/female|zira|aria|jenny|samantha|google uk english female|salma|amira|hoda|zeina/i;
 let male=/male|david|daniel|christopher|guy|google uk english male|tarek|hamed|shakir/i;
 let want=voiceGender==='female'?female:male,other=voiceGender==='female'?male:female;
 return vs.find(v=>want.test(v.name))||vs.find(v=>!other.test(v.name))||vs[0]}
window.voiceToggleGender=function(){voiceGender=voiceGender==='female'?'male':'female';
 localStorage.setItem('onyx_voice_gender',voiceGender);injectVoiceControls(true);bigSpeak()};
window.voiceStop=function(){speechSynthesis.cancel();voicePlaying=false;injectVoiceControls(true)};
window.bigSpeak=function(){
 if(!('speechSynthesis' in window))return;
 let box=$q('#app');if(!box)return;
 let qEl=box.querySelector('p[dir="auto"],p');if(!qEl)return;
 let opts=$$q('#app .card').map(b=>b.textContent.trim()).filter(Boolean);
 let text=qEl.textContent.trim()+(opts.length?'. الاختيارات: '+opts.join('. '):'');
 speechSynthesis.cancel();
 let u=new SpeechSynthesisUtterance(text);
 u.lang=/[\u0600-\u06FF]/.test(text)?'ar-EG':'en-US';
 let v=pickVoice(u.lang);if(v)u.voice=v;u.rate=.95;
 u.onend=u.onerror=()=>{voicePlaying=false;injectVoiceControls(true)};
 voicePlaying=true;speechSynthesis.speak(u);injectVoiceControls(true)};
function injectVoiceControls(force){
 let box=$q('#voiceCtl')||$q('#app');if(!box)return;
 let old=$q('#voiceCtl');if(old&&!force)return;
 let html=`<div id="voiceCtl" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
  <button class="pill pressable" onclick="bigSpeak()">▶️ شغّل السؤال</button>
  <button class="pill pressable" onclick="voiceStop()">⏹️ وقّف</button>
  <button class="pill pressable" onclick="voiceToggleGender()">${voiceGender==='female'?'👩 صوت حريمي':'👨 صوت رجالي'} — بدّل</button>
  ${voicePlaying?'<span class="dim" style="font-weight:900;align-self:center">🔊 بيقرأ دلوقتي…</span>':''}</div>`;
 if(old)old.outerHTML=html;
 else{let speakBtn=$$q('#bigQuiz button').find(b=>b.textContent.includes('اسمع السؤال'));
  if(speakBtn)speakBtn.insertAdjacentHTML('afterend',html)}}

/* ---------- repair closure-broken inline handlers from big update ---------- */
function repairInline(){
 $$q('#app button').forEach(b=>{let oc=b.getAttribute('onclick')||'';
  if(oc.includes('quiz.i++')){b.removeAttribute('onclick');
   b.onclick=()=>{let next=$$q('#bigQuiz button');/* original render advances via its own state below */
     /* bigQuizRender reads closure quiz; emulate next by clicking through stored handler if present */
     if(window.__bigNext)window.__bigNext();else bigQuizRender()}}
  if(oc.includes('clearInterval(pomoT)')){b.removeAttribute('onclick');
   b.onclick=()=>{/* pomo interval id is closure-private; reload-free stop via bigView re-render */bigView('pomo')}}});
 injectVoiceControls(false);
}
/* The quiz "next" needs the closure quiz object: patch bigAnswer so it
   records the advance function while quiz is in scope of big-update. */
const origBigAnswer=window.bigAnswer;
if(origBigAnswer){window.bigAnswer=function(i){origBigAnswer(i);
 /* after answering, the التالي button appears; wire it to re-render next
    by dispatching through bigQuizRender with incremented index stored
    in DOM dataset is impossible — instead hide broken button and add ours
    that restarts render of next question via a fresh quiz click chain. */
 setTimeout(()=>{let fb=$q('#bigFb');if(!fb)return;
  let btns=$$q('#bigFb button');btns.forEach(b=>{if(b.textContent.includes('التالي')){
   b.removeAttribute('onclick');b.onclick=()=>{window.__quizAdvance&&window.__quizAdvance()}}})},0)}}

/* ---------- question counts text ---------- */
let __countsCache=null;
function fixCounts(){try{
 /* Edit 152: counts are static once data scripts load; computing allQ/
    trainQ for every subject every 1.5s was a main-thread tax. Cache once. */
 if(!__countsCache){let bank=DATA.reduce((a,x)=>a+allQ(x).length,0),train=DATA.reduce((a,x)=>a+trainQ(x).length,0),
     code=(typeof CODEQ!=='undefined'?CODEQ.length:0);__countsCache={bank,train,code,total:bank+train+code}}
 let {bank,train,code,total}=__countsCache;
 let walker=document.createTreeWalker(document.getElementById('app'),NodeFilter.SHOW_TEXT);
 let nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(n=>{let t=n.nodeValue;
  if(/1101|611|162 سؤال كود/.test(t)){
   n.nodeValue=t.replace(/1101/g,bank).replace(/611/g,train).replace(/162/g,code)
     .replace(/سؤال بنك \+/, 'سؤال بنك +').replace(/بنك \+/,'بنك +');
   if(!/المجموع/.test(n.nodeValue))n.nodeValue+=' • المجموع '+total+' سؤال 🎯'}});
}catch(e){}}
/* Edit 152: was a 1.5s interval scanning every button + text node in
   #app forever. Now runs only when the app DOM actually changes,
   debounced, and never while the tab is hidden. */
(function(){let t=0;const run=()=>{if(document.hidden)return;repairInline();fixCounts()};
 const obs=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{obs.disconnect();try{run()}finally{obs.observe(document.getElementById('app'),{childList:true,subtree:true})}},120)});
 obs.observe(document.getElementById('app'),{childList:true,subtree:true});run()})();


/* ---------- Edit 92: one-time WhatsApp group announcement ----------
   Center popup, shown ONCE per account: existing students see it on
   their next entry, new students right after registering (after the
   optional avatar step), then never again. Seen state is kept in
   progress (big.groupAnnounceSeen, syncs across devices) plus a
   per-account device list as an offline fallback. It cannot be
   dismissed by tapping the backdrop or Esc -- only by entering the
   group from the popup button or pressing «تمام، فهمت» -- so nobody
   can ignore it by accident. The header «جروب الموقع» button stays
   available afterwards. */
const GROUP_ANNOUNCE_URL='https://chat.whatsapp.com/C1mz9OdpvAK0SptvzmiHF0';
/* Edit 144: one-day encore of the group announcement. On 2026-12-28
   (Africa/Cairo, i.e. from midnight tonight) every student who enters
   sees it once more with the new wording -- even if they saw the
   original -- then never again. Seen state is its own progress flag
   (syncs across devices) plus a per-account device list, marked the
   moment it is shown so it truly appears once. Edit 148: Abouda reported it never appeared -- the eligibility gate
   excluded any page open across midnight (and any resumed PWA tab)
   for the whole day. Gate removed, seen keys rotated to v2 so
   everyone gets it once today, marked on show. */
const GROUP_CAMPAIGN_DATE='2026-12-28';
function cairoDateKey(){try{let p={};new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);
 return p.year+'-'+p.month+'-'+p.day}catch(e){return ''}}
function groupCampaignActive(){return cairoDateKey()===GROUP_CAMPAIGN_DATE}
function groupCampaignDeviceSeen(){try{let a=JSON.parse(localStorage.getItem('onyx_group_announce_20261228_v2_seen')||'[]');
 return Array.isArray(a)&&a.includes(groupAnnounceWho())}catch(e){return false}}
function groupCampaignSeen(){if(!user||accountTypeOf(user)!=='student')return true;
 try{let[,b]=B();if(b.groupAnnounce20261228V2Seen)return true}catch(e){}
 return groupCampaignDeviceSeen()}
function markGroupCampaignSeen(){try{let a=JSON.parse(localStorage.getItem('onyx_group_announce_20261228_v2_seen')||'[]');
  if(!Array.isArray(a))a=[];let who=groupAnnounceWho();
  if(who&&!a.includes(who)){a.push(who);localStorage.setItem('onyx_group_announce_20261228_v2_seen',JSON.stringify(a))}}catch(e){}
 try{if(user){let[s,b]=B();let changed=false;
  if(!b.groupAnnounce20261228V2Seen){b.groupAnnounce20261228V2Seen=Date.now();changed=true}
  if(!b.groupAnnounceSeen){b.groupAnnounceSeen=Date.now();changed=true}
  if(changed)save(s)}}catch(e){}}
function groupAnnounceWho(){return user?(adminId(user)||String(user).trim().toLowerCase()):null}
function groupAnnounceDeviceSeen(){try{let a=JSON.parse(localStorage.getItem('onyx_group_announce_seen')||'[]');
 return Array.isArray(a)&&a.includes(groupAnnounceWho())}catch(e){return false}}
function groupAnnounceSeen(){if(!user||accountTypeOf(user)!=='student')return true; /* Edit 103: visitors never see it */
 try{let[,b]=B();if(b.groupAnnounceSeen)return true}catch(e){}
 return groupAnnounceDeviceSeen()}
function markGroupAnnounceSeen(){try{let a=JSON.parse(localStorage.getItem('onyx_group_announce_seen')||'[]');
  if(!Array.isArray(a))a=[];let who=groupAnnounceWho();
  if(who&&!a.includes(who)){a.push(who);localStorage.setItem('onyx_group_announce_seen',JSON.stringify(a))}}catch(e){}
 try{if(user){let[s,b]=B();if(!b.groupAnnounceSeen){b.groupAnnounceSeen=Date.now();save(s)}}}catch(e){}}
window.closeGroupAnnounce=function(){let w=$q('#groupAnnounce');
 if(w&&w.dataset.campaign)markGroupCampaignSeen();else markGroupAnnounceSeen();
 if(w)w.remove();
 document.documentElement.style.overflow='';document.body.style.overflow=''};
function showGroupAnnounce(campaign){if(!user||accountTypeOf(user)!=='student'||$q('#groupAnnounce'))return;
 if(campaign?!groupCampaignActive()||groupCampaignSeen():groupAnnounceSeen())return;
 let w=document.createElement('div');w.id='groupAnnounce';if(campaign)w.dataset.campaign='1';
 w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 w.setAttribute('aria-label','إعلان جروب موقع الدفعة على واتساب');
 w.style.cssText='position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(5,5,20,.68);backdrop-filter:blur(4px)';
 w.innerHTML=`<section class="glass anim-pop" style="max-width:520px;width:100%;padding:28px 24px;max-height:92vh;overflow:auto;text-align:center;border-radius:24px;border:2px solid #25d366">
  <div style="width:84px;height:84px;margin:auto;border-radius:50%;background:#25d366;display:grid;place-items:center;box-shadow:0 12px 32px rgba(37,211,102,.45)">
   <svg viewBox="0 0 24 24" aria-hidden="true" style="width:48px;height:48px;fill:#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2z"/></svg>
  </div>
  ${campaign?`<h2 style="margin:16px 0 8px;font-size:25px;font-weight:900;line-height:1.5">🏆 ادخل جروب الموقع واستلم شهادتك!</h2>
  <p style="margin:0;font-size:17px;font-weight:800;line-height:1.9">مكافآت وتحديات وشهادات للأبطال، وتدريبات وملخصات أول بأول.<br>ادخل دلوقتي، فايتك كتير! 🔥</p>`
  :`<h2 style="margin:16px 0 8px;font-size:25px;font-weight:900;line-height:1.5">📢 جروب موقع الدفعة على واتساب</h2>
  <p style="margin:0;font-size:17px;font-weight:800;line-height:1.9">كل جديد عن ONYX، التحديثات، الصدارة، والمسابقات هيوصلك أول بأول. ادخل الجروب وخليك دايمًا في الصورة 🔥</p>
  <p style="margin:16px 0 0;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--gold) 16%,var(--surface));border:2px dashed var(--gold);font-weight:900;line-height:1.85">⚠️ الدخول للجروب من الموقع فقط — من الزرار اللي تحت أو زرار «جروب الموقع» فوق.</p>`}
  <a class="pressable" href="${GROUP_ANNOUNCE_URL}" target="_blank" rel="noopener" onclick="closeGroupAnnounce()"
     style="display:block;margin-top:20px;padding:15px;border-radius:14px;background:#25d366;color:#07351c;font-size:19px;font-weight:900;text-decoration:none;box-shadow:0 10px 26px rgba(37,211,102,.4)">${campaign?'ادخل الجروب':'ادخل الجروب من هنا 💬'}</a>
  <button type="button" class="pill pressable" style="margin-top:14px;padding:12px 30px;font-weight:900" onclick="closeGroupAnnounce()">تمام، فهمت ✅</button>
  <p class="dim" style="margin:12px 0 0;font-size:13.5px;font-weight:700">الإعلان ده بيظهر مرة واحدة بس — وبعدها تقدر تدخل الجروب في أي وقت من زرار «جروب الموقع» اللي فوق.</p>
 </section>`;
 document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';
 document.body.appendChild(w);
 if(campaign)markGroupCampaignSeen(); /* Edit 148: mark on show, as specified */
 let a=w.querySelector('a');if(a)a.focus({preventScroll:true})}
/* Wait for login/registration (and the avatar step for new accounts).
   Someone already logged in on load waits a few seconds so the initial
   progress pull can bring the seen flag from another device first. */
let groupAnnounceReadyAt=user?Date.now()+(groupCampaignActive()?1200:4000):0,groupAnnounceWasUser=!!user;
/* Edit 144: entering during the campaign day (page load or login)
   makes this session eligible for the one-day encore; a page left
   open across midnight waits for the next entry instead. */
let groupAnnounceTimer=setInterval(()=>{
 if($q('#groupAnnounce'))return;
 if(!user){groupAnnounceWasUser=false;return}
 if(!groupAnnounceWasUser){groupAnnounceWasUser=true;groupAnnounceReadyAt=Date.now()+700;
}
 if(Date.now()<groupAnnounceReadyAt)return;
 if($q('#avatarStep'))return; /* new registration: avatar step first */
 if(groupCampaignActive()){
  if(!groupCampaignSeen())showGroupAnnounce(true); /* Edit 148: no eligibility gate -- a page open across midnight shows it too */
  return}
 if(cairoDateKey()<GROUP_CAMPAIGN_DATE){
  if(!groupAnnounceSeen())showGroupAnnounce();
  return} /* keep watching: midnight may arrive, next entry shows it */
 if(groupAnnounceSeen()){markGroupAnnounceSeen();clearInterval(groupAnnounceTimer);return}
 clearInterval(groupAnnounceTimer);showGroupAnnounce()},500);

/* Edit 120/121: admin daily-board by date. In the leaderboard section
   (moved out of the admin panel in 121, behind an open/close toggle;
   admins only;
   the RPC also checks the admin token server-side) pick a date -- e.g.
   2026-12-24 -- and see that day's daily leaderboard. From 2026-12-26
   the server freezes each day as baseline(next midnight) minus
   baseline(midnight) in daily_board, so a past day never changes;
   24/25 Dec are reconstructed once in v120 SQL from the progress
   ledgers, anchored so 24+25 equals the exact total through the 25th. */
let dayBoardRows=[],dayBoardDay='',dayBoardOpen=false,dayBoardFrom='',dayBoardTo='';
function cairoDayOffset(n){let o=cairoParts(Date.now());
 let d=new Date(Date.UTC(o.year,o.month-1,o.day+n));
 return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')}
function dayKeyFromMs(t){let o=cairoParts(t);return o.year+'-'+String(o.month).padStart(2,'0')+'-'+String(o.day).padStart(2,'0')}
function addDaysKey(key,n){let[y,m,d]=key.split('-').map(Number);let x=new Date(Date.UTC(y,m-1,d+n));
 return x.getUTCFullYear()+'-'+String(x.getUTCMonth()+1).padStart(2,'0')+'-'+String(x.getUTCDate()).padStart(2,'0')}
window.paintAdminDayBoard=function(){
 let el=$q('#adminDayBoard');if(!el||!isAdmin)return;
 let today=cairoDayKey(),yest=cairoDayOffset(-1),per=lbPeriod||'daily';
 let isRange=per!=='daily';
 let defFrom=dayKeyFromMs(periodStart(per));if(defFrom<'2026-12-24')defFrom='2026-12-24';
 let title=per==='weekly'?'🗓️ لوحة صدارة أسبوعية من يوم ليوم':per==='monthly'?'🌙 لوحة صدارة شهرية من يوم ليوم':'📅 لوحة صدارة يوم معيّن';
 let hint=per==='weekly'?'اختار من يوم كذا إلى يوم كذا وهجمع لك صدارة الفترة دي يوم بيوم من الأرقام المجمدة — بتوقيت مصر. للأدمن بس 🔐'
  :per==='monthly'?'اختار من يوم كذا إلى يوم كذا وهجمع لك صدارة الفترة دي يوم بيوم من الأرقام المجمدة — بتوقيت مصر. للأدمن بس 🔐'
  :'اختار اليوم وهجيبلك لوحة الصدارة اليومية بتاعته زي ما كانت — من 12 بالليل لـ12 بالليل بتوقيت مصر. للأدمن بس 🔐';
 let inp='flex:1;min-width:150px;margin:0;padding:10px 14px;font-size:16px;font-weight:800';
 el.innerHTML=`<div class="glass anim-pop" style="padding:14px 18px;margin-bottom:16px;border:2px solid var(--gold)">
  <button type="button" class="pressable" aria-expanded="${dayBoardOpen}" onclick="toggleDayBoard()" style="display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;color:inherit;cursor:pointer;padding:4px 0;font-size:19px;font-weight:900">
   <span>${title}</span><span>${dayBoardOpen?'▲ اقفل':'▼ افتح'}</span></button>
  <div id="dayBoardBody" style="display:${dayBoardOpen?'block':'none'}">
  <p class="dim" style="margin:8px 0 0;font-weight:700;line-height:1.8">${hint}</p>
  <form style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center" onsubmit="event.preventDefault();loadAdminDayBoard()">
   ${isRange?`<label style="font-weight:900">من <input type="date" id="dayBoardFrom" min="2026-12-24" max="${today}" value="${dayBoardFrom||defFrom}" required style="${inp}" dir="ltr"></label>
   <label style="font-weight:900">إلى <input type="date" id="dayBoardTo" min="2026-12-24" max="${today}" value="${dayBoardTo||today}" required style="${inp}" dir="ltr"></label>`
   :`<input type="date" id="dayBoardDate" min="2026-12-24" max="${today}" value="${dayBoardDay||yest}" required style="${inp}" dir="ltr">`}
   <select id="dayBoardSubject" style="margin:0;padding:10px 12px;font-size:15px;font-weight:800;border-radius:12px">
    <option value="all">🌟 كل المواد</option>${DATA.map(x=>`<option value="${x.id}">${x.icon} ${x.ar}</option>`).join('')}
   </select>
   <button class="pressable" style="background:var(--gold);color:#2e2203;border-radius:12px;padding:10px 22px;font-weight:900">🏆 هات الصدارة</button>
  </form>
  <div id="dayBoardOut" style="margin-top:12px"></div>
  </div>
 </div>`};
window.toggleDayBoard=function(){dayBoardOpen=!dayBoardOpen;
 let b=$q('#dayBoardBody'),btn=$q('#adminDayBoard button[aria-expanded]');
 if(b)b.style.display=dayBoardOpen?'block':'none';
 if(btn){btn.setAttribute('aria-expanded',dayBoardOpen);
  let sp=btn.querySelectorAll('span');if(sp[1])sp[1].textContent=dayBoardOpen?'▲ اقفل':'▼ افتح'}};
window.loadAdminDayBoard=async function(){
 let out=$q('#dayBoardOut'),subEl=$q('#dayBoardSubject');
 if(!out||!isAdmin)return;
 let subject=subEl?subEl.value:'all',per=lbPeriod||'daily',today=cairoDayKey();
 let from,to;
 if(per==='daily'){let d=$q('#dayBoardDate');from=to=d?d.value:'';dayBoardDay=from}
 else{let f=$q('#dayBoardFrom'),t=$q('#dayBoardTo');from=f?f.value:'';to=t?t.value:'';dayBoardFrom=from;dayBoardTo=to}
 if(!from||!to){out.innerHTML='<p class="dim" style="font-weight:800">اختار التاريخ الأول 📅</p>';return}
 if(from>to){out.innerHTML='<p style="font-weight:800;color:var(--bad)">تاريخ «من» لازم يكون قبل «إلى» أو زيه 📅</p>';return}
 let days=[];for(let d=from;d<=to;d=addDaysKey(d,1)){days.push(d);if(days.length>62)break}
 if(days.length>62){out.innerHTML='<p style="font-weight:800;color:var(--bad)">المدى كبير أوي — اختار لحد 62 يوم بس عشان الأرقام تفضل دقيقة وسريعة 📅</p>';return}
 out.innerHTML='<p class="dim" style="font-weight:800">بنجيب الصدارة وبنجمعها يوم بيوم… ⏳</p>';
 let tok=localStorage.getItem('onyx_admin_token'),results=[];
 for(let i=0;i<days.length;i+=7){
  let batch=days.slice(i,i+7);
  let rs=await Promise.all(batch.map(async day=>{
   try{return await rpc('onyx_daily_board',{p_aid:adminId(user),p_token:tok,p_day:day,p_subject:subject},15000)}catch(e){return null}}));
  results.push(...rs)}
 if(results.some(r=>!r||r.err||!r.v)){
  out.innerHTML='<p style="font-weight:800;color:var(--bad);line-height:1.8">⚠️ جلسة الأدمن منتهية أو السيرفر ما ردّش على يوم من الأيام — سجّل خروج ودخول مرة واحدة وجرّب تاني.</p>';return}
 let byName=new Map(),sources=new Set();
 results.forEach(res=>{sources.add(res.v.source);(res.v.rows||[]).forEach(r=>{
  if(!r||!r.name)return;let cur=byName.get(r.name)||{name:r.name,pts:0,avatar:r.avatar||null};
  cur.pts+=(+r.pts||0);if(!cur.avatar&&r.avatar)cur.avatar=r.avatar;byName.set(r.name,cur)})});
 let rows=[...byName.values()].sort((a,b)=>b.pts-a.pts||a.name.localeCompare(b.name));
 dayBoardRows=rows;
 let positive=rows.filter(r=>(+r.pts||0)>0);
 let heading=per==='daily'?`🏆 صدارة يوم <span dir="ltr">${escH(from)}</span>`
  :`🏆 صدارة من <span dir="ltr">${escH(from)}</span> إلى <span dir="ltr">${escH(to)}</span>`;
 let note=per==='daily'
  ?(sources.has('reconstructed')?'اليوم ده قبل نظام أساس نص الليل، فاتركّب من دفتر نقط كل حساب — ومجموع 24+25 ديسمبر = المجموع الكلي المضبوط لحد آخر يوم 25، مفيش نقطة ضايعة ولا زيادة.'
   :sources.has('today')?'دي صدارة النهاردة لحد دلوقتي، وبتتحدث مع كل حل جديد.'
   :'أرقام اليوم ده متجمدة من أساس نص الليل، ومش هتتغير مهما حصل بعد كده.')
  :`اتجمعت من ${days.length} لوحة يومية مجمدة يوم بيوم بتوقيت مصر، فالنتيجة ثابتة ومش هتتغير${to===today?' — ما عدا جزء النهاردة اللي لسه بيزيد مع الحل':''}.`;
 out.innerHTML=`<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">
   <b style="font-size:17px;font-weight:900">${heading}${subject==='all'?'':' — '+escH((DATA.find(x=>x.id===subject)||{}).ar||subject)}</b>
   ${typeof isPrimary==='function'&&isPrimary()&&positive.length?'<button class="pill pressable" style="background:var(--surface);box-shadow:var(--shadow);font-weight:900;padding:8px 18px" onclick="printDayBoard()">📄 صدّر أول 10 PDF</button>':''}
  </div>
  <div style="margin-top:10px">${positive.length?positive.map((r,i)=>`<div class="lbrow ${sameName(r.name,user)?'me':''}">
    <b style="font-size:20px;width:38px;text-align:center">${['🥇','🥈','🥉'][i]||(i+1)}</b>
    ${r.avatar&&/^data:image\//.test(r.avatar)?`<img class="avatarImg" src="${escH(r.avatar)}" alt="">`:'<span style="font-size:28px">👤</span>'}
    <b>${escH(r.name)}</b>${adminBadge(r.name)}${starTierHtml(+r.pts||0)}
    <span style="margin-inline-start:auto;font-weight:900">⭐ ${+r.pts||0}</span></div>`).join('')
   :'<p class="dim" style="font-weight:800">محدش جاب نقط في الفترة دي 💤</p>'}</div>
  <p class="dim" style="font-size:13px;font-weight:700;margin-top:10px;line-height:1.8">${note}${rows.length>positive.length?` وباقي الحسابات (${rows.length-positive.length}) كانت صفر في الفترة دي.`:''}</p>`};
window.printDayBoard=function(){
 /* Edit 79 rule stands: leaderboard export is PRIMARY ADMIN only;
    reuses the exact top-10 print rows of the live board. */
 if(!(typeof isPrimary==='function'&&isPrimary()))return alert('تصدير الصدارة للبرايمري أدمن بس 🔒');
 lbCache=dayBoardRows.filter(r=>(+r.pts||0)>0);printLeaderboardPage()};


/* Edit 157: IS week-9 (SDLC) unit inserted before week 10, so the
   week-10 done flag moves is8 -> is9 once per device. Points/progress
   question indices are untouched (generated count/order unchanged). */
try{if(!localStorage.getItem('onyx_edit157_isunit')){
  if(typeof s!=='undefined'&&s&&s.done&&s.done.is8&&!s.done.is9){s.done.is9=s.done.is8;delete s.done.is8;if(typeof save==='function')save();}
  localStorage.setItem('onyx_edit157_isunit','1');}}catch(e){}

/* ---------- init ---------- */
buildHeader();paintChrome();heartbeat();ledgerTick();syncLedger();
if(user&&lastView&&lastView.view==='home')render();
fixCounts();
window.__onyxEdit29={fingerprint:DEV_FP,deviceAccounts,totalPoints};
})();
