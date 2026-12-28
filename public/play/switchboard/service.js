(()=>{var lh=Uint8Array.fromBase64||(()=>{for(var i=new Uint8Array(128),e=0;e<64;e++)i[e<26?e+65:e<52?e+71:e<62?e-4:e*4-205]=e;return t=>{for(var n=t.length,s=new Uint8Array((n-(t[n-1]=="=")-(t[n-2]=="="))*3/4|0),r=0,a=0;r<n;){var o=i[t.charCodeAt(r++)],l=i[t.charCodeAt(r++)],c=i[t.charCodeAt(r++)],h=i[t.charCodeAt(r++)];s[a++]=o<<2|l>>4,s[a++]=l<<4|c>>2,s[a++]=c<<6|h}return s}})();var Hn=["eps","ram","gpu","m2","sata","cooler","air"],Ii={eps:[!0,!1],ram:["pair","single","open"],gpu:[!0,!1],m2:["A","B"],sata:[2,1,0],power:[!0,!1],fan:["cpu","aux"],air:["out","in"],boot:["m2","sata"],profile:["normal","quiet","boost"]};var hh=Object.fromEntries(Object.entries(Ii).map(([i,[e]])=>[i,e])),oi=(i,e,t,n,s,r=2600)=>({drive:i,system:e,cap:t,offset:n,maxFan:r,initial:{...hh,boot:e,...s}}),Wn=[oi("nvme","m2",80,0,{ram:"open"}),oi("nvme","sata",80,2,{eps:!1,gpu:!1}),oi("sata","m2",80,0,{m2:"B",sata:1}),oi("nvme","sata",80,3,{power:!1,sata:0,boot:"m2"}),oi("nvme","m2",78,1,{fan:"aux",air:"in"},1500),oi("nvme","m2",67,5,{ram:"single",boot:"sata",air:"in",profile:"quiet"}),oi("sata","sata",75,4,{gpu:!1,fan:"aux",sata:1,boot:"m2",profile:"quiet"}),oi("sata","m2",68,7,{eps:!1,ram:"open",gpu:!1,m2:"B",power:!1,sata:1,fan:"aux",air:"in",boot:"sata",profile:"quiet"})],$i=12,al=5,uh={quiet:[43,1250],normal:[34,1770],boost:[27,2470]},Jd=new Set(["eps","ram","gpu","m2","fan","power","sata","share","boot","single","air","heat","noise"]),rl=i=>Number.isSafeInteger(i)&&i>=0&&i<=1e5?i:0,Zi=i=>Number.isInteger(i)&&i>0&&i<=Wn.length;function Ki(i=1,e){Zi(i)||(i=1);let t={...Wn[i-1].initial};if(e?.hw)for(let s of Object.keys(Ii)){let r=e.hw[s];Ii[s].includes(r)&&(t[s]=r)}let n=Array.isArray(e?.helped)?[...new Set(e.helped.filter(s=>Jd.has(s)))]:[];return{id:i,hw:t,phase:"off",post:0,issue:"",samples:[],helped:n,changes:rl(e?.changes),cycles:rl(e?.cycles),runs:rl(e?.runs)}}function jr({hw:i,helped:e,changes:t,cycles:n,runs:s}){return{hw:{...i},helped:[...e],changes:t,cycles:n,runs:s}}var Pt=i=>Wn[i.id-1],rn=i=>!["off","closed"].includes(i.phase),Li=i=>i.phase==="post"||i.phase==="load",Ji=i=>["ready","failed"].includes(i.phase)||i.phase==="halt"&&i.post>=3,ol=i=>i.phase==="off",ll=i=>i.phase==="ready"||i.phase==="failed";function li(i){let e=i.hw,t=Pt(i),n=t.drive==="nvme"||e.m2==="A",s=t.drive==="sata"&&e.m2==="A",r=e.power&&e.sata!==0&&!(s&&e.sata===1),a=e.ram==="pair"?32:e.ram==="single"?16:0,[o,l]=uh[e.profile],c=32+o+t.offset+(e.air==="in"?22:0),h=Number(n)+Number(r);return{m2:n,sata:r,ram:a,shares:s,total:h,degrees:c,rpm:l}}function Qr(i,e){let t=li(i),n=i.hw;switch(e){case"eps":return[n.eps,n.eps?"EPS · 8/8":"EPS · 0/8"];case"ram":return[!!t.ram,"DRAM · "+t.ram+" GB"];case"gpu":return[n.gpu,n.gpu?"PCIe · 8/8":"PCIe · 0/8"];case"m2":return[t.m2,(Pt(i).drive==="sata"?"SATA":"NVMe")+" → M.2 "+n.m2];case"sata":return[t.sata,n.power?n.sata?(t.shares&&n.sata===1?"M.2 A + ":"DATA → ")+"SATA "+n.sata:"DATA ×":"DC ×"];case"cooler":return[n.fan==="cpu",n.fan==="cpu"?"CPU_FAN · TACH":"AUX · TACH ×"];case"air":return[n.air==="out",n.air==="out"?"AIR → OUT":"AIR ← IN"];default:return[!1,""]}}function dh(i,e,t){return e[t]?"":t==="m2"?"m2":i.power?i.sata?"share":"sata":"power"}function fh(i,e){let t=i.hw;switch(e){case 0:return t.eps?"":"eps";case 1:return t.ram==="open"?"ram":"";case 2:return t.gpu?"":"gpu";case 3:return t.fan==="cpu"?"":"fan";case 4:return dh(t,li(i),Pt(i).system)||(t.boot!==Pt(i).system?"boot":"")}return""}function ph(i){let e=Pt(i),t=li(i);if(t.ram<32)return"single";let n=dh(i.hw,t,e.system==="sata"?"m2":"sata");return n||(t.degrees>e.cap?i.hw.air==="in"?"air":"heat":t.rpm>e.maxFan?"noise":"")}function Gs(i){for(let e=0;e<al;e++){let t=fh(i,e);if(t)return t}return ph(i)}function ji(i){if(!rn(i))return[];if(i.phase==="halt"&&i.issue==="fan")return["pass","pass","pass"];let e=Math.min(3,i.post);return Array.from({length:4},(t,n)=>n<e||i.post===al?"pass":n===e?i.phase==="halt"?"fail":"test":"")}function mh(i){return{...i,phase:"post",post:0,issue:"",cycles:i.cycles+1,samples:[]}}function jd(i){if(i.phase==="post"){let c=fh(i,i.post);if(c)return{...i,phase:"halt",issue:c};let h=i.post+1;return{...i,post:h,phase:h===al?"ready":"post"}}if(i.phase!=="load")return i;let e=i.samples.length+1,t=li(i),n=32+Pt(i).offset,s=Math.round(n+(t.degrees-n)*(1-(1-e/$i)**1.65)),r=Math.round(700+(t.rpm-700)*Math.min(1,e/7)),a=[...i.samples,{degrees:s,rpm:r}],o=s>=90;if(e<$i&&!o)return{...i,samples:a};let l=o?"air":ph(i);return{...i,phase:l?"failed":"passed",issue:l,samples:a}}function ch(i,e,t){if((t?!Ji(i):!ol(i))||!e||Array.isArray(e)||typeof e!="object")return i;let n=Object.keys(e);if(n.some(a=>!Object.hasOwn(Ii,a)||!Ii[a].includes(e[a])||["profile","boot"].includes(a)!==t))return i;let s=n.filter(a=>i.hw[a]!==e[a]).length;if(!s||t&&e.boot&&e.boot!==i.hw.boot&&!li(i)[e.boot])return i;let r={...i,hw:{...i.hw,...e},issue:"",post:0,samples:[],changes:i.changes+s};return t?mh(r):r}function gh(i,e){if(i.phase==="closed")return i;switch(e?.type){case"power":return i.phase==="passed"?i:rn(i)?{...i,phase:"off",post:0}:mh(i);case"tick":return jd(i);case"fit":return ch(i,e.patch,!1);case"firmware":return ch(i,e.patch,!0);case"load":return ll(i)?{...i,phase:"load",samples:[],runs:i.runs+1,issue:""}:i;case"close":return i.phase==="passed"?{...i,phase:"closed"}:i;case"hint":{if(Li(i))return i;let t=Gs(i);return!t||i.helped.includes(t)?i:{...i,helped:[...i.helped,t]}}default:return i}}function cl(i){let e=Pt(i),t=e.initial,n=Object.keys(t).filter(l=>!["sata","m2","profile","boot"].includes(l)&&t[l]!==hh[l]).length,s=+(e.drive==="sata"&&t.m2!=="A")+ +(!t.sata||e.drive==="sata"&&t.sata===1),[r,a]=uh[t.profile],o=+(t.boot!==e.system)+ +(32+e.offset+r>e.cap||a>e.maxFan);return n+s+o}function ea(i){return["passed","closed"].includes(i.phase)?Math.max(10,100-4*i.helped.length-3*Math.max(0,i.changes-cl(i))):0}var _h={eps:["Napájanie CPU","CPU supply"],ram:["Pamäť","Memory"],gpu:["Grafická karta","Graphics card"],m2:["Modul M.2","M.2 module"],sata:["Disk 2,5″","2.5″ drive"],cooler:["Chladič CPU","CPU cooling"],air:["Odťah","Exhaust"]},Hs=["EPS","RAM","GPU","M.2","SATA","FAN","AIR"],Ws=[[["Po sťahovaní","After the move"],["„Po prevoze svietia kontrolky, ale monitor je čierny. Včera sme vkladali druhý modul.“","“After the move I get lights but no picture. We added a second memory stick yesterday.”"],["Západky držia oba moduly. Počítač vidí 32 GB a oba disky.","Both latches hold. The system sees 32 GB and both drives."]],[["Stratený signál","No signal"],["„Po výmene zdroja sa roztočia ventilátory, no obraz nenabehne. Zostalo mi pár káblov.“","“I replaced the power unit. The fans spin but there is no image. A few leads are still loose.”"],["Napájanie CPU aj grafiky je späť. Kontrola POST už prejde cez VGA.","CPU and graphics power restored. POST now clears VGA."]],[["Stratený klon","Missing clone"],["„Systém sme klonovali na M.2 SATA. Potrebujeme aj archív na starom disku.“","“The system was cloned to an M.2 SATA module. We still need the old archive drive.”"],["SATA modul funguje v slote A. Po preložení archívu na SATA 2 sú dostupné oba disky.","The SATA module works in socket A. Port SATA 2 keeps the archive online."]],[["Zámena diskov","Drive mix-up"],["„Po presune dát na modul M.2 sa systém nespustí. Originál ostal na 2,5-palcovom disku.“","“After the data move to M.2 the machine no longer boots. The original system is on the 2.5-inch drive.”"],["Disk dostal oba káble a v poradí štartu je pred archívom.","Both cables are connected. The system drive boots ahead of the archive."]],[["Tichá réžia","Quiet on set"],["„Na pľaci počuť chladenie. Po čistení pribudlo aj varovanie pri štarte.“","“We can hear the fans on the set. A warning also appeared after cleaning.”"],["Snímanie otáčok funguje. Tichý profil a správny odťah splnili oba limity.","The speed signal is back. Quiet mode and exhaust meet both limits."]],[["Nočný export","Overnight render"],["„Ráno má byť film hotový. Po servisnom zásahu chýba pamäť a export sa prerušuje.“","“The film is due tomorrow. Memory is missing after service and the render stalls.”"],["Všetka pamäť je dostupná. Pri simulovanej záťaži ostala teplota pod limitom.","All memory is available. The simulated render finished within its thermal budget."]],[["Návrat archívu","Archive rescue"],["„Server po výmene grafiky neštartuje. Archív na M.2 SATA a systém na SATA musia bežať spolu.“","“After the graphics upgrade our server will not start. The M.2 SATA archive and SATA system disk must coexist.”"],["Oba disky sú viditeľné a systém používa správny disk. Kontrola výkonu prešla.","Both drives are visible and the system boots from the right one. The load test passed."]],[["Posledný spoj","Last train"],["„Stroj z výstavy sme poskladali narýchlo. Dnes musí prejsť celou výstupnou skúškou.“","“We reassembled the exhibition machine in a hurry. It has to clear every acceptance check today.”"],["Napájanie, pamäť, oba disky aj chladenie prešli záverečnou previerkou.","Power, memory, both drives and cooling cleared the final check."]]],xh={eps:["Procesor má vlastný 8-pinový prívod EPS. Veľká vetva ATX zostáva na doske.","The CPU uses its own 8-pin EPS lead. The large ATX bundle stays fixed."],ram:["Pár po 16 GB patrí v tomto stroji do A2 a B2. Voľný modul zastaví POST.","This rig uses a pair of 16 GB sticks in A2 and B2. A loose latch stops POST."],gpu:["Karta XR vyžaduje samostatný kábel PCIe aj po osadení do slotu.","The XR card still needs its own PCIe power lead when seated in the slot."],m2:["Slot A podporuje SATA aj NVMe. Slot B iba NVMe. Modul SATA v A obsadí aj linku SATA 1.","Socket A takes SATA or NVMe. B only takes NVMe. A SATA module in A takes over SATA 1."],sata:["Disk potrebuje napájanie aj dáta. Port 1 zdieľa linku so SATA modulom v M.2 A.","The drive needs power and data. Port 1 shares a lane with a SATA module in M.2 A."],cooler:["Na AUX sa ventilátor točí. Firmvér tohto stroja číta otáčky iba z CPU_FAN.","AUX can spin the fan. This firmware reads its speed only from CPU_FAN."],air:["V tejto skúšobnej skrini ide teplý vzduch von cez zadnú mriežku.","In this test enclosure, warm air should leave through the rear grille."]},hl={eps:["CPU / Bez odozvy","CPU / No response"],ram:["DRAM / Chyba pamäte","DRAM / Training failed"],gpu:["VGA / Bez obrazu","VGA / No signal"],m2:["BOOT / Systém chýba","BOOT / System missing"],power:["BOOT / Systém chýba","BOOT / System missing"],sata:["BOOT / Systém chýba","BOOT / System missing"],share:["BOOT / Systém chýba","BOOT / System missing"],boot:["BOOT / Nesprávny disk","BOOT / Wrong drive"],fan:["CPU_FAN / 0 RPM","CPU_FAN / 0 RPM"],single:["Len 16 GB RAM","Only 16 GB RAM"],air:["Slabý odťah","Exhaust restricted"],heat:["Vysoká teplota","Temperature high"],noise:["Vysoké otáčky","Fan too fast"]},vh={eps:["eps","Pripoj vetvu EPS k procesoru. Hľadaj ju nad chladičom CPU.","Connect the EPS lead above the CPU cooler."],ram:["ram","Zacvakni dvojicu do A2 + B2. Jeden modul na prevzatie nestačí.","Latch the pair into A2 + B2. A single stick will not pass acceptance."],gpu:["gpu","Skontroluj napájanie PCIe na hornej hrane karty.","Connect PCIe power at the top edge of the card."],m2:["m2","Tento modul M.2 používa SATA. Presuň ho do kombinovaného slotu A.","This M.2 speaks SATA. Move it to the combined socket A."],power:["sata","Disk 2,5″ nemá napájanie. Pripoj vetvu DC.","The 2.5″ drive lacks power. Connect its DC supply."],sata:["sata","Disk 2,5″ potrebuje aj dáta. Vyber port SATA 2.","The 2.5″ drive also needs data. Select SATA 2."],share:["sata","SATA 1 obsadil modul v A. Prelož dáta 2,5″ disku na port 2.","The module in A owns SATA 1. Move the 2.5″ data lead to port 2."],boot:["bios","V BIOSe vyber na štart disk označený SYS a ulož zmeny.","In BIOS choose the drive marked SYS as the boot target and apply."],fan:["cooler","Prepoj kábel z AUX na CPU_FAN, aby firmvér čítal otáčky.","Move the fan lead from AUX to CPU_FAN for speed feedback."],single:["ram","Jeden modul má 16 GB. Doplň jeho pár do A2 + B2.","A single stick holds 16 GB. Fit the pair in A2 + B2."],air:["air","Otoč zadný ventilátor na odťah von.","Turn the rear fan to exhaust."],heat:["bios","V BIOSe zvoľ výkonný profil ventilátora.","Choose the Boost fan profile in BIOS."],noise:["bios","V BIOSe zvoľ tichý profil. Teplotu over ďalšou skúškou.","Choose Quiet in BIOS. Check the temperature with another load test."]},yh=[["Napájanie procesora","Processor power"],["Inicializácia pamäte","Memory training"],["Výstup grafickej karty","Graphics output"],["Snímač ventilátora","Fan speed signal"],["Systémový disk","System volume"]],Qi=[["Servisný cyklus","Service cycle"],["Zapni PC. POST je krátka kontrola pred spustením systému. Zastaví sa pri prvej chybe. Po oprave môže vyjsť najavo ďalšia.","Start the PC. POST checks the machine before the system loads. It stops at the first fault. Another may appear after the repair."],["Pred výmenou vypni virtuálny PC. Vyber diel priamo na modeli alebo klávesom 1 až 7. Živé svetlá ukazujú priebeh. Text na meradle znamená to isté.","Power off the virtual PC before fitting parts. Select a part on the model or press 1 to 7. The lamps follow POST. The meter reports the same results."],["Po kontrole grafiky môžeš v BIOSe zmeniť štart a profil chladenia. V našom modeli je SYS systém, DATA archív. Zmeny spustia novú kontrolu.","After graphics checks, BIOS lets you change boot priority and cooling. SYS is the system, DATA is the archive. Saving restarts the checks."],["Na odovzdanie musí skúška potvrdiť 32 GB pamäte, oba disky aj limity z lístka. Začni so 100 bodmi. Každá nová rada stojí 4 body, každá zmena nad minimum 3 body. Čas nehrá rolu.","Delivery requires a load test with 32 GB of memory, both drives and the ticket limits. Start with 100 points. Each distinct hint costs 4 and each extra change costs 3. Take your time."],["Mapa dosky SB–07","SB–07 board map"],["M.2 označuje tvar modulu. V tomto modeli slot A prijme SATA alebo NVMe, slot B iba NVMe. Modul SATA v A zablokuje SATA 1. Port 2 ostane voľný.","M.2 describes the form factor. On this rig socket A accepts SATA or NVMe and B only NVMe. A SATA module in A disables SATA 1. Port 2 remains free."],["Pravidlá, teploty, diódy aj zapojenie sú vymyslené pre túto hru. Hra nemení zariadenie a neslúži na skutočné opravy.","Rules, temperatures, lamps and wiring are fictional. The game cannot change your computer and is not a real repair guide."]];var Qd={logo:"M2 4H21V10H8V14H21V20H2 M4 10V20 M12 4V10 M16 14V20",jobs:"M4 5H20V21H4Z M8 5V2H16V5 M8 10H16 M8 14H16 M8 18H13",book:"M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20Z M12 6V21 M6 9H8 M6 13H8 M16 9H18 M16 13H18",gear:"M4 6H14V9H18V3H14V6 M18 6H21 M3 17H7V14H11V20H7V17 M11 17H21",audio:"M3 9H7L12 5V19L7 15H3Z M15 8Q20 12 15 16 M18 5Q26 12 18 19",mute:"M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M22 9L16 15",layers:"M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17",route:"M3 3H8V8H3Z M16 16H21V21H16Z M8 5.5H14L18.5 10V16 M5 11V16L8 19H13",home:"M9 4H4V9 M15 4H20V9 M4 15V20H9 M20 15V20H15 M9 12H15 M12 9V15",top:"M3 3H21V21H3Z M7 12H17 M12 7V17",closer:"M5 12H19 M12 5V19",farther:"M5 12H19",right:"M8 5L15 12L8 19",left:"M16 5L9 12L16 19",up:"M5 15L12 8L19 15",down:"M5 9L12 16L19 9",eps:"M3 6H21V18H3Z M8 6V3H16V6 M7 10H8 M12 10H13 M17 10H18 M7 14H8 M12 14H13 M17 14H18",ram:"M2 5H22V17H15V15H12V17H2Z M6 9V12 M10 9V12 M14 9V12 M18 9V12 M4 17V20 M8 17V20 M18 17V20",gpu:"M2 3H4V20 M4 6H22V17H4 M6 17V20H14V17 M9 9A2.5 2.5 0 1 0 9.1 9 M17 9A2.5 2.5 0 1 0 17.1 9",m2:"M2 7H20V9H22V15H20V17H2V14C5 14 5 10 2 10Z M7 10V14 M11 10V14 M15 10V14",sata:"M5 2H19V22H5Z M8 5H16V10H8Z M8 14H16 M9 22V19 M13 22V19 M16 22V19",cooler:"M3 3H21V21H3Z M12 12C3 9 10 1 12 12C15 3 23 10 12 12C21 15 14 23 12 12C9 21 1 14 12 12",air:"M2 9H13Q19 9 16 4Q13 1 11 5 M2 13H17Q22 13 21 9 M5 17H12Q17 17 15 21Q13 23 11 20",close:"M6 6L18 18 M6 18L18 6",power:"M12 2V11 M7 5A9 9 0 1 0 17 5",bios:"M5 5H19V19H5Z M8 2V5 M12 2V5 M16 2V5 M8 19V22 M12 19V22 M16 19V22 M2 8H5 M2 12H5 M2 16H5 M19 8H22 M19 12H22 M19 16H22 M9 9H15V15H9Z",load:"M2 13H7L10 5L14 19L17 10L19 13H22",hint:"M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17Z M9 21H15",check:"M4 13L9 18L20 5",stamp:"M4 18V15Q4 13 9 12L8 7A4 4 0 1 1 16 7L15 12Q20 13 20 15V18Z M5 22H19",retry:"M5 10A8 8 0 1 1 6 18 M5 4V10H11"},Xs=i=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${Qd[i]}"/></svg>`;var ci=i=>String(i).padStart(2,"0"),$s=(i,e="")=>`type="button" data-do="${i}" ${e}`,qs=i=>`aria-pressed="${!!i}"`,Ys=i=>i?"disabled":"",ef=["CPU","DRAM","VGA","BOOT"];function es(i,e,t,n="",s="",r=!1){return`<button ${$s(i,n)} class="${s}" aria-label="${t}" title="${t}">${e?Xs(e):""}${r?`<span>${t}</span>`:""}</button>`}var ht=(i,e,t,n="",s="")=>es(i,e,t,n,s,!0),hi=(i,e)=>i.map(e).join(""),Pn=(i,e,t)=>`<div class="spec"><dt>${e}</dt><dd data-value="${i}">${t}</dd></div>`;function ul(i){let e=i==="en"?1:0,t=(x,w)=>e?w:x,n=x=>x[e],s=x=>x==="m2"?"M.2":"SATA",r=x=>"M.2 "+(Pt(x).drive==="sata"?"SATA":"NVMe"),a=(x,w)=>x==="m2"?r(w):n(_h[x]),o=x=>({quiet:t("Tichý","Quiet"),normal:t("Bežný","Normal"),boost:t("Výkonný","Boost")})[x],l=t("Zapnuté","Live"),c=t("Vypnuté","Off"),h={help:t("Príručka","Field guide"),jobs:t("Zákazky","Orders"),settings:t("Nastavenia","Settings"),reset:t("Od začiatku?","Start over?"),bios:"BIOS / SB–07",hint:t("Rada k poruche","Troubleshooting"),results:t("Odovzdané","Delivered"),navigation:t("Kamera","Camera")};function d(x,w){return`<div class="brand">${Xs("logo")}<h1>SWITCHBOARD <b>07</b></h1></div>
  <div class="headTools">
    ${ht("jobs","jobs",h.jobs)}
    ${ht("help","book",h.help)}
    ${es("sound",w.sound?"audio":"mute",t("Zvukové efekty","Sound effects"),qs(w.sound))}
    ${es("settings","gear",h.settings)}
    <button ${$s("language")} lang="${e?"sk":"en"}" aria-label="${e?"SK · Prepnúť na slovenčinu":"EN · Switch to English"}">${e?"SK":"EN"}</button>
  </div>`}let u={left:t("Otočiť vľavo","Rotate left"),right:t("Otočiť vpravo","Rotate right"),up:t("Zdvihnúť pohľad","Tilt up"),down:t("Znížiť pohľad","Tilt down"),top:t("Pohľad zhora","Top view"),closer:t("Priblížiť","Zoom in"),farther:t("Oddialiť","Zoom out"),home:t("Stred","Reset view")};function f(x){return`<div class="viewToggles">${x.flat?`<strong class="plate">SB–07 / ${t("SCHÉMA","SCHEMATIC")}</strong>`:ht("explode","layers",t("Rozložiť","Explode"),qs(x.explode))+ht("wiring","route",t("Zapojenie","Wiring"),qs(x.wiring))}</div>
    ${x.flat?"":`<div class="viewPad">${hi(["left","right","up","down","top","farther","closer","home"],C=>es("move:"+C,C,u[C]))}</div>`}`}function g(x,w){return hi(Hn,(C,R)=>`<button ${$s("part:"+C,qs(w===C))} aria-label="${R+1} ${Hs[R]} · ${a(C,x)}"
     title="${R+1} · ${a(C,x)}"><kbd>${R+1}</kbd> ${Xs(C)} <b>${Hs[R]}</b></button>`)}let S=(x,w)=>w===!0?t("Pripojené","Connected"):w===!1?t("Odpojené","Unplugged"):x==="ram"?{pair:"A2 + B2",single:"A2 · 16 GB",open:t("Voľné","Loose")}[w]:x==="fan"?w==="cpu"?"CPU_FAN":"AUX":x==="m2"?w==="A"?"A · SATA / NVMe":"B · NVMe":x==="sata"?w?"SATA "+w:t("Bez dát","No data"):x==="air"?w==="out"?t("Odťah von","Exhaust"):t("Dovnútra","Intake"):"";function p(x,w){if(!w)return"";let C=(I,H,F="")=>`<div class="fitRow" role="group" aria-label="${F||a(w,x)}">
    ${F?`<b>${F}</b>`:""}
    ${hi(H,(O,j)=>{let W=x.hw[I]===O;return`<button ${$s("fit:"+I+":"+String(O),qs(W))} ${Ys(!ol(x))}>
          ${W?Xs("check"):""}${S(I,O)}</button>`})}</div>`,[R,N]=Qr(x,w),z=()=>({eps:()=>C("eps",[!0,!1]),gpu:()=>C("gpu",[!0,!1]),ram:()=>C("ram",["pair","single","open"]),m2:()=>C("m2",["A","B"]),sata:()=>C("sata",[1,2,0],"DATA")+C("power",[!0,!1],"DC"),cooler:()=>C("fan",["cpu","aux"]),air:()=>C("air",["out","in"])})[w]();return`<div class="instruction">
   <div><h2><i>${ci(Hn.indexOf(w)+1)}</i> ${a(w,x)}</h2>
   <p>${n(xh[w])}</p><output class="continuity ${R?"ok":"gap"}">${R?"✓":"×"} ${N}</output></div>
   <div class="choices">${z()}${rn(x)&&x.phase!=="passed"?ht("isolate","power",t("Vypnúť pred úpravou","Power off to edit"),"","isolate"):""}</div>
   ${es("dismiss","close",t("Zavrieť diel","Close part"))}
   </div>`}function m(x){let w=Pt(x),C=["closed","passed"].includes(x.phase),R=Ws[x.id-1],N=ci(x.id),z=`≤ ${w.cap} °C${w.maxFan<2600?` · ≤ ${w.maxFan} RPM`:""}`;return`<div class="stub"><span>${t("Servisný lístok","Work order")}</span><span class="code"></span><b>№ 07–${N}</b></div>
    <h2>${n(R[0])}</h2><p>${n(R[1])}</p>
    <dl>${Pn("drive",t("Štart","Boot"),"SYS / "+s(w.system))}
      ${Pn("parts",t("Výbava","Spec"),"32 GB + 2 "+t("disky","drives"))}
      ${Pn("thermal",t("Limit","Limit"),z)}</dl>
    <div class="stubFoot"><span>${r(x)} &nbsp; / &nbsp; ${N} · ${ci(Wn.length)}</span>
      ${C?`<strong class="seal">${t("PREŠLO","PASS")}</strong>`:ht("hint","hint",Gs(x)&&!x.helped.includes(Gs(x))?t("Rada −4","Hint −4"):t("Rada","Hint"),Ys(Li(x)),"paperHint")}</div>`}function M(x){let w=x.samples,C=Pt(x).cap,R=(O,j)=>[j*230/$i,43-(O.degrees-30)*.57],z=`0,42 ${w.map((O,j)=>R(O,j+1).join(",")).join(" ")}`,I=43-(C-30)*.57,H=w.at(-1);return`<div class="trace${H?.degrees>C||H?.rpm>Pt(x).maxFan?" over":""}">
    <svg aria-hidden="true" viewBox="0 0 230 46" preserveAspectRatio="none">
      <path d="M0 ${I}H230" stroke="#f8b96d" stroke-dasharray="4 3" fill="none"/>
      <polygon fill="currentColor" opacity=".16" points="0,46 ${z} ${w.length*230/$i},46"/>
      <polyline stroke="currentColor" stroke-width="2.3" fill="none" points="${z}"/>
    </svg>
    <b>${H?H.degrees+" °C":"— °C"}<br>${H?H.rpm:"—"} RPM</b></div>`}let P=["m2","power","sata","share"];function b(x){let w=li(x),C=x.phase,R=t("Vypni PC a skontroluj diel.","Power off and inspect the part."),N=`${w.ram} GB  ·  ${w.total}/2 ${t("disky","drives")}  ·  ${o(x.hw.profile)}`;return C==="off"?["00  /  "+t("BEZ NAPÄTIA","ISOLATED"),x.issue?t("Pripravené na opravu","Ready for repair"):t("Zapni PC","Start the PC"),x.issue?t("Vyber diel na doske alebo dole.","Pick a part on the board or below."):t("POST preverí diely pri štarte.","POST checks the parts at startup.")]:C==="post"?["P"+ci(x.post+1)+"  /  POST",n(yh[x.post]),t("Prebieha kontrola…","Checking…")]:C==="halt"?["E"+ci(x.post+1)+"  /  POST",n(hl[x.issue]),x.issue==="boot"||P.includes(x.issue)?t("BIOS zobrazí rozpoznané disky.","Open BIOS to see detected drives."):R]:C==="ready"?["10  /  SYS · "+s(Pt(x).system),t("Spusti záťaž","Run load test"),N]:C==="load"?["20  /  "+t("ZÁŤAŽ","LOAD")+"  "+ci(x.samples.length)+" / "+$i,x.samples.length<4?t("Kontrola RAM","Memory check"):x.samples.length<8?t("Čítanie diskov","Drive reads"):t("Výkon CPU","CPU workload"),N]:C==="failed"?["E7  /  "+t("SKÚŠKA","TEST"),P.includes(x.issue)?t("Chýba archív","Archive missing"):n(hl[x.issue]),x.samples.at(-1)?.degrees>=90?t("Test zastavený pri 90 °C.","Stopped at the 90 °C cutoff."):["heat","noise"].includes(x.issue)?t("Skús iný profil v BIOSe.","Try another profile in BIOS."):R]:["OK  /  "+t("SKÚŠKA","TEST"),t("Skúška úspešná","Test passed"),N]}function E(x){let w=ji(x),C=["halt","failed"].includes(x.phase),R=["passed","closed"].includes(x.phase),N=b(x),z={test:t("kontrola","test"),pass:"OK",fail:t("chyba","fault")},I=x.phase==="closed"?ht("results","stamp",t("Výsledok","Report"),"","stampAction"):R?ht("closeJob","stamp",t("Odovzdať zákazku","Deliver order"),"","stampAction"):ht("power","power",rn(x)?t("Vypnúť","Power off"):t("Zapnúť","Power on"),"","powerKey")+ht("bios","bios","BIOS",Ys(!Ji(x)))+ht("load","load",t("Záťaž","Load"),Ys(!ll(x)),"runKey");return`<div class="bezel"><b>PROBE 04</b><span>POST · BIOS · °C</span></div>
    <div class="ledset">${hi(ef,(H,F)=>`<span class="${w[F]||""}"><i aria-hidden="true"></i>${H}
       <strong>${{pass:"✓",test:"…",fail:"×"}[w[F]]||"–"}</strong>
       <span class="sr">${z[w[F]]||c}</span></span>`)}</div>
    <div class="readout ${C?"fault":""}">
     <div class="line"><b>${N[0]}</b><span>${rn(x)?l:c}</span></div>
     <h3>${N[1]}</h3><p>${N[2]}</p>
     ${x.samples.length||x.phase==="load"?M(x):`<div class="progress"><i style="width:${x.post*20}%"></i></div>`}
    </div>
    <div class="testKeys">${I}</div>`}function T(x,w,C,R,N){let z=R.best.filter(Boolean).length,I=Wn.map((F,O)=>O+1),H=(F,O,j,W)=>`<fieldset><legend>${O}</legend>
    ${hi(j,([Y,ee,xe,Ie])=>`<label>
    <input type="radio" name="${F}" value="${Y}" ${W===Y?"checked":""} ${Ys(xe)}>
    <span>${ee}${Ie?`<small>${Ie}</small>`:""}</span></label>`)}
    </fieldset>`;switch(x){case"jobs":return`<p>${t("Odovzdané","Delivered")} <b>${z} / 8</b>. ${R.stored?t("Uložené na tomto zariadení.","Stored on this device."):t("Iba počas relácie.","Session only.")}</p>
     <div class="orderList">${hi(I,F=>`<button ${$s("job:"+F)} ${F===w.id?'aria-current="true"':""}>
       <b>${ci(F)}</b> <span>${n(Ws[F-1][0])}</span>
       <strong>${R.best[F-1]?R.best[F-1]+" /100":F===w.id?"◀":R.saved[F]?t("Rozrobené","In progress"):"—"}</strong></button>`)}</div>
     <div class="actions">${ht("reset","retry",t("Od začiatku","Restart order"))}
       ${ht("cancel","left",t("Späť k stolu","Back to bench"),"","action")}</div>`;case"reset":return`<p>${t("Resetovať zapojenie a postup aktuálnej zákazky? Najlepšie skóre zostane uložené.","Reset wiring and progress for this order? Your best score will stay saved.")}</p>
      <div class="actions">${ht("cancel","close",t("Zrušiť","Cancel"))}
      ${ht("restart","retry",t("Začať znova","Restart"),"","action")}</div>`;case"settings":{let F=(O,j)=>`<label class="tick"><input name="${O}" type="checkbox" ${C[O]?"checked":""}><span>${j}</span></label>`;return`<form id="config">
     ${H("quality",t("Obraz","Graphics"),[["fine",t("3D · Jemné detaily","3D · Fine detail"),N],["normal",t("3D · Bežné","3D · Standard"),N],["eco",t("3D · Úsporné","3D · Low power"),N],["flat",t("2D · Schéma","2D · Schematic")]],N?"flat":C.quality)}
     ${N?`<p>${t("Táto relácia používa schému. Sú dostupné všetky zákazky.","This session uses a schematic. Every order is available.")}</p>`:""}
     ${F("sound",t("Zvukové efekty","Sound effects"))}
     ${F("motion",t("Animácie a otáčanie ventilátorov","Animations and fan motion"))}
     ${F("hotkeys",t("Jednoklávesové skratky","Single-key shortcuts"))}
     ${F("contrast",t("Výraznejšie označenia","Stronger labels"))}
     <div class="actions">${ht("cancel","close",t("Zrušiť","Cancel"))}
     ${ht("apply","check",t("Použiť","Apply"),"","action")}</div></form>`}case"bios":{let F=li(w),O=w.hw,j=Pt(w),W=["m2","sata"].map(Y=>[Y,Y==="m2"?r(w):"SATA 2.5″",!F[Y],F[Y]?(j.system===Y?"SYS":"DATA")+" / "+(Y==="m2"?"512 GB":"1 TB"):t("Nenájdené","Not found")]);return`<form id="firmware"><div class="bootstrip">POST ∙ ${F.ram} GB &nbsp; / &nbsp; CPU_FAN ${O.fan==="aux"?"0 RPM":"OK"}</div>
      ${H("boot",t("1. disk pri štarte","First boot device"),W,O.boot)}
      ${H("profile",t("Profil ventilátora","Fan curve"),["quiet","normal","boost"].map(Y=>[Y,o(Y)]),O.profile)}
      <p>${t("SYS obsahuje systém, DATA archív. Zmena profilu ovplyvní teplotu aj otáčky počas skúšky.","SYS holds the system, DATA the archive. The fan profile affects both speed and temperature during the test.")}</p>
      <div class="actions">${ht("cancel","left",t("Späť","Back"))}
       ${ht("saveBios","check",t("Uložiť a spustiť","Apply and restart"),"disabled","action")}</div></form>`}case"hint":{let F=Gs(w);if(!F)return`<p>${t("Diely aj nastavenia sú pripravené. Zapni PC a spusti záťaž.","Parts and settings look ready. Start the PC and run the load test.")}</p>
       <div class="actions">${ht("cancel","check","OK","","action")}</div>`;let O=vh[F],j=O[0]==="bios";return`<p>${O[1+e]}</p><p>${j?t("BIOS sa sprístupní po kontrole grafiky pri zapnutom PC.","BIOS becomes available after graphics checks on a running PC."):t("Diely možno meniť len pri vypnutom PC.","Parts can be changed only while power is off.")}</p>
      <div class="actions">${ht("cancel","close",t("Späť","Back"))}
      ${j?Ji(w)?ht("bios","bios","BIOS","","action"):"":ht("inspect:"+O[0],O[0],a(O[0],w),"","action")}</div>`}case"help":return`<article class="handbook">
       <h3>${n(Qi[0])}</h3>
       ${hi(Qi.slice(1,5),F=>`<p>${n(F)}</p>`)}
       <h3>${n(Qi[5])}</h3><p>${n(Qi[6])}</p>
       <h3>${t("Klávesy","Keys")}</h3>
       <dl>${hi([["1–7",t("Výber dielu","Pick part")],["P / B / T",t("Napájanie / BIOS / záťaž","Power / BIOS / load")],["X / V",t("Rozloženie / vodiče","Explode / wiring")],["↑ ↓ ← →",t("Otočiť kameru","Rotate camera")],["+ / − / 0",t("Detail / oddialiť / stred","Zoom in / out / reset")],["Tab / Enter",t("Výber / potvrdenie","Select / confirm")],["Esc",t("Zavrieť","Close")]],([F,O])=>Pn("shortcut",F,O))}</dl>
       <p>${t("Na dotykovej obrazovke potiahni dosku vodorovne. Kameru ovládajú aj šípky pri modeli.","On touchscreens swipe horizontally across the board. The camera also has arrow controls.")}</p>
       <p>${n(Qi[7])}</p>
       <p>${t("Samostatná webová hra vytvorená s pomocou AI. Pôvodný projekt CLOCKWORK v Unity je samostatné dielo.","An AI-assisted browser companion. The original CLOCKWORK project in Unity is a separate work.")}</p>
       <div class="actions">${ht("cancel","left",t("Späť k stolu","Back to bench"),"","action")}</div>
      </article>`;case"results":{let F=I.find(O=>O>w.id&&!R.best[O-1])??I.find(O=>!R.best[O-1]);return`<div class="certificate">
       <div class="stamp">${z===8?t("Dielňa hotová","Shift complete"):t("PREVZATÉ","ACCEPTED")}</div>
       <h3>${ci(w.id)} / ${n(Ws[w.id-1][0])}</h3>
       <p>${n(Ws[w.id-1][2])}</p><dl>
       ${Pn("load","CPU",w.samples.at(-1).degrees+" °C · "+w.samples.at(-1).rpm+" RPM")}
       ${Pn("rate",t("Zmeny / minimum","Changes / minimum"),w.changes+" / "+cl(w))}
       ${Pn("assist",t("Rady","Hints"),w.helped.length)}
       ${Pn("grade",t("Body","Score"),ea(w)+" / 100")}
       ${Pn("total",t("Hotové zákazky","Delivered"),z+" / 8")}
       ${z===8?Pn("career",t("Súčet rekordov","Total best"),R.best.reduce((O,j)=>O+j,0)+" / 800"):""}</dl>
       <div class="actions">${ht("restart","retry",t("Opakovať","Replay"))}
       ${F?ht("job:"+F,"right",t("Ďalšia zákazka","Next order"),"","action"):ht("jobs","jobs",h.jobs,"","action")}</div>
       </div>`}}}function _(x,w,C,R,N){return`<div class="panelHead"><h2 id="modalTitle">${h[x]}</h2>${es("cancel","close",t("Zavrieť okno","Close dialog"))}</div>
          <div class="modalBody">${T(x,w,C,R,N)}</div>`}return{get:n,L:t,partLabel:a,header:d,ticket:m,meter:E,controls:f,keyboard:g,panel:p,dialog:_,describe:b,choice:S}}var tf=(i,e,t)=>Math.max(e,Math.min(i,t)),Zs=i=>Math.round(i*10)/10,nf="http://www.w3.org/2000/svg",Di=(i,e)=>Array.from({length:i},(t,n)=>e(n)).join(""),Mt=(i,e,t,n,s="#14373a",r="currentColor")=>`<rect x="${i}" y="${e}" width="${t}" height="${n}" fill="${s}" stroke="${r}"/>`,Vt=(i,e,t,n=15,s="#dcf3e7")=>`<text x="${e}" y="${t}" font-size="${n}" fill="${s}">${i}</text>`,ts=(i,e,t="#e9cf89")=>`<path d="${i}" fill="none" stroke="${e?t:"#ff9c6e"}" stroke-width="3" ${e?"":'stroke-dasharray="6 4"'}/>`,ui=(i,e,t,n,s="none")=>`<circle cx="${i}" cy="${e}" r="${t}" stroke="${n}" fill="${s}"/>`;function ta(i,e,t,n,s=!1){return`<g transform="translate(${i} ${e})">${ui(0,0,t,"#b3d3bd","#0b2228")}
   <g class="${n?"spin":""}">${Di(8,r=>`<path d="M0 -3Q${t*.16} ${-t*.63} 0 ${-t*.92}L${t*.42} ${-t*.81}Q${t*.68} ${-t*.32} 0 -3" fill="${s?"#dca571":"#7bafa6"}" transform="rotate(${r*45})"/>`)}</g>
    ${ui(0,0,t*.28,"#b3d3bd","#0c3636")}${ui(0,0,t*.11,"#e7d08d","#e7d08d")}</g>`}function Sh(i,e){let t=i.hw,n=rn(i)&&e.motion,s=t.m2==="A"?176:322,r=(l,c)=>`<g data-pick="${l}" class="sheetPart${e.focus===l?" selected":""}">${c}</g>`,a=l=>`<g transform="translate(${222+l*21} ${t.ram==="open"?-11:0})">${Mt(0,41,16,112,"#213d36")}${Di(6,c=>Mt(3,47+c*17,10,12,"#64978f"))}</g>`,o=ji(i);return`<svg xmlns="${nf}" aria-hidden="true" viewBox="0 0 640 380">
  <defs><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse">${Mt(.5,.5,11,11,"none","#214044")}</pattern></defs>
  ${Mt(0,0,640,380,"url(#grid)","none")}
  ${Mt(40,18,367,344,"#143338")}
  ${Di(18,l=>`<path d="M55 ${80+l*8}h30l${70-l} 70h160l52 -52h25" fill="none" stroke="#326059"/>`)}
  ${Di(5,l=>Mt(21,62+l*45,39,36))}
  ${r("eps",Mt(80,29,100,21)+ts("M130 29V0",t.eps)+Vt("1 EPS "+(t.eps?"12V":"—"),88,45))}
  ${r("ram",Di(4,l=>Mt(222+l*21,41,16,112,"#091c20"))+a(1)+(t.ram==="single"?"":a(3))+Vt("2 RAM",225,28))}
  ${r("cooler",Mt(82,60,101,99)+ta(132,109,44,n)+Vt("6 FAN",174,150,13)+ts("M172 89H208V37",t.fan==="cpu"))}
  ${Di(4,l=>ui(389,42+l*20,6,"#a2bba9",{pass:"#b1f5a1",fail:"#ff734b",test:"#ffdf9a"}[o[l]]||"#162321")+Vt(["CPU","DRAM","VGA","BOOT"][l],322,46+l*20,13))}
  ${r("m2",Mt(82,176,160,29)+Mt(82,322,160,29)+Mt(82,s,160,29,"#644826","#efcb82")+Vt("4 M.2 "+(Pt(i).drive==="sata"?"SATA":"NVMe"),91,s+20,17)+Vt("A",65,196)+Vt("B",65,343))}
  ${r("gpu",Mt(57,217,243,92,"#122c30")+ta(105,263,38,n)+ta(188,263,38,n)+Vt("3 GPU",237,256)+ts("M260 217V180H361V121",t.gpu)+Vt("XR",239,279,20,"#efcb82"))}
  ${r("air",Mt(440,24,142,146)+ta(511,81,49,n,t.air==="in")+Vt("7 AIR "+(t.air==="in"?"IN":"OUT"),462,154,17)+ts("M440 100H416V138H381",!0))}
  ${r("sata",Mt(463,210,113,141,"#25443e")+Mt(470,217,100,60,"#d7e2c9")+Vt("5 SATA",479,242,19,"#19292a")+Vt("1 TB",481,265,14,"#19292a")+Di(8,l=>Mt(477+l*11,293,2+l%4,29,"#b8c2ac","none"))+Mt(376,206,24,32)+Mt(376,266,24,32)+ts(`M463 232H426V${t.sata===2?281:223}H401`,t.sata!==0,"#ee765b")+Vt("1",357,229)+Vt("2",357,288)+ts("M576 265H641",t.power)+Vt("DC",590,249))}
  </svg>`}function Mh(i,e,t,n,s,r){let a=[[],[]],o=e<530?5:14;for(let[g,[S,p]]of Object.entries(i))S<-15||p<-15||S>e+15||p>t+15||a[S<e*.48?0:1].push({k:g,x:S,y:p});let[l]=Qr(r,s),c=l?"#94ffba":"#ff9b67",h=(n[s]||[]).map(g=>{let S=g.map(([M,P])=>Zs(M)+","+Zs(P)).join(" "),[p,m]=[g[0],g.at(-1)];return`<polyline points="${S}" fill="none" stroke="#0a2226" stroke-width="5"/>
   <polyline class="${l&&rn(r)?"flow":""}" points="${S}" fill="none" stroke="${c}" stroke-width="2.3" stroke-dasharray="${l?"9 2":"3 6"}"/>
   ${ui(...p,4,c,"#193030")}${ui(...m,4,c,"#193030")}`}).join(""),d=e<600?48:53,u=t-50,f=[];for(let g=0;g<2;g++){let S=a[g].sort((M,P)=>M.y-P.y),p=Math.min(41,(u-d)/Math.max(1,S.length-1)),m=d-p;S.forEach(({k:M,x:P,y:b},E)=>{let T=tf(b,m+p,u-(S.length-E-1)*p);m=T;let _=Hs[Hn.indexOf(M)],x=M===s?"#a0f4bd":"#f9cd80",w=g?e-o-60:o,C=g?w:w+60,R=C+(g?-1:1)*Math.min(18,Math.abs(C-P)*.43),N=`M${Zs(P)} ${Zs(b)}L${R} ${Zs(T)}H${C}`;f.push(`<path d="${N}" stroke="#0a191a" stroke-width="3.7" fill="none"/><path d="${N}" stroke="${x}" stroke-width="1.5" fill="none"/>
      ${ui(P,b,M===s?10:4.7,x,"#142527")}${ui(P,b,1.1,x,x)}
      <g data-pick="${M}">${Mt(w,T-13,60,26,"#112427",x)}${Vt(Hn.indexOf(M)+1+" "+_,w+8,T+4.4,13.4,x)}</g>`)})}return`<svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 ${e} ${t}">${h}${f.join("")}</svg>`}var eu=0,Wl=1,tu=2;var ki=1,nu=2,Is=3,Ai=0,Qt=1,On=2,Vi=0,Ls=1,Pr=2,Xl=3,ql=4,iu=5;var Gi=100,su=101,ru=102,au=103,ou=104,lu=200,cu=201,hu=202,uu=203,Yl=204,$l=205,du=206,fu=207,pu=208,mu=209,gu=210,_u=211,xu=212,vu=213,yu=214,Ea=0,Ca=1,Ra=2,ys=3,Pa=4,Ia=5,La=6,Da=7,Zl=0,Su=1,Mu=2,Fn=0,Kl=1,Jl=2,jl=3,Ql=4,ec=5,tc=6,nc=7;var ic=300,Hi=301,Ds=302,Ns=303,so=304,Ss=1e3,Ln=1001,Na=1002,Lt=1003,bu=1004;var Ir=1005;var Ot=1006,ro=1007;var ti=1008;var en=1009,sc=1010,rc=1011,Us=1012,ao=1013,Tn=1014,wn=1015,En=1016,oo=1017,lo=1018,Wi=1020,ac=35902,oc=35899,lc=1021,cc=1022,Cn=1023,jn=1026,ni=1027,hc=1028,co=1029,Ti=1030,ho=1031;var uo=1033,Lr=33776,Dr=33777,Nr=33778,Ur=33779,fo=35840,po=35841,mo=35842,go=35843,_o=36196,xo=37492,vo=37496,yo=37488,So=37489,Or=37490,Mo=37491,bo=37808,Ao=37809,To=37810,wo=37811,Eo=37812,Co=37813,Ro=37814,Po=37815,Io=37816,Lo=37817,Do=37818,No=37819,Uo=37820,Oo=37821,Fo=36492,Bo=36494,zo=36495,ko=36283,Vo=36284,Fr=36285,Go=36286;var ar=2300,Ua=2301,Ta=2302,Ol=2303,Fl=2400,Bl=2401,zl=2402;var Au=3200;var Ho=0,Tu=1,ii="",Kt="srgb",or="srgb-linear",lr="linear",tt="srgb";var wa=7680;var wu=519,Eu=512,Cu=513,Ru=514,uc=515,Pu=516,Iu=517,dc=518,fc=519,pc=35044;var mc="300 es",dn=2e3,Ms=2001;function sf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function rf(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function cr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Lu(){let i=cr("canvas");return i.style.display="block",i}var bh={},bs=null;function hr(...i){let e="THREE."+i.shift();bs?bs("log",e,...i):console.log(e,...i)}function Du(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Pe(...i){i=Du(i);let e="THREE."+i.shift();if(bs)bs("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Le(...i){i=Du(i);let e="THREE."+i.shift();if(bs)bs("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function ir(...i){let e=i.join(" ");e in bh||(bh[e]=!0,Pe(...i))}function Nu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Uu={[Ea]:Ea,[Ra]:La,[Pa]:Pa,[ys]:Ia,[Ca]:Ca,[La]:Ra,[Da]:Da,[Ia]:ys},Nn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Gt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ah=1234567,sr=Math.PI/180,As=180/Math.PI;function wi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Gt[i&255]+Gt[i>>8&255]+Gt[i>>16&255]+Gt[i>>24&255]+"-"+Gt[e&255]+Gt[e>>8&255]+"-"+Gt[e>>16&15|64]+Gt[e>>24&255]+"-"+Gt[t&63|128]+Gt[t>>8&255]+"-"+Gt[t>>16&255]+Gt[t>>24&255]+Gt[n&255]+Gt[n>>8&255]+Gt[n>>16&255]+Gt[n>>24&255]).toLowerCase()}function qe(i,e,t){return Math.max(e,Math.min(t,i))}function gc(i,e){return(i%e+e)%e}function af(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function of(i,e,t){return i!==e?(t-i)/(e-i):0}function rr(i,e,t){return(1-t)*i+t*e}function lf(i,e,t,n){return rr(i,e,1-Math.exp(-t*n))}function cf(i,e=1){return e-Math.abs(gc(i,e*2)-e)}function hf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function uf(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function df(i,e){return i+Math.floor(Math.random()*(e-i+1))}function ff(i,e){return i+Math.random()*(e-i)}function pf(i){return i*(.5-Math.random())}function mf(i){i!==void 0&&(Ah=i);let e=Ah+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function gf(i){return i*sr}function _f(i){return i*As}function xf(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function vf(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function _c(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function yf(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),d=r((e-n)/2),u=a((e-n)/2),f=r((n-e)/2),g=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*d,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*f,o*c);break;case"YXY":i.set(l*f,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*f,o*h,o*c);break;default:Pe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Wo(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function xc(i,e){if(e.constructor===Float32Array)return i;let t=Wo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function vc(i,e){if(e.constructor===Float32Array)return i;let t=Wo(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var yc={DEG2RAD:sr,RAD2DEG:As,generateUUID:wi,clamp:qe,euclideanModulo:gc,mapLinear:af,inverseLerp:of,lerp:rr,damp:lf,pingpong:cf,smoothstep:hf,smootherstep:uf,randInt:df,randFloat:ff,randFloatSpread:pf,seededRandom:mf,degToRad:gf,radToDeg:_f,isPowerOfTwo:xf,ceilPowerOfTwo:vf,floorPowerOfTwo:_c,setQuaternionFromProperEuler:yf,normalize:vc,denormalize:xc},Ne=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],f=r[a+1],g=r[a+2],S=r[a+3];if(d!==S||l!==u||c!==f||h!==g){let p=l*u+c*f+h*g+d*S;p<0&&(u=-u,f=-f,g=-g,S=-S,p=-p);let m=1-o;if(p<.9995){let M=Math.acos(p),P=Math.sin(M);m=Math.sin(m*M)/P,o=Math.sin(o*M)/P,l=l*m+u*o,c=c*m+f*o,h=h*m+g*o,d=d*m+S*o}else{l=l*m+u*o,c=c*m+f*o,h=h*m+g*o,d=d*m+S*o;let M=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=M,c*=M,h*=M,d*=M}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],f=r[a+2],g=r[a+3];return e[t]=o*g+h*d+l*f-c*u,e[t+1]=l*g+h*u+c*d-o*f,e[t+2]=c*g+h*f+o*u-l*d,e[t+3]=h*g-o*d-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),f=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d-u*f*g;break;case"YXZ":this._x=u*h*d+c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d+u*f*g;break;case"ZXY":this._x=u*h*d-c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d-u*f*g;break;case"ZYX":this._x=u*h*d-c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d+u*f*g;break;case"YZX":this._x=u*h*d+c*f*g,this._y=c*f*d+u*h*g,this._z=c*h*g-u*f*d,this._w=c*h*d-u*f*g;break;case"XZY":this._x=u*h*d-c*f*g,this._y=c*f*d-u*h*g,this._z=c*h*g+u*f*d,this._w=c*h*d+u*f*g;break;default:Pe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=n+o+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>d){let f=2*Math.sqrt(1+n-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>d){let f=2*Math.sqrt(1+o-n-d);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(qe(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Th.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Th.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),d=2*(r*n-a*t);return this.x=t+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return dl.copy(this).projectOnVector(e),this.sub(dl)}reflect(e){return this.sub(dl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},dl=new B,Th=new fn,Ue=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],f=n[5],g=n[8],S=s[0],p=s[3],m=s[6],M=s[1],P=s[4],b=s[7],E=s[2],T=s[5],_=s[8];return r[0]=a*S+o*M+l*E,r[3]=a*p+o*P+l*T,r[6]=a*m+o*b+l*_,r[1]=c*S+h*M+d*E,r[4]=c*p+h*P+d*T,r[7]=c*m+h*b+d*_,r[2]=u*S+f*M+g*E,r[5]=u*p+f*P+g*T,r[8]=u*m+f*b+g*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*r,f=c*r-a*l,g=t*d+n*u+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let S=1/g;return e[0]=d*S,e[1]=(s*c-h*n)*S,e[2]=(o*n-s*a)*S,e[3]=u*S,e[4]=(h*t-s*l)*S,e[5]=(s*r-o*t)*S,e[6]=f*S,e[7]=(n*l-c*t)*S,e[8]=(a*t-n*r)*S,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return ir("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(fl.makeScale(e,t)),this}rotate(e){return ir("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(fl.makeRotation(-e)),this}translate(e,t){return ir("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(fl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},fl=new Ue,wh=new Ue().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Eh=new Ue().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Sf(){let i={enabled:!0,workingColorSpace:or,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===tt&&(s.r=Jn(s.r),s.g=Jn(s.g),s.b=Jn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===tt&&(s.r=vs(s.r),s.g=vs(s.g),s.b=vs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ii?lr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[or]:{primaries:e,whitePoint:n,transfer:lr,toXYZ:wh,fromXYZ:Eh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Kt},outputColorSpaceConfig:{drawingBufferColorSpace:Kt}},[Kt]:{primaries:e,whitePoint:n,transfer:tt,toXYZ:wh,fromXYZ:Eh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Kt}}}),i}var Ke=Sf();function Jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function vs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var ns,Oa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ns===void 0&&(ns=cr("canvas")),ns.width=e.width,ns.height=e.height;let s=ns.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=ns}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=cr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Jn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Jn(t[n]/255)*255):t[n]=Jn(t[n]);return{data:t,width:e.width,height:e.height}}else return Pe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Mf=0,Ts=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Mf++}),this.uuid=wi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(pl(s[a].image)):r.push(pl(s[a]))}else r=pl(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function pl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Oa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Pe("Texture: Unable to serialize Texture."),{})}var bf=0,ml=new B,jt=class i extends Nn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Ln,s=Ln,r=Ot,a=ti,o=Cn,l=en,c=i.DEFAULT_ANISOTROPY,h=ii){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:bf++}),this.uuid=wi(),this.name="",this.source=new Ts(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ne(0,0),this.repeat=new Ne(1,1),this.center=new Ne(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ue,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ml).x}get height(){return this.source.getSize(ml).y}get depth(){return this.source.getSize(ml).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Pe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Pe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ic)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ss:e.x=e.x-Math.floor(e.x);break;case Ln:e.x=e.x<0?0:1;break;case Na:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ss:e.y=e.y-Math.floor(e.y);break;case Ln:e.y=e.y<0?0:1;break;case Na:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};jt.DEFAULT_IMAGE=null;jt.DEFAULT_MAPPING=ic;jt.DEFAULT_ANISOTROPY=1;var mt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],g=l[9],S=l[2],p=l[6],m=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-S)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+S)<.1&&Math.abs(g+p)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let P=(c+1)/2,b=(f+1)/2,E=(m+1)/2,T=(h+u)/4,_=(d+S)/4,x=(g+p)/4;return P>b&&P>E?P<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(P),s=T/n,r=_/n):b>E?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=T/s,r=x/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=_/r,s=x/r),this.set(n,s,r,t),this}let M=Math.sqrt((p-g)*(p-g)+(d-S)*(d-S)+(u-h)*(u-h));return Math.abs(M)<.001&&(M=1),this.x=(p-g)/M,this.y=(d-S)/M,this.z=(u-h)/M,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this.w=qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this.w=qe(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Fa=class extends Nn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ot,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new mt(0,0,e,t),this.scissorTest=!1,this.viewport=new mt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new jt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ot,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ts(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ln=class extends Fa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ur=class extends jt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Lt,this.minFilter=Lt,this.wrapR=Ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ba=class extends jt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Lt,this.minFilter=Lt,this.wrapR=Ln,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ut=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,l,c,h,d,u,f,g,S,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,d,u,f,g,S,p)}set(e,t,n,s,r,a,o,l,c,h,d,u,f,g,S,p){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=d,m[14]=u,m[3]=f,m[7]=g,m[11]=S,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/is.setFromMatrixColumn(e,0).length(),r=1/is.setFromMatrixColumn(e,1).length(),a=1/is.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=a*h,f=a*d,g=o*h,S=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+g*c,t[5]=u-S*c,t[9]=-o*l,t[2]=S-u*c,t[6]=g+f*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*h,f=l*d,g=c*h,S=c*d;t[0]=u+S*o,t[4]=g*o-f,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=f*o-g,t[6]=S+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*h,f=l*d,g=c*h,S=c*d;t[0]=u-S*o,t[4]=-a*d,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*h,t[9]=S-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*h,f=a*d,g=o*h,S=o*d;t[0]=l*h,t[4]=g*c-f,t[8]=u*c+S,t[1]=l*d,t[5]=S*c+u,t[9]=f*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,f=a*c,g=o*l,S=o*c;t[0]=l*h,t[4]=S-u*d,t[8]=g*d+f,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*d+g,t[10]=u-S*d}else if(e.order==="XZY"){let u=a*l,f=a*c,g=o*l,S=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+S,t[5]=a*h,t[9]=f*d-g,t[2]=g*d-f,t[6]=o*h,t[10]=S*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Af,e,Tf)}lookAt(e,t,n){let s=this.elements;return an.subVectors(e,t),an.lengthSq()===0&&(an.z=1),an.normalize(),di.crossVectors(n,an),di.lengthSq()===0&&(Math.abs(n.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),di.crossVectors(n,an)),di.normalize(),na.crossVectors(an,di),s[0]=di.x,s[4]=na.x,s[8]=an.x,s[1]=di.y,s[5]=na.y,s[9]=an.y,s[2]=di.z,s[6]=na.z,s[10]=an.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],f=n[13],g=n[2],S=n[6],p=n[10],m=n[14],M=n[3],P=n[7],b=n[11],E=n[15],T=s[0],_=s[4],x=s[8],w=s[12],C=s[1],R=s[5],N=s[9],z=s[13],I=s[2],H=s[6],F=s[10],O=s[14],j=s[3],W=s[7],Y=s[11],ee=s[15];return r[0]=a*T+o*C+l*I+c*j,r[4]=a*_+o*R+l*H+c*W,r[8]=a*x+o*N+l*F+c*Y,r[12]=a*w+o*z+l*O+c*ee,r[1]=h*T+d*C+u*I+f*j,r[5]=h*_+d*R+u*H+f*W,r[9]=h*x+d*N+u*F+f*Y,r[13]=h*w+d*z+u*O+f*ee,r[2]=g*T+S*C+p*I+m*j,r[6]=g*_+S*R+p*H+m*W,r[10]=g*x+S*N+p*F+m*Y,r[14]=g*w+S*z+p*O+m*ee,r[3]=M*T+P*C+b*I+E*j,r[7]=M*_+P*R+b*H+E*W,r[11]=M*x+P*N+b*F+E*Y,r[15]=M*w+P*z+b*O+E*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],f=e[14],g=e[3],S=e[7],p=e[11],m=e[15],M=l*f-c*u,P=o*f-c*d,b=o*u-l*d,E=a*f-c*h,T=a*u-l*h,_=a*d-o*h;return t*(S*M-p*P+m*b)-n*(g*M-p*E+m*T)+s*(g*P-S*E+m*_)-r*(g*b-S*T+p*_)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],f=e[11],g=e[12],S=e[13],p=e[14],m=e[15],M=t*o-n*a,P=t*l-s*a,b=t*c-r*a,E=n*l-s*o,T=n*c-r*o,_=s*c-r*l,x=h*S-d*g,w=h*p-u*g,C=h*m-f*g,R=d*p-u*S,N=d*m-f*S,z=u*m-f*p,I=M*z-P*N+b*R+E*C-T*w+_*x;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/I;return e[0]=(o*z-l*N+c*R)*H,e[1]=(s*N-n*z-r*R)*H,e[2]=(S*_-p*T+m*E)*H,e[3]=(u*T-d*_-f*E)*H,e[4]=(l*C-a*z-c*w)*H,e[5]=(t*z-s*C+r*w)*H,e[6]=(p*b-g*_-m*P)*H,e[7]=(h*_-u*b+f*P)*H,e[8]=(a*N-o*C+c*x)*H,e[9]=(n*C-t*N-r*x)*H,e[10]=(g*T-S*b+m*M)*H,e[11]=(d*b-h*T-f*M)*H,e[12]=(o*w-a*R-l*x)*H,e[13]=(t*R-n*w+s*x)*H,e[14]=(S*P-g*E-p*M)*H,e[15]=(h*E-d*P+u*M)*H,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,d=o+o,u=r*c,f=r*h,g=r*d,S=a*h,p=a*d,m=o*d,M=l*c,P=l*h,b=l*d,E=n.x,T=n.y,_=n.z;return s[0]=(1-(S+m))*E,s[1]=(f+b)*E,s[2]=(g-P)*E,s[3]=0,s[4]=(f-b)*T,s[5]=(1-(u+m))*T,s[6]=(p+M)*T,s[7]=0,s[8]=(g+P)*_,s[9]=(p-M)*_,s[10]=(1-(u+S))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=is.set(s[0],s[1],s[2]).length(),o=is.set(s[4],s[5],s[6]).length(),l=is.set(s[8],s[9],s[10]).length();r<0&&(a=-a),xn.copy(this);let c=1/a,h=1/o,d=1/l;return xn.elements[0]*=c,xn.elements[1]*=c,xn.elements[2]*=c,xn.elements[4]*=h,xn.elements[5]*=h,xn.elements[6]*=h,xn.elements[8]*=d,xn.elements[9]*=d,xn.elements[10]*=d,t.setFromRotationMatrix(xn),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=dn,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),g,S;if(l)g=r/(a-r),S=a*r/(a-r);else if(o===dn)g=-(a+r)/(a-r),S=-2*a*r/(a-r);else if(o===Ms)g=-a/(a-r),S=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=S,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=dn,l=!1){let c=this.elements,h=2/(t-e),d=2/(n-s),u=-(t+e)/(t-e),f=-(n+s)/(n-s),g,S;if(l)g=1/(a-r),S=a/(a-r);else if(o===dn)g=-2/(a-r),S=-(a+r)/(a-r);else if(o===Ms)g=-1/(a-r),S=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=g,c[14]=S,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},is=new B,xn=new ut,Af=new B(0,0,0),Tf=new B(1,1,1),di=new B,na=new B,an=new B,Ch=new ut,Rh=new fn,bn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(qe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-qe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(qe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Pe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ch.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ch,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Rh.setFromEuler(this),this.setFromQuaternion(Rh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};bn.DEFAULT_ORDER="XYZ";var ws=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},wf=0,Ph=new B,ss=new fn,Xn=new ut,ia=new B,Ks=new B,Ef=new B,Cf=new fn,Ih=new B(1,0,0),Lh=new B(0,1,0),Dh=new B(0,0,1),Nh={type:"added"},Rf={type:"removed"},rs={type:"childadded",child:null},gl={type:"childremoved",child:null},Ft=class i extends Nn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wf++}),this.uuid=wi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new B,t=new bn,n=new fn,s=new B(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ut},normalMatrix:{value:new Ue}}),this.matrix=new ut,this.matrixWorld=new ut,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ws,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ss.setFromAxisAngle(e,t),this.quaternion.multiply(ss),this}rotateOnWorldAxis(e,t){return ss.setFromAxisAngle(e,t),this.quaternion.premultiply(ss),this}rotateX(e){return this.rotateOnAxis(Ih,e)}rotateY(e){return this.rotateOnAxis(Lh,e)}rotateZ(e){return this.rotateOnAxis(Dh,e)}translateOnAxis(e,t){return Ph.copy(e).applyQuaternion(this.quaternion),this.position.add(Ph.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ih,e)}translateY(e){return this.translateOnAxis(Lh,e)}translateZ(e){return this.translateOnAxis(Dh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Xn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ia.copy(e):ia.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xn.lookAt(Ks,ia,this.up):Xn.lookAt(ia,Ks,this.up),this.quaternion.setFromRotationMatrix(Xn),s&&(Xn.extractRotation(s.matrixWorld),ss.setFromRotationMatrix(Xn),this.quaternion.premultiply(ss.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Le("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Nh),rs.child=e,this.dispatchEvent(rs),rs.child=null):Le("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Rf),gl.child=e,this.dispatchEvent(gl),gl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Xn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Xn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Xn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Nh),rs.child=e,this.dispatchEvent(rs),rs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,e,Ef),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,Cf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ft.DEFAULT_UP=new B(0,1,0);Ft.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Dn=class extends Ft{constructor(){super(),this.isGroup=!0,this.type="Group"}},Pf={type:"move"},Es=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let S of e.hand.values()){let p=t.getJointPose(S,n),m=this._getHandJoint(c,S);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,g=.005;c.inputState.pinching&&u>f+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Pf)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Dn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Ou={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},fi={h:0,s:0,l:0},sa={h:0,s:0,l:0};function _l(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Ve=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Kt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ke.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Ke.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ke.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Ke.workingColorSpace){if(e=gc(e,1),t=qe(t,0,1),n=qe(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=_l(a,r,e+1/3),this.g=_l(a,r,e),this.b=_l(a,r,e-1/3)}return Ke.colorSpaceToWorking(this,s),this}setStyle(e,t=Kt){function n(r){r!==void 0&&parseFloat(r)<1&&Pe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Pe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Pe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Kt){let n=Ou[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Pe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Jn(e.r),this.g=Jn(e.g),this.b=Jn(e.b),this}copyLinearToSRGB(e){return this.r=vs(e.r),this.g=vs(e.g),this.b=vs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Kt){return Ke.workingToColorSpace(Ht.copy(this),e),Math.round(qe(Ht.r*255,0,255))*65536+Math.round(qe(Ht.g*255,0,255))*256+Math.round(qe(Ht.b*255,0,255))}getHexString(e=Kt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ke.workingColorSpace){Ke.workingToColorSpace(Ht.copy(this),t);let n=Ht.r,s=Ht.g,r=Ht.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ke.workingColorSpace){return Ke.workingToColorSpace(Ht.copy(this),t),e.r=Ht.r,e.g=Ht.g,e.b=Ht.b,e}getStyle(e=Kt){Ke.workingToColorSpace(Ht.copy(this),e);let t=Ht.r,n=Ht.g,s=Ht.b;return e!==Kt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(fi),this.setHSL(fi.h+e,fi.s+t,fi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fi),e.getHSL(sa);let n=rr(fi.h,sa.h,t),s=rr(fi.s,sa.s,t),r=rr(fi.l,sa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ht=new Ve;Ve.NAMES=Ou;var dr=class extends Ft{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new bn,this.environmentIntensity=1,this.environmentRotation=new bn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},vn=new B,qn=new B,xl=new B,Yn=new B,as=new B,os=new B,Uh=new B,vl=new B,yl=new B,Sl=new B,Ml=new mt,bl=new mt,Al=new mt,Kn=class i{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),vn.subVectors(e,t),s.cross(vn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){vn.subVectors(s,t),qn.subVectors(n,t),xl.subVectors(e,t);let a=vn.dot(vn),o=vn.dot(qn),l=vn.dot(xl),c=qn.dot(qn),h=qn.dot(xl),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-o*h)*u,g=(a*h-o*l)*u;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Yn)===null?!1:Yn.x>=0&&Yn.y>=0&&Yn.x+Yn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Yn.x),l.addScaledVector(a,Yn.y),l.addScaledVector(o,Yn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Ml.setScalar(0),bl.setScalar(0),Al.setScalar(0),Ml.fromBufferAttribute(e,t),bl.fromBufferAttribute(e,n),Al.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Ml,r.x),a.addScaledVector(bl,r.y),a.addScaledVector(Al,r.z),a}static isFrontFacing(e,t,n,s){return vn.subVectors(n,t),qn.subVectors(e,t),vn.cross(qn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vn.subVectors(this.c,this.b),qn.subVectors(this.a,this.b),vn.cross(qn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;as.subVectors(s,n),os.subVectors(r,n),vl.subVectors(e,n);let l=as.dot(vl),c=os.dot(vl);if(l<=0&&c<=0)return t.copy(n);yl.subVectors(e,s);let h=as.dot(yl),d=os.dot(yl);if(h>=0&&d<=h)return t.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(n).addScaledVector(as,a);Sl.subVectors(e,r);let f=as.dot(Sl),g=os.dot(Sl);if(g>=0&&f<=g)return t.copy(r);let S=f*c-l*g;if(S<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(os,o);let p=h*g-f*d;if(p<=0&&d-h>=0&&f-g>=0)return Uh.subVectors(r,s),o=(d-h)/(d-h+(f-g)),t.copy(s).addScaledVector(Uh,o);let m=1/(p+S+u);return a=S*m,o=u*m,t.copy(n).addScaledVector(as,a).addScaledVector(os,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},_i=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(yn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(yn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=yn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,yn):yn.fromBufferAttribute(r,a),yn.applyMatrix4(e.matrixWorld),this.expandByPoint(yn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ra.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ra.copy(n.boundingBox)),ra.applyMatrix4(e.matrixWorld),this.union(ra)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,yn),yn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Js),aa.subVectors(this.max,Js),ls.subVectors(e.a,Js),cs.subVectors(e.b,Js),hs.subVectors(e.c,Js),pi.subVectors(cs,ls),mi.subVectors(hs,cs),Ni.subVectors(ls,hs);let t=[0,-pi.z,pi.y,0,-mi.z,mi.y,0,-Ni.z,Ni.y,pi.z,0,-pi.x,mi.z,0,-mi.x,Ni.z,0,-Ni.x,-pi.y,pi.x,0,-mi.y,mi.x,0,-Ni.y,Ni.x,0];return!Tl(t,ls,cs,hs,aa)||(t=[1,0,0,0,1,0,0,0,1],!Tl(t,ls,cs,hs,aa))?!1:(oa.crossVectors(pi,mi),t=[oa.x,oa.y,oa.z],Tl(t,ls,cs,hs,aa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,yn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(yn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:($n[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$n[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$n[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$n[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$n[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$n[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$n[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$n[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($n),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},$n=[new B,new B,new B,new B,new B,new B,new B,new B],yn=new B,ra=new _i,ls=new B,cs=new B,hs=new B,pi=new B,mi=new B,Ni=new B,Js=new B,aa=new B,oa=new B,Ui=new B;function Tl(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ui.fromArray(i,r);let o=s.x*Math.abs(Ui.x)+s.y*Math.abs(Ui.y)+s.z*Math.abs(Ui.z),l=e.dot(Ui),c=t.dot(Ui),h=n.dot(Ui);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var bt=new B,la=new Ne,If=0,Mn=class extends Nn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:If++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=pc,this.updateRanges=[],this.gpuType=wn,this.version=0,this._normalizationScale=e!==void 0?Wo(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)la.fromBufferAttribute(this,t),la.applyMatrix3(e),this.setXY(t,la.x,la.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix3(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyMatrix4(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.applyNormalMatrix(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)bt.fromBufferAttribute(this,t),bt.transformDirection(e),this.setXYZ(t,bt.x,bt.y,bt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):xc(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):vc(e,this.array)}};var fr=class extends Mn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var pr=class extends Mn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Ut=class extends Mn{constructor(e,t,n){super(new Float32Array(e),t,n)}},Lf=new _i,js=new B,wl=new B,Cs=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Lf.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;js.subVectors(e,this.center);let t=js.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(js,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(wl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(js.copy(e.center).add(wl)),this.expandByPoint(js.copy(e.center).sub(wl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Df=0,un=new ut,El=new Ft,us=new B,on=new _i,Qs=new _i,It=new B,pn=class i extends Nn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Df++}),this.uuid=wi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(sf(e)?pr:fr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ue().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return un.makeRotationFromQuaternion(e),this.applyMatrix4(un),this}rotateX(e){return un.makeRotationX(e),this.applyMatrix4(un),this}rotateY(e){return un.makeRotationY(e),this.applyMatrix4(un),this}rotateZ(e){return un.makeRotationZ(e),this.applyMatrix4(un),this}translate(e,t,n){return un.makeTranslation(e,t,n),this.applyMatrix4(un),this}scale(e,t,n){return un.makeScale(e,t,n),this.applyMatrix4(un),this}lookAt(e){return El.lookAt(e),El.updateMatrix(),this.applyMatrix4(El.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(us).negate(),this.translate(us.x,us.y,us.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ut(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Pe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _i);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];on.setFromBufferAttribute(r),this.morphTargetsRelative?(It.addVectors(this.boundingBox.min,on.min),this.boundingBox.expandByPoint(It),It.addVectors(this.boundingBox.max,on.max),this.boundingBox.expandByPoint(It)):(this.boundingBox.expandByPoint(on.min),this.boundingBox.expandByPoint(on.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Le('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cs);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){let n=this.boundingSphere.center;if(on.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Qs.setFromBufferAttribute(o),this.morphTargetsRelative?(It.addVectors(on.min,Qs.min),on.expandByPoint(It),It.addVectors(on.max,Qs.max),on.expandByPoint(It)):(on.expandByPoint(Qs.min),on.expandByPoint(Qs.max))}on.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)It.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(It));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)It.fromBufferAttribute(o,c),l&&(us.fromBufferAttribute(e,c),It.add(us)),s=Math.max(s,n.distanceToSquared(It))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Le('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Le("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Mn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let w=0;w<n.count;w++)o[w]=new B,l[w]=new B;let h=new B,d=new B,u=new B,f=new Ne,g=new Ne,S=new Ne,p=new B,m=new B;function M(w,C,R){c[w]=c[C]=c[R]=1,h.fromBufferAttribute(n,w),d.fromBufferAttribute(n,C),u.fromBufferAttribute(n,R),f.fromBufferAttribute(r,w),g.fromBufferAttribute(r,C),S.fromBufferAttribute(r,R),d.sub(h),u.sub(h),g.sub(f),S.sub(f);let N=1/(g.x*S.y-S.x*g.y);isFinite(N)&&(p.copy(d).multiplyScalar(S.y).addScaledVector(u,-g.y).multiplyScalar(N),m.copy(u).multiplyScalar(g.x).addScaledVector(d,-S.x).multiplyScalar(N),o[w].add(p),o[C].add(p),o[R].add(p),l[w].add(m),l[C].add(m),l[R].add(m))}let P=this.groups;P.length===0&&(P=[{start:0,count:e.count}]);for(let w=0,C=P.length;w<C;++w){let R=P[w],N=R.start,z=R.count;for(let I=N,H=N+z;I<H;I+=3)M(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let b=new B,E=new B,T=new B,_=new B;function x(w){T.fromBufferAttribute(s,w),_.copy(T);let C=o[w];b.copy(C),b.sub(T.multiplyScalar(T.dot(C))).normalize(),E.crossVectors(_,C);let N=E.dot(l[w])<0?-1:1;a.setXYZW(w,b.x,b.y,b.z,N)}for(let w=0,C=n.count;w<C;++w)c[w]&&x(w);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Mn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new B,r=new B,a=new B,o=new B,l=new B,c=new B,h=new B,d=new B;if(e)for(let u=0,f=e.count;u<f;u+=3){let g=e.getX(u+0),S=e.getX(u+1),p=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,S),a.fromBufferAttribute(t,p),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,S),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(S,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)It.fromBufferAttribute(e,t),It.normalize(),e.setXYZ(t,It.x,It.y,It.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),f=0,g=0;for(let S=0,p=l.length;S<p;S++){o.isInterleavedBufferAttribute?f=l[S]*o.data.stride+o.offset:f=l[S]*h;for(let m=0;m<h;m++)u[g++]=c[f++]}return new Mn(u,h,d)}if(this.index===null)return Pe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=e(u,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},za=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=pc,this.updateRanges=[],this.version=0,this.uuid=wi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Oh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Oh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Oh(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=wi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Zt=new B,mr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Wo(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.applyMatrix4(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.applyNormalMatrix(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.transformDirection(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){hr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Mn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){hr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):xc(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):vc(e,this.data.array)}},Cl=new B,Nf=new B,Uf=new Ue,Sn=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Cl.subVectors(n,t).cross(Nf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Cl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Uf.getNormalMatrix(e),s=this.coplanarPoint(Cl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Of=0,Qn=class extends Nn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Of++}),this.uuid=wi(),this.name="",this.type="Material",this.blending=Ls,this.side=Ai,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Yl,this.blendDst=$l,this.blendEquation=Gi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ve(0,0,0),this.blendAlpha=0,this.depthFunc=ys,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=wa,this.stencilZFail=wa,this.stencilZPass=wa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Pe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Pe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ve().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Sn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ne().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ne().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Rs=class extends Qn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ve(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ds,er=new B,fs=new B,ps=new B,ms=new Ne,tr=new Ne,Fu=new ut,ca=new B,nr=new B,ha=new B,Fh=new Ne,Rl=new Ne,Bh=new Ne,gr=class extends Ft{constructor(e=new Rs){if(super(),this.isSprite=!0,this.type="Sprite",ds===void 0){ds=new pn;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new za(t,5);ds.setIndex([0,1,2,0,2,3]),ds.setAttribute("position",new mr(n,3,0,!1)),ds.setAttribute("uv",new mr(n,2,3,!1))}this.geometry=ds,this.material=e,this.center=new Ne(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Le('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),fs.setFromMatrixScale(this.matrixWorld),Fu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ps.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&fs.multiplyScalar(-ps.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;ua(ca.set(-.5,-.5,0),ps,a,fs,s,r),ua(nr.set(.5,-.5,0),ps,a,fs,s,r),ua(ha.set(.5,.5,0),ps,a,fs,s,r),Fh.set(0,0),Rl.set(1,0),Bh.set(1,1);let o=e.ray.intersectTriangle(ca,nr,ha,!1,er);if(o===null&&(ua(nr.set(-.5,.5,0),ps,a,fs,s,r),Rl.set(0,1),o=e.ray.intersectTriangle(ca,ha,nr,!1,er),o===null))return;let l=e.ray.origin.distanceTo(er);l<e.near||l>e.far||t.push({distance:l,point:er.clone(),uv:Kn.getInterpolation(er,ca,nr,ha,Fh,Rl,Bh,new Ne),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ua(i,e,t,n,s,r){ms.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(tr.x=r*ms.x-s*ms.y,tr.y=s*ms.x+r*ms.y):tr.copy(ms),i.copy(e),i.x+=tr.x,i.y+=tr.y,i.applyMatrix4(Fu)}var Zn=new B,Pl=new B,da=new B,fa=new B,_r=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Zn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Zn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Zn.copy(this.origin).addScaledVector(this.direction,t),Zn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Pl.copy(e).add(t).multiplyScalar(.5),da.copy(t).sub(e).normalize(),fa.copy(this.origin).sub(Pl);let r=e.distanceTo(t)*.5,a=-this.direction.dot(da),o=fa.dot(this.direction),l=-fa.dot(da),c=fa.lengthSq(),h=Math.abs(1-a*a),d,u,f,g;if(h>0)if(d=a*l-o,u=a*o-l,g=r*h,d>=0)if(u>=-g)if(u<=g){let S=1/h;d*=S,u*=S,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-g?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=g?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Pl).addScaledVector(da,u),f}intersectSphere(e,t){if(e.radius<0)return null;Zn.subVectors(e.center,this.origin);let n=Zn.dot(this.direction),s=Zn.dot(Zn)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Zn)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,f=e.z-a.z,g=t.x-a.x,S=t.y-a.y,p=t.z-a.z,m=n.x-a.x,M=n.y-a.y,P=n.z-a.z,b=Math.abs(l),E=Math.abs(c),T=Math.abs(h),_,x,w,C,R,N,z,I,H,F,O,j;if(b>=E&&b>=T?(w=l,N=d,H=g,j=m,l>=0?(_=c,x=h,C=u,R=f,z=S,I=p,F=M,O=P):(_=h,x=c,C=f,R=u,z=p,I=S,F=P,O=M)):E>=T?(w=c,N=u,H=S,j=M,c>=0?(_=h,x=l,C=f,R=d,z=p,I=g,F=P,O=m):(_=l,x=h,C=d,R=f,z=g,I=p,F=m,O=P)):(w=h,N=f,H=p,j=P,h>=0?(_=l,x=c,C=d,R=u,z=g,I=S,F=m,O=M):(_=c,x=l,C=u,R=d,z=S,I=g,F=M,O=m)),w===0)return null;let W=_/w,Y=x/w,ee=1/w,xe=C-W*N,Ie=R-Y*N,Z=z-W*H,ue=I-Y*H,ve=F-W*j,we=O-Y*j,fe=ve*ue-we*Z,Oe=xe*we-Ie*ve,vt=Z*Ie-ue*xe;if(s){if(fe<0||Oe<0||vt<0)return null}else if((fe<0||Oe<0||vt<0)&&(fe>0||Oe>0||vt>0))return null;let Ce=fe+Oe+vt;if(Ce===0)return null;let je=ee*(fe*N+Oe*H+vt*j);return(Ce>0?je<0:je>0)?null:this.at(je/Ce,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Bi=class extends Qn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ve(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bn,this.combine=Zl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},zh=new ut,Oi=new _r,pa=new Cs,kh=new B,ma=new B,ga=new B,_a=new B,Il=new B,xa=new B,Vh=new B,va=new B,Dt=class extends Ft{constructor(e=new pn,t=new Bi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){xa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],d=r[l];h!==0&&(Il.fromBufferAttribute(d,e),a?xa.addScaledVector(Il,h):xa.addScaledVector(Il.sub(t),h))}t.add(xa)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),pa.copy(n.boundingSphere),pa.applyMatrix4(r),Oi.copy(e.ray).recast(e.near),!(pa.containsPoint(Oi.origin)===!1&&(Oi.intersectSphere(pa,kh)===null||Oi.origin.distanceToSquared(kh)>(e.far-e.near)**2))&&(zh.copy(r).invert(),Oi.copy(e.ray).applyMatrix4(zh),!(n.boundingBox!==null&&Oi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Oi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,S=u.length;g<S;g++){let p=u[g],m=a[p.materialIndex],M=Math.max(p.start,f.start),P=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let b=M,E=P;b<E;b+=3){let T=o.getX(b),_=o.getX(b+1),x=o.getX(b+2);s=ya(this,m,e,n,c,h,d,T,_,x),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),S=Math.min(o.count,f.start+f.count);for(let p=g,m=S;p<m;p+=3){let M=o.getX(p),P=o.getX(p+1),b=o.getX(p+2);s=ya(this,a,e,n,c,h,d,M,P,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,S=u.length;g<S;g++){let p=u[g],m=a[p.materialIndex],M=Math.max(p.start,f.start),P=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let b=M,E=P;b<E;b+=3){let T=b,_=b+1,x=b+2;s=ya(this,m,e,n,c,h,d,T,_,x),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),S=Math.min(l.count,f.start+f.count);for(let p=g,m=S;p<m;p+=3){let M=p,P=p+1,b=p+2;s=ya(this,a,e,n,c,h,d,M,P,b),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function Ff(i,e,t,n,s,r,a,o){let l;if(e.side===Qt?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Ai,o),l===null)return null;va.copy(o),va.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(va);return c<t.near||c>t.far?null:{distance:c,point:va.clone(),object:i}}function ya(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,ma),i.getVertexPosition(l,ga),i.getVertexPosition(c,_a);let h=Ff(i,e,t,n,ma,ga,_a,Vh);if(h){let d=new B;Kn.getBarycoord(Vh,ma,ga,_a,d),s&&(h.uv=Kn.getInterpolatedAttribute(s,o,l,c,d,new Ne)),r&&(h.uv1=Kn.getInterpolatedAttribute(r,o,l,c,d,new Ne)),a&&(h.normal=Kn.getInterpolatedAttribute(a,o,l,c,d,new B),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new B,materialIndex:0};Kn.getNormal(ma,ga,_a,u.normal),h.face=u,h.barycoord=d}return h}var ka=class extends jt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Lt,h=Lt,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Fi=new Cs,Bf=new Ne(.5,.5),Sa=new B,xi=class{constructor(e=new Sn,t=new Sn,n=new Sn,s=new Sn,r=new Sn,a=new Sn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=dn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],g=r[8],S=r[9],p=r[10],m=r[11],M=r[12],P=r[13],b=r[14],E=r[15];if(s[0].setComponents(c-a,f-h,m-g,E-M).normalize(),s[1].setComponents(c+a,f+h,m+g,E+M).normalize(),s[2].setComponents(c+o,f+d,m+S,E+P).normalize(),s[3].setComponents(c-o,f-d,m-S,E-P).normalize(),n)s[4].setComponents(l,u,p,b).normalize(),s[5].setComponents(c-l,f-u,m-p,E-b).normalize();else if(s[4].setComponents(c-l,f-u,m-p,E-b).normalize(),t===dn)s[5].setComponents(c+l,f+u,m+p,E+b).normalize();else if(t===Ms)s[5].setComponents(l,u,p,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Fi)}intersectsSprite(e){Fi.center.set(0,0,0);let t=Bf.distanceTo(e.center);return Fi.radius=.7071067811865476+t,Fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Fi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Sa.x=s.normal.x>0?e.max.x:e.min.x,Sa.y=s.normal.y>0?e.max.y:e.min.y,Sa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Sa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Gh=new ut,Va=class i{constructor(){this.coordinateSystem=dn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Gh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new xi),n[s].setFromProjectionMatrix(Gh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new xi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var xr=class extends jt{constructor(e=[],t=Hi,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vr=class extends jt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ei=class extends jt{constructor(e,t,n=Tn,s,r,a,o=Lt,l=Lt,c,h=jn,d=1){if(h!==jn&&h!==ni)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ts(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},yr=class extends ei{constructor(e,t=Tn,n=Hi,s,r,a=Lt,o=Lt,l,c=jn){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Sr=class extends jt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},vi=class i extends pn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,f=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ut(c,3)),this.setAttribute("normal",new Ut(h,3)),this.setAttribute("uv",new Ut(d,2));function g(S,p,m,M,P,b,E,T,_,x,w){let C=b/_,R=E/x,N=b/2,z=E/2,I=T/2,H=_+1,F=x+1,O=0,j=0,W=new B;for(let Y=0;Y<F;Y++){let ee=Y*R-z;for(let xe=0;xe<H;xe++){let Ie=xe*C-N;W[S]=Ie*M,W[p]=ee*P,W[m]=I,c.push(W.x,W.y,W.z),W[S]=0,W[p]=0,W[m]=T>0?1:-1,h.push(W.x,W.y,W.z),d.push(xe/_),d.push(1-Y/x),O+=1}}for(let Y=0;Y<x;Y++)for(let ee=0;ee<_;ee++){let xe=u+ee+H*Y,Ie=u+ee+H*(Y+1),Z=u+(ee+1)+H*(Y+1),ue=u+(ee+1)+H*Y;l.push(xe,Ie,ue),l.push(Ie,Z,ue),j+=6}o.addGroup(f,j,w),f+=j,u+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Mr=class i extends pn{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],f=[],g=0,S=[],p=n/2,m=0;M(),a===!1&&(e>0&&P(!0),t>0&&P(!1)),this.setIndex(h),this.setAttribute("position",new Ut(d,3)),this.setAttribute("normal",new Ut(u,3)),this.setAttribute("uv",new Ut(f,2));function M(){let b=new B,E=new B,T=0,_=(t-e)/n;for(let x=0;x<=r;x++){let w=[],C=x/r,R=C*(t-e)+e;for(let N=0;N<=s;N++){let z=N/s,I=z*l+o,H=Math.sin(I),F=Math.cos(I);E.x=R*H,E.y=-C*n+p,E.z=R*F,d.push(E.x,E.y,E.z),b.set(H,_,F).normalize(),u.push(b.x,b.y,b.z),f.push(z,1-C),w.push(g++)}S.push(w)}for(let x=0;x<s;x++)for(let w=0;w<r;w++){let C=S[w][x],R=S[w+1][x],N=S[w+1][x+1],z=S[w][x+1];(e>0||w!==0)&&(h.push(C,R,z),T+=3),(t>0||w!==r-1)&&(h.push(R,N,z),T+=3)}c.addGroup(m,T,0),m+=T}function P(b){let E=g,T=new Ne,_=new B,x=0,w=b===!0?e:t,C=b===!0?1:-1;for(let N=1;N<=s;N++)d.push(0,p*C,0),u.push(0,C,0),f.push(.5,.5),g++;let R=g;for(let N=0;N<=s;N++){let I=N/s*l+o,H=Math.cos(I),F=Math.sin(I);_.x=w*F,_.y=p*C,_.z=w*H,d.push(_.x,_.y,_.z),u.push(0,C,0),T.x=H*.5+.5,T.y=F*.5*C+.5,f.push(T.x,T.y),g++}for(let N=0;N<s;N++){let z=E+N,I=R+N;b===!0?h.push(I,I+1,z):h.push(I+1,I,z),x+=3}c.addGroup(m,x,b===!0?1:2),m+=x}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Ga=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Pe("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],u=n[s+1]-h,f=(a-h)/u;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Ne:new B);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new B,s=[],r=[],a=[],o=new B,l=new ut;for(let f=0;f<=e;f++){let g=f/e;s[f]=this.getTangentAt(g,new B)}r[0]=new B,a[0]=new B;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(qe(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,g))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(qe(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],f*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function Sc(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,f*=h,s(a,o,u,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Hh=new B,Wh=new B,Ll=new Sc,Dl=new Sc,Nl=new Sc,br=class extends Ga{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new B){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Wh.subVectors(s[0],s[1]).add(s[0]),c=Wh);let d=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Hh.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Hh),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(d),f),S=Math.pow(d.distanceToSquared(u),f),p=Math.pow(u.distanceToSquared(h),f);S<1e-4&&(S=1),g<1e-4&&(g=S),p<1e-4&&(p=S),Ll.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,g,S,p),Dl.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,g,S,p),Nl.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,g,S,p)}else this.curveType==="catmullrom"&&(Ll.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),Dl.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),Nl.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return n.set(Ll.calc(l),Dl.calc(l),Nl.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new B().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};var yi=class i extends pn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=e/o,u=t/l,f=[],g=[],S=[],p=[];for(let m=0;m<h;m++){let M=m*u-a;for(let P=0;P<c;P++){let b=P*d-r;g.push(b,-M,0),S.push(0,0,1),p.push(P/o),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let M=0;M<o;M++){let P=M+c*m,b=M+c*(m+1),E=M+1+c*(m+1),T=M+1+c*m;f.push(P,b,T),f.push(b,E,T)}this.setIndex(f),this.setAttribute("position",new Ut(g,3)),this.setAttribute("normal",new Ut(S,3)),this.setAttribute("uv",new Ut(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};function Xi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Xh(s))s.isRenderTargetTexture?(Pe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Xh(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Wt(i){let e={};for(let t=0;t<i.length;t++){let n=Xi(i[t]);for(let s in n)e[s]=n[s]}return e}function Xh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function zf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Mc(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ke.workingColorSpace}var Bu={clone:Xi,merge:Wt},kf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Un=class extends Qn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=kf,this.fragmentShader=Vf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Xi(e.uniforms),this.uniformsGroups=zf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Ve().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ne().fromArray(s.value);break;case"v3":this.uniforms[n].value=new B().fromArray(s.value);break;case"v4":this.uniforms[n].value=new mt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Ue().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ut().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ha=class extends Un{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},An=class extends Qn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ve(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ve(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ho,this.normalScale=new Ne(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new bn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Wa=class extends Qn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Au,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Xa=class extends Qn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function gs(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Ma(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Si=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},qa=class extends Si{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Fl,endingEnd:Fl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Bl:r=e,o=2*t-n;break;case zl:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Bl:a=e,l=2*n-t;break;case zl:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),S=g*g,p=S*g,m=-u*p+2*u*S-u*g,M=(1+u)*p+(-1.5-2*u)*S+(-.5+u)*g+1,P=(-1-f)*p+(1.5+f)*S+.5*g,b=f*p-f*S;for(let E=0;E!==o;++E)r[E]=m*a[h+E]+M*a[c+E]+P*a[l+E]+b*a[d+E];return r}},Ya=class extends Si{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),d=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*d+a[l+u]*h;return r}},$a=class extends Si{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Za=class extends Si{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let g=(n-t)/(s-t),S=1-g;for(let p=0;p!==o;++p)r[p]=a[c+p]*S+a[l+p]*g;return r}let u=o*2,f=e-1;for(let g=0;g!==o;++g){let S=a[c+g],p=a[l+g],m=f*u+g*2,M=d[m],P=d[m+1],b=e*u+g*2,E=h[b],T=h[b+1],_=Hf(n,t,M,E,s);r[g]=zu(_,S,P,T,p)}return r}};function zu(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Gf(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Hf(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=zu(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=Gf(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var cn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=gs(t,this.TimeBufferType),this.values=gs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:gs(e.times,Array),values:gs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Ma(e.settings)&&(n.settings={inTangents:gs(e.settings.inTangents,Array),outTangents:gs(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new $a(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ya(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new qa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Za(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ar:t=this.InterpolantFactoryMethodDiscrete;break;case Ua:t=this.InterpolantFactoryMethodLinear;break;case Ta:t=this.InterpolantFactoryMethodSmooth;break;case Ol:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Pe("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ar;case this.InterpolantFactoryMethodLinear:return Ua;case this.InterpolantFactoryMethodSmooth:return Ta;case this.InterpolantFactoryMethodBezier:return Ol}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Ma(this.settings)&&(qh(this.settings.inTangents,e),qh(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Ma(this.settings)&&(Yh(this.settings.inTangents,e),Yh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Le("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Le("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Le("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Le("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&rf(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Le("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ta,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*n,u=d-n,f=d+n;for(let g=0;g!==n;++g){let S=t[d+g];if(S!==t[u+g]||S!==t[f+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*n,u=a*n;for(let f=0;f!==n;++f)t[u+f]=t[d+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Ma(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function qh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Yh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}cn.prototype.ValueTypeName="";cn.prototype.TimeBufferType=Float32Array;cn.prototype.ValueBufferType=Float32Array;cn.prototype.DefaultInterpolation=Ua;var Mi=class extends cn{constructor(e,t,n){super(e,t,n)}};Mi.prototype.ValueTypeName="bool";Mi.prototype.ValueBufferType=Array;Mi.prototype.DefaultInterpolation=ar;Mi.prototype.InterpolantFactoryMethodLinear=void 0;Mi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ka=class extends cn{constructor(e,t,n,s){super(e,t,n,s)}};Ka.prototype.ValueTypeName="color";var Ja=class extends cn{constructor(e,t,n,s){super(e,t,n,s)}};Ja.prototype.ValueTypeName="number";var ja=class extends Si{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let h=c+o;c!==h;c+=4)fn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ar=class extends cn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ja(this.times,this.values,this.getValueSize(),e)}};Ar.prototype.ValueTypeName="quaternion";Ar.prototype.InterpolantFactoryMethodSmooth=void 0;var bi=class extends cn{constructor(e,t,n){super(e,t,n)}};bi.prototype.ValueTypeName="string";bi.prototype.ValueBufferType=Array;bi.prototype.DefaultInterpolation=ar;bi.prototype.InterpolantFactoryMethodLinear=void 0;bi.prototype.InterpolantFactoryMethodSmooth=void 0;var Qa=class extends cn{constructor(e,t,n,s){super(e,t,n,s)}};Qa.prototype.ValueTypeName="vector";var eo=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],g=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ku=new eo,to=class{constructor(e){this.manager=e!==void 0?e:ku,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};to.DEFAULT_MATERIAL_NAME="__DEFAULT";var Tr=class extends Ft{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ve(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},wr=class extends Tr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ve(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ul=new ut,$h=new B,Zh=new B,no=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ne(512,512),this.mapType=en,this.map=null,this.mapPass=null,this.matrix=new ut,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xi,this._frameExtents=new Ne(1,1),this._viewportCount=1,this._viewports=[new mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;$h.setFromMatrixPosition(e.matrixWorld),t.position.copy($h),Zh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Zh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Ul.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ul,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Ms||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ul)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ba=new B,Aa=new fn,In=new B,Er=class extends Ft{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ut,this.projectionMatrix=new ut,this.projectionMatrixInverse=new ut,this.coordinateSystem=dn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ba,Aa,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ba,Aa,In.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ba,Aa,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ba,Aa,In.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},gi=new B,Kh=new Ne,Jh=new Ne,Jt=class extends Er{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=As*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(sr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return As*2*Math.atan(Math.tan(sr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(gi.x,gi.y).multiplyScalar(-e/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gi.x,gi.y).multiplyScalar(-e/gi.z)}getViewSize(e,t){return this.getViewBounds(e,Kh,Jh),t.subVectors(Jh,Kh)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(sr*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Cr=class extends Er{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},kl=class extends no{constructor(){super(new Cr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},zi=class extends Tr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ft.DEFAULT_UP),this.updateMatrix(),this.target=new Ft,this.shadow=new kl}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var _s=-90,xs=1,Ps=class extends Ft{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Jt(_s,xs,e,t);s.layers=this.layers,this.add(s);let r=new Jt(_s,xs,e,t);r.layers=this.layers,this.add(r);let a=new Jt(_s,xs,e,t);a.layers=this.layers,this.add(a);let o=new Jt(_s,xs,e,t);o.layers=this.layers,this.add(o);let l=new Jt(_s,xs,e,t);l.layers=this.layers,this.add(l);let c=new Jt(_s,xs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===dn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ms)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let S=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=S,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},io=class extends Jt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var bc="\\[\\]\\.:\\/",Wf=new RegExp("["+bc+"]","g"),Ac="[^"+bc+"]",Xf="[^"+bc.replace("\\.","")+"]",qf=/((?:WC+[\/:])*)/.source.replace("WC",Ac),Yf=/(WCOD+)?/.source.replace("WCOD",Xf),$f=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ac),Zf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ac),Kf=new RegExp("^"+qf+Yf+$f+Zf+"$"),Jf=["material","materials","bones","map"],Vl=class{constructor(e,t,n){let s=n||pt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},pt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Wf,"")}static parseTrackName(e){let t=Kf.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Jf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Pe("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Le("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Le("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Le("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Le("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Le("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;Le("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};pt.Composite=Vl;pt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};pt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};pt.prototype.GetterByBindingType=[pt.prototype._getValue_direct,pt.prototype._getValue_array,pt.prototype._getValue_arrayElement,pt.prototype._getValue_toArray];pt.prototype.SetterByBindingTypeAndVersioning=[[pt.prototype._setValue_direct,pt.prototype._setValue_direct_setNeedsUpdate,pt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_array,pt.prototype._setValue_array_setNeedsUpdate,pt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_arrayElement,pt.prototype._setValue_arrayElement_setNeedsUpdate,pt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_fromArray,pt.prototype._setValue_fromArray_setNeedsUpdate,pt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var px=new Float32Array(1);var jh=new ut,Rr=class{constructor(e,t,n=0,s=1/0){this.ray=new _r(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ws,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Le("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return jh.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(jh),this}intersectObject(e,t=!0,n=[]){return Gl(e,this,n,t),n.sort(Qh),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Gl(e[s],this,n,t);return n.sort(Qh),n}};function Qh(i,e){return i.distance-e.distance}function Gl(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Gl(r[a],e,t,!0)}}var Hl=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};function Tc(i,e,t,n){let s=jf(n);switch(t){case lc:return i*e;case hc:return i*e/s.components*s.byteLength;case co:return i*e/s.components*s.byteLength;case Ti:return i*e*2/s.components*s.byteLength;case ho:return i*e*2/s.components*s.byteLength;case cc:return i*e*3/s.components*s.byteLength;case Cn:return i*e*4/s.components*s.byteLength;case uo:return i*e*4/s.components*s.byteLength;case Lr:case Dr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Nr:case Ur:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case po:case go:return Math.max(i,16)*Math.max(e,8)/4;case fo:case mo:return Math.max(i,8)*Math.max(e,8)/2;case _o:case xo:case yo:case So:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case vo:case Or:case Mo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ao:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case To:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case wo:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Eo:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Co:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ro:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Po:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Io:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Lo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Do:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case No:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Uo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Oo:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Fo:case Bo:case zo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case ko:case Vo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Fr:case Go:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function jf(i){switch(i){case en:case sc:return{byteLength:1,components:1};case Us:case rc:case En:return{byteLength:2,components:1};case oo:case lo:return{byteLength:2,components:4};case Tn:case ao:case wn:return{byteLength:4,components:1};case ac:case oc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Pe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function ld(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ep(i){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,d=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,o),d.length===0)i.bufferSubData(c,0,h);else{d.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<d.length;f++){let g=d[u],S=d[f];S.start<=g.start+g.count+1?g.count=Math.max(g.count,S.start+S.count-g.start):(++u,d[u]=S)}d.length=u+1;for(let f=0,g=d.length;f<g;f++){let S=d[f];i.bufferSubData(c,S.start*h.BYTES_PER_ELEMENT,h,S.start,S.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var tp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,np=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ip=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,sp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,rp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ap=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,op=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,lp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,cp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,hp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,up=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,dp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,fp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,pp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,mp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,gp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,_p=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,xp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,vp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,yp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Sp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Mp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,bp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ap=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Tp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,wp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ep=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Cp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Rp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Pp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ip=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Lp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Dp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Np=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Up=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Op=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Fp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Bp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,zp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,kp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Vp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Gp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Hp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Wp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Xp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,qp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Yp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,$p=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Zp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Kp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,jp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Qp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,em=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,tm=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,nm=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,im=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,sm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,am=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,om=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,lm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,cm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,hm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,um=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,dm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,fm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,pm=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,mm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,_m=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,xm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,vm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ym=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,bm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Am=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Tm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Em=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Cm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Rm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Pm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Im=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Lm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Dm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Nm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Um=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Om=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Fm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Bm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,zm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,km=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Vm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Gm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Hm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Wm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Xm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,qm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ym=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,$m=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Zm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Km=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,jm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Qm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,eg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,tg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ig=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ag=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,og=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,lg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,cg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,hg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ug=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,fg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,pg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,mg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_g=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,vg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Sg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Mg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ag=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Tg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Eg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Rg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Pg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ig=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Dg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xe={alphahash_fragment:tp,alphahash_pars_fragment:np,alphamap_fragment:ip,alphamap_pars_fragment:sp,alphatest_fragment:rp,alphatest_pars_fragment:ap,aomap_fragment:op,aomap_pars_fragment:lp,batching_pars_vertex:cp,batching_vertex:hp,begin_vertex:up,beginnormal_vertex:dp,bsdfs:fp,iridescence_fragment:pp,bumpmap_pars_fragment:mp,clipping_planes_fragment:gp,clipping_planes_pars_fragment:_p,clipping_planes_pars_vertex:xp,clipping_planes_vertex:vp,color_fragment:yp,color_pars_fragment:Sp,color_pars_vertex:Mp,color_vertex:bp,common:Ap,defaultnormal_vertex:Tp,displacementmap_pars_vertex:wp,displacementmap_vertex:Ep,emissivemap_fragment:Cp,emissivemap_pars_fragment:Rp,colorspace_fragment:Pp,colorspace_pars_fragment:Ip,envmap_fragment:Lp,envmap_common_pars_fragment:Dp,envmap_pars_fragment:Np,envmap_pars_vertex:Up,envmap_physical_pars_fragment:qp,envmap_vertex:Op,fog_vertex:Fp,fog_pars_vertex:Bp,fog_fragment:zp,fog_pars_fragment:kp,gradientmap_pars_fragment:Vp,lightmap_pars_fragment:Gp,lights_lambert_fragment:Hp,lights_lambert_pars_fragment:Wp,lights_pars_begin:Xp,lights_toon_fragment:Yp,lights_toon_pars_fragment:$p,lights_phong_fragment:Zp,lights_phong_pars_fragment:Kp,lights_physical_fragment:Jp,lights_physical_pars_fragment:jp,lights_fragment_begin:Qp,lights_fragment_maps:em,lights_fragment_end:tm,lightprobes_pars_fragment:nm,logdepthbuf_fragment:im,logdepthbuf_pars_fragment:sm,logdepthbuf_pars_vertex:rm,logdepthbuf_vertex:am,map_fragment:om,map_pars_fragment:lm,map_particle_fragment:cm,map_particle_pars_fragment:hm,metalnessmap_fragment:um,metalnessmap_pars_fragment:dm,morphinstance_vertex:fm,morphcolor_vertex:pm,morphnormal_vertex:mm,morphtarget_pars_vertex:gm,morphtarget_vertex:_m,normal_fragment_begin:xm,normal_fragment_maps:vm,normal_pars_fragment:ym,normal_pars_vertex:Sm,normal_vertex:Mm,normalmap_pars_fragment:bm,clearcoat_normal_fragment_begin:Am,clearcoat_normal_fragment_maps:Tm,clearcoat_pars_fragment:wm,iridescence_pars_fragment:Em,opaque_fragment:Cm,packing:Rm,premultiplied_alpha_fragment:Pm,project_vertex:Im,dithering_fragment:Lm,dithering_pars_fragment:Dm,roughnessmap_fragment:Nm,roughnessmap_pars_fragment:Um,shadowmap_pars_fragment:Om,shadowmap_pars_vertex:Fm,shadowmap_vertex:Bm,shadowmask_pars_fragment:zm,skinbase_vertex:km,skinning_pars_vertex:Vm,skinning_vertex:Gm,skinnormal_vertex:Hm,specularmap_fragment:Wm,specularmap_pars_fragment:Xm,tonemapping_fragment:qm,tonemapping_pars_fragment:Ym,transmission_fragment:$m,transmission_pars_fragment:Zm,uv_pars_fragment:Km,uv_pars_vertex:Jm,uv_vertex:jm,worldpos_vertex:Qm,background_vert:eg,background_frag:tg,backgroundCube_vert:ng,backgroundCube_frag:ig,cube_vert:sg,cube_frag:rg,depth_vert:ag,depth_frag:og,distance_vert:lg,distance_frag:cg,equirect_vert:hg,equirect_frag:ug,linedashed_vert:dg,linedashed_frag:fg,meshbasic_vert:pg,meshbasic_frag:mg,meshlambert_vert:gg,meshlambert_frag:_g,meshmatcap_vert:xg,meshmatcap_frag:vg,meshnormal_vert:yg,meshnormal_frag:Sg,meshphong_vert:Mg,meshphong_frag:bg,meshphysical_vert:Ag,meshphysical_frag:Tg,meshtoon_vert:wg,meshtoon_frag:Eg,points_vert:Cg,points_frag:Rg,shadow_vert:Pg,shadow_frag:Ig,sprite_vert:Lg,sprite_frag:Dg},me={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ue}},envmap:{envMap:{value:null},envMapRotation:{value:new Ue},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ue}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ue}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ue},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ue},normalScale:{value:new Ne(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ue},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ue}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ue}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ue}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0},uvTransform:{value:new Ue}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new Ne(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}}},zn={basic:{uniforms:Wt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:Xe.meshbasic_vert,fragmentShader:Xe.meshbasic_frag},lambert:{uniforms:Wt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Ve(0)},envMapIntensity:{value:1}}]),vertexShader:Xe.meshlambert_vert,fragmentShader:Xe.meshlambert_frag},phong:{uniforms:Wt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphong_vert,fragmentShader:Xe.meshphong_frag},standard:{uniforms:Wt([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag},toon:{uniforms:Wt([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new Ve(0)}}]),vertexShader:Xe.meshtoon_vert,fragmentShader:Xe.meshtoon_frag},matcap:{uniforms:Wt([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:Xe.meshmatcap_vert,fragmentShader:Xe.meshmatcap_frag},points:{uniforms:Wt([me.points,me.fog]),vertexShader:Xe.points_vert,fragmentShader:Xe.points_frag},dashed:{uniforms:Wt([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xe.linedashed_vert,fragmentShader:Xe.linedashed_frag},depth:{uniforms:Wt([me.common,me.displacementmap]),vertexShader:Xe.depth_vert,fragmentShader:Xe.depth_frag},normal:{uniforms:Wt([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:Xe.meshnormal_vert,fragmentShader:Xe.meshnormal_frag},sprite:{uniforms:Wt([me.sprite,me.fog]),vertexShader:Xe.sprite_vert,fragmentShader:Xe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ue},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xe.background_vert,fragmentShader:Xe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ue}},vertexShader:Xe.backgroundCube_vert,fragmentShader:Xe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xe.cube_vert,fragmentShader:Xe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xe.equirect_vert,fragmentShader:Xe.equirect_frag},distance:{uniforms:Wt([me.common,me.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xe.distance_vert,fragmentShader:Xe.distance_frag},shadow:{uniforms:Wt([me.lights,me.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:Xe.shadow_vert,fragmentShader:Xe.shadow_frag}};zn.physical={uniforms:Wt([zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ue},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ue},clearcoatNormalScale:{value:new Ne(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ue},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ue},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ue},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ue},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ue},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ue},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ue},transmissionSamplerSize:{value:new Ne},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ue},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ue},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ue},anisotropyVector:{value:new Ne},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ue}}]),vertexShader:Xe.meshphysical_vert,fragmentShader:Xe.meshphysical_frag};var Xo={r:0,b:0,g:0},Ng=new ut,cd=new Ue;cd.set(-1,0,0,0,1,0,0,0,1);function Ug(i,e,t,n,s,r){let a=new Ve(0),o=s===!0?0:1,l,c,h=null,d=0,u=null;function f(M){let P=M.isScene===!0?M.background:null;if(P&&P.isTexture){let b=M.backgroundBlurriness>0;P=e.get(P,b)}return P}function g(M){let P=!1,b=f(M);b===null?p(a,o):b&&b.isColor&&(p(b,1),P=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||P)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function S(M,P){let b=f(P);b&&b.isCubeTexture?(c===void 0&&(c=new Dt(new vi(1,1,1),new Un({name:"BackgroundCubeMaterial",uniforms:Xi(zn.backgroundCube.uniforms),vertexShader:zn.backgroundCube.vertexShader,fragmentShader:zn.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,T,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=b,c.material.uniforms.backgroundBlurriness.value=P.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Ng.makeRotationFromEuler(P.backgroundRotation)).transpose(),b.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(cd),c.material.toneMapped=Ke.getTransfer(b.colorSpace)!==tt,(h!==b||d!==b.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=b,d=b.version,u=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new Dt(new yi(2,2),new Un({name:"BackgroundMaterial",uniforms:Xi(zn.background.uniforms),vertexShader:zn.background.vertexShader,fragmentShader:zn.background.fragmentShader,side:Ai,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=P.backgroundIntensity,l.material.toneMapped=Ke.getTransfer(b.colorSpace)!==tt,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(h!==b||d!==b.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=b,d=b.version,u=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function p(M,P){M.getRGB(Xo,Mc(i)),t.buffers.color.setClear(Xo.r,Xo.g,Xo.b,P,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,P=1){a.set(M),o=P,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(M){o=M,p(a,o)},render:g,addToRenderList:S,dispose:m}}function Og(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(R,N,z,I,H){let F=!1,O=d(R,I,z,N);r!==O&&(r=O,c(r.object)),F=f(R,I,z,H),F&&g(R,I,z,H),H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),(F||a)&&(a=!1,b(R,N,z,I),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function l(){return i.createVertexArray()}function c(R){return i.bindVertexArray(R)}function h(R){return i.deleteVertexArray(R)}function d(R,N,z,I){let H=I.wireframe===!0,F=n[N.id];F===void 0&&(F={},n[N.id]=F);let O=R.isInstancedMesh===!0?R.id:0,j=F[O];j===void 0&&(j={},F[O]=j);let W=j[z.id];W===void 0&&(W={},j[z.id]=W);let Y=W[H];return Y===void 0&&(Y=u(l()),W[H]=Y),Y}function u(R){let N=[],z=[],I=[];for(let H=0;H<t;H++)N[H]=0,z[H]=0,I[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:z,attributeDivisors:I,object:R,attributes:{},index:null}}function f(R,N,z,I){let H=r.attributes,F=N.attributes,O=0,j=z.getAttributes();for(let W in j)if(j[W].location>=0){let ee=H[W],xe=F[W];if(xe===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(xe=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(xe=R.instanceColor)),ee===void 0||ee.attribute!==xe||xe&&ee.data!==xe.data)return!0;O++}return r.attributesNum!==O||r.index!==I}function g(R,N,z,I){let H={},F=N.attributes,O=0,j=z.getAttributes();for(let W in j)if(j[W].location>=0){let ee=F[W];ee===void 0&&(W==="instanceMatrix"&&R.instanceMatrix&&(ee=R.instanceMatrix),W==="instanceColor"&&R.instanceColor&&(ee=R.instanceColor));let xe={};xe.attribute=ee,ee&&ee.data&&(xe.data=ee.data),H[W]=xe,O++}r.attributes=H,r.attributesNum=O,r.index=I}function S(){let R=r.newAttributes;for(let N=0,z=R.length;N<z;N++)R[N]=0}function p(R){m(R,0)}function m(R,N){let z=r.newAttributes,I=r.enabledAttributes,H=r.attributeDivisors;z[R]=1,I[R]===0&&(i.enableVertexAttribArray(R),I[R]=1),H[R]!==N&&(i.vertexAttribDivisor(R,N),H[R]=N)}function M(){let R=r.newAttributes,N=r.enabledAttributes;for(let z=0,I=N.length;z<I;z++)N[z]!==R[z]&&(i.disableVertexAttribArray(z),N[z]=0)}function P(R,N,z,I,H,F,O){O===!0?i.vertexAttribIPointer(R,N,z,H,F):i.vertexAttribPointer(R,N,z,I,H,F)}function b(R,N,z,I){S();let H=I.attributes,F=z.getAttributes(),O=N.defaultAttributeValues;for(let j in F){let W=F[j];if(W.location>=0){let Y=H[j];if(Y===void 0&&(j==="instanceMatrix"&&R.instanceMatrix&&(Y=R.instanceMatrix),j==="instanceColor"&&R.instanceColor&&(Y=R.instanceColor)),Y!==void 0){let ee=Y.normalized,xe=Y.itemSize,Ie=e.get(Y);if(Ie===void 0)continue;let Z=Ie.buffer,ue=Ie.type,ve=Ie.bytesPerElement,we=ue===i.INT||ue===i.UNSIGNED_INT||Y.gpuType===ao;if(Y.isInterleavedBufferAttribute){let fe=Y.data,Oe=fe.isInterleavedBuffer===!0?fe.stride:fe.itemSize,vt=Y.offset;if(fe.isInstancedInterleavedBuffer||fe.isInstancedBufferAttribute){for(let Ce=0;Ce<W.locationSize;Ce++)m(W.location+Ce,fe.meshPerAttribute);R.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let Ce=0;Ce<W.locationSize;Ce++)p(W.location+Ce);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Ce=0;Ce<W.locationSize;Ce++)P(W.location+Ce,xe/W.locationSize,ue,ee,Oe*ve,(vt+xe/W.locationSize*Ce)*ve,we)}else{if(Y.isInstancedBufferAttribute){for(let fe=0;fe<W.locationSize;fe++)m(W.location+fe,Y.meshPerAttribute);R.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let fe=0;fe<W.locationSize;fe++)p(W.location+fe);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let fe=0;fe<W.locationSize;fe++)P(W.location+fe,xe/W.locationSize,ue,ee,xe*ve,xe/W.locationSize*fe*ve,we)}}else if(O!==void 0){let ee=O[j];if(ee!==void 0)switch(ee.length){case 2:i.vertexAttrib2fv(W.location,ee);break;case 3:i.vertexAttrib3fv(W.location,ee);break;case 4:i.vertexAttrib4fv(W.location,ee);break;default:i.vertexAttrib1fv(W.location,ee)}}}}M()}function E(){w();for(let R in n){let N=n[R];for(let z in N){let I=N[z];for(let H in I){let F=I[H];for(let O in F)h(F[O].object),delete F[O];delete I[H]}}delete n[R]}}function T(R){if(n[R.id]===void 0)return;let N=n[R.id];for(let z in N){let I=N[z];for(let H in I){let F=I[H];for(let O in F)h(F[O].object),delete F[O];delete I[H]}}delete n[R.id]}function _(R){for(let N in n){let z=n[N];for(let I in z){let H=z[I];if(H[R.id]===void 0)continue;let F=H[R.id];for(let O in F)h(F[O].object),delete F[O];delete H[R.id]}}}function x(R){for(let N in n){let z=n[N],I=R.isInstancedMesh===!0?R.id:0,H=z[I];if(H!==void 0){for(let F in H){let O=H[F];for(let j in O)h(O[j].object),delete O[j];delete H[F]}delete z[I],Object.keys(z).length===0&&delete n[N]}}}function w(){C(),a=!0,r!==s&&(r=s,c(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:w,resetDefaultState:C,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfObject:x,releaseStatesOfProgram:_,initAttributes:S,enableAttribute:p,disableUnusedAttributes:M}}function Fg(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Bg(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==Cn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let x=_===En&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==en&&_!==wn&&!x&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Pe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Pe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Pe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),P=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:S,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:M,maxVaryings:P,maxFragmentUniforms:b,maxSamples:E,samples:T}}function zg(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Sn,o=new Ue,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||n!==0||s;return s=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){let g=d.clippingPlanes,S=d.clipIntersection,p=d.clipShadows,m=i.get(d);if(!s||g===null||g.length===0||r&&!p)r?h(null):c();else{let M=r?0:n,P=M*4,b=m.clippingState||null;l.value=b,b=h(g,u,P,f);for(let E=0;E!==P;++E)b[E]=t[E];m.clippingState=b,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,u,f,g){let S=d!==null?d.length:0,p=null;if(S!==0){if(p=l.value,g!==!0||p===null){let m=f+S*4,M=u.matrixWorldInverse;o.getNormalMatrix(M),(p===null||p.length<m)&&(p=new Float32Array(m));for(let P=0,b=f;P!==S;++P,b+=4)a.copy(d[P]).applyMatrix4(M,o),a.normal.toArray(p,b),p[b+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,p}}var kr=class extends ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new xr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new vi(5,5,5),r=new Un({name:"CubemapFromEquirect",uniforms:Xi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Qt,blending:Vi});r.uniforms.tEquirect.value=t;let a=new Dt(s,r),o=t.minFilter;return t.minFilter===ti&&(t.minFilter=Ot),new Ps(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Vu=256,kg=3,Vg=20,hd=256,ud=16,Gg=3,Hg=new B,Wg=new Ve,Yo=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ps(1,10,null),this._boxMesh=new Dt(new vi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=Hg}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,g=l.autoClearStencil,S=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,S===null&&(e.background=l.getClearColor(Wg));let p=new Ps(n,s,h);return p.position.copy(o),p.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=g,e.background=S,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Vu,_c(e))}_fromTexture(e,t){e.mapping===Hi||e.mapping===Ds?this._setSize(e.image.length===0?Vu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Gu(e,!1,!1),n=Math.log2(e)-kg;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Gu(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Hi||e.mapping===Ds?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wu()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Hu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Xg(),this._integrationMaterial=qg());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/ud);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Gg)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(hd*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Yg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function Gu(i,e,t){return new kr(i,{minFilter:ti,generateMipmaps:e,type:En,colorSpace:or,depthBuffer:t})}function Vr(i,e,t){return new Un({name:i,uniforms:e,vertexShader:Xe.cube_vert,fragmentShader:t,side:Qt,blending:Vi,depthTest:!1,depthWrite:!1})}function Xg(){return Vr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${hd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function qg(){return Vr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ud}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Yg(){return Vr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Vg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Hu(){return Vr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Wu(){return Vr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function $g(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===Ns||f===so)if(e.has(u)){let g=e.get(u).texture;return o(g,u.mapping)}else{let g=u.image;if(g&&g.height>0){let S=new kr(g.height);return S.fromEquirectangularTexture(i,u),e.set(u,S),u.addEventListener("dispose",c),o(S.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,g=f===Ns||f===so,S=f===Hi||f===Ds;if(g||S){let p=t.get(u),m=p!==void 0?p.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new Yo(i)),p=g?n.fromEquirectangular(u,p):n.fromCubemap(u,p),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),p.texture;if(p!==void 0)return p.texture;{let M=u.image;return g&&M&&M.height>0||S&&M&&l(M)?(n===null&&(n=new Yo(i)),p=g?n.fromEquirectangular(u):n.fromCubemap(u),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),u.addEventListener("dispose",h),p.texture):null}}}return u}function o(u,f){return f===Ns?u.mapping=Hi:f===so&&(u.mapping=Ds),u}function l(u){let f=0,g=6;for(let S=0;S<g;S++)u[S]!==void 0&&f++;return f===g}function c(u){let f=u.target;f.removeEventListener("dispose",c);let g=e.get(f);g!==void 0&&(e.delete(f),g.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let g=t.get(f);g!==void 0&&(t.delete(f),g.dispose())}function d(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function Zg(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&ir("WebGLRenderer: "+n+" extension not supported."),s}}}function Kg(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(g=>delete s[g]);function o(g){l(g.target)}function l(g){g.index!==null&&e.remove(g.index);for(let p in g.attributes)e.remove(g.attributes[p]);g.removeEventListener("dispose",o),delete s[g.id],a.unregister(g);let S=r.get(g);S&&(e.remove(S),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,t.memory.geometries--}function c(g,S){return s[S.id]!==void 0||(S.addEventListener("dispose",o),s[S.id]=new WeakRef(S),a.register(S,S.id,S),t.memory.geometries++),S}function h(g){let S=g.attributes;for(let p in S)e.update(S[p],i.ARRAY_BUFFER)}function d(g){let S=g.index,p=g.attributes.position,m=0;if(p===void 0)return;let M=S!==null?S.array.length:p.array.length/3-1,P=p.count>=65535?pr:fr,b=new P(Math.ceil(M/3)*6,1),E=b.array;if(S!==null){let _=S.array;m=S.version;for(let x=0,w=0;x<M;x+=3){let C=_[x+0],R=_[x+1],N=_[x+2];E[w++]=C,E[w++]=R,E[w++]=R,E[w++]=N,E[w++]=N,E[w++]=C}}else{m=p.version;for(let _=0,x=0;_<M;_+=3){let w=_+0,C=_+1,R=_+2;E[x++]=w,E[x++]=C,E[x++]=C,E[x++]=R,E[x++]=R,E[x++]=w}}b.version=m;let T=r.get(g);T&&e.remove(T),r.set(g,b)}function u(g){let S=r.get(g);if(S){let p=g.index;p!==null&&S.version<p.version&&d(g)}else d(g);return r.get(g)}function f(){for(let g in s){let S=s[g].deref();S!==void 0&&l(S)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function Jg(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),t.update(u,n,1)}function c(d,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,d*a,f),t.update(u,n,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,f);let S=0;for(let p=0;p<f;p++)S+=u[p];t.update(S,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function jg(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Le("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Qg(i,e,t){let n=new WeakMap,s=new mt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==d){let w=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",w)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,S=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],P=0;f===!0&&(P=1),g===!0&&(P=2),S===!0&&(P=3);let b=o.attributes.position.count*P,E=1;b>e.maxTextureSize&&(E=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let T=new Float32Array(b*E*4*d),_=new ur(T,b,E,d);_.type=wn,_.needsUpdate=!0;let x=P*4;for(let C=0;C<d;C++){let R=p[C],N=m[C],z=M[C],I=b*E*4*C;for(let H=0;H<R.count;H++){let F=H*x;f===!0&&(s.fromBufferAttribute(R,H),T[I+F+0]=s.x,T[I+F+1]=s.y,T[I+F+2]=s.z,T[I+F+3]=0),g===!0&&(s.fromBufferAttribute(N,H),T[I+F+4]=s.x,T[I+F+5]=s.y,T[I+F+6]=s.z,T[I+F+7]=0),S===!0&&(s.fromBufferAttribute(z,H),T[I+F+8]=s.x,T[I+F+9]=s.y,T[I+F+10]=s.z,T[I+F+11]=z.itemSize===4?s.w:1)}}u={count:d,texture:_,size:new Ne(b,E)},n.set(o,u),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let S=0;S<c.length;S++)f+=c[S];let g=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function e0(i,e,t,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var t0={[Kl]:"LINEAR_TONE_MAPPING",[Jl]:"REINHARD_TONE_MAPPING",[jl]:"CINEON_TONE_MAPPING",[Ql]:"ACES_FILMIC_TONE_MAPPING",[tc]:"AGX_TONE_MAPPING",[nc]:"NEUTRAL_TONE_MAPPING",[ec]:"CUSTOM_TONE_MAPPING"};function n0(i,e,t,n,s,r){let a=new ln(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new pn;h.setAttribute("position",new Ut([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ut([0,2,0,0,2,0],2));let d=new Ha({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Dt(h,d),f=new Cr(-1,1,1,-1,0,1),g=null,S=null,p=!1,m,M=null,P=[],b=!1;this.setSize=function(E,T){a.setSize(E,T),o!==null&&o.setSize(E,T),l!==null&&l.setSize(E,T);for(let _=0;_<P.length;_++){let x=P[_];x.setSize&&x.setSize(E,T)}},this.setEffects=function(E){P=E,b=P.length>0&&P[0].isRenderPass===!0;let T=a.width,_=a.height;P.length>0&&o===null&&(o=new ln(T,_,{type:En,depthBuffer:!1,stencilBuffer:!1}),l=new ln(T,_,{type:En,depthBuffer:!1,stencilBuffer:!1}));let x=s===!0&&P.some(w=>w.needsDepthTexture===!0);x!==(a.depthTexture!==null)&&(x===!0&&c===null&&(c=new ei(T,_),r===!0&&(c.format=ni,c.type=Wi)),a.dispose(),a.depthTexture=x?c:null,a.resolveDepthBuffer=x,a.storeMultisampledDepthBuffer=x);for(let w=0;w<P.length;w++){let C=P[w];C.setSize&&C.setSize(T,_),x&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(E,T){if(p||E.toneMapping===Fn&&P.length===0)return!1;if(M=T,T!==null){let _=T.width,x=T.height;(a.width!==_||a.height!==x)&&this.setSize(_,x)}return b===!1&&E.setRenderTarget(a),m=E.toneMapping,E.toneMapping=Fn,!0},this.hasRenderPass=function(){return b},this.end=function(E,T){E.toneMapping=m,p=!0;let _=a,x=o;for(let w=0;w<P.length;w++){let C=P[w];C.enabled!==!1&&(C.render(E,x,_,T),C.needsSwap!==!1&&(_=x,x=x===o?l:o))}if(g!==E.outputColorSpace||S!==E.toneMapping){g=E.outputColorSpace,S=E.toneMapping,d.defines={},Ke.getTransfer(g)===tt&&(d.defines.SRGB_TRANSFER="");let w=t0[S];w&&(d.defines[w]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=_.texture,E.setRenderTarget(M),E.render(u,f),M=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}var dd=new jt,fd=new ei(1,1),pd=new yr(1),md=new ur,gd=new Ba,_d=new xr,Xu=[],qu=[],Yu=new Float32Array(16),$u=new Float32Array(9),Zu=new Float32Array(4);function Fs(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Xu[s];if(r===void 0&&(r=new Float32Array(s),Xu[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function wt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Et(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Zo(i,e){let t=qu[e];t===void 0&&(t=new Int32Array(e),qu[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function i0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function s0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2fv(this.addr,e),Et(t,e)}}function r0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(wt(t,e))return;i.uniform3fv(this.addr,e),Et(t,e)}}function a0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4fv(this.addr,e),Et(t,e)}}function o0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(wt(t,n))return;Zu.set(n),i.uniformMatrix2fv(this.addr,!1,Zu),Et(t,n)}}function l0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(wt(t,n))return;$u.set(n),i.uniformMatrix3fv(this.addr,!1,$u),Et(t,n)}}function c0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(wt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(wt(t,n))return;Yu.set(n),i.uniformMatrix4fv(this.addr,!1,Yu),Et(t,n)}}function h0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function u0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2iv(this.addr,e),Et(t,e)}}function d0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;i.uniform3iv(this.addr,e),Et(t,e)}}function f0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4iv(this.addr,e),Et(t,e)}}function p0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function m0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wt(t,e))return;i.uniform2uiv(this.addr,e),Et(t,e)}}function g0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wt(t,e))return;i.uniform3uiv(this.addr,e),Et(t,e)}}function _0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wt(t,e))return;i.uniform4uiv(this.addr,e),Et(t,e)}}function Ko(i){return i.version===0&&(i.compareFunction=fc,i.needsUpdate=!0),i}function x0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Ko(fd):r=dd,t.setTexture2D(e||r,s)}function v0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||gd,s)}function y0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Ko(pd):r=_d,t.setTextureCube(e||r,s)}function S0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||md,s)}function M0(i){switch(i){case 5126:return i0;case 35664:return s0;case 35665:return r0;case 35666:return a0;case 35674:return o0;case 35675:return l0;case 35676:return c0;case 5124:case 35670:return h0;case 35667:case 35671:return u0;case 35668:case 35672:return d0;case 35669:case 35673:return f0;case 5125:return p0;case 36294:return m0;case 36295:return g0;case 36296:return _0;case 35678:case 36198:case 36298:case 36306:case 35682:return x0;case 35679:case 36299:case 36307:return v0;case 35680:case 36300:case 36308:case 36293:return y0;case 36289:case 36303:case 36311:case 36292:return S0}}function b0(i,e){i.uniform1fv(this.addr,e)}function A0(i,e){let t=Fs(e,this.size,2);i.uniform2fv(this.addr,t)}function T0(i,e){let t=Fs(e,this.size,3);i.uniform3fv(this.addr,t)}function w0(i,e){let t=Fs(e,this.size,4);i.uniform4fv(this.addr,t)}function E0(i,e){let t=Fs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function C0(i,e){let t=Fs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function R0(i,e){let t=Fs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function P0(i,e){i.uniform1iv(this.addr,e)}function I0(i,e){i.uniform2iv(this.addr,e)}function L0(i,e){i.uniform3iv(this.addr,e)}function D0(i,e){i.uniform4iv(this.addr,e)}function N0(i,e){i.uniform1uiv(this.addr,e)}function U0(i,e){i.uniform2uiv(this.addr,e)}function O0(i,e){i.uniform3uiv(this.addr,e)}function F0(i,e){i.uniform4uiv(this.addr,e)}function B0(i,e,t){let n=this.cache,s=e.length,r=Zo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Ko(fd):a=dd;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function z0(i,e,t){let n=this.cache,s=e.length,r=Zo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||gd,r[a])}function k0(i,e,t){let n=this.cache,s=e.length,r=Zo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Ko(pd):a=_d;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function V0(i,e,t){let n=this.cache,s=e.length,r=Zo(t,s);wt(n,r)||(i.uniform1iv(this.addr,r),Et(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||md,r[a])}function G0(i){switch(i){case 5126:return b0;case 35664:return A0;case 35665:return T0;case 35666:return w0;case 35674:return E0;case 35675:return C0;case 35676:return R0;case 5124:case 35670:return P0;case 35667:case 35671:return I0;case 35668:case 35672:return L0;case 35669:case 35673:return D0;case 5125:return N0;case 36294:return U0;case 36295:return O0;case 36296:return F0;case 35678:case 36198:case 36298:case 36306:case 35682:return B0;case 35679:case 36299:case 36307:return z0;case 35680:case 36300:case 36308:case 36293:return k0;case 36289:case 36303:case 36311:case 36292:return V0}}var Cc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=M0(t.type)}},Rc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=G0(t.type)}},Pc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},wc=/(\w+)(\])?(\[|\.)?/g;function Ku(i,e){i.seq.push(e),i.map[e.id]=e}function H0(i,e,t){let n=i.name,s=n.length;for(wc.lastIndex=0;;){let r=wc.exec(n),a=wc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Ku(t,c===void 0?new Cc(o,i,e):new Rc(o,i,e));break}else{let d=t.map[o];d===void 0&&(d=new Pc(o),Ku(t,d)),t=d}}}var Os=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);H0(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Ju(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var W0=37297,X0=0;function q0(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var ju=new Ue;function Y0(i){Ke._getMatrix(ju,Ke.workingColorSpace,i);let e=`mat3( ${ju.elements.map(t=>t.toFixed(4))} )`;switch(Ke.getTransfer(i)){case lr:return[e,"LinearTransferOETF"];case tt:return[e,"sRGBTransferOETF"];default:return Pe("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Qu(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+q0(i.getShaderSource(e),o)}else return r}function $0(i,e){let t=Y0(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Z0={[Kl]:"Linear",[Jl]:"Reinhard",[jl]:"Cineon",[Ql]:"ACESFilmic",[tc]:"AgX",[nc]:"Neutral",[ec]:"Custom"};function K0(i,e){let t=Z0[e];return t===void 0?(Pe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var qo=new B;function J0(){Ke.getLuminanceCoefficients(qo);let i=qo.x.toFixed(4),e=qo.y.toFixed(4),t=qo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function j0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(zr).join(`
`)}function Q0(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function e_(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function zr(i){return i!==""}function ed(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function td(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var t_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ic(i){return i.replace(t_,n_)}function n_(i,e){let t=Xe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ic(t)}var i_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function nd(i){return i.replace(i_,s_)}function s_(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function id(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var r_={[ki]:"SHADOWMAP_TYPE_PCF",[Is]:"SHADOWMAP_TYPE_VSM"};function a_(i){return r_[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var o_={[Ds]:"ENVMAP_MODE_REFRACTION"};function l_(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":o_[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var c_={[Zl]:"ENVMAP_BLENDING_MULTIPLY",[Su]:"ENVMAP_BLENDING_MIX",[Mu]:"ENVMAP_BLENDING_ADD"};function h_(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":c_[i.combine]||"ENVMAP_BLENDING_NONE"}function u_(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=a_(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=l_(t),d=h_(t),u=j0(t),f=Q0(r),g=s.createProgram(),S,p,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(S=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(zr).join(`
`),S.length>0&&(S+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(zr).join(`
`),p.length>0&&(p+=`
`)):(S=[id(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(zr).join(`
`),p=[id(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Fn?"#define TONE_MAPPING":"",t.toneMapping!==Fn?Xe.tonemapping_pars_fragment:"",t.toneMapping!==Fn?K0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Xe.colorspace_pars_fragment,$0("linearToOutputTexel",t.outputColorSpace),J0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(zr).join(`
`)),a=Ic(a),a=ed(a,t),a=td(a,t),o=Ic(o),o=ed(o,t),o=td(o,t),a=nd(a),o=nd(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,S=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,p=["#define varying in",t.glslVersion===mc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===mc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let M=m+S+a,P=m+p+o,b=Ju(s,s.VERTEX_SHADER,M),E=Ju(s,s.FRAGMENT_SHADER,P);s.attachShader(g,b),s.attachShader(g,E),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function T(C){if(i.debug.checkShaderErrors){let R=s.getProgramInfoLog(g)||"",N=s.getShaderInfoLog(b)||"",z=s.getShaderInfoLog(E)||"",I=R.trim(),H=N.trim(),F=z.trim(),O=!0,j=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(O=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,b,E);else{let W=Qu(s,b,"vertex"),Y=Qu(s,E,"fragment");Le("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+I+`
`+W+`
`+Y)}else I!==""?Pe("WebGLProgram: Program Info Log:",I):(H===""||F==="")&&(j=!1);j&&(C.diagnostics={runnable:O,programLog:I,vertexShader:{log:H,prefix:S},fragmentShader:{log:F,prefix:p}})}s.deleteShader(b),s.deleteShader(E),_=new Os(s,g),x=e_(s,g)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let x;this.getAttributes=function(){return x===void 0&&T(this),x};let w=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(g,W0)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=X0++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=b,this.fragmentShader=E,this}var d_=0,Lc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Dc(e),t.set(e,n)),n}},Dc=class{constructor(e){this.id=d_++,this.code=e,this.usedTimes=0}};function f_(i){return i===Ti||i===Or||i===Fr}function p_(i,e,t,n,s,r){let a=new ws,o=new Lc,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,x,w,C,R,N){let z=C.fog,I=R.geometry,H=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?C.environment:null,F=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,O=e.get(_.envMap||H,F),j=u[_.type],W=n.precision;_.precision!==null&&(W=n.getMaxPrecision(_.precision),W!==_.precision&&Pe("WebGLProgram.getParameters:",_.precision,"not supported, using",W,"instead."));let Y=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,ee=Y!==void 0?Y.length:0,xe=0;I.morphAttributes.position!==void 0&&(xe=1),I.morphAttributes.normal!==void 0&&(xe=2),I.morphAttributes.color!==void 0&&(xe=3);let Ie,Z,ue,ve;if(j){let pe=zn[j];Ie=pe.vertexShader,Z=pe.fragmentShader}else{Ie=_.vertexShader,Z=_.fragmentShader;let pe=o.getVertexShaderStage(_),at=o.getFragmentShaderStage(_);o.update(_,pe,at),ue=pe.id,ve=at.id}let we=i.getRenderTarget(),fe=i.state.buffers.depth.getReversed(),Oe=R.isInstancedMesh===!0,vt=R.isBatchedMesh===!0,Ce=!!_.map,je=!!_.matcap,it=!!O,_e=it&&O.isPMREMTexture===!0,ze=!!_.aoMap,Ge=!!_.lightMap,Qe=!!_.bumpMap&&_.wireframe===!1,De=!!_.normalMap,ft=!!_.displacementMap,He=!!_.emissiveMap,st=!!_.metalnessMap,qt=!!_.roughnessMap,Bt=_.anisotropy>0,U=_.clearcoat>0,Yt=_.diffuseRoughness>0,ot=_.dispersion>0,rt=_.retroreflectivity>0,de=_.iridescence>0,Tt=_.sheen>0,Re=_.transmission>0,Fe=Bt&&!!_.anisotropyMap,A=U&&!!_.clearcoatMap,v=U&&!!_.clearcoatNormalMap,V=U&&!!_.clearcoatRoughnessMap,te=Yt&&!!_.diffuseRoughnessMap,Q=de&&!!_.iridescenceMap,se=de&&!!_.iridescenceThicknessMap,ce=Tt&&!!_.sheenColorMap,$=Tt&&!!_.sheenRoughnessMap,K=!!_.specularMap,ae=!!_.specularColorMap,L=!!_.specularIntensityMap,J=Re&&!!_.transmissionMap,q=Re&&!!_.thicknessMap,oe=!!_.gradientMap,ie=!!_.alphaMap,re=_.alphaTest>0,Te=!!_.alphaHash,We=!!_.extensions,ne=Fn;_.toneMapped&&(we===null||we.isXRRenderTarget===!0)&&(ne=i.toneMapping);let Ee=_e?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,ke={shaderID:j,shaderType:_.type,shaderName:_.name,vertexShader:Ie,fragmentShader:Z,defines:_.defines,customVertexShaderID:ue,customFragmentShaderID:ve,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:W,batching:vt,batchingColor:vt&&R._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&R.instanceColor!==null,instancingMorph:Oe&&R.morphTexture!==null,outputColorSpace:we===null?i.outputColorSpace:we.isXRRenderTarget===!0?we.texture.colorSpace:Ke.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ce,matcap:je,envMap:it,envMapMode:it&&O.mapping,envMapPMREM:_e,envMapMaxLod:_e?Ee.length-1:null,envMapSize:_e?Ee[0].width:null,aoMap:ze,lightMap:Ge,bumpMap:Qe,normalMap:De,displacementMap:ft,emissiveMap:He,normalMapObjectSpace:De&&_.normalMapType===Tu,normalMapTangentSpace:De&&_.normalMapType===Ho,packedNormalMap:De&&_.normalMapType===Ho&&f_(_.normalMap.format),metalnessMap:st,roughnessMap:qt,anisotropy:Bt,anisotropyMap:Fe,clearcoat:U,clearcoatMap:A,clearcoatNormalMap:v,clearcoatRoughnessMap:V,diffuseRoughness:Yt,diffuseRoughnessMap:te,dispersion:ot,retroreflection:rt,iridescence:de,iridescenceMap:Q,iridescenceThicknessMap:se,sheen:Tt,sheenColorMap:ce,sheenRoughnessMap:$,specularMap:K,specularColorMap:ae,specularIntensityMap:L,transmission:Re,transmissionMap:J,thicknessMap:q,gradientMap:oe,opaque:_.transparent===!1&&_.blending===Ls&&_.alphaToCoverage===!1,alphaMap:ie,alphaTest:re,alphaHash:Te,combine:_.combine,mapUv:Ce&&f(_.map.channel),aoMapUv:ze&&f(_.aoMap.channel),lightMapUv:Ge&&f(_.lightMap.channel),bumpMapUv:Qe&&f(_.bumpMap.channel),normalMapUv:De&&f(_.normalMap.channel),displacementMapUv:ft&&f(_.displacementMap.channel),emissiveMapUv:He&&f(_.emissiveMap.channel),metalnessMapUv:st&&f(_.metalnessMap.channel),roughnessMapUv:qt&&f(_.roughnessMap.channel),anisotropyMapUv:Fe&&f(_.anisotropyMap.channel),clearcoatMapUv:A&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:v&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:te&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:Q&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:se&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:$&&f(_.sheenRoughnessMap.channel),specularMapUv:K&&f(_.specularMap.channel),specularColorMapUv:ae&&f(_.specularColorMap.channel),specularIntensityMapUv:L&&f(_.specularIntensityMap.channel),transmissionMapUv:J&&f(_.transmissionMap.channel),thicknessMapUv:q&&f(_.thicknessMap.channel),alphaMapUv:ie&&f(_.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(De||Bt),vertexNormals:!!I.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!I.attributes.uv&&(Ce||ie),fog:!!z,useFog:_.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||I.attributes.normal===void 0&&De===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:fe,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:xe,numSunLights:x.sun.length,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numSunLightShadows:x.sunShadowMap.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numLightProbeGrids:N.filter(pe=>pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&w.length>0,shadowMapType:i.shadowMap.type,toneMapping:ne,decodeVideoTexture:Ce&&_.map.isVideoTexture===!0&&Ke.getTransfer(_.map.colorSpace)===tt,decodeVideoTextureEmissive:He&&_.emissiveMap.isVideoTexture===!0&&Ke.getTransfer(_.emissiveMap.colorSpace)===tt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===On,flipSided:_.side===Qt,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:We&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(We&&_.extensions.multiDraw===!0||vt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return ke.vertexUv1s=l.has(1),ke.vertexUv2s=l.has(2),ke.vertexUv3s=l.has(3),l.clear(),ke}function S(_){let x=[];if(_.shaderID?x.push(_.shaderID):(x.push(_.customVertexShaderID),x.push(_.customFragmentShaderID)),_.defines!==void 0)for(let w in _.defines)x.push(w),x.push(_.defines[w]);return _.isRawShaderMaterial===!1&&(p(x,_),m(x,_),x.push(i.outputColorSpace)),x.push(_.customProgramCacheKey),x.join()}function p(_,x){_.push(x.precision),_.push(x.outputColorSpace),_.push(x.envMapMode),_.push(x.envMapPMREM),_.push(x.envMapMaxLod),_.push(x.envMapSize),_.push(x.mapUv),_.push(x.alphaMapUv),_.push(x.lightMapUv),_.push(x.aoMapUv),_.push(x.bumpMapUv),_.push(x.normalMapUv),_.push(x.displacementMapUv),_.push(x.emissiveMapUv),_.push(x.metalnessMapUv),_.push(x.roughnessMapUv),_.push(x.anisotropyMapUv),_.push(x.clearcoatMapUv),_.push(x.clearcoatNormalMapUv),_.push(x.clearcoatRoughnessMapUv),_.push(x.diffuseRoughnessMapUv),_.push(x.iridescenceMapUv),_.push(x.iridescenceThicknessMapUv),_.push(x.sheenColorMapUv),_.push(x.sheenRoughnessMapUv),_.push(x.specularMapUv),_.push(x.specularColorMapUv),_.push(x.specularIntensityMapUv),_.push(x.transmissionMapUv),_.push(x.thicknessMapUv),_.push(x.combine),_.push(x.fogExp2),_.push(x.sizeAttenuation),_.push(x.morphTargetsCount),_.push(x.numSunLights),_.push(x.numDirLights),_.push(x.numPointLights),_.push(x.numSpotLights),_.push(x.numSpotLightMaps),_.push(x.numHemiLights),_.push(x.numRectAreaLights),_.push(x.numSunLightShadows),_.push(x.numDirLightShadows),_.push(x.numPointLightShadows),_.push(x.numSpotLightShadows),_.push(x.numSpotLightShadowsWithMaps),_.push(x.numLightProbes),_.push(x.numLightProbeGrids),_.push(x.shadowMapType),_.push(x.toneMapping),_.push(x.numClippingPlanes),_.push(x.numClipIntersection),_.push(x.depthPacking)}function m(_,x){a.disableAll(),x.instancing&&a.enable(0),x.instancingColor&&a.enable(1),x.instancingMorph&&a.enable(2),x.matcap&&a.enable(3),x.envMap&&a.enable(4),x.normalMapObjectSpace&&a.enable(5),x.normalMapTangentSpace&&a.enable(6),x.clearcoat&&a.enable(7),x.iridescence&&a.enable(8),x.alphaTest&&a.enable(9),x.vertexColors&&a.enable(10),x.vertexAlphas&&a.enable(11),x.vertexUv1s&&a.enable(12),x.vertexUv2s&&a.enable(13),x.vertexUv3s&&a.enable(14),x.vertexTangents&&a.enable(15),x.anisotropy&&a.enable(16),x.alphaHash&&a.enable(17),x.batching&&a.enable(18),x.dispersion&&a.enable(19),x.retroreflection&&a.enable(24),x.diffuseRoughness&&a.enable(25),x.batchingColor&&a.enable(20),x.gradientMap&&a.enable(21),x.packedNormalMap&&a.enable(22),x.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),x.fog&&a.enable(0),x.useFog&&a.enable(1),x.flatShading&&a.enable(2),x.logarithmicDepthBuffer&&a.enable(3),x.reversedDepthBuffer&&a.enable(4),x.skinning&&a.enable(5),x.morphTargets&&a.enable(6),x.morphNormals&&a.enable(7),x.morphColors&&a.enable(8),x.premultipliedAlpha&&a.enable(9),x.shadowMapEnabled&&a.enable(10),x.doubleSided&&a.enable(11),x.flipSided&&a.enable(12),x.useDepthPacking&&a.enable(13),x.dithering&&a.enable(14),x.transmission&&a.enable(15),x.sheen&&a.enable(16),x.opaque&&a.enable(17),x.pointsUvs&&a.enable(18),x.decodeVideoTexture&&a.enable(19),x.decodeVideoTextureEmissive&&a.enable(20),x.alphaToCoverage&&a.enable(21),x.numLightProbeGrids>0&&a.enable(22),x.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function M(_){let x=u[_.type],w;if(x){let C=zn[x];w=Bu.clone(C.uniforms)}else w=_.uniforms;return w}function P(_,x){let w=h.get(x);return w!==void 0?++w.usedTimes:(w=new u_(i,x,_,s),c.push(w),h.set(x,w)),w}function b(_){if(--_.usedTimes===0){let x=c.indexOf(_);c[x]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){o.remove(_)}function T(){o.dispose()}return{getParameters:g,getProgramCacheKey:S,getUniforms:M,acquireProgram:P,releaseProgram:b,releaseShaderCache:E,programs:c,dispose:T}}function m_(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function g_(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function sd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function rd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,g,S,p,m){let M=i[e];return M===void 0?(M={id:u.id,object:u,geometry:f,material:g,materialVariant:a(u),groupOrder:S,renderOrder:u.renderOrder,z:p,group:m},i[e]=M):(M.id=u.id,M.object=u,M.geometry=f,M.material=g,M.materialVariant=a(u),M.groupOrder=S,M.renderOrder=u.renderOrder,M.z=p,M.group=m),e++,M}function l(u,f,g,S,p,m,M){M.reversedDepth===!0&&(p=-p);let P=o(u,f,g,S,p,m);g.transmission>0?n.push(P):g.transparent===!0?s.push(P):t.push(P)}function c(u,f,g,S,p,m){let M=o(u,f,g,S,p,m);g.transmission>0?n.unshift(M):g.transparent===!0?s.unshift(M):t.unshift(M)}function h(u,f){t.length>1&&t.sort(u||g_),n.length>1&&n.sort(f||sd),s.length>1&&s.sort(f||sd)}function d(){for(let u=e,f=i.length;u<f;u++){let g=i[u];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function __(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new rd,i.set(n,[a])):s>=r.length?(a=new rd,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function x_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new B,color:new Ve};break;case"SpotLight":t={position:new B,direction:new B,color:new Ve,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new Ve,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new Ve,groundColor:new Ve};break;case"RectAreaLight":t={color:new Ve,position:new B,halfWidth:new B,halfHeight:new B};break}return i[e.id]=t,t}}}function v_(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var y_=0;function S_(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function M_(i){let e=new x_,t=v_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new B);let s=new B,r=new ut,a=new ut;function o(c){let h=0,d=0,u=0;for(let N=0;N<9;N++)n.probe[N].set(0,0,0);let f=0,g=0,S=0,p=0,m=0,M=0,P=0,b=0,E=0,T=0,_=0,x=0,w=0,C=0;c.sort(S_);for(let N=0,z=c.length;N<z;N++){let I=c[N],H=I.color,F=I.intensity,O=I.distance,j=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Ti?j=I.shadow.map.texture:j=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=H.r*F,d+=H.g*F,u+=H.b*F;else if(I.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(I.sh.coefficients[W],F);C++}else if(I.isSunLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Y=I.shadow,ee=t.get(I);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[g]=ee,n.sunShadowMap[g]=j;let xe=Y.getViewportCount();for(let Ie=0;Ie<xe;Ie++)n.sunShadowMatrix[S+Ie]=Y.getMatrix(Ie),n.sunShadowCascade[S+Ie]=Y._cascadeData[Ie];S+=xe,g++}n.sun[f]=W,f++}else if(I.isDirectionalLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Y=I.shadow,ee=t.get(I);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,n.directionalShadow[p]=ee,n.directionalShadowMap[p]=j,n.directionalShadowMatrix[p]=I.shadow.matrix,E++}n.directional[p]=W,p++}else if(I.isSpotLight){let W=e.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(H).multiplyScalar(F),W.distance=O,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,n.spot[M]=W;let Y=I.shadow;if(I.map&&(n.spotLightMap[x]=I.map,x++,Y.updateMatrices(I),I.castShadow&&w++),n.spotLightMatrix[M]=Y.matrix,I.castShadow){let ee=t.get(I);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,n.spotShadow[M]=ee,n.spotShadowMap[M]=j,_++}M++}else if(I.isRectAreaLight){let W=e.get(I);W.color.copy(H).multiplyScalar(F),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),n.rectArea[P]=W,P++}else if(I.isPointLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let Y=I.shadow,ee=t.get(I);ee.shadowIntensity=Y.intensity,ee.shadowBias=Y.bias,ee.shadowNormalBias=Y.normalBias,ee.shadowRadius=Y.radius,ee.shadowMapSize=Y.mapSize,ee.shadowCameraNear=Y.camera.near,ee.shadowCameraFar=Y.camera.far,n.pointShadow[m]=ee,n.pointShadowMap[m]=j,n.pointShadowMatrix[m]=I.shadow.matrix,T++}n.point[m]=W,m++}else if(I.isHemisphereLight){let W=e.get(I);W.skyColor.copy(I.color).multiplyScalar(F),W.groundColor.copy(I.groundColor).multiplyScalar(F),n.hemi[b]=W,b++}}P>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=me.LTC_FLOAT_1,n.rectAreaLTC2=me.LTC_FLOAT_2):(n.rectAreaLTC1=me.LTC_HALF_1,n.rectAreaLTC2=me.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let R=n.hash;(R.sunLength!==f||R.directionalLength!==p||R.pointLength!==m||R.spotLength!==M||R.rectAreaLength!==P||R.hemiLength!==b||R.numSunShadows!==g||R.numDirectionalShadows!==E||R.numPointShadows!==T||R.numSpotShadows!==_||R.numSpotMaps!==x||R.numLightProbes!==C)&&(n.sun.length=f,n.directional.length=p,n.spot.length=M,n.rectArea.length=P,n.point.length=m,n.hemi.length=b,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+x-w,n.spotLightMap.length=x,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=C,R.sunLength=f,R.directionalLength=p,R.pointLength=m,R.spotLength=M,R.rectAreaLength=P,R.hemiLength=b,R.numSunShadows=g,R.numDirectionalShadows=E,R.numPointShadows=T,R.numSpotShadows=_,R.numSpotMaps=x,R.numLightProbes=C,n.version=y_++)}function l(c,h){let d=0,u=0,f=0,g=0,S=0,p=0,m=h.matrixWorldInverse;for(let M=0,P=c.length;M<P;M++){let b=c[M];if(b.isSunLight){let E=n.sun[d];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(m),d++}else if(b.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(m),u++}else if(b.isSpotLight){let E=n.spot[g];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),E.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(m),g++}else if(b.isRectAreaLight){let E=n.rectArea[S];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),a.identity(),r.copy(b.matrixWorld),r.premultiply(m),a.extractRotation(r),E.halfWidth.set(b.width*.5,0,0),E.halfHeight.set(0,b.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),S++}else if(b.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),f++}else if(b.isHemisphereLight){let E=n.hemi[p];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(m),p++}}}return{setup:o,setupView:l,state:n}}function ad(i){let e=new M_(i),t=[],n=[],s=[];function r(d){h.camera=d,t.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):t.push(d)}function o(d){n.push(d)}function l(){e.setup(t),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function b_(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new ad(i),e.set(s,[o])):r>=a.length?(o=new ad(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var A_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,T_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,w_=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],E_=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],od=new ut,Br=new B,Ec=new B;function C_(i,e,t){let n=new xi,s=new Ne,r=new Ne,a=new mt,o=new Wa,l=new Xa,c={},h=t.maxTextureSize,d={[Ai]:Qt,[Qt]:Ai,[On]:On},u=new Un({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ne},radius:{value:4}},vertexShader:A_,fragmentShader:T_}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let g=new pn;g.setAttribute("position",new Mn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new Dt(g,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ki;let m=this.type;this.render=function(T,_,x){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||T.length===0)return;this.type===nu&&(Pe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ki);let w=i.getRenderTarget(),C=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),N=i.state;N.setBlending(Vi),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let z=m!==this.type;z&&_.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(H=>H.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,H=T.length;I<H;I++){let F=T[I],O=F.shadow;if(O===void 0){Pe("WebGLShadowMap:",F,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let j=O.getFrameExtents();s.multiply(j),r.copy(O.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,O.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,O.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(O.camera._reversedDepth=W,O.map===null||z===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===Is){if(F.isPointLight){Pe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new ln(s.x,s.y,{format:Ti,type:En,minFilter:Ot,magFilter:Ot,generateMipmaps:!1}),O.map.texture.name=F.name+".shadowMap",O.map.depthTexture=new ei(s.x,s.y,wn),O.map.depthTexture.name=F.name+".shadowMapDepth",O.map.depthTexture.format=jn,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Lt,O.map.depthTexture.magFilter=Lt}else F.isPointLight?(O.map=new kr(s.x),O.map.depthTexture=new yr(s.x,Tn)):(O.map=new ln(s.x,s.y),O.map.depthTexture=new ei(s.x,s.y,Tn)),O.map.depthTexture.name=F.name+".shadowMap",O.map.depthTexture.format=jn,this.type===ki?(O.map.depthTexture.compareFunction=W?dc:uc,O.map.depthTexture.minFilter=Ot,O.map.depthTexture.magFilter=Ot):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Lt,O.map.depthTexture.magFilter=Lt);O.camera.updateProjectionMatrix()}O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y)&&O.map.setSize(s.x,s.y);let Y=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();F.isPointLight!==!0&&O.updateMatrices(F,x);let ee=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:x.layers;for(let xe=0;xe<Y;xe++){let Ie=O.getCamera(xe);if(F.isPointLight){let Z=O.camera,ue=O.matrix,ve=F.distance||Z.far;ve!==Z.far&&(Z.far=ve,Z.updateProjectionMatrix()),Br.setFromMatrixPosition(F.matrixWorld),Z.position.copy(Br),Ec.copy(Z.position),Ec.add(w_[xe]),Z.up.copy(E_[xe]),Z.lookAt(Ec),Z.updateMatrixWorld(),ue.makeTranslation(-Br.x,-Br.y,-Br.z),od.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),O._frustum.setFromProjectionMatrix(od,Z.coordinateSystem,Z.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)i.setRenderTarget(O.map,xe),i.clear();else{xe===0&&(i.setRenderTarget(O.map),i.clear());let Z=O.getViewport(xe);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),N.viewport(a)}n=O.getFrustum(xe),b(_,x,Ie,F,ee,this.type)}O.isPointLightShadow!==!0&&this.type===Is&&M(O,x),O.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(w,C,R)};function M(T,_){let x=e.update(S);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new ln(s.x,s.y,{format:Ti,type:En}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),u.uniforms.shadow_pass.value=T.map.depthTexture,u.uniforms.resolution.value.set(T.map.width,T.map.height),u.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(_,null,x,u,S,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(_,null,x,f,S,null)}function P(T,_,x,w){let C=null,R=x.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(R!==void 0)C=R;else if(C=x.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let N=C.uuid,z=_.uuid,I=c[N];I===void 0&&(I={},c[N]=I);let H=I[z];H===void 0&&(H=C.clone(),I[z]=H,_.addEventListener("dispose",E)),C=H}if(C.visible=_.visible,C.wireframe=_.wireframe,w===Is?C.side=_.shadowSide!==null?_.shadowSide:_.side:C.side=_.shadowSide!==null?_.shadowSide:d[_.side],C.alphaMap=_.alphaMap,C.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,C.map=_.map,C.clipShadows=_.clipShadows,C.clippingPlanes=_.clippingPlanes,C.clipIntersection=_.clipIntersection,C.displacementMap=_.displacementMap,C.displacementScale=_.displacementScale,C.displacementBias=_.displacementBias,C.wireframeLinewidth=_.wireframeLinewidth,C.linewidth=_.linewidth,x.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let N=i.properties.get(C);N.light=x}return C}function b(T,_,x,w,C,R){if(T.visible===!1)return;if(T.layers.test(C)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&R===Is)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,T.matrixWorld);let I=e.update(T),H=T.material;if(Array.isArray(H)){let F=I.groups;for(let O=0,j=F.length;O<j;O++){let W=F[O],Y=H[W.materialIndex];if(Y&&Y.visible){let ee=P(T,Y,w,R);T.onBeforeShadow(i,T,_,x,I,ee,W),i.renderBufferDirect(x,null,I,ee,T,W),T.onAfterShadow(i,T,_,x,I,ee,W)}}}else if(H.visible){let F=P(T,H,w,R);T.onBeforeShadow(i,T,_,x,I,F,null),i.renderBufferDirect(x,null,I,F,T,null),T.onAfterShadow(i,T,_,x,I,F,null)}}let z=T.children;for(let I=0,H=z.length;I<H;I++)b(z[I],_,x,w,C,R)}function E(T){T.target.removeEventListener("dispose",E);for(let x in c){let w=c[x],C=T.target.uuid;C in w&&(w[C].dispose(),delete w[C])}}}function R_(i,e){function t(){let L=!1,J=new mt,q=null,oe=new mt(0,0,0,0);return{setMask:function(ie){q!==ie&&!L&&(i.colorMask(ie,ie,ie,ie),q=ie)},setLocked:function(ie){L=ie},setClear:function(ie,re,Te,We,ne){ne===!0&&(ie*=We,re*=We,Te*=We),J.set(ie,re,Te,We),oe.equals(J)===!1&&(i.clearColor(ie,re,Te,We),oe.copy(J))},reset:function(){L=!1,q=null,oe.set(-1,0,0,0)}}}function n(){let L=!1,J=!1,q=null,oe=null,ie=null;return{setReversed:function(re){if(J!==re){let Te=e.get("EXT_clip_control");re?Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.ZERO_TO_ONE_EXT):Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.NEGATIVE_ONE_TO_ONE_EXT),J=re;let We=ie;ie=null,this.setClear(We)}},getReversed:function(){return J},setTest:function(re){re?fe(i.DEPTH_TEST):Oe(i.DEPTH_TEST)},setMask:function(re){q!==re&&!L&&(i.depthMask(re),q=re)},setFunc:function(re){if(J&&(re=Uu[re]),oe!==re){switch(re){case Ea:i.depthFunc(i.NEVER);break;case Ca:i.depthFunc(i.ALWAYS);break;case Ra:i.depthFunc(i.LESS);break;case ys:i.depthFunc(i.LEQUAL);break;case Pa:i.depthFunc(i.EQUAL);break;case Ia:i.depthFunc(i.GEQUAL);break;case La:i.depthFunc(i.GREATER);break;case Da:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}oe=re}},setLocked:function(re){L=re},setClear:function(re){ie!==re&&(ie=re,J&&(re=1-re),i.clearDepth(re))},reset:function(){L=!1,q=null,oe=null,ie=null,J=!1}}}function s(){let L=!1,J=null,q=null,oe=null,ie=null,re=null,Te=null,We=null,ne=null;return{setTest:function(Ee){L||(Ee?fe(i.STENCIL_TEST):Oe(i.STENCIL_TEST))},setMask:function(Ee){J!==Ee&&!L&&(i.stencilMask(Ee),J=Ee)},setFunc:function(Ee,ke,pe){(q!==Ee||oe!==ke||ie!==pe)&&(i.stencilFunc(Ee,ke,pe),q=Ee,oe=ke,ie=pe)},setOp:function(Ee,ke,pe){(re!==Ee||Te!==ke||We!==pe)&&(i.stencilOp(Ee,ke,pe),re=Ee,Te=ke,We=pe)},setLocked:function(Ee){L=Ee},setClear:function(Ee){ne!==Ee&&(i.clearStencil(Ee),ne=Ee)},reset:function(){L=!1,J=null,q=null,oe=null,ie=null,re=null,Te=null,We=null,ne=null}}}let r=new t,a=new n,o=new s,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,g=[],S=null,p=!1,m=null,M=null,P=null,b=null,E=null,T=null,_=null,x=new Ve(0,0,0),w=0,C=!1,R=null,N=null,z=null,I=null,H=null,F=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,j=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec(W)[1]),O=j>=1):W.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),O=j>=2);let Y=null,ee={},xe=i.getParameter(i.SCISSOR_BOX),Ie=i.getParameter(i.VIEWPORT),Z=new mt().fromArray(xe),ue=new mt().fromArray(Ie);function ve(L,J,q,oe){let ie=new Uint8Array(4),re=i.createTexture();i.bindTexture(L,re),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Te=0;Te<q;Te++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,oe,0,i.RGBA,i.UNSIGNED_BYTE,ie):i.texImage2D(J+Te,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ie);return re}let we={};we[i.TEXTURE_2D]=ve(i.TEXTURE_2D,i.TEXTURE_2D,1),we[i.TEXTURE_CUBE_MAP]=ve(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),we[i.TEXTURE_2D_ARRAY]=ve(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),we[i.TEXTURE_3D]=ve(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),fe(i.DEPTH_TEST),a.setFunc(ys),Qe(!1),De(Wl),fe(i.CULL_FACE),ze(Vi);function fe(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function Oe(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function vt(L,J){return u[L]!==J?(i.bindFramebuffer(L,J),u[L]=J,L===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=J),L===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=J),!0):!1}function Ce(L,J){let q=g,oe=!1;if(L){q=f.get(J),q===void 0&&(q=[],f.set(J,q));let ie=L.textures;if(q.length!==ie.length||q[0]!==i.COLOR_ATTACHMENT0){for(let re=0,Te=ie.length;re<Te;re++)q[re]=i.COLOR_ATTACHMENT0+re;q.length=ie.length,oe=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,oe=!0);oe&&i.drawBuffers(q)}function je(L){return S!==L?(i.useProgram(L),S=L,!0):!1}let it={[Gi]:i.FUNC_ADD,[su]:i.FUNC_SUBTRACT,[ru]:i.FUNC_REVERSE_SUBTRACT};it[au]=i.MIN,it[ou]=i.MAX;let _e={[lu]:i.ZERO,[cu]:i.ONE,[hu]:i.SRC_COLOR,[Yl]:i.SRC_ALPHA,[gu]:i.SRC_ALPHA_SATURATE,[pu]:i.DST_COLOR,[du]:i.DST_ALPHA,[uu]:i.ONE_MINUS_SRC_COLOR,[$l]:i.ONE_MINUS_SRC_ALPHA,[mu]:i.ONE_MINUS_DST_COLOR,[fu]:i.ONE_MINUS_DST_ALPHA,[_u]:i.CONSTANT_COLOR,[xu]:i.ONE_MINUS_CONSTANT_COLOR,[vu]:i.CONSTANT_ALPHA,[yu]:i.ONE_MINUS_CONSTANT_ALPHA};function ze(L,J,q,oe,ie,re,Te,We,ne,Ee){if(L===Vi){p===!0&&(Oe(i.BLEND),p=!1);return}if(p===!1&&(fe(i.BLEND),p=!0),L!==iu){if(L!==m||Ee!==C){if((M!==Gi||E!==Gi)&&(i.blendEquation(i.FUNC_ADD),M=Gi,E=Gi),Ee)switch(L){case Ls:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pr:i.blendFunc(i.ONE,i.ONE);break;case Xl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ql:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Le("WebGLState: Invalid blending: ",L);break}else switch(L){case Ls:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Pr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Xl:Le("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ql:Le("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Le("WebGLState: Invalid blending: ",L);break}P=null,b=null,T=null,_=null,x.set(0,0,0),w=0,m=L,C=Ee}return}ie=ie||J,re=re||q,Te=Te||oe,(J!==M||ie!==E)&&(i.blendEquationSeparate(it[J],it[ie]),M=J,E=ie),(q!==P||oe!==b||re!==T||Te!==_)&&(i.blendFuncSeparate(_e[q],_e[oe],_e[re],_e[Te]),P=q,b=oe,T=re,_=Te),(We.equals(x)===!1||ne!==w)&&(i.blendColor(We.r,We.g,We.b,ne),x.copy(We),w=ne),m=L,C=!1}function Ge(L,J){L.side===On?Oe(i.CULL_FACE):fe(i.CULL_FACE);let q=L.side===Qt;J&&(q=!q),Qe(q),L.blending===Ls&&L.transparent===!1?ze(Vi):ze(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let oe=L.stencilWrite;o.setTest(oe),oe&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),He(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?fe(i.SAMPLE_ALPHA_TO_COVERAGE):Oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Qe(L){R!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),R=L)}function De(L){L!==eu?(fe(i.CULL_FACE),L!==N&&(L===Wl?i.cullFace(i.BACK):L===tu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Oe(i.CULL_FACE),N=L}function ft(L){L!==z&&(O&&i.lineWidth(L),z=L)}function He(L,J,q){L?(fe(i.POLYGON_OFFSET_FILL),(I!==J||H!==q)&&(I=J,H=q,a.getReversed()&&(J=-J,q=-q),i.polygonOffset(J,q))):Oe(i.POLYGON_OFFSET_FILL)}function st(L){L?fe(i.SCISSOR_TEST):Oe(i.SCISSOR_TEST)}function qt(L){L===void 0&&(L=i.TEXTURE0+F-1),Y!==L&&(i.activeTexture(L),Y=L)}function Bt(L,J,q){q===void 0&&(Y===null?q=i.TEXTURE0+F-1:q=Y);let oe=ee[q];oe===void 0&&(oe={type:void 0,texture:void 0},ee[q]=oe),(oe.type!==L||oe.texture!==J)&&(Y!==q&&(i.activeTexture(q),Y=q),i.bindTexture(L,J||we[L]),oe.type=L,oe.texture=J)}function U(){let L=ee[Y];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Yt(){try{i.compressedTexImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function ot(){try{i.compressedTexImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function rt(){try{i.texSubImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function de(){try{i.texSubImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function Tt(){try{i.compressedTexSubImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function Re(){try{i.compressedTexSubImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function Fe(){try{i.texStorage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function A(){try{i.texStorage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function v(){try{i.texImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function V(){try{i.texImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function te(L){return d[L]!==void 0?d[L]:i.getParameter(L)}function Q(L,J){d[L]!==J&&(i.pixelStorei(L,J),d[L]=J)}function se(L){Z.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),Z.copy(L))}function ce(L){ue.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),ue.copy(L))}function $(L,J){let q=c.get(J);q===void 0&&(q=new WeakMap,c.set(J,q));let oe=q.get(L);oe===void 0&&(oe=i.getUniformBlockIndex(J,L.name),i.uniformBlockBinding(J,oe,oe),q.set(L,oe))}function K(L,J,q){let ie=c.get(J).get(L);l[ie]!==q&&(i.bindBufferBase(i.UNIFORM_BUFFER,ie,q),l[ie]=q)}function ae(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},Y=null,ee={},u={},l={},f=new WeakMap,g=[],S=null,p=!1,m=null,M=null,P=null,b=null,E=null,T=null,_=null,x=new Ve(0,0,0),w=0,C=!1,R=null,N=null,z=null,I=null,H=null,Z.set(0,0,i.canvas.width,i.canvas.height),ue.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:fe,disable:Oe,bindFramebuffer:vt,drawBuffers:Ce,useProgram:je,setBlending:ze,setMaterial:Ge,setFlipSided:Qe,setCullFace:De,setLineWidth:ft,setPolygonOffset:He,setScissorTest:st,activeTexture:qt,bindTexture:Bt,unbindTexture:U,compressedTexImage2D:Yt,compressedTexImage3D:ot,texImage2D:v,texImage3D:V,pixelStorei:Q,getParameter:te,updateUBOMapping:$,uniformBlockBinding:K,texStorage2D:Fe,texStorage3D:A,texSubImage2D:rt,texSubImage3D:de,compressedTexSubImage2D:Tt,compressedTexSubImage3D:Re,scissor:se,viewport:ce,reset:ae}}function P_(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ne,h=new WeakMap,d=new Set,u,f=new WeakMap,g=new Set,S=new FinalizationRegistry(A=>g.delete(A)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,v){return p?new OffscreenCanvas(A,v):cr("canvas")}function M(A,v,V){let te=1,Q=Fe(A);if((Q.width>V||Q.height>V)&&(te=V/Math.max(Q.width,Q.height)),te<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let se=Math.floor(te*Q.width),ce=Math.floor(te*Q.height);u===void 0&&(u=m(se,ce));let $=v?m(se,ce):u;return $.width=se,$.height=ce,$.getContext("2d").drawImage(A,0,0,se,ce),Pe("WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+se+"x"+ce+")."),$}else return"data"in A&&Pe("WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),A;return A}function P(A){return A.generateMipmaps}function b(A){i.generateMipmap(A)}function E(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(A,v,V,te,Q,se=!1){if(A!==null){if(i[A]!==void 0)return i[A];Pe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let ce;te&&(ce=e.get("EXT_texture_norm16"),ce||Pe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=v;if(v===i.RED&&(V===i.FLOAT&&($=i.R32F),V===i.HALF_FLOAT&&($=i.R16F),V===i.UNSIGNED_BYTE&&($=i.R8),V===i.UNSIGNED_SHORT&&ce&&($=ce.R16_EXT),V===i.SHORT&&ce&&($=ce.R16_SNORM_EXT)),v===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.R8UI),V===i.UNSIGNED_SHORT&&($=i.R16UI),V===i.UNSIGNED_INT&&($=i.R32UI),V===i.BYTE&&($=i.R8I),V===i.SHORT&&($=i.R16I),V===i.INT&&($=i.R32I)),v===i.RG&&(V===i.FLOAT&&($=i.RG32F),V===i.HALF_FLOAT&&($=i.RG16F),V===i.UNSIGNED_BYTE&&($=i.RG8),V===i.UNSIGNED_SHORT&&ce&&($=ce.RG16_EXT),V===i.SHORT&&ce&&($=ce.RG16_SNORM_EXT)),v===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RG8UI),V===i.UNSIGNED_SHORT&&($=i.RG16UI),V===i.UNSIGNED_INT&&($=i.RG32UI),V===i.BYTE&&($=i.RG8I),V===i.SHORT&&($=i.RG16I),V===i.INT&&($=i.RG32I)),v===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RGB8UI),V===i.UNSIGNED_SHORT&&($=i.RGB16UI),V===i.UNSIGNED_INT&&($=i.RGB32UI),V===i.BYTE&&($=i.RGB8I),V===i.SHORT&&($=i.RGB16I),V===i.INT&&($=i.RGB32I)),v===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RGBA8UI),V===i.UNSIGNED_SHORT&&($=i.RGBA16UI),V===i.UNSIGNED_INT&&($=i.RGBA32UI),V===i.BYTE&&($=i.RGBA8I),V===i.SHORT&&($=i.RGBA16I),V===i.INT&&($=i.RGBA32I)),v===i.RGB&&(V===i.UNSIGNED_SHORT&&ce&&($=ce.RGB16_EXT),V===i.SHORT&&ce&&($=ce.RGB16_SNORM_EXT),V===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),v===i.RGBA){let K=se?lr:Ke.getTransfer(Q);V===i.FLOAT&&($=i.RGBA32F),V===i.HALF_FLOAT&&($=i.RGBA16F),V===i.UNSIGNED_BYTE&&($=K===tt?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT&&ce&&($=ce.RGBA16_EXT),V===i.SHORT&&ce&&($=ce.RGBA16_SNORM_EXT),V===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function _(A,v){let V;return A?v===null||v===Tn||v===Wi?V=i.DEPTH24_STENCIL8:v===wn?V=i.DEPTH32F_STENCIL8:v===Us&&(V=i.DEPTH24_STENCIL8,Pe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Tn||v===Wi?V=i.DEPTH_COMPONENT24:v===wn?V=i.DEPTH_COMPONENT32F:v===Us&&(V=i.DEPTH_COMPONENT16),V}function x(A,v){return P(A)===!0||A.isFramebufferTexture&&A.minFilter!==Lt&&A.minFilter!==Ot?Math.log2(Math.max(v.width,v.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?v.mipmaps.length:1}function w(A){let v=new WeakRef(A);n.get(A).__ref=v,g.add(v),S.register(A,v,v)}function C(A){let v=n.get(A).__ref;v!==void 0&&(g.delete(v),S.unregister(v))}function R(A){z(A.target)}function N(A){I(A.target)}function z(A){A.removeEventListener("dispose",R),C(A),F(A),A.isVideoTexture&&h.delete(A),A.isHTMLTexture&&d.delete(A)}function I(A){A.removeEventListener("dispose",N),C(A),j(A)}function H(){for(let A of g){let v=A.deref();v!==void 0&&(v.isRenderTarget===!0?I(v):z(v))}g.clear(),d.clear()}function F(A){let v=n.get(A);if(v.__webglInit===void 0)return;let V=A.source,te=f.get(V);if(te){let Q=te[v.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&O(A),Object.keys(te).length===0&&f.delete(V)}n.remove(A)}function O(A){let v=n.get(A);i.deleteTexture(v.__webglTexture);let V=A.source,te=f.get(V);delete te[v.__cacheKey],a.memory.textures--}function j(A){let v=n.get(A);v.__depthDisposeCallback&&v.__depthDisposeCallback();let V=A.depthTexture;if(V&&V.renderTarget===A&&z(V),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(v.__webglFramebuffer[Q]))for(let se=0;se<v.__webglFramebuffer[Q].length;se++)i.deleteFramebuffer(v.__webglFramebuffer[Q][se]);else i.deleteFramebuffer(v.__webglFramebuffer[Q]);v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer[Q])}else{if(Array.isArray(v.__webglFramebuffer))for(let Q=0;Q<v.__webglFramebuffer.length;Q++)i.deleteFramebuffer(v.__webglFramebuffer[Q]);else i.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&i.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&i.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Q=0;Q<v.__webglColorRenderbuffer.length;Q++)v.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(v.__webglColorRenderbuffer[Q]);v.__webglDepthRenderbuffer&&i.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let te=A.textures;for(let Q=0,se=te.length;Q<se;Q++){let ce=n.get(te[Q]);ce.__webglTexture&&(i.deleteTexture(ce.__webglTexture),a.memory.textures--),n.remove(te[Q])}n.remove(A)}let W=0;function Y(){W=0}function ee(){return W}function xe(A){W=A}function Ie(){let A=W;return A>=s.maxTextures&&Pe("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,A}function Z(A){let v=[];return v.push(A.wrapS),v.push(A.wrapT),v.push(A.wrapR||0),v.push(A.magFilter),v.push(A.minFilter),v.push(A.anisotropy),v.push(A.internalFormat),v.push(A.format),v.push(A.type),v.push(A.generateMipmaps),v.push(A.mipmapsAutoUpdate),v.push(A.premultiplyAlpha),v.push(A.flipY),v.push(A.unpackAlignment),v.push(A.colorSpace),v.join()}function ue(A,v){let V=n.get(A);if(A.isVideoTexture&&Tt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&V.__version!==A.version){let te=A.image;if(te===null)Pe("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)Pe("WebGLRenderer: Texture marked for update but image is incomplete");else{Ge(V,A,v);return}}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+v)}function ve(A,v){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){Ge(V,A,v);return}else A.isExternalTexture&&(V.__webglTexture=A.sourceTexture?A.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+v)}function we(A,v){let V=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){Ge(V,A,v);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+v)}function fe(A,v){let V=n.get(A);if(A.version>0&&V.__version!==A.version){Qe(V,A,v);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+v)}let Oe={[Ss]:i.REPEAT,[Ln]:i.CLAMP_TO_EDGE,[Na]:i.MIRRORED_REPEAT},vt={[Lt]:i.NEAREST,[bu]:i.NEAREST_MIPMAP_NEAREST,[Ir]:i.NEAREST_MIPMAP_LINEAR,[Ot]:i.LINEAR,[ro]:i.LINEAR_MIPMAP_NEAREST,[ti]:i.LINEAR_MIPMAP_LINEAR},Ce={[Eu]:i.NEVER,[fc]:i.ALWAYS,[Cu]:i.LESS,[uc]:i.LEQUAL,[Ru]:i.EQUAL,[dc]:i.GEQUAL,[Pu]:i.GREATER,[Iu]:i.NOTEQUAL};function je(A,v){if(v.type===wn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===Ot||v.magFilter===ro||v.magFilter===Ir||v.magFilter===ti||v.minFilter===Ot||v.minFilter===ro||v.minFilter===Ir||v.minFilter===ti)&&Pe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,Oe[v.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,Oe[v.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,Oe[v.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,vt[v.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,vt[v.minFilter]),v.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,Ce[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Lt||v.minFilter!==Ir&&v.minFilter!==ti||v.type===wn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){let V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(A,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function it(A,v){let V=!1;A.__webglInit===void 0&&(A.__webglInit=!0,v.addEventListener("dispose",R),w(v));let te=v.source,Q=f.get(te);Q===void 0&&(Q={},f.set(te,Q));let se=Z(v);if(se!==A.__cacheKey){Q[se]===void 0&&(Q[se]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),Q[se].usedTimes++;let ce=Q[A.__cacheKey];ce!==void 0&&(Q[A.__cacheKey].usedTimes--,ce.usedTimes===0&&O(v)),A.__cacheKey=se,A.__webglTexture=Q[se].texture}return V}function _e(A,v,V){return Math.floor(Math.floor(A/V)/v)}function ze(A,v,V,te){let se=A.updateRanges;if(se.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,v.width,v.height,V,te,v.data);else{se.sort((L,J)=>L.start-J.start);let ce=0;for(let L=1;L<se.length;L++){let J=se[ce],q=se[L],oe=J.start+J.count,ie=_e(q.start,v.width,4),re=_e(J.start,v.width,4);q.start<=oe+1&&ie===re&&_e(q.start+q.count-1,v.width,4)===ie?J.count=Math.max(J.count,q.start+q.count-J.start):(++ce,se[ce]=q)}se.length=ce+1;let $=t.getParameter(i.UNPACK_ROW_LENGTH),K=t.getParameter(i.UNPACK_SKIP_PIXELS),ae=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,v.width);for(let L=0,J=se.length;L<J;L++){let q=se[L],oe=Math.floor(q.start/4),ie=Math.ceil(q.count/4),re=oe%v.width,Te=Math.floor(oe/v.width),We=ie,ne=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,re),t.pixelStorei(i.UNPACK_SKIP_ROWS,Te),t.texSubImage2D(i.TEXTURE_2D,0,re,Te,We,ne,V,te,v.data)}A.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,$),t.pixelStorei(i.UNPACK_SKIP_PIXELS,K),t.pixelStorei(i.UNPACK_SKIP_ROWS,ae)}}function Ge(A,v,V){let te=i.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),v.isData3DTexture&&(te=i.TEXTURE_3D);let Q=it(A,v),se=v.source;t.bindTexture(te,A.__webglTexture,i.TEXTURE0+V);let ce=n.get(se);if(se.version!==ce.__version||Q===!0){if(t.activeTexture(i.TEXTURE0+V),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let ne=Ke.getPrimaries(Ke.workingColorSpace),Ee=v.colorSpace===ii?null:Ke.getPrimaries(v.colorSpace),ke=v.colorSpace===ii||ne===Ee?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ke)}t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment);let K=M(v.image,!1,s.maxTextureSize);K=Re(v,K);let ae=r.convert(v.format,v.colorSpace),L=r.convert(v.type),J=T(v.internalFormat,ae,L,v.normalized,v.colorSpace,v.isVideoTexture);je(te,v);let q,oe=v.mipmaps,ie=v.isVideoTexture!==!0,re=ce.__version===void 0||Q===!0,Te=se.dataReady,We=x(v,K);if(v.isDepthTexture)J=_(v.format===ni,v.type),re&&(ie?t.texStorage2D(i.TEXTURE_2D,1,J,K.width,K.height):t.texImage2D(i.TEXTURE_2D,0,J,K.width,K.height,0,ae,L,null));else if(v.isDataTexture)if(oe.length>0){ie&&re&&t.texStorage2D(i.TEXTURE_2D,We,J,oe[0].width,oe[0].height);for(let ne=0,Ee=oe.length;ne<Ee;ne++)q=oe[ne],ie?Te&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,q.width,q.height,ae,L,q.data):t.texImage2D(i.TEXTURE_2D,ne,J,q.width,q.height,0,ae,L,q.data);v.generateMipmaps=!1}else ie?(re&&t.texStorage2D(i.TEXTURE_2D,We,J,K.width,K.height),Te&&ze(v,K,ae,L)):t.texImage2D(i.TEXTURE_2D,0,J,K.width,K.height,0,ae,L,K.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){ie&&re&&t.texStorage3D(i.TEXTURE_2D_ARRAY,We,J,oe[0].width,oe[0].height,K.depth);for(let ne=0,Ee=oe.length;ne<Ee;ne++)if(q=oe[ne],v.format!==Cn)if(ae!==null)if(ie){if(Te)if(v.layerUpdates.size>0){let ke=Tc(q.width,q.height,v.format,v.type);for(let pe of v.layerUpdates){let at=q.data.subarray(pe*ke/q.data.BYTES_PER_ELEMENT,(pe+1)*ke/q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,pe,q.width,q.height,1,ae,at)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,K.depth,ae,q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ne,J,q.width,q.height,K.depth,0,q.data,0,0);else Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ie?Te&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ne,0,0,0,q.width,q.height,K.depth,ae,L,q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ne,J,q.width,q.height,K.depth,0,ae,L,q.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{ie&&re&&t.texStorage2D(i.TEXTURE_2D,We,J,oe[0].width,oe[0].height);for(let ne=0,Ee=oe.length;ne<Ee;ne++)q=oe[ne],v.format!==Cn?ae!==null?ie?Te&&t.compressedTexSubImage2D(i.TEXTURE_2D,ne,0,0,q.width,q.height,ae,q.data):t.compressedTexImage2D(i.TEXTURE_2D,ne,J,q.width,q.height,0,q.data):Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ie?Te&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,q.width,q.height,ae,L,q.data):t.texImage2D(i.TEXTURE_2D,ne,J,q.width,q.height,0,ae,L,q.data)}else if(v.isDataArrayTexture)if(ie){if(re&&t.texStorage3D(i.TEXTURE_2D_ARRAY,We,J,K.width,K.height,K.depth),Te)if(v.layerUpdates.size>0){let ne=Tc(K.width,K.height,v.format,v.type);for(let Ee of v.layerUpdates){let ke=K.data.subarray(Ee*ne/K.data.BYTES_PER_ELEMENT,(Ee+1)*ne/K.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ee,K.width,K.height,1,ae,L,ke)}v.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,ae,L,K.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,J,K.width,K.height,K.depth,0,ae,L,K.data);else if(v.isData3DTexture)ie?(re&&t.texStorage3D(i.TEXTURE_3D,We,J,K.width,K.height,K.depth),Te&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,ae,L,K.data)):t.texImage3D(i.TEXTURE_3D,0,J,K.width,K.height,K.depth,0,ae,L,K.data);else if(v.isFramebufferTexture){if(re)if(ie)t.texStorage2D(i.TEXTURE_2D,We,J,K.width,K.height);else{let ne=K.width,Ee=K.height;for(let ke=0;ke<We;ke++)t.texImage2D(i.TEXTURE_2D,ke,J,ne,Ee,0,ae,L,null),ne>>=1,Ee>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in i){let ne=i.canvas;if(ne.hasAttribute("layoutsubtree")||ne.setAttribute("layoutsubtree","true"),K.parentNode!==ne){ne.appendChild(K),d.add(v),ne.onpaint=Ee=>{let ke=Ee.changedElements;for(let pe of d)ke.includes(pe.image)&&(pe.needsUpdate=!0)},ne.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,K);else{let ke=i.RGBA,pe=i.RGBA,at=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ke,pe,at,K)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(oe.length>0){if(ie&&re){let ne=Fe(oe[0]);t.texStorage2D(i.TEXTURE_2D,We,J,ne.width,ne.height)}for(let ne=0,Ee=oe.length;ne<Ee;ne++)q=oe[ne],ie?Te&&t.texSubImage2D(i.TEXTURE_2D,ne,0,0,ae,L,q):t.texImage2D(i.TEXTURE_2D,ne,J,ae,L,q);v.generateMipmaps=!1}else if(ie){if(re){let ne=Fe(K);t.texStorage2D(i.TEXTURE_2D,We,J,ne.width,ne.height)}Te&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ae,L,K)}else t.texImage2D(i.TEXTURE_2D,0,J,ae,L,K);P(v)&&v.mipmapsAutoUpdate===!0&&b(te),ce.__version=se.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function Qe(A,v,V){if(v.image.length!==6)return;let te=it(A,v),Q=v.source;t.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+V);let se=n.get(Q);if(Q.version!==se.__version||te===!0){t.activeTexture(i.TEXTURE0+V);let ce=Ke.getPrimaries(Ke.workingColorSpace),$=v.colorSpace===ii?null:Ke.getPrimaries(v.colorSpace),K=v.colorSpace===ii||ce===$?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let ae=v.isCompressedTexture||v.image[0].isCompressedTexture,L=v.image[0]&&v.image[0].isDataTexture,J=[];for(let pe=0;pe<6;pe++)!ae&&!L?J[pe]=M(v.image[pe],!0,s.maxCubemapSize):J[pe]=L?v.image[pe].image:v.image[pe],J[pe]=Re(v,J[pe]);let q=J[0],oe=r.convert(v.format,v.colorSpace),ie=r.convert(v.type),re=T(v.internalFormat,oe,ie,v.normalized,v.colorSpace),Te=v.isVideoTexture!==!0,We=se.__version===void 0||te===!0,ne=Q.dataReady,Ee=x(v,q);je(i.TEXTURE_CUBE_MAP,v);let ke;if(v.isDepthTexture){if(re=_(v.format===ni,v.type),We)if(Te)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,re,q.width,q.height);else for(let pe=0;pe<6;pe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,re,q.width,q.height,0,oe,ie,null)}else if(ae){Te&&We&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ee,re,q.width,q.height);for(let pe=0;pe<6;pe++){ke=J[pe].mipmaps;for(let at=0;at<ke.length;at++){let Ct=ke[at];v.format!==Cn?oe!==null?Te?ne&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at,0,0,Ct.width,Ct.height,oe,Ct.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at,re,Ct.width,Ct.height,0,Ct.data):Pe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Te?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at,0,0,Ct.width,Ct.height,oe,ie,Ct.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at,re,Ct.width,Ct.height,0,oe,ie,Ct.data)}}}else{if(ke=v.mipmaps,Te&&We){ke.length>0&&Ee++;let pe=Fe(J[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ee,re,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(L){Te?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,J[pe].width,J[pe].height,oe,ie,J[pe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,re,J[pe].width,J[pe].height,0,oe,ie,J[pe].data);for(let at=0;at<ke.length;at++){let ri=ke[at].image[pe].image;Te?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at+1,0,0,ri.width,ri.height,oe,ie,ri.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at+1,re,ri.width,ri.height,0,oe,ie,ri.data)}}else{Te?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,oe,ie,J[pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,re,oe,ie,J[pe]);for(let at=0;at<ke.length;at++){let Ct=ke[at];Te?ne&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at+1,0,0,oe,ie,Ct.image[pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,at+1,re,oe,ie,Ct.image[pe])}}}P(v)&&v.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),se.__version=Q.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function De(A,v,V,te,Q,se){let ce=r.convert(V.format,V.colorSpace),$=r.convert(V.type),K=T(V.internalFormat,ce,$,V.normalized,V.colorSpace),ae=n.get(v),L=n.get(V);if(L.__renderTarget=v,!ae.__hasExternalTextures){let J=Math.max(1,v.width>>se),q=Math.max(1,v.height>>se);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,se,K,J,q,v.depth,0,ce,$,null):t.texImage2D(Q,se,K,J,q,0,ce,$,null)}t.bindFramebuffer(i.FRAMEBUFFER,A),de(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,Q,L.__webglTexture,0,rt(v)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,Q,L.__webglTexture,se),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ft(A,v,V){if(i.bindRenderbuffer(i.RENDERBUFFER,A),v.depthBuffer){let te=v.depthTexture,Q=te&&te.isDepthTexture?te.type:null,se=_(v.stencilBuffer,Q),ce=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;de(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt(v),se,v.width,v.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt(v),se,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,se,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ce,i.RENDERBUFFER,A)}else{let te=v.textures;for(let Q=0;Q<te.length;Q++){let se=te[Q],ce=r.convert(se.format,se.colorSpace),$=r.convert(se.type),K=T(se.internalFormat,ce,$,se.normalized,se.colorSpace);de(v)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,rt(v),K,v.width,v.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,rt(v),K,v.width,v.height):i.renderbufferStorage(i.RENDERBUFFER,K,v.width,v.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function He(A,v,V){let te=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,A),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let Q=n.get(v.depthTexture);Q.__renderTarget=v;let se=te?v.depthTexture.image[0]:v.depthTexture.image;(!Q.__webglTexture||se.width!==v.width||se.height!==v.height)&&(se.width=v.width,se.height=v.height,v.depthTexture.needsUpdate=!0),te?fe(v.depthTexture,0):ue(v.depthTexture,0);let ce=Q.__webglTexture,$=rt(v),K=te?i.TEXTURE_CUBE_MAP_POSITIVE_X+V:i.TEXTURE_2D,ae=v.depthTexture.format===ni?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(v.depthTexture.format===jn)de(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,K,ce,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,ae,K,ce,0);else if(v.depthTexture.format===ni)de(v)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ae,K,ce,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,ae,K,ce,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function st(A){let v=n.get(A),V=A.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==A.depthTexture){let te=A.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),te){let Q=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,te.removeEventListener("dispose",Q)};te.addEventListener("dispose",Q),v.__depthDisposeCallback=Q}v.__boundDepthTexture=te}if(A.depthTexture&&!v.__autoAllocateDepthBuffer)if(V)for(let te=0;te<6;te++)He(v.__webglFramebuffer[te],A,te);else A.texture.mipmaps.length>0?He(v.__webglFramebuffer[0],A,0):He(v.__webglFramebuffer,A,0);else if(V){v.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[te]),v.__webglDepthbuffer[te]===void 0)v.__webglDepthbuffer[te]=i.createRenderbuffer(),ft(v.__webglDepthbuffer[te],A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=v.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,se),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,se)}}else if(A.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=i.createRenderbuffer(),ft(v.__webglDepthbuffer,A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,se=v.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,se),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,se)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function qt(A,v,V){let te=n.get(A);v!==void 0&&De(te.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&st(A)}function Bt(A){let v=A.texture,V=n.get(A),te=n.get(v);A.addEventListener("dispose",N),w(A);let Q=A.textures,se=A.isWebGLCubeRenderTarget===!0,ce=Q.length>1;if(ce||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=v.version,a.memory.textures++),se){V.__webglFramebuffer=[];for(let $=0;$<6;$++)if(v.mipmaps.length>0){V.__webglFramebuffer[$]=[];for(let K=0;K<v.mipmaps.length;K++)V.__webglFramebuffer[$][K]=i.createFramebuffer()}else V.__webglFramebuffer[$]=i.createFramebuffer()}else{if(v.mipmaps.length>0){V.__webglFramebuffer=[];for(let $=0;$<v.mipmaps.length;$++)V.__webglFramebuffer[$]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(ce)for(let $=0,K=Q.length;$<K;$++){let ae=n.get(Q[$]);ae.__webglTexture===void 0&&(ae.__webglTexture=i.createTexture(),a.memory.textures++)}if(A.samples>0&&de(A)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let $=0;$<Q.length;$++){let K=Q[$];V.__webglColorRenderbuffer[$]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[$]);let ae=r.convert(K.format,K.colorSpace),L=r.convert(K.type),J=T(K.internalFormat,ae,L,K.normalized,K.colorSpace,A.isXRRenderTarget===!0),q=rt(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,q,J,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,V.__webglColorRenderbuffer[$])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),ft(V.__webglDepthRenderbuffer,A,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(se){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),je(i.TEXTURE_CUBE_MAP,v);for(let $=0;$<6;$++)if(v.mipmaps.length>0)for(let K=0;K<v.mipmaps.length;K++)De(V.__webglFramebuffer[$][K],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,K);else De(V.__webglFramebuffer[$],A,v,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);P(v)?b(i.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(ce){for(let $=0,K=Q.length;$<K;$++){let ae=Q[$],L=n.get(ae),J=i.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(J=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(J,L.__webglTexture),je(J,ae),De(V.__webglFramebuffer,A,ae,i.COLOR_ATTACHMENT0+$,J,0),P(ae)&&b(J)}t.unbindTexture()}else{let $=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&($=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture($,te.__webglTexture),je($,v),v.mipmaps.length>0)for(let K=0;K<v.mipmaps.length;K++)De(V.__webglFramebuffer[K],A,v,i.COLOR_ATTACHMENT0,$,K);else De(V.__webglFramebuffer,A,v,i.COLOR_ATTACHMENT0,$,0);P(v)?b($):v.mipmaps.length>0&&i.texParameteri($,i.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}A.depthBuffer&&st(A)}function U(A){let v=A.textures;for(let V=0,te=v.length;V<te;V++){let Q=v[V];if(P(Q)&&Q.mipmapsAutoUpdate===!0){let se=E(A),ce=n.get(Q).__webglTexture;t.bindTexture(se,ce),b(se),t.unbindTexture()}}}let Yt=[];function ot(A){if(A.samples>0){if(de(A)===!1){let v=A.textures,V=A.width,te=A.height,Q=i.COLOR_BUFFER_BIT,se=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ce=n.get(A),$=v.length>1;if($)for(let ae=0;ae<v.length;ae++)t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ce.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let ae=0;ae<v.length;ae++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),$){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ce.__webglColorRenderbuffer[ae]);let L=n.get(v[ae]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,L,0)}i.blitFramebuffer(0,0,V,te,0,0,V,te,Q,i.NEAREST),l===!0&&(Yt.length=0,Yt.push(i.COLOR_ATTACHMENT0+ae),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&Yt.push(se),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Yt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),$)for(let ae=0;ae<v.length;ae++){t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,ce.__webglColorRenderbuffer[ae]);let L=n.get(v[ae]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ce.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.TEXTURE_2D,L,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ce.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let v=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[v])}}}function rt(A){return Math.min(s.maxSamples,A.samples)}function de(A){let v=n.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Tt(A){let v=a.render.frame;h.get(A)!==v&&(h.set(A,v),A.update())}function Re(A,v){let V=A.colorSpace,te=A.format,Q=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||V!==or&&V!==ii&&(Ke.getTransfer(V)===tt?(te!==Cn||Q!==en)&&Pe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Le("WebGLTextures: Unsupported texture color space:",V)),v}function Fe(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=Ie,this.resetTextureUnits=Y,this.getTextureUnits=ee,this.setTextureUnits=xe,this.setTexture2D=ue,this.setTexture2DArray=ve,this.setTexture3D=we,this.setTextureCube=fe,this.rebindTextures=qt,this.setupRenderTarget=Bt,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=ot,this.setupDepthRenderbuffer=st,this.setupFrameBufferTexture=De,this.useMultisampledRTT=de,this.dispose=H}function I_(i,e){function t(n,s=ii){let r,a=Ke.getTransfer(s);if(n===en)return i.UNSIGNED_BYTE;if(n===oo)return i.UNSIGNED_SHORT_4_4_4_4;if(n===lo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ac)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===oc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===sc)return i.BYTE;if(n===rc)return i.SHORT;if(n===Us)return i.UNSIGNED_SHORT;if(n===ao)return i.INT;if(n===Tn)return i.UNSIGNED_INT;if(n===wn)return i.FLOAT;if(n===En)return i.HALF_FLOAT;if(n===lc)return i.ALPHA;if(n===cc)return i.RGB;if(n===Cn)return i.RGBA;if(n===jn)return i.DEPTH_COMPONENT;if(n===ni)return i.DEPTH_STENCIL;if(n===hc)return i.RED;if(n===co)return i.RED_INTEGER;if(n===Ti)return i.RG;if(n===ho)return i.RG_INTEGER;if(n===uo)return i.RGBA_INTEGER;if(n===Lr||n===Dr||n===Nr||n===Ur)if(a===tt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Lr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ur)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Lr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Dr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Nr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ur)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===fo||n===po||n===mo||n===go)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===fo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===po)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===mo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===go)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===_o||n===xo||n===vo||n===yo||n===So||n===Or||n===Mo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===_o||n===xo)return a===tt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===vo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===yo)return r.COMPRESSED_R11_EAC;if(n===So)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Or)return r.COMPRESSED_RG11_EAC;if(n===Mo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===bo||n===Ao||n===To||n===wo||n===Eo||n===Co||n===Ro||n===Po||n===Io||n===Lo||n===Do||n===No||n===Uo||n===Oo)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===bo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ao)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===To)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Eo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Co)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ro)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Po)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Io)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Lo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Do)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===No)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Uo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Oo)return a===tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Fo||n===Bo||n===zo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Fo)return a===tt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Bo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===zo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ko||n===Vo||n===Fr||n===Go)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===ko)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Vo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Go)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Wi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var L_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,D_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Nc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Sr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Un({vertexShader:L_,fragmentShader:D_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Dt(new yi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Uc=class extends Nn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,g=null,S=typeof XRWebGLBinding<"u",p=new Nc,m={},M=t.getContextAttributes(),P=null,b=null,E=[],T=[],_=new Ne,x=null,w=null,C=new Jt;C.viewport=new mt;let R=new Jt;R.viewport=new mt;let N=[C,R],z=new io,I=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ue=E[Z];return ue===void 0&&(ue=new Es,E[Z]=ue),ue.getTargetRaySpace()},this.getControllerGrip=function(Z){let ue=E[Z];return ue===void 0&&(ue=new Es,E[Z]=ue),ue.getGripSpace()},this.getHand=function(Z){let ue=E[Z];return ue===void 0&&(ue=new Es,E[Z]=ue),ue.getHandSpace()};function F(Z){let ue=T.indexOf(Z.inputSource);if(ue===-1)return;let ve=E[ue];ve!==void 0&&(ve.update(Z.inputSource,Z.frame,c||a),ve.dispatchEvent({type:Z.type,data:Z.inputSource}))}function O(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",O),s.removeEventListener("inputsourceschange",j);for(let Z=0;Z<E.length;Z++){let ue=T[Z];ue!==null&&(T[Z]=null,E[Z].disconnect(ue))}I=null,H=null,p.reset();for(let Z in m)delete m[Z];if(e.setRenderTarget(P),f=null,u=null,d=null,s=null,b=null,Ie.stop(),n.isPresenting=!1,e.setPixelRatio(x),e.setSize(_.width,_.height,!1),w!==null){let Z=w.camera;Z.fov=w.fov,Z.zoom=w.zoom,Z.updateProjectionMatrix(),w=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Pe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&Pe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&S&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(P=e.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",O),s.addEventListener("inputsourceschange",j),M.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(_),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let ve=null,we=null,fe=null;M.depth&&(fe=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ve=M.stencil?ni:jn,we=M.stencil?Wi:Tn);let Oe={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Oe),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),b=new ln(u.textureWidth,u.textureHeight,{format:Cn,type:en,depthTexture:new ei(u.textureWidth,u.textureHeight,we,void 0,void 0,void 0,void 0,void 0,void 0,ve),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let ve={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ve),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new ln(f.framebufferWidth,f.framebufferHeight,{format:Cn,type:en,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ie.setContext(s),Ie.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function j(Z){for(let ue=0;ue<Z.removed.length;ue++){let ve=Z.removed[ue],we=T.indexOf(ve);we>=0&&(T[we]=null,E[we].disconnect(ve))}for(let ue=0;ue<Z.added.length;ue++){let ve=Z.added[ue],we=T.indexOf(ve);if(we===-1){for(let Oe=0;Oe<E.length;Oe++)if(Oe>=T.length){T.push(ve),we=Oe;break}else if(T[Oe]===null){T[Oe]=ve,we=Oe;break}if(we===-1)break}let fe=E[we];fe&&fe.connect(ve)}}function W(Z,ue){ue===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ue.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let ue=Z.near,ve=Z.far;p.texture!==null&&(p.depthNear>0&&(ue=p.depthNear),p.depthFar>0&&(ve=p.depthFar)),z.near=R.near=C.near=ue,z.far=R.far=C.far=ve,(I!==z.near||H!==z.far)&&(s.updateRenderState({depthNear:z.near,depthFar:z.far}),I=z.near,H=z.far),z.layers.mask=Z.layers.mask|6,C.layers.mask=z.layers.mask&-5,R.layers.mask=z.layers.mask&-3;let we=Z.parent,fe=z.cameras;W(z,we);for(let Oe=0;Oe<fe.length;Oe++)W(fe[Oe],we);z.projectionMatrix.copy(C.projectionMatrix),z.projectionMatrixInverse.copy(C.projectionMatrixInverse),w===null&&Z.isPerspectiveCamera&&(w={camera:Z,fov:Z.fov,zoom:Z.zoom}),Y(Z,z,we)};function Y(Z,ue,ve){ve===null?Z.matrix.copy(ue.matrixWorld):(Z.matrix.copy(ve.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ue.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ue.projectionMatrix),Z.projectionMatrixInverse.copy(ue.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=As*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return z},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(Z){l=Z,u!==null&&(u.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(z)},this.getCameraTexture=function(Z){return m[Z]};let ee=null;function xe(Z,ue){if(h=ue.getViewerPose(c||a),g=ue,h!==null){let ve=h.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let we=!1;ve.length!==z.cameras.length&&(z.cameras.length=0,we=!0);for(let Ce=0;Ce<ve.length;Ce++){let je=ve[Ce],it=null;if(f!==null)it=f.getViewport(je);else{let ze=d.getViewSubImage(u,je);it=ze.viewport,Ce===0&&(e.setRenderTargetTextures(b,ze.colorTexture,ze.depthStencilTexture),e.setRenderTarget(b))}let _e=N[Ce];_e===void 0&&(_e=new Jt,_e.layers.enable(Ce),_e.viewport=new mt,N[Ce]=_e),_e.matrix.fromArray(je.transform.matrix),_e.matrix.decompose(_e.position,_e.quaternion,_e.scale),_e.projectionMatrix.fromArray(je.projectionMatrix),_e.projectionMatrixInverse.copy(_e.projectionMatrix).invert(),_e.viewport.set(it.x,it.y,it.width,it.height),Ce===0&&(z.matrix.copy(_e.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale)),we===!0&&z.cameras.push(_e)}let fe=s.enabledFeatures;if(fe&&fe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&S){d=n.getBinding();let Ce=d.getDepthInformation(ve[0]);Ce&&Ce.isValid&&Ce.texture&&p.init(Ce,s.renderState)}if(fe&&fe.includes("camera-access")&&S){e.state.unbindTexture(),d=n.getBinding();for(let Ce=0;Ce<ve.length;Ce++){let je=ve[Ce].camera;if(je){let it=m[je];it||(it=new Sr,m[je]=it);let _e=d.getCameraImage(je);it.sourceTexture=_e}}}}for(let ve=0;ve<E.length;ve++){let we=T[ve],fe=E[ve];we!==null&&fe!==void 0&&fe.update(we,ue,c||a)}ee&&ee(Z,ue),ue.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ue}),g=null}let Ie=new ld;Ie.setAnimationLoop(xe),this.setAnimationLoop=function(Z){ee=Z},this.dispose=function(){}}},N_=new ut,xd=new Ue;xd.set(-1,0,0,0,1,0,0,0,1);function U_(i,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,Mc(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,M,P,b){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(p,m):m.isMeshLambertMaterial?(r(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(p,m),d(p,m)):m.isMeshPhongMaterial?(r(p,m),h(p,m),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(p,m),u(p,m),m.isMeshPhysicalMaterial&&f(p,m,b)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),S(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(a(p,m),m.isLineDashedMaterial&&o(p,m)):m.isPointsMaterial?l(p,m,M,P):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===Qt&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===Qt&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);let M=e.get(m),P=M.envMap,b=M.envMapRotation;P&&(p.envMap.value=P,p.envMapRotation.value.setFromMatrix4(N_.makeRotationFromEuler(b)).transpose(),P.isCubeTexture&&P.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(xd),p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function a(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,M,P){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*M,p.scale.value=P*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function d(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function u(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,M){p.ior.value=m.ior,m.diffuseRoughness>0&&(p.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Qt&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.retroreflectivity>0&&(p.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=M.texture,p.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function S(p,m){let M=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(M.matrixWorld),p.nearDistance.value=M.shadow.camera.near,p.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function O_(i,e,t,n){let s={},r={};function a(M,P){let b=P.program;n.uniformBlockBinding(M,b,s[M.id])}function o(M,P){let b=s[M.id];b===void 0&&(g(M),b=l(M),s[M.id]=b,M.addEventListener("dispose",p));let E=P.program;n.updateUBOMapping(M,E);let T=e.render.frame;r[M.id]!==T&&(c(M),r[M.id]=T)}function l(M){let P=i.createBuffer(),b=M.__size,E=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,P),i.bufferData(i.UNIFORM_BUFFER,b,E),i.bindBuffer(i.UNIFORM_BUFFER,null),P}function c(M){let P=s[M.id],b=M.uniforms,E=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,P);for(let T=0,_=b.length;T<_;T++){let x=b[T];if(Array.isArray(x))for(let w=0,C=x.length;w<C;w++)h(x[w],T,w,E);else h(x,T,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(M,P,b,E){if(u(M,P,b,E)===!0){let T=M.__offset,_=M.value;if(Array.isArray(_)){let x=0;for(let w=0;w<_.length;w++){let C=_[w],R=S(C,!0);d(C,M.__data,x),x+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else d(_,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,T,M.__data)}}function d(M,P,b){typeof M=="number"||typeof M=="boolean"?P[b]=M:M.isMatrix3?(P[b]=M.elements[0],P[b+1]=M.elements[1],P[b+2]=M.elements[2],P[b+3]=0,P[b+4]=M.elements[3],P[b+5]=M.elements[4],P[b+6]=M.elements[5],P[b+7]=0,P[b+8]=M.elements[6],P[b+9]=M.elements[7],P[b+10]=M.elements[8],P[b+11]=0):ArrayBuffer.isView(M)?P.set(M.subarray(0,P.length-b),b):M.toArray(P,b)}function u(M,P,b,E){let T=M.value,_=P+"_"+b;if(Array.isArray(T)){E[_]===void 0&&(E[_]=[]);let x=E[_],w=!1;for(let C=0;C<T.length;C++)f(T[C],x,C)===!0&&(w=!0);return w}return f(T,E,_)}function f(M,P,b){if(P[b]===void 0)return typeof M=="number"||typeof M=="boolean"?P[b]=M:ArrayBuffer.isView(M)?P[b]=M.slice():P[b]=M.clone(),!0;{let E=P[b];if(typeof M=="number"||typeof M=="boolean"){if(E!==M)return P[b]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(E.equals(M)===!1)return E.copy(M),!0}}return!1}function g(M){let P=M.uniforms,b=0,E=16;for(let _=0,x=P.length;_<x;_++){let w=Array.isArray(P[_])?P[_]:[P[_]];for(let C=0,R=w.length;C<R;C++){let N=w[C],z=Array.isArray(N.value)?N.value:[N.value],I=Array.isArray(P[_])||Array.isArray(N.value),H=b;for(let O=0,j=z.length;O<j;O++){let W=z[O],Y=S(W,I),ee=b%E,xe=ee%Y.boundary,Ie=ee+xe;b+=xe,Ie!==0&&E-Ie<Y.storage&&(b+=E-Ie),O===0&&(H=b),b+=Y.storage}let F=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new F((b-H)/Float32Array.BYTES_PER_ELEMENT),N.__offset=H}}let T=b%E;return T>0&&(b+=E-T),M.__size=b,M.__cache={},this}function S(M,P){let b={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(b.boundary=4,b.storage=4):M.isVector2?(b.boundary=8,b.storage=8):M.isVector3||M.isColor?(b.boundary=16,b.storage=12):M.isVector4?(b.boundary=16,b.storage=16):M.isMatrix3?(b.boundary=16,b.storage=48):M.isMatrix4?(b.boundary=16,b.storage=64):M.isTexture?Pe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(b.boundary=16,b.storage=M.byteLength):Pe("WebGLRenderer: Unsupported uniform value type.",M),P===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function p(M){let P=M.target;P.removeEventListener("dispose",p),i.deleteBuffer(s[P.id]),delete s[P.id],delete r[P.id]}function m(){for(let M in s)i.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:m}}var F_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Bn=null;function B_(){return Bn===null&&(Bn=new ka(F_,16,16,Ti,En),Bn.name="DFG_LUT",Bn.minFilter=Ot,Bn.magFilter=Ot,Bn.wrapS=Ln,Bn.wrapT=Ln,Bn.generateMipmaps=!1,Bn.needsUpdate=!0),Bn}var $o=class{constructor(e={}){let{canvas:t=Lu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=en}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=a;let S=f,p=new Set([uo,ho,co]),m=new Set([en,Tn,Us,Wi,oo,lo]),M=new Uint32Array(4),P=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[]},E=null,T=null,_=[],x=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Fn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,R=!1,N=null,z=null,I=null,H=null;this._outputColorSpace=Kt;let F=0,O=0,j=null,W=-1,Y=null,ee=new mt,xe=new mt,Ie=null,Z=new Ve(0),ue=0,ve=t.width,we=t.height,fe=1,Oe=null,vt=null,Ce=new mt(0,0,ve,we),je=new mt(0,0,ve,we),it=!1,_e=new xi,ze=new Va,Ge=!1,Qe=!1,De=new ut,ft=new B,He=new mt,st={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},qt=!1;function Bt(){return j===null?fe:1}let U=n;function Yt(y,D){return t.getContext(y,D)}let ot,rt,de,Tt,Re,Fe,A,v,V,te,Q,se,ce,$,K,ae,L,J,q,oe,ie,re,Te;try{let y={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ee,!1),t.addEventListener("webglcontextrestored",ke,!1),t.addEventListener("webglcontextcreationerror",pe,!1),U===null){let D="webgl2";if(U=Yt(D,y),U===null)throw Yt(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}We()}catch(y){throw t.removeEventListener("webglcontextlost",Ee,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),Le("WebGLRenderer: "+y.message),y}function We(){ot=new Zg(U),ot.init(),ie=new I_(U,ot),rt=new Bg(U,ot,e,ie),de=new R_(U,ot),rt.reversedDepthBuffer&&u&&de.buffers.depth.setReversed(!0),z=U.createFramebuffer(),I=U.createFramebuffer(),H=U.createFramebuffer(),Tt=new jg(U),Re=new m_,Fe=new P_(U,ot,de,Re,rt,ie,Tt),A=new $g(C),v=new ep(U),re=new Og(U,v),V=new Kg(U,v,Tt,re),te=new e0(U,V,v,re,Tt),J=new Qg(U,rt,Fe),K=new zg(Re),Q=new p_(C,A,ot,rt,re,K),se=new U_(C,Re),ce=new __,$=new b_(ot),L=new Ug(C,A,de,te,g,l),ae=new C_(C,te,rt),Te=new O_(U,Tt,rt,de),q=new Fg(U,ot,Tt),oe=new Jg(U,ot,Tt),Tt.programs=Q.programs,C.capabilities=rt,C.extensions=ot,C.properties=Re,C.renderLists=ce,C.shadowMap=ae,C.state=de,C.info=Tt}S!==en&&(w=new n0(S,t.width,t.height,o,s,r));let ne=new Uc(C,U);this.xr=ne,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let y=ot.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=ot.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return fe},this.setPixelRatio=function(y){y!==void 0&&(fe=y,this.setSize(ve,we,!1))},this.getSize=function(y){return y.set(ve,we)},this.setSize=function(y,D,X=!0){if(ne.isPresenting){Pe("WebGLRenderer: Can't change size while VR device is presenting.");return}ve=y,we=D,t.width=Math.floor(y*fe),t.height=Math.floor(D*fe),X===!0&&(t.style.width=y+"px",t.style.height=D+"px"),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,y,D)},this.getDrawingBufferSize=function(y){return y.set(ve*fe,we*fe).floor()},this.setDrawingBufferSize=function(y,D,X){ve=y,we=D,fe=X,t.width=Math.floor(y*X),t.height=Math.floor(D*X),this.setViewport(0,0,y,D)},this.setEffects=function(y){if(S===en){Le("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let D=0;D<y.length;D++)if(y[D].isOutputPass===!0){Pe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(ee)},this.getViewport=function(y){return y.copy(Ce)},this.setViewport=function(y,D,X,k){y.isVector4?Ce.set(y.x,y.y,y.z,y.w):Ce.set(y,D,X,k),de.viewport(ee.copy(Ce).multiplyScalar(Bt()).round())},this.getScissor=function(y){return y.copy(je)},this.setScissor=function(y,D,X,k){y.isVector4?je.set(y.x,y.y,y.z,y.w):je.set(y,D,X,k),de.scissor(xe.copy(je).multiplyScalar(Bt()).round())},this.getScissorTest=function(){return it},this.setScissorTest=function(y){de.setScissorTest(it=y)},this.setOpaqueSort=function(y){Oe=y},this.setTransparentSort=function(y){vt=y},this.getClearColor=function(y){return y.copy(L.getClearColor())},this.setClearColor=function(){L.setClearColor(...arguments)},this.getClearAlpha=function(){return L.getClearAlpha()},this.setClearAlpha=function(){L.setClearAlpha(...arguments)},this.clear=function(y=!0,D=!0,X=!0){let k=0;if(y){let G=!1;if(j!==null){let he=j.texture.format;G=p.has(he)}if(G){let he=j.texture.type,ye=m.has(he),le=L.getClearColor(),ge=L.getClearAlpha(),be=le.r,Be=le.g,$e=le.b;ye?(M[0]=be,M[1]=Be,M[2]=$e,M[3]=ge,U.clearBufferuiv(U.COLOR,0,M)):(P[0]=be,P[1]=Be,P[2]=$e,P[3]=ge,U.clearBufferiv(U.COLOR,0,P))}else k|=U.COLOR_BUFFER_BIT}D&&(k|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(k|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&U.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),N=y},this.dispose=function(){t.removeEventListener("webglcontextlost",Ee,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),L.dispose(),ce.dispose(),$.dispose(),Fe.dispose(),Re.dispose(),A.dispose(),te.dispose(),V.dispose(),re.dispose(),Te.dispose(),Q.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",jc),ne.removeEventListener("sessionend",Qc),Ci.stop()};function Ee(y){y.preventDefault(),hr("WebGLRenderer: Context Lost."),R=!0}function ke(){hr("WebGLRenderer: Context Restored."),R=!1;let y=Tt.autoReset,D=ae.enabled,X=ae.autoUpdate,k=ae.needsUpdate,G=ae.type;We(),Tt.autoReset=y,ae.enabled=D,ae.autoUpdate=X,ae.needsUpdate=k,ae.type=G}function pe(y){Le("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function at(y){let D=y.target;D.removeEventListener("dispose",at),Ct(D)}function Ct(y){ri(y),Re.remove(y)}function ri(y){let D=Re.get(y).programs;D!==void 0&&(D.forEach(function(X){Q.releaseProgram(X)}),y.isShaderMaterial&&Q.releaseShaderCache(y))}this.renderBufferDirect=function(y,D,X,k,G,he){D===null&&(D=st);let ye=G.isMesh&&G.matrixWorld.determinantAffine()<0,le=$d(y,D,X,k,G);de.setMaterial(k,ye);let ge=X.index,be=1;if(k.wireframe===!0){if(ge=V.getWireframeAttribute(X),ge===void 0)return;be=2}let Be=X.drawRange,$e=X.attributes.position,Se=Be.start*be,Ze=(Be.start+Be.count)*be;he!==null&&(Se=Math.max(Se,he.start*be),Ze=Math.min(Ze,(he.start+he.count)*be)),ge!==null?(Se=Math.max(Se,0),Ze=Math.min(Ze,ge.count)):$e!=null&&(Se=Math.max(Se,0),Ze=Math.min(Ze,$e.count));let St=Ze-Se;if(St<0||St===1/0)return;re.setup(G,k,le,X,ge);let dt,ct=q;if(ge!==null&&(dt=v.get(ge),ct=oe,ct.setIndex(dt)),G.isMesh)k.wireframe===!0?(de.setLineWidth(k.wireframeLinewidth*Bt()),ct.setMode(U.LINES)):ct.setMode(U.TRIANGLES);else if(G.isLine){let zt=k.linewidth;zt===void 0&&(zt=1),de.setLineWidth(zt*Bt()),G.isLineSegments?ct.setMode(U.LINES):G.isLineLoop?ct.setMode(U.LINE_LOOP):ct.setMode(U.LINE_STRIP)}else G.isPoints?ct.setMode(U.POINTS):G.isSprite&&ct.setMode(U.TRIANGLES);if(G.isBatchedMesh)if(ot.get("WEBGL_multi_draw"))ct.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let zt=G._multiDrawStarts,Me=G._multiDrawCounts,$t=G._multiDrawCount,et=ge?v.get(ge).bytesPerElement:1,Ri=Re.get(k).currentProgram.getUniforms();for(let kt=0;kt<$t;kt++)Ri.setValue(U,"_gl_DrawID",kt),ct.render(zt[kt]/et,Me[kt])}else if(G.isInstancedMesh)ct.renderInstances(Se,St,G.count);else if(X.isInstancedBufferGeometry){let zt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Me=Math.min(X.instanceCount,zt);ct.renderInstances(Se,St,Me)}else ct.render(Se,St)};function Jc(y,D,X,k){N!==null&&y.isNodeMaterial&&N.setObject(k,y),Ge===!0&&K.setState(y,X,!1),y.transparent===!0&&y.side===On&&y.forceSinglePass===!1?(y.side=Qt,y.needsUpdate=!0,Vs(y,D,k),y.side=Ai,y.needsUpdate=!0,Vs(y,D,k),y.side=On):Vs(y,D,k)}this.compile=function(y,D,X=null){X===null&&(X=y),N!==null&&N.renderStart(y,D,X),T=$.get(X),T.init(D),x.push(T),X.traverseVisible(function(G){G.isLight&&G.layers.test(D.layers)&&(T.pushLight(G),G.castShadow&&T.pushShadow(G))}),y!==X&&y.traverseVisible(function(G){G.isLight&&G.layers.test(D.layers)&&(T.pushLight(G),G.castShadow&&T.pushShadow(G))}),T.setupLights(),N!==null&&N.updateLights(T.state.lightsArray),Qe=this.localClippingEnabled,Ge=K.init(this.clippingPlanes,Qe),Ge===!0&&K.setGlobalState(this.clippingPlanes,D),N!==null&&ae.render(T.state.shadowsArray,X,D);let k=new Set;return y.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let he=G.material;if(he)if(Array.isArray(he))for(let ye=0;ye<he.length;ye++){let le=he[ye];Jc(le,X,D,G),k.add(le)}else Jc(he,X,D,G),k.add(he)}),T=x.pop(),N!==null&&N.renderEnd(),k},this.compileAsync=function(y,D,X=null){let k=this.compile(y,D,X);return new Promise(G=>{function he(){if(k.forEach(function(ye){let ge=Re.get(ye).currentProgram;(ge===void 0||ge.isReady())&&k.delete(ye)}),k.size===0){G(y);return}setTimeout(he,10)}ot.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let il=null;function qd(y){il&&il(y)}function jc(){Ci.stop()}function Qc(){Ci.start()}let Ci=new ld;Ci.setAnimationLoop(qd),typeof self<"u"&&Ci.setContext(self),this.setAnimationLoop=function(y){il=y,ne.setAnimationLoop(y),y===null?Ci.stop():Ci.start()},ne.addEventListener("sessionstart",jc),ne.addEventListener("sessionend",Qc),this.render=function(y,D){if(D!==void 0&&D.isCamera!==!0){Le("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;N!==null&&N.renderStart(y,D);let X=ne.enabled===!0&&ne.isPresenting===!0,k=w!==null&&(j===null||X)&&w.begin(C,j);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(D),D=ne.getCamera()),y.isScene===!0&&y.onBeforeRender(C,y,D,j),T=$.get(y,x.length),T.init(D),T.state.textureUnits=Fe.getTextureUnits(),x.push(T),De.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?ze.setFromArrayCamera(D):_e.setFromProjectionMatrix(De,dn,D.reversedDepth),Qe=this.localClippingEnabled,Ge=K.init(this.clippingPlanes,Qe),E=ce.get(y,_.length),E.init(),_.push(E),this.info.render.frame++,ne.enabled===!0&&ne.isPresenting===!0){let ye=C.xr.getDepthSensingMesh();ye!==null&&sl(ye,D,-1/0,C.sortObjects)}sl(y,D,0,C.sortObjects),E.finish(),N!==null&&N.updateLights(T.state.lightsArray),C.sortObjects===!0&&E.sort(Oe,vt),qt=ne.enabled===!1||ne.isPresenting===!1||ne.hasDepthSensing()===!1,qt&&L.addToRenderList(E,y),this.info.autoReset===!0&&this.info.reset(),Ge===!0&&K.beginShadows();let G=T.state.shadowsArray;if(ae.render(G,y,D),Ge===!0&&K.endShadows(),(k&&w.hasRenderPass())===!1){let ye=E.opaque,le=E.transmissive;if(T.setupLights(),D.isArrayCamera){let ge=D.cameras;if(le.length>0)for(let be=0,Be=ge.length;be<Be;be++){let $e=ge[be];th(ye,le,y,$e)}qt&&L.render(y);for(let be=0,Be=ge.length;be<Be;be++){let $e=ge[be];eh(E,y,$e,$e.viewport)}}else le.length>0&&th(ye,le,y,D),qt&&L.render(y),eh(E,y,D)}j!==null&&O===0&&(Fe.updateMultisampleRenderTarget(j),Fe.updateRenderTargetMipmap(j)),k&&w.end(C),y.isScene===!0&&y.onAfterRender(C,y,D),re.resetDefaultState(),W=-1,Y=null,x.pop(),x.length>0?(T=x[x.length-1],Fe.setTextureUnits(T.state.textureUnits),Ge===!0&&K.setGlobalState(C.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,N!==null&&N.renderEnd()};function sl(y,D,X,k){if(y.visible===!1)return;if(y.layers.test(D.layers)){if(y.isGroup)X=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(D);else if(y.isLight)T.pushLight(y),y.castShadow&&T.pushShadow(y);else if(y.isSprite){let ye=D.isArrayCamera?ze:_e;if(!y.frustumCulled||y.intersectsFrustum(ye)){k&&He.setFromMatrixPosition(y.matrixWorld).applyMatrix4(De);let le=te.update(y),ge=y.material;ge.visible&&E.push(y,le,ge,X,He.z,null,D)}}else if(y.isMesh||y.isLine||y.isPoints){let ye=D.isArrayCamera?ze:_e;if(!y.frustumCulled||y.intersectsFrustum(ye)){let le=te.update(y),ge=y.material;if(k&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),He.copy(y.boundingSphere.center)):(le.boundingSphere===null&&le.computeBoundingSphere(),He.copy(le.boundingSphere.center)),He.applyMatrix4(y.matrixWorld).applyMatrix4(De)),Array.isArray(ge)){let be=le.groups;for(let Be=0,$e=be.length;Be<$e;Be++){let Se=be[Be],Ze=ge[Se.materialIndex];Ze&&Ze.visible&&E.push(y,le,Ze,X,He.z,Se,D)}}else ge.visible&&E.push(y,le,ge,X,He.z,null,D)}}}let he=y.children;for(let ye=0,le=he.length;ye<le;ye++)sl(he[ye],D,X,k)}function eh(y,D,X,k){let{opaque:G,transmissive:he,transparent:ye}=y;T.setupLightsView(X),Ge===!0&&K.setGlobalState(C.clippingPlanes,X),k&&de.viewport(ee.copy(k)),G.length>0&&Kr(G,D,X),he.length>0&&Kr(he,D,X),ye.length>0&&Kr(ye,D,X),de.buffers.depth.setTest(!0),de.buffers.depth.setMask(!0),de.buffers.color.setMask(!0),de.setPolygonOffset(!1)}function th(y,D,X,k){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[k.id]===void 0){let Se=ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[k.id]=new ln(1,1,{generateMipmaps:!0,type:Se?En:en,minFilter:ti,samples:Math.max(4,rt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ke.workingColorSpace})}let he=T.state.transmissionRenderTarget[k.id],ye=k.viewport||ee;he.setSize(ye.z*C.transmissionResolutionScale,ye.w*C.transmissionResolutionScale);let le=C.getRenderTarget(),ge=C.getActiveCubeFace(),be=C.getActiveMipmapLevel();C.setRenderTarget(he),C.getClearColor(Z),ue=C.getClearAlpha(),ue<1&&C.setClearColor(16777215,.5),C.clear(),qt&&L.render(X);let Be=C.toneMapping;C.toneMapping=Fn;let $e=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),T.setupLightsView(k),Ge===!0&&K.setGlobalState(C.clippingPlanes,k),Kr(y,X,k),Fe.updateMultisampleRenderTarget(he),Fe.updateRenderTargetMipmap(he),ot.has("WEBGL_multisampled_render_to_texture")===!1){let Se=!1;for(let Ze=0,St=D.length;Ze<St;Ze++){let dt=D[Ze],{object:ct,geometry:zt,material:Me,group:$t}=dt;if(Me.side===On&&ct.layers.test(k.layers)){let et=Me.side;Me.side=Qt,Me.needsUpdate=!0,nh(ct,X,k,zt,Me,$t),Me.side=et,Me.needsUpdate=!0,Se=!0}}Se===!0&&(Fe.updateMultisampleRenderTarget(he),Fe.updateRenderTargetMipmap(he))}C.setRenderTarget(le,ge,be),C.setClearColor(Z,ue),$e!==void 0&&(k.viewport=$e),C.toneMapping=Be}function Kr(y,D,X){let k=D.isScene===!0?D.overrideMaterial:null;for(let G=0,he=y.length;G<he;G++){let ye=y[G],{object:le,geometry:ge,group:be}=ye,Be=ye.material;Be.allowOverride===!0&&k!==null&&(Be=k),le.layers.test(X.layers)&&nh(le,D,X,ge,Be,be)}}function nh(y,D,X,k,G,he){N!==null&&G.isNodeMaterial&&N.setObject(y,G),y.onBeforeRender(C,D,X,k,G,he),y.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),G.onBeforeRender(C,D,X,k,y,he),G.transparent===!0&&G.side===On&&G.forceSinglePass===!1?(G.side=Qt,G.needsUpdate=!0,C.renderBufferDirect(X,D,k,G,y,he),G.side=Ai,G.needsUpdate=!0,C.renderBufferDirect(X,D,k,G,y,he),G.side=On):C.renderBufferDirect(X,D,k,G,y,he),y.onAfterRender(C,D,X,k,G,he)}function ih(y){let D=0;for(let X of y)X.texture!==null&&D++;return D}function Vs(y,D,X){D.isScene!==!0&&(D=st);let k=Re.get(y),G=T.state.lights,he=T.state.shadowsArray,ye=G.state.version,le=Q.getParameters(y,G.state,he,D,X,T.state.lightProbeGridArray),ge=Q.getProgramCacheKey(le),be=k.programs;k.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?D.environment:null,k.fog=D.fog;let Be=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;k.envMap=A.get(y.envMap||k.environment,Be),k.envMapRotation=k.environment!==null&&y.envMap===null?D.environmentRotation:y.envMapRotation,be===void 0&&(y.addEventListener("dispose",at),be=new Map,k.programs=be,k.programVariants=new Map);let $e=be.get(ge);if($e!==void 0){if(k.currentProgram===$e&&k.lightsStateVersion===ye)return rh(y,le),$e}else le.uniforms=Q.getUniforms(y),N!==null&&y.isNodeMaterial&&N.build(y,X,le),y.onBeforeCompile(le,C),$e=Q.acquireProgram(le,ge),be.set(ge,$e),k.uniforms=le.uniforms;let Se=k.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Se.clippingPlanes=K.uniform),rh(y,le),k.needsLights=Kd(y),k.lightsStateVersion=ye,k.needsLights&&(Se.ambientLightColor.value=G.state.ambient,Se.lightProbe.value=G.state.probe,Se.sunLights.value=G.state.sun,Se.sunLightShadows.value=G.state.sunShadow,Se.directionalLights.value=G.state.directional,Se.directionalLightShadows.value=G.state.directionalShadow,Se.spotLights.value=G.state.spot,Se.spotLightShadows.value=G.state.spotShadow,Se.rectAreaLights.value=G.state.rectArea,Se.ltc_1.value=G.state.rectAreaLTC1,Se.ltc_2.value=G.state.rectAreaLTC2,Se.pointLights.value=G.state.point,Se.pointLightShadows.value=G.state.pointShadow,Se.hemisphereLights.value=G.state.hemi,Se.sunShadowMatrix.value=G.state.sunShadowMatrix,Se.sunShadowCascade.value=G.state.sunShadowCascade,Se.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Se.spotLightMatrix.value=G.state.spotLightMatrix,Se.spotLightMap.value=G.state.spotLightMap,Se.pointShadowMatrix.value=G.state.pointShadowMatrix),k.numLightProbeGrids=ih(T.state.lightProbeGridArray),k.currentProgram=$e,k.uniformsList=null,$e}function Yd(y,D,X,k,G){let he=Re.get(y),ye=he.currentProgram.id+","+k+","+G,le=he.programVariants.get(ye);return le===void 0?(le=Vs(y,D,X),he.programVariants.set(ye,le)):(he.currentProgram=le,he.uniformsList=null,he.outputColorSpace=k,he.toneMapping=G),le}function sh(y){if(y.uniformsList===null){let D=y.currentProgram.getUniforms();y.uniformsList=Os.seqWithValue(D.seq,y.uniforms)}return y.uniformsList}function rh(y,D){let X=Re.get(y);X.outputColorSpace=D.outputColorSpace,X.batching=D.batching,X.batchingColor=D.batchingColor,X.instancing=D.instancing,X.instancingColor=D.instancingColor,X.instancingMorph=D.instancingMorph,X.skinning=D.skinning,X.morphTargets=D.morphTargets,X.morphNormals=D.morphNormals,X.morphColors=D.morphColors,X.morphTargetsCount=D.morphTargetsCount,X.numClippingPlanes=D.numClippingPlanes,X.numIntersection=D.numClipIntersection,X.vertexAlphas=D.vertexAlphas,X.vertexTangents=D.vertexTangents,X.toneMapping=D.toneMapping}function $d(y,D,X,k,G){D.isScene!==!0&&(D=st),Fe.resetTextureUnits();let he=D.fog,ye=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?D.environment:null,le=j===null?C.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Ke.workingColorSpace,ge=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,be=A.get(k.envMap||ye,ge),Be=k.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,$e=!!X.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Se=!!X.morphAttributes.position,Ze=!!X.morphAttributes.normal,St=!!X.morphAttributes.color,dt=Fn;k.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(dt=C.toneMapping);let ct=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,zt=ct!==void 0?ct.length:0,Me=Re.get(k),$t=T.state.lights;if(Ge===!0&&(Qe===!0||y!==Y)){let _t=y===Y&&k.id===W;K.setState(k,y,_t)}let et=!1,Ri=!1;k.version===Me.__version?Me.needsLights&&Me.lightsStateVersion!==$t.state.version||G.isBatchedMesh&&Me.batching===!1||!G.isBatchedMesh&&Me.batching===!0||G.isBatchedMesh&&Me.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&Me.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&Me.instancing===!1||!G.isInstancedMesh&&Me.instancing===!0||G.isSkinnedMesh&&Me.skinning===!1||!G.isSkinnedMesh&&Me.skinning===!0||G.isInstancedMesh&&Me.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Me.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Me.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Me.instancingMorph===!1&&G.morphTexture!==null||Me.envMap!==be||k.fog===!0&&Me.fog!==he||Me.numClippingPlanes!==void 0&&(Me.numClippingPlanes!==K.numPlanes||Me.numIntersection!==K.numIntersection)||Me.vertexAlphas!==Be||Me.vertexTangents!==$e||Me.morphTargets!==Se||Me.morphNormals!==Ze||Me.morphColors!==St||Me.morphTargetsCount!==zt||Me.numLightProbeGrids!==ih(T.state.lightProbeGridArray)?et=!0:(Me.outputColorSpace!==le||Me.toneMapping!==dt)&&(Ri=!0):(et=!0,Me.__version=k.version);let kt=Me.currentProgram;(et===!0||Ri===!0)&&(kt=Ri===!0?Yd(k,D,G,le,dt):Vs(k,D,G),N&&k.isNodeMaterial&&N.onUpdateProgram(k,kt,Me));let Jr=!1,ai=!1,Pi=!1,Je=kt.getUniforms(),Nt=Me.uniforms;if(de.useProgram(kt.program)&&(Jr=!0,ai=!0,Pi=!0),k.id!==W&&(W=k.id,ai=!0),Jr||Y!==y){de.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),Je.setValue(U,"projectionMatrix",y.projectionMatrix),Je.setValue(U,"viewMatrix",y.matrixWorldInverse);let Rt=Je.map.cameraPosition;Rt!==void 0&&Rt.setValue(U,ft.setFromMatrixPosition(y.matrixWorld)),rt.logarithmicDepthBuffer&&Je.setValue(U,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Je.setValue(U,"isOrthographic",y.isOrthographicCamera===!0),Y!==y&&(Y=y,ai=!0,Pi=!0)}if(Me.needsLights&&($t.state.sunShadowMap.length>0&&Je.setValue(U,"sunShadowMap",$t.state.sunShadowMap,Fe),$t.state.directionalShadowMap.length>0&&Je.setValue(U,"directionalShadowMap",$t.state.directionalShadowMap,Fe),$t.state.spotShadowMap.length>0&&Je.setValue(U,"spotShadowMap",$t.state.spotShadowMap,Fe),$t.state.pointShadowMap.length>0&&Je.setValue(U,"pointShadowMap",$t.state.pointShadowMap,Fe)),G.isSkinnedMesh){Je.setOptional(U,G,"bindMatrix"),Je.setOptional(U,G,"bindMatrixInverse");let _t=G.skeleton;_t&&(_t.boneTexture===null&&_t.computeBoneTexture(),Je.setValue(U,"boneTexture",_t.boneTexture,Fe))}G.isBatchedMesh&&(Je.setOptional(U,G,"batchingTexture"),Je.setValue(U,"batchingTexture",G._matricesTexture,Fe),Je.setOptional(U,G,"batchingIdTexture"),Je.setValue(U,"batchingIdTexture",G._indirectTexture,Fe),Je.setOptional(U,G,"batchingColorTexture"),G._colorsTexture!==null&&Je.setValue(U,"batchingColorTexture",G._colorsTexture,Fe));let _n=X.morphAttributes;if((_n.position!==void 0||_n.normal!==void 0||_n.color!==void 0)&&J.update(G,X,kt),(ai||Me.receiveShadow!==G.receiveShadow)&&(Me.receiveShadow=G.receiveShadow,Je.setValue(U,"receiveShadow",G.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&D.environment!==null&&(Nt.envMapIntensity.value=D.environmentIntensity),Nt.dfgLUT!==void 0&&(Nt.dfgLUT.value=B_()),ai){if(Je.setValue(U,"toneMappingExposure",C.toneMappingExposure),Me.needsLights&&Zd(Nt,Pi),he&&k.fog===!0&&se.refreshFogUniforms(Nt,he),se.refreshMaterialUniforms(Nt,k,fe,we,T.state.transmissionRenderTarget[y.id]),Me.needsLights&&Me.numLightProbeGrids>0){let _t=b,Rt=0;for(let Gn of T.state.lightProbeGridArray)Gn.texture!==null&&(_t.textures[Rt]=Gn.texture,_t.min[Rt]=Gn.boundingBox.min,_t.max[Rt]=Gn.boundingBox.max,_t.resolution[Rt]=Gn.resolution,Rt++);for(let Gn in _t)_t[Gn].length=Rt;Nt.probesSH.value=_t.textures,Nt.probesMin.value=_t.min,Nt.probesMax.value=_t.max,Nt.probesResolution.value=_t.resolution}Os.upload(U,sh(Me),Nt,Fe)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Os.upload(U,sh(Me),Nt,Fe),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Je.setValue(U,"center",G.center),Je.setValue(U,"modelViewMatrix",G.modelViewMatrix),Je.setValue(U,"normalMatrix",G.normalMatrix),Je.setValue(U,"modelMatrix",G.matrixWorld),k.uniformsGroups!==void 0){let _t=k.uniformsGroups;for(let Rt=0,Gn=_t.length;Rt<Gn;Rt++){let oh=_t[Rt];Te.update(oh,kt),Te.bind(oh,kt)}}return kt}function Zd(y,D){y.ambientLightColor.needsUpdate=D,y.lightProbe.needsUpdate=D,y.sunLights.needsUpdate=D,y.sunLightShadows.needsUpdate=D,y.directionalLights.needsUpdate=D,y.directionalLightShadows.needsUpdate=D,y.pointLights.needsUpdate=D,y.pointLightShadows.needsUpdate=D,y.spotLights.needsUpdate=D,y.spotLightShadows.needsUpdate=D,y.rectAreaLights.needsUpdate=D,y.hemisphereLights.needsUpdate=D}function Kd(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return F},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(y,D,X){let k=Re.get(y);k.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Re.get(y.texture).__webglTexture=D,Re.get(y.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:X,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,D){let X=Re.get(y);X.__webglFramebuffer=D,X.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(y,D=0,X=0){j=y,F=D,O=X;let k=null,G=!1,he=!1;if(y){let le=Re.get(y);if(le.__useDefaultFramebuffer!==void 0){de.bindFramebuffer(U.FRAMEBUFFER,le.__webglFramebuffer),ee.copy(y.viewport),xe.copy(y.scissor),Ie=y.scissorTest,de.viewport(ee),de.scissor(xe),de.setScissorTest(Ie),W=-1;return}else if(le.__webglFramebuffer===void 0)Fe.setupRenderTarget(y);else if(le.__hasExternalTextures)Fe.rebindTextures(y,Re.get(y.texture).__webglTexture,Re.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let Be=y.depthTexture;if(le.__boundDepthTexture!==Be){if(Be!==null&&Re.has(Be)&&(y.width!==Be.image.width||y.height!==Be.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Fe.setupDepthRenderbuffer(y)}}let ge=y.texture;(ge.isData3DTexture||ge.isDataArrayTexture||ge.isCompressedArrayTexture)&&(he=!0);let be=Re.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(be[D])?k=be[D][X]:k=be[D],G=!0):y.samples>0&&Fe.useMultisampledRTT(y)===!1?k=Re.get(y).__webglMultisampledFramebuffer:Array.isArray(be)?k=be[X]:k=be,ee.copy(y.viewport),xe.copy(y.scissor),Ie=y.scissorTest}else ee.copy(Ce).multiplyScalar(fe).floor(),xe.copy(je).multiplyScalar(fe).floor(),Ie=it;if(X!==0&&(k=z),de.bindFramebuffer(U.FRAMEBUFFER,k)&&de.drawBuffers(y,k),de.viewport(ee),de.scissor(xe),de.setScissorTest(Ie),G){let le=Re.get(y.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+D,le.__webglTexture,X)}else if(he){let le=D;for(let ge=0;ge<y.textures.length;ge++){let be=Re.get(y.textures[ge]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+ge,be.__webglTexture,X,le)}}else if(y!==null&&X!==0){let le=Re.get(y.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,le.__webglTexture,X)}W=-1};function ah(y){let D=Re.get(y);return(D.__readFormat!==y.format||D.__readType!==y.type)&&(D.__readFormat=y.format,D.__readType=y.type,D.__formatReadable=rt.textureFormatReadable(y.format),D.__typeReadable=rt.textureTypeReadable(y.type)),D}this.readRenderTargetPixels=function(y,D,X,k,G,he,ye,le=0){if(!(y&&y.isWebGLRenderTarget)){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=Re.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&ye!==void 0&&(ge=ge[ye],Array.isArray(ge)&&(ge=ge[0])),ge){de.bindFramebuffer(U.FRAMEBUFFER,ge);try{let be=y.textures[le],Be=be.format,$e=be.type;y.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+le);let Se=ah(be);if(Se.__formatReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Se.__typeReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=y.width-k&&X>=0&&X<=y.height-G&&U.readPixels(D,X,k,G,ie.convert(Be),ie.convert($e),he)}finally{let be=j!==null?Re.get(j).__webglFramebuffer:null;de.bindFramebuffer(U.FRAMEBUFFER,be)}}},this.readRenderTargetPixelsAsync=async function(y,D,X,k,G,he,ye,le=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ge=Re.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&ye!==void 0&&(ge=ge[ye],Array.isArray(ge)&&(ge=ge[0])),ge)if(D>=0&&D<=y.width-k&&X>=0&&X<=y.height-G){de.bindFramebuffer(U.FRAMEBUFFER,ge);let be=y.textures[le],Be=be.format,$e=be.type;y.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+le);let Se=ah(be);if(Se.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Se.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ze=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Ze),U.bufferData(U.PIXEL_PACK_BUFFER,he.byteLength,U.STREAM_READ),U.readPixels(D,X,k,G,ie.convert(Be),ie.convert($e),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);let St=j!==null?Re.get(j).__webglFramebuffer:null;de.bindFramebuffer(U.FRAMEBUFFER,St);let dt=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Nu(U,dt,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Ze),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,he),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(Ze),U.deleteSync(dt),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,D=null,X=0){let k=Math.pow(2,-X),G=Math.floor(y.image.width*k),he=Math.floor(y.image.height*k),ye=D!==null?D.x:0,le=D!==null?D.y:0;Fe.setTexture2D(y,0),U.copyTexSubImage2D(U.TEXTURE_2D,X,0,0,ye,le,G,he),de.unbindTexture()},this.copyTextureToTexture=function(y,D,X=null,k=null,G=0,he=0){let ye,le,ge,be,Be,$e,Se,Ze,St,dt=y.isCompressedTexture?y.mipmaps[he]:y.image;if(X!==null)ye=X.max.x-X.min.x,le=X.max.y-X.min.y,ge=X.isBox3?X.max.z-X.min.z:1,be=X.min.x,Be=X.min.y,$e=X.isBox3?X.min.z:0;else{let Je=Math.pow(2,-G);ye=Math.floor(dt.width*Je),le=Math.floor(dt.height*Je),y.isDataArrayTexture?ge=dt.depth:y.isData3DTexture?ge=Math.floor(dt.depth*Je):ge=1,be=0,Be=0,$e=0}k!==null?(Se=k.x,Ze=k.y,St=k.z):(Se=0,Ze=0,St=0);let ct=ie.convert(D.format),zt=ie.convert(D.type),Me;D.isData3DTexture?(Fe.setTexture3D(D,0),Me=U.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Fe.setTexture2DArray(D,0),Me=U.TEXTURE_2D_ARRAY):(Fe.setTexture2D(D,0),Me=U.TEXTURE_2D),de.activeTexture(U.TEXTURE0),de.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,D.flipY),de.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),de.pixelStorei(U.UNPACK_ALIGNMENT,D.unpackAlignment);let $t=de.getParameter(U.UNPACK_ROW_LENGTH),et=de.getParameter(U.UNPACK_IMAGE_HEIGHT),Ri=de.getParameter(U.UNPACK_SKIP_PIXELS),kt=de.getParameter(U.UNPACK_SKIP_ROWS),Jr=de.getParameter(U.UNPACK_SKIP_IMAGES);de.pixelStorei(U.UNPACK_ROW_LENGTH,dt.width),de.pixelStorei(U.UNPACK_IMAGE_HEIGHT,dt.height),de.pixelStorei(U.UNPACK_SKIP_PIXELS,be),de.pixelStorei(U.UNPACK_SKIP_ROWS,Be),de.pixelStorei(U.UNPACK_SKIP_IMAGES,$e);let ai=y.isDataArrayTexture||y.isData3DTexture,Pi=D.isDataArrayTexture||D.isData3DTexture;if(y.isDepthTexture){let Je=Re.get(y),Nt=Re.get(D),_n=Re.get(Je.__renderTarget),_t=Re.get(Nt.__renderTarget);de.bindFramebuffer(U.READ_FRAMEBUFFER,_n.__webglFramebuffer),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let Rt=0;Rt<ge;Rt++)ai&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Re.get(y).__webglTexture,G,$e+Rt),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Re.get(D).__webglTexture,he,St+Rt)),U.blitFramebuffer(be,Be,be+ye,Be+le,Se,Ze,Se+ye,Ze+le,U.DEPTH_BUFFER_BIT,U.NEAREST);de.bindFramebuffer(U.READ_FRAMEBUFFER,null),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(G!==0||y.isRenderTargetTexture||Re.has(y)){let Je=Re.get(y),Nt=Re.get(D);de.bindFramebuffer(U.READ_FRAMEBUFFER,I),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,H);for(let _n=0;_n<ge;_n++)ai?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Je.__webglTexture,G,$e+_n):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Je.__webglTexture,G),Pi?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Nt.__webglTexture,he,St+_n):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Nt.__webglTexture,he),G!==0?U.blitFramebuffer(be,Be,be+ye,Be+le,Se,Ze,Se+ye,Ze+le,U.COLOR_BUFFER_BIT,U.NEAREST):Pi?U.copyTexSubImage3D(Me,he,Se,Ze,St+_n,be,Be,ye,le):U.copyTexSubImage2D(Me,he,Se,Ze,be,Be,ye,le);de.bindFramebuffer(U.READ_FRAMEBUFFER,null),de.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Pi?y.isDataTexture||y.isData3DTexture?U.texSubImage3D(Me,he,Se,Ze,St,ye,le,ge,ct,zt,dt.data):D.isCompressedArrayTexture?U.compressedTexSubImage3D(Me,he,Se,Ze,St,ye,le,ge,ct,dt.data):U.texSubImage3D(Me,he,Se,Ze,St,ye,le,ge,ct,zt,dt):y.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,he,Se,Ze,ye,le,ct,zt,dt.data):y.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,he,Se,Ze,dt.width,dt.height,ct,dt.data):U.texSubImage2D(U.TEXTURE_2D,he,Se,Ze,ye,le,ct,zt,dt);de.pixelStorei(U.UNPACK_ROW_LENGTH,$t),de.pixelStorei(U.UNPACK_IMAGE_HEIGHT,et),de.pixelStorei(U.UNPACK_SKIP_PIXELS,Ri),de.pixelStorei(U.UNPACK_SKIP_ROWS,kt),de.pixelStorei(U.UNPACK_SKIP_IMAGES,Jr),he===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&U.generateMipmap(Me),de.unbindTexture()},this.initRenderTarget=function(y){Re.get(y).__webglFramebuffer===void 0&&Fe.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?Fe.setTextureCube(y,0):y.isData3DTexture?Fe.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?Fe.setTexture2DArray(y,0):Fe.setTexture2D(y,0),de.unbindTexture()},this.resetState=function(){F=0,O=0,j=null,de.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return dn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ke._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ke._getUnpackColorSpace()}};var yd=lh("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");var Oc=Math.PI/180;function bd(i,e,t,n,s){let r=new pn;for(let[a,o,l]of[["position",i,3],["normal",e,3],["color",t,3],["finish",n,2]])r.setAttribute(a,new Ut(o,l));return r.setIndex(s),r.computeBoundingSphere(),r}function Ad(){let i=new An({vertexColors:!0,metalness:1,roughness:1});return i.onBeforeCompile=e=>{let t=`varying vec2 vFinish;
`;e.vertexShader=t+`attribute vec2 finish;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vFinish=finish;`),e.fragmentShader=t+e.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor*=vFinish.x;`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor*=vFinish.y;`)},i.customProgramCacheKey=()=>"service-alloy-07",i}var k_;async function V_(){let i=new Blob([yd]).stream().pipeThrough(new DecompressionStream("gzip")),e=await new Response(i).json();if(e.version!==1)throw Error("Incorrect part library");return e}async function Td(i,e){let t=await(k_??=V_()),n=Object.fromEntries(Object.entries(t.palette).map(([c,[h,d,u]])=>[c,[new Ve("#"+h),d,u]])),s={},r=new B,a=new B,o=new fn,l=new bn;for(let[c,[h,d]]of Object.entries(t.assemblies)){let u=[],f=[],g=[],S=[],p=[];for(let[M,P,b,E,T,_=0,x=0,w=0]of d){let[C,R,N]=n[P],[z,I]=t.geometry[M];o.setFromEuler(l.set(_*Oc,x*Oc,w*Oc,"ZYX"));let H=u.length/3;for(let F=0;F<z.length;F+=6){r.fromArray(z,F).multiplyScalar(.001).applyQuaternion(o),a.fromArray(z,F+3).normalize().applyQuaternion(o),u.push(b+r.x-h[0],E+r.y-h[1],T+r.z-h[2]),f.push(a.x,a.y,a.z);let O=(c==="board"&&T<6?.88:1)*(a.z<-.4?.68:1);g.push(C.r*O,C.g*O,C.b*O),S.push(R,N)}for(let F of I)p.push(H+F)}let m=new Dt(bd(u,f,g,S,p),e);m.name=c,m.position.fromArray(h),m.userData.base=m.position.clone(),m.castShadow=m.receiveShadow=!0,i.add(m),s[c]=m}return s}var G_={ink:1514268,graphite:3422781,apricot:15634230,yellow:14263362,red:14498857,alabaster:14802120,sea:2721922,ivory:12502457},Fc=["ink","graphite","yellow","apricot","ink","alabaster","ink","graphite"],Gr=new B,Hr=new B,Sd=new B,Ei=new B,Md=new B(0,0,1),H_=new B(1,0,0),Wr=23,si=7,Jo=class{constructor(e,t){this.scene=e,this.finish=t,this.routes=[]}strand(e,t,n,s,r=!1){let o=new br(t.map(h=>new B(...h))).getPoints(Wr),l=new Ve(G_[s]),c=this.pos.length/3;this.routes.push(e);for(let h=0;h<=Wr;h++){Gr.subVectors(o[Math.min(h+1,Wr)],o[Math.max(0,h-1)]).normalize(),h||Hr.copy(Math.abs(Gr.dot(Md))>.9?H_:Md),Hr.addScaledVector(Gr,-Gr.dot(Hr)).normalize(),Sd.crossVectors(Gr,Hr);for(let d=0;d<si;d++){let u=2*Math.PI*d/si;Ei.copy(Hr).multiplyScalar(Math.cos(u)).addScaledVector(Sd,Math.sin(u)),this.norm.push(Ei.x,Ei.y,Ei.z),Ei.multiplyScalar(.5*n).add(o[h]),this.pos.push(Ei.x,Ei.y,Ei.z);let f=r&&h%2?.8:1;if(this.color.push(l.r*f,l.g*f,l.b*f),this.finishData.push(.53,.07),h!==Wr){let g=c+h*si+d,S=c+h*si+(d+1)%si;this.index.push(g,S,g+si,S,S+si,g+si)}}}}port(e){return this.routes[Math.floor(e/(si*Wr*2))]}update(e){this.pos=[],this.norm=[],this.color=[],this.finishData=[],this.index=[],this.routes=[];let t={};for(let o in e)t[o]=e[o].position;for(let o=0;o<24;o++){let l=o%12,c=o<12?-1:1,h=l-5.5;this.strand(null,[[106+c*2.08,69+h*4.2,18.9],[106+c*2.24,69+h*4.2,36],[112+c*2,94+h*3.21,52+h*.3],[130+c*1.65,137+h*2.4,29+h],[167+c*1.55,171+h*2.6,6+h],[224+c*1.7,210+h*2.6,6+h],[520+c*1.7,399+h*2.6,8+h]],2.85,Fc[(l+2)%8],!0)}for(let o=0;o<8;o++){let l=o%4-1.5,c=o<4?-1:1,{x:h,y:d,z:u}=t.eps;this.strand("eps",[[h+l*4.2,d+c*2,u+5],[h+l*3.32,d+c*2.1,u+21],[-84+l*3,146+c*2.5,35+l*1.25],[-130+l*3,165+c*1.7,8+l*1.5],[-201+l*3,200+c*2,7],[-470+l*3,381+c*2,5]],2.54,Fc[o],!0),{x:h,y:d,z:u}=t.gpuPlug,this.strand("gpu",[[h+l*4.2,d+c*2,u+5.1],[h+l*4,d+c*2,u+19],[108+l*3.4,d-15+c*2.1,u+31+l*1.81],[132+l*2.85,d-58+c*2.15,59],[142+l*2.77,d-100+c*1.77,9],[183+l*3,d-161+c*1.8,5],[336+l*3,d-478+c*2,5]],2.64,Fc[o],!0)}for(let o=0;o<4;o++){let{x:l,y:c,z:h}=t.fanPlug;this.strand("cooler",[[l+o*2.54-3.8,c,h+4],[l+o*2-3,103,h+17],[29+o*1.23,91,36],[23+o*.9,71,t.cooler.z+11],[19,70,t.cooler.z+3]],1.16,["ink","sea","ivory","ink"][o]),this.strand("air",[[86+o*2.5,110,7],[86+o*2,117,18],[118+o,124,13+o*1.7],[146+o*1.2,119,5],[151+o*1.2,102,2]],1.25,["ink","graphite","sea","ink"][o])}let n=t.sataPower,s=t.sataData,r=t.sataPort;for(let o=0;o<5;o++)this.strand("sata",[[n.x+4*(o-2),n.y+5,n.z],[207+3*o,16,5+o*1.5],[228,19+o*2.8,6+o*1.4],[255,10+o*2.6,5],[309,-3+o*2,2],[670,8+o*2,3]],2.22,["apricot","ink","red","ink","yellow"][o]);for(let o=-4;o<=4;o++)this.strand("sata",[[r.x+5,r.y+o*1.2,r.z],[151,r.y+o*1.2,r.z+14],[145+o*.75,r.y+20,r.z+24],[138+o*1.14,-9,16],[149+o,14,9],[s.x+o*1.3,s.y+5,s.z]],1.9,o===-4?"ink":"red");let a=bd(this.pos,this.norm,this.color,this.finishData,this.index);this.mesh?(this.mesh.geometry.dispose(),this.mesh.geometry=a):(this.mesh=new Dt(a,this.finish),this.mesh.name="harness",this.mesh.castShadow=this.mesh.receiveShadow=!0,this.scene.add(this.mesh))}};function Rn(i,e,t,n){let s=document.createElement("canvas");s.width=Math.round(i*t),s.height=Math.round(e*t);let r=s.getContext("2d");r.scale(s.width/i,s.height/e),n(r);let a=new vr(s);return a.colorSpace=Kt,a.anisotropy=4,a.magFilter=Ot,a}function Qo(i){let e=i;return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}function wd(i,e,t,n,s,r=.19){let a=Qo(e);i.save(),i.globalAlpha=r;for(let o=0;o<t;o++)i.fillStyle=a()<.48?"#060f12":"#fff3d4",i.fillRect(a()*n,a()*s,.14+a()*.28,.14+a()*.28);i.restore()}function gt(i,e,t,n,s,r){i.fillStyle=e,i.fillRect(t,n,s,r)}function lt(i,e,t,n,s,r="#e7e5d4",a="600",o="Consolas,monospace"){i.font=`${a} ${t}px ${o}`,i.fillStyle=r,i.fillText(e,n,s)}function jo(i,e,t,n,s,r,a="#181f21"){let o=Qo(e);for(let l=0;l<s-.5;){let c=o()>.42?.31:.63;gt(i,a,t+l,n,c,r),l+=c+(o()>.52?.23:.53)}}function zc(i,e,t,n){i.beginPath(),n.forEach(([s,r],a)=>a===0?i.moveTo(s,r):i.lineTo(s,r)),i.lineWidth=t,i.strokeStyle=e,i.stroke()}function Bc(i,e,t,n){i.beginPath(),i.arc(e,t,n,0,Math.PI*2),i.fillStyle="#748960",i.fill(),i.beginPath(),i.arc(e,t,n*.58,0,Math.PI*2),i.fillStyle="#0a1f22",i.fill()}function Ed(){return Rn(244,244,6,i=>{let e=Qo(7),t=i.createLinearGradient(0,0,210,244);t.addColorStop(0,"#1f4742"),t.addColorStop(.49,"#133b38"),t.addColorStop(1,"#193d37"),gt(i,t,0,0,244,244);let n=[[26,122,98,1,16],[15,153,131,0,21],[127,67,84,1,10],[80,25,100,2,17],[28,49,121,3,13],[95,218,87,1,21],[29,181,114,1,12],[196,79,115,2,8],[154,198,62,0,11],[43,90,82,2,9],[132,100,62,0,18],[109,144,63,0,10],[16,97,107,0,18],[96,107,95,1,9],[196,134,54,1,11],[224,110,85,2,6],[154,206,100,3,11],[71,199,89,3,8]];for(let[r,a,o,l,c]of n){i.save(),i.translate(r,a),i.rotate(l*Math.PI/2);let h=o*.36,d=o*.15;for(let u=0;u<c;u++){let f=u*.84,g=h-u*.37,S=o-e()*12,p=e()*6,m=[[p,f],[g,f],[g+d,f+d],[S,f+d]];zc(i,"#082225",.67,m),zc(i,u%5?"#35615a":"#41685c",.32,m),u%2===0&&(Bc(i,S,f+d,.53),Bc(i,p,f,.47))}i.restore()}for(let r=0;r<55;r++){let a=e()*223+6,o=e()*220+6;for(let l=0;l<4;l++)Bc(i,a+l*1.67,o,.4)}let s="#ccdac3";for(let[r,a,o,l]of[[48,117,91,25],[48,209,91,25],[149,156,22,11],[156,141,12,5],[210,18,29,100],[64,27,83,83],[165,6,40,139],[156,159,61,51],[18,106,32,28],[19,173,25,44],[222,155,20,60],[28,148,128,12],[32,201,125,10]])i.strokeStyle=s,i.lineWidth=.25,i.strokeRect(r,a,o,l),gt(i,s,r-1.42,a-.14,3.54,.56);for(let[r,a,o]of[[45,4,"EPS 12V"],[130,7,"CPU_FAN"],[194,6,"SYS_FAN"],[212,14,"ATX_P1"],[51,115,"M2_A   SATA + PCIe"],[53,207,"M2_B   PCIe"],[47,146,"PCIEX16"],[49,176,"PCIEX4"],[214,154,"SATA_1"],[214,192,"SATA_2"],[156,151,"PWR"],[34,224,"AUDIO"],[145,232,"USB_2"],[79,232,"SPI"],[7,162,"J6"],[187,215,"CMOS"],[26,166,"BAT1"],[171,118,"DRAM"],[52,22,"VRM"],[120,102,"S07"],[71,33,"CPU_0"]])lt(i,o,2.52,r,a,s);for(let r=0;r<4;r++)lt(i,["A1","A2","B1","B2"][r],2.42,168+r*9,148,s);lt(i,"SB",10.6,149,201,s,"900","Arial,sans-serif"),lt(i,"07 / REV D",3.3,149,205.7,s),lt(i,"FICTIVE   4L",2.52,10,238,s);for(let r=0;r<4;r++)i.save(),i.translate(220+r*5.7,117),i.rotate(-Math.PI/2),lt(i,["CPU","DIM","VGA","BT"][r],2.4,0,0),i.restore();return wd(i,271,22e3,244,244,.15),!0})}function Cd(){return Rn(620,520,3,i=>{let e=i.createRadialGradient(302,256,40,310,280,356);e.addColorStop(0,"#496061"),e.addColorStop(.44,"#364c50"),e.addColorStop(1,"#1b2c31"),gt(i,e,0,0,620,520);for(let n=0;n<=620;n+=10)if(gt(i,n%50?"#acdfd41e":"#acdfd43b",n,0,.24,520),gt(i,n%50?"#acdfd41e":"#acdfd43b",0,n,620,.24),n%50===0)for(let s=0;s<520;s+=50)gt(i,"#b7d0bc72",n-1.66,s,3.4,.4),gt(i,"#b7d0bc72",n,s-1.66,.4,3.4);for(let n=0;n<=400;n++){n%10===0&&lt(i,String(n),2.84,110+n,408,"#a8b5a7a4");let s=n%10?n%5?2.12:3.64:5;gt(i,"#acccbe9e",110+n,400-s,.23,s)}for(let n=0;n<=250;n++){let s=n%10?n%5?2.12:3.64:5;gt(i,"#acccbe96",105-s,135+n,s,.23),n%20===0&&lt(i,String(250-n),2.97,94,136+n,"#acccbe9e")}for(let[n,s,r]of[[110,132,1],[510,132,-1],[110,398,1],[510,398,-1]])gt(i,"#9cc0b6aa",n,s,9*r,.75),gt(i,"#9cc0b6aa",n,s,.75,s>250?-9:9);wd(i,11,166e3,620,520,.12);let t=Qo(78);for(let n=0;n<750;n++){let s=t()*620,r=t()*520;zc(i,t()>.6?"#0000001f":"#e4ece217",.28,[[s,r],[s+t()*18-8,r+t()*21-9]])}lt(i,"WORK AREA   /   07",5.5,124,126,"#b1cbc3ad"),lt(i,"ESD     10 mm",4.2,463,125,"#b1cbc3ad"),lt(i,"D  /  244",6.9,200,438,"#b1cbc36d")})}function Bs(i){return i==="gpu"?Rn(77,14,10,e=>{gt(e,"#263134",0,0,77,14),gt(e,"#f29643",0,0,2.55,14),lt(e,"VECTOR",8.8,4,10.32,"#dddacb","900","Arial,sans-serif"),lt(e,"XR  760",5.8,48,9.3,"#f7b466","700")}):i==="m2s"||i==="m2n"?Rn(59,16,10,e=>{let t=i==="m2s";gt(e,t?"#c36128":"#166a6d",0,0,59,16),gt(e,"#131d1e",0,0,34,16),lt(e,t?"M.2 SATA":"M.2 NVMe",5.2,2,6.3),lt(e,"2280  • 512 GB",2.62,2,10.9),lt(e,"S-4267-01",2.6,2,14),jo(e,8,36,2,21,8.7,"#ede7d4"),lt(e,"SB / 07",2.42,37,14)}):i==="cpu"?Rn(31,28,12,e=>{gt(e,"#bcc2bf",0,0,31,28),lt(e,"NORTH",5,4,9,"#32383a","900","Arial,sans-serif"),lt(e,"R7  / 8-CORE",2.68,4,13,"#505856"),jo(e,31,4,16,19,4),lt(e,"SB-266547-02",2.11,4,23,"#505856")}):Rn(57,78,8,e=>{gt(e,"#e1ddc8",0,0,57,78),gt(e,"#bdb9ac",0,23,57,1.3),gt(e,"#172a2c",0,0,57,23),lt(e,"STORE",10,3.5,15,"#f8f2d9","900","Arial,sans-serif"),gt(e,"#db7440",43,0,14,23),lt(e,"01",6.7,46,15,"#291d18","900"),lt(e,"1 TB",9,3,35,"#192827","900","Arial,sans-serif"),lt(e,"SATA   III",3.5,31,31,"#192827"),lt(e,"2.5 in",3,31,35,"#192827"),jo(e,241,4,39,48,8),lt(e,"SS0714  09  4D 24A",3.3,4,52,"#172221"),jo(e,15,4,55,34,4.2),lt(e,"SERVICE   /   SIM 07",2.76,4,64,"#243332"),lt(e,"DC +5 V   SAMPLE",2.58,4,68,"#243332");for(let t=0;t<3;t++)gt(e,"#243332",4+t*9,71,7,2);gt(e,"#f17b32",45,69,12,9)})}function kc(i,e=.92){return Rn(128,128,1,t=>{let n=t.createRadialGradient(64,64,0,64,64,64);for(let[s,r]of[[0,1],[i,.89],[.84,.22],[1,0]])n.addColorStop(s,"rgba(3,8,10,"+e*r+")");gt(t,n,0,0,128,128)})}var nt=(i=0,e=0,t=0)=>new B(i,e,t),qr=yc.clamp,Vc=Math.PI/180,W_={gpu:"gpu",gpuPlug:"gpu",gfx0:"gpu",gfx1:"gpu",stick0:"ram",stick1:"ram",eps:"eps",cooler:"cooler",fanPlug:"cooler",cpuRotor:"cooler",air:"air",airRotor:"air",m2:"m2",sata:"sata",sataPower:"sata",sataPort:"sata",sataData:"sata"},X_={eps:!0,ram:"pair",gpu:!0,m2:"A",sata:2,power:!0,fan:"cpu",air:"out"};function q_(){let i=Rn(512,256,1,e=>{let t=e.createLinearGradient(0,0,0,256);for(let[n,s]of[[0,"#fff6db"],[.3,"#999c99"],[.49,"#5d7983"],[.56,"#243534"],[1,"#344042"]])t.addColorStop(n,s);e.fillStyle=t,e.fillRect(0,0,512,256),e.fillStyle="#fffded",e.fillRect(29,34,168,41),e.fillRect(344,68,124,39),e.fillStyle="#f0d7b6",e.fillRect(215,20,104,26),e.fillStyle="#07151e",e.fillRect(231,85,24,71)});return i.mapping=Ns,i}function Gc(i,e,t,n,s,r,a,o={},l=0){let c=o.transparent?new Bi({depthWrite:!1,...o,map:e}):new An({roughness:.61,...o,map:e}),h=new Dt(new yi(r,a),c);return h.receiveShadow=!o.transparent,h.rotation.z=l*Vc,h.position.set(t,n,s),h.name=i.name,i.add(h),h}function Xr(i,e,t,n,s,r,a,o,l){let[c,h,d]=i.userData.base.toArray();return Gc(i,e,t-c,n-h,s-d,r,a,o,l)}function Y_(i,e){let t=Gc(i,Cd(),48,0,-13.1,620,520),n=Rn(200,200,2,S=>{S.fillStyle="#283b40",S.fillRect(0,0,200,200),S.fillStyle="#68818242";for(let p=0;p<200;p+=10)S.fillRect(p,0,.4,200),S.fillRect(0,p,200,.4)});n.wrapS=n.wrapT=Ss,n.repeat.set(10,10);let s=new Dt(new yi(2e3,2e3),new An({map:n}));s.position.set(48,0,-13.6),s.receiveShadow=!0,s.position.z=-13.6,i.add(s);let r=kc(.36),a=kc(.68,.77);function o(S,p,m,M,P,b=.87,E=!1){return Gc(i,E?a:r,S,p,m,M,P,{transparent:!0,opacity:b})}o(1,1,-13,380,374,.89,!0),o(180,-53,-13,106,144,.89,!0),o(179,62,-13,130,133,.87,!0),o(-9,-42,1.05,272,66,.78),o(-16,54,1.055,127,124,.81,!0),o(68,45,1.06,54,187,.79),o(-91,53,1.06,81,184,.85),o(67,-57,1.06,96,81,.72),Xr(e.board,Ed(),0,0,.898,243,243,{metalness:.18,roughness:.52}),Xr(e.board,Bs("cpu"),-16,54,9.43,31,28,{metalness:.38}),Xr(e.sata,Bs("sata"),178,-51,-1.84,57,78),Xr(e.gpu,Bs("gpu"),-1,-44,87.64,77,14,{metalness:.21});let l=Xr(e.m2,Bs("m2s"),-31,-7.5,8.15,59,16),c={sata:l.material.map,nvme:Bs("m2n")},h=new An({color:12568255,roughness:.23,metalness:.81}),d=new An({color:11222298,roughness:.5}),u=new An({color:2237995,roughness:.56}),f=new Dn;i.add(f),f.position.set(-159,-36,-4.7),f.rotation.z=-.14;function g(S,p,m,M,P,b){let E=new Dt(new Mr(m,M,P,18),p);return E.position.y=b,E.castShadow=E.receiveShadow=!0,S.add(E),E}g(f,h,2.4,2.4,84,29),g(f,h,.95,2.4,8,75),g(f,u,6,6,8,-14),g(f,d,8.56,6,59,-47),g(f,u,7.4,5.6,8,-80);for(let S=0;S<15;S++)g(f,u,7.91-S*.06,7.91-S*.06,1.5,-25-2.6*S);for(let S=0;S<4;S++){let p=new Dn;i.add(p),p.position.set(-157+S*6,71+Math.sin(S*12)*9,-10.75),p.rotation.z=S*16*.78,g(p,h,1.23,1.3,6,2),g(p,h,2.8,2.78,1.72,-1)}return{floor:t,drive:S=>{l.material.map=c[S]},labels:c}}function $_(i){let e=new wr(16775658,5862530,1.01);e.position.set(0,0,130),i.add(e);let t=new zi(16773079,2.81);t.position.set(-211,-78,355),t.castShadow=!0,Object.assign(t.shadow.camera,{left:-281,right:281,bottom:-226,top:226,near:50,far:670}),t.shadow.mapSize.set(1536,1536),t.shadow.normalBias=.47,t.shadow.bias=-27e-5,t.shadow.camera.updateProjectionMatrix(),i.add(t);let n=new zi(10084095,1.33);n.position.set(126,98,124),i.add(n);let s=new zi(16767674,.63);return s.position.set(36,-216,36),i.add(s),t}function Z_(i){let e=Rn(64,64,1,t=>{let n=t.createRadialGradient(32,32,1,32,32,32);n.addColorStop(0,"#fff"),n.addColorStop(.24,"#ffffff95"),n.addColorStop(1,"#ffffff00"),t.fillStyle=n,t.fillRect(0,0,64,64)});return Array.from({length:4},(t,n)=>{let s=new Bi({color:3157282}),r=new Dt(new vi(3.47,2.6,.74),s);r.position.set(99+n*5.7,3,3.68),i.add(r);let a=new gr(new Rs({map:e,transparent:!0,depthWrite:!1,blending:Pr,opacity:.73}));return a.position.copy(r.position),a.position.z+=.88,a.scale.setScalar(16),i.add(a),o=>{let l=o==="fail"?16729638:o==="test"?16763721:o==="pass"?6946724:3425086;s.color.setHex(l),a.material.color.setHex(l),a.visible=!!o}})}function K_(i,e,t){let{azimuth:n,elevation:s,zoom:r}=e,a=n*Vc,o=s*Vc,l=2.25*Math.max(274,427/i.aspect)/r;i.position.copy(t).addScaledVector(nt(Math.sin(a)*Math.cos(o),-Math.cos(a)*Math.cos(o),Math.sin(o)),l),i.lookAt(t),i.updateMatrixWorld()}function Rd(i,e){e==="home"?Object.assign(i,{azimuth:-12,elevation:52,zoom:1}):e==="top"?Object.assign(i,{azimuth:0,elevation:86,zoom:1}):e==="closer"||e==="farther"?i.zoom=qr(i.zoom*(e==="closer"?1.21:1/1.21),.78,2.67):e==="left"||e==="right"?i.azimuth+=e==="right"?15:-15:(e==="up"||e==="down")&&(i.elevation=qr(i.elevation+(e==="up"?10:-10),22,87))}function J_(i,e,t,n){let s=null,r=new AbortController,a=(o,l)=>i.addEventListener(o,l,{signal:r.signal});return a("pointerdown",o=>{o.button!==0||!o.isPrimary||(s={x:o.clientX,y:o.clientY,a:e.azimuth,e:e.elevation,moved:!1},i.setPointerCapture(o.pointerId))}),a("pointermove",o=>{if(!s||!o.isPrimary)return;let l=o.clientX-s.x,c=o.clientY-s.y;!s.moved&&Math.hypot(l,c)<5||(s.moved=!0,e.azimuth=s.a-l*.29,e.elevation=qr(s.e+c*.27,22,87),t())}),a("pointerup",o=>{if(!s||!o.isPrimary)return;let l=!s.moved;s=null,l&&n(o)}),a("pointercancel",()=>{s=null}),a("lostpointercapture",()=>{s=null}),()=>r.abort()}function j_(i,e,t){for(let c of Object.values(i))c.position.copy(c.userData.base),c.visible=!0;let n=t;i.eps.position.add(nt(e.eps?0:-17,e.eps?0:14,(e.eps?0:19)+n*27)),i.eps.rotation.x=e.eps?0:.31;let s=e.fan==="aux";i.fanPlug.position.add(nt(s?15:0,s?-9:0,0)),i.m2.position.add(nt(-15*n,e.m2==="A"?0:-92.5,26*n)),i.m2.rotation.y=-n*.08,i.cooler.position.add(nt(-30*n,10*n,69*n)),i.cpuRotor.position.add(nt(-30*n,10*n,69*n)),i.stick0.position.add(nt(-6*n,0,50*n)),i.stick1.position.add(nt(8*n,0,37*n)),i.stick1.visible=e.ram!=="single",i.stick0.rotation.x=e.ram==="open"?.113:0,e.ram==="open"&&(i.stick0.position.z+=9,i.stick1.position.z+=11,i.stick1.rotation.x=.113);let r=-n*1.37,a=i.gpu;a.position.add(nt(-12*n,-144*n,-18*n)),a.rotation.x=r;let o=nt();for(let c of[i.gfx0,i.gfx1,i.gpuPlug])o.copy(c.userData.base).sub(a.userData.base).applyAxisAngle(nt(1),r),c.position.copy(a.position).add(o),c.rotation.order="XYZ",c.rotation.x=r;e.gpu||i.gpuPlug.position.add(nt(23,5,21)),i.gpuPlug.rotation.z=e.gpu?0:-.47;let l=e.air==="in";i.air.rotation.x=l?Math.PI:0,i.air.position.z=(l?-1:7)+20*n,i.airRotor.position.z=(l?2:4)+20*n,i.airRotor.rotation.x=i.air.rotation.x;for(let c of[i.sata,i.sataPower,i.sataData])c.position.z+=19*n;e.power||i.sataPower.position.add(nt(19,11,12)),e.sata||i.sataData.position.add(nt(-13,10,12)),e.sata===2&&(i.sataPort.position.y=-75)}function Q_(i,e,t){let n={};for(let a in i)n[a]=i[a].position;let s=(a,o=0,l=0,c=0)=>n[a].clone().add(nt(o,l,c)),r={eps:[[s("eps",0,0,6),nt(-69,111,10),nt(-68,80,11),nt(-16,54,10)]],ram:[[s("stick0",0,0,17),nt(57,47,10),nt(36,47,5),nt(-16,54,10)]],gpu:[[s("gpuPlug",0,0,5),s("gpu",76,0,36),s("gpu"),nt(-24,-32,7)]],m2:[[s("m2",0,0,3),nt(13,e.m2==="A"?-7.5:-100,7),nt(56,e.m2==="A"?-7.5:-100,8),nt(68,-62,14)]],sata:[[s("sata",0,0,5),s("sata",-14,50,5),s("sataData"),nt(139,9,16),s("sataPort")],[s("sata",0,0,5),s("sata",13,50,5),s("sataPower"),nt(246,18,5)]],cooler:[[s("cpuRotor",0,0,6),s("cooler",39,18,20),s("fanPlug"),nt(24,110,6)]],air:[[s("airRotor"),s("air",0,e.air==="out"?47:-47,16)]]};return Object.fromEntries(Object.entries(r).map(([a,o])=>[a,o.map(l=>l.map(t))]))}function ex(i){let e={eps:i.eps.position,ram:i.stick0.position,gpu:i.gpuPlug.position,m2:i.m2.position,sata:i.sata.position,cooler:i.cpuRotor.position,air:i.airRotor.position};return Object.fromEntries(Object.entries(e).map(([t,n])=>[t,n.clone().add(nt(0,0,t==="ram"?21:7))]))}async function Pd(i,{pick:e,overlay:t,failed:n,quality:s="normal"}){let r={antialias:!0,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!0},a=i.getContext("webgl2",r);if(!a)throw Error("No WebGL 2");let o=new $o({canvas:i,context:a,...r});o.setClearColor(2374461),o.shadowMap.type=ki,o.shadowMap.autoUpdate=!1;let l=new dr,c=new Jt(29,1,1,2400);c.up.set(0,0,1);let h=Ad(),d=await Td(l,h),u=Y_(l,d),f=$_(l),g=Z_(l),S=new Jo(l,h),p=q_();l.environmentRotation.x=Math.PI/2,l.environmentIntensity=.73;let m={},M=nt(38,0,20),P=new Rr,b=new Ne;Rd(m,"home");let E=!0,T=!0,_=!0,x=0,w=0,C=[],R={setup:X_,drive:"sata",quality:s,leds:[],motion:!0},N=0,z=[0,0,0,0],I=null,H="",F="",O="",j=0,W=0,Y=0;function ee(){let _e=i.getBoundingClientRect();_e.width<2||_e.height<2||(j=_e.width,W=_e.height,c.aspect=j/W,c.updateProjectionMatrix(),E=!0,we())}function xe(_e=1){if(j_(d,R.setup,w),I&&_e<1){let ze=_e*_e*(3-2*_e);for(let[Ge,Qe]of Object.entries(I.from)){let De=d[Ge];if(!(Qe.pos.distanceToSquared(De.position)>1e-4||Qe.visible!==De.visible||Qe.turn.angleTo(De.quaternion)>.001))continue;let He=Ge==="m2"?26:Ge==="air"||Ge==="airRotor"?47:9;De.visible||(De.visible=!0,De.position.z+=42),De.position.lerp(Qe.pos,1-ze),De.position.z+=Math.sin(_e*Math.PI)*He,De.quaternion.slerp(Qe.turn,1-ze)}}S.update(d),o.shadowMap.needsUpdate=!0,C=[...Object.values(d).filter(ze=>ze.visible),S.mesh]}function Ie(){let _e={};for(let[ze,Ge]of Object.entries(d)){let Qe=Ge.position.clone();Ge.visible||(Qe.z+=42),_e[ze]={pos:Qe,turn:Ge.quaternion.clone(),visible:Ge.visible}}I={from:_e,started:void 0}}function Z(_e){if(!_)return;let ze=R;R={...R,..._e},R.quality!==F&&(F=R.quality,o.shadowMap.enabled=R.quality!=="eco",f.castShadow=R.quality!=="eco",l.environment=R.quality==="eco"?null:p,o.shadowMap.needsUpdate=!0,ee());let Ge=JSON.stringify(R.setup);Ge!==H&&(R.focus&&R.motion&&!R.live&&ze.ticket===R.ticket?Ie():(I=null,xe()),H=Ge),I&&(!R.motion||R.live)&&(I=null,xe()),u.drive(R.drive),g.forEach((Qe,De)=>Qe(R.leds[De])),E=!0,we()}function ue(){E=!0,we()}function ve(_e){Rd(m,_e),ue()}function we(){T&&_&&!N&&!document.hidden&&(N=requestAnimationFrame(fe))}function fe(_e){if(N=0,!T||!_||document.hidden||!j)return;let ze=Math.max(.001,Math.min(.09,(_e-x)/1e3));x=_e;let Ge=R.explode?1:0,Qe=E,De=w!==Ge;if(De&&(w=R.motion?qr(w+Math.sign(Ge-w)*ze*2,0,1):Ge),I){I.started??=_e;let He=qr((_e-I.started)/315,0,1);xe(He),E=!0,Qe=!0,He>=1&&(I=null)}else De&&(xe(),Qe=!0);let ft=R.live&&R.motion;if(ft&&_e-Y>(R.quality==="eco"?60:29)){let He=Math.min(.13,(_e-Y)*.001);Y=_e;let st=He*(R.load?1.67:1);z=[z[0]+st*(R.setup.profile==="quiet"?1.6:2.1),z[1]+st*1.5,z[2]+st*1.63,z[3]+st*1.85],d.cpuRotor.rotation.z=z[0],d.gfx0.rotation.y=-z[1],d.gfx1.rotation.y=-z[2],d.airRotor.rotation.z=z[3],Qe=!0}if(Qe){let He=R.quality==="eco"?.77:R.quality==="fine"?1.72:1.04,st=Math.min(window.devicePixelRatio*(R.quality==="fine"?1.42:1),He,1860/j),qt=[Math.round(j),Math.round(W),st].join("/");qt!==O&&(o.setPixelRatio(st),o.setSize(Math.round(j),Math.round(W),!1),O=qt);let Bt=ex(d);M.set(39,-8-w*39,18+w*19),R.focus&&j>425&&W>410&&(M.y-=22),R.focus&&Bt[R.focus]&&M.lerp(Bt[R.focus],m.zoom<1.15?.11:Math.min(.96,.1+(m.zoom-1)*.84));let U=m.zoom/(1+.35*w);if(K_(c,{...m,zoom:U},M),o.render(l,c),E||Ge!==w||w!==fe.prev){let Yt=ot=>{let rt=ot.clone().project(c);return[(rt.x+1)*.5*j,(1-rt.y)*.5*W]};t?.(Object.fromEntries(Object.entries(Bt).map(([ot,rt])=>[ot,Yt(rt)])),j,W,Q_(d,R.setup,Yt)),fe.prev=w}E=!1}(ft||Ge!==w||I)&&we()}function Oe(_e){let ze=i.getBoundingClientRect(),Ge=_e.clientX-ze.left,Qe=_e.clientY-ze.top;b.set(2*Ge/ze.width-1,1-2*Qe/ze.height),P.setFromCamera(b,c);let De=P.intersectObjects(C,!0).find(He=>He.object.visible),ft;if(De?.object===S.mesh)ft=S.port(De.faceIndex);else if(De?.object===d.board||De?.object.parent===d.board){let{x:He,y:st}=De.point;st>96&&He<-51&&He>-80?ft="eps":He>41&&He<81&&st>-24?ft="ram":(Math.abs(st+7)<11||Math.abs(st+100)<11)&&He>-69&&He<18?ft="m2":Math.abs(st+32)<9&&He<31?ft="gpu":He>97&&st<-34&&st>-92?ft="sata":st>17&&He>-55&&He<36&&(ft="cooler")}else De&&(ft=W_[De.object.name]);ft&&e(ft)}let vt=J_(i,m,ue,Oe),Ce=new ResizeObserver(ee);Ce.observe(i);let je=new IntersectionObserver(([_e])=>{T=_e.isIntersecting,ue()});je.observe(i),document.addEventListener("visibilitychange",ue),i.addEventListener("webglcontextlost",n);function it(){_=!1,cancelAnimationFrame(N),Ce.disconnect(),je.disconnect(),vt(),document.removeEventListener("visibilitychange",ue),i.removeEventListener("webglcontextlost",n);let _e=new Set([p,...Object.values(u.labels)]);l.traverse(ze=>{ze.geometry&&_e.add(ze.geometry),ze.material&&(_e.add(ze.material),ze.material.map&&_e.add(ze.material.map))});for(let ze of _e)ze.dispose();f.shadow.dispose(),o.dispose()}return Z({}),ee(),{apply:Z,move:ve,destroy:it}}var el=class{constructor(){this.enabled=!0}arm(){if(!(!this.enabled||!window.AudioContext))try{if(!this.audio){let e=this.audio=new AudioContext,t=this.master=e.createGain();t.gain.value=.28,t.connect(e.destination);let n=this.noise=e.createBuffer(1,e.sampleRate*1.1,e.sampleRate),s=n.getChannelData(0),r=762;for(let a=0;a<s.length;a++)r=Math.imul(r,48271)>>>0,s[a]=r/2147483648-1}this.audio.state==="suspended"&&this.audio.resume()?.catch?.(()=>{})}catch{this.enabled=!1}}toggle(e){this.enabled=e,this.master&&this.master.gain.setTargetAtTime(e?.28:0,this.audio.currentTime,.01)}cooling(e,t,n){let s=this.audio;if(!s)return;let r=s.currentTime;if(!e||!this.enabled){this.motor&&(this.motor.level.gain.setTargetAtTime(0,r,.07),this.motor.rotor.stop(r+.35),this.motor=null);return}if(!this.motor){let d=s.createBufferSource(),u=s.createBiquadFilter(),f=s.createGain();d.buffer=this.noise,d.loop=!0,u.type="lowpass",u.Q.value=.3,f.gain.setValueAtTime(0,r),d.connect(u),u.connect(f),f.connect(this.master),d.start(r),this.motor={rotor:d,screen:u,level:f}}let o=(n==="quiet"?.75:n==="boost"?1.25:1)*(t?1.46:1),{rotor:l,screen:c,level:h}=this.motor;l.playbackRate.setTargetAtTime(o,r,.2),c.frequency.setTargetAtTime(660*o,r,.2),h.gain.setTargetAtTime(.17*o,r,.18)}cue(e){let t=this.audio;if(!t||!this.enabled||document.hidden)return;function n(a,o,l,c){let h=t.createGain();h.connect(a);let d=h.gain;return d.setValueAtTime(1e-5,l),d.linearRampToValueAtTime(o,l+.002),d.exponentialRampToValueAtTime(1e-5,l+c),h}let s=(a,o,l,c,h=1)=>{let d=t.currentTime+a,u=t.createBufferSource(),f=t.createBiquadFilter();u.buffer=this.noise,f.type="bandpass",f.frequency.value=o,f.Q.value=h,u.connect(f),f.connect(n(this.master,c,d,l)),u.start(d),u.stop(d+l+.01)},r=(a,o,l,c,h=o)=>{let d=t.currentTime+a,u=t.createOscillator();u.frequency.setValueAtTime(o,d),u.frequency.exponentialRampToValueAtTime(h,d+l),u.connect(n(this.master,c,d,l)),u.start(d),u.stop(d+l+.01)};switch(e){case"power":s(0,1250,.19,1),s(.054,4260,.1,.76),r(.06,169,.29,.45,72);break;case"fit":s(0,884,.24,1),s(.052,3220,.11,1.3),s(.107,2109,.09,.63);break;case"firmware":r(0,1290,.14,.22),s(.06,1700,.12,.87);break;case"reject":r(0,693,.22,.33),r(.18,693,.22,.33);break;case"ok":r(0,1207,.25,.25);break;case"run":s(0,500,.46,.91),s(.11,958,.61,.89),s(.2,1150,.63,.77);break;case"stamp":s(0,120,.31,1.55),r(0,145,.31,.8,49),s(.014,1720,.24,.98),s(.21,1442,.15,.57);break;case"paper":s(0,3070,.29,.59,.63),s(.067,1760,.24,.41);break;default:s(0,3351,.09,.74),s(.025,910,.08,.51)}}};var Id="switchboard07.progress.1";function Ld(i=!0){let e={},t=!0;try{e=JSON.parse(localStorage.getItem(Id))||{}}catch{t=!1}let n={quality:"normal",motion:i,sound:!0,contrast:!1,hotkeys:!0};for(let l of["motion","sound","contrast","hotkeys"])typeof e.options?.[l]=="boolean"&&(n[l]=e.options[l]);let s=e.options?.quality;["eco","normal","fine","flat"].includes(s)&&(n.quality=s);let r=Wn.map((l,c)=>{let h=e.best?.[c];return Number.isInteger(h)&&h>=10&&h<=100?h:0}),a=Zi(e.current)?e.current:1,o={};for(let l=1;l<=Wn.length;l++)e.saved?.[l]?.hw&&(o[l]=jr(Ki(l,e.saved[l])));return{options:n,current:a,saved:o,best:r,stored:t}}function Dd(i){try{let{options:e,current:t,saved:n,best:s}=i;localStorage.setItem(Id,JSON.stringify({options:e,current:t,saved:n,best:s})),i.stored=!0}catch{i.stored=!1}}var yt=i=>document.getElementById(i),Yc=new URLSearchParams(location.search),gn=Ld(!matchMedia("(prefers-reduced-motion: reduce)").matches),At=gn.options,Nd=Number(Yc.get("job")),zs=Yc.get("lang")==="en"?"en":"sk",Xt=ul(zs),Ae=Zi(Nd)?Ki(Nd):Ki(gn.current,gn.saved[gn.current]),ks=Yc.get("gpu")==="0",xt=new el;xt.toggle(At.sound);var Ye={focus:"",explode:!1,wiring:!1,flat:!1},tn=yt("app"),nn=yt("modal"),kd=yt("model"),Ud=0,sn="",Vn,tl=!1,Od=!1,Wc,Yr,Xc=0,Vd=!0;function $c(){xt.cooling(Vd&&!sn&&!document.hidden&&rn(Ae),Ae.phase==="load",Ae.hw.profile)}new IntersectionObserver(([i])=>{Vd=i.isIntersecting,$c()}).observe(tn);function Zc(){if(window===window.parent)return;let i=Math.ceil(tn.getBoundingClientRect().height);i>0&&Xc!==i&&(window.parent.postMessage({kind:"lab-height",value:i},location.origin),Xc=i)}new ResizeObserver(Zc).observe(tn);var Fd=new WeakMap;function mn(i,e=""){let t=yt(i);Fd.get(t)!==e&&(t.innerHTML=e,Fd.set(t,e))}function Gd(i,e){let t=yt(i);t.textContent!==e&&(t.textContent=e)}var $r=i=>Gd("spoken",i),Kc=i=>i?tn.querySelector('[data-do="'+i+'"]'):null;function kn(i,e="picture"){let t=Kc(i);t&&!t.disabled?t.focus({preventScroll:!0}):yt(e)?.focus({preventScroll:!0})}function Hd(){let i=document.activeElement;return i&&tn.contains(i)?i.dataset.do:""}function Zr(i=!1){i&&(gn.current=Ae.id,gn.saved[Ae.id]=Ae.phase==="closed"?null:jr(Ae),Ae.phase==="closed"&&(gn.best[Ae.id-1]=Math.max(gn.best[Ae.id-1],ea(Ae)))),Dd(gn)}function Wd(){clearTimeout(Ud),!(!Li(Ae)||sn||document.hidden)&&(Ud=setTimeout(()=>qi("tick"),At.motion?Ae.phase==="post"?288:248:55))}function Xd(){!Ye.flat&&Ye.wiring&&Wc?mn("leaders",Mh(...Wc,Ye.focus,Ae)):mn("leaders")}function Bd(){ks=!0,tl=!1,Vn?.destroy(),Vn=null,hn(),$r(Xt.L("Aktívna schéma. Všetky zákazky ostali dostupné.","Schematic active. All orders remain playable."))}async function tx(){if(!(tl||Vn||ks||At.quality==="flat")){tl=!0,await new Promise(i=>requestAnimationFrame(()=>requestAnimationFrame(i)));try{let i=await Pd(kd,{pick:nl,failed:Bd,quality:At.quality,overlay:(e,t,n,s)=>{Wc=[e,t,n,s],Xd()}});if(ks){i.destroy();return}Vn=i,tl=!1,hn()}catch{Bd()}}}function nx(){let i=Ye.flat,e=!i&&!Vn;yt("diagram").hidden=!i&&!e,kd.hidden=i,yt("loading").hidden=!e,Gd("loading",Xt.L("Pripravujem 3D diely…","Mounting 3D parts…")),(i||e)&&mn("diagram",Sh(Ae,{...Ye,motion:At.motion})),i||(Vn?Vn.apply({ticket:Ae.id,setup:Ae.hw,drive:Pt(Ae).drive,quality:At.quality,motion:At.motion&&!sn,live:rn(Ae),load:Ae.phase==="load",leds:ji(Ae),explode:Ye.explode,focus:Ye.focus}):tx()),Xd(),document.body.dataset.ready=e?"false":"true",document.body.dataset.graphics=e?"loading":i?"schematic":"webgl"}function hn(){let i=Hd(),{L:e}=Xt;if(Ye.flat=ks||At.quality==="flat",document.documentElement.lang=zs,document.title="SWITCHBOARD 07 · "+e("Opravy PC","PC service"),tn.dataset.phase=Ae.phase,tn.dataset.job=String(Ae.id),tn.dataset.reduced=String(!At.motion),tn.dataset.contrast=String(At.contrast),tn.dataset.part=Ye.focus,tn.dataset.filter=Ye.wiring?"on":"off",yt("worktop").ariaLabel=e("Stôl s dielmi","Component bench"),yt("cabinet").ariaLabel=e("Lístok a diagnostika","Ticket and diagnostics"),yt("caps").ariaLabel=e("Diely 1 až 7","Parts 1 to 7"),yt("meter").ariaLabel=e("Diagnostické meradlo","Diagnostic meter"),yt("picture").ariaLabel=Ye.flat?e("Schéma počítača. Diely možno vybrať tlačidlami.","Computer schematic. The buttons select parts."):e("Otočný 3D počítač. Použi šípky alebo tlačidlá kamery a dielov.","Rotating 3D computer. Use the arrows or camera and part buttons."),mn("head",Xt.header(Ae,At)),mn("controls",Xt.controls(Ye)),mn("caps",Xt.keyboard(Ae,Ye.focus)),mn("tray",Xt.panel(Ae,Ye.focus)),mn("ticket",Xt.ticket(Ae)),mn("meter",Xt.meter(Ae)),mn("footer",`<span>${e("Samostatná simulácia s pomocou AI","Independent AI-assisted simulation")}</span><span>${e("Fiktívny hardvér","Fictional hardware")} · ${gn.stored?e("Lokálne uloženie","Local save"):e("Len v pamäti","Session only")}</span>`),nx(),$c(),!sn&&i&&!tn.contains(document.activeElement)){let t=Kc(i);t&&!t.disabled?kn(i):Ae.phase==="passed"?kn("closeJob"):Ae.phase==="closed"?kn("results"):(i==="load"||i==="power")&&kn("power")}Wd()}function qi(i,e){let t=Ae;if(Ae=gh(Ae,{type:i,patch:e}),Ae===t)return!1;if((i!=="tick"||Ae.phase!==t.phase)&&Zr(!0),!Li(Ae)&&Ae.phase!==t.phase&&((Ae.phase==="failed"||Ae.phase==="halt")&&xt.cue("reject"),(Ae.phase==="ready"||Ae.phase==="passed")&&xt.cue("ok"),$r(Xt.describe(Ae).join(" · "))),(i==="power"||i==="load")&&(Ye.focus=""),i==="fit"){let[n,s]=Object.entries(e)[0];$r(Xt.partLabel(Ye.focus,Ae)+" · "+Xt.choice(n,s))}return hn(),!0}function nl(i){!Hn.includes(i)||sn||(Ye.focus=Ye.focus===i?"":i,Ye.focus==="m2"&&!Ye.flat&&(Ye.explode=!0),xt.cue("click"),hn(),Ye.focus&&($r(Xt.partLabel(Ye.focus,Ae)),matchMedia("(max-width: 760px)").matches&&yt("tray").getBoundingClientRect().bottom>innerHeight&&yt("caps").scrollIntoView({block:"center",behavior:At.motion?"smooth":"instant"})))}function Hc(i){i==="bios"&&!Ji(Ae)||i==="results"&&Ae.phase!=="closed"||(sn||(Yr=Hd()),sn=i,nn.dataset.kind=i,mn("modal",Xt.dialog(i,Ae,At,gn,ks)),nn.open||nn.showModal(),nn.querySelector("[data-do=cancel]")?.focus({preventScroll:!0}),nn.scrollTop=0,nn.querySelector(".modalBody").scrollTop=0,hn())}function Yi(i=!0){sn&&(sn="",nn.close(),mn("modal"),hn(),i&&kn(Yr),Yr="")}function zd(i,e=!1){if(Zi(i)){if(Yi(!1),i===Ae.id&&!e){kn(Ae.phase==="passed"?"closeJob":Ae.phase==="closed"?"results":"power");return}Od&&Ae.phase!=="closed"&&Zr(!0),Ae=Ki(i,e?null:gn.saved[i]),Od=!0,Ye.focus="",Ye.explode=!1,Ye.wiring=!1,Vn?.move("home"),Zr(!0),hn(),kn("power"),$r(yt("ticket").querySelector("h2").textContent+" · "+Xt.describe(Ae)[1])}}function qc(i){if(!i)return;let[e,t,n]=i.split(":");if(e==="part"){nl(t);return}if(e==="cancel"){Yi();return}if(["settings","jobs","help","bios","results","reset"].includes(e)){xt.cue(e==="bios"?"click":"paper"),Hc(e);return}if(e==="hint"){if(Li(Ae))return;qi("hint"),xt.cue("paper"),Hc(e);return}if(e==="inspect"){Yi(!1),Ye.focus="",nl(t),kn("part:"+t);return}if(e==="job"){xt.cue("paper"),zd(Number(t),Ae.phase==="closed"&&Number(t)===Ae.id);return}if(e==="restart"){xt.cue("paper"),zd(Ae.id,!0);return}if(e==="apply"&&sn==="settings"){let s=new FormData(yt("config"));ks||(At.quality=s.get("quality"));for(let r of["motion","sound","hotkeys","contrast"])At[r]=s.has(r);xt.toggle(At.sound),xt.cue("click"),Zr(),Yi();return}if(e==="saveBios"&&sn==="bios"){let s=new FormData(yt("firmware")),r=Object.fromEntries(s);Yi(!1),qi("firmware",r)&&(xt.cue("firmware"),kn("power"));return}if(!sn){if(e==="sound"){At.sound=!At.sound,xt.toggle(At.sound),xt.arm(),xt.cue("click"),Zr(),hn();return}if(e==="language"){zs=zs==="en"?"sk":"en",Xt=ul(zs),hn();try{let s=new URL(location.href);s.searchParams.set("lang",zs),history.replaceState(null,"",s)}catch{}return}if(e==="move"&&!Ye.flat){Vn?.move(t);return}if(["explode","wiring"].includes(e)&&!Ye.flat){Ye[e]=!Ye[e],xt.cue("click"),hn();return}if(e==="dismiss"){let s=Ye.focus;Ye.focus="",hn(),kn("part:"+s);return}if(e==="fit"){let s=Ii[t]?.find(r=>String(r)===n);s!==void 0&&qi("fit",{[t]:s})&&xt.cue("fit");return}if(e==="isolate"){if(rn(Ae)){let s=Ye.focus;qi("power")&&xt.cue("power"),Ye.focus=s,hn(),yt("tray").querySelector("button[aria-pressed=true]")?.focus({preventScroll:!0})}return}if(e==="closeJob"){Yr="results",qi("close")&&(xt.cue("stamp"),Hc("results"),Yr="results");return}(e==="power"||e==="load")&&qi(e)&&xt.cue(e==="load"?"run":"power")}}tn.addEventListener("pointerdown",()=>xt.arm(),{passive:!0});tn.addEventListener("click",i=>{let e=i.target.closest("[data-do]"),t=i.target.closest("[data-pick]");if(!nn.open&&t){nl(t.dataset.pick);return}e&&!e.disabled&&(xt.arm(),qc(e.dataset.do))});nn.addEventListener("cancel",i=>{i.preventDefault(),Yi()});nn.addEventListener("click",i=>{if(i.target!==nn)return;let e=nn.getBoundingClientRect();(i.clientX<e.left||i.clientX>e.right||i.clientY<e.top||i.clientY>e.bottom)&&Yi()});nn.addEventListener("submit",i=>{i.preventDefault()});nn.addEventListener("change",()=>{if(sn!=="bios")return;let i=Object.fromEntries(new FormData(yt("firmware")));Kc("saveBios").disabled=!Object.keys(i).some(e=>i[e]!==Ae.hw[e])});document.addEventListener("keydown",i=>{if(i.ctrlKey||i.altKey||i.metaKey||i.defaultPrevented||i.isComposing||(xt.arm(),sn))return;if(i.key==="Escape"&&Ye.focus){qc("dismiss"),i.preventDefault();return}let e={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};if(e[i.key]&&!Ye.flat&&(i.target===yt("picture")||i.target.closest?.("#controls"))){Vn?.move(e[i.key]),i.preventDefault();return}if(!At.hotkeys||i.repeat)return;let t=i.key.toLowerCase(),n={p:"power",b:"bios",t:"load",x:"explode",v:"wiring","+":"move:closer","=":"move:closer","-":"move:farther",0:"move:home"}[t],s=/^[1-7]$/.test(t)?"part:"+Hn[Number(t)-1]:n;s&&(i.preventDefault(),qc(s))});document.addEventListener("visibilitychange",()=>{Wd(),$c()});window.addEventListener("pageshow",()=>{Xc=0,Zc()});hn();Zc();})();
