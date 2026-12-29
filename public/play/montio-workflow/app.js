var Ci=new URLSearchParams(location.search),Me=Ci.get("lang")==="sk";document.documentElement.lang=Me?"sk":"en";var a=(e,t)=>Me?e:t,s=e=>document.querySelector(e),re=e=>Array.from(document.querySelectorAll(e));function yt(e,t,i="application/octet-stream"){let o=URL.createObjectURL(t instanceof Blob?t:new Blob([t],{type:i})),n=document.createElement("a");n.href=o,n.download=e,document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(o),2e3)}function wt(){if(document.body.dataset.ready="true",window.parent===window)return;let e=0,t=()=>{let i=Math.ceil(s("#app").getBoundingClientRect().height);i!==e&&i>0&&(e=i,parent.postMessage({kind:"lab-height",value:i},location.origin))};new ResizeObserver(t).observe(s("#app")),t()}var M=[{name:"Aqua 8",sale:12e3,start:9500},{name:"Condens 24",sale:3500,start:5500},{name:"Aqua 12",sale:14500,start:11e3},{name:"Terra 16",sale:18e3,start:15e3}],oe=5e3,Te=160;function A(e,t){if(!e)throw new Error(t)}function Ke(e,...t){return Object.keys(e).length===t.length&&t.every(i=>Object.hasOwn(e,i))}function Ce(e,t,i){return Number.isSafeInteger(e)&&e>=t&&e<=i}var Ti=[{type:"file",serial:1001,kind:"start",model:1},{type:"approve",id:1},{type:"pay",ids:[1]},{type:"file",serial:1002,kind:"sale",model:0},{type:"approve",id:2},{type:"file",serial:1003,kind:"sale",model:1},{type:"file",serial:1004,kind:"start",model:0}];function Ue(e){let t={waiting:0,approved:0,rejected:0,paid:0};for(let i of e.claims)t[i.status]+=i.amount;return t}function K(e){A(Array.isArray(e)&&e.length<=Te,"limit");let t={claims:[],payments:[],events:[]};for(let i of[...Ti,...e])if(A(i&&typeof i=="object"&&!Array.isArray(i),"op"),i.type==="file"){A(Ke(i,"type","serial","model","kind")&&Ce(i.serial,1e3,9999)&&Ce(i.model,0,M.length-1)&&(i.kind==="sale"||i.kind==="start"),"fields"),A(!t.claims.some(n=>n.serial===i.serial&&n.model!==i.model),"model"),A(!t.claims.some(n=>n.serial===i.serial&&n.kind===i.kind&&n.status!=="rejected"),"duplicate");let o={id:t.claims.length+1,serial:i.serial,model:i.model,kind:i.kind,amount:M[i.model][i.kind],status:"waiting"};t.claims.push(o),t.events.push("file "+o.id)}else if(i.type==="approve"||i.type==="reject"){A(Ke(i,"type","id")&&Ce(i.id,1,t.claims.length),"fields");let o=t.claims[i.id-1];A(o.status==="waiting","review"),o.status=i.type==="approve"?"approved":"rejected",t.events.push(i.type+" "+o.id)}else if(i.type==="pay"){A(Ke(i,"type","ids")&&Array.isArray(i.ids)&&i.ids.length>0&&i.ids.length<=Te&&new Set(i.ids).size===i.ids.length,"batch");let o=i.ids.map(r=>(A(Ce(r,1,t.claims.length),"batch"),t.claims[r-1]));A(o.every(r=>r.status==="approved"),"batch");let n=o.reduce((r,l)=>r+l.amount,0);A(n>=oe,"minimum");for(let r of o)r.status="paid";t.payments.push({ids:[...i.ids],total:n}),t.events.push("pay "+i.ids.join(","))}else throw Error("op");return t}function X(e){let t=new Map,i=new Map,o=[],n=0,r=0,l=e.events.map((c,h)=>{let[z,w]=c.split(" "),f=z,x=w.split(",").map(Number),y=h+1,T=n;A(x.length&&new Set(x).size===x.length,"reconcile");let L=x.map(B=>{let E=e.claims[B-1];return A(E?.id===B&&E.amount===M[E.model]?.[E.kind],"reconcile"),E}),H=L.reduce((B,E)=>B+E.amount,0);if(f==="pay"){let B=o.length+1,E=e.payments[B-1];A(E&&H>=oe&&H===E.total&&x.length===E.ids.length,"reconcile");let me=L.map((F,D)=>{let Se=i.get(F.id);return A(E.ids[D]===F.id&&Se&&t.get(F.id)==="approved","reconcile"),t.set(F.id,"paid"),{claim:F,approvedAt:Se}});return n-=H,r+=H,o.push({payout:B,event:y,before:T,after:n,total:H,items:me}),{number:y,action:f,ids:x,amount:H,before:T,delta:-H,after:n,payout:B}}let P=x[0];return A(x.length===1,"reconcile"),f==="file"?(A(!t.has(P),"reconcile"),t.set(P,"waiting")):(A((f==="approve"||f==="reject")&&t.get(P)==="waiting","reconcile"),t.set(P,f==="approve"?"approved":"rejected"),f==="approve"&&(n+=H,i.set(P,y))),{number:y,action:f,ids:x,amount:H,before:T,delta:n-T,after:n}}),d=Ue(e);return A(e.claims.every(c=>t.get(c.id)===c.status),"reconcile"),A(o.length===e.payments.length&&r===d.paid&&n===d.approved,"reconcile"),{journal:l,statements:o,values:d}}function kt(e){return["id;serial;product;action;status;euro_cents",...e.claims.map(t=>[t.id,"MX-"+t.serial,M[t.model].name,t.kind,t.status,t.amount].join(";"))].join(`\r
`)+`\r
`}function $t(e,t,i){if(!i.length||new Set(i).size!==i.length)throw Error("batch");let o=K(e),n=t==="pay"?[{type:t,ids:[...i]}]:i.map(d=>({type:t,id:d})),r=K([...e,...n]),l=i.map(d=>o.claims[d-1]);return{action:t,operations:n,claims:l,total:l.reduce((d,c)=>d+c.amount,0),before:Ue(o).approved,after:X(r).values.approved}}function ue(e,t){let i=e.claims.filter(n=>n.serial===t),o=n=>i.findLast(r=>r.kind===n);return{cases:i,model:i[0]?.model,sale:o("sale"),start:o("start")}}function zt(e,t){return["id;serial;product;action;status;euro_cents",...[...new Set(t)].map(o=>e.claims[o-1]).map(o=>[o.id,"MX-"+o.serial,M[o.model].name,o.kind,o.status,o.amount].join(";")),""].join(`\r
`)}function jt(e){let t={count:e.length,total:0,sale:{count:0,total:0},start:{count:0,total:0}};for(let i of e)for(let{claim:o}of i.items)t[o.kind].count++,t[o.kind].total+=o.amount,t.total+=o.amount;return t}function St(e){return["payout;settled_event;claim;approved_event;device;model;activity;euro_cents",...e.items.map(({claim:t,approvedAt:i})=>[e.payout,e.event,t.id,i,"MX-"+t.serial,M[t.model].name,t.kind,t.amount].join(";")),""].join(`\r
`)}function Mt(e){return["event;activity;claims;payout;before_cents;change_cents;after_cents",...e.map(t=>[t.number,t.action,t.ids.join("|"),t.payout||"",t.before,t.delta,t.after].join(";")),""].join(`\r
`)}var Pe="ib.montio.demo.v1";function Fe(){let e;try{e=localStorage.getItem(Pe)}catch{return{volatile:!0,log:[]}}try{let t=e===null?[]:JSON.parse(e);return X(K(t)),{raw:e,log:t}}catch{return{raw:e,invalid:!0,log:[]}}}function Ct(e){let t=Fe(),i=()=>{if(t.volatile||t.stale)return;let n=Fe();(n.volatile||n.raw!==t.raw)&&(t={...t,stale:!0},e())};window.addEventListener("storage",n=>{(n.key===Pe||n.key===null)&&i()}),window.addEventListener("pageshow",i);function o(n,r){if(i(),t.stale||n!==t.log)throw Error("stale");if(t.invalid&&r!==null)throw Error("invalid");let l=r===null?[]:[...t.log,...r];X(K(l));let d=JSON.stringify(l);if(!t.volatile)try{localStorage.setItem(Pe,d)}catch{throw Error("storage")}t={raw:d,log:l,volatile:t.volatile}}return{get value(){return t},reload(){t=Fe()},async commit(n,r){return navigator.locks?.request?navigator.locks.request(Pe,()=>o(n,r)):o(n,r)}}}async function Tt(e,t){let i=location.pathname.startsWith("/play/")?"/api/montio":"/api/lab",o=await fetch(i,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ops:e}),signal:t});if(!o.ok)throw o.status===400||o.status===413?Error("rejected"):Error("unavailable");let n=await o.json(),r=K(e),{values:l,journal:d}=X(r);if(n?.count!==r.claims.length||n.events!==d.length||Object.keys(l).some(c=>l[c]!==n.totals?.[c]))throw Error("mismatch");return n.events}var Pi={papers:"M6 3h13v15H6z M3 6v15h13 M9.5 7h6 M9.5 10.5h6 M9.5 14h3",compare:"M3 5h16l-3-3 M21 19H5l3 3 M8 11l3 3 6-6",issue:"M12 2l10 18H2Z M12 8v5 M12 16v.2",transfer:"M4 5h5v12h11 M15 12l5 5-5 5",add:"M12 4v16 M4 12h16",check:"M4 13l5 5L20 6",dismiss:"M5 5l14 14M19 5L5 19",back:"M20 12H4 M11 5l-7 7 7 7",next:"M4 12h16 M13 5l7 7-7 7",view:"M7 17L18 6 M7 6h11v11",sort:"M6 9l6-6 6 6M6 15l6 6 6-6",up:"M6 11l6-6 6 6M12 5v15",down:"M6 13l6 6 6-6M12 19V4",print:"M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6z M16 11h2",download:"M12 2v13M6 9l6 6 6-6M4 15v5h16v-5",search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM15 15l6 6",review:"M5 4h14v17H5z M9 2h6v4H9z M8 13l3 3 5-6",file:"M5 3h10l4 4v14H5z M14 3v5h5 M9 13h6M9 17h4",batch:"M3 7l9-4 9 4-9 4z M3 12l9 4 9-4 M3 17l9 4 9-4",log:"M4 6h1 M9 6h11 M4 12h1 M9 12h11 M4 18h1 M9 18h11",refresh:"M4 10a8 8 0 1 1 1 7 M4 4v6h6",time:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2"};function g(e,t=17){return`<svg width="${t}" height="${t}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${Pi[e]}"/></svg>`}var se=(e,t)=>Array.from({length:e},(i,o)=>t(o)).join("");function _e(e,t,i=1){return`<g transform="translate(${e} ${t}) scale(${i})">
    <circle r="37" fill="#f3f8f2"/>
    ${se(7,o=>'<path transform="rotate('+o*360/7+')" d="M0 -3C-4 -9-10 -25 4 -33L17 -26Q9 -22 5 0Z" fill="#a6c3b4" stroke-width=".7"/>')}
    ${se(7,o=>'<circle r="'+(10+o*4)+'" fill="none" stroke-width=".65"/>')}
    ${se(4,o=>'<path d="M-34 0H34" stroke-width=".9" transform="rotate('+o*45+')"/>')}
    <circle r="7" fill="#e2ece4"/><circle r="2" fill="currentColor"/>
  </g>`}function Ai(e){let t=e?26:55,i=e?194:136;return`<g transform="translate(${t} 34)">
    <path d="M9 89V99H32V89M${i-32} 89V99H${i-9}V89" fill="#9bb9a8"/>
    <path d="M0 0l24 -12h${i}l-24 12" fill="#eff6f0"/>
    <path d="M${i} 0l24-12v90l-24 12Z" fill="#c6dccf"/>
    <path d="M0 0h${i}v90H0Z" fill="#fffef9"/>
    <path d="M${i-35} 0v90" fill="none"/>
    <path d="M${i-29} 8h22v9h-22z" fill="#e1f3a5"/>
    <path d="M${i-27} 12h14" stroke-width="2"/>
    ${se(17,o=>'<path d="M'+(i+4)+" "+(4.5*o+2)+'l16-8" stroke-width=".8"/>')}
    ${se(10,o=>'<path d="M'+(i-27)+" "+(48+o*3)+'h19" stroke-width=".8"/>')}
    ${e?_e(41,45,.93)+_e(118,45,.93):_e(50,45,1.08)}
  </g>`}function Li(e){return`<g transform="translate(93 25)">
    <path d="M23 0v-12h22V0" fill="#d6e5d7"/>
    <path d="M0 0l17-8h67L67 0Z" fill="#eff6f0"/>
    <path d="M67 0l17-8v98l-17 8Z" fill="#bccfbe"/>
    <path d="M0 0h67v98H0z" fill="#fffef9"/>
    ${e?'<path d="M2 98v7h63v-7 M0 42h67" fill="#b5cabe"/>':se(5,t=>'<path d="M'+(10+t*11)+' 98v9h4v-9" fill="#9bb9a8"/>')}
    <path d="M7 8h19v6H7Z" fill="#e1f3a5"/>
    <g transform="translate(7 ${e?22:67})">
      <rect width="53" height="15" rx="1" fill="#c4d6c6"/>
      <circle cx="8" cy="7.5" r="4" fill="white"/>
      <path d="M18 4h17v7H18z" fill="#eff6f0"/>
      <circle cx="45" cy="7.5" r="4" fill="white"/>
    </g>
    ${se(5,t=>'<path d="M71 '+(t*4+10)+'l9-4" stroke-width=".8"/>')}
  </g>`}function fe(e){return`<svg viewBox="0 0 270 150" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" class="device-art" aria-hidden="true">
    <path d="M12 132.5H258 M12 137.5H148 M33 142.5H126" opacity=".3" stroke-width=".8"/>
    <path d="M15 25v-9h9 M246 16h9v9 M15 122v9h9 M246 131h9v-9" opacity=".5" stroke-width="1"/>
    ${e===0||e===2?Ai(e===2):Li(e===3)}
  </svg>`}var Ri=new Intl.NumberFormat(Me?"sk-SK":"en-IE",{style:"currency",currency:"EUR"}),v=e=>Ri.format(e/100),b=e=>"#"+String(e).padStart(3,"0"),R=e=>"M-"+String(e).padStart(3,"0"),k={partner:a("\u017Diadosti","Claims"),documents:a("Doklady","Receipts"),review:a("Kontrola","Review"),cash:a("V\xFDplaty","Payouts"),audit:a("Denn\xEDk","Journal"),waiting:a("Na kontrolu","Pending"),paid:a("Vyplaten\xE9","Paid"),approved:a("Schv\xE1len\xE9","Approved"),rejected:a("Zamietnut\xE9","Rejected"),sale:a("Predaj","Sale"),start:a("Spustenie","Commissioning"),file:a("Podanie","Filed"),approve:a("Schv\xE1lenie","Approval"),reject:a("Zamietnutie","Rejection"),pay:a("V\xFDplata","Payout")},Ge={partner:a("Odmeny partnera","Partner rewards"),documents:a("Kontrola dokladov","Document review"),review:a("Kontrola \u017Eiadost\xED","Review claims"),cash:a("V\xFDplaty odmien","Payouts"),audit:a("Denn\xEDk odmien","Rewards journal")},q={duplicate:a("Na tento \xFAkon u\u017E existuje \u017Eiados\u0165.","This device already has a claim for that action."),model:a("K\xF3d patr\xED in\xE9mu modelu.","This ID belongs to another model."),limit:a("Denn\xEDk je pln\xFD. Ulo\u017Ete si CSV a za\u010Dnite nov\xFA uk\xE1\u017Eku.","Journal full. Save a CSV and start a new demo."),minimum:a("Minimum uk\xE1\u017Ekovej v\xFDplaty je 50 \u20AC.","The demo payout minimum is \u20AC50."),stale:a("In\xE1 karta zmenila \xFAdaje. Pred potvrden\xEDm na\u010D\xEDtajte zmeny.","Another tab changed these records. Load the changes before confirming."),invalid:a("Ulo\u017Een\xE9 \xFAdaje sa nedaj\xFA pre\u010D\xEDta\u0165. Vid\xEDte p\xF4vodn\xE9 vzorov\xE9 pr\xEDpady.","Saved records are unreadable. Showing the initial sample cases."),storage:a("\xDAlo\u017Eisko odmietlo z\xE1pis. \u017Diadne zmeny sa neulo\u017Eili.","Browser storage refused the write. No changes were saved."),volatile:a("\xDAlo\u017Eisko nie je dostupn\xE9. Zmeny vydr\u017Eia iba do obnovenia str\xE1nky.","Storage unavailable. Changes last only until the page reloads."),fallback:a("Oper\xE1ciu sa nepodarilo dokon\u010Di\u0165. Skontrolujte v\xFDber.","Could not complete the action. Check the selection.")},Vi=[["partner","file"],["documents","papers"],["review","review"],["cash","batch"],["audit","log"]],Pt=["waiting","approved","paid","rejected"],Xe=e=>e.map(t=>`<option value="${t}">${k[t]}</option>`).join(""),Oi=()=>`<button type="button" class="dismiss" aria-label="${a("Zatvori\u0165","Close")}">${g("dismiss",20)}</button>`,Di=e=>`<span class="state ${e}">${k[e]}</span>`,xe=(e,t)=>`<div class="dialog-top"><h2 id="${e}" tabindex="-1">${t}</h2>${Oi()}</div>`;function At(){return`
<header>
  <div class="brand">
    <svg viewBox="0 0 42 38" width="32" aria-hidden="true"><path fill="#c6ef80" d="M1 37V14L12 1l9 10 9-10 11 13v23H31V17L21 29 11 17v20Z"/></svg>
    Montio
  </div>
  <span class="flag">DEMO</span>
  <nav aria-label="${a("\u010Casti programu","Workspace")}">
    ${Vi.map(([e,t])=>`<button data-role="${e}">${g(t)}${k[e]}</button>`).join("")}
  </nav>
  <button class="network" id="network"></button>
</header>
<div id="inside">
  <div class="title">
    <div><p>Teplomont Demo <button id="guide-button" class="text" hidden>${a("Ako postupova\u0165?","How to use this desk")}</button></p><h1 tabindex="-1"></h1></div>
    <div id="desk-tabs" hidden></div>
    <button id="new" class="primary">${g("add",20)}${a("Nov\xE1 \u017Eiados\u0165","New claim")}</button>
    <button id="go-paid" hidden>${g("batch")}${a("Preh\u013Ead v\xFDplat","Payout history")}</button>
  </div>
  <div class="metrics" role="group" aria-label="${a("\u017Diadosti pod\u013Ea stavu","Claims by status")}"></div>
  <div class="warning" id="warning" hidden>
    <p role="alert"></p>
    <button id="refresh" hidden>${g("refresh")}${a("Na\u010D\xEDta\u0165 zmeny","Load changes")}</button>
  </div>
  <p id="desk-feedback" role="status" aria-atomic="true"></p>
  <div id="documents" hidden></div>
  <div id="workspace">
    <section class="queue" aria-labelledby="queue-heading">
      <div class="section-top">
        <h2 id="queue-heading" tabindex="-1"></h2>
        <button id="export" title="${a("Stiahnu\u0165 preh\u013Ead","Download report")}">${g("download")} CSV</button>
      </div>
      <p id="feedback" role="status"></p>
      <div class="controls">
        <label id="find">${g("search")}<input type="search" id="query" maxlength="60" autocomplete="off" spellcheck="false"
          placeholder="${a("K\xF3d, model, \u017Eiados\u0165","Device, model or ID")}"
          aria-label="${a("H\u013Eada\u0165 v uk\xE1\u017Ekov\xFDch \u017Eiadostiach","Search sample claims")}"></label>
        <select id="filter" aria-label="${a("Stav \u017Eiadosti","Claim status")}">
          <option value="all">${a("V\u0161etky stavy","All statuses")}</option>${Xe(Pt)}
        </select>
        <select id="activity" hidden aria-label="${a("Typ udalosti","Event type")}">
          <option value="all">${a("V\u0161etky udalosti","All events")}</option>${Xe(["file","approve","reject","pay"])}
        </select>
      </div>
      <div id="bulk" hidden></div>
      <div id="rows"></div>
      <div class="pager">
        <p id="matches" role="status"></p>
        <div id="pages" hidden>
          <button id="previous" aria-label="${a("Predo\u0161l\xE1 strana","Previous page")}">${g("back")}</button>
          <button id="next" aria-label="${a("Nasleduj\xFAca strana","Next page")}">${g("next")}</button>
        </div>
      </div>
      <section id="breakdown" hidden></section>
    </section>
    <aside id="detail" aria-labelledby="detail-heading"></aside>
  </div>
  <footer>
    <div><span id="sync" role="status"></span> <button id="retry" hidden>${g("refresh")}${a("Overi\u0165 znovu","Check again")}</button></div>
    <div><button id="all-csv">${g("download")}${a("V\u0161etky \u017Eiadosti","All claims")} \xB7 CSV</button>
    <button id="reset">${a("Nov\xE1 uk\xE1\u017Eka","New demo")}</button></div>
  </footer>
  <p class="fine">${a("Pracujete s vymyslen\xFDmi pr\xEDpadmi. Simulovan\xE9 v\xFDplaty neposielaj\xFA peniaze. Prehliada\u010D uchov\xE1va priebeh a server po pripojen\xED skontroluje oper\xE1cie.","These are fictional cases. Simulated payouts send no money. This browser keeps your progress and the server checks the operations when connected.")}</p>
</div>

<dialog id="entry" aria-labelledby="claim-title">
  <form id="claim">
    ${xe("claim-title",a("\u017Diados\u0165 o odmenu","Claim a reward"))}
    <p class="hint">${a("Vyberte uk\xE1\u017Ekov\xFD k\xF3d. Pri zn\xE1mom zariaden\xED sa model dopln\xED automaticky.","Choose a sample device ID. Known devices fill in their model automatically.")}</p>
    <label>${a("K\xF3d zariadenia","Device ID")}<select id="serial"></select></label>
    <label>${a("Model","Model")}<select id="model">${M.map((e,t)=>`<option value="${t}">${e.name}</option>`).join("")}</select></label>
    <label>${a("\xDAkon","Activity")}<select id="kind">${Xe(["start","sale"])}</select></label>
    <div id="sample">
      <div id="sample-art"></div>
      <div><p>${a("Odmena","Reward")}</p><strong id="rate"></strong></div>
    </div>
    <p id="linked" role="status"></p>
    <p id="error" class="error" role="alert"></p>
    <button id="refresh-draft" class="text" type="button" hidden>${g("refresh")}${a("Obnovi\u0165 \xFAdaje a zachova\u0165 formul\xE1r","Reload and keep this draft")}</button>
    <div class="actions">
      <button type="button" class="dismiss">${a("Sp\xE4\u0165","Back")}</button>
      <button class="primary" type="submit">${a("Ulo\u017Ei\u0165 \u017Eiados\u0165","Submit claim")}${g("next")}</button>
    </div>
  </form>
</dialog>
<dialog id="guide" aria-labelledby="guide-title">
  ${xe("guide-title",a("Dva doklady, jedna v\xFDplata","Two receipts, one payout"))}
  <p class="hint">${a("V novej uk\xE1\u017Eke spracujte predaj a spustenie zariadenia MX-1011. V\u0161etky \xFAdaje s\xFA vymyslen\xE9.","In a fresh demo, work through a sale and commissioning for MX-1011. All data is fictional.")}</p>
  <ol>
    <li><b>${a("Opravte prepis","Correct the draft")}</b>
      <p>${a("Pri D-2611 zvo\u013Ete Pou\u017Ei\u0165 MX-1011 a Pou\u017Ei\u0165 145 \u20AC. Zmeny skontrolujte a \u017Eiados\u0165 podajte.","For D-2611 choose Use MX-1011 and Use \u20AC145. Review the changes, then file the claim.")}</p>
    </li>
    <li><b>${a("Odde\u013Ete oba \xFAkony","Distinguish both activities")}</b>
      <p>${a("Schv\xE1\u013Ete predaj. Pri D-2612 zvo\u013Ete spustenie a odmenu 110 \u20AC. Aj t\xFAto \u017Eiados\u0165 podajte a schv\xE1\u013Ete.","Approve the sale. On D-2612 choose commissioning and \u20AC110. File and approve this claim too.")}</p>
    </li>
    <li><b>${a("Pripravte v\xFDplatu","Prepare a payout")}</b>
      <p>${a("Dole zvo\u013Ete Pripravi\u0165 v\xFDplatu. Skontrolujte v\xFDber dvoch \u017Eiadost\xED za 255 \u20AC a potvr\u010Fte simul\xE1ciu.","Choose Prepare payout at the bottom. Review the two selected claims for \u20AC255 and confirm the simulation.")}</p>
    </li>
    <li><b>${a("Skontrolujte polo\u017Eky","Reconcile the entries")}</b>
      <p>${a("Vo v\xFDplate M-002 porovnajte v\xFDpis. Vysk\xFA\u0161ajte opakovan\xE9 \u010D\xEDslo alebo prehoden\xE9 sumy. Skontrolujte oba riadky, a\u017E potom potvr\u010Fte opravu cvi\u010Dnej k\xF3pie.","Reconcile payout M-002. Try a repeated ID or swapped amounts. Review both lines before confirming a repair to the training copy.")}</p>
    </li>
  </ol>
  <div class="actions">
    <button class="dismiss primary">${a("Sp\xE4\u0165 k uk\xE1\u017Eke","Return to demo")}</button>
  </div>
</dialog>
<dialog id="filing" aria-labelledby="filing-title">
  ${xe("filing-title",a("Skontrolujte podanie","Review filing"))}
  <div id="filing-body"></div>
  <p class="hint">${a("Do denn\xEDka pribudne \u017Eiados\u0165 na kontrolu. Doklad aj opravy prepisu s\xFA iba s\xFA\u010Das\u0165ou uk\xE1\u017Eky.","The claim will be filed for review. The receipt and draft edits are for this exercise only.")}</p>
  <p class="error" role="alert"></p>
  <div class="actions">
    <button class="dismiss">${a("Sp\xE4\u0165 k dokladu","Back to receipt")}</button>
    <button id="confirm-file" class="primary">${a("Poda\u0165 \u017Eiados\u0165","File claim")}</button>
  </div>
</dialog>
<dialog id="decision" aria-labelledby="decision-title">
  ${xe("decision-title","")}
  <p id="decision-summary"></p>
  <div id="decision-lines" tabindex="0" role="region" aria-labelledby="decision-title"></div>
  <div id="balances"></div>
  <p class="error" role="alert"></p>
  <div class="actions">
    <button class="dismiss">${a("Upravi\u0165 v\xFDber","Edit selection")}</button>
    <button id="confirm" class="primary"></button>
  </div>
</dialog>
<dialog id="restart" aria-labelledby="restart-title">
  ${xe("restart-title",a("Za\u010Da\u0165 odznova?","Start over?"))}
  <p>${a("P\xF4vodn\xE9 uk\xE1\u017Ekov\xE9 pr\xEDpady nahradia zmeny v tomto prehliada\u010Di. Pred potvrden\xEDm si m\xF4\u017Eete stiahnu\u0165 CSV.","The original sample cases will replace changes in this browser. You can save the CSV before confirming.")}</p>
  <p class="error" role="alert"></p>
  <div class="actions">
    <button class="dismiss">${a("Sp\xE4\u0165","Back")}</button>
    <button id="backup">${g("download")} CSV</button>
    <button id="yes" class="primary">${a("Obnovi\u0165","Reset demo")}</button>
  </div>
</dialog>
<section id="paper"></section>`}function Lt(e,t,i){return Pt.map(o=>{let n=e.claims.filter(r=>r.status===o).length;return`<button class="metric ${o}" data-filter="${o}" aria-pressed="${i===o}">
      <span>${o==="approved"?a("Na v\xFDplatu","Available"):k[o]} <em>(${n})</em></span>
      <strong>${v(t[o])}</strong>
    </button>`}).join("")}function Je(e,t,i,o,n=""){let r=i===e;return`<th role="columnheader" scope="col" class="${n}" ${r?'aria-sort="'+(o===1?"ascending":"descending")+'"':""}>
    <button data-sort="${e}">${t}${g(r?o===1?"up":"down":"sort",14)}</button>
  </th>`}function Rt(e,t){let{role:i,selected:o,focused:n,sort:r,order:l}=t,d=i==="review"||i==="cash";return`<table class="cases ${d?"multi":""}" aria-labelledby="queue-heading" role="table">
    <thead role="rowgroup"><tr role="row">
      ${d?`<th role="columnheader" scope="col" class="pick"><label><input id="select-page" type="checkbox" aria-label="${a("Vybra\u0165 cel\xFA stranu","Select this page")}"></label></th>`:""}
      ${Je("id",a("\u017Diados\u0165","Claim"),r,l,"identity")}
      <th role="columnheader" scope="col" class="activity">${a("\xDAkon","Activity")}</th>
      <th role="columnheader" scope="col" class="stage">${a("Stav","Status")}</th>
      ${Je("amount",a("Odmena","Reward"),r,l,"amount")}
    </tr></thead>
    <tbody role="rowgroup">${e.map(c=>`<tr role="row" data-row="${c.id}" class="${n===c.id?"current":""}">
      ${d?`<td role="cell" class="pick"><label><input type="checkbox" name="${i==="cash"?"payment":"review"}" value="${c.id}" aria-label="${a("Vybra\u0165 \u017Eiados\u0165","Select claim")} ${b(c.id)}" ${o.has(c.id)?"checked":""}></label></td>`:""}
      <th scope="row" role="rowheader" class="identity">
        <button data-see="${c.id}" aria-current="${n===c.id}" aria-controls="detail">
          <span>${M[c.model].name}</span>
          <small>${b(c.id)} \xB7 MX-${c.serial}</small>
        </button>
      </th>
      <td class="activity" role="cell">${k[c.kind]}</td>
      <td class="stage" role="cell">${Di(c.status)}</td>
      <td class="amount" role="cell">${v(c.amount)}</td>
    </tr>`).join("")}</tbody>
  </table>`}var Ei=e=>e===0?"\u2014":(e>0?"+":"\u2212")+v(Math.abs(e));function Vt(e,t){return`<table class="journal" aria-labelledby="queue-heading" role="table">
    <thead role="rowgroup"><tr role="row">
      ${Je("id",a("Udalos\u0165","Event"),t.sort,t.order,"identity")}
      <th scope="col" role="columnheader" class="activity">${a("Doklad","Reference")}</th>
      <th scope="col" role="columnheader" class="change">${a("Zmena","Change")}</th>
      <th scope="col" role="columnheader" class="amount">${a("Zostatok","Available")}</th>
    </tr></thead>
    <tbody role="rowgroup">${e.map(i=>`<tr role="row" data-row="${i.number}" class="${i.number===t.focused?"current":""}">
      <th scope="row" role="rowheader" class="identity">
        <button data-event="${i.number}" aria-controls="detail" aria-current="${i.number===t.focused}">
          <span>${k[i.action]}</span><small>${b(i.number)}</small>
        </button>
      </th>
      <td role="cell" class="activity">${i.payout?R(i.payout):b(i.ids[0])}</td>
      <td role="cell" class="change">${Ei(i.delta)}</td>
      <td role="cell" class="amount">${v(i.after)}</td>
    </tr>`).join("")}</tbody>
  </table>`}function Ot(e,t,i){let o=e.reduce((c,h)=>c+h.amount,0),n=t==="review",r=!e.length||!n&&o<oe,l=n?a("Rozhodn\xFA\u0165 o v\xFDbere","Review selection"):a("Pripravi\u0165 v\xFDplatu","Prepare payout"),d=o>0&&o<oe&&!n;return`<div class="bulk-title">
      <strong>${e.length?a("Vo v\xFDbere","Selected")+" "+e.length+" \xB7 "+v(o):l}</strong>
      <small>${n?a("Vyberte \u017Eiadosti na spolo\u010Dn\xE9 rozhodnutie.","Select claims to review together."):d?a("Do minima ch\xFDba ","Short of the minimum by ")+v(oe-o):a("Minimum na v\xFDplatu ","Minimum payout ")+v(oe)}</small>
      ${e.length>i?`<small class="attention">${a("Mimo tejto strany","Off this page")} \xB7 ${e.length-i}</small>`:""}
    </div>
    <div class="bulk-actions">
      ${e.length?`<button id="clear" class="text">${a("Zru\u0161i\u0165 v\xFDber","Clear")}</button>`:""}
      ${n?`<button data-action="reject" class="reject" ${r?"disabled":""}>${a("Zamietnu\u0165","Reject")}</button>`:""}
      <button data-action="${n?"approve":"pay"}" class="primary" ${n?"":'id="pay"'} ${r?"disabled":""}>
        ${n?a("Schv\xE1li\u0165","Approve"):a("Skontrolova\u0165","Review")} ${g("next")}
      </button>
    </div>`}var Dt=()=>`<button id="return" class="text">${g("back")}${a("Sp\xE4\u0165 na zoznam","Back to list")}</button>`,We=e=>`<h2 id="detail-heading" tabindex="-1">${e}</h2>`;function Et(e,t){let i=t?a("Sk\xFAste in\xFD k\xF3d alebo zru\u0161te filter.","Try another ID or clear the filter."):e==="cash"?a("Najprv schv\xE1\u013Ete \u017Eiados\u0165 v \u010Dasti Kontrola.","Approve a claim in Review to make it available here."):a("Nov\xE9 \u017Eiadosti pod\xE1va partner v \u010Dasti \u017Diadosti.","New claims can be filed under Claims.");return`${We(a("Zoznam je pr\xE1zdny","Nothing to show"))}<p>${i}</p>`}function Nt(e,t,i,o,n){let r=ue(e,i.serial),l=t.filter(c=>c.ids.includes(i.id)),d=["sale","start"].map(c=>{let h=r[c],z=!h||h.status==="rejected";return`<div class="link-line">
      <div>
        <strong>${k[c]}</strong>
        ${h?`<small>${b(h.id)} \xB7 ${k[h.status]}</small>`:`<small>${a("Bez \u017Eiadosti","Unclaimed")}</small>`}
      </div>
      ${z&&o==="partner"?`<button class="text" data-create="${c}" data-device="${i.serial}" aria-label="${h?a("Poda\u0165 znovu","Reapply"):a("Po\u017Eiada\u0165","Claim")} \xB7 ${k[c]}">
          ${h?a("Poda\u0165 znovu","Reapply"):a("Po\u017Eiada\u0165","Claim")}${g("add",15)}
        </button>`:h&&h.id!==i.id?`<button class="text" data-jump="${h.id}">${b(h.id)}${g("view",15)}</button>`:`<b>${v(M[i.model][c])}</b>`}
    </div>`}).join("");return`
    <div class="side-head">${We(n?k[n.action]+" "+b(n.number):a("Karta zariadenia","Device record"))}
      ${n?`<p>${a("\u017Diados\u0165","Claim")} ${b(i.id)} \xB7 ${v(n.amount)}</p>`:""}
    </div>
    <div class="model-art">${fe(i.model)}</div>
    <div class="model-name"><h3>${M[i.model].name}</h3><span>MX-${i.serial}</span></div>
    ${n?`<p class="side-label">${a("Aktu\xE1lny stav zariadenia","Current device status")}</p>`:""}
    <div class="pair">${d}</div>
    <h3 class="timeline-label">${a("Priebeh \u017Eiadosti","Claim history")} ${b(i.id)}</h3>
    <ol class="timeline">${l.map(c=>`<li>
      <span>${b(c.number)}</span>${k[c.action]}
      ${c.payout?`<button data-statement="${c.payout}" class="text">${R(c.payout)}${g("view",14)}</button>`:""}
    </li>`).join("")}</ol>
    ${n?`<button class="text" data-jump="${i.id}">${a("Otvori\u0165 \u017Eiados\u0165","Open claim")} ${g("view",15)}</button>`:""}
    ${Dt()}`}function Ye(e,t){return`<dl class="balances">
    <div><dt>${a("Zostatok pred","Available before")}</dt><dd>${v(e)}</dd></div>
    <div><dt>${a("Zostatok po","Available after")}</dt><dd>${v(t)}</dd></div>
  </dl>`}function It(e){return`
    <div class="side-head">
      ${We(a("V\xFDplata ","Payout ")+R(e.payout))}
      <p>${a("Simul\xE1cia","Simulation")} \xB7 ${a("Udalos\u0165","Event")} ${b(e.event)}</p>
    </div>
    <strong class="statement-total">${v(e.total)}</strong>
    ${Ye(e.before,e.after)}
    <button class="balance-link" data-balance="${e.payout}">${g("compare")}${a("Porovna\u0165 v\xFDpis","Reconcile statement")}</button>
    <h3 class="timeline-label">${a("Polo\u017Eky v\xFDplaty","Payout items")} \xB7 ${e.items.length}</h3>
    <ul class="items">${e.items.map(({claim:t,approvedAt:i})=>`<li>
      <button class="text" data-jump="${t.id}">${b(t.id)} \xB7 ${M[t.model].name}${g("view",14)}</button>
      <b>${v(t.amount)}</b>
      <small>MX-${t.serial} \xB7 ${k[t.kind]} \xB7 ${a("Schv\xE1lenie","Approved at")} ${b(i)}</small>
    </li>`).join("")}</ul>
    <div class="statement-actions">
      <button id="print">${g("print")}${a("Tla\u010Di\u0165","Print")}</button>
      <button id="batch-csv">${g("download")} CSV</button>
    </div>
    <p class="fine">${a("Uk\xE1\u017Ekov\xFD v\xFDpis bez prevodu pe\u0148az\xED.","Sample statement. No funds transferred.")}</p>
    ${Dt()}`}var qt={approve:a("Schv\xE1li\u0165 v\xFDber","Approve selection"),reject:a("Zamietnu\u0165 v\xFDber","Reject selection"),pay:a("Simulova\u0165 v\xFDplatu","Simulate payout")};function Ht(e){let{action:t,claims:i,total:o,before:n,after:r}=e;return{title:t==="pay"?a("Kontrola v\xFDplaty","Check payout"):k[t],summary:a("Po\u010Det \u017Eiadost\xED ","Claims ")+i.length+" \xB7 "+v(o),rows:`<ul class="items">${i.map(l=>`<li>
      <strong>${b(l.id)} \xB7 ${M[l.model].name}</strong>
      <b>${v(l.amount)}</b>
      <small>MX-${l.serial} \xB7 ${k[l.kind]}</small>
    </li>`).join("")}</ul>`,totals:Ye(n,r)+`<p class="hint">${t==="pay"?a("Uk\xE1\u017Eka vytvor\xED v\xFDpis bez skuto\u010Dn\xE9ho prevodu.","The demo creates a statement without transferring money."):t==="reject"?a("\u017Diadosti zostan\xFA v denn\xEDku. Partner m\xF4\u017Ee po\u017Eiada\u0165 znova.","Claims stay in the journal. The partner may submit another claim."):a("Schv\xE1len\xE9 polo\u017Eky bud\xFA dostupn\xE9 na v\xFDplatu.","Approved items become available for payout.")}</p>`}}function Bt(e){let{count:t,total:i,sale:o,start:n}=e,r=i?o.total/i*100:0;return`<h3>${a("V\xFDplaty pod\u013Ea \xFAkonu","Payouts by activity")}</h3>
    <p>${a("Cel\xE9 v\xFDplaty vo filtri","Matching payouts in full")} \xB7 ${t}</p>
    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="8" fill="#466992"/>
      <rect width="${r}" height="8" fill="#07644b"/>
    </svg>
    <dl>
      <div><dt>${k.sale} <span>(${o.count})</span></dt><dd>${v(o.total)}</dd></div>
      <div><dt>${k.start} <span>(${n.count})</span></dt><dd>${v(n.total)}</dd></div>
      <div><dt>${a("Spolu","Total")}</dt><dd>${v(i)}</dd></div>
    </dl>`}function Qe(e){return`<div class="paper-top"><strong>Montio</strong><span>Teplomont Demo \xB7 ${a("Cvi\u010Dn\xFD v\xFDpis","Practice statement")}</span></div>
    <h2>${a("V\xFDplata odmien","Rewards payout")} ${R(e.payout)}</h2>
    <p>${a("Udalos\u0165","Event")} ${b(e.event)} \xB7 ${a("Po\u010Det polo\u017Eiek","Items")} ${e.items.length}</p>
    ${Ye(e.before,e.after)}
    <table>
      <thead>
      ${e.items.length>14?`<tr><th colspan="5" class="carry">Montio \xB7 ${a("Uk\xE1\u017Ekov\xE1 v\xFDplata","Demo payout")} ${R(e.payout)} \xB7 ${a("Udalos\u0165","Event")} ${b(e.event)}</th></tr>`:""}
      <tr>
        <th>${a("\u017Diados\u0165","Claim")}</th><th>${a("Zariadenie","Device")}</th><th>${a("\xDAkon","Activity")}</th>
        <th>${a("Schv\xE1lenie","Approval")}</th><th class="amount">${a("Suma","Amount")}</th>
      </tr></thead>
      <tbody>${e.items.map(({claim:t,approvedAt:i})=>`<tr>
        <td>${b(t.id)}</td><td>${M[t.model].name} \xB7 MX-${t.serial}</td>
        <td>${k[t.kind]}</td><td>${b(i)}</td><td class="amount">${v(t.amount)}</td>
      </tr>`).join("")}</tbody>
    </table>
    <div class="print-total"><strong>${a("Spolu","Total")} ${v(e.total)}</strong>
      <p>${a("Vymyslen\xE9 \xFAdaje. V uk\xE1\u017Eke sa neposielaj\xFA peniaze.","Fictional data. No funds transferred.")}</p>
    </div>`}var Re={ok:a("Zhoda","Matched"),repeated:a("Opakovan\xFD riadok","Repeated entry"),missing:a("Ch\xFDba v k\xF3pii","Missing in copy"),amount:a("In\xE1 suma","Amount differs"),extra:a("Navy\u0161e","Unexpected")},Ni=a("Cvi\u010Dn\xE1 k\xF3pia","Training copy"),Kt=a("Riadok","Line"),Zt=a("Na za\u010Diatku","At the start"),et=a("Teraz","Current"),Ii=a("Bez zmeny","Unchanged"),it=a("Nezhody","Exceptions"),Ae=e=>String(e).padStart(2,"0"),tt=e=>(e>0?"+":"")+v(e),Le=(e,t)=>e===1?a("Odli\u0161n\xE1 suma","Amount mismatch"):t?a("Prehoden\xE9 sumy","Swapped amounts"):a("Opakovan\xE9 \u010D\xEDslo","Repeated ID");function Ut(e,t){let{check:i,canSwap:o}=t,n=i.balanced?"":"disabled";return`<div class="pair-exercise">
   <span>${a("Vysk\xFA\u0161ajte","Try")}</span>
   <button id="practice" ${n}>${g("papers")}${Le(e.items.length,!1)}</button>
   ${o?`<button id="practice-swap" ${n}>${g("compare")}${Le(e.items.length,!0)}</button>`:""}
   <button id="restore-copy" ${i.balanced?"disabled":""}>${g("refresh")}${a("Obnovi\u0165 k\xF3piu","Restore copy")}</button>
 </div>`}function qi({position:e,from:t,to:i}){let o=t.id!==i.id,n=t.amount!==i.amount,r=(l,d=!1)=>`<span class="copy-entry">
   <span${d&&o?' class="edited"':""}>${b(l.id)}</span>
   <span${d&&n?' class="edited"':""}>${v(l.amount)}</span>
 </span>`;return`<li class="proposed-row">
   <b><span>${Kt}</span> ${Ae(e)}</b>
   <div><small>${et}</small>${r(t)}</div>
   ${g("next",16)}
   <div><small>${!n&&!o?Ii:a("Po oprave","After repair")}</small>${r(i,!0)}</div>
 </li>`}function Hi(e,t){let o=t.kind==="reference"?a("Zmen\xED sa iba \u010D\xEDslo \u017Eiadosti. Obe sumy ostan\xFA na svojich riadkoch.","Only the claim ID will change. Both amounts stay on their lines."):a("Sumy si vymenia miesta. \u010C\xEDsla \u017Eiadost\xED ostan\xFA na svojich riadkoch.","The amounts will switch places. Both claim IDs stay on their lines.");return`<section class="pair-preview" aria-labelledby="proposal-title">
  <h4 tabindex="-1" id="proposal-title" aria-describedby="proposal-note">${a("N\xE1h\u013Ead opravy","Repair preview")}</h4>
  <p id="proposal-note">${o}</p>
  <ol>${t.rows.map(qi).join("")}</ol>
  <div class="preview-outcome"><span>${it} <strong>${e.issues.length} \u2192 0</strong></span>
   <span>${a("S\xFA\u010Det ostane","Total stays at")} <strong>${v(e.total)}</strong></span>
  </div>
  <p>${a("Zatia\u013E sa ni\u010D nezmenilo. Potvrden\xEDm uprav\xEDte iba cvi\u010Dn\xFA k\xF3piu.","No changes yet. Confirming edits only the training copy.")}</p>
  <div class="proof-actions">
   <button id="cancel-pair">${a("Zru\u0161i\u0165 n\xE1h\u013Ead","Cancel preview")}</button>
   <button id="apply-pair" class="primary" data-write>${g("check")}${a("Potvrdi\u0165 opravu k\xF3pie","Confirm copy repair")}</button>
  </div>
 </section>`}function Bi({check:e,suggested:t,ambiguous:i}){if(i)return a("Pod\u013Ea s\xFAm sa ned\xE1 ur\u010Di\u0165, ktor\xE9mu riadku patr\xED ch\xFDbaj\xFAce \u010D\xEDslo. Ka\u017Ed\xFA \u017Eiados\u0165 porovnajte s denn\xEDkom zvl\xE1\u0161\u0165.","Amounts alone cannot identify which line needs the missing ID. Compare each claim with the journal separately.");if(t?.kind==="reference"){let o=e.issues.find(l=>l.status==="repeated"),n=e.issues.find(l=>l.status==="missing"),r=t.rows.find(l=>l.from.id!==l.to.id);return a(`\u010C\xEDslo ${b(o.id)} je v k\xF3pii dvakr\xE1t. Riadok ${Ae(r.position)} m\xE1 sumu ${v(r.from.amount)}, ktor\xE1 v denn\xEDku patr\xED ch\xFDbaj\xFAcej \u017Eiadosti ${b(n.id)}.`,`${b(o.id)} appears twice. Line ${Ae(r.position)} shows ${v(r.from.amount)}, the amount listed in the journal for missing claim ${b(n.id)}.`)}if(t?.kind==="amounts"){let[o,n]=t.rows;return a(`Obe \u010D\xEDsla s\xFA spr\xE1vne. Pri \u017Eiadosti ${b(o.from.id)} je suma zo \u017Eiadosti ${b(n.from.id)} a naopak.`,`Both IDs are correct. Claim ${b(o.from.id)} has the amount for ${b(n.from.id)}, and vice versa.`)}return a("Porovnajte nezhodn\xE9 polo\u017Eky s denn\xEDkom. Pri ka\u017Edej m\xF4\u017Eete samostatne opravi\u0165 k\xF3piu.","Check the exceptions against the journal. You can repair each entry in the copy separately.")}function Zi({above:e,below:t,check:i}){let o=Math.max(e,t,1),n=(r,l)=>`<div><dt>${r}</dt><dd>${tt(l)}</dd>
  <svg aria-hidden="true" width="100%" height="4" viewBox="0 0 100 4" preserveAspectRatio="none"><rect width="${100*Math.abs(l)/o}" height="4" fill="currentColor"/></svg></div>`;return`<dl class="offsets">
 ${n(a("Nad sumou v denn\xEDku","Above journal"),e)}
 ${n(a("Pod sumou v denn\xEDku","Below journal"),-t||0)}
 <div><dt>${a("Rozdiel spolu","Net difference")}</dt><dd>${tt(i.difference)}</dd></div>
 </dl>`}function Ft(e,t){let{check:i,original:o,suggested:n,pending:r,swapped:l,training:d}=t;if(!d)return"";let c=Le(e.items.length,l),h=i.balanced;return`<section class="copy-proof ${h?"complete":""}" aria-labelledby="proof-title">
   <div class="proof-line">
     <h3 id="proof-title" tabindex="-1">${Ni} \xB7 ${c}</h3>
     <span>${it} <b>${o.issues.length===i.issues.length?"\xB7 "+i.issues.length:o.issues.length+" \u2192 "+i.issues.length}</b></span>
   </div>
   ${h?`<p>${a("Ka\u017Ed\xE1 \u017Eiados\u0165 m\xE1 v k\xF3pii jeden spr\xE1vny riadok. P\xF4vodn\xFD a opraven\xFD stav si m\xF4\u017Eete vytla\u010Di\u0165. Denn\xEDk ostal bez zmeny.","Each claim now matches exactly one line. Print the initial and repaired copy side by side. The journal is unchanged.")}</p>
     <div class="proof-actions"><button id="retry-exercise">${g("refresh")}${a("Zopakova\u0165 pr\xEDklad","Repeat exercise")}</button></div>`:`${Zi(t)}
    <p>${Bi(t)}</p>
    ${r?Hi(i,n):n?`<div class="proof-actions">
      <button id="review-pair" class="primary" data-write>${g("review")}${a("Skontrolova\u0165 oba riadky","Review both lines")}${g("next",16)}</button>
    </div>`:""}`}
 </section>`}function _t(e,{original:t,check:i,swapped:o,training:n,pending:r}){let l=R(e.payout),d=a("Denn\xEDk","Journal"),c=a("FIKT\xCDVNA CVI\u010CN\xC1 K\xD3PIA","FICTIONAL TRAINING COPY"),h=new Map(t.rows.map(y=>[y.id,y])),z=y=>`<td>
    ${y.copies.map(T=>`<span class="bill-line">${Kt} ${Ae(T.position)} \xB7 <b>${v(T.amount)}</b></span>`).join("")}
    <span class="bill-verdict">${Re[y.status]}${y.variance?" \xB7 "+tt(y.variance):""}</span>
   </td>`,w=y=>`<tr>
   <th scope="row"><b>${b(y.id)}</b><br>MX-${y.item.claim.serial}</th><td><b>${v(y.item.claim.amount)}</b><br>${k[y.item.claim.kind]}</td>
   ${z(h.get(y.id))}${z(y)}
   </tr>`,f=y=>`${it} \xB7 ${y.issues.length}`,x=i.balanced?a("Zhoda so v\u0161etk\xFDmi polo\u017Ekami","All entries match"):a("Otvoren\xE9 nezhody","Open exceptions");return`<div class="proof-print">
  <div class="paper-top"><strong>Montio Workflow</strong><b>${l} \xB7 ${a("Udalos\u0165","Event")} ${b(e.event)}</b></div>
  <h2>${a("Porovnanie polo\u017Eiek","Item comparison")}</h2>
  <p>${n?Le(e.items.length,o)+" \xB7 ":""}${x} \xB7 ${a("Po\u010Det \u017Eiadost\xED","Claims")} ${e.items.length}</p>
  <p class="copy-disclaimer">${a("V\u0161etky \xFAdaje s\xFA vymyslen\xE9. Toto cvi\u010Denie nemen\xED denn\xEDk a nesl\xFA\u017Ei ako doklad o v\xFDplate.","All data is fictional. This exercise leaves the journal unchanged and provides no proof of payment.")}${r?" "+a("Nepotvrden\xFD n\xE1vrh sa do v\xFDtla\u010Dku nezapo\u010D\xEDtal.","The unconfirmed preview is excluded."):""}</p>
  <table>
   <colgroup><col><col><col><col></colgroup>
   <thead>
    <tr><th class="carry" colspan="4">${c} \xB7 ${l} \xB7 ${a("Udalos\u0165","Event")} ${b(e.event)}</th></tr>
    <tr><th scope="col">${a("\u017Diados\u0165","Claim")}</th><th scope="col">${d}</th><th scope="col">${Zt}</th><th scope="col">${et}</th></tr>
   </thead>
   ${i.rows.length>2?`<tbody>${i.rows.slice(0,-2).map(w).join("")}</tbody>`:""}
   <tbody class="proof-tail">${i.rows.slice(-2).map(w).join("")}
   <tr class="proof-summary"><td colspan="4">
   <div class="proof-end"><section class="proof-footer">
   <div><b>${d}</b><strong>${v(e.total)}</strong><span>${l}</span></div>
   <div><b>${Zt}</b><strong>${v(t.total)}</strong><span>${f(t)}</span></div>
   <div><b>${et}</b><strong>${v(i.total)}</strong><span>${f(i)}</span></div>
  </section>
  <p class="proof-note">${a("Riadok ozna\u010Duje polohu v k\xF3pii. Rozdiel pri \u017Eiadosti sa po\u010D\xEDta ako s\xFA\u010Det jej riadkov v k\xF3pii m\xEDnus suma v denn\xEDku.","Line numbers refer to positions in the copy. Each difference is the sum of the lines for that claim in the copy minus the amount in the journal.")}</p></div>
   </td></tr></tbody>
  </table>
 </div>`}var ge=8,Xt=e=>(e>0?"+":"")+v(e),at=a("Denn\xEDk","Journal"),ot=a("K\xF3pia v\xFDpisu","Statement copy"),nt=a("Rozdiel","Difference");function Ki(e,t){let{item:i,id:o,status:n,copies:r}=e,l=i?.claim,d=n==="ok",c=a("Opravi\u0165","Repair"),h=(d?g("check",16):g("issue",16))+Re[n];return`<li class="pair-row ${d?"":"problem"}">
    <div class="pair-item">
      ${l?`<button data-jump="${o}" class="text">${b(o)} \xB7 MX-${l.serial}${g("view",14)}</button>
          <p>${M[l.model].name} \xB7 ${k[l.kind]}</p>
          <small>${a("Schv\xE1lenie","Approval")} ${b(i.approvedAt)}</small>`:`<b>${b(o)}</b>`}
    </div>
    <div class="pair-amount">
      <small>${at}</small>
      <b>${l?v(l.amount):"\u2014"}</b>
    </div>
    <div class="pair-amount">
      <small>${ot}</small>
      ${r.length?r.map(z=>`<span><i>${String(z.position).padStart(2,"0")}</i> ${v(z.amount)}</span>`).join(""):"\u2014"}
    </div>
    <div class="pair-amount">
      <small>${nt}</small>
      <b>${Xt(e.variance)}</b>
    </div>
    <div class="pair-outcome">
      <span>${h}</span>
      ${d?"":`<button data-write data-repair="${o}" ${t?"disabled":""} aria-label="${c} ${b(o)} \xB7 ${Re[n]}">${g("transfer",15)}${c} ${b(o)}</button>`}
    </div>
  </li>`}function Ui(e,t){let{balanced:i,difference:o,issues:n,total:r,closing:l}=t,d=a("Nezhody","Exceptions");return`<section class="pair-totals" aria-labelledby="pair-status">
    <div class="check-title">
      <p>${R(e.payout)} \xB7 ${a("Udalos\u0165","Event")} ${b(e.event)}</p>
      <h3 id="pair-status" tabindex="-1">${i?g("check",22)+a("V\xFDpis s\xFAhlas\xED","Reconciled"):g("issue",22)+d+" \xB7 "+n.length}</h3>
      <dl class="check-math">
        <div><dt>${at}</dt><dd>${v(e.total)}</dd></div>
        <div><dt>${ot}</dt><dd>${v(r)}</dd></div>
        <div><dt>${nt}</dt><dd>${Xt(o)}</dd></div>
      </dl>
      <p class="pair-explain">${i?a("Ka\u017Ed\xE1 polo\u017Eka m\xE1 jednu zhodu. S\xFAhlas\xED aj zostatok po v\xFDplate.","Every item matches once. The closing balance also agrees."):o===0?n.every(c=>c.status==="amount")?a("S\xFA\u010Dty sa rovnaj\xFA, ale polo\u017Eky sa l\xED\u0161ia. Pri spr\xE1vnych \u010D\xEDslach s\xFA nespr\xE1vne sumy.","Totals match but the entries differ. The IDs are correct and the amounts are wrong."):a("S\xFA\u010Dty sa rovnaj\xFA, ale polo\u017Eky sa l\xED\u0161ia. Skontrolujte \u010D\xEDsla \u017Eiadost\xED.","Totals match but the entries differ. Check the claim IDs."):a("Skontrolujte polo\u017Eky s rozdielom. Ka\u017Ed\xFA oprav\xEDte pod\u013Ea denn\xEDka.","Review each discrepancy. Repair each entry from the journal.")}</p>
    </div>
    <div class="check-foot">
      <h3>${a("Schv\xE1len\xE9 odmeny","Approved rewards")}</h3>
      <dl class="check-math">
        <div><dt>${a("Pred v\xFDplatou","Before payout")}</dt><dd>${v(e.before)}</dd></div>
        <div><dt>${a("Po odpo\u010D\xEDtan\xED k\xF3pie","After deducting copy")}</dt><dd>${v(l)}</dd></div>
        <div><dt>${a("Zostatok v denn\xEDku","Journal balance")}</dt><dd>${v(e.after)}</dd></div>
      </dl>
      <button class="primary" id="comparison-csv">${g("download")}${a("Porovnanie","Comparison")} \xB7 CSV</button>
      <button id="print-comparison">${g("print")}${a("Vytla\u010Di\u0165 porovnanie","Print comparison")} \xB7 A4</button>
 <button class="text" data-statement="${e.payout}">${a("P\xF4vodn\xFD v\xFDpis","Original statement")} ${R(e.payout)}${g("view",15)}</button>
    </div>
  </section>`}function Jt(e,t,i,o,n){let{check:r,pending:l}=i,d=t.payout,c=o?r.issues:r.rows,h=n*ge,z=Math.ceil(c.length/ge),w=z>1?`<div class="pair-pages">
      <span>${h+1}\u2013${Math.min(h+ge,c.length)} / ${c.length}</span>
      <button data-turn="-1" ${n?"":"disabled"} aria-label="${a("Predo\u0161l\xE9 polo\u017Eky","Previous entries")}">${g("back")}</button>
      <button data-turn="1" ${n+1===z?"disabled":""} aria-label="${a("\u010Eal\u0161ie polo\u017Eky","Next entries")}">${g("next")}</button>
    </div>`:"";return`<div class="pair-toolbar">
    <label for="pair-select">${a("V\xFDplata","Payout")}</label>
    <select id="pair-select">
      ${e.map(f=>`<option value="${f.payout}"${d===f.payout?" selected":""}>${R(f.payout)} \xB7 ${v(f.total)}</option>`).join("")}
    </select>
    ${Ut(t,i)}
  </div>
  <div class="pair-grid">
    <div class="pair-report">
      <div class="report-heading">
        <h2 tabindex="-1" id="desk-heading">${a("Kontrola polo\u017Eiek","Item comparison")} \xB7 ${c.length}</h2>
        <label><input id="problems" type="checkbox" ${o?"checked":""} ${r.issues.length?"":"disabled"}/> ${a("Len nezhody","Only exceptions")}</label>
      </div>
      <p class="pair-tip">${a("K\xF3pia je cvi\u010Dn\xFD prepis v\xFDpisu. Siv\xE9 \u010D\xEDsla ozna\u010Duj\xFA riadky k\xF3pie. Opravy nezmenia denn\xEDk ani v\xFDplatu.","The copy is a practice transcript. Grey numbers identify copy lines. Repairs leave the journal and payout untouched.")}</p>
      ${w}
      <div class="pair-columns" aria-hidden="true">
        <div>${a("\u017Diados\u0165","Claim")}</div><div>${at}</div><div>${ot}</div>
        <div>${nt}</div><div>${a("Kontrola","Check")}</div>
      </div>
      <ol>${c.slice(h,h+ge).map(f=>Ki(f,l)).join("")}</ol>
      ${w}
      ${Ft(t,i)}
    </div>
    ${Ui(t,r)}
  </div>`}var J=["serial","model","kind","amount"];function he(e,t,i,o,n={}){let r=Object.freeze({serial:t,model:i,kind:o,amount:M[i][o]});return Object.freeze({ref:"D-"+e,paper:r,draft:Object.freeze({...r,...n})})}var O=Object.freeze([he(2611,1011,2,"sale",{serial:1002,amount:11e3}),he(2612,1011,2,"start",{kind:"sale",amount:14500}),he(2613,1012,3,"sale",{model:0}),he(2614,1013,1,"start"),he(2615,1003,1,"sale"),he(2616,1001,1,"start")]);function G(e,t,i){let o=t.paper,n=ue(e,i.serial),r=n[i.kind],l=r&&r.status!=="rejected"?r:void 0,d=n[i.kind==="sale"?"start":"sale"],c=n.model!==void 0&&n.model!==i.model,h=J.filter(x=>o[x]!==i[x]),z=e.claims.filter(x=>x.serial===o.serial&&x.model===o.model&&x.kind===o.kind),w=z.at(-1),f=w?.status==="rejected"?void 0:w;return{differences:h,conflict:c,duplicate:l,device:n,alternate:d,history:z,latest:w,active:f,canFile:h.length===0&&!c&&!l}}function Ve(e,t){let{latest:i}=G(e,t,t.paper);return{...i?t.paper:t.draft}}function Gt(e,t,i){if(!O.includes(t))throw Error("fields");let o=G(K(e),t,i);if(o.differences.length)throw Error("fields");if(o.conflict)throw Error("model");if(o.duplicate)throw Error("duplicate");let{serial:n,model:r,kind:l}=t.paper,d={type:"file",serial:n,model:r,kind:l};return X(K([...e,d])),d}function Oe(e){return O.flatMap(t=>{let{active:i}=G(e,t,t.paper);return i?.status==="approved"?[i]:[]})}function rt(e,t){let{history:i}=G(e,t,t.paper),o=new Map(i.map(r=>[r.id,r])),{journal:n}=X(e);return n.flatMap(r=>r.ids.flatMap(l=>{let d=o.get(l);return d?[{event:r,claim:d}]:[]}))}function Wt(e,t){return["sample_reference;match_rule;device;model;activity;claim;claim_cents;event;action;payout;event_approved_before_cents;event_approved_after_cents",...rt(e,t).map(({event:i,claim:o})=>[t.ref,"serial_model_activity","MX-"+o.serial,M[o.model].name,o.kind,o.id,o.amount,i.number,i.action,i.payout||"",i.before,i.after].join(";")),""].join(`\r
`)}function be(e,t=!1){let i=e.items.map(({claim:o})=>({id:o.id,amount:o.amount}));return t&&(i.length===1?i[0].amount-=100:i[1].id=i[0].id),i}function le(e,t){let i=new Map(e.items.map(w=>[w.claim.id,w])),o=new Map,n=0;t.forEach(({id:w,amount:f},x)=>{if(!Number.isSafeInteger(w)||w<1||!Number.isSafeInteger(f)||f<0||!Number.isSafeInteger(n+f))throw Error("fields");let y=o.get(w)||[];y.push({position:x+1,amount:f}),o.set(w,y),n+=f});let r=new Set([...i.keys(),...o.keys()]),l=Array.from(r,w=>{let f=i.get(w),x=o.get(w)||[],y=x.reduce((H,P)=>H+P.amount,0),T=y-(f?.claim.amount??0),L=f?x.length?x.length>1?"repeated":T?"amount":"ok":"missing":"extra";return{id:w,item:f,copies:x,amount:y,variance:T,status:L}}),d=l.filter(w=>w.status!=="ok"),c=n-e.total,h=e.before-n,z=!d.length&&c===0&&h===e.after;return{rows:l,issues:d,total:n,difference:c,closing:h,balanced:z}}function Yt(e,t,i){let o=e.items.find(l=>l.claim.id===i),n=t.findIndex(l=>l.id===i),r=t.filter(l=>l.id!==i);if(o){let l=n<0?e.items.indexOf(o):n;r.splice(l,0,{id:i,amount:o.claim.amount})}return r}function Qt(e,t){let i=le(e,t);return["payout;event;claim;device;approved_event;reference_status;expected_cents;copy_position;copy_cents;copy_balanced;approved_before_cents;approved_after_cents",...i.rows.flatMap(({id:o,item:n,status:r,copies:l})=>(l.length?l:[void 0]).map((d,c)=>[e.payout,e.event,o,n?"MX-"+n.claim.serial:"",n?.approvedAt??"",r,n&&c===0?n.claim.amount:"",d?.position??"",d?.amount??"",i.balanced,e.before,e.after].join(";"))),""].join(`\r
`)}function st(e){let t=be(e),i=t.findIndex(o=>o.amount!==t[0].amount);return i<1?null:([t[0].amount,t[i].amount]=[t[i].amount,t[0].amount],t)}function Fi(e,t,i){if(i.issues.length!==2||i.difference!==0)return null;let[o,n]=i.issues,r=o.item?.claim,l=n.item?.claim;if(!r||!l)return null;let d=t.map(f=>({...f})),c=[...o.copies,...n.copies].map(f=>f.position).sort((f,x)=>f-x);if(c.length!==2)return null;let h;if(o.status==="amount"&&n.status==="amount"){if(o.amount!==l.amount||n.amount!==r.amount)return null;d[o.copies[0].position-1].amount=r.amount,d[n.copies[0].position-1].amount=l.amount,h="amounts"}else{let f=[o,n].find(T=>T.status==="repeated"),x=[o,n].find(T=>T.status==="missing")?.item?.claim;if(!f||!x)return null;let y=f.copies.filter(T=>T.amount===x.amount);if(y.length!==1)return null;d[y[0].position-1].id=x.id,h="reference"}if(!le(e,d).balanced)return null;let w=c.map(f=>({position:f,from:{...t[f-1]},to:{...d[f-1]}}));return{kind:h,rows:w,next:d}}function ei(e,t){let i=le(e,t),o=0,n=0;for(let{variance:d}of i.issues)d>0?o+=d:n-=d;let r=Fi(e,t,i),l=i.issues.length===2&&i.difference===0&&!r&&i.issues.some(d=>d.status==="repeated")&&i.issues.some(d=>d.status==="missing");return{check:i,above:o,below:n,suggested:r,ambiguous:l}}var de={serial:a("K\xF3d zariadenia","Device ID"),model:a("Model","Model"),kind:a("\xDAkon","Activity"),amount:a("Odmena","Reward")},te={serial:e=>"MX-"+e,model:e=>M[e].name,kind:e=>k[e],amount:v},_i=e=>(e>0?"+":"")+v(e),Xi={serial:[1001,1002,1003,1004,1011,1012,1013],model:M.map((e,t)=>t),kind:["sale","start"],amount:M.flatMap(e=>[e.sale,e.start]).sort((e,t)=>e-t)},De=e=>String(e+1).padStart(2,"0"),ii=(e,t,i)=>`<option value="${e}"${i?" selected":""}>${t}</option>`;function ai(e){return`<button data-mode="cases" aria-pressed="${!e}">${g("papers")}${a("Doklady","Receipts")}</button>
    <button data-mode="batches" aria-pressed="${e}">${g("compare")}${a("P\xE1rovanie v\xFDplat","Reconcile payouts")}</button>`}var ti=e=>e.active?k[e.active.status]:e.latest?k.rejected:e.differences.length?a("Rozdiely","Differences")+" \xB7 "+e.differences.length:e.conflict?a("In\xFD model","Model conflict"):a("Na podanie","Ready to file");function Ji(e,t){return`<section class="receipt-list" aria-labelledby="desk-list-heading">
    <div class="pile-title">
      <h2 id="desk-list-heading">${a("Prijat\xE9 doklady","Inbox")}</h2>
      <span>${De(e)} / ${De(O.length-1)}</span>
    </div>
    <select aria-labelledby="desk-list-heading" id="desk-select">
      ${O.map(({ref:i,paper:o},n)=>ii(n,[i,k[o.kind],ti(t[n])].join(" \xB7 "),e===n)).join("")}
    </select>
    <ol>${O.map(({ref:i,paper:o},n)=>`<li><button data-docket="${n}" aria-current="${n===e}">
        <span class="sample-no">${i}</span><b>${te.serial(o.serial)}</b>
        <span>${k[o.kind]}</span>
        <small>${ti(t[n])}</small>
      </button></li>`).join("")}</ol>
    <p>${a("Prepis je do\u010Dasn\xFD. V denn\xEDku zostan\xFA len potvrden\xE9 \xFAkony.","Drafts are temporary. Only confirmed actions enter the journal.")}</p>
  </section>`}function Gi(e,t){return`<section class="source" aria-labelledby="source-name">
    <div class="paper-sheet">
      <div class="receipt-top"><span>Teplomont</span><span>DEMO</span></div>
      <div class="doc-id">
        <h2 id="source-name" tabindex="-1">${a("V\xFDkaz \xFAkonu","Activity receipt")}</h2>
        <strong>${e.ref}</strong>
      </div>
      <div class="receipt-drawing">${fe(e.paper.model)}</div>
      <dl class="paper-fields">${J.map((i,o)=>`<div class="${t.differences.includes(i)?"mark-line":""}" id="line-${i}">
          <dt><span>${De(o)}</span> ${de[i]}</dt><dd>${te[i](e.paper[i])}</dd>
        </div>`).join("")}
      </dl>
      <div class="sample-seal"><span>${a("Pr\xEDloha programu odmien","Partner rewards record")}<br/>MONTIO \xB7 ${e.ref}</span><b>${a("VZOR","SAMPLE")}</b></div>
    </div>
  </section>`}function oi(e){return`<div class="filing-grid">
    <b>${e.ref}</b><span>Teplomont Demo</span>
    ${J.map(t=>`<span>${de[t]}</span><b>${te[t](e.paper[t])}</b>`).join("")}
  </div>`}var Wi=(e,t)=>{let i=te[e](t);return e==="amount"&&t%100===0?i.replace(/[,.]00(?=\s*€|$)/,""):i};function ni(e,t,i,o,n){let r=de[e]+" \xB7 "+te[e](t)+a(" na "," to ")+te[e](i)+". ",l=o.length,d=l?a("Po\u010Det zost\xE1vaj\xFAcich rozdielov \xB7 ","Differences remaining \xB7 ")+l+".":a("V\u0161etky \u0161tyri polia sa zhoduj\xFA.","All four fields match.");return r+d+(n?a(" \u010Eal\u0161ie pole \xB7 "," Next field \xB7 ")+de[n]+".":"")}function Yi(e,t,i,o){let n=Ve(e,t),r=J.filter(l=>i[l]!==n[l]);return r.length?`<div class="changes" id="edited-fields"${o?"":' tabindex="-1"'} role="group" aria-labelledby="changed-title">
  <h3 id="changed-title">${a("Zmeny v prepise","Transcription changes")} \xB7 ${t.ref}</h3>
  <dl>${r.map(l=>`<div>
   <dt>${de[l]}</dt>
   <dd><span class="was"><span class="visually-hidden">${a("P\xF4vodne ","Initial ")}</span>${te[l](n[l])}</span>
   ${g("next",14)}<strong><span class="visually-hidden">${a("Teraz ","Current ")}</span>${te[l](i[l])}</strong></dd>
  </div>`).join("")}</dl>
  ${o?"":`<p>${a("Skontrolujte zmeny pred podan\xEDm \u017Eiadosti.","Review these changes before filing.")}</p>`}
 </div>`:""}function Qi(e,t,i,o,n){let r=e.differences.includes(o),l=te[o](i[o]),d=a("Pou\u017Ei\u0165","Use")+" "+Wi(o,i[o]),c=d+" \xB7 "+de[o];return`<div class="draft-line ${r?"wrong-field":""}">
    <label for="draft-${o}"><span>${De(n)}</span> ${de[o]}</label>
    <select id="draft-${o}" data-field="${o}"${r?` aria-invalid="true" aria-describedby="reason-${o}"`:""}>
      ${Xi[o].map(h=>ii(h,te[o](h),t[o]===h)).join("")}
    </select>
    ${r?`<button data-copy="${o}" aria-label="${c}" title="${c}">${g("transfer",15)}<span>${d}</span></button>
       <small id="reason-${o}">${a("Na doklade","Receipt")} \xB7 <b>${l}</b>${o==="amount"?a(" \xB7 zmena "," \xB7 change ")+_i(i.amount-t.amount):""}</small>`:`<span class="matched">${g("check")}</span>`}
  </div>`}function ye(e){return`<button data-jump="${e.id}" class="text">${b(e.id)} \xB7 ${k[e.status]}${g("view",14)}</button>`}function ea(e,t){let{duplicate:i,alternate:o,device:n,conflict:r,latest:l}=e,d=e.differences.length;return i||r?`<div class="doc-reason conflict">
      ${i?`<p><b>${a("Rovnak\xFD k\xF3d aj \xFAkon","Same device and activity")}</b> \xB7 MX-${t.serial} \xB7 ${k[t.kind]} ${ye(i)}</p>`:""}
      ${r?`<p>MX-${t.serial} ${a("patr\xED modelu","belongs to")} <b>${M[n.model].name}</b>.${i?"":" "+ye(n.cases[0])}</p>`:""}
      <p>${d?a("Vyberte ozna\u010Den\xFA hodnotu z dokladu alebo upravte pole ru\u010Dne.","Use the labelled value from the receipt or edit the field manually."):a("Na tomto k\xF3de nemo\u017Eno zmeni\u0165 model.","This device ID cannot change models.")}</p>
    </div>`:l?.status==="rejected"&&!d?`<div class="doc-reason"><p>${a("Nov\xE9 podanie ponech\xE1 p\xF4vodn\xE9 zamietnutie v denn\xEDku.","Refiling keeps the original rejection in the journal.")} ${ye(l)}</p></div>`:o?`<div class="doc-reason">
    <p><b>${a("Rovnak\xFD k\xF3d, in\xFD \xFAkon","Same device, different activity")}</b> \xB7 ${k[o.kind]} ${ye(o)}</p>
    <p>${a("Predaj a spustenie sa posudzuj\xFA samostatne.","Sale and commissioning are reviewed separately.")}</p>
  </div>`:`<div class="doc-reason"><p>${d?a("Vyberte spr\xE1vnu hodnotu zo zoznamu alebo ju prevezmite z dokladu.","Choose a value from the list or copy the one shown on the receipt."):a("Odmena zodpoved\xE1 sadzobn\xEDku. Na rovnak\xFD \xFAkon neevidujeme \u017Eiadnu akt\xEDvnu \u017Eiados\u0165.","The rate matches. There is no active claim for this device and activity.")}</p></div>`}function ri(e,t){let i=rt(e,t);if(!i.length)return"";let o=({event:n,claim:r})=>`<li>
      <span>${b(n.number)}</span><b>${k[n.action]}</b>
      ${n.payout?`<button class="text" data-statement="${n.payout}">${R(n.payout)}${g("view",14)}</button>`:`<button class="text" data-jump="${r.id}">${a("\u017Diados\u0165","Claim")} ${b(r.id)}${g("view",14)}</button>`}
    </li>`;return`<div class="desk-history">
    <div class="history-top">
      <h3>${a("Sled rozhodnut\xED","Decision trail")}</h3>
      <button class="text" id="trace-csv">${g("download",16)} ${a("Postup","Trail")} \xB7 CSV</button>
    </div>
    ${i.length>5?`<details>
      <summary>${a("Star\u0161ie udalosti","Earlier events")} \xB7 ${i.length-4}</summary>
      <ol>${i.slice(0,-4).map(o).join("")}</ol>
    </details>`:""}
    <ol>${(i.length>5?i.slice(-4):i).map(o).join("")}</ol>
  </div>`}function ta(e,t,i){let o=i.active,n=o.status==="paid",r=n?e.payments.findIndex(d=>d.ids.includes(o.id))+1:0,l="";return o.status==="waiting"&&(l=`<button data-review="reject" data-write>${a("Zamietnu\u0165","Reject")}</button>
    <button class="primary" data-review="approve" data-write>${g("check")}${a("Schv\xE1li\u0165","Approve")}</button>`),o.status==="approved"&&t===O[0]&&!i.alternate&&(l=`<button data-docket="1" class="paired-case">${a("Doplni\u0165 spustenie","Add commissioning")} \xB7 ${O[1].ref}${g("next")}</button>`),n&&(l=`<button class="primary" data-balance="${r}">${g("compare")}${a("Porovna\u0165 v\xFDpis","Reconcile")} ${R(r)}</button>`),`<div class="review-head">
    <h2 id="desk-heading" tabindex="-1">${a("Zhoda so \u017Eiados\u0165ou","Matching claim")} ${b(o.id)}</h2>
    <b>${k[o.status]}</b>
  </div>
  <div class="linked-data">
    <b>${M[o.model].name} \xB7 MX-${o.serial}</b>
    <span>${k[o.kind]}</span>
    <strong>${v(o.amount)}</strong>
  </div>
  <p class="link-note">${a("Zhoduj\xFA sa k\xF3d, model aj \xFAkon. \u010Eal\u0161iu \u017Eiados\u0165 na rovnak\xFD \xFAkon nemo\u017Eno poda\u0165. Doklad sa neuklad\xE1.","Device, model and activity match. A second claim for this activity is blocked. The receipt is not stored.")}</p>
  ${i.alternate?`<div class="doc-reason"><p>${a("\u010Eal\u0161\xED \xFAkon","Other activity")} \xB7 ${k[i.alternate.kind]} ${ye(i.alternate)}</p></div>`:""}
  ${l?`<div class="receipt-actions">${l}</div>`:""}
  ${ri(e,t)}`}function ia(e,t,i,o){let n=i.differences.length,r=i.differences[0];return`<div class="review-head">
    <h2 id="desk-heading" tabindex="-1">${a("Prepis \xFAdajov","Transcription")} <small>${t.ref}</small></h2>
    <button id="restart-draft" class="text">${g("refresh",15)}${a("Obnovi\u0165 prepis","Reset draft")}</button>
  </div>
  ${n?`<button class="jump-error" data-fix="${r}">${g("issue")}${a("Rozdiely","Differences")} \xB7 ${n} <span>${a("Prv\xFD rozdiel","First difference")}${g("down",14)}</span></button>`:i.conflict?"":`<p class="agrees" id="draft-complete" tabindex="-1">${g("check")}${a("V\u0161etky \u0161tyri polia sa zhoduj\xFA","All four fields match")}</p>`}
  <div class="draft-lines">${J.map((l,d)=>Qi(i,o,t.paper,l,d)).join("")}</div>
  ${ea(i,o)}
  ${Yi(e,t,o,n)}
  <div class="receipt-actions"><button class="primary" id="file-paper" data-write ${i.canFile?"":"disabled"}>
    ${i.latest?a("Poda\u0165 znova","File again"):a("Skontrolova\u0165 podanie","Review filing")}${g("next")}
  </button></div>
  ${ri(e,t)}`}function si(e,t,i){let o=O.map((c,h)=>G(e,c,i[h])),n=O[t],r=o[t],l=Oe(e),d=l.reduce((c,h)=>c+h.amount,0);return`<div class="receipt-grid">
      ${Ji(t,o)}
      ${Gi(n,r)}
      <section class="transcription" aria-labelledby="desk-heading">
        ${r.active?ta(e,n,r):ia(e,n,r,i[t])}
      </section>
    </div>
    <div class="desk-step">
      <button data-docket="${(t+1)%O.length}">${t===O.length-1?a("Prv\xFD doklad","First receipt"):a("\u010Eal\u0161\xED doklad","Next receipt")}${g("next")}</button>
      ${l.length?`<div class="transfer-total">
        <p>${a("Schv\xE1len\xE9 pod\u013Ea dokladov","Approved matches")} \xB7 ${l.length} <strong>${v(d)}</strong></p>
        <button id="handoff" class="primary" data-write>${d<oe?a("Doplni\u0165 v\xFDber","Add to selection"):a("Pripravi\u0165 v\xFDplatu","Prepare payout")}${g("batch")}</button>
      </div>`:`<p>${r.active?.status==="paid"?a("Priebeh \u017Eiadosti n\xE1jdete v slede rozhodnut\xED.","Review the claim history in the decision trail."):r.active?.status==="waiting"?a("Schv\xE1len\xE1 \u017Eiados\u0165 bude pripraven\xE1 na v\xFDplatu.","Approval makes this claim available for payout."):a("Podan\xEDm sa \u017Eiados\u0165 zarad\xED na kontrolu.","Filing adds the claim to the review queue.")}</p>`}
    </div>`}function li({snapshot:e,file:t,review:i,payout:o,exportCSV:n}){let r=s("#documents"),l=s("#desk-tabs"),d=new URLSearchParams(location.search),c=Number(d.get("case")),h=Number.isInteger(c)&&c>0&&c<=O.length?c-1:0,z=0,w=!1,f=0,x=new Map,y=new Map,T=new Set,L=null;function H(){x.clear(),y.clear(),T.clear(),L=null,z=h=f=0,w=!1}function P(m,u=!1){s("#desk-feedback").classList.toggle("desk-alert",u),u?s("#desk-feedback").setAttribute("role","alert"):s("#desk-feedback").setAttribute("role","status"),s("#desk-feedback").textContent=m,u&&s("#desk-feedback").scrollIntoView({block:"nearest"})}function B(m="#desk-heading"){let u=s(m);if(!u||u.disabled)return;u.focus({preventScroll:!0});let j=u.closest(".draft-line,.pair-preview,.copy-proof")||u;j.scrollIntoView({block:j.clientHeight>innerHeight-32?"start":"nearest"})}let E=(m,u)=>G(m,u,u.paper).active?u.paper:x.get(u)||Ve(m,u),me=m=>y.get(m.payout)||be(m);function F(m){let u=m.payout,j=me(m),C=y.has(u),$=st(m),S=T.has(u)&&!!$,I=S?$:be(m,C),_=ei(m,j);return{..._,training:C,canSwap:!!$,swapped:S,original:le(m,I),pending:!!_.suggested&&L?.statement===m&&L.lines===j}}function D(m){let{book:u,statements:j,locked:C}=e(),$=j[z-1];if($||(z=f=0),l.innerHTML=ai(!!z),z){let S=F($);S.check.issues.length||(w=!1),r.innerHTML=Jt(j,$,S,w,f)}else r.innerHTML=si(u,h,O.map(S=>E(u,S)));C&&r.querySelectorAll("[data-write]").forEach(S=>S.disabled=!0),m&&B(m)}function Se(m){L=null,r.hidden=l.hidden=!m,P(""),m?D():(r.replaceChildren(),l.replaceChildren())}function He(m,u){L=null,h=m,z=0,P(""),D(u)}function bt(m,u){L=null,z=m,f=0,w=!1,P(""),D(u)}function ki(m){x.delete(O[h]),D("#desk-heading"),P(m)}function vt(m,u,j=!1){let{book:C}=e(),$=O[h],S=E(C,$),I={...S,[m]:u};x.set($,I);let _=G(C,$,I),Ze=j&&(_.differences.find(Mi=>J.indexOf(Mi)>J.indexOf(m))||_.differences[0]);j?Ze?D("#draft-"+Ze):(D(),B(s("#edited-fields")?"#edited-fields":s("#draft-complete")?"#draft-complete":"#desk-heading")):D("#draft-"+m),P(ni(m,S[m],u,_.differences,Ze)+(_.duplicate?" \xB7 "+q.duplicate+" "+b(_.duplicate.id):_.conflict?" \xB7 "+q.model:""))}function $i(m){let u=e().statements[z-1],j=Yt(u,me(u),m);y.set(u.payout,j);let C=le(u,j),$=C.issues,S=$.find(_=>_.id>m)||$[0],I=w?$:C.rows;f=S?Math.floor(I.indexOf(S)/ge):0,D(S?`[data-repair="${S.id}"]`:"#pair-status"),P($.length?a("Zost\xE1va opravi\u0165","Remaining discrepancies")+" \xB7 "+$.length:a("Polo\u017Eky aj s\xFA\u010Dty k\xF3pie s\xFAhlasia.","Copy entries and totals agree."))}function xt(m,u,j){n(u,j);let C=a("CSV pripraven\xE9","CSV ready"),$="montio-"+u+".csv";m.title=a("Stiahnu\u0165 znova","Download again")+" \xB7 "+$,m.innerHTML=g("check",16)+C,P(C+" \xB7 "+$)}function Be(){L=null,D("#review-pair"),P(a("N\xE1h\u013Ead je zatvoren\xFD. K\xF3pia ostala bez zmeny.","Preview closed. The copy is unchanged."))}function zi(m,u){let j=m.payout,C=u==="restore-copy",$=u==="practice-swap"||u==="retry-exercise"&&T.has(j);if(L=null,C)y.delete(j),T.delete(j);else{let S=$?st(m):be(m,!0);if(!S)return;y.set(j,S),$?T.add(j):T.delete(j)}w=!1,f=0,D(C?"#practice":"#proof-title"),P(C?a("P\xF4vodn\xE1 k\xF3pia je obnoven\xE1.","Original copy restored."):a("Cvi\u010Dn\xE1 k\xF3pia. Po\u010Det nezh\xF4d \xB7 ","Training copy. Exceptions \xB7 ")+F(m).check.issues.length)}function ji(m,u){let{statements:j,locked:C}=e(),$=j[z-1];if($){if(u.turn)f+=+u.turn,D("#desk-heading"),P(a("Strana","Page")+" "+(f+1));else if(u.repair&&!L&&!C)$i(+u.repair);else if(m.id==="comparison-csv")xt(m,R(z)+"-comparison",Qt($,me($)));else if(m.id==="print-comparison")window.print();else if(["practice","practice-swap","restore-copy","retry-exercise"].includes(m.id))zi($,m.id);else if(m.id==="review-pair"&&!C&&F($).suggested)L={statement:$,lines:me($)},D("#proposal-title"),P(a("N\xE1vrh e\u0161te nie je potvrden\xFD. Skontrolujte oba riadky.","Preview only. Check both lines before confirming."));else if(m.id==="cancel-pair")Be();else if(m.id==="apply-pair"&&!C){let S=F($);if(!S.pending)return Be();y.set($.payout,S.suggested.next),L=null,w=!1,f=0,D("#pair-status"),P(a("Cvi\u010Dn\xE1 k\xF3pia je opraven\xE1. Nezhody \xB7 0. Denn\xEDk ostal bez zmeny.","Training copy repaired. Exceptions \xB7 0. The journal is unchanged."))}}}r.addEventListener("keydown",m=>{m.key==="Escape"&&L&&!m.target.matches("select")&&(m.preventDefault(),Be())});function Si(m,u){let{book:j,log:C,locked:$}=e(),S=O[h];if(u.docket)He(+u.docket,m.closest(".receipt-list")===null?"#source-name":`.receipt-list [data-docket="${u.docket}"]`);else if(u.fix)B("#draft-"+u.fix);else if(u.copy&&J.includes(u.copy))vt(u.copy,S.paper[u.copy],!0);else if(m.id==="restart-draft")x.delete(S),D("#restart-draft"),P(a("Prepis je obnoven\xFD.","Draft reset."));else if(m.id==="trace-csv")xt(m,S.ref+"-matches",Wt(j,S));else if(!$&&u.review){let I=G(j,S,S.paper).active;I?.status==="waiting"&&i(u.review,[I.id])}else if(!$&&m.id==="handoff")o(Oe(j).map(I=>I.id));else if(!$&&m.id==="file-paper")try{let I=Gt(C,S,E(j,S));s("#filing-body").innerHTML=oi(S),t(I)}catch(I){P(q[I.message]||q.fallback,!0)}}return l.addEventListener("click",m=>{let u=m.target.closest("button")?.dataset.mode;if(!u)return;let j=`[data-mode="${u}"]`;u==="cases"?He(h,j):bt(z||e().statements.length,j)}),r.addEventListener("click",m=>{let u=m.target.closest("button");!u||u.disabled||(z?ji(u,u.dataset):Si(u,u.dataset))}),r.addEventListener("change",m=>{let{id:u,dataset:j,value:C,checked:$}=m.target;u==="desk-select"&&He(+C,"#desk-select"),u==="pair-select"&&bt(+C,"#pair-select"),u==="problems"&&(w=$,f=0,D("#problems")),J.includes(j.field)&&vt(j.field,j.field==="kind"?C:+C)}),{enter:Se,reset:H,focus:B,notify:P,afterDecision:ki,printable(){let m=e().statements[z-1];return!r.hidden&&m?_t(m,F(m)):""},selectBatch(m){L=null,z=m,w=!1,f=0},reload(){y.clear(),T.clear(),L=null,f=0;let{book:m}=e();for(let u of x.keys())G(m,u,u.paper).active&&x.delete(u)}}}function lt(e){let t=window.frameElement;if(t){let r=function(){let h=t.getBoundingClientRect().top+t.clientTop,z=n?.offsetTop||0,w=n?.height||o.innerHeight,f=Math.max(0,z-h),x=Math.max(0,h+window.innerHeight-z-w),y=window.innerHeight-f-x;return y<100?!1:(e.style.top=f+"px",e.style.bottom=x+"px",e.style.maxHeight=Math.floor(y-24)+"px",e.style.setProperty("--item-height",Math.floor(y*.36)+"px"),y>=Math.min(440,w*.75))};var i=r;let o=window.parent,n=o.visualViewport,l=new AbortController,d={passive:!0,signal:l.signal};for(let h of[window,o,n])h?.addEventListener("resize",r,d),h?.addEventListener("scroll",r,d);e.addEventListener("close",()=>l.abort(),{once:!0}),window.addEventListener("pagehide",h=>{h.persisted||l.abort()},d);let c=document.activeElement;!r()&&c instanceof HTMLButtonElement&&(c.scrollIntoView({block:"center",behavior:"instant"}),r())}e.showModal(),e.scrollTop=0,e.querySelector("h2").focus({preventScroll:!0})}var mi=s("#app");mi.innerHTML=At();var Z=Ct(aa),pe=8,ui=s("#rows"),ae=e=>({role:e,page:0,query:"",filter:"all",activity:"all",sort:"id",order:-1,focused:0,selected:new Set}),di=new URLSearchParams(location.search).get("view"),p=ae(di==="documents"?di:"partner"),Q=[],N,ke,je,fi,W,U,Y,dt=0,Ee=!0,we=!1,ce=null,ee=li({snapshot:()=>({book:N,statements:je,log:Z.value.log,locked:ie()}),file:e=>Ie("#filing",{operation:e}),review:yi,payout(e){Q=[],p=ae("cash"),p.selected=new Set(e),V(e[0]),s("#queue-heading").focus()},exportCSV:ze});function ut(){N=K(Z.value.log),{journal:ke,statements:je,values:fi}=X(N)}function ie(){return Z.value.stale||Z.value.invalid}function ct(e){return q[e.message]||q.fallback}function aa(){$e();let e=document.querySelector("dialog[open] .error");e&&(e.textContent=q.stale),ne()}function $e(){let{stale:e,invalid:t,volatile:i}=Z.value;s("#warning").hidden=!(e||t||i),s("#warning p").textContent=e?q.stale:t?q.invalid:i?q.volatile:"",s("#refresh").hidden=!e,s("#refresh-draft").hidden=!e,s("#reset").disabled=s("#yes").disabled=!!e,s("#confirm").disabled=s("#confirm-file").disabled=!!ie(),ie()&&(s("#claim [type=submit]").disabled=!0),s("#new").disabled=!!ie();for(let o of re("[data-create]"))o.disabled=!!ie();if(ie())for(let o of re("[data-action], [data-write]"))o.disabled=!0}async function ne(){let e=++dt,t=s("#sync"),i=Ee&&navigator.onLine,o=s("#network");if(o.textContent=i?"Online":"Offline",o.disabled=!navigator.onLine,o.dataset.online=String(i),o.setAttribute("aria-label",navigator.onLine?Ee?a("Online \xB7 Simulova\u0165 odpojenie","Online \xB7 Simulate offline mode"):a("Offline \xB7 Obnovi\u0165 spojenie","Offline \xB7 Reconnect"):a("Offline \xB7 Prehliada\u010D je bez pripojenia","Offline \xB7 Your browser has no connection")),s("#retry").hidden=!0,t.dataset.state="local",ie()){t.textContent=a("Overenie je pozastaven\xE9.","Verification paused.");return}if(!i){t.textContent=a("Pracujete lok\xE1lne. Po pripojen\xED sa priebeh over\xED.","Working locally. Reconnect to check the journal.");return}t.textContent=a("Overujem denn\xEDk\u2026","Checking journal\u2026");try{let n=await Tt(Z.value.log,AbortSignal.timeout(6e3));if(dt!==e)return;t.dataset.state="ok",t.textContent=a("Server overil denn\xEDk","Journal verified by server")+" \xB7 "+a("udalosti","events")+" "+n}catch(n){if(dt!==e)return;t.dataset.state="error",t.textContent=n.message==="mismatch"||n.message==="rejected"?a("Server nepotvrdil tento priebeh. Skontrolujte denn\xEDk.","The server could not confirm these records. Check the journal."):a("Miestna uk\xE1\u017Eka. Overenie je nedostupn\xE9.","Local demo. Verification unavailable."),s("#retry").hidden=!1}}var pt=e=>String(e).normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g,""),pi=e=>[b(e.id),"MX-"+e.serial,M[e.model].name,k[e.kind],k[e.status]],ve=e=>e.number||e.id,oa=()=>p.role==="audit"?ke:N.claims,gi=()=>p.role==="audit"?'[data-event="'+p.focused+'"]':'[data-see="'+p.focused+'"]',hi=()=>N.claims.filter(e=>p.selected.has(e.id));function na(){let e=pt(p.query);return oa().filter(t=>{if(p.role==="audit"){if(p.activity!=="all"&&t.action!==p.activity)return!1;let o=[b(t.number),k[t.action],t.payout?R(t.payout):"",...t.ids.flatMap(n=>pi(N.claims[n-1]))];return!e||o.some(n=>pt(n).includes(e))}let i=p.role==="cash"?"approved":p.role==="review"?"waiting":p.filter;return i!=="all"&&t.status!==i?!1:!e||pi(t).some(o=>pt(o).includes(e))}).sort((t,i)=>p.order*((p.sort==="amount"?t.amount-i.amount:0)||ve(t)-ve(i)))}function ci(e,t=!1){p.focused=e;for(let i of re("[data-row]")){let o=+i.dataset.row===e;i.classList.toggle("current",o),i.querySelector("button").setAttribute("aria-current",String(o))}bi(),t&&gt()}function bi(){let e=s("#detail");if(Y=null,!p.focused){e.innerHTML=Et(p.role,p.query||p.filter!=="all"||p.activity!=="all");return}let t=p.role==="audit"?ke[p.focused-1]:null;if(t?.payout)Y=je[t.payout-1],e.innerHTML=It(Y);else{let i=N.claims[(t?.ids[0]||p.focused)-1];e.innerHTML=Nt(N,ke,i,p.role,t)}Q.length&&(s("#return").innerHTML=g("back")+a("Sp\xE4\u0165 na predo\u0161l\xFD v\xFDber","Back to previous selection")),$e()}function ft(){let e=["review","cash"].includes(p.role),t=hi();if(s("#bulk").hidden=!e||!(U.length||t.length),!e){s("#bulk").replaceChildren();return}let i=0;for(let n of re(".pick input[value]"))n.checked=p.selected.has(+n.value),n.checked&&i++;let o=s("#select-page");o&&(o.checked=i===W.length,o.indeterminate=!!i&&i<W.length),s("#bulk").innerHTML=Ot(t,p.role,i),$e()}function Ne(e){s("#feedback").textContent=e}function V(e=0){Ne("");let{role:t,query:i,filter:o,activity:n}=p;document.title="Montio \xB7 "+Ge[t],s("h1").textContent=Ge[t];for(let f of re("[data-role]"))f.setAttribute("aria-pressed",String(f.dataset.role===t));s("#new").hidden=t!=="partner",s("#go-paid").hidden=t!=="cash";let r=t==="documents";if(s("#workspace").hidden=s(".metrics").hidden=r,s("#guide-button").hidden=!r,ee.enter(r),r){Y=null,$e();return}if(s(".metrics").innerHTML=Lt(N,fi,t==="partner"?o:null),s("#filter").hidden=t!=="partner",s("#activity").hidden=t!=="audit",s("#filter").value=o,s("#activity").value=n,s("#query").value!==i&&(s("#query").value=i),s("#query").placeholder=t==="audit"?a("Doklad, udalos\u0165, k\xF3d","Reference, event or ID"):a("K\xF3d, model, \u017Eiados\u0165","Device, model or ID"),s("#query").setAttribute("aria-label",s("#query").placeholder),s("#queue-heading").textContent={partner:a("Zoznam \u017Eiadost\xED","Claims"),review:a("Na pos\xFAdenie","Awaiting review"),cash:a("Schv\xE1len\xE9 \u017Eiadosti","Approved claims"),audit:a("Zmeny zostatku","Balance activity")}[t],U=na(),e){let f=U.findIndex(x=>ve(x)===e);f>=0&&(p.page=Math.floor(f/pe),p.focused=e)}p.page=Math.min(p.page,Math.max(0,Math.ceil(U.length/pe)-1)),W=U.slice(p.page*pe,(p.page+1)*pe),W.some(f=>ve(f)===p.focused)||(p.focused=W.length?ve(W[0]):0);let l=!!i||o!=="all"||n!=="all",d=`<div class="empty">
    <p>${l?a("\u017Diaden z\xE1znam nevyhovuje filtru.","No records match these filters."):a("\u017Diadne \u010Fal\u0161ie polo\u017Eky na spracovanie.","No more items to process.")}</p>
    <button id="empty-action">${l?a("Zru\u0161i\u0165 filtre","Clear filters"):t==="cash"?a("Otvori\u0165 kontrolu","Go to review"):a("Otvori\u0165 \u017Eiadosti","Go to claims")}</button>
  </div>`;ui.innerHTML=W.length?t==="audit"?Vt(W,p):Rt(W,p):d,s("#export").disabled=!U.length,s("#export").setAttribute("aria-label",t==="audit"?a("CSV \xB7 vybran\xE9 udalosti","CSV \xB7 matching events"):a("CSV \xB7 \u017Eiadosti pod\u013Ea filtra","CSV \xB7 matching claims"));let c=U.length,h=p.page*pe,z=c?h+1+"\u2013"+(h+W.length)+" / "+c:"0";s("#matches").textContent=z+(t!=="audit"&&c?" \xB7 "+a("Spolu","Total")+" "+v(U.reduce((f,x)=>f+x.amount,0)):""),s("#pages").hidden=c<=pe,s("#previous").disabled=p.page===0,s("#next").disabled=h+pe>=c;let w=t==="audit"&&n==="pay"&&U.length;s("#breakdown").hidden=!w,s("#breakdown").innerHTML=w?Bt(jt(U.map(f=>je[f.payout-1]))):"",ft(),bi(),$e()}function gt(){s("#detail-heading").focus({preventScroll:!0}),matchMedia("(max-width: 860px)").matches?s("#detail").scrollIntoView({block:"start"}):s("#detail-heading").scrollIntoView({block:"nearest"})}function vi(){if(Q.length&&(p=Q.pop(),V()),p.role==="documents")return ee.focus();let e=s(gi())||s("#queue-heading");e.focus(),e.scrollIntoView({block:"nearest"})}function mt(e,t,i=!1){Q.push({...p,selected:new Set(p.selected)}),p=ae(e),i&&(p.activity="pay"),V(t),t?gt():s("#queue-heading").focus()}function ra(){p.query="",p.activity=p.filter="all",p.page=0,V(),s("#query").focus()}function Ie(e,t){let i=s(e);i.querySelector(".error").textContent="",ce={panel:i,log:Z.value.log,...t},lt(i)}async function qe(e,t){if(!ce||we)return;let{panel:i,log:o}=ce;we=!0,i.setAttribute("aria-busy","true");try{await Z.commit(o,e)}catch(n){i.querySelector(".error").textContent=ct(n);return}finally{we=!1,i.removeAttribute("aria-busy")}i.close(),ce=null,Q=[],ut(),t(),ne()}function ht(){let e=ue(N,+s("#serial").value),t=e.model!==void 0;s("#model").disabled=t,t&&(s("#model").value=String(e.model));let i=+s("#model").value,o=s("#kind").value,n=e[o],r=n&&n.status!=="rejected";s("#sample-art").innerHTML=fe(i),s("#rate").textContent=v(M[i][o]),s("#linked").textContent=r?q.duplicate+" "+b(n.id)+" \xB7 "+k[n.status]:n?a("Predo\u0161l\xE9 zamietnutie zostane v denn\xEDku. Vznikne nov\xE1 \u017Eiados\u0165.","The rejected record stays in the journal. This creates a new claim."):t?a("Model je viazan\xFD na zvolen\xFD k\xF3d.","The model is linked to this device ID."):a("Nov\xE9 uk\xE1\u017Ekov\xE9 zariadenie.","New sample device."),s("#linked").classList.toggle("attention",!!r),s("#claim [type=submit]").disabled=!!r||!!ie(),s("#error").textContent=Z.value.stale?q.stale:""}function xi(e=0,t="start"){if(ie())return;let i=Array.from({length:Te+6},(n,r)=>1001+r);for(let n of N.claims)i.includes(n.serial)||i.push(n.serial);let o=new Set(N.claims.map(n=>n.serial));s("#serial").replaceChildren(...i.map(n=>new Option("MX-"+n,String(n)))),s("#serial").value=String(e||i.find(n=>!o.has(n))),s("#model").value="0",s("#kind").value=t,ht(),Ie("#entry",{})}function yi(e,t=hi().map(i=>i.id)){if(!ie())try{let i=$t(Z.value.log,e,t),o=Ht(i);s("#decision-title").textContent=o.title,s("#decision-summary").textContent=o.summary,s("#decision-lines").innerHTML=o.rows,s("#balances").innerHTML=o.totals,s("#confirm").textContent=qt[e],s("#confirm").classList.toggle("danger",e==="reject"),Ie("#decision",{view:i}),s("#decision-lines").scrollTop=0}catch(i){p.role==="documents"?ee.notify(ct(i),!0):Ne(ct(i))}}function sa(){let{action:e,operations:t,claims:i}=ce.view;qe(t,()=>{p.selected.clear(),p.query="",p.page=0,p.role==="documents"?ee.afterDecision(k[e]+" \xB7 "+b(i[0].id)):e==="pay"?(p=ae("audit"),V(ke.at(-1).number),gt()):(V(),s("#queue-heading").focus(),Ne(k[e]+" \xB7 "+i.length))})}function ze(e,t){yt("montio-"+e+".csv","\uFEFF"+t,"text/csv;charset=utf-8")}s("#new").onclick=()=>xi();s("#guide-button").onclick=()=>lt(s("#guide"));s("#claim").onchange=ht;s("#claim").onsubmit=e=>{e.preventDefault();let t={type:"file",serial:+s("#serial").value,model:+s("#model").value,kind:s("#kind").value};qe([t],()=>{p=ae("partner");let i=N.claims.at(-1).id;V(i),s(gi()).focus(),Ne(a("\u017Diados\u0165 bola pridan\xE1","Claim filed")+" \xB7 "+b(i))})};s("#confirm-file").onclick=()=>{qe([ce.operation],()=>{ee.afterDecision(a("\u017Diados\u0165 bola pridan\xE1","Claim filed")+" \xB7 "+b(N.claims.at(-1).id))})};s("#confirm").onclick=sa;s("#filter").onchange=e=>{p.filter=e.target.value,p.page=0,V()};s("#activity").onchange=e=>{p.activity=e.target.value,p.page=0,V()};s("#query").oninput=e=>{p.query=e.target.value,p.page=0,V()};s("#network").onclick=()=>{Ee=!Ee,ne()};s("#retry").onclick=ne;s("#go-paid").onclick=()=>mt("audit",0,!0);s("#reset").onclick=()=>Ie("#restart",{});s("#yes").onclick=()=>qe(null,()=>{ee.reset(),p=ae("partner"),V(),s("h1").focus()});function wi(){Z.reload(),ut(),ee.reload(),p.selected.clear(),Q=[],V(),ne()}s("#refresh").onclick=()=>{wi(),p.role==="documents"?ee.focus():s("#queue-heading").focus()};s("#refresh-draft").onclick=()=>{wi(),ce.log=Z.value.log,ht(),Z.value.invalid&&(s("#error").textContent=q.invalid),s("#serial").focus()};s("#backup").onclick=s("#all-csv").onclick=()=>ze("demo",kt(N));s("#export").onclick=()=>p.role==="audit"?ze("journal",Mt(U)):ze("claims",zt(N,U.map(e=>e.id)));for(let e of["previous","next"])s("#"+e).onclick=()=>{p.page+=e==="previous"?-1:1,V(),s("#queue-heading").focus()};ui.onchange=e=>{let t=e.target,i=t.id==="select-page"?W.map(ve):[+t.value];for(let o of i)t.checked?p.selected.add(o):p.selected.delete(o);ft()};mi.addEventListener("click",e=>{let t=e.target.closest("button");if(!t){let o=e.target.closest("tr[data-row]");o&&!e.target.closest(".pick")&&ci(+o.dataset.row,matchMedia("(max-width:860px)").matches);return}if(t.classList.contains("dismiss")){we||t.closest("dialog").close();return}let i=t.dataset;if(i.role)p=ae(i.role),Q=[],V();else if(i.balance)p=ae("documents"),Q=[],ee.selectBatch(+i.balance),V(),ee.focus();else if(i.filter){let o=p.role==="partner"&&p.filter===i.filter;p=ae("partner"),o||(p.filter=i.filter),Q=[],V(),s('[data-filter="'+i.filter+'"]').focus({preventScroll:!0})}else if(i.see||i.event){let o=e.detail===0||matchMedia("(max-width:860px)").matches;ci(+(i.see||i.event),o)}else i.action?yi(i.action):i.create?xi(+i.device,i.create):i.jump?mt("partner",+i.jump):i.statement?mt("audit",je[+i.statement-1].event,!0):i.sort?(p.order=p.sort===i.sort?-p.order:-1,p.sort=i.sort,p.page=0,V(),s('[data-sort="'+i.sort+'"]').focus({preventScroll:!0})):t.id==="return"?vi():t.id==="clear"?(p.selected.clear(),ft(),(s("#select-page")||s("#queue-heading")).focus()):t.id==="empty-action"?p.query||p.filter!=="all"||p.activity!=="all"?ra():(p=ae(p.role==="cash"?"review":"partner"),Q=[],V(),s("h1").focus()):t.id==="batch-csv"&&Y?ze(R(Y.payout),St(Y)):t.id==="print"&&Y&&(s("#paper").innerHTML=Qe(Y),window.print())});s("#detail").onkeydown=e=>{e.key==="Escape"&&(e.preventDefault(),vi())};for(let e of re("dialog"))e.addEventListener("cancel",t=>{we&&t.preventDefault()});window.addEventListener("beforeprint",()=>{let e=ee.printable();e?s("#paper").innerHTML=e:Y?s("#paper").innerHTML=Qe(Y):s("#paper").replaceChildren()});window.addEventListener("online",ne);window.addEventListener("offline",ne);ut();V();wt();ne();
