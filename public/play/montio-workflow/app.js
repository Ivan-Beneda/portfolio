var ft=new URLSearchParams(location.search),Y=ft.get("lang")==="sk";document.documentElement.lang=Y?"sk":"en";var i=(e,t)=>Y?e:t,n=e=>document.querySelector(e),N=e=>Array.from(document.querySelectorAll(e));function Ve(e,t,a="application/octet-stream"){let o=URL.createObjectURL(t instanceof Blob?t:new Blob([t],{type:a})),r=document.createElement("a");r.href=o,r.download=e,document.body.append(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(o),2e3)}function Le(){if(document.body.dataset.ready="true",window.parent===window)return;let e=0,t=()=>{let a=Math.ceil(n("#app").getBoundingClientRect().height);a!==e&&a>0&&(e=a,parent.postMessage({kind:"lab-height",value:a},location.origin))};new ResizeObserver(t).observe(n("#app")),t()}var g=[{name:"Aqua 8",sale:12e3,start:9500},{name:"Condens 24",sale:3500,start:5500},{name:"Aqua 12",sale:14500,start:11e3},{name:"Terra 16",sale:18e3,start:15e3}],H=5e3,ee=160;function h(e,t){if(!e)throw new Error(t)}function de(e,...t){return Object.keys(e).length===t.length&&t.every(a=>Object.hasOwn(e,a))}function Q(e,t,a){return Number.isSafeInteger(e)&&e>=t&&e<=a}var bt=[{type:"file",serial:1001,kind:"start",model:1},{type:"approve",id:1},{type:"pay",ids:[1]},{type:"file",serial:1002,kind:"sale",model:0},{type:"approve",id:2},{type:"file",serial:1003,kind:"sale",model:1},{type:"file",serial:1004,kind:"start",model:0}];function pe(e){let t={waiting:0,approved:0,rejected:0,paid:0};for(let a of e.claims)t[a.status]+=a.amount;return t}function V(e){h(Array.isArray(e)&&e.length<=ee,"limit");let t={claims:[],payments:[],events:[]};for(let a of[...bt,...e])if(h(a&&typeof a=="object"&&!Array.isArray(a),"op"),a.type==="file"){h(de(a,"type","serial","model","kind")&&Q(a.serial,1e3,9999)&&Q(a.model,0,g.length-1)&&(a.kind==="sale"||a.kind==="start"),"fields"),h(!t.claims.some(r=>r.serial===a.serial&&r.model!==a.model),"model"),h(!t.claims.some(r=>r.serial===a.serial&&r.kind===a.kind&&r.status!=="rejected"),"duplicate");let o={id:t.claims.length+1,serial:a.serial,model:a.model,kind:a.kind,amount:g[a.model][a.kind],status:"waiting"};t.claims.push(o),t.events.push("file "+o.id)}else if(a.type==="approve"||a.type==="reject"){h(de(a,"type","id")&&Q(a.id,1,t.claims.length),"fields");let o=t.claims[a.id-1];h(o.status==="waiting","review"),o.status=a.type==="approve"?"approved":"rejected",t.events.push(a.type+" "+o.id)}else if(a.type==="pay"){h(de(a,"type","ids")&&Array.isArray(a.ids)&&a.ids.length>0&&a.ids.length<=ee&&new Set(a.ids).size===a.ids.length,"batch");let o=a.ids.map(s=>(h(Q(s,1,t.claims.length),"batch"),t.claims[s-1]));h(o.every(s=>s.status==="approved"),"batch");let r=o.reduce((s,p)=>s+p.amount,0);h(r>=H,"minimum");for(let s of o)s.status="paid";t.payments.push({ids:[...a.ids],total:r}),t.events.push("pay "+a.ids.join(","))}else throw Error("op");return t}function E(e){let t=new Map,a=new Map,o=[],r=0,s=0,p=e.events.map((d,v)=>{let[U,w]=d.split(" "),k=U,A=w.split(",").map(Number),W=v+1,G=r;h(A.length&&new Set(A).size===A.length,"reconcile");let Ae=A.map(q=>{let $=e.claims[q-1];return h($?.id===q&&$.amount===g[$.model]?.[$.kind],"reconcile"),$}),T=Ae.reduce((q,$)=>q+$.amount,0);if(k==="pay"){let q=o.length+1,$=e.payments[q-1];h($&&T>=H&&T===$.total&&A.length===$.ids.length,"reconcile");let ut=Ae.map((X,mt)=>{let Te=a.get(X.id);return h($.ids[mt]===X.id&&Te&&t.get(X.id)==="approved","reconcile"),t.set(X.id,"paid"),{claim:X,approvedAt:Te}});return r-=T,s+=T,o.push({payout:q,event:W,before:G,after:r,total:T,items:ut}),{number:W,action:k,ids:A,amount:T,before:G,delta:-T,after:r,payout:q}}let J=A[0];return h(A.length===1,"reconcile"),k==="file"?(h(!t.has(J),"reconcile"),t.set(J,"waiting")):(h((k==="approve"||k==="reject")&&t.get(J)==="waiting","reconcile"),t.set(J,k==="approve"?"approved":"rejected"),k==="approve"&&(r+=T,a.set(J,W))),{number:W,action:k,ids:A,amount:T,before:G,delta:r-G,after:r}}),c=pe(e);return h(e.claims.every(d=>t.get(d.id)===d.status),"reconcile"),h(o.length===e.payments.length&&s===c.paid&&r===c.approved,"reconcile"),{journal:p,statements:o,values:c}}function Oe(e){return["id;serial;product;action;status;euro_cents",...e.claims.map(t=>[t.id,"MX-"+t.serial,g[t.model].name,t.kind,t.status,t.amount].join(";"))].join(`\r
`)+`\r
`}function qe(e,t,a){if(!a.length||new Set(a).size!==a.length)throw Error("batch");let o=V(e),r=t==="pay"?[{type:t,ids:[...a]}]:a.map(c=>({type:t,id:c})),s=V([...e,...r]),p=a.map(c=>o.claims[c-1]);return{action:t,operations:r,claims:p,total:p.reduce((c,d)=>c+d.amount,0),before:pe(o).approved,after:E(s).values.approved}}function te(e,t){let a=e.claims.filter(r=>r.serial===t),o=r=>a.findLast(s=>s.kind===r);return{cases:a,model:a[0]?.model,sale:o("sale"),start:o("start")}}function Ee(e,t){return["id;serial;product;action;status;euro_cents",...[...new Set(t)].map(o=>e.claims[o-1]).map(o=>[o.id,"MX-"+o.serial,g[o.model].name,o.kind,o.status,o.amount].join(";")),""].join(`\r
`)}function Pe(e){let t={count:e.length,total:0,sale:{count:0,total:0},start:{count:0,total:0}};for(let a of e)for(let{claim:o}of a.items)t[o.kind].count++,t[o.kind].total+=o.amount,t.total+=o.amount;return t}function Re(e){return["payout;settled_event;claim;approved_event;device;model;activity;euro_cents",...e.items.map(({claim:t,approvedAt:a})=>[e.payout,e.event,t.id,a,"MX-"+t.serial,g[t.model].name,t.kind,t.amount].join(";")),""].join(`\r
`)}function De(e){return["event;activity;claims;payout;before_cents;change_cents;after_cents",...e.map(t=>[t.number,t.action,t.ids.join("|"),t.payout||"",t.before,t.delta,t.after].join(";")),""].join(`\r
`)}var ae="ib.montio.demo.v1";function ce(){let e;try{e=localStorage.getItem(ae)}catch{return{volatile:!0,log:[]}}try{let t=e===null?[]:JSON.parse(e);return E(V(t)),{raw:e,log:t}}catch{return{raw:e,invalid:!0,log:[]}}}function Ne(e){let t=ce(),a=()=>{if(t.volatile||t.stale)return;let r=ce();(r.volatile||r.raw!==t.raw)&&(t={...t,stale:!0},e())};window.addEventListener("storage",r=>{(r.key===ae||r.key===null)&&a()}),window.addEventListener("pageshow",a);function o(r,s){if(a(),t.stale||r!==t.log)throw Error("stale");if(t.invalid&&s!==null)throw Error("invalid");let p=s===null?[]:[...t.log,...s];E(V(p));let c=JSON.stringify(p);if(!t.volatile)try{localStorage.setItem(ae,c)}catch{throw Error("storage")}t={raw:c,log:p,volatile:t.volatile}}return{get value(){return t},reload(){t=ce()},async commit(r,s){return navigator.locks?.request?navigator.locks.request(ae,()=>o(r,s)):o(r,s)}}}async function He(e,t){let a=location.pathname.startsWith("/play/")?"/api/montio":"/api/lab",o=await fetch(a,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ops:e}),signal:t});if(!o.ok)throw o.status===400||o.status===413?Error("rejected"):Error("unavailable");let r=await o.json(),s=V(e),{values:p,journal:c}=E(s);if(r?.count!==s.claims.length||r.events!==c.length||Object.keys(p).some(d=>p[d]!==r.totals?.[d]))throw Error("mismatch");return r.events}var ht={add:"M12 4v16 M4 12h16",check:"M4 13l5 5L20 6",dismiss:"M5 5l14 14M19 5L5 19",back:"M20 12H4 M11 5l-7 7 7 7",next:"M4 12h16 M13 5l7 7-7 7",view:"M7 17L18 6 M7 6h11v11",sort:"M6 9l6-6 6 6M6 15l6 6 6-6",up:"M6 11l6-6 6 6M12 5v15",down:"M6 13l6 6 6-6M12 19V4",print:"M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6z M16 11h2",download:"M12 2v13M6 9l6 6 6-6M4 15v5h16v-5",search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM15 15l6 6",review:"M5 4h14v17H5z M9 2h6v4H9z M8 13l3 3 5-6",file:"M5 3h10l4 4v14H5z M14 3v5h5 M9 13h6M9 17h4",batch:"M3 7l9-4 9 4-9 4z M3 12l9 4 9-4 M3 17l9 4 9-4",log:"M4 6h1 M9 6h11 M4 12h1 M9 12h11 M4 18h1 M9 18h11",refresh:"M4 10a8 8 0 1 1 1 7 M4 4v6h6",time:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2"};function u(e,t=17){return`<svg width="${t}" height="${t}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ht[e]}"/></svg>`}var B=(e,t)=>Array.from({length:e},(a,o)=>t(o)).join("");function ue(e,t,a=1){return`<g transform="translate(${e} ${t}) scale(${a})">
    <circle r="37" fill="#f3f8f2"/>
    ${B(7,o=>'<path transform="rotate('+o*360/7+')" d="M0 -3C-4 -9-10 -25 4 -33L17 -26Q9 -22 5 0Z" fill="#a6c3b4" stroke-width=".7"/>')}
    ${B(7,o=>'<circle r="'+(10+o*4)+'" fill="none" stroke-width=".65"/>')}
    ${B(4,o=>'<path d="M-34 0H34" stroke-width=".9" transform="rotate('+o*45+')"/>')}
    <circle r="7" fill="#e2ece4"/><circle r="2" fill="currentColor"/>
  </g>`}function gt(e){let t=e?26:55,a=e?194:136;return`<g transform="translate(${t} 34)">
    <path d="M9 89V99H32V89M${a-32} 89V99H${a-9}V89" fill="#9bb9a8"/>
    <path d="M0 0l24 -12h${a}l-24 12" fill="#eff6f0"/>
    <path d="M${a} 0l24-12v90l-24 12Z" fill="#c6dccf"/>
    <path d="M0 0h${a}v90H0Z" fill="#fffef9"/>
    <path d="M${a-35} 0v90" fill="none"/>
    <path d="M${a-29} 8h22v9h-22z" fill="#e1f3a5"/>
    <path d="M${a-27} 12h14" stroke-width="2"/>
    ${B(17,o=>'<path d="M'+(a+4)+" "+(4.5*o+2)+'l16-8" stroke-width=".8"/>')}
    ${B(10,o=>'<path d="M'+(a-27)+" "+(48+o*3)+'h19" stroke-width=".8"/>')}
    ${e?ue(41,45,.93)+ue(118,45,.93):ue(50,45,1.08)}
  </g>`}function vt(e){return`<g transform="translate(93 25)">
    <path d="M23 0v-12h22V0" fill="#d6e5d7"/>
    <path d="M0 0l17-8h67L67 0Z" fill="#eff6f0"/>
    <path d="M67 0l17-8v98l-17 8Z" fill="#bccfbe"/>
    <path d="M0 0h67v98H0z" fill="#fffef9"/>
    ${e?'<path d="M2 98v7h63v-7 M0 42h67" fill="#b5cabe"/>':B(5,t=>'<path d="M'+(10+t*11)+' 98v9h4v-9" fill="#9bb9a8"/>')}
    <path d="M7 8h19v6H7Z" fill="#e1f3a5"/>
    <g transform="translate(7 ${e?22:67})">
      <rect width="53" height="15" rx="1" fill="#c4d6c6"/>
      <circle cx="8" cy="7.5" r="4" fill="white"/>
      <path d="M18 4h17v7H18z" fill="#eff6f0"/>
      <circle cx="45" cy="7.5" r="4" fill="white"/>
    </g>
    ${B(5,t=>'<path d="M71 '+(t*4+10)+'l9-4" stroke-width=".8"/>')}
  </g>`}function ie(e){return`<svg viewBox="0 0 270 150" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" class="device-art" aria-hidden="true">
    <path d="M12 132.5H258 M12 137.5H148 M33 142.5H126" opacity=".3" stroke-width=".8"/>
    <path d="M15 25v-9h9 M246 16h9v9 M15 122v9h9 M246 131h9v-9" opacity=".5" stroke-width="1"/>
    ${e===0||e===2?gt(e===2):vt(e===3)}
  </svg>`}var xt=new Intl.NumberFormat(Y?"sk-SK":"en-IE",{style:"currency",currency:"EUR"}),b=e=>xt.format(e/100),m=e=>"#"+String(e).padStart(3,"0"),P=e=>"M-"+String(e).padStart(3,"0"),f={partner:i("\u017Diadosti","Claims"),review:i("Kontrola","Review"),cash:i("V\xFDplaty","Payouts"),audit:i("Denn\xEDk","Journal"),waiting:i("Na kontrolu","Pending"),paid:i("Vyplaten\xE9","Paid"),approved:i("Schv\xE1len\xE9","Approved"),rejected:i("Zamietnut\xE9","Rejected"),sale:i("Predaj","Sale"),start:i("Spustenie","Commissioning"),file:i("Podanie","Filed"),approve:i("Schv\xE1lenie","Approval"),reject:i("Zamietnutie","Rejection"),pay:i("V\xFDplata","Payout")},he={partner:i("Odmeny partnera","Partner rewards"),review:i("Kontrola \u017Eiadost\xED","Review claims"),cash:i("V\xFDplaty odmien","Payouts"),audit:i("Denn\xEDk odmien","Rewards journal")},M={duplicate:i("Na tento \xFAkon u\u017E existuje \u017Eiados\u0165.","This device already has a claim for that action."),model:i("K\xF3d patr\xED in\xE9mu modelu.","This ID belongs to another model."),limit:i("Denn\xEDk je pln\xFD. Ulo\u017Ete si CSV a za\u010Dnite nov\xFA uk\xE1\u017Eku.","Journal full. Save a CSV and start a new demo."),minimum:i("Minimum uk\xE1\u017Ekovej v\xFDplaty je 50 \u20AC.","The demo payout minimum is \u20AC50."),stale:i("In\xE1 karta zmenila \xFAdaje. Pred potvrden\xEDm na\u010D\xEDtajte zmeny.","Another tab changed these records. Load the changes before confirming."),invalid:i("Ulo\u017Een\xE9 \xFAdaje sa nedaj\xFA pre\u010D\xEDta\u0165. Vid\xEDte p\xF4vodn\xE9 vzorov\xE9 pr\xEDpady.","Saved records are unreadable. Showing the initial sample cases."),storage:i("\xDAlo\u017Eisko odmietlo z\xE1pis. \u017Diadne zmeny sa neulo\u017Eili.","Browser storage refused the write. No changes were saved."),volatile:i("\xDAlo\u017Eisko nie je dostupn\xE9. Zmeny vydr\u017Eia iba do obnovenia str\xE1nky.","Storage unavailable. Changes last only until the page reloads."),fallback:i("Oper\xE1ciu sa nepodarilo dokon\u010Di\u0165. Skontrolujte v\xFDber.","Could not complete the action. Check the selection.")},yt=[["partner","file"],["review","review"],["cash","batch"],["audit","log"]],Be=["waiting","approved","paid","rejected"],me=e=>e.map(t=>`<option value="${t}">${f[t]}</option>`).join(""),wt=()=>`<button type="button" class="dismiss" aria-label="${i("Zatvori\u0165","Close")}">${u("dismiss",20)}</button>`,kt=e=>`<span class="state ${e}">${f[e]}</span>`,fe=(e,t)=>`<div class="dialog-top"><h2 id="${e}" tabindex="-1">${t}</h2>${wt()}</div>`;function Ie(){return`
<header>
  <div class="brand">
    <svg viewBox="0 0 42 38" width="32" aria-hidden="true"><path fill="#c6ef80" d="M1 37V14L12 1l9 10 9-10 11 13v23H31V17L21 29 11 17v20Z"/></svg>
    Montio
  </div>
  <span class="flag">DEMO</span>
  <nav aria-label="${i("\u010Casti programu","Workspace")}">
    ${yt.map(([e,t])=>`<button data-role="${e}">${u(t)}${f[e]}</button>`).join("")}
  </nav>
  <button class="network" id="network"></button>
</header>
<div id="inside">
  <div class="title">
    <div><p>Teplomont Demo</p><h1 tabindex="-1"></h1></div>
    <button id="new" class="primary">${u("add",20)}${i("Nov\xE1 \u017Eiados\u0165","New claim")}</button>
    <button id="go-paid" hidden>${u("batch")}${i("Preh\u013Ead v\xFDplat","Payout history")}</button>
  </div>
  <div class="metrics" role="group" aria-label="${i("\u017Diadosti pod\u013Ea stavu","Claims by status")}"></div>
  <div class="warning" id="warning" hidden>
    <p role="alert"></p>
    <button id="refresh" hidden>${u("refresh")}${i("Na\u010D\xEDta\u0165 zmeny","Load changes")}</button>
  </div>
  <div id="workspace">
    <section class="queue" aria-labelledby="queue-heading">
      <div class="section-top">
        <h2 id="queue-heading" tabindex="-1"></h2>
        <button id="export" title="${i("Stiahnu\u0165 preh\u013Ead","Download report")}">${u("download")} CSV</button>
      </div>
      <p id="feedback" role="status"></p>
      <div class="controls">
        <label id="find">${u("search")}<input type="search" id="query" maxlength="60" autocomplete="off" spellcheck="false"
          placeholder="${i("K\xF3d, model, \u017Eiados\u0165","Device, model or ID")}"
          aria-label="${i("H\u013Eada\u0165 v uk\xE1\u017Ekov\xFDch \u017Eiadostiach","Search sample claims")}"></label>
        <select id="filter" aria-label="${i("Stav \u017Eiadosti","Claim status")}">
          <option value="all">${i("V\u0161etky stavy","All statuses")}</option>${me(Be)}
        </select>
        <select id="activity" hidden aria-label="${i("Typ udalosti","Event type")}">
          <option value="all">${i("V\u0161etky udalosti","All events")}</option>${me(["file","approve","reject","pay"])}
        </select>
      </div>
      <div id="bulk" hidden></div>
      <div id="rows"></div>
      <div class="pager">
        <p id="matches" role="status"></p>
        <div id="pages" hidden>
          <button id="previous" aria-label="${i("Predo\u0161l\xE1 strana","Previous page")}">${u("back")}</button>
          <button id="next" aria-label="${i("Nasleduj\xFAca strana","Next page")}">${u("next")}</button>
        </div>
      </div>
      <section id="breakdown" hidden></section>
    </section>
    <aside id="detail" aria-labelledby="detail-heading"></aside>
  </div>
  <footer>
    <div><span id="sync" role="status"></span> <button id="retry" hidden>${u("refresh")}${i("Overi\u0165 znovu","Check again")}</button></div>
    <div><button id="all-csv">${u("download")}${i("V\u0161etky \u017Eiadosti","All claims")} \xB7 CSV</button>
    <button id="reset">${i("Nov\xE1 uk\xE1\u017Eka","New demo")}</button></div>
  </footer>
  <p class="fine">${i("Pracujete s vymyslen\xFDmi pr\xEDpadmi. Simulovan\xE9 v\xFDplaty neposielaj\xFA peniaze. Prehliada\u010D uchov\xE1va priebeh a server po pripojen\xED skontroluje oper\xE1cie.","These are fictional cases. Simulated payouts send no money. This browser keeps your progress and the server checks the operations when connected.")}</p>
</div>

<dialog id="entry" aria-labelledby="claim-title">
  <form id="claim">
    ${fe("claim-title",i("\u017Diados\u0165 o odmenu","Claim a reward"))}
    <p class="hint">${i("Vyberte uk\xE1\u017Ekov\xFD k\xF3d. Pri zn\xE1mom zariaden\xED sa model dopln\xED automaticky.","Choose a sample device ID. Known devices fill in their model automatically.")}</p>
    <label>${i("K\xF3d zariadenia","Device ID")}<select id="serial"></select></label>
    <label>${i("Model","Model")}<select id="model">${g.map((e,t)=>`<option value="${t}">${e.name}</option>`).join("")}</select></label>
    <label>${i("\xDAkon","Activity")}<select id="kind">${me(["start","sale"])}</select></label>
    <div id="sample">
      <div id="sample-art"></div>
      <div><p>${i("Odmena","Reward")}</p><strong id="rate"></strong></div>
    </div>
    <p id="linked" role="status"></p>
    <p id="error" class="error" role="alert"></p>
    <button id="refresh-draft" class="text" type="button" hidden>${u("refresh")}${i("Obnovi\u0165 \xFAdaje a zachova\u0165 formul\xE1r","Reload and keep this draft")}</button>
    <div class="actions">
      <button type="button" class="dismiss">${i("Sp\xE4\u0165","Back")}</button>
      <button class="primary" type="submit">${i("Ulo\u017Ei\u0165 \u017Eiados\u0165","Submit claim")}${u("next")}</button>
    </div>
  </form>
</dialog>
<dialog id="decision" aria-labelledby="decision-title">
  ${fe("decision-title","")}
  <p id="decision-summary"></p>
  <div id="decision-lines" tabindex="0" role="region" aria-labelledby="decision-title"></div>
  <div id="balances"></div>
  <p class="error" role="alert"></p>
  <div class="actions">
    <button class="dismiss">${i("Upravi\u0165 v\xFDber","Edit selection")}</button>
    <button id="confirm" class="primary"></button>
  </div>
</dialog>
<dialog id="restart" aria-labelledby="restart-title">
  ${fe("restart-title",i("Za\u010Da\u0165 odznova?","Start over?"))}
  <p>${i("P\xF4vodn\xE9 uk\xE1\u017Ekov\xE9 pr\xEDpady nahradia zmeny v tomto prehliada\u010Di. Pred potvrden\xEDm si m\xF4\u017Eete stiahnu\u0165 CSV.","The original sample cases will replace changes in this browser. You can save the CSV before confirming.")}</p>
  <p class="error" role="alert"></p>
  <div class="actions">
    <button class="dismiss">${i("Sp\xE4\u0165","Back")}</button>
    <button id="backup">${u("download")} CSV</button>
    <button id="yes" class="primary">${i("Obnovi\u0165","Reset demo")}</button>
  </div>
</dialog>
<section id="paper"></section>`}function Ue(e,t,a){return Be.map(o=>{let r=e.claims.filter(s=>s.status===o).length;return`<button class="metric ${o}" data-filter="${o}" aria-pressed="${a===o}">
      <span>${o==="approved"?i("Na v\xFDplatu","Available"):f[o]} <em>(${r})</em></span>
      <strong>${b(t[o])}</strong>
    </button>`}).join("")}function be(e,t,a,o,r=""){let s=a===e;return`<th role="columnheader" scope="col" class="${r}" ${s?'aria-sort="'+(o===1?"ascending":"descending")+'"':""}>
    <button data-sort="${e}">${t}${u(s?o===1?"up":"down":"sort",14)}</button>
  </th>`}function Ze(e,t){let{role:a,selected:o,focused:r,sort:s,order:p}=t,c=a==="review"||a==="cash";return`<table class="cases ${c?"multi":""}" aria-labelledby="queue-heading" role="table">
    <thead role="rowgroup"><tr role="row">
      ${c?`<th role="columnheader" scope="col" class="pick"><label><input id="select-page" type="checkbox" aria-label="${i("Vybra\u0165 cel\xFA stranu","Select this page")}"></label></th>`:""}
      ${be("id",i("\u017Diados\u0165","Claim"),s,p,"identity")}
      <th role="columnheader" scope="col" class="activity">${i("\xDAkon","Activity")}</th>
      <th role="columnheader" scope="col" class="stage">${i("Stav","Status")}</th>
      ${be("amount",i("Odmena","Reward"),s,p,"amount")}
    </tr></thead>
    <tbody role="rowgroup">${e.map(d=>`<tr role="row" data-row="${d.id}" class="${r===d.id?"current":""}">
      ${c?`<td role="cell" class="pick"><label><input type="checkbox" name="${a==="cash"?"payment":"review"}" value="${d.id}" aria-label="${i("Vybra\u0165 \u017Eiados\u0165","Select claim")} ${m(d.id)}" ${o.has(d.id)?"checked":""}></label></td>`:""}
      <th scope="row" role="rowheader" class="identity">
        <button data-see="${d.id}" aria-current="${r===d.id}" aria-controls="detail">
          <span>${g[d.model].name}</span>
          <small>${m(d.id)} \xB7 MX-${d.serial}</small>
        </button>
      </th>
      <td class="activity" role="cell">${f[d.kind]}</td>
      <td class="stage" role="cell">${kt(d.status)}</td>
      <td class="amount" role="cell">${b(d.amount)}</td>
    </tr>`).join("")}</tbody>
  </table>`}var $t=e=>e===0?"\u2014":(e>0?"+":"\u2212")+b(Math.abs(e));function Ke(e,t){return`<table class="journal" aria-labelledby="queue-heading" role="table">
    <thead role="rowgroup"><tr role="row">
      ${be("id",i("Udalos\u0165","Event"),t.sort,t.order,"identity")}
      <th scope="col" role="columnheader" class="activity">${i("Doklad","Reference")}</th>
      <th scope="col" role="columnheader" class="change">${i("Zmena","Change")}</th>
      <th scope="col" role="columnheader" class="amount">${i("Zostatok","Available")}</th>
    </tr></thead>
    <tbody role="rowgroup">${e.map(a=>`<tr role="row" data-row="${a.number}" class="${a.number===t.focused?"current":""}">
      <th scope="row" role="rowheader" class="identity">
        <button data-event="${a.number}" aria-controls="detail" aria-current="${a.number===t.focused}">
          <span>${f[a.action]}</span><small>${m(a.number)}</small>
        </button>
      </th>
      <td role="cell" class="activity">${a.payout?P(a.payout):m(a.ids[0])}</td>
      <td role="cell" class="change">${$t(a.delta)}</td>
      <td role="cell" class="amount">${b(a.after)}</td>
    </tr>`).join("")}</tbody>
  </table>`}function Je(e,t,a){let o=e.reduce((d,v)=>d+v.amount,0),r=t==="review",s=!e.length||!r&&o<H,p=r?i("Rozhodn\xFA\u0165 o v\xFDbere","Review selection"):i("Pripravi\u0165 v\xFDplatu","Prepare payout"),c=o>0&&o<H&&!r;return`<div class="bulk-title">
      <strong>${e.length?i("Vo v\xFDbere","Selected")+" "+e.length+" \xB7 "+b(o):p}</strong>
      <small>${r?i("Vyberte \u017Eiadosti na spolo\u010Dn\xE9 rozhodnutie.","Select claims to review together."):c?i("Do minima ch\xFDba ","Short of the minimum by ")+b(H-o):i("Minimum na v\xFDplatu ","Minimum payout ")+b(H)}</small>
      ${e.length>a?`<small class="attention">${i("Mimo tejto strany","Off this page")} \xB7 ${e.length-a}</small>`:""}
    </div>
    <div class="bulk-actions">
      ${e.length?`<button id="clear" class="text">${i("Zru\u0161i\u0165 v\xFDber","Clear")}</button>`:""}
      ${r?`<button data-action="reject" class="reject" ${s?"disabled":""}>${i("Zamietnu\u0165","Reject")}</button>`:""}
      <button data-action="${r?"approve":"pay"}" class="primary" ${r?"":'id="pay"'} ${s?"disabled":""}>
        ${r?i("Schv\xE1li\u0165","Approve"):i("Skontrolova\u0165","Review")} ${u("next")}
      </button>
    </div>`}var Xe=()=>`<button id="return" class="text">${u("back")}${i("Sp\xE4\u0165 na zoznam","Back to list")}</button>`,ge=e=>`<h2 id="detail-heading" tabindex="-1">${e}</h2>`;function _e(e,t){let a=t?i("Sk\xFAste in\xFD k\xF3d alebo zru\u0161te filter.","Try another ID or clear the filter."):e==="cash"?i("Najprv schv\xE1\u013Ete \u017Eiados\u0165 v \u010Dasti Kontrola.","Approve a claim in Review to make it available here."):i("Nov\xE9 \u017Eiadosti pod\xE1va partner v \u010Dasti \u017Diadosti.","New claims can be filed under Claims.");return`${ge(i("Zoznam je pr\xE1zdny","Nothing to show"))}<p>${a}</p>`}function Fe(e,t,a,o,r){let s=te(e,a.serial),p=t.filter(d=>d.ids.includes(a.id)),c=["sale","start"].map(d=>{let v=s[d],U=!v||v.status==="rejected";return`<div class="link-line">
      <div>
        <strong>${f[d]}</strong>
        ${v?`<small>${m(v.id)} \xB7 ${f[v.status]}</small>`:`<small>${i("Bez \u017Eiadosti","Unclaimed")}</small>`}
      </div>
      ${U&&o==="partner"?`<button class="text" data-create="${d}" data-device="${a.serial}" aria-label="${v?i("Poda\u0165 znovu","Reapply"):i("Po\u017Eiada\u0165","Claim")} \xB7 ${f[d]}">
          ${v?i("Poda\u0165 znovu","Reapply"):i("Po\u017Eiada\u0165","Claim")}${u("add",15)}
        </button>`:v&&v.id!==a.id?`<button class="text" data-jump="${v.id}">${m(v.id)}${u("view",15)}</button>`:`<b>${b(g[a.model][d])}</b>`}
    </div>`}).join("");return`
    <div class="side-head">${ge(r?f[r.action]+" "+m(r.number):i("Karta zariadenia","Device record"))}
      ${r?`<p>${i("\u017Diados\u0165","Claim")} ${m(a.id)} \xB7 ${b(r.amount)}</p>`:""}
    </div>
    <div class="model-art">${ie(a.model)}</div>
    <div class="model-name"><h3>${g[a.model].name}</h3><span>MX-${a.serial}</span></div>
    ${r?`<p class="side-label">${i("Aktu\xE1lny stav zariadenia","Current device status")}</p>`:""}
    <div class="pair">${c}</div>
    <h3 class="timeline-label">${i("Priebeh \u017Eiadosti","Claim history")} ${m(a.id)}</h3>
    <ol class="timeline">${p.map(d=>`<li>
      <span>${m(d.number)}</span>${f[d.action]}
      ${d.payout?`<button data-statement="${d.payout}" class="text">${P(d.payout)}${u("view",14)}</button>`:""}
    </li>`).join("")}</ol>
    ${r?`<button class="text" data-jump="${a.id}">${i("Otvori\u0165 \u017Eiados\u0165","Open claim")} ${u("view",15)}</button>`:""}
    ${Xe()}`}function ve(e,t){return`<dl class="balances">
    <div><dt>${i("Zostatok pred","Available before")}</dt><dd>${b(e)}</dd></div>
    <div><dt>${i("Zostatok po","Available after")}</dt><dd>${b(t)}</dd></div>
  </dl>`}function We(e){return`
    <div class="side-head">
      ${ge(i("V\xFDplata ","Payout ")+P(e.payout))}
      <p>${i("Simul\xE1cia","Simulation")} \xB7 ${i("Udalos\u0165","Event")} ${m(e.event)}</p>
    </div>
    <strong class="statement-total">${b(e.total)}</strong>
    ${ve(e.before,e.after)}
    <h3 class="timeline-label">${i("Polo\u017Eky v\xFDplaty","Payout items")} \xB7 ${e.items.length}</h3>
    <ul class="items">${e.items.map(({claim:t,approvedAt:a})=>`<li>
      <button class="text" data-jump="${t.id}">${m(t.id)} \xB7 ${g[t.model].name}${u("view",14)}</button>
      <b>${b(t.amount)}</b>
      <small>MX-${t.serial} \xB7 ${f[t.kind]} \xB7 ${i("Schv\xE1lenie","Approved at")} ${m(a)}</small>
    </li>`).join("")}</ul>
    <div class="statement-actions">
      <button id="print">${u("print")}${i("Tla\u010Di\u0165","Print")}</button>
      <button id="batch-csv">${u("download")} CSV</button>
    </div>
    <p class="fine">${i("Uk\xE1\u017Ekov\xFD v\xFDpis bez prevodu pe\u0148az\xED.","Sample statement. No funds transferred.")}</p>
    ${Xe()}`}var Ge={approve:i("Schv\xE1li\u0165 v\xFDber","Approve selection"),reject:i("Zamietnu\u0165 v\xFDber","Reject selection"),pay:i("Simulova\u0165 v\xFDplatu","Simulate payout")};function Ye(e){let{action:t,claims:a,total:o,before:r,after:s}=e;return{title:t==="pay"?i("Kontrola v\xFDplaty","Check payout"):f[t],summary:i("Po\u010Det \u017Eiadost\xED ","Claims ")+a.length+" \xB7 "+b(o),rows:`<ul class="items">${a.map(p=>`<li>
      <strong>${m(p.id)} \xB7 ${g[p.model].name}</strong>
      <b>${b(p.amount)}</b>
      <small>MX-${p.serial} \xB7 ${f[p.kind]}</small>
    </li>`).join("")}</ul>`,totals:ve(r,s)+`<p class="hint">${t==="pay"?i("Uk\xE1\u017Eka vytvor\xED v\xFDpis bez skuto\u010Dn\xE9ho prevodu.","The demo creates a statement without transferring money."):t==="reject"?i("\u017Diadosti zostan\xFA v denn\xEDku. Partner m\xF4\u017Ee po\u017Eiada\u0165 znova.","Claims stay in the journal. The partner may submit another claim."):i("Schv\xE1len\xE9 polo\u017Eky bud\xFA dostupn\xE9 na v\xFDplatu.","Approved items become available for payout.")}</p>`}}function Qe(e){let{count:t,total:a,sale:o,start:r}=e,s=a?o.total/a*100:0;return`<h3>${i("V\xFDplaty pod\u013Ea \xFAkonu","Payouts by activity")}</h3>
    <p>${i("Cel\xE9 v\xFDplaty vo filtri","Matching payouts in full")} \xB7 ${t}</p>
    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="8" fill="#466992"/>
      <rect width="${s}" height="8" fill="#07644b"/>
    </svg>
    <dl>
      <div><dt>${f.sale} <span>(${o.count})</span></dt><dd>${b(o.total)}</dd></div>
      <div><dt>${f.start} <span>(${r.count})</span></dt><dd>${b(r.total)}</dd></div>
      <div><dt>${i("Spolu","Total")}</dt><dd>${b(a)}</dd></div>
    </dl>`}function xe(e){return`<div class="paper-top"><strong>Montio</strong><span>Teplomont Demo \xB7 ${i("Cvi\u010Dn\xFD v\xFDpis","Practice statement")}</span></div>
    <h2>${i("V\xFDplata odmien","Rewards payout")} ${P(e.payout)}</h2>
    <p>${i("Udalos\u0165","Event")} ${m(e.event)} \xB7 ${i("Po\u010Det polo\u017Eiek","Items")} ${e.items.length}</p>
    ${ve(e.before,e.after)}
    <table>
      <thead>
      ${e.items.length>14?`<tr><th colspan="5" class="carry">Montio \xB7 ${i("Uk\xE1\u017Ekov\xE1 v\xFDplata","Demo payout")} ${P(e.payout)} \xB7 ${i("Udalos\u0165","Event")} ${m(e.event)}</th></tr>`:""}
      <tr>
        <th>${i("\u017Diados\u0165","Claim")}</th><th>${i("Zariadenie","Device")}</th><th>${i("\xDAkon","Activity")}</th>
        <th>${i("Schv\xE1lenie","Approval")}</th><th class="amount">${i("Suma","Amount")}</th>
      </tr></thead>
      <tbody>${e.items.map(({claim:t,approvedAt:a})=>`<tr>
        <td>${m(t.id)}</td><td>${g[t.model].name} \xB7 MX-${t.serial}</td>
        <td>${f[t.kind]}</td><td>${m(a)}</td><td class="amount">${b(t.amount)}</td>
      </tr>`).join("")}</tbody>
    </table>
    <div class="print-total"><strong>${i("Spolu","Total")} ${b(e.total)}</strong>
      <p>${i("Vymyslen\xE9 \xFAdaje. V uk\xE1\u017Eke sa neposielaj\xFA peniaze.","Fictional data. No funds transferred.")}</p>
    </div>`}var at=n("#app");at.innerHTML=Ie();document.title="Montio \xB7 "+he.partner;var S=Ne(zt),I=8,it=n("#rows"),R=e=>({role:e,page:0,query:"",filter:"all",activity:"all",sort:"id",order:-1,focused:0,selected:new Set}),l=R("partner"),O=[],y,F,re,ot,j,z,C,ye=0,oe=!0,_=!1,Z=null;function $e(){y=V(S.value.log),{journal:F,statements:re,values:ot}=E(y)}function L(){return S.value.stale||S.value.invalid}function nt(e){return M[e.message]||M.fallback}function zt(){le();let e=document.querySelector("dialog[open] .error");e&&(e.textContent=M.stale),D()}function le(){let{stale:e,invalid:t,volatile:a}=S.value;n("#warning").hidden=!(e||t||a),n("#warning p").textContent=e?M.stale:t?M.invalid:a?M.volatile:"",n("#refresh").hidden=!e,n("#refresh-draft").hidden=!e,n("#reset").disabled=n("#yes").disabled=!!e,n("#confirm").disabled=!!L(),L()&&(n("#claim [type=submit]").disabled=!0),n("#new").disabled=!!L();for(let o of N("[data-create]"))o.disabled=!!L();if(L())for(let o of N("[data-action]"))o.disabled=!0}async function D(){let e=++ye,t=n("#sync"),a=oe&&navigator.onLine,o=n("#network");if(o.textContent=a?"Online":"Offline",o.disabled=!navigator.onLine,o.dataset.online=String(a),o.setAttribute("aria-label",navigator.onLine?oe?i("Online \xB7 Simulova\u0165 odpojenie","Online \xB7 Simulate offline mode"):i("Offline \xB7 Obnovi\u0165 spojenie","Offline \xB7 Reconnect"):i("Offline \xB7 Prehliada\u010D je bez pripojenia","Offline \xB7 Your browser has no connection")),n("#retry").hidden=!0,t.dataset.state="local",L()){t.textContent=i("Overenie je pozastaven\xE9.","Verification paused.");return}if(!a){t.textContent=i("Pracujete lok\xE1lne. Po pripojen\xED sa priebeh over\xED.","Working locally. Reconnect to check the journal.");return}t.textContent=i("Overujem denn\xEDk\u2026","Checking journal\u2026");try{let r=await He(S.value.log,AbortSignal.timeout(6e3));if(ye!==e)return;t.dataset.state="ok",t.textContent=i("Server overil denn\xEDk","Journal verified by server")+" \xB7 "+i("udalosti","events")+" "+r}catch(r){if(ye!==e)return;t.dataset.state="error",t.textContent=r.message==="mismatch"||r.message==="rejected"?i("Server nepotvrdil tento priebeh. Skontrolujte denn\xEDk.","The server could not confirm these records. Check the journal."):i("Miestna uk\xE1\u017Eka. Overenie je nedostupn\xE9.","Local demo. Verification unavailable."),n("#retry").hidden=!1}}var we=e=>String(e).normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g,""),et=e=>[m(e.id),"MX-"+e.serial,g[e.model].name,f[e.kind],f[e.status]],K=e=>e.number||e.id,St=()=>l.role==="audit"?F:y.claims,rt=()=>l.role==="audit"?'[data-event="'+l.focused+'"]':'[data-see="'+l.focused+'"]',lt=()=>y.claims.filter(e=>l.selected.has(e.id));function jt(){let e=we(l.query);return St().filter(t=>{if(l.role==="audit"){if(l.activity!=="all"&&t.action!==l.activity)return!1;let o=[m(t.number),f[t.action],t.payout?P(t.payout):"",...t.ids.flatMap(r=>et(y.claims[r-1]))];return!e||o.some(r=>we(r).includes(e))}let a=l.role==="cash"?"approved":l.role==="review"?"waiting":l.filter;return a!=="all"&&t.status!==a?!1:!e||et(t).some(o=>we(o).includes(e))}).sort((t,a)=>l.order*((l.sort==="amount"?t.amount-a.amount:0)||K(t)-K(a)))}function tt(e,t=!1){l.focused=e;for(let a of N("[data-row]")){let o=+a.dataset.row===e;a.classList.toggle("current",o),a.querySelector("button").setAttribute("aria-current",String(o))}st(),t&&Se()}function st(){let e=n("#detail");if(C=null,!l.focused){e.innerHTML=_e(l.role,l.query||l.filter!=="all"||l.activity!=="all");return}let t=l.role==="audit"?F[l.focused-1]:null;if(t?.payout)C=re[t.payout-1],e.innerHTML=We(C);else{let a=y.claims[(t?.ids[0]||l.focused)-1];e.innerHTML=Fe(y,F,a,l.role,t)}O.length&&(n("#return").innerHTML=u("back")+i("Sp\xE4\u0165 na predo\u0161l\xFD v\xFDber","Back to previous selection")),le()}function ze(){let e=["review","cash"].includes(l.role),t=lt();if(n("#bulk").hidden=!e||!(z.length||t.length),!e){n("#bulk").replaceChildren();return}let a=0;for(let r of N(".pick input[value]"))r.checked=l.selected.has(+r.value),r.checked&&a++;let o=n("#select-page");o&&(o.checked=a===j.length,o.indeterminate=!!a&&a<j.length),n("#bulk").innerHTML=Je(t,l.role,a),le()}function se(e){n("#feedback").textContent=e}function x(e=0){se("");let{role:t,query:a,filter:o,activity:r}=l;n("h1").textContent=he[t];for(let w of N("[data-role]"))w.setAttribute("aria-pressed",String(w.dataset.role===t));if(n("#new").hidden=t!=="partner",n("#go-paid").hidden=t!=="cash",n(".metrics").innerHTML=Ue(y,ot,t==="partner"?o:null),n("#filter").hidden=t!=="partner",n("#activity").hidden=t!=="audit",n("#filter").value=o,n("#activity").value=r,n("#query").value!==a&&(n("#query").value=a),n("#query").placeholder=t==="audit"?i("Doklad, udalos\u0165, k\xF3d","Reference, event or ID"):i("K\xF3d, model, \u017Eiados\u0165","Device, model or ID"),n("#query").setAttribute("aria-label",n("#query").placeholder),n("#queue-heading").textContent={partner:i("Zoznam \u017Eiadost\xED","Claims"),review:i("Na pos\xFAdenie","Awaiting review"),cash:i("Schv\xE1len\xE9 \u017Eiadosti","Approved claims"),audit:i("Zmeny zostatku","Balance activity")}[t],z=jt(),e){let w=z.findIndex(k=>K(k)===e);w>=0&&(l.page=Math.floor(w/I),l.focused=e)}l.page=Math.min(l.page,Math.max(0,Math.ceil(z.length/I)-1)),j=z.slice(l.page*I,(l.page+1)*I),j.some(w=>K(w)===l.focused)||(l.focused=j.length?K(j[0]):0);let s=!!a||o!=="all"||r!=="all",p=`<div class="empty">
    <p>${s?i("\u017Diaden z\xE1znam nevyhovuje filtru.","No records match these filters."):i("\u017Diadne \u010Fal\u0161ie polo\u017Eky na spracovanie.","No more items to process.")}</p>
    <button id="empty-action">${s?i("Zru\u0161i\u0165 filtre","Clear filters"):t==="cash"?i("Otvori\u0165 kontrolu","Go to review"):i("Otvori\u0165 \u017Eiadosti","Go to claims")}</button>
  </div>`;it.innerHTML=j.length?t==="audit"?Ke(j,l):Ze(j,l):p,n("#export").disabled=!z.length,n("#export").setAttribute("aria-label",t==="audit"?i("CSV \xB7 vybran\xE9 udalosti","CSV \xB7 matching events"):i("CSV \xB7 \u017Eiadosti pod\u013Ea filtra","CSV \xB7 matching claims"));let c=z.length,d=l.page*I,v=c?d+1+"\u2013"+(d+j.length)+" / "+c:"0";n("#matches").textContent=v+(t!=="audit"&&c?" \xB7 "+i("Spolu","Total")+" "+b(z.reduce((w,k)=>w+k.amount,0)):""),n("#pages").hidden=c<=I,n("#previous").disabled=l.page===0,n("#next").disabled=d+I>=c;let U=t==="audit"&&r==="pay"&&z.length;n("#breakdown").hidden=!U,n("#breakdown").innerHTML=U?Qe(Pe(z.map(w=>re[w.payout-1]))):"",ze(),st(),le()}function Se(){n("#detail-heading").focus({preventScroll:!0}),matchMedia("(max-width: 860px)").matches?n("#detail").scrollIntoView({block:"start"}):n("#detail-heading").scrollIntoView({block:"nearest"})}function dt(){O.length&&(l=O.pop(),x());let e=n(rt())||n("#queue-heading");e.focus(),e.scrollIntoView({block:"nearest"})}function ke(e,t,a=!1){O.push({...l,selected:new Set(l.selected)}),l=R(e),a&&(l.activity="pay"),x(t),t?Se():n("#queue-heading").focus()}function Mt(){l.query="",l.activity=l.filter="all",l.page=0,x(),n("#query").focus()}function je(e,t){let a=n(e);a.querySelector(".error").textContent="",Z={panel:a,log:S.value.log,...t},a.showModal(),a.querySelector("h2").focus()}async function Me(e,t){if(!Z||_)return;let{panel:a,log:o}=Z;_=!0,a.setAttribute("aria-busy","true");try{await S.commit(o,e)}catch(r){a.querySelector(".error").textContent=nt(r);return}finally{_=!1,a.removeAttribute("aria-busy")}a.close(),Z=null,O=[],$e(),t(),D()}function Ce(){let e=te(y,+n("#serial").value),t=e.model!==void 0;n("#model").disabled=t,t&&(n("#model").value=String(e.model));let a=+n("#model").value,o=n("#kind").value,r=e[o],s=r&&r.status!=="rejected";n("#sample-art").innerHTML=ie(a),n("#rate").textContent=b(g[a][o]),n("#linked").textContent=s?M.duplicate+" "+m(r.id)+" \xB7 "+f[r.status]:r?i("Predo\u0161l\xE9 zamietnutie zostane v denn\xEDku. Vznikne nov\xE1 \u017Eiados\u0165.","The rejected record stays in the journal. This creates a new claim."):t?i("Model je viazan\xFD na zvolen\xFD k\xF3d.","The model is linked to this device ID."):i("Nov\xE9 uk\xE1\u017Ekov\xE9 zariadenie.","New sample device."),n("#linked").classList.toggle("attention",!!s),n("#claim [type=submit]").disabled=!!s||!!L(),n("#error").textContent=S.value.stale?M.stale:""}function pt(e=0,t="start"){if(L())return;let a=Array.from({length:ee+6},(r,s)=>1001+s);for(let r of y.claims)a.includes(r.serial)||a.push(r.serial);let o=new Set(y.claims.map(r=>r.serial));n("#serial").replaceChildren(...a.map(r=>new Option("MX-"+r,String(r)))),n("#serial").value=String(e||a.find(r=>!o.has(r))),n("#model").value="0",n("#kind").value=t,Ce(),je("#entry",{})}function Ct(e){if(!L())try{let t=qe(S.value.log,e,lt().map(o=>o.id)),a=Ye(t);n("#decision-title").textContent=a.title,n("#decision-summary").textContent=a.summary,n("#decision-lines").innerHTML=a.rows,n("#balances").innerHTML=a.totals,n("#confirm").textContent=Ge[e],n("#confirm").classList.toggle("danger",e==="reject"),je("#decision",{view:t}),n("#decision-lines").scrollTop=0}catch(t){se(nt(t))}}function At(){let{action:e,operations:t,claims:a}=Z.view;Me(t,()=>{l.selected.clear(),l.query="",l.page=0,e==="pay"?(l=R("audit"),x(F.at(-1).number),Se()):(x(),n("#queue-heading").focus(),se(f[e]+" \xB7 "+a.length))})}function ne(e,t){Ve("montio-"+e+".csv","\uFEFF"+t,"text/csv;charset=utf-8")}n("#new").onclick=()=>pt();n("#claim").onchange=Ce;n("#claim").onsubmit=e=>{e.preventDefault();let t={type:"file",serial:+n("#serial").value,model:+n("#model").value,kind:n("#kind").value};Me([t],()=>{l=R("partner");let a=y.claims.at(-1).id;x(a),n(rt()).focus(),se(i("\u017Diados\u0165 bola pridan\xE1","Claim filed")+" \xB7 "+m(a))})};n("#confirm").onclick=At;n("#filter").onchange=e=>{l.filter=e.target.value,l.page=0,x()};n("#activity").onchange=e=>{l.activity=e.target.value,l.page=0,x()};n("#query").oninput=e=>{l.query=e.target.value,l.page=0,x()};n("#network").onclick=()=>{oe=!oe,D()};n("#retry").onclick=D;n("#go-paid").onclick=()=>ke("audit",0,!0);n("#reset").onclick=()=>je("#restart",{});n("#yes").onclick=()=>Me(null,()=>{l=R("partner"),x(),n("h1").focus()});function ct(){S.reload(),$e(),l.selected.clear(),O=[],x(),D()}n("#refresh").onclick=()=>{ct(),n("#queue-heading").focus()};n("#refresh-draft").onclick=()=>{ct(),Z.log=S.value.log,Ce(),S.value.invalid&&(n("#error").textContent=M.invalid),n("#serial").focus()};n("#backup").onclick=n("#all-csv").onclick=()=>ne("demo",Oe(y));n("#export").onclick=()=>l.role==="audit"?ne("journal",De(z)):ne("claims",Ee(y,z.map(e=>e.id)));for(let e of["previous","next"])n("#"+e).onclick=()=>{l.page+=e==="previous"?-1:1,x(),n("#queue-heading").focus()};it.onchange=e=>{let t=e.target,a=t.id==="select-page"?j.map(K):[+t.value];for(let o of a)t.checked?l.selected.add(o):l.selected.delete(o);ze()};at.addEventListener("click",e=>{let t=e.target.closest("button");if(!t){let o=e.target.closest("tr[data-row]");o&&!e.target.closest(".pick")&&tt(+o.dataset.row,matchMedia("(max-width:860px)").matches);return}if(t.classList.contains("dismiss")){_||t.closest("dialog").close();return}let a=t.dataset;if(a.role)l=R(a.role),O=[],x();else if(a.filter){let o=l.role==="partner"&&l.filter===a.filter;l=R("partner"),o||(l.filter=a.filter),O=[],x(),n('[data-filter="'+a.filter+'"]').focus({preventScroll:!0})}else if(a.see||a.event){let o=e.detail===0||matchMedia("(max-width:860px)").matches;tt(+(a.see||a.event),o)}else a.action?Ct(a.action):a.create?pt(+a.device,a.create):a.jump?ke("partner",+a.jump):a.statement?ke("audit",re[+a.statement-1].event,!0):a.sort?(l.order=l.sort===a.sort?-l.order:-1,l.sort=a.sort,l.page=0,x(),n('[data-sort="'+a.sort+'"]').focus({preventScroll:!0})):t.id==="return"?dt():t.id==="clear"?(l.selected.clear(),ze(),(n("#select-page")||n("#queue-heading")).focus()):t.id==="empty-action"?l.query||l.filter!=="all"||l.activity!=="all"?Mt():(l=R(l.role==="cash"?"review":"partner"),O=[],x(),n("h1").focus()):t.id==="batch-csv"&&C?ne(P(C.payout),Re(C)):t.id==="print"&&C&&(n("#paper").innerHTML=xe(C),window.print())});n("#detail").onkeydown=e=>{e.key==="Escape"&&(e.preventDefault(),dt())};for(let e of N("dialog"))e.addEventListener("cancel",t=>{_&&t.preventDefault()});window.addEventListener("beforeprint",()=>{C?n("#paper").innerHTML=xe(C):n("#paper").replaceChildren()});window.addEventListener("online",D);window.addEventListener("offline",D);$e();x();Le();D();
