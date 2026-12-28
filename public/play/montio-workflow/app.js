var ri=new URLSearchParams(location.search),ke=ri.get("lang")==="sk";document.documentElement.lang=ke?"sk":"en";var a=(e,i)=>ke?e:i,r=e=>document.querySelector(e),ae=e=>Array.from(document.querySelectorAll(e));function rt(e,i,t="application/octet-stream"){let o=URL.createObjectURL(i instanceof Blob?i:new Blob([i],{type:t})),n=document.createElement("a");n.href=o,n.download=e,document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(o),2e3)}function st(){if(document.body.dataset.ready="true",window.parent===window)return;let e=0,i=()=>{let t=Math.ceil(r("#app").getBoundingClientRect().height);t!==e&&t>0&&(e=t,parent.postMessage({kind:"lab-height",value:t},location.origin))};new ResizeObserver(i).observe(r("#app")),i()}var $=[{name:"Aqua 8",sale:12e3,start:9500},{name:"Condens 24",sale:3500,start:5500},{name:"Aqua 12",sale:14500,start:11e3},{name:"Terra 16",sale:18e3,start:15e3}],Q=5e3,$e=160;function P(e,i){if(!e)throw new Error(i)}function Re(e,...i){return Object.keys(e).length===i.length&&i.every(t=>Object.hasOwn(e,t))}function we(e,i,t){return Number.isSafeInteger(e)&&e>=i&&e<=t}var si=[{type:"file",serial:1001,kind:"start",model:1},{type:"approve",id:1},{type:"pay",ids:[1]},{type:"file",serial:1002,kind:"sale",model:0},{type:"approve",id:2},{type:"file",serial:1003,kind:"sale",model:1},{type:"file",serial:1004,kind:"start",model:0}];function Oe(e){let i={waiting:0,approved:0,rejected:0,paid:0};for(let t of e.claims)i[t.status]+=t.amount;return i}function H(e){P(Array.isArray(e)&&e.length<=$e,"limit");let i={claims:[],payments:[],events:[]};for(let t of[...si,...e])if(P(t&&typeof t=="object"&&!Array.isArray(t),"op"),t.type==="file"){P(Re(t,"type","serial","model","kind")&&we(t.serial,1e3,9999)&&we(t.model,0,$.length-1)&&(t.kind==="sale"||t.kind==="start"),"fields"),P(!i.claims.some(n=>n.serial===t.serial&&n.model!==t.model),"model"),P(!i.claims.some(n=>n.serial===t.serial&&n.kind===t.kind&&n.status!=="rejected"),"duplicate");let o={id:i.claims.length+1,serial:t.serial,model:t.model,kind:t.kind,amount:$[t.model][t.kind],status:"waiting"};i.claims.push(o),i.events.push("file "+o.id)}else if(t.type==="approve"||t.type==="reject"){P(Re(t,"type","id")&&we(t.id,1,i.claims.length),"fields");let o=i.claims[t.id-1];P(o.status==="waiting","review"),o.status=t.type==="approve"?"approved":"rejected",i.events.push(t.type+" "+o.id)}else if(t.type==="pay"){P(Re(t,"type","ids")&&Array.isArray(t.ids)&&t.ids.length>0&&t.ids.length<=$e&&new Set(t.ids).size===t.ids.length,"batch");let o=t.ids.map(s=>(P(we(s,1,i.claims.length),"batch"),i.claims[s-1]));P(o.every(s=>s.status==="approved"),"batch");let n=o.reduce((s,l)=>s+l.amount,0);P(n>=Q,"minimum");for(let s of o)s.status="paid";i.payments.push({ids:[...t.ids],total:n}),i.events.push("pay "+t.ids.join(","))}else throw Error("op");return i}function U(e){let i=new Map,t=new Map,o=[],n=0,s=0,l=e.events.map((p,g)=>{let[w,v]=p.split(" "),b=w,x=v.split(",").map(Number),C=g+1,W=n;P(x.length&&new Set(x).size===x.length,"reconcile");let L=x.map(N=>{let S=e.claims[N-1];return P(S?.id===N&&S.amount===$[S.model]?.[S.kind],"reconcile"),S}),D=L.reduce((N,S)=>N+S.amount,0);if(b==="pay"){let N=o.length+1,S=e.payments[N-1];P(S&&D>=Q&&D===S.total&&x.length===S.ids.length,"reconcile");let Le=L.map((Y,xe)=>{let ye=t.get(Y.id);return P(S.ids[xe]===Y.id&&ye&&i.get(Y.id)==="approved","reconcile"),i.set(Y.id,"paid"),{claim:Y,approvedAt:ye}});return n-=D,s+=D,o.push({payout:N,event:C,before:W,after:n,total:D,items:Le}),{number:C,action:b,ids:x,amount:D,before:W,delta:-D,after:n,payout:N}}let B=x[0];return P(x.length===1,"reconcile"),b==="file"?(P(!i.has(B),"reconcile"),i.set(B,"waiting")):(P((b==="approve"||b==="reject")&&i.get(B)==="waiting","reconcile"),i.set(B,b==="approve"?"approved":"rejected"),b==="approve"&&(n+=D,t.set(B,C))),{number:C,action:b,ids:x,amount:D,before:W,delta:n-W,after:n}}),c=Oe(e);return P(e.claims.every(p=>i.get(p.id)===p.status),"reconcile"),P(o.length===e.payments.length&&s===c.paid&&n===c.approved,"reconcile"),{journal:l,statements:o,values:c}}function lt(e){return["id;serial;product;action;status;euro_cents",...e.claims.map(i=>[i.id,"MX-"+i.serial,$[i.model].name,i.kind,i.status,i.amount].join(";"))].join(`\r
`)+`\r
`}function dt(e,i,t){if(!t.length||new Set(t).size!==t.length)throw Error("batch");let o=H(e),n=i==="pay"?[{type:i,ids:[...t]}]:t.map(c=>({type:i,id:c})),s=H([...e,...n]),l=t.map(c=>o.claims[c-1]);return{action:i,operations:n,claims:l,total:l.reduce((c,p)=>c+p.amount,0),before:Oe(o).approved,after:U(s).values.approved}}function se(e,i){let t=e.claims.filter(n=>n.serial===i),o=n=>t.findLast(s=>s.kind===n);return{cases:t,model:t[0]?.model,sale:o("sale"),start:o("start")}}function pt(e,i){return["id;serial;product;action;status;euro_cents",...[...new Set(i)].map(o=>e.claims[o-1]).map(o=>[o.id,"MX-"+o.serial,$[o.model].name,o.kind,o.status,o.amount].join(";")),""].join(`\r
`)}function ct(e){let i={count:e.length,total:0,sale:{count:0,total:0},start:{count:0,total:0}};for(let t of e)for(let{claim:o}of t.items)i[o.kind].count++,i[o.kind].total+=o.amount,i.total+=o.amount;return i}function ut(e){return["payout;settled_event;claim;approved_event;device;model;activity;euro_cents",...e.items.map(({claim:i,approvedAt:t})=>[e.payout,e.event,i.id,t,"MX-"+i.serial,$[i.model].name,i.kind,i.amount].join(";")),""].join(`\r
`)}function mt(e){return["event;activity;claims;payout;before_cents;change_cents;after_cents",...e.map(i=>[i.number,i.action,i.ids.join("|"),i.payout||"",i.before,i.delta,i.after].join(";")),""].join(`\r
`)}var ze="ib.montio.demo.v1";function De(){let e;try{e=localStorage.getItem(ze)}catch{return{volatile:!0,log:[]}}try{let i=e===null?[]:JSON.parse(e);return U(H(i)),{raw:e,log:i}}catch{return{raw:e,invalid:!0,log:[]}}}function ft(e){let i=De(),t=()=>{if(i.volatile||i.stale)return;let n=De();(n.volatile||n.raw!==i.raw)&&(i={...i,stale:!0},e())};window.addEventListener("storage",n=>{(n.key===ze||n.key===null)&&t()}),window.addEventListener("pageshow",t);function o(n,s){if(t(),i.stale||n!==i.log)throw Error("stale");if(i.invalid&&s!==null)throw Error("invalid");let l=s===null?[]:[...i.log,...s];U(H(l));let c=JSON.stringify(l);if(!i.volatile)try{localStorage.setItem(ze,c)}catch{throw Error("storage")}i={raw:c,log:l,volatile:i.volatile}}return{get value(){return i},reload(){i=De()},async commit(n,s){return navigator.locks?.request?navigator.locks.request(ze,()=>o(n,s)):o(n,s)}}}async function gt(e,i){let t=location.pathname.startsWith("/play/")?"/api/montio":"/api/lab",o=await fetch(t,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ops:e}),signal:i});if(!o.ok)throw o.status===400||o.status===413?Error("rejected"):Error("unavailable");let n=await o.json(),s=H(e),{values:l,journal:c}=U(s);if(n?.count!==s.claims.length||n.events!==c.length||Object.keys(l).some(p=>l[p]!==n.totals?.[p]))throw Error("mismatch");return n.events}var li={papers:"M6 3h13v15H6z M3 6v15h13 M9.5 7h6 M9.5 10.5h6 M9.5 14h3",compare:"M3 5h16l-3-3 M21 19H5l3 3 M8 11l3 3 6-6",issue:"M12 2l10 18H2Z M12 8v5 M12 16v.2",transfer:"M4 5h5v12h11 M15 12l5 5-5 5",add:"M12 4v16 M4 12h16",check:"M4 13l5 5L20 6",dismiss:"M5 5l14 14M19 5L5 19",back:"M20 12H4 M11 5l-7 7 7 7",next:"M4 12h16 M13 5l7 7-7 7",view:"M7 17L18 6 M7 6h11v11",sort:"M6 9l6-6 6 6M6 15l6 6 6-6",up:"M6 11l6-6 6 6M12 5v15",down:"M6 13l6 6 6-6M12 19V4",print:"M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6z M16 11h2",download:"M12 2v13M6 9l6 6 6-6M4 15v5h16v-5",search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM15 15l6 6",review:"M5 4h14v17H5z M9 2h6v4H9z M8 13l3 3 5-6",file:"M5 3h10l4 4v14H5z M14 3v5h5 M9 13h6M9 17h4",batch:"M3 7l9-4 9 4-9 4z M3 12l9 4 9-4 M3 17l9 4 9-4",log:"M4 6h1 M9 6h11 M4 12h1 M9 12h11 M4 18h1 M9 18h11",refresh:"M4 10a8 8 0 1 1 1 7 M4 4v6h6",time:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2"};function m(e,i=17){return`<svg width="${i}" height="${i}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${li[e]}"/></svg>`}var oe=(e,i)=>Array.from({length:e},(t,o)=>i(o)).join("");function Ee(e,i,t=1){return`<g transform="translate(${e} ${i}) scale(${t})">
    <circle r="37" fill="#f3f8f2"/>
    ${oe(7,o=>'<path transform="rotate('+o*360/7+')" d="M0 -3C-4 -9-10 -25 4 -33L17 -26Q9 -22 5 0Z" fill="#a6c3b4" stroke-width=".7"/>')}
    ${oe(7,o=>'<circle r="'+(10+o*4)+'" fill="none" stroke-width=".65"/>')}
    ${oe(4,o=>'<path d="M-34 0H34" stroke-width=".9" transform="rotate('+o*45+')"/>')}
    <circle r="7" fill="#e2ece4"/><circle r="2" fill="currentColor"/>
  </g>`}function di(e){let i=e?26:55,t=e?194:136;return`<g transform="translate(${i} 34)">
    <path d="M9 89V99H32V89M${t-32} 89V99H${t-9}V89" fill="#9bb9a8"/>
    <path d="M0 0l24 -12h${t}l-24 12" fill="#eff6f0"/>
    <path d="M${t} 0l24-12v90l-24 12Z" fill="#c6dccf"/>
    <path d="M0 0h${t}v90H0Z" fill="#fffef9"/>
    <path d="M${t-35} 0v90" fill="none"/>
    <path d="M${t-29} 8h22v9h-22z" fill="#e1f3a5"/>
    <path d="M${t-27} 12h14" stroke-width="2"/>
    ${oe(17,o=>'<path d="M'+(t+4)+" "+(4.5*o+2)+'l16-8" stroke-width=".8"/>')}
    ${oe(10,o=>'<path d="M'+(t-27)+" "+(48+o*3)+'h19" stroke-width=".8"/>')}
    ${e?Ee(41,45,.93)+Ee(118,45,.93):Ee(50,45,1.08)}
  </g>`}function pi(e){return`<g transform="translate(93 25)">
    <path d="M23 0v-12h22V0" fill="#d6e5d7"/>
    <path d="M0 0l17-8h67L67 0Z" fill="#eff6f0"/>
    <path d="M67 0l17-8v98l-17 8Z" fill="#bccfbe"/>
    <path d="M0 0h67v98H0z" fill="#fffef9"/>
    ${e?'<path d="M2 98v7h63v-7 M0 42h67" fill="#b5cabe"/>':oe(5,i=>'<path d="M'+(10+i*11)+' 98v9h4v-9" fill="#9bb9a8"/>')}
    <path d="M7 8h19v6H7Z" fill="#e1f3a5"/>
    <g transform="translate(7 ${e?22:67})">
      <rect width="53" height="15" rx="1" fill="#c4d6c6"/>
      <circle cx="8" cy="7.5" r="4" fill="white"/>
      <path d="M18 4h17v7H18z" fill="#eff6f0"/>
      <circle cx="45" cy="7.5" r="4" fill="white"/>
    </g>
    ${oe(5,i=>'<path d="M71 '+(i*4+10)+'l9-4" stroke-width=".8"/>')}
  </g>`}function le(e){return`<svg viewBox="0 0 270 150" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" class="device-art" aria-hidden="true">
    <path d="M12 132.5H258 M12 137.5H148 M33 142.5H126" opacity=".3" stroke-width=".8"/>
    <path d="M15 25v-9h9 M246 16h9v9 M15 122v9h9 M246 131h9v-9" opacity=".5" stroke-width="1"/>
    ${e===0||e===2?di(e===2):pi(e===3)}
  </svg>`}var ci=new Intl.NumberFormat(ke?"sk-SK":"en-IE",{style:"currency",currency:"EUR"}),k=e=>ci.format(e/100),y=e=>"#"+String(e).padStart(3,"0"),R=e=>"M-"+String(e).padStart(3,"0"),h={partner:a("\u017Diadosti","Claims"),documents:a("Doklady","Receipts"),review:a("Kontrola","Review"),cash:a("V\xFDplaty","Payouts"),audit:a("Denn\xEDk","Journal"),waiting:a("Na kontrolu","Pending"),paid:a("Vyplaten\xE9","Paid"),approved:a("Schv\xE1len\xE9","Approved"),rejected:a("Zamietnut\xE9","Rejected"),sale:a("Predaj","Sale"),start:a("Spustenie","Commissioning"),file:a("Podanie","Filed"),approve:a("Schv\xE1lenie","Approval"),reject:a("Zamietnutie","Rejection"),pay:a("V\xFDplata","Payout")},He={partner:a("Odmeny partnera","Partner rewards"),documents:a("Kontrola dokladov","Document review"),review:a("Kontrola \u017Eiadost\xED","Review claims"),cash:a("V\xFDplaty odmien","Payouts"),audit:a("Denn\xEDk odmien","Rewards journal")},E={duplicate:a("Na tento \xFAkon u\u017E existuje \u017Eiados\u0165.","This device already has a claim for that action."),model:a("K\xF3d patr\xED in\xE9mu modelu.","This ID belongs to another model."),limit:a("Denn\xEDk je pln\xFD. Ulo\u017Ete si CSV a za\u010Dnite nov\xFA uk\xE1\u017Eku.","Journal full. Save a CSV and start a new demo."),minimum:a("Minimum uk\xE1\u017Ekovej v\xFDplaty je 50 \u20AC.","The demo payout minimum is \u20AC50."),stale:a("In\xE1 karta zmenila \xFAdaje. Pred potvrden\xEDm na\u010D\xEDtajte zmeny.","Another tab changed these records. Load the changes before confirming."),invalid:a("Ulo\u017Een\xE9 \xFAdaje sa nedaj\xFA pre\u010D\xEDta\u0165. Vid\xEDte p\xF4vodn\xE9 vzorov\xE9 pr\xEDpady.","Saved records are unreadable. Showing the initial sample cases."),storage:a("\xDAlo\u017Eisko odmietlo z\xE1pis. \u017Diadne zmeny sa neulo\u017Eili.","Browser storage refused the write. No changes were saved."),volatile:a("\xDAlo\u017Eisko nie je dostupn\xE9. Zmeny vydr\u017Eia iba do obnovenia str\xE1nky.","Storage unavailable. Changes last only until the page reloads."),fallback:a("Oper\xE1ciu sa nepodarilo dokon\u010Di\u0165. Skontrolujte v\xFDber.","Could not complete the action. Check the selection.")},ui=[["partner","file"],["documents","papers"],["review","review"],["cash","batch"],["audit","log"]],bt=["waiting","approved","paid","rejected"],qe=e=>e.map(i=>`<option value="${i}">${h[i]}</option>`).join(""),mi=()=>`<button type="button" class="dismiss" aria-label="${a("Zatvori\u0165","Close")}">${m("dismiss",20)}</button>`,fi=e=>`<span class="state ${e}">${h[e]}</span>`,ce=(e,i)=>`<div class="dialog-top"><h2 id="${e}" tabindex="-1">${i}</h2>${mi()}</div>`;function ht(){return`
<header>
  <div class="brand">
    <svg viewBox="0 0 42 38" width="32" aria-hidden="true"><path fill="#c6ef80" d="M1 37V14L12 1l9 10 9-10 11 13v23H31V17L21 29 11 17v20Z"/></svg>
    Montio
  </div>
  <span class="flag">DEMO</span>
  <nav aria-label="${a("\u010Casti programu","Workspace")}">
    ${ui.map(([e,i])=>`<button data-role="${e}">${m(i)}${h[e]}</button>`).join("")}
  </nav>
  <button class="network" id="network"></button>
</header>
<div id="inside">
  <div class="title">
    <div><p>Teplomont Demo <button id="guide-button" class="text" hidden>${a("Ako postupova\u0165?","How to use this desk")}</button></p><h1 tabindex="-1"></h1></div>
    <div id="desk-tabs" hidden></div>
    <button id="new" class="primary">${m("add",20)}${a("Nov\xE1 \u017Eiados\u0165","New claim")}</button>
    <button id="go-paid" hidden>${m("batch")}${a("Preh\u013Ead v\xFDplat","Payout history")}</button>
  </div>
  <div class="metrics" role="group" aria-label="${a("\u017Diadosti pod\u013Ea stavu","Claims by status")}"></div>
  <div class="warning" id="warning" hidden>
    <p role="alert"></p>
    <button id="refresh" hidden>${m("refresh")}${a("Na\u010D\xEDta\u0165 zmeny","Load changes")}</button>
  </div>
  <p id="desk-feedback" role="status"></p>
  <div id="documents" hidden></div>
  <div id="workspace">
    <section class="queue" aria-labelledby="queue-heading">
      <div class="section-top">
        <h2 id="queue-heading" tabindex="-1"></h2>
        <button id="export" title="${a("Stiahnu\u0165 preh\u013Ead","Download report")}">${m("download")} CSV</button>
      </div>
      <p id="feedback" role="status"></p>
      <div class="controls">
        <label id="find">${m("search")}<input type="search" id="query" maxlength="60" autocomplete="off" spellcheck="false"
          placeholder="${a("K\xF3d, model, \u017Eiados\u0165","Device, model or ID")}"
          aria-label="${a("H\u013Eada\u0165 v uk\xE1\u017Ekov\xFDch \u017Eiadostiach","Search sample claims")}"></label>
        <select id="filter" aria-label="${a("Stav \u017Eiadosti","Claim status")}">
          <option value="all">${a("V\u0161etky stavy","All statuses")}</option>${qe(bt)}
        </select>
        <select id="activity" hidden aria-label="${a("Typ udalosti","Event type")}">
          <option value="all">${a("V\u0161etky udalosti","All events")}</option>${qe(["file","approve","reject","pay"])}
        </select>
      </div>
      <div id="bulk" hidden></div>
      <div id="rows"></div>
      <div class="pager">
        <p id="matches" role="status"></p>
        <div id="pages" hidden>
          <button id="previous" aria-label="${a("Predo\u0161l\xE1 strana","Previous page")}">${m("back")}</button>
          <button id="next" aria-label="${a("Nasleduj\xFAca strana","Next page")}">${m("next")}</button>
        </div>
      </div>
      <section id="breakdown" hidden></section>
    </section>
    <aside id="detail" aria-labelledby="detail-heading"></aside>
  </div>
  <footer>
    <div><span id="sync" role="status"></span> <button id="retry" hidden>${m("refresh")}${a("Overi\u0165 znovu","Check again")}</button></div>
    <div><button id="all-csv">${m("download")}${a("V\u0161etky \u017Eiadosti","All claims")} \xB7 CSV</button>
    <button id="reset">${a("Nov\xE1 uk\xE1\u017Eka","New demo")}</button></div>
  </footer>
  <p class="fine">${a("Pracujete s vymyslen\xFDmi pr\xEDpadmi. Simulovan\xE9 v\xFDplaty neposielaj\xFA peniaze. Prehliada\u010D uchov\xE1va priebeh a server po pripojen\xED skontroluje oper\xE1cie.","These are fictional cases. Simulated payouts send no money. This browser keeps your progress and the server checks the operations when connected.")}</p>
</div>

<dialog id="entry" aria-labelledby="claim-title">
  <form id="claim">
    ${ce("claim-title",a("\u017Diados\u0165 o odmenu","Claim a reward"))}
    <p class="hint">${a("Vyberte uk\xE1\u017Ekov\xFD k\xF3d. Pri zn\xE1mom zariaden\xED sa model dopln\xED automaticky.","Choose a sample device ID. Known devices fill in their model automatically.")}</p>
    <label>${a("K\xF3d zariadenia","Device ID")}<select id="serial"></select></label>
    <label>${a("Model","Model")}<select id="model">${$.map((e,i)=>`<option value="${i}">${e.name}</option>`).join("")}</select></label>
    <label>${a("\xDAkon","Activity")}<select id="kind">${qe(["start","sale"])}</select></label>
    <div id="sample">
      <div id="sample-art"></div>
      <div><p>${a("Odmena","Reward")}</p><strong id="rate"></strong></div>
    </div>
    <p id="linked" role="status"></p>
    <p id="error" class="error" role="alert"></p>
    <button id="refresh-draft" class="text" type="button" hidden>${m("refresh")}${a("Obnovi\u0165 \xFAdaje a zachova\u0165 formul\xE1r","Reload and keep this draft")}</button>
    <div class="actions">
      <button type="button" class="dismiss">${a("Sp\xE4\u0165","Back")}</button>
      <button class="primary" type="submit">${a("Ulo\u017Ei\u0165 \u017Eiados\u0165","Submit claim")}${m("next")}</button>
    </div>
  </form>
</dialog>
<dialog id="guide" aria-labelledby="guide-title">
  ${ce("guide-title",a("Dva doklady, jedna v\xFDplata","Two receipts, one payout"))}
  <p class="hint">${a("V novej uk\xE1\u017Eke spracujte predaj a spustenie zariadenia MX-1011. V\u0161etky \xFAdaje s\xFA vymyslen\xE9.","In a fresh demo, work through a sale and commissioning for MX-1011. All data is fictional.")}</p>
  <ol>
    <li><b>${a("Opravte prepis","Correct the draft")}</b>
      <p>${a("Pri D-2611 kliknite na Pou\u017Ei\u0165 ved\u013Ea k\xF3du a odmeny alebo vyberte hodnoty pod\u013Ea dokladu. Skontrolujte podanie a podajte \u017Eiados\u0165.","On D-2611 choose Use beside the device ID and reward, or select the values from the receipt. Review and file the claim.")}</p>
    </li>
    <li><b>${a("Odde\u013Ete oba \xFAkony","Distinguish both activities")}</b>
      <p>${a("Schv\xE1\u013Ete predaj. Na \u010Fal\u0161om doklade D-2612 opravte \xFAkon na spustenie a prevezmite odmenu. Aj t\xFAto \u017Eiados\u0165 podajte a schv\xE1\u013Ete.","Approve the sale. On the next receipt D-2612 change the activity to commissioning and copy the reward. File and approve this claim too.")}</p>
    </li>
    <li><b>${a("Pripravte v\xFDplatu","Prepare a payout")}</b>
      <p>${a("Dole zvo\u013Ete Pripravi\u0165 v\xFDplatu. Skontrolujte v\xFDber dvoch \u017Eiadost\xED za 255 \u20AC a potvr\u010Fte simul\xE1ciu.","Choose Prepare payout at the bottom. Review the two selected claims for \u20AC255 and confirm the simulation.")}</p>
    </li>
    <li><b>${a("Skontrolujte polo\u017Eky","Reconcile the entries")}</b>
      <p>${a("Vo v\xFDplate M-002 zvo\u013Ete Porovna\u0165 v\xFDpis a vysk\xFA\u0161ajte chybn\xFA k\xF3piu. Opravte oba riadky a stiahnite si porovnanie do CSV.","From payout M-002 choose Reconcile statement and try a faulty copy. Repair both entries and download the comparison CSV.")}</p>
    </li>
  </ol>
  <div class="actions">
    <button class="dismiss primary">${a("Sp\xE4\u0165 k uk\xE1\u017Eke","Return to demo")}</button>
  </div>
</dialog>
<dialog id="filing" aria-labelledby="filing-title">
  ${ce("filing-title",a("Skontrolujte podanie","Review filing"))}
  <div id="filing-body"></div>
  <p class="hint">${a("Do denn\xEDka pribudne \u017Eiados\u0165 na kontrolu. Doklad aj opravy prepisu s\xFA iba s\xFA\u010Das\u0165ou uk\xE1\u017Eky.","The claim will be filed for review. The receipt and draft edits are for this exercise only.")}</p>
  <p class="error" role="alert"></p>
  <div class="actions">
    <button class="dismiss">${a("Sp\xE4\u0165 k dokladu","Back to receipt")}</button>
    <button id="confirm-file" class="primary">${a("Poda\u0165 \u017Eiados\u0165","File claim")}</button>
  </div>
</dialog>
<dialog id="decision" aria-labelledby="decision-title">
  ${ce("decision-title","")}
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
  ${ce("restart-title",a("Za\u010Da\u0165 odznova?","Start over?"))}
  <p>${a("P\xF4vodn\xE9 uk\xE1\u017Ekov\xE9 pr\xEDpady nahradia zmeny v tomto prehliada\u010Di. Pred potvrden\xEDm si m\xF4\u017Eete stiahnu\u0165 CSV.","The original sample cases will replace changes in this browser. You can save the CSV before confirming.")}</p>
  <p class="error" role="alert"></p>
  <div class="actions">
    <button class="dismiss">${a("Sp\xE4\u0165","Back")}</button>
    <button id="backup">${m("download")} CSV</button>
    <button id="yes" class="primary">${a("Obnovi\u0165","Reset demo")}</button>
  </div>
</dialog>
<section id="paper"></section>`}function vt(e,i,t){return bt.map(o=>{let n=e.claims.filter(s=>s.status===o).length;return`<button class="metric ${o}" data-filter="${o}" aria-pressed="${t===o}">
      <span>${o==="approved"?a("Na v\xFDplatu","Available"):h[o]} <em>(${n})</em></span>
      <strong>${k(i[o])}</strong>
    </button>`}).join("")}function Ne(e,i,t,o,n=""){let s=t===e;return`<th role="columnheader" scope="col" class="${n}" ${s?'aria-sort="'+(o===1?"ascending":"descending")+'"':""}>
    <button data-sort="${e}">${i}${m(s?o===1?"up":"down":"sort",14)}</button>
  </th>`}function xt(e,i){let{role:t,selected:o,focused:n,sort:s,order:l}=i,c=t==="review"||t==="cash";return`<table class="cases ${c?"multi":""}" aria-labelledby="queue-heading" role="table">
    <thead role="rowgroup"><tr role="row">
      ${c?`<th role="columnheader" scope="col" class="pick"><label><input id="select-page" type="checkbox" aria-label="${a("Vybra\u0165 cel\xFA stranu","Select this page")}"></label></th>`:""}
      ${Ne("id",a("\u017Diados\u0165","Claim"),s,l,"identity")}
      <th role="columnheader" scope="col" class="activity">${a("\xDAkon","Activity")}</th>
      <th role="columnheader" scope="col" class="stage">${a("Stav","Status")}</th>
      ${Ne("amount",a("Odmena","Reward"),s,l,"amount")}
    </tr></thead>
    <tbody role="rowgroup">${e.map(p=>`<tr role="row" data-row="${p.id}" class="${n===p.id?"current":""}">
      ${c?`<td role="cell" class="pick"><label><input type="checkbox" name="${t==="cash"?"payment":"review"}" value="${p.id}" aria-label="${a("Vybra\u0165 \u017Eiados\u0165","Select claim")} ${y(p.id)}" ${o.has(p.id)?"checked":""}></label></td>`:""}
      <th scope="row" role="rowheader" class="identity">
        <button data-see="${p.id}" aria-current="${n===p.id}" aria-controls="detail">
          <span>${$[p.model].name}</span>
          <small>${y(p.id)} \xB7 MX-${p.serial}</small>
        </button>
      </th>
      <td class="activity" role="cell">${h[p.kind]}</td>
      <td class="stage" role="cell">${fi(p.status)}</td>
      <td class="amount" role="cell">${k(p.amount)}</td>
    </tr>`).join("")}</tbody>
  </table>`}var gi=e=>e===0?"\u2014":(e>0?"+":"\u2212")+k(Math.abs(e));function yt(e,i){return`<table class="journal" aria-labelledby="queue-heading" role="table">
    <thead role="rowgroup"><tr role="row">
      ${Ne("id",a("Udalos\u0165","Event"),i.sort,i.order,"identity")}
      <th scope="col" role="columnheader" class="activity">${a("Doklad","Reference")}</th>
      <th scope="col" role="columnheader" class="change">${a("Zmena","Change")}</th>
      <th scope="col" role="columnheader" class="amount">${a("Zostatok","Available")}</th>
    </tr></thead>
    <tbody role="rowgroup">${e.map(t=>`<tr role="row" data-row="${t.number}" class="${t.number===i.focused?"current":""}">
      <th scope="row" role="rowheader" class="identity">
        <button data-event="${t.number}" aria-controls="detail" aria-current="${t.number===i.focused}">
          <span>${h[t.action]}</span><small>${y(t.number)}</small>
        </button>
      </th>
      <td role="cell" class="activity">${t.payout?R(t.payout):y(t.ids[0])}</td>
      <td role="cell" class="change">${gi(t.delta)}</td>
      <td role="cell" class="amount">${k(t.after)}</td>
    </tr>`).join("")}</tbody>
  </table>`}function kt(e,i,t){let o=e.reduce((p,g)=>p+g.amount,0),n=i==="review",s=!e.length||!n&&o<Q,l=n?a("Rozhodn\xFA\u0165 o v\xFDbere","Review selection"):a("Pripravi\u0165 v\xFDplatu","Prepare payout"),c=o>0&&o<Q&&!n;return`<div class="bulk-title">
      <strong>${e.length?a("Vo v\xFDbere","Selected")+" "+e.length+" \xB7 "+k(o):l}</strong>
      <small>${n?a("Vyberte \u017Eiadosti na spolo\u010Dn\xE9 rozhodnutie.","Select claims to review together."):c?a("Do minima ch\xFDba ","Short of the minimum by ")+k(Q-o):a("Minimum na v\xFDplatu ","Minimum payout ")+k(Q)}</small>
      ${e.length>t?`<small class="attention">${a("Mimo tejto strany","Off this page")} \xB7 ${e.length-t}</small>`:""}
    </div>
    <div class="bulk-actions">
      ${e.length?`<button id="clear" class="text">${a("Zru\u0161i\u0165 v\xFDber","Clear")}</button>`:""}
      ${n?`<button data-action="reject" class="reject" ${s?"disabled":""}>${a("Zamietnu\u0165","Reject")}</button>`:""}
      <button data-action="${n?"approve":"pay"}" class="primary" ${n?"":'id="pay"'} ${s?"disabled":""}>
        ${n?a("Schv\xE1li\u0165","Approve"):a("Skontrolova\u0165","Review")} ${m("next")}
      </button>
    </div>`}var wt=()=>`<button id="return" class="text">${m("back")}${a("Sp\xE4\u0165 na zoznam","Back to list")}</button>`,Ie=e=>`<h2 id="detail-heading" tabindex="-1">${e}</h2>`;function $t(e,i){let t=i?a("Sk\xFAste in\xFD k\xF3d alebo zru\u0161te filter.","Try another ID or clear the filter."):e==="cash"?a("Najprv schv\xE1\u013Ete \u017Eiados\u0165 v \u010Dasti Kontrola.","Approve a claim in Review to make it available here."):a("Nov\xE9 \u017Eiadosti pod\xE1va partner v \u010Dasti \u017Diadosti.","New claims can be filed under Claims.");return`${Ie(a("Zoznam je pr\xE1zdny","Nothing to show"))}<p>${t}</p>`}function zt(e,i,t,o,n){let s=se(e,t.serial),l=i.filter(p=>p.ids.includes(t.id)),c=["sale","start"].map(p=>{let g=s[p],w=!g||g.status==="rejected";return`<div class="link-line">
      <div>
        <strong>${h[p]}</strong>
        ${g?`<small>${y(g.id)} \xB7 ${h[g.status]}</small>`:`<small>${a("Bez \u017Eiadosti","Unclaimed")}</small>`}
      </div>
      ${w&&o==="partner"?`<button class="text" data-create="${p}" data-device="${t.serial}" aria-label="${g?a("Poda\u0165 znovu","Reapply"):a("Po\u017Eiada\u0165","Claim")} \xB7 ${h[p]}">
          ${g?a("Poda\u0165 znovu","Reapply"):a("Po\u017Eiada\u0165","Claim")}${m("add",15)}
        </button>`:g&&g.id!==t.id?`<button class="text" data-jump="${g.id}">${y(g.id)}${m("view",15)}</button>`:`<b>${k($[t.model][p])}</b>`}
    </div>`}).join("");return`
    <div class="side-head">${Ie(n?h[n.action]+" "+y(n.number):a("Karta zariadenia","Device record"))}
      ${n?`<p>${a("\u017Diados\u0165","Claim")} ${y(t.id)} \xB7 ${k(n.amount)}</p>`:""}
    </div>
    <div class="model-art">${le(t.model)}</div>
    <div class="model-name"><h3>${$[t.model].name}</h3><span>MX-${t.serial}</span></div>
    ${n?`<p class="side-label">${a("Aktu\xE1lny stav zariadenia","Current device status")}</p>`:""}
    <div class="pair">${c}</div>
    <h3 class="timeline-label">${a("Priebeh \u017Eiadosti","Claim history")} ${y(t.id)}</h3>
    <ol class="timeline">${l.map(p=>`<li>
      <span>${y(p.number)}</span>${h[p.action]}
      ${p.payout?`<button data-statement="${p.payout}" class="text">${R(p.payout)}${m("view",14)}</button>`:""}
    </li>`).join("")}</ol>
    ${n?`<button class="text" data-jump="${t.id}">${a("Otvori\u0165 \u017Eiados\u0165","Open claim")} ${m("view",15)}</button>`:""}
    ${wt()}`}function Be(e,i){return`<dl class="balances">
    <div><dt>${a("Zostatok pred","Available before")}</dt><dd>${k(e)}</dd></div>
    <div><dt>${a("Zostatok po","Available after")}</dt><dd>${k(i)}</dd></div>
  </dl>`}function jt(e){return`
    <div class="side-head">
      ${Ie(a("V\xFDplata ","Payout ")+R(e.payout))}
      <p>${a("Simul\xE1cia","Simulation")} \xB7 ${a("Udalos\u0165","Event")} ${y(e.event)}</p>
    </div>
    <strong class="statement-total">${k(e.total)}</strong>
    ${Be(e.before,e.after)}
    <button class="balance-link" data-balance="${e.payout}">${m("compare")}${a("Porovna\u0165 v\xFDpis","Reconcile statement")}</button>
    <h3 class="timeline-label">${a("Polo\u017Eky v\xFDplaty","Payout items")} \xB7 ${e.items.length}</h3>
    <ul class="items">${e.items.map(({claim:i,approvedAt:t})=>`<li>
      <button class="text" data-jump="${i.id}">${y(i.id)} \xB7 ${$[i.model].name}${m("view",14)}</button>
      <b>${k(i.amount)}</b>
      <small>MX-${i.serial} \xB7 ${h[i.kind]} \xB7 ${a("Schv\xE1lenie","Approved at")} ${y(t)}</small>
    </li>`).join("")}</ul>
    <div class="statement-actions">
      <button id="print">${m("print")}${a("Tla\u010Di\u0165","Print")}</button>
      <button id="batch-csv">${m("download")} CSV</button>
    </div>
    <p class="fine">${a("Uk\xE1\u017Ekov\xFD v\xFDpis bez prevodu pe\u0148az\xED.","Sample statement. No funds transferred.")}</p>
    ${wt()}`}var St={approve:a("Schv\xE1li\u0165 v\xFDber","Approve selection"),reject:a("Zamietnu\u0165 v\xFDber","Reject selection"),pay:a("Simulova\u0165 v\xFDplatu","Simulate payout")};function Mt(e){let{action:i,claims:t,total:o,before:n,after:s}=e;return{title:i==="pay"?a("Kontrola v\xFDplaty","Check payout"):h[i],summary:a("Po\u010Det \u017Eiadost\xED ","Claims ")+t.length+" \xB7 "+k(o),rows:`<ul class="items">${t.map(l=>`<li>
      <strong>${y(l.id)} \xB7 ${$[l.model].name}</strong>
      <b>${k(l.amount)}</b>
      <small>MX-${l.serial} \xB7 ${h[l.kind]}</small>
    </li>`).join("")}</ul>`,totals:Be(n,s)+`<p class="hint">${i==="pay"?a("Uk\xE1\u017Eka vytvor\xED v\xFDpis bez skuto\u010Dn\xE9ho prevodu.","The demo creates a statement without transferring money."):i==="reject"?a("\u017Diadosti zostan\xFA v denn\xEDku. Partner m\xF4\u017Ee po\u017Eiada\u0165 znova.","Claims stay in the journal. The partner may submit another claim."):a("Schv\xE1len\xE9 polo\u017Eky bud\xFA dostupn\xE9 na v\xFDplatu.","Approved items become available for payout.")}</p>`}}function Ct(e){let{count:i,total:t,sale:o,start:n}=e,s=t?o.total/t*100:0;return`<h3>${a("V\xFDplaty pod\u013Ea \xFAkonu","Payouts by activity")}</h3>
    <p>${a("Cel\xE9 v\xFDplaty vo filtri","Matching payouts in full")} \xB7 ${i}</p>
    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="8" fill="#466992"/>
      <rect width="${s}" height="8" fill="#07644b"/>
    </svg>
    <dl>
      <div><dt>${h.sale} <span>(${o.count})</span></dt><dd>${k(o.total)}</dd></div>
      <div><dt>${h.start} <span>(${n.count})</span></dt><dd>${k(n.total)}</dd></div>
      <div><dt>${a("Spolu","Total")}</dt><dd>${k(t)}</dd></div>
    </dl>`}function Ue(e){return`<div class="paper-top"><strong>Montio</strong><span>Teplomont Demo \xB7 ${a("Cvi\u010Dn\xFD v\xFDpis","Practice statement")}</span></div>
    <h2>${a("V\xFDplata odmien","Rewards payout")} ${R(e.payout)}</h2>
    <p>${a("Udalos\u0165","Event")} ${y(e.event)} \xB7 ${a("Po\u010Det polo\u017Eiek","Items")} ${e.items.length}</p>
    ${Be(e.before,e.after)}
    <table>
      <thead>
      ${e.items.length>14?`<tr><th colspan="5" class="carry">Montio \xB7 ${a("Uk\xE1\u017Ekov\xE1 v\xFDplata","Demo payout")} ${R(e.payout)} \xB7 ${a("Udalos\u0165","Event")} ${y(e.event)}</th></tr>`:""}
      <tr>
        <th>${a("\u017Diados\u0165","Claim")}</th><th>${a("Zariadenie","Device")}</th><th>${a("\xDAkon","Activity")}</th>
        <th>${a("Schv\xE1lenie","Approval")}</th><th class="amount">${a("Suma","Amount")}</th>
      </tr></thead>
      <tbody>${e.items.map(({claim:i,approvedAt:t})=>`<tr>
        <td>${y(i.id)}</td><td>${$[i.model].name} \xB7 MX-${i.serial}</td>
        <td>${h[i.kind]}</td><td>${y(t)}</td><td class="amount">${k(i.amount)}</td>
      </tr>`).join("")}</tbody>
    </table>
    <div class="print-total"><strong>${a("Spolu","Total")} ${k(e.total)}</strong>
      <p>${a("Vymyslen\xE9 \xFAdaje. V uk\xE1\u017Eke sa neposielaj\xFA peniaze.","Fictional data. No funds transferred.")}</p>
    </div>`}var Pt={ok:a("Zhoda","Matched"),repeated:a("Opakovan\xFD riadok","Repeated entry"),missing:a("Ch\xFDba v k\xF3pii","Missing in copy"),amount:a("In\xE1 suma","Amount differs"),extra:a("Navy\u0161e","Unexpected")},At=e=>(e>0?"+":"")+k(e),Ke=a("Denn\xEDk","Journal"),Ze=a("K\xF3pia v\xFDpisu","Statement copy"),_e=a("Rozdiel","Difference");function bi(e){let{item:i,id:t,status:o,copies:n}=e,s=i?.claim,l=o==="ok",c=a("Opravi\u0165","Repair"),p=(l?m("check",16):m("issue",16))+Pt[o];return`<li class="pair-row ${l?"":"problem"}">
    <div class="pair-item">
      ${s?`<button data-jump="${t}" class="text">${y(t)} \xB7 MX-${s.serial}${m("view",14)}</button>
          <p>${$[s.model].name} \xB7 ${h[s.kind]}</p>
          <small>${a("Schv\xE1lenie","Approval")} ${y(i.approvedAt)}</small>`:`<b>${y(t)}</b>`}
    </div>
    <div class="pair-amount">
      <small>${Ke}</small>
      <b>${s?k(s.amount):"\u2014"}</b>
    </div>
    <div class="pair-amount">
      <small>${Ze}</small>
      ${n.length?n.map(g=>`<span><i>${String(g.position).padStart(2,"0")}</i> ${k(g.amount)}</span>`).join(""):"\u2014"}
    </div>
    <div class="pair-amount">
      <small>${_e}</small>
      <b>${At(e.variance)}</b>
    </div>
    <div class="pair-outcome">
      <span>${p}</span>
      ${l?"":`<button data-repair="${t}" aria-label="${c} ${y(t)} \xB7 ${Pt[o]}">${m("transfer",15)}${c}</button>`}
    </div>
  </li>`}function hi(e,i){let{balanced:t,difference:o,issues:n,total:s,closing:l}=i,c=a("Nezhody","Exceptions");return`<section class="pair-totals" aria-labelledby="pair-status">
    <div class="check-title">
      <p>${R(e.payout)} \xB7 ${a("Udalos\u0165","Event")} ${y(e.event)}</p>
      <h3 id="pair-status" tabindex="-1">${t?m("check",22)+a("V\xFDpis s\xFAhlas\xED","Reconciled"):m("issue",22)+c+" \xB7 "+n.length}</h3>
      <dl class="check-math">
        <div><dt>${Ke}</dt><dd>${k(e.total)}</dd></div>
        <div><dt>${Ze}</dt><dd>${k(s)}</dd></div>
        <div><dt>${_e}</dt><dd>${At(o)}</dd></div>
      </dl>
      <p class="pair-explain">${t?a("Ka\u017Ed\xE1 polo\u017Eka m\xE1 jednu zhodu. S\xFAhlas\xED aj zostatok po v\xFDplate.","Every item matches once. The closing balance also agrees."):o===0?a("S\xFA\u010Dty sa rovnaj\xFA, ale polo\u017Eky sa l\xED\u0161ia. Skontrolujte \u010D\xEDsla \u017Eiadost\xED.","Totals match but the entries differ. Check the claim IDs."):a("Skontrolujte polo\u017Eky s rozdielom. Ka\u017Ed\xFA oprav\xEDte pod\u013Ea denn\xEDka.","Review each discrepancy. Repair each entry from the journal.")}</p>
    </div>
    <div class="check-foot">
      <h3>${a("Schv\xE1len\xE9 odmeny","Approved rewards")}</h3>
      <dl class="check-math">
        <div><dt>${a("Pred v\xFDplatou","Before payout")}</dt><dd>${k(e.before)}</dd></div>
        <div><dt>${a("Po odpo\u010D\xEDtan\xED k\xF3pie","After deducting copy")}</dt><dd>${k(l)}</dd></div>
        <div><dt>${a("Zostatok v denn\xEDku","Journal balance")}</dt><dd>${k(e.after)}</dd></div>
      </dl>
      <button class="primary" id="comparison-csv">${m("download")}${a("Porovnanie","Comparison")} \xB7 CSV</button>
      <button class="text" data-statement="${e.payout}">${a("P\xF4vodn\xFD v\xFDpis","Original statement")} ${R(e.payout)}${m("view",15)}</button>
    </div>
  </section>`}function Tt(e,i,t,o,n){let s=i.payout,l=o?t.issues:t.rows,c=8,p=n*c,g=Math.ceil(l.length/c),w=g>1?`<div class="pair-pages">
      <span>${p+1}\u2013${Math.min(p+c,l.length)} / ${l.length}</span>
      <button data-turn="-1" ${n?"":"disabled"} aria-label="${a("Predo\u0161l\xE9 polo\u017Eky","Previous entries")}">${m("back")}</button>
      <button data-turn="1" ${n+1===g?"disabled":""} aria-label="${a("\u010Eal\u0161ie polo\u017Eky","Next entries")}">${m("next")}</button>
    </div>`:"";return`<div class="pair-toolbar">
    <label for="pair-select">${a("V\xFDplata","Payout")}</label>
    <select id="pair-select">
      ${e.map(v=>`<option value="${v.payout}"${s===v.payout?" selected":""}>${R(v.payout)} \xB7 ${k(v.total)}</option>`).join("")}
    </select>
    <div class="pair-exercise">
      <button id="practice" ${t.balanced?"":"disabled"}>${m("issue")}${a("Vysk\xFA\u0161a\u0165 chybn\xFA k\xF3piu","Try a faulty copy")}</button>
      <button id="restore-copy" ${t.balanced?"disabled":""}>${m("refresh")}${a("Obnovi\u0165 k\xF3piu","Restore copy")}</button>
    </div>
  </div>
  <div class="pair-grid">
    <div class="pair-report">
      <div class="report-heading">
        <h2 tabindex="-1" id="desk-heading">${a("Kontrola polo\u017Eiek","Item comparison")} \xB7 ${l.length}</h2>
        <label><input id="problems" type="checkbox" ${o?"checked":""} ${t.issues.length?"":"disabled"}/> ${a("Len nezhody","Only exceptions")}</label>
      </div>
      <p class="pair-tip">${a("K\xF3pia je cvi\u010Dn\xFD prepis v\xFDpisu. Siv\xE9 \u010D\xEDsla ozna\u010Duj\xFA riadky k\xF3pie. Opravy nezmenia denn\xEDk ani v\xFDplatu.","The copy is a practice transcript. Grey numbers identify copy lines. Repairs leave the journal and payout untouched.")}</p>
      ${w}
      <div class="pair-columns" aria-hidden="true">
        <div>${a("\u017Diados\u0165","Claim")}</div><div>${Ke}</div><div>${Ze}</div>
        <div>${_e}</div><div>${a("Kontrola","Check")}</div>
      </div>
      <ol>${l.slice(p,p+c).map(bi).join("")}</ol>
      ${w}
    </div>
    ${hi(i,t)}
  </div>`}var te=["serial","model","kind","amount"];function de(e,i,t,o,n={}){let s=Object.freeze({serial:i,model:t,kind:o,amount:$[t][o]});return Object.freeze({ref:"D-"+e,paper:s,draft:Object.freeze({...s,...n})})}var V=Object.freeze([de(2611,1011,2,"sale",{serial:1002,amount:11e3}),de(2612,1011,2,"start",{kind:"sale",amount:14500}),de(2613,1012,3,"sale",{model:0}),de(2614,1013,1,"start"),de(2615,1003,1,"sale"),de(2616,1001,1,"start")]);function K(e,i,t){let o=i.paper,n=se(e,t.serial),s=n[t.kind],l=s&&s.status!=="rejected"?s:void 0,c=n[t.kind==="sale"?"start":"sale"],p=n.model!==void 0&&n.model!==t.model,g=te.filter(x=>o[x]!==t[x]),w=e.claims.filter(x=>x.serial===o.serial&&x.model===o.model&&x.kind===o.kind),v=w.at(-1),b=v?.status==="rejected"?void 0:v;return{differences:g,conflict:p,duplicate:l,device:n,alternate:c,history:w,latest:v,active:b,canFile:g.length===0&&!p&&!l}}function Vt(e,i){let{latest:t}=K(e,i,i.paper);return{...t?i.paper:i.draft}}function Lt(e,i,t){if(!V.includes(i))throw Error("fields");let o=K(H(e),i,t);if(o.differences.length)throw Error("fields");if(o.conflict)throw Error("model");if(o.duplicate)throw Error("duplicate");let{serial:n,model:s,kind:l}=i.paper,c={type:"file",serial:n,model:s,kind:l};return U(H([...e,c])),c}function je(e){return V.flatMap(i=>{let{active:t}=K(e,i,i.paper);return t?.status==="approved"?[t]:[]})}function Fe(e,i){let{history:t}=K(e,i,i.paper),o=new Map(t.map(s=>[s.id,s])),{journal:n}=U(e);return n.flatMap(s=>s.ids.flatMap(l=>{let c=o.get(l);return c?[{event:s,claim:c}]:[]}))}function Rt(e,i){return["sample_reference;match_rule;device;model;activity;claim;claim_cents;event;action;payout;event_approved_before_cents;event_approved_after_cents",...Fe(e,i).map(({event:t,claim:o})=>[i.ref,"serial_model_activity","MX-"+o.serial,$[o.model].name,o.kind,o.id,o.amount,t.number,t.action,t.payout||"",t.before,t.after].join(";")),""].join(`\r
`)}function Xe(e,i=!1){let t=e.items.map(({claim:o})=>({id:o.id,amount:o.amount}));return i&&(t.length===1?t[0].amount-=100:t[1].id=t[0].id),t}function Se(e,i){let t=new Map(e.items.map(v=>[v.claim.id,v])),o=new Map,n=0;i.forEach(({id:v,amount:b},x)=>{if(!Number.isSafeInteger(v)||v<1||!Number.isSafeInteger(b)||b<0||!Number.isSafeInteger(n+b))throw Error("fields");let C=o.get(v)||[];C.push({position:x+1,amount:b}),o.set(v,C),n+=b});let s=new Set([...t.keys(),...o.keys()]),l=Array.from(s,v=>{let b=t.get(v),x=o.get(v)||[],C=x.reduce((D,B)=>D+B.amount,0),W=C-(b?.claim.amount??0),L=b?x.length?x.length>1?"repeated":W?"amount":"ok":"missing":"extra";return{id:v,item:b,copies:x,amount:C,variance:W,status:L}}),c=l.filter(v=>v.status!=="ok"),p=n-e.total,g=e.before-n,w=!c.length&&p===0&&g===e.after;return{rows:l,issues:c,total:n,difference:p,closing:g,balanced:w}}function Ot(e,i,t){let o=e.items.find(l=>l.claim.id===t),n=i.findIndex(l=>l.id===t),s=i.filter(l=>l.id!==t);if(o){let l=n<0?e.items.indexOf(o):n;s.splice(l,0,{id:t,amount:o.claim.amount})}return s}function Dt(e,i){let t=Se(e,i);return["payout;event;claim;device;approved_event;reference_status;expected_cents;copy_position;copy_cents;copy_balanced;approved_before_cents;approved_after_cents",...t.rows.flatMap(({id:o,item:n,status:s,copies:l})=>(l.length?l:[void 0]).map((c,p)=>[e.payout,e.event,o,n?"MX-"+n.claim.serial:"",n?.approvedAt??"",s,n&&p===0?n.claim.amount:"",c?.position??"",c?.amount??"",t.balanced,e.before,e.after].join(";"))),""].join(`\r
`)}var Me={serial:a("K\xF3d zariadenia","Device ID"),model:a("Model","Model"),kind:a("\xDAkon","Activity"),amount:a("Odmena","Reward")},me={serial:e=>"MX-"+e,model:e=>$[e].name,kind:e=>h[e],amount:k},vi=e=>(e>0?"+":"")+k(e),xi={serial:[1001,1002,1003,1004,1011,1012,1013],model:$.map((e,i)=>i),kind:["sale","start"],amount:$.flatMap(e=>[e.sale,e.start]).sort((e,i)=>e-i)},Ce=e=>String(e+1).padStart(2,"0"),qt=(e,i,t)=>`<option value="${e}"${t?" selected":""}>${i}</option>`;function Nt(e){return`<button data-mode="cases" aria-pressed="${!e}">${m("papers")}${a("Doklady","Receipts")}</button>
    <button data-mode="batches" aria-pressed="${e}">${m("compare")}${a("P\xE1rovanie v\xFDplat","Reconcile payouts")}</button>`}var Et=e=>e.active?h[e.active.status]:e.latest?h.rejected:e.differences.length?a("Rozdiely","Differences")+" \xB7 "+e.differences.length:e.conflict?a("In\xFD model","Model conflict"):a("Na podanie","Ready to file");function yi(e,i){return`<section class="receipt-list" aria-labelledby="desk-list-heading">
    <div class="pile-title">
      <h2 id="desk-list-heading">${a("Prijat\xE9 doklady","Inbox")}</h2>
      <span>${Ce(e)} / ${Ce(V.length-1)}</span>
    </div>
    <select aria-labelledby="desk-list-heading" id="desk-select">
      ${V.map(({ref:t,paper:o},n)=>qt(n,[t,h[o.kind],Et(i[n])].join(" \xB7 "),e===n)).join("")}
    </select>
    <ol>${V.map(({ref:t,paper:o},n)=>`<li><button data-docket="${n}" aria-current="${n===e}">
        <span class="sample-no">${t}</span><b>${me.serial(o.serial)}</b>
        <span>${h[o.kind]}</span>
        <small>${Et(i[n])}</small>
      </button></li>`).join("")}</ol>
    <p>${a("Prepis je do\u010Dasn\xFD. V denn\xEDku zostan\xFA len potvrden\xE9 \xFAkony.","Drafts are temporary. Only confirmed actions enter the journal.")}</p>
  </section>`}function ki(e,i){return`<section class="source" aria-labelledby="source-name">
    <div class="paper-sheet">
      <div class="receipt-top"><span>Teplomont</span><span>DEMO</span></div>
      <div class="doc-id">
        <h2 id="source-name" tabindex="-1">${a("V\xFDkaz \xFAkonu","Activity receipt")}</h2>
        <strong>${e.ref}</strong>
      </div>
      <div class="receipt-drawing">${le(e.paper.model)}</div>
      <dl class="paper-fields">${te.map((t,o)=>`<div class="${i.differences.includes(t)?"mark-line":""}" id="line-${t}">
          <dt><span>${Ce(o)}</span> ${Me[t]}</dt><dd>${me[t](e.paper[t])}</dd>
        </div>`).join("")}
      </dl>
      <div class="sample-seal"><span>${a("Pr\xEDloha programu odmien","Partner rewards record")}<br/>MONTIO \xB7 ${e.ref}</span><b>${a("VZOR","SAMPLE")}</b></div>
    </div>
  </section>`}function Ht(e){return`<div class="filing-grid">
    <b>${e.ref}</b><span>Teplomont Demo</span>
    ${te.map(i=>`<span>${Me[i]}</span><b>${me[i](e.paper[i])}</b>`).join("")}
  </div>`}function wi(e,i,t,o,n){let s=e.differences.includes(o),l=me[o](t[o]),c=a("Pou\u017Ei\u0165","Use")+" "+l+" \xB7 "+Me[o];return`<div class="draft-line ${s?"wrong-field":""}">
    <label for="draft-${o}"><span>${Ce(n)}</span> ${Me[o]}</label>
    <select id="draft-${o}" data-field="${o}"${s?` aria-invalid="true" aria-describedby="reason-${o}"`:""}>
      ${xi[o].map(p=>qt(p,me[o](p),i[o]===p)).join("")}
    </select>
    ${s?`<button data-copy="${o}" aria-label="${c}" title="${c}">${m("transfer",15)}${a("Pou\u017Ei\u0165","Use")}</button>
       <small id="reason-${o}">${a("Na doklade","Receipt")} \xB7 <b>${l}</b>${o==="amount"?" \xB7 "+vi(i.amount-t.amount):""}</small>`:`<span class="matched">${m("check")}</span>`}
  </div>`}function ue(e){return`<button data-jump="${e.id}" class="text">${y(e.id)} \xB7 ${h[e.status]}${m("view",14)}</button>`}function $i(e,i){let{duplicate:t,alternate:o,device:n,conflict:s,latest:l}=e,c=e.differences.length;return t||s?`<div class="doc-reason conflict">
      ${t?`<p><b>${a("Rovnak\xFD k\xF3d aj \xFAkon","Same device and activity")}</b> \xB7 MX-${i.serial} \xB7 ${h[i.kind]} ${ue(t)}</p>`:""}
      ${s?`<p>MX-${i.serial} ${a("patr\xED modelu","belongs to")} <b>${$[n.model].name}</b>.${t?"":" "+ue(n.cases[0])}</p>`:""}
      <p>${c?a("Tla\u010Didlom Pou\u017Ei\u0165 prenesiete hodnotu z dokladu.","Choose Use to copy a value from the receipt."):a("Na tomto k\xF3de nemo\u017Eno zmeni\u0165 model.","This device ID cannot change models.")}</p>
    </div>`:l?.status==="rejected"&&!c?`<div class="doc-reason"><p>${a("Nov\xE9 podanie ponech\xE1 p\xF4vodn\xE9 zamietnutie v denn\xEDku.","Refiling keeps the original rejection in the journal.")} ${ue(l)}</p></div>`:o?`<div class="doc-reason">
    <p><b>${a("Rovnak\xFD k\xF3d, in\xFD \xFAkon","Same device, different activity")}</b> \xB7 ${h[o.kind]} ${ue(o)}</p>
    <p>${a("Predaj a spustenie sa posudzuj\xFA samostatne.","Sale and commissioning are reviewed separately.")}</p>
  </div>`:`<div class="doc-reason"><p>${c?a("Opravte ozna\u010Den\xE9 polia ru\u010Dne alebo tla\u010Didlom Pou\u017Ei\u0165.","Correct each highlighted field manually or select Use."):a("Odmena zodpoved\xE1 sadzobn\xEDku. Na rovnak\xFD \xFAkon neevidujeme \u017Eiadnu akt\xEDvnu \u017Eiados\u0165.","The rate matches. There is no active claim for this device and activity.")}</p></div>`}function It(e,i){let t=Fe(e,i);if(!t.length)return"";let o=({event:n,claim:s})=>`<li>
      <span>${y(n.number)}</span><b>${h[n.action]}</b>
      ${n.payout?`<button class="text" data-statement="${n.payout}">${R(n.payout)}${m("view",14)}</button>`:`<button class="text" data-jump="${s.id}">${a("\u017Diados\u0165","Claim")} ${y(s.id)}${m("view",14)}</button>`}
    </li>`;return`<div class="desk-history">
    <div class="history-top">
      <h3>${a("Sled rozhodnut\xED","Decision trail")}</h3>
      <button class="text" id="trace-csv">${m("download",16)} ${a("Postup","Trail")} \xB7 CSV</button>
    </div>
    ${t.length>5?`<details>
      <summary>${a("Star\u0161ie udalosti","Earlier events")} \xB7 ${t.length-4}</summary>
      <ol>${t.slice(0,-4).map(o).join("")}</ol>
    </details>`:""}
    <ol>${(t.length>5?t.slice(-4):t).map(o).join("")}</ol>
  </div>`}function zi(e,i,t){let o=t.active,n=o.status==="paid",s=n?e.payments.findIndex(c=>c.ids.includes(o.id))+1:0,l="";return o.status==="waiting"&&(l=`<button data-review="reject" data-write>${a("Zamietnu\u0165","Reject")}</button>
    <button class="primary" data-review="approve" data-write>${m("check")}${a("Schv\xE1li\u0165","Approve")}</button>`),o.status==="approved"&&i===V[0]&&!t.alternate&&(l=`<button data-docket="1" class="paired-case">${a("Doplni\u0165 spustenie","Add commissioning")} \xB7 ${V[1].ref}${m("next")}</button>`),n&&(l=`<button class="primary" data-balance="${s}">${m("compare")}${a("Porovna\u0165 v\xFDpis","Reconcile")} ${R(s)}</button>`),`<div class="review-head">
    <h2 id="desk-heading" tabindex="-1">${a("Zhoda so \u017Eiados\u0165ou","Matching claim")} ${y(o.id)}</h2>
    <b>${h[o.status]}</b>
  </div>
  <div class="linked-data">
    <b>${$[o.model].name} \xB7 MX-${o.serial}</b>
    <span>${h[o.kind]}</span>
    <strong>${k(o.amount)}</strong>
  </div>
  <p class="link-note">${a("Zhoduj\xFA sa k\xF3d, model aj \xFAkon. \u010Eal\u0161iu \u017Eiados\u0165 na rovnak\xFD \xFAkon nemo\u017Eno poda\u0165. Doklad sa neuklad\xE1.","Device, model and activity match. A second claim for this activity is blocked. The receipt is not stored.")}</p>
  ${t.alternate?`<div class="doc-reason"><p>${a("\u010Eal\u0161\xED \xFAkon","Other activity")} \xB7 ${h[t.alternate.kind]} ${ue(t.alternate)}</p></div>`:""}
  ${l?`<div class="receipt-actions">${l}</div>`:""}
  ${It(e,i)}`}function ji(e,i,t,o){let n=t.differences.length,s=t.differences[0];return`<div class="review-head">
    <h2 id="desk-heading" tabindex="-1">${a("Prepis \xFAdajov","Transcription")}</h2>
    <button id="restart-draft" class="text">${m("refresh",15)}${a("Obnovi\u0165 prepis","Reset draft")}</button>
  </div>
  ${n?`<button class="jump-error" data-fix="${s}">${m("issue")}${a("Rozdiely","Differences")} \xB7 ${n} <span>${a("Prv\xFD rozdiel","First difference")}${m("down",14)}</span></button>`:t.conflict?"":`<p class="agrees">${m("check")}${a("V\u0161etky \u0161tyri polia sa zhoduj\xFA","All four fields match")}</p>`}
  <div class="draft-lines">${te.map((l,c)=>wi(t,o,i.paper,l,c)).join("")}</div>
  ${$i(t,o)}
  <div class="receipt-actions"><button class="primary" id="file-paper" data-write ${t.canFile?"":"disabled"}>
    ${t.latest?a("Poda\u0165 znova","File again"):a("Skontrolova\u0165 podanie","Review filing")}${m("next")}
  </button></div>
  ${It(e,i)}`}function Bt(e,i,t){let o=V.map((p,g)=>K(e,p,t[g])),n=V[i],s=o[i],l=je(e),c=l.reduce((p,g)=>p+g.amount,0);return`<div class="receipt-grid">
      ${yi(i,o)}
      ${ki(n,s)}
      <section class="transcription" aria-labelledby="desk-heading">
        ${s.active?zi(e,n,s):ji(e,n,s,t[i])}
      </section>
    </div>
    <div class="desk-step">
      <button data-docket="${(i+1)%V.length}">${i===V.length-1?a("Prv\xFD doklad","First receipt"):a("\u010Eal\u0161\xED doklad","Next receipt")}${m("next")}</button>
      ${l.length?`<div class="transfer-total">
        <p>${a("Schv\xE1len\xE9 pod\u013Ea dokladov","Approved matches")} \xB7 ${l.length} <strong>${k(c)}</strong></p>
        <button id="handoff" class="primary" data-write>${c<Q?a("Doplni\u0165 v\xFDber","Add to selection"):a("Pripravi\u0165 v\xFDplatu","Prepare payout")}${m("batch")}</button>
      </div>`:`<p>${s.active?.status==="paid"?a("Priebeh \u017Eiadosti n\xE1jdete v slede rozhodnut\xED.","Review the claim history in the decision trail."):s.active?.status==="waiting"?a("Schv\xE1len\xE1 \u017Eiados\u0165 bude pripraven\xE1 na v\xFDplatu.","Approval makes this claim available for payout."):a("Podan\xEDm sa \u017Eiados\u0165 zarad\xED na kontrolu.","Filing adds the claim to the review queue.")}</p>`}
    </div>`}function Ut({snapshot:e,file:i,review:t,payout:o,exportCSV:n}){let s=r("#documents"),l=r("#desk-tabs"),c=new URLSearchParams(location.search),p=Number(c.get("case")),g=Number.isInteger(p)&&p>0&&p<=V.length?p-1:0,w=0,v=!1,b=0,x=new Map,C=new Map;function W(){x.clear(),C.clear(),w=g=b=0,v=!1}function L(f,u=!1){r("#desk-feedback").classList.toggle("desk-alert",u),u?r("#desk-feedback").setAttribute("role","alert"):r("#desk-feedback").setAttribute("role","status"),r("#desk-feedback").textContent=f,u&&r("#desk-feedback").scrollIntoView({block:"nearest"})}function D(f="#desk-heading"){let u=r(f);!u||u.disabled||(u.focus({preventScroll:!0}),u.scrollIntoView({block:"nearest"}))}let B=(f,u)=>K(f,u,u.paper).active?u.paper:x.get(u)||Vt(f,u),N=f=>C.get(f.payout)||Xe(f);function S(f){let{book:u,statements:z,locked:j}=e(),A=z[w-1];if(A||(w=b=0),l.innerHTML=Nt(!!w),w){let M=Se(A,N(A));M.issues.length||(v=!1),s.innerHTML=Tt(z,A,M,v,b)}else s.innerHTML=Bt(u,g,V.map(M=>B(u,M)));j&&s.querySelectorAll("[data-write]").forEach(M=>M.disabled=!0),f&&D(f)}function Le(f){s.hidden=l.hidden=!f,L(""),f?S():(s.replaceChildren(),l.replaceChildren())}function Y(f,u){g=f,w=0,L(""),S(u)}function xe(f,u){w=f,b=0,v=!1,L(""),S(u)}function ye(f){x.delete(V[g]),S("#desk-heading"),L(f)}function ot(f,u){let{book:z}=e(),j=V[g],A={...B(z,j),[f]:u};x.set(j,A);let M=K(z,j,A);S("#draft-"+f),L(a("Rozdiely","Differences")+" \xB7 "+M.differences.length+(M.duplicate?" \xB7 "+E.duplicate+" "+y(M.duplicate.id):M.conflict?" \xB7 "+E.model:""))}function ai(f){let u=e().statements[w-1],z=Ot(u,N(u),f);C.set(u.payout,z);let j=Se(u,z).issues,A=j.find(M=>M.id>f)||j[0];S(A?`[data-repair="${A.id}"]`:"#pair-status"),L(j.length?a("Zost\xE1va opravi\u0165","Remaining discrepancies")+" \xB7 "+j.length:a("Polo\u017Eky aj s\xFA\u010Dty k\xF3pie s\xFAhlasia.","Copy entries and totals agree."))}function nt(f,u,z){n(u,z);let j=a("CSV pripraven\xE9","CSV ready"),A="montio-"+u+".csv";f.title=a("Stiahnu\u0165 znova","Download again")+" \xB7 "+A,f.innerHTML=m("check",16)+j,L(j+" \xB7 "+A)}function oi(f,u){let z=e().statements[w-1];if(u.turn)b+=+u.turn,S("#desk-heading"),L(a("Strana","Page")+" "+(b+1));else if(u.repair)ai(+u.repair);else if(f.id==="comparison-csv")nt(f,R(w)+"-comparison",Dt(z,N(z)));else if(f.id==="practice"||f.id==="restore-copy"){let j=f.id==="practice";C.set(z.payout,Xe(z,j)),v=!1,b=0,S(j?"#restore-copy":"#practice"),L(j?a("Cvi\u010Dn\xE1 k\xF3pia obsahuje nezhody.","Practice copy has discrepancies."):a("K\xF3pia bola obnoven\xE1.","Original copy restored."))}}function ni(f,u){let{book:z,log:j,locked:A}=e(),M=V[g];if(u.docket)Y(+u.docket,f.closest(".receipt-list")===null?"#source-name":`.receipt-list [data-docket="${u.docket}"]`);else if(u.fix)D("#draft-"+u.fix);else if(u.copy&&te.includes(u.copy))ot(u.copy,M.paper[u.copy]);else if(f.id==="restart-draft")x.delete(M),S("#restart-draft"),L(a("Prepis je obnoven\xFD.","Draft reset."));else if(f.id==="trace-csv")nt(f,M.ref+"-matches",Rt(z,M));else if(!A&&u.review){let ee=K(z,M,M.paper).active;ee?.status==="waiting"&&t(u.review,[ee.id])}else if(!A&&f.id==="handoff")o(je(z).map(ee=>ee.id));else if(!A&&f.id==="file-paper")try{let ee=Lt(j,M,B(z,M));r("#filing-body").innerHTML=Ht(M),i(ee)}catch(ee){L(E[ee.message]||E.fallback,!0)}}return l.addEventListener("click",f=>{let u=f.target.closest("button")?.dataset.mode;if(!u)return;let z=`[data-mode="${u}"]`;u==="cases"?Y(g,z):xe(w||e().statements.length,z)}),s.addEventListener("click",f=>{let u=f.target.closest("button");!u||u.disabled||(w?oi(u,u.dataset):ni(u,u.dataset))}),s.addEventListener("change",f=>{let{id:u,dataset:z,value:j,checked:A}=f.target;u==="desk-select"&&Y(+j,"#desk-select"),u==="pair-select"&&xe(+j,"#pair-select"),u==="problems"&&(v=A,b=0,S("#problems")),te.includes(z.field)&&ot(z.field,z.field==="kind"?j:+j)}),{enter:Le,reset:W,focus:D,notify:L,afterDecision:ye,selectBatch(f){w=f,v=!1,b=0},reload(){C.clear(),b=0;let{book:f}=e();for(let u of x.keys())K(f,u,u.paper).active&&x.delete(u)}}}function Je(e){let i=window.frameElement;if(i){let s=function(){let g=i.getBoundingClientRect().top+i.clientTop,w=n?.offsetTop||0,v=n?.height||o.innerHeight,b=Math.max(0,w-g),x=Math.max(0,g+window.innerHeight-w-v),C=window.innerHeight-b-x;return C<100?!1:(e.style.top=b+"px",e.style.bottom=x+"px",e.style.maxHeight=Math.floor(C-24)+"px",e.style.setProperty("--item-height",Math.floor(C*.36)+"px"),C>=Math.min(440,v*.75))};var t=s;let o=window.parent,n=o.visualViewport,l=new AbortController,c={passive:!0,signal:l.signal};for(let g of[window,o,n])g?.addEventListener("resize",s,c),g?.addEventListener("scroll",s,c);e.addEventListener("close",()=>l.abort(),{once:!0}),window.addEventListener("pagehide",g=>{g.persisted||l.abort()},c);let p=document.activeElement;!s()&&p instanceof HTMLButtonElement&&(p.scrollIntoView({block:"center",behavior:"instant"}),s())}e.showModal(),e.scrollTop=0,e.querySelector("h2").focus({preventScroll:!0})}var Ft=r("#app");Ft.innerHTML=ht();var q=ft(Si),ne=8,Xt=r("#rows"),J=e=>({role:e,page:0,query:"",filter:"all",activity:"all",sort:"id",order:-1,focused:0,selected:new Set}),Kt=new URLSearchParams(location.search).get("view"),d=J(Kt==="documents"?Kt:"partner"),F=[],O,ge,ve,Jt,Z,I,_,Ge=0,Pe=!0,fe=!1,re=null,G=Ut({snapshot:()=>({book:O,statements:ve,log:q.value.log,locked:X()}),file:e=>Te("#filing",{operation:e}),review:ti,payout(e){F=[],d=J("cash"),d.selected=new Set(e),T(e[0]),r("#queue-heading").focus()},exportCSV:he});function et(){O=H(q.value.log),{journal:ge,statements:ve,values:Jt}=U(O)}function X(){return q.value.stale||q.value.invalid}function Ye(e){return E[e.message]||E.fallback}function Si(){be();let e=document.querySelector("dialog[open] .error");e&&(e.textContent=E.stale),ie()}function be(){let{stale:e,invalid:i,volatile:t}=q.value;r("#warning").hidden=!(e||i||t),r("#warning p").textContent=e?E.stale:i?E.invalid:t?E.volatile:"",r("#refresh").hidden=!e,r("#refresh-draft").hidden=!e,r("#reset").disabled=r("#yes").disabled=!!e,r("#confirm").disabled=r("#confirm-file").disabled=!!X(),X()&&(r("#claim [type=submit]").disabled=!0),r("#new").disabled=!!X();for(let o of ae("[data-create]"))o.disabled=!!X();if(X())for(let o of ae("[data-action], [data-write]"))o.disabled=!0}async function ie(){let e=++Ge,i=r("#sync"),t=Pe&&navigator.onLine,o=r("#network");if(o.textContent=t?"Online":"Offline",o.disabled=!navigator.onLine,o.dataset.online=String(t),o.setAttribute("aria-label",navigator.onLine?Pe?a("Online \xB7 Simulova\u0165 odpojenie","Online \xB7 Simulate offline mode"):a("Offline \xB7 Obnovi\u0165 spojenie","Offline \xB7 Reconnect"):a("Offline \xB7 Prehliada\u010D je bez pripojenia","Offline \xB7 Your browser has no connection")),r("#retry").hidden=!0,i.dataset.state="local",X()){i.textContent=a("Overenie je pozastaven\xE9.","Verification paused.");return}if(!t){i.textContent=a("Pracujete lok\xE1lne. Po pripojen\xED sa priebeh over\xED.","Working locally. Reconnect to check the journal.");return}i.textContent=a("Overujem denn\xEDk\u2026","Checking journal\u2026");try{let n=await gt(q.value.log,AbortSignal.timeout(6e3));if(Ge!==e)return;i.dataset.state="ok",i.textContent=a("Server overil denn\xEDk","Journal verified by server")+" \xB7 "+a("udalosti","events")+" "+n}catch(n){if(Ge!==e)return;i.dataset.state="error",i.textContent=n.message==="mismatch"||n.message==="rejected"?a("Server nepotvrdil tento priebeh. Skontrolujte denn\xEDk.","The server could not confirm these records. Check the journal."):a("Miestna uk\xE1\u017Eka. Overenie je nedostupn\xE9.","Local demo. Verification unavailable."),r("#retry").hidden=!1}}var We=e=>String(e).normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g,""),Zt=e=>[y(e.id),"MX-"+e.serial,$[e.model].name,h[e.kind],h[e.status]],pe=e=>e.number||e.id,Mi=()=>d.role==="audit"?ge:O.claims,Gt=()=>d.role==="audit"?'[data-event="'+d.focused+'"]':'[data-see="'+d.focused+'"]',Wt=()=>O.claims.filter(e=>d.selected.has(e.id));function Ci(){let e=We(d.query);return Mi().filter(i=>{if(d.role==="audit"){if(d.activity!=="all"&&i.action!==d.activity)return!1;let o=[y(i.number),h[i.action],i.payout?R(i.payout):"",...i.ids.flatMap(n=>Zt(O.claims[n-1]))];return!e||o.some(n=>We(n).includes(e))}let t=d.role==="cash"?"approved":d.role==="review"?"waiting":d.filter;return t!=="all"&&i.status!==t?!1:!e||Zt(i).some(o=>We(o).includes(e))}).sort((i,t)=>d.order*((d.sort==="amount"?i.amount-t.amount:0)||pe(i)-pe(t)))}function _t(e,i=!1){d.focused=e;for(let t of ae("[data-row]")){let o=+t.dataset.row===e;t.classList.toggle("current",o),t.querySelector("button").setAttribute("aria-current",String(o))}Yt(),i&&it()}function Yt(){let e=r("#detail");if(_=null,!d.focused){e.innerHTML=$t(d.role,d.query||d.filter!=="all"||d.activity!=="all");return}let i=d.role==="audit"?ge[d.focused-1]:null;if(i?.payout)_=ve[i.payout-1],e.innerHTML=jt(_);else{let t=O.claims[(i?.ids[0]||d.focused)-1];e.innerHTML=zt(O,ge,t,d.role,i)}F.length&&(r("#return").innerHTML=m("back")+a("Sp\xE4\u0165 na predo\u0161l\xFD v\xFDber","Back to previous selection")),be()}function tt(){let e=["review","cash"].includes(d.role),i=Wt();if(r("#bulk").hidden=!e||!(I.length||i.length),!e){r("#bulk").replaceChildren();return}let t=0;for(let n of ae(".pick input[value]"))n.checked=d.selected.has(+n.value),n.checked&&t++;let o=r("#select-page");o&&(o.checked=t===Z.length,o.indeterminate=!!t&&t<Z.length),r("#bulk").innerHTML=kt(i,d.role,t),be()}function Ae(e){r("#feedback").textContent=e}function T(e=0){Ae("");let{role:i,query:t,filter:o,activity:n}=d;document.title="Montio \xB7 "+He[i],r("h1").textContent=He[i];for(let b of ae("[data-role]"))b.setAttribute("aria-pressed",String(b.dataset.role===i));r("#new").hidden=i!=="partner",r("#go-paid").hidden=i!=="cash";let s=i==="documents";if(r("#workspace").hidden=r(".metrics").hidden=s,r("#guide-button").hidden=!s,G.enter(s),s){_=null,be();return}if(r(".metrics").innerHTML=vt(O,Jt,i==="partner"?o:null),r("#filter").hidden=i!=="partner",r("#activity").hidden=i!=="audit",r("#filter").value=o,r("#activity").value=n,r("#query").value!==t&&(r("#query").value=t),r("#query").placeholder=i==="audit"?a("Doklad, udalos\u0165, k\xF3d","Reference, event or ID"):a("K\xF3d, model, \u017Eiados\u0165","Device, model or ID"),r("#query").setAttribute("aria-label",r("#query").placeholder),r("#queue-heading").textContent={partner:a("Zoznam \u017Eiadost\xED","Claims"),review:a("Na pos\xFAdenie","Awaiting review"),cash:a("Schv\xE1len\xE9 \u017Eiadosti","Approved claims"),audit:a("Zmeny zostatku","Balance activity")}[i],I=Ci(),e){let b=I.findIndex(x=>pe(x)===e);b>=0&&(d.page=Math.floor(b/ne),d.focused=e)}d.page=Math.min(d.page,Math.max(0,Math.ceil(I.length/ne)-1)),Z=I.slice(d.page*ne,(d.page+1)*ne),Z.some(b=>pe(b)===d.focused)||(d.focused=Z.length?pe(Z[0]):0);let l=!!t||o!=="all"||n!=="all",c=`<div class="empty">
    <p>${l?a("\u017Diaden z\xE1znam nevyhovuje filtru.","No records match these filters."):a("\u017Diadne \u010Fal\u0161ie polo\u017Eky na spracovanie.","No more items to process.")}</p>
    <button id="empty-action">${l?a("Zru\u0161i\u0165 filtre","Clear filters"):i==="cash"?a("Otvori\u0165 kontrolu","Go to review"):a("Otvori\u0165 \u017Eiadosti","Go to claims")}</button>
  </div>`;Xt.innerHTML=Z.length?i==="audit"?yt(Z,d):xt(Z,d):c,r("#export").disabled=!I.length,r("#export").setAttribute("aria-label",i==="audit"?a("CSV \xB7 vybran\xE9 udalosti","CSV \xB7 matching events"):a("CSV \xB7 \u017Eiadosti pod\u013Ea filtra","CSV \xB7 matching claims"));let p=I.length,g=d.page*ne,w=p?g+1+"\u2013"+(g+Z.length)+" / "+p:"0";r("#matches").textContent=w+(i!=="audit"&&p?" \xB7 "+a("Spolu","Total")+" "+k(I.reduce((b,x)=>b+x.amount,0)):""),r("#pages").hidden=p<=ne,r("#previous").disabled=d.page===0,r("#next").disabled=g+ne>=p;let v=i==="audit"&&n==="pay"&&I.length;r("#breakdown").hidden=!v,r("#breakdown").innerHTML=v?Ct(ct(I.map(b=>ve[b.payout-1]))):"",tt(),Yt(),be()}function it(){r("#detail-heading").focus({preventScroll:!0}),matchMedia("(max-width: 860px)").matches?r("#detail").scrollIntoView({block:"start"}):r("#detail-heading").scrollIntoView({block:"nearest"})}function Qt(){if(F.length&&(d=F.pop(),T()),d.role==="documents")return G.focus();let e=r(Gt())||r("#queue-heading");e.focus(),e.scrollIntoView({block:"nearest"})}function Qe(e,i,t=!1){F.push({...d,selected:new Set(d.selected)}),d=J(e),t&&(d.activity="pay"),T(i),i?it():r("#queue-heading").focus()}function Pi(){d.query="",d.activity=d.filter="all",d.page=0,T(),r("#query").focus()}function Te(e,i){let t=r(e);t.querySelector(".error").textContent="",re={panel:t,log:q.value.log,...i},Je(t)}async function Ve(e,i){if(!re||fe)return;let{panel:t,log:o}=re;fe=!0,t.setAttribute("aria-busy","true");try{await q.commit(o,e)}catch(n){t.querySelector(".error").textContent=Ye(n);return}finally{fe=!1,t.removeAttribute("aria-busy")}t.close(),re=null,F=[],et(),i(),ie()}function at(){let e=se(O,+r("#serial").value),i=e.model!==void 0;r("#model").disabled=i,i&&(r("#model").value=String(e.model));let t=+r("#model").value,o=r("#kind").value,n=e[o],s=n&&n.status!=="rejected";r("#sample-art").innerHTML=le(t),r("#rate").textContent=k($[t][o]),r("#linked").textContent=s?E.duplicate+" "+y(n.id)+" \xB7 "+h[n.status]:n?a("Predo\u0161l\xE9 zamietnutie zostane v denn\xEDku. Vznikne nov\xE1 \u017Eiados\u0165.","The rejected record stays in the journal. This creates a new claim."):i?a("Model je viazan\xFD na zvolen\xFD k\xF3d.","The model is linked to this device ID."):a("Nov\xE9 uk\xE1\u017Ekov\xE9 zariadenie.","New sample device."),r("#linked").classList.toggle("attention",!!s),r("#claim [type=submit]").disabled=!!s||!!X(),r("#error").textContent=q.value.stale?E.stale:""}function ei(e=0,i="start"){if(X())return;let t=Array.from({length:$e+6},(n,s)=>1001+s);for(let n of O.claims)t.includes(n.serial)||t.push(n.serial);let o=new Set(O.claims.map(n=>n.serial));r("#serial").replaceChildren(...t.map(n=>new Option("MX-"+n,String(n)))),r("#serial").value=String(e||t.find(n=>!o.has(n))),r("#model").value="0",r("#kind").value=i,at(),Te("#entry",{})}function ti(e,i=Wt().map(t=>t.id)){if(!X())try{let t=dt(q.value.log,e,i),o=Mt(t);r("#decision-title").textContent=o.title,r("#decision-summary").textContent=o.summary,r("#decision-lines").innerHTML=o.rows,r("#balances").innerHTML=o.totals,r("#confirm").textContent=St[e],r("#confirm").classList.toggle("danger",e==="reject"),Te("#decision",{view:t}),r("#decision-lines").scrollTop=0}catch(t){d.role==="documents"?G.notify(Ye(t),!0):Ae(Ye(t))}}function Ai(){let{action:e,operations:i,claims:t}=re.view;Ve(i,()=>{d.selected.clear(),d.query="",d.page=0,d.role==="documents"?G.afterDecision(h[e]+" \xB7 "+y(t[0].id)):e==="pay"?(d=J("audit"),T(ge.at(-1).number),it()):(T(),r("#queue-heading").focus(),Ae(h[e]+" \xB7 "+t.length))})}function he(e,i){rt("montio-"+e+".csv","\uFEFF"+i,"text/csv;charset=utf-8")}r("#new").onclick=()=>ei();r("#guide-button").onclick=()=>Je(r("#guide"));r("#claim").onchange=at;r("#claim").onsubmit=e=>{e.preventDefault();let i={type:"file",serial:+r("#serial").value,model:+r("#model").value,kind:r("#kind").value};Ve([i],()=>{d=J("partner");let t=O.claims.at(-1).id;T(t),r(Gt()).focus(),Ae(a("\u017Diados\u0165 bola pridan\xE1","Claim filed")+" \xB7 "+y(t))})};r("#confirm-file").onclick=()=>{Ve([re.operation],()=>{G.afterDecision(a("\u017Diados\u0165 bola pridan\xE1","Claim filed")+" \xB7 "+y(O.claims.at(-1).id))})};r("#confirm").onclick=Ai;r("#filter").onchange=e=>{d.filter=e.target.value,d.page=0,T()};r("#activity").onchange=e=>{d.activity=e.target.value,d.page=0,T()};r("#query").oninput=e=>{d.query=e.target.value,d.page=0,T()};r("#network").onclick=()=>{Pe=!Pe,ie()};r("#retry").onclick=ie;r("#go-paid").onclick=()=>Qe("audit",0,!0);r("#reset").onclick=()=>Te("#restart",{});r("#yes").onclick=()=>Ve(null,()=>{G.reset(),d=J("partner"),T(),r("h1").focus()});function ii(){q.reload(),et(),G.reload(),d.selected.clear(),F=[],T(),ie()}r("#refresh").onclick=()=>{ii(),d.role==="documents"?G.focus():r("#queue-heading").focus()};r("#refresh-draft").onclick=()=>{ii(),re.log=q.value.log,at(),q.value.invalid&&(r("#error").textContent=E.invalid),r("#serial").focus()};r("#backup").onclick=r("#all-csv").onclick=()=>he("demo",lt(O));r("#export").onclick=()=>d.role==="audit"?he("journal",mt(I)):he("claims",pt(O,I.map(e=>e.id)));for(let e of["previous","next"])r("#"+e).onclick=()=>{d.page+=e==="previous"?-1:1,T(),r("#queue-heading").focus()};Xt.onchange=e=>{let i=e.target,t=i.id==="select-page"?Z.map(pe):[+i.value];for(let o of t)i.checked?d.selected.add(o):d.selected.delete(o);tt()};Ft.addEventListener("click",e=>{let i=e.target.closest("button");if(!i){let o=e.target.closest("tr[data-row]");o&&!e.target.closest(".pick")&&_t(+o.dataset.row,matchMedia("(max-width:860px)").matches);return}if(i.classList.contains("dismiss")){fe||i.closest("dialog").close();return}let t=i.dataset;if(t.role)d=J(t.role),F=[],T();else if(t.balance)d=J("documents"),F=[],G.selectBatch(+t.balance),T(),G.focus();else if(t.filter){let o=d.role==="partner"&&d.filter===t.filter;d=J("partner"),o||(d.filter=t.filter),F=[],T(),r('[data-filter="'+t.filter+'"]').focus({preventScroll:!0})}else if(t.see||t.event){let o=e.detail===0||matchMedia("(max-width:860px)").matches;_t(+(t.see||t.event),o)}else t.action?ti(t.action):t.create?ei(+t.device,t.create):t.jump?Qe("partner",+t.jump):t.statement?Qe("audit",ve[+t.statement-1].event,!0):t.sort?(d.order=d.sort===t.sort?-d.order:-1,d.sort=t.sort,d.page=0,T(),r('[data-sort="'+t.sort+'"]').focus({preventScroll:!0})):i.id==="return"?Qt():i.id==="clear"?(d.selected.clear(),tt(),(r("#select-page")||r("#queue-heading")).focus()):i.id==="empty-action"?d.query||d.filter!=="all"||d.activity!=="all"?Pi():(d=J(d.role==="cash"?"review":"partner"),F=[],T(),r("h1").focus()):i.id==="batch-csv"&&_?he(R(_.payout),ut(_)):i.id==="print"&&_&&(r("#paper").innerHTML=Ue(_),window.print())});r("#detail").onkeydown=e=>{e.key==="Escape"&&(e.preventDefault(),Qt())};for(let e of ae("dialog"))e.addEventListener("cancel",i=>{fe&&i.preventDefault()});window.addEventListener("beforeprint",()=>{_?r("#paper").innerHTML=Ue(_):r("#paper").replaceChildren()});window.addEventListener("online",ie);window.addEventListener("offline",ie);et();T();st();ie();
