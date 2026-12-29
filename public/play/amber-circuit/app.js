var Yx=new URLSearchParams(location.search),Ml=Yx.get("lang")==="sk";document.documentElement.lang=Ml?"sk":"en";var T=(i,e)=>Ml?i:e,C=i=>document.querySelector(i),Sl=i=>Array.from(document.querySelectorAll(i));function gn(i,e){try{return localStorage.setItem("ib."+i,JSON.stringify(e)),!0}catch{return!1}}function Rn(i,e){try{return JSON.parse(localStorage.getItem("ib."+i))??e}catch{return e}}function cp(i,e,t="application/octet-stream"){let n=URL.createObjectURL(e instanceof Blob?e:new Blob([e],{type:t})),s=document.createElement("a");s.href=n,s.download=i,document.body.append(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(n),2e3)}function dp(){if(document.body.dataset.ready="true",window.parent===window)return;let i=0,e=()=>{let t=Math.ceil(C("#app").getBoundingClientRect().height);t!==i&&t>0&&(i=t,parent.postMessage({kind:"lab-height",value:t},location.origin))};new ResizeObserver(e).observe(C("#app")),e()}function mi(i){let e=C(".notice-toast");e||(e=document.createElement("div"),e.className="notice-toast",e.setAttribute("role","status"),document.body.append(e)),e.textContent=i,e.hidden=!1,clearTimeout(e.timer),e.timer=setTimeout(()=>e.hidden=!0,3200)}var kn=[{name:["Jant\xE1rov\xE9 \xFAdolie","Amber Valley"],points:[[0,0],[0,-92],[28,-148],[125,-169],[190,-135],[213,-43],[168,47],[171,113],[131,164],[53,158],[4,101]]},{name:["So\u013En\xFD pr\xEDstav","Salt Harbour"],points:[[0,0],[0,-100],[44,-164],[158,-171],[201,-141],[214,-76],[150,-28],[134,17],[203,61],[224,112],[184,171],[90,200],[15,148]]},{name:["No\u010Dn\xFD priesmyk","Night Pass"],points:[[0,0],[0,-122],[43,-174],[113,-149],[141,-86],[214,-100],[244,-154],[305,-138],[322,-44],[260,11],[190,53],[166,147],[89,182],[14,146]]}],gt=1/60,ir=2,sr=16200,nt=(i,e,t)=>Math.max(e,Math.min(t,i)),hp=i=>Math.atan2(Math.sin(i),Math.cos(i)),wl=(i,e,t)=>i+(e-i)*t;function jx(i,e,t,n,s){return e+.5*s*(t-i+s*(2*i-5*e+4*t-n+s*(3*(e-t)+n-i)))}function Ya(i){if(!Number.isInteger(i)||!kn[i])throw Error("track");let e=kn[i].points,t=e.length,n=[],s=[];for(let h=0;h<t;h++)for(let u=0;u<90;u++){let f=p=>jx(e[(h+t-1)%t][p],e[h][p],e[(h+1)%t][p],e[(h+2)%t][p],u/90);n.push([f(0),f(1)])}n.push(n[0]),s.push(0);for(let h=1;h<n.length;h++)s[h]=s[h-1]+Math.hypot(n[h][0]-n[h-1][0],n[h][1]-n[h-1][1]);let r=s.at(-1),a=Math.ceil(r/.9),o=r/a,l=[],c=0;for(let h=0;h<a;h++){let u=h*o;for(;s[c+1]<u;)c++;let f=(u-s[c])/(s[c+1]-s[c]),[p,x]=[0,1].map(g=>wl(n[c][g],n[c+1][g],f));l.push({x:p,z:x,yaw:0,k:0})}let d=h=>l[(h+a)%a];for(let h=0;h<a;h++)l[h].yaw=Math.atan2(d(h+1).x-d(h-1).x,d(h-1).z-d(h+1).z);for(let h=0;h<a;h++)l[h].k=hp(d(h+3).yaw-d(h-3).yaw)/(o*6);return{id:i,length:r,spacing:o,points:l}}function xe(i,e,t=0){let n=(e%i.length+i.length)%i.length/i.spacing,s=Math.floor(n),r=n-s,a=i.points[s%i.points.length],o=i.points[(s+1)%i.points.length],l=a.yaw+hp(o.yaw-a.yaw)*r;return{x:wl(a.x,o.x,r)+t*Math.cos(l),z:wl(a.z,o.z,r)+t*Math.sin(l),yaw:l,k:wl(a.k,o.k,r)}}function ni(i=0){return{d:0,offset:i,speed:0,steer:0,slip:0,tick:0,splits:[],boost:0,wheels:0,impact:0,end:null,bumps:0}}var Ps=[.145,.435,.785];function rr(i,e){return((i+e)%2===0?-1:1)*2.65}function Kx(i,e){let t=e.d%i.length;return Ps.some((n,s)=>Math.abs(t-n*i.length)<5.5&&Math.abs(e.offset-rr(i.id,s))<2.1)}function gi(i,e,t){if(e.end)return;let n=(t&8?1:0)-(t&4?1:0),s=!!(t&2),r=!!(t&1)&&!s,a=xe(i,e.d),o=Math.abs(e.offset)>6.15;Kx(i,e)&&(e.boost=55),e.impact=Math.max(0,e.impact-1),e.boost=Math.max(0,e.boost-1),e.steer+=(n-e.steer)*(n?.136:.215);let l=(r?11.8:0)-(s?22:0)+(e.boost?8:0)-(o?4.8+.018*e.speed*e.speed:.8+.0039*e.speed*e.speed);e.speed=nt(e.speed+l*gt,0,e.boost?62:56);let c=e.steer*Math.min(1.68,e.speed*.14)*(o?.8:1),d=e.speed*Math.cos(e.slip)*gt/nt(1-a.k*e.offset,.6,1.4);if(e.slip=nt(e.slip+c*gt-a.k*d,-1.15,1.15),e.slip*=1-(n?.012:.031),e.offset+=Math.sin(e.slip)*e.speed*gt,Math.abs(e.offset)>8.15){let h=Math.sign(e.offset);e.offset=h*8.15,e.slip=-h*.19,e.steer=0,e.impact||(e.speed*=.68,e.bumps++),e.impact=16}e.d+=d,e.tick++,e.wheels+=e.speed*gt,e.d/i.length>=(e.splits.length+1)/3&&e.splits.push(e.tick),e.d>=i.length*ir?(e.end="finish",e.d=i.length*ir):e.tick>=sr&&(e.end="time")}function xi(i,e,t=0,n=1){let s=xe(i,e.d),r=xe(i,e.d+Math.max(3,e.speed*.155)),a=t+(Math.abs(t)<.1?nt(r.k*54,-1,1):0),o=51*n;for(let d=0;d<104;d+=7){let h=Math.abs(xe(i,e.d+d).k),u=Math.min(Math.sqrt(27/Math.max(1e-4,h)),1.36/Math.max(1e-4,h));o=Math.min(o,Math.sqrt((u*n)**2+31*d))}let c=((a-e.offset)*.075-e.slip)*7.7+(.38*s.k+.62*r.k)*e.speed;return(e.speed>o+1?2:e.speed<o?1:0)|(c>.42?8:c<-.42?4:0)}function sh(i,e){if(typeof e!="string"||e.length>sr||!/^[a-f0-9]+$/.test(e))throw Error("invalid recording");let t=Ya(i),n=ni();for(let s of e){if(n.end)throw Error("trailing inputs");gi(t,n,parseInt(s,16))}if(n.end!=="finish")throw Error("incomplete");return n}function It(i){let e=Math.floor(i*100/60);return Math.floor(e/6e3)+":"+String(Math.floor(e/100)%60).padStart(2,"0")+"."+String(e%100).padStart(2,"0")}/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var im=0,Xh=1,sm=2;var wr=1,rm=2,_a=3,Kn=0,un=1,mt=2,Tr=0,Ma=1,Zn=2,qh=3,$h=4,am=5;var Ar=100,om=101,lm=102,cm=103,dm=104,hm=200,um=201,fm=202,pm=203,Yh=204,jh=205,mm=206,gm=207,xm=208,ym=209,vm=210,bm=211,_m=212,Mm=213,Sm=214,tc=0,nc=1,ic=2,aa=3,sc=4,rc=5,ac=6,oc=7,Lc=0,wm=1,Tm=2,Bi=0,Kh=1,Zh=2,Jh=3,Qh=4,eu=5,tu=6,nu=7,Nh="attached",Am="detached",iu=300,Er=301,Sa=302,wa=303,Nc=304,vn=1e3,si=1001,oa=1002,jt=1003,Dc=1004;var Rr=1005;var Ut=1006,Ta=1007;var Bn=1008;var zn=1009,su=1010,ru=1011,Aa=1012,kc=1013,Si=1014,Jn=1015,wi=1016,Uc=1017,Fc=1018,Cr=1020,au=35902,ou=35899,lu=1021,cu=1022,oi=1023,cs=1026,vs=1027,Oc=1028,Bc=1029,Gs=1030,zc=1031;var Gc=1033,Bo=33776,zo=33777,Go=33778,Ho=33779,Hc=35840,Vc=35841,Wc=35842,Xc=35843,qc=36196,$c=37492,Yc=37496,jc=37488,Kc=37489,Vo=37490,Zc=37491,Jc=37808,Qc=37809,ed=37810,td=37811,nd=37812,id=37813,sd=37814,rd=37815,ad=37816,od=37817,ld=37818,cd=37819,dd=37820,hd=37821,ud=36492,fd=36494,pd=36495,md=36283,gd=36284,Wo=36285,xd=36286;var hr=2300,ur=2301,Ql=2302,Dh=2303,kh=2400,Uh=2401,Fh=2402,Em=2500;var du=0,Xo=1,Ea=2,Rm=3200;var qo=0,Cm=1,Ti="",Wt="srgb",Pn="srgb-linear",uo="linear",Tt="srgb";var ec=7680;var Pm=519,Im=512,Lm=513,Nm=514,hu=515,Dm=516,km=517,uu=518,fu=519,pu=35044,mu=35048;var gu="300 es",ri=2e3,la=2001;function Zx(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Jx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ca(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Um(){let i=ca("canvas");return i.style.display="block",i}var up={},da=null;function fo(...i){let e="THREE."+i.shift();da?da("log",e,...i):console.log(e,...i)}function Fm(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ge(...i){i=Fm(i);let e="THREE."+i.shift();if(da)da("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ye(...i){i=Fm(i);let e="THREE."+i.shift();if(da)da("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function dr(...i){let e=i.join(" ");e in up||(up[e]=!0,Ge(...i))}function Om(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Bm={[tc]:tc,[ic]:ac,[sc]:sc,[aa]:rc,[nc]:nc,[ac]:ic,[oc]:oc,[rc]:aa},Di=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},xn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],fp=1234567,oo=Math.PI/180,fr=180/Math.PI;function zi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(xn[i&255]+xn[i>>8&255]+xn[i>>16&255]+xn[i>>24&255]+"-"+xn[e&255]+xn[e>>8&255]+"-"+xn[e>>16&15|64]+xn[e>>24&255]+"-"+xn[t&63|128]+xn[t>>8&255]+"-"+xn[t>>16&255]+xn[t>>24&255]+xn[n&255]+xn[n>>8&255]+xn[n>>16&255]+xn[n>>24&255]).toLowerCase()}function ot(i,e,t){return Math.max(e,Math.min(t,i))}function xu(i,e){return(i%e+e)%e}function Qx(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function e1(i,e,t){return i!==e?(t-i)/(e-i):0}function lo(i,e,t){return(1-t)*i+t*e}function t1(i,e,t,n){return lo(i,e,1-Math.exp(-t*n))}function n1(i,e=1){return e-Math.abs(xu(i,e*2)-e)}function i1(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function s1(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function r1(i,e){return i+Math.floor(Math.random()*(e-i+1))}function a1(i,e){return i+Math.random()*(e-i)}function o1(i){return i*(.5-Math.random())}function l1(i){i!==void 0&&(fp=i);let e=fp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function c1(i){return i*oo}function d1(i){return i*fr}function h1(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function u1(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function yu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function f1(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),d=a((e+n)/2),h=r((e-n)/2),u=a((e-n)/2),f=r((n-e)/2),p=a((n-e)/2);switch(s){case"XYX":i.set(o*d,l*h,l*u,o*c);break;case"YZY":i.set(l*u,o*d,l*h,o*c);break;case"ZXZ":i.set(l*h,l*u,o*d,o*c);break;case"XZX":i.set(o*d,l*p,l*f,o*c);break;case"YXY":i.set(l*f,o*d,l*p,o*c);break;case"ZYZ":i.set(l*p,l*f,o*d,o*c);break;default:Ge("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function yd(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function vu(i,e){if(e.constructor===Float32Array)return i;let t=yd(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function bu(i,e){if(e.constructor===Float32Array)return i;let t=yd(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var vd={DEG2RAD:oo,RAD2DEG:fr,generateUUID:zi,clamp:ot,euclideanModulo:xu,mapLinear:Qx,inverseLerp:e1,lerp:lo,damp:t1,pingpong:n1,smoothstep:i1,smootherstep:s1,randInt:r1,randFloat:a1,randFloatSpread:o1,seededRandom:l1,degToRad:c1,radToDeg:d1,isPowerOfTwo:h1,ceilPowerOfTwo:u1,floorPowerOfTwo:yu,setQuaternionFromProperEuler:f1,normalize:bu,denormalize:vu},Ne=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ot(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},In=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],d=n[s+2],h=n[s+3],u=r[a+0],f=r[a+1],p=r[a+2],x=r[a+3];if(h!==x||l!==u||c!==f||d!==p){let g=l*u+c*f+d*p+h*x;g<0&&(u=-u,f=-f,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let b=Math.acos(g),y=Math.sin(b);m=Math.sin(m*b)/y,o=Math.sin(o*b)/y,l=l*m+u*o,c=c*m+f*o,d=d*m+p*o,h=h*m+x*o}else{l=l*m+u*o,c=c*m+f*o,d=d*m+p*o,h=h*m+x*o;let b=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=b,c*=b,d*=b,h*=b}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],d=n[s+3],h=r[a],u=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+d*h+l*f-c*u,e[t+1]=l*p+d*u+c*h-o*f,e[t+2]=c*p+d*f+o*u-l*h,e[t+3]=d*p-o*h-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),d=o(s/2),h=o(r/2),u=l(n/2),f=l(s/2),p=l(r/2);switch(a){case"XYZ":this._x=u*d*h+c*f*p,this._y=c*f*h-u*d*p,this._z=c*d*p+u*f*h,this._w=c*d*h-u*f*p;break;case"YXZ":this._x=u*d*h+c*f*p,this._y=c*f*h-u*d*p,this._z=c*d*p-u*f*h,this._w=c*d*h+u*f*p;break;case"ZXY":this._x=u*d*h-c*f*p,this._y=c*f*h+u*d*p,this._z=c*d*p+u*f*h,this._w=c*d*h-u*f*p;break;case"ZYX":this._x=u*d*h-c*f*p,this._y=c*f*h+u*d*p,this._z=c*d*p-u*f*h,this._w=c*d*h+u*f*p;break;case"YZX":this._x=u*d*h+c*f*p,this._y=c*f*h+u*d*p,this._z=c*d*p-u*f*h,this._w=c*d*h-u*f*p;break;case"XZY":this._x=u*d*h-c*f*p,this._y=c*f*h-u*d*p,this._z=c*d*p+u*f*h,this._w=c*d*h+u*f*p;break;default:Ge("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],u=n+o+h;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-l)*f,this._y=(r-c)*f,this._z=(a-s)*f}else if(n>o&&n>h){let f=2*Math.sqrt(1+n-o-h);this._w=(d-l)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+c)/f}else if(o>h){let f=2*Math.sqrt(1+o-n-h);this._w=(r-c)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(l+d)/f}else{let f=2*Math.sqrt(1+h-n-o);this._w=(a-s)/f,this._x=(r+c)/f,this._y=(l+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=n*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-n*c,this._z=r*d+a*c+n*l-s*o,this._w=a*d-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(pp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(pp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),d=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+l*c+a*h-o*d,this.y=n+l*d+o*c-r*h,this.z=s+l*h+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return rh.copy(this).projectOnVector(e),this.sub(rh)}reflect(e){return this.sub(rh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ot(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},rh=new k,pp=new In,Ke=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=n,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],d=n[4],h=n[7],u=n[2],f=n[5],p=n[8],x=s[0],g=s[3],m=s[6],b=s[1],y=s[4],v=s[7],M=s[2],w=s[5],_=s[8];return r[0]=a*x+o*b+l*M,r[3]=a*g+o*y+l*w,r[6]=a*m+o*v+l*_,r[1]=c*x+d*b+h*M,r[4]=c*g+d*y+h*w,r[7]=c*m+d*v+h*_,r[2]=u*x+f*b+p*M,r[5]=u*g+f*y+p*w,r[8]=u*m+f*v+p*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-n*r*d+n*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*a-o*c,u=o*l-d*r,f=c*r-a*l,p=t*h+n*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return e[0]=h*x,e[1]=(s*c-d*n)*x,e[2]=(o*n-s*a)*x,e[3]=u*x,e[4]=(d*t-s*l)*x,e[5]=(s*r-o*t)*x,e[6]=f*x,e[7]=(n*l-c*t)*x,e[8]=(a*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return dr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ah.makeScale(e,t)),this}rotate(e){return dr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ah.makeRotation(-e)),this}translate(e,t){return dr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ah.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ah=new Ke,mp=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gp=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function p1(){let i={enabled:!0,workingColorSpace:Pn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Tt&&(s.r=ls(s.r),s.g=ls(s.g),s.b=ls(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Tt&&(s.r=ra(s.r),s.g=ra(s.g),s.b=ra(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ti?uo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Pn]:{primaries:e,whitePoint:n,transfer:uo,toXYZ:mp,fromXYZ:gp,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Wt},outputColorSpaceConfig:{drawingBufferColorSpace:Wt}},[Wt]:{primaries:e,whitePoint:n,transfer:Tt,toXYZ:mp,fromXYZ:gp,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Wt}}}),i}var at=p1();function ls(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ra(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Gr,lc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Gr===void 0&&(Gr=ca("canvas")),Gr.width=e.width,Gr.height=e.height;let s=Gr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Gr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ca("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ls(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ls(t[n]/255)*255):t[n]=ls(t[n]);return{data:t,width:e.width,height:e.height}}else return Ge("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},m1=0,ha=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:m1++}),this.uuid=zi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(oh(s[a].image)):r.push(oh(s[a]))}else r=oh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function oh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?lc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ge("Texture: Unable to serialize Texture."),{})}var g1=0,lh=new k,en=class i extends Di{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=si,s=si,r=Ut,a=Bn,o=oi,l=zn,c=i.DEFAULT_ANISOTROPY,d=Ti){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:g1++}),this.uuid=zi(),this.name="",this.source=new ha(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ne(0,0),this.repeat=new Ne(1,1),this.center=new Ne(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(lh).x}get height(){return this.source.getSize(lh).y}get depth(){return this.source.getSize(lh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ge(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ge(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==iu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case vn:e.x=e.x-Math.floor(e.x);break;case si:e.x=e.x<0?0:1;break;case oa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case vn:e.y=e.y-Math.floor(e.y);break;case si:e.y=e.y<0?0:1;break;case oa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=iu;en.DEFAULT_ANISOTROPY=1;var Et=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],d=l[4],h=l[8],u=l[1],f=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(d-u)<.01&&Math.abs(h-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,v=(f+1)/2,M=(m+1)/2,w=(d+u)/4,_=(h+x)/4,S=(p+g)/4;return y>v&&y>M?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=w/n,r=_/n):v>M?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=w/s,r=S/s):M<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),n=_/r,s=S/r),this.set(n,s,r,t),this}let b=Math.sqrt((g-p)*(g-p)+(h-x)*(h-x)+(u-d)*(u-d));return Math.abs(b)<.001&&(b=1),this.x=(g-p)/b,this.y=(h-x)/b,this.z=(u-d)/b,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this.w=ot(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this.w=ot(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},cc=class extends Di{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ut,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Et(0,0,e,t),this.scissorTest=!1,this.viewport=new Et(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new en({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Ut,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ha(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ln=class extends cc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},po=class extends en{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=jt,this.minFilter=jt,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var dc=class extends en{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=jt,this.minFilter=jt,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Qe=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,l,c,d,h,u,f,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,d,h,u,f,p,x,g)}set(e,t,n,s,r,a,o,l,c,d,h,u,f,p,x,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=d,m[10]=h,m[14]=u,m[3]=f,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Hr.setFromMatrixColumn(e,0).length(),r=1/Hr.setFromMatrixColumn(e,1).length(),a=1/Hr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let u=a*d,f=a*h,p=o*d,x=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=f+p*c,t[5]=u-x*c,t[9]=-o*l,t[2]=x-u*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*d,f=l*h,p=c*d,x=c*h;t[0]=u+x*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=f*o-p,t[6]=x+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*d,f=l*h,p=c*d,x=c*h;t[0]=u-x*o,t[4]=-a*h,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*d,t[9]=x-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*d,f=a*h,p=o*d,x=o*h;t[0]=l*d,t[4]=p*c-f,t[8]=u*c+x,t[1]=l*h,t[5]=x*c+u,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,f=a*c,p=o*l,x=o*c;t[0]=l*d,t[4]=x-u*h,t[8]=p*h+f,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=f*h+p,t[10]=u-x*h}else if(e.order==="XZY"){let u=a*l,f=a*c,p=o*l,x=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=u*h+x,t[5]=a*d,t[9]=f*h-p,t[2]=p*h-f,t[6]=o*d,t[10]=x*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(x1,e,y1)}lookAt(e,t,n){let s=this.elements;return qn.subVectors(e,t),qn.lengthSq()===0&&(qn.z=1),qn.normalize(),Is.crossVectors(n,qn),Is.lengthSq()===0&&(Math.abs(n.z)===1?qn.x+=1e-4:qn.z+=1e-4,qn.normalize(),Is.crossVectors(n,qn)),Is.normalize(),Tl.crossVectors(qn,Is),s[0]=Is.x,s[4]=Tl.x,s[8]=qn.x,s[1]=Is.y,s[5]=Tl.y,s[9]=qn.y,s[2]=Is.z,s[6]=Tl.z,s[10]=qn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],d=n[1],h=n[5],u=n[9],f=n[13],p=n[2],x=n[6],g=n[10],m=n[14],b=n[3],y=n[7],v=n[11],M=n[15],w=s[0],_=s[4],S=s[8],I=s[12],P=s[1],R=s[5],D=s[9],V=s[13],N=s[2],X=s[6],W=s[10],U=s[14],ne=s[3],O=s[7],z=s[11],q=s[15];return r[0]=a*w+o*P+l*N+c*ne,r[4]=a*_+o*R+l*X+c*O,r[8]=a*S+o*D+l*W+c*z,r[12]=a*I+o*V+l*U+c*q,r[1]=d*w+h*P+u*N+f*ne,r[5]=d*_+h*R+u*X+f*O,r[9]=d*S+h*D+u*W+f*z,r[13]=d*I+h*V+u*U+f*q,r[2]=p*w+x*P+g*N+m*ne,r[6]=p*_+x*R+g*X+m*O,r[10]=p*S+x*D+g*W+m*z,r[14]=p*I+x*V+g*U+m*q,r[3]=b*w+y*P+v*N+M*ne,r[7]=b*_+y*R+v*X+M*O,r[11]=b*S+y*D+v*W+M*z,r[15]=b*I+y*V+v*U+M*q,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],u=e[10],f=e[14],p=e[3],x=e[7],g=e[11],m=e[15],b=l*f-c*u,y=o*f-c*h,v=o*u-l*h,M=a*f-c*d,w=a*u-l*d,_=a*h-o*d;return t*(x*b-g*y+m*v)-n*(p*b-g*M+m*w)+s*(p*y-x*M+m*_)-r*(p*v-x*w+g*_)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],d=e[10];return t*(a*d-o*c)-n*(r*d-o*l)+s*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],u=e[10],f=e[11],p=e[12],x=e[13],g=e[14],m=e[15],b=t*o-n*a,y=t*l-s*a,v=t*c-r*a,M=n*l-s*o,w=n*c-r*o,_=s*c-r*l,S=d*x-h*p,I=d*g-u*p,P=d*m-f*p,R=h*g-u*x,D=h*m-f*x,V=u*m-f*g,N=b*V-y*D+v*R+M*P-w*I+_*S;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let X=1/N;return e[0]=(o*V-l*D+c*R)*X,e[1]=(s*D-n*V-r*R)*X,e[2]=(x*_-g*w+m*M)*X,e[3]=(u*w-h*_-f*M)*X,e[4]=(l*P-a*V-c*I)*X,e[5]=(t*V-s*P+r*I)*X,e[6]=(g*v-p*_-m*y)*X,e[7]=(d*_-u*v+f*y)*X,e[8]=(a*D-o*P+c*S)*X,e[9]=(n*P-t*D-r*S)*X,e[10]=(p*w-x*v+m*b)*X,e[11]=(h*v-d*w-f*b)*X,e[12]=(o*I-a*R-l*S)*X,e[13]=(t*R-n*I+s*S)*X,e[14]=(x*y-p*M-g*b)*X,e[15]=(d*M-h*y+u*b)*X,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+n,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,h=o+o,u=r*c,f=r*d,p=r*h,x=a*d,g=a*h,m=o*h,b=l*c,y=l*d,v=l*h,M=n.x,w=n.y,_=n.z;return s[0]=(1-(x+m))*M,s[1]=(f+v)*M,s[2]=(p-y)*M,s[3]=0,s[4]=(f-v)*w,s[5]=(1-(u+m))*w,s[6]=(g+b)*w,s[7]=0,s[8]=(p+y)*_,s[9]=(g-b)*_,s[10]=(1-(u+x))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Hr.set(s[0],s[1],s[2]).length(),o=Hr.set(s[4],s[5],s[6]).length(),l=Hr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),yi.copy(this);let c=1/a,d=1/o,h=1/l;return yi.elements[0]*=c,yi.elements[1]*=c,yi.elements[2]*=c,yi.elements[4]*=d,yi.elements[5]*=d,yi.elements[6]*=d,yi.elements[8]*=h,yi.elements[9]*=h,yi.elements[10]*=h,t.setFromRotationMatrix(yi),n.x=a,n.y=o,n.z=l,this}makePerspective(e,t,n,s,r,a,o=ri,l=!1){let c=this.elements,d=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===ri)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===la)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=ri,l=!1){let c=this.elements,d=2/(t-e),h=2/(n-s),u=-(t+e)/(t-e),f=-(n+s)/(n-s),p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===ri)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===la)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Hr=new k,yi=new Qe,x1=new k(0,0,0),y1=new k(1,1,1),Is=new k,Tl=new k,qn=new k,xp=new Qe,yp=new In,ki=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],h=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ot(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:Ge("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return xp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(xp,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return yp.setFromEuler(this),this.setFromQuaternion(yp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ki.DEFAULT_ORDER="XYZ";var mo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},v1=0,vp=new k,Vr=new In,ts=new Qe,Al=new k,ja=new k,b1=new k,_1=new In,bp=new k(1,0,0),_p=new k(0,1,0),Mp=new k(0,0,1),Sp={type:"added"},M1={type:"removed"},Wr={type:"childadded",child:null},ch={type:"childremoved",child:null},wt=class i extends Di{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:v1++}),this.uuid=zi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new k,t=new ki,n=new In,s=new k(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Qe},normalMatrix:{value:new Ke}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new mo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.multiply(Vr),this}rotateOnWorldAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.premultiply(Vr),this}rotateX(e){return this.rotateOnAxis(bp,e)}rotateY(e){return this.rotateOnAxis(_p,e)}rotateZ(e){return this.rotateOnAxis(Mp,e)}translateOnAxis(e,t){return vp.copy(e).applyQuaternion(this.quaternion),this.position.add(vp.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(bp,e)}translateY(e){return this.translateOnAxis(_p,e)}translateZ(e){return this.translateOnAxis(Mp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ts.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Al.copy(e):Al.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ja.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ts.lookAt(ja,Al,this.up):ts.lookAt(Al,ja,this.up),this.quaternion.setFromRotationMatrix(ts),s&&(ts.extractRotation(s.matrixWorld),Vr.setFromRotationMatrix(ts),this.quaternion.premultiply(Vr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ye("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Sp),Wr.child=e,this.dispatchEvent(Wr),Wr.child=null):Ye("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(M1),ch.child=e,this.dispatchEvent(ch),ch.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ts.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ts.multiply(e.parent.matrixWorld)),e.applyMatrix4(ts),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Sp),Wr.child=e,this.dispatchEvent(Wr),Wr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ja,e,b1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ja,_1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),h=a(e.shapes),u=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let l=[];for(let c in o){let d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};wt.DEFAULT_UP=new k(0,1,0);wt.DEFAULT_MATRIX_AUTO_UPDATE=!0;wt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Rt=class extends wt{constructor(){super(),this.isGroup=!0,this.type="Group"}},S1={type:"move"},ua=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Rt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Rt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Rt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let x of e.hand.values()){let g=t.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&u>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(S1)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Rt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},zm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ls={h:0,s:0,l:0},El={h:0,s:0,l:0};function dh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Re=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Wt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,at.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=at.workingColorSpace){return this.r=e,this.g=t,this.b=n,at.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=at.workingColorSpace){if(e=xu(e,1),t=ot(t,0,1),n=ot(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=dh(a,r,e+1/3),this.g=dh(a,r,e),this.b=dh(a,r,e-1/3)}return at.colorSpaceToWorking(this,s),this}setStyle(e,t=Wt){function n(r){r!==void 0&&parseFloat(r)<1&&Ge("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ge("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ge("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Wt){let n=zm[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ge("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ls(e.r),this.g=ls(e.g),this.b=ls(e.b),this}copyLinearToSRGB(e){return this.r=ra(e.r),this.g=ra(e.g),this.b=ra(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Wt){return at.workingToColorSpace(yn.copy(this),e),Math.round(ot(yn.r*255,0,255))*65536+Math.round(ot(yn.g*255,0,255))*256+Math.round(ot(yn.b*255,0,255))}getHexString(e=Wt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=at.workingColorSpace){at.workingToColorSpace(yn.copy(this),t);let n=yn.r,s=yn.g,r=yn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,d=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=d<=.5?h/(a+o):h/(2-a-o),a){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=at.workingColorSpace){return at.workingToColorSpace(yn.copy(this),t),e.r=yn.r,e.g=yn.g,e.b=yn.b,e}getStyle(e=Wt){at.workingToColorSpace(yn.copy(this),e);let t=yn.r,n=yn.g,s=yn.b;return e!==Wt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Ls),this.setHSL(Ls.h+e,Ls.s+t,Ls.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ls),e.getHSL(El);let n=lo(Ls.h,El.h,t),s=lo(Ls.s,El.s,t),r=lo(Ls.l,El.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},yn=new Re;Re.NAMES=zm;var go=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Re(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var pr=class extends wt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ki,this.environmentIntensity=1,this.environmentRotation=new ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},vi=new k,ns=new k,hh=new k,is=new k,Xr=new k,qr=new k,wp=new k,uh=new k,fh=new k,ph=new k,mh=new Et,gh=new Et,xh=new Et,os=class i{constructor(e=new k,t=new k,n=new k){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),vi.subVectors(e,t),s.cross(vi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){vi.subVectors(s,t),ns.subVectors(n,t),hh.subVectors(e,t);let a=vi.dot(vi),o=vi.dot(ns),l=vi.dot(hh),c=ns.dot(ns),d=ns.dot(hh),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let u=1/h,f=(c*l-o*d)*u,p=(a*d-o*l)*u;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,is)===null?!1:is.x>=0&&is.y>=0&&is.x+is.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,is)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,is.x),l.addScaledVector(a,is.y),l.addScaledVector(o,is.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return mh.setScalar(0),gh.setScalar(0),xh.setScalar(0),mh.fromBufferAttribute(e,t),gh.fromBufferAttribute(e,n),xh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(mh,r.x),a.addScaledVector(gh,r.y),a.addScaledVector(xh,r.z),a}static isFrontFacing(e,t,n,s){return vi.subVectors(n,t),ns.subVectors(e,t),vi.cross(ns).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vi.subVectors(this.c,this.b),ns.subVectors(this.a,this.b),vi.cross(ns).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Xr.subVectors(s,n),qr.subVectors(r,n),uh.subVectors(e,n);let l=Xr.dot(uh),c=qr.dot(uh);if(l<=0&&c<=0)return t.copy(n);fh.subVectors(e,s);let d=Xr.dot(fh),h=qr.dot(fh);if(d>=0&&h<=d)return t.copy(s);let u=l*h-d*c;if(u<=0&&l>=0&&d<=0&&l-d>0)return a=l/(l-d),t.copy(n).addScaledVector(Xr,a);ph.subVectors(e,r);let f=Xr.dot(ph),p=qr.dot(ph);if(p>=0&&f<=p)return t.copy(r);let x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(qr,o);let g=d*p-f*h;if(g<=0&&h-d>=0&&f-p>=0)return wp.subVectors(r,s),o=(h-d)/(h-d+(f-p)),t.copy(s).addScaledVector(wp,o);let m=1/(g+x+u);return a=x*m,o=u*m,t.copy(n).addScaledVector(Xr,a).addScaledVector(qr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Yn=class{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(bi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(bi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=bi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,bi):bi.fromBufferAttribute(r,a),bi.applyMatrix4(e.matrixWorld),this.expandByPoint(bi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Rl.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Rl.copy(n.boundingBox)),Rl.applyMatrix4(e.matrixWorld),this.union(Rl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,bi),bi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ka),Cl.subVectors(this.max,Ka),$r.subVectors(e.a,Ka),Yr.subVectors(e.b,Ka),jr.subVectors(e.c,Ka),Ns.subVectors(Yr,$r),Ds.subVectors(jr,Yr),ar.subVectors($r,jr);let t=[0,-Ns.z,Ns.y,0,-Ds.z,Ds.y,0,-ar.z,ar.y,Ns.z,0,-Ns.x,Ds.z,0,-Ds.x,ar.z,0,-ar.x,-Ns.y,Ns.x,0,-Ds.y,Ds.x,0,-ar.y,ar.x,0];return!yh(t,$r,Yr,jr,Cl)||(t=[1,0,0,0,1,0,0,0,1],!yh(t,$r,Yr,jr,Cl))?!1:(Pl.crossVectors(Ns,Ds),t=[Pl.x,Pl.y,Pl.z],yh(t,$r,Yr,jr,Cl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,bi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(bi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ss[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ss[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ss[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ss[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ss[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ss[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ss[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ss[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ss),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ss=[new k,new k,new k,new k,new k,new k,new k,new k],bi=new k,Rl=new Yn,$r=new k,Yr=new k,jr=new k,Ns=new k,Ds=new k,ar=new k,Ka=new k,Cl=new k,Pl=new k,or=new k;function yh(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){or.fromArray(i,r);let o=s.x*Math.abs(or.x)+s.y*Math.abs(or.y)+s.z*Math.abs(or.z),l=e.dot(or),c=t.dot(or),d=n.dot(or);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}var Zt=new k,Il=new Ne,w1=0,Xt=class extends Di{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:w1++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=pu,this.updateRanges=[],this.gpuType=Jn,this.version=0,this._normalizationScale=e!==void 0?yd(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Il.fromBufferAttribute(this,t),Il.applyMatrix3(e),this.setXY(t,Il.x,Il.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.applyMatrix3(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.applyMatrix4(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.applyNormalMatrix(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Zt.fromBufferAttribute(this,t),Zt.transformDirection(e),this.setXYZ(t,Zt.x,Zt.y,Zt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):vu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):bu(e,this.array)}};var xo=class extends Xt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var yo=class extends Xt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var qe=class extends Xt{constructor(e,t,n){super(new Float32Array(e),t,n)}},T1=new Yn,Za=new k,vh=new k,Un=class{constructor(e=new k,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):T1.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Za.subVectors(e,this.center);let t=Za.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Za,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(vh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Za.copy(e.center).add(vh)),this.expandByPoint(Za.copy(e.center).sub(vh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},A1=0,ii=new Qe,bh=new wt,Kr=new k,$n=new Yn,Ja=new Yn,on=new k,xt=class i extends Di{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:A1++}),this.uuid=zi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Zx(e)?yo:xo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ke().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ii.makeRotationFromQuaternion(e),this.applyMatrix4(ii),this}rotateX(e){return ii.makeRotationX(e),this.applyMatrix4(ii),this}rotateY(e){return ii.makeRotationY(e),this.applyMatrix4(ii),this}rotateZ(e){return ii.makeRotationZ(e),this.applyMatrix4(ii),this}translate(e,t,n){return ii.makeTranslation(e,t,n),this.applyMatrix4(ii),this}scale(e,t,n){return ii.makeScale(e,t,n),this.applyMatrix4(ii),this}lookAt(e){return bh.lookAt(e),bh.updateMatrix(),this.applyMatrix4(bh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Kr).negate(),this.translate(Kr.x,Kr.y,Kr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new qe(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ge("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Yn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];$n.setFromBufferAttribute(r),this.morphTargetsRelative?(on.addVectors(this.boundingBox.min,$n.min),this.boundingBox.expandByPoint(on),on.addVectors(this.boundingBox.max,$n.max),this.boundingBox.expandByPoint(on)):(this.boundingBox.expandByPoint($n.min),this.boundingBox.expandByPoint($n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ye('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Un);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ye("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(e){let n=this.boundingSphere.center;if($n.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Ja.setFromBufferAttribute(o),this.morphTargetsRelative?(on.addVectors($n.min,Ja.min),$n.expandByPoint(on),on.addVectors($n.max,Ja.max),$n.expandByPoint(on)):($n.expandByPoint(Ja.min),$n.expandByPoint(Ja.max))}$n.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)on.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(on));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)on.fromBufferAttribute(o,c),l&&(Kr.fromBufferAttribute(e,c),on.add(Kr)),s=Math.max(s,n.distanceToSquared(on))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ye('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ye("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Xt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new k,l[I]=new k;let d=new k,h=new k,u=new k,f=new Ne,p=new Ne,x=new Ne,g=new k,m=new k;function b(I,P,R){c[I]=c[P]=c[R]=1,d.fromBufferAttribute(n,I),h.fromBufferAttribute(n,P),u.fromBufferAttribute(n,R),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,P),x.fromBufferAttribute(r,R),h.sub(d),u.sub(d),p.sub(f),x.sub(f);let D=1/(p.x*x.y-x.x*p.y);isFinite(D)&&(g.copy(h).multiplyScalar(x.y).addScaledVector(u,-p.y).multiplyScalar(D),m.copy(u).multiplyScalar(p.x).addScaledVector(h,-x.x).multiplyScalar(D),o[I].add(g),o[P].add(g),o[R].add(g),l[I].add(m),l[P].add(m),l[R].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:e.count}]);for(let I=0,P=y.length;I<P;++I){let R=y[I],D=R.start,V=R.count;for(let N=D,X=D+V;N<X;N+=3)b(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let v=new k,M=new k,w=new k,_=new k;function S(I){w.fromBufferAttribute(s,I),_.copy(w);let P=o[I];v.copy(P),v.sub(w.multiplyScalar(w.dot(P))).normalize(),M.crossVectors(_,P);let D=M.dot(l[I])<0?-1:1;a.setXYZW(I,v.x,v.y,v.z,D)}for(let I=0,P=n.count;I<P;++I)c[I]&&S(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Xt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new k,r=new k,a=new k,o=new k,l=new k,c=new k,d=new k,h=new k;if(e)for(let u=0,f=e.count;u<f;u+=3){let p=e.getX(u+0),x=e.getX(u+1),g=e.getX(u+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,g),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(d),l.add(d),c.add(d),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)on.fromBufferAttribute(e,t),on.normalize(),e.setXYZ(t,on.x,on.y,on.z)}toNonIndexed(){function e(o,l){let c=o.array,d=o.itemSize,h=o.normalized,u=new c.constructor(l.length*d),f=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*d;for(let m=0;m<d;m++)u[p++]=c[f++]}return new Xt(u,d,h)}if(this.index===null)return Ge("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,n);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let d=0,h=c.length;d<h;d++){let u=c[d],f=e(u,n);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,u=c.length;h<u;h++){let f=c[h];d.push(f.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],h=r[c];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,d=a.length;c<d;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},mr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=pu,this.updateRanges=[],this.version=0,this.uuid=zi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Tp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Tp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Tp(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=zi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Cn=new k,Fs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?yd(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.applyMatrix4(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.applyNormalMatrix(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.transformDirection(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){fo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Xt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){fo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):vu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):bu(e,this.data.array)}},_h=new k,E1=new k,R1=new Ke,_i=class{constructor(e=new k(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=_h.subVectors(n,t).cross(E1.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(_h),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||R1.getNormalMatrix(e),s=this.coplanarPoint(_h).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},C1=0,bn=class extends Di{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:C1++}),this.uuid=zi(),this.name="",this.type="Material",this.blending=Ma,this.side=Kn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Yh,this.blendDst=jh,this.blendEquation=Ar,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Re(0,0,0),this.blendAlpha=0,this.depthFunc=aa,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pm,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ec,this.stencilZFail=ec,this.stencilZPass=ec,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ge(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ge(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Re().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new _i().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ne().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ne().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},ds=class extends bn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Re(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Zr,Qa=new k,Jr=new k,Qr=new k,ea=new Ne,eo=new Ne,Gm=new Qe,Ll=new k,to=new k,Nl=new k,Ap=new Ne,Mh=new Ne,Ep=new Ne,gr=class extends wt{constructor(e=new ds){if(super(),this.isSprite=!0,this.type="Sprite",Zr===void 0){Zr=new xt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new mr(t,5);Zr.setIndex([0,1,2,0,2,3]),Zr.setAttribute("position",new Fs(n,3,0,!1)),Zr.setAttribute("uv",new Fs(n,2,3,!1))}this.geometry=Zr,this.material=e,this.center=new Ne(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ye('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Jr.setFromMatrixScale(this.matrixWorld),Gm.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Qr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Jr.multiplyScalar(-Qr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Dl(Ll.set(-.5,-.5,0),Qr,a,Jr,s,r),Dl(to.set(.5,-.5,0),Qr,a,Jr,s,r),Dl(Nl.set(.5,.5,0),Qr,a,Jr,s,r),Ap.set(0,0),Mh.set(1,0),Ep.set(1,1);let o=e.ray.intersectTriangle(Ll,to,Nl,!1,Qa);if(o===null&&(Dl(to.set(-.5,.5,0),Qr,a,Jr,s,r),Mh.set(0,1),o=e.ray.intersectTriangle(Ll,Nl,to,!1,Qa),o===null))return;let l=e.ray.origin.distanceTo(Qa);l<e.near||l>e.far||t.push({distance:l,point:Qa.clone(),uv:os.getInterpolation(Qa,Ll,to,Nl,Ap,Mh,Ep,new Ne),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function Dl(i,e,t,n,s,r){ea.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(eo.x=r*ea.x-s*ea.y,eo.y=s*ea.x+r*ea.y):eo.copy(ea),i.copy(e),i.x+=eo.x,i.y+=eo.y,i.applyMatrix4(Gm)}var rs=new k,Sh=new k,kl=new k,Ul=new k,xr=class{constructor(e=new k,t=new k(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,rs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=rs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(rs.copy(this.origin).addScaledVector(this.direction,t),rs.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Sh.copy(e).add(t).multiplyScalar(.5),kl.copy(t).sub(e).normalize(),Ul.copy(this.origin).sub(Sh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(kl),o=Ul.dot(this.direction),l=-Ul.dot(kl),c=Ul.lengthSq(),d=Math.abs(1-a*a),h,u,f,p;if(d>0)if(h=a*l-o,u=a*o-l,p=r*d,h>=0)if(u>=-p)if(u<=p){let x=1/d;h*=x,u*=x,f=h*(h+a*u+2*o)+u*(a*h+u+2*l)+c}else u=r,h=Math.max(0,-(a*u+o)),f=-h*h+u*(u+2*l)+c;else u=-r,h=Math.max(0,-(a*u+o)),f=-h*h+u*(u+2*l)+c;else u<=-p?(h=Math.max(0,-(-a*r+o)),u=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+u*(u+2*l)+c):u<=p?(h=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(h=Math.max(0,-(a*r+o)),u=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+u*(u+2*l)+c);else u=a>0?-r:r,h=Math.max(0,-(a*u+o)),f=-h*h+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Sh).addScaledVector(kl,u),f}intersectSphere(e,t){if(e.radius<0)return null;rs.subVectors(e.center,this.origin);let n=rs.dot(this.direction),s=rs.dot(rs)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-u.z)*h,l=(e.max.z-u.z)*h):(o=(e.max.z-u.z)*h,l=(e.min.z-u.z)*h),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,rs)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,d=o.z,h=e.x-a.x,u=e.y-a.y,f=e.z-a.z,p=t.x-a.x,x=t.y-a.y,g=t.z-a.z,m=n.x-a.x,b=n.y-a.y,y=n.z-a.z,v=Math.abs(l),M=Math.abs(c),w=Math.abs(d),_,S,I,P,R,D,V,N,X,W,U,ne;if(v>=M&&v>=w?(I=l,D=h,X=p,ne=m,l>=0?(_=c,S=d,P=u,R=f,V=x,N=g,W=b,U=y):(_=d,S=c,P=f,R=u,V=g,N=x,W=y,U=b)):M>=w?(I=c,D=u,X=x,ne=b,c>=0?(_=d,S=l,P=f,R=h,V=g,N=p,W=y,U=m):(_=l,S=d,P=h,R=f,V=p,N=g,W=m,U=y)):(I=d,D=f,X=g,ne=y,d>=0?(_=l,S=c,P=h,R=u,V=p,N=x,W=m,U=b):(_=c,S=l,P=u,R=h,V=x,N=p,W=b,U=m)),I===0)return null;let O=_/I,z=S/I,q=1/I,$=P-O*D,ee=R-z*D,G=V-O*X,Z=N-z*X,ae=W-O*ne,pe=U-z*ne,ie=ae*Z-pe*G,te=$*pe-ee*ae,ce=G*ee-Z*$;if(s){if(ie<0||te<0||ce<0)return null}else if((ie<0||te<0||ce<0)&&(ie>0||te>0||ce>0))return null;let J=ie+te+ce;if(J===0)return null;let he=q*(ie*D+te*X+ce*ne);return(J>0?he<0:he>0)?null:this.at(he/J,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ze=class extends bn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=Lc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Rp=new Qe,lr=new xr,Fl=new Un,Cp=new k,Ol=new k,Bl=new k,zl=new k,wh=new k,Gl=new k,Pp=new k,Hl=new k,$e=class extends wt{constructor(e=new xt,t=new Ze){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Gl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=o[l],h=r[l];d!==0&&(wh.fromBufferAttribute(h,e),a?Gl.addScaledVector(wh,d):Gl.addScaledVector(wh.sub(t),d))}t.add(Gl)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fl.copy(n.boundingSphere),Fl.applyMatrix4(r),lr.copy(e.ray).recast(e.near),!(Fl.containsPoint(lr.origin)===!1&&(lr.intersectSphere(Fl,Cp)===null||lr.origin.distanceToSquared(Cp)>(e.far-e.near)**2))&&(Rp.copy(r).invert(),lr.copy(e.ray).applyMatrix4(Rp),!(n.boundingBox!==null&&lr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,lr)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){let g=u[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),y=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let v=b,M=y;v<M;v+=3){let w=o.getX(v),_=o.getX(v+1),S=o.getX(v+2);s=Vl(this,m,e,n,c,d,h,w,_,S),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let b=o.getX(g),y=o.getX(g+1),v=o.getX(g+2);s=Vl(this,a,e,n,c,d,h,b,y,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=u.length;p<x;p++){let g=u[p],m=a[g.materialIndex],b=Math.max(g.start,f.start),y=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let v=b,M=y;v<M;v+=3){let w=v,_=v+1,S=v+2;s=Vl(this,m,e,n,c,d,h,w,_,S),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let b=g,y=g+1,v=g+2;s=Vl(this,a,e,n,c,d,h,b,y,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function P1(i,e,t,n,s,r,a,o){let l;if(e.side===un?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===Kn,o),l===null)return null;Hl.copy(o),Hl.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Hl);return c<t.near||c>t.far?null:{distance:c,point:Hl.clone(),object:i}}function Vl(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,Ol),i.getVertexPosition(l,Bl),i.getVertexPosition(c,zl);let d=P1(i,e,t,n,Ol,Bl,zl,Pp);if(d){let h=new k;os.getBarycoord(Pp,Ol,Bl,zl,h),s&&(d.uv=os.getInterpolatedAttribute(s,o,l,c,h,new Ne)),r&&(d.uv1=os.getInterpolatedAttribute(r,o,l,c,h,new Ne)),a&&(d.normal=os.getInterpolatedAttribute(a,o,l,c,h,new k),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new k,materialIndex:0};os.getNormal(Ol,Bl,zl,u.normal),d.face=u,d.barycoord=h}return d}var no=new Et,Ip=new Et,Lp=new Et,I1=new Et,Np=new Qe,Wl=new k,Th=new Un,Dp=new Qe,Ah=new xr,vo=class extends $e{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Nh,this.bindMatrix=new Qe,this.bindMatrixInverse=new Qe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Yn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Wl),this.boundingBox.expandByPoint(Wl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Un),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Wl),this.boundingSphere.expandByPoint(Wl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Th.copy(this.boundingSphere),Th.applyMatrix4(s),e.ray.intersectsSphere(Th)!==!1&&(Dp.copy(s).invert(),Ah.copy(e.ray).applyMatrix4(Dp),!(this.boundingBox!==null&&Ah.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Ah)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Et,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Nh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Am?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ge("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Ip.fromBufferAttribute(s.attributes.skinIndex,e),Lp.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(no.copy(t),t.set(0,0,0,0)):(no.set(t.x,t.y,t.z,1),t.set(0,0,0)),no.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Lp.getComponent(r);if(a!==0){let o=Ip.getComponent(r);Np.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(I1.copy(no).applyMatrix4(Np),a)}}return t.isVector4&&(t.w=no.w),t.applyMatrix4(this.bindMatrixInverse)}},fa=class extends wt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Os=class extends en{constructor(e=null,t=1,n=1,s,r,a,o,l,c=jt,d=jt,h,u){super(null,a,o,l,c,d,s,r,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},kp=new Qe,L1=new Qe,bo=class i{constructor(e=[],t=[]){this.uuid=zi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ge("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Qe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Qe;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:L1;kp.multiplyMatrices(o,t[r]),kp.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Os(t,e,e,oi,Jn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],a=t[r];a===void 0&&(Ge("Skeleton: No bone found with UUID:",r),a=new fa),this.bones.push(a),this.boneInverses.push(new Qe().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let a=t[s];e.bones.push(a.uuid);let o=n[s];e.boneInverses.push(o.toArray())}return e}},hs=class extends Xt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ta=new Qe,Up=new Qe,Xl=[],Fp=new Yn,N1=new Qe,io=new $e,so=new Un,Mi=class extends $e{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new hs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,N1)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Yn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ta),Fp.copy(e.boundingBox).applyMatrix4(ta),this.boundingBox.union(Fp)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Un),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ta),so.copy(e.boundingSphere).applyMatrix4(ta),this.boundingSphere.union(so)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(io.geometry=this.geometry,io.material=this.material,io.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),so.copy(this.boundingSphere),so.applyMatrix4(n),e.ray.intersectsSphere(so)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ta),Up.multiplyMatrices(n,ta),io.matrixWorld=Up,io.raycast(e,Xl);for(let a=0,o=Xl.length;a<o;a++){let l=Xl[a];l.instanceId=r,l.object=this,t.push(l)}Xl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new hs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Os(new Float32Array(s*this.count),s,this.count,Oc,Jn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},cr=new Un,D1=new Ne(.5,.5),ql=new k,Bs=class{constructor(e=new _i,t=new _i,n=new _i,s=new _i,r=new _i,a=new _i){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ri,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],d=r[4],h=r[5],u=r[6],f=r[7],p=r[8],x=r[9],g=r[10],m=r[11],b=r[12],y=r[13],v=r[14],M=r[15];if(s[0].setComponents(c-a,f-d,m-p,M-b).normalize(),s[1].setComponents(c+a,f+d,m+p,M+b).normalize(),s[2].setComponents(c+o,f+h,m+x,M+y).normalize(),s[3].setComponents(c-o,f-h,m-x,M-y).normalize(),n)s[4].setComponents(l,u,g,v).normalize(),s[5].setComponents(c-l,f-u,m-g,M-v).normalize();else if(s[4].setComponents(c-l,f-u,m-g,M-v).normalize(),t===ri)s[5].setComponents(c+l,f+u,m+g,M+v).normalize();else if(t===la)s[5].setComponents(l,u,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),cr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),cr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(cr)}intersectsSprite(e){cr.center.set(0,0,0);let t=D1.distanceTo(e.center);return cr.radius=.7071067811865476+t,cr.applyMatrix4(e.matrixWorld),this.intersectsSphere(cr)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(ql.x=s.normal.x>0?e.max.x:e.min.x,ql.y=s.normal.y>0?e.max.y:e.min.y,ql.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ql)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Op=new Qe,hc=class i{constructor(){this.coordinateSystem=ri,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Op.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Bs),n[s].setFromProjectionMatrix(Op,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Bs),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var pa=class extends bn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Re(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},uc=new k,fc=new k,Bp=new Qe,ro=new xr,$l=new Un,Eh=new k,zp=new k,yr=class extends wt{constructor(e=new xt,t=new pa){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)uc.fromBufferAttribute(t,s-1),fc.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=uc.distanceTo(fc);e.setAttribute("lineDistance",new qe(n,1))}else Ge("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$l.copy(n.boundingSphere),$l.applyMatrix4(s),$l.radius+=r,e.ray.intersectsSphere($l)===!1)return;Bp.copy(s).invert(),ro.copy(e.ray).applyMatrix4(Bp);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){let m=d.getX(x),b=d.getX(x+1),y=Yl(this,e,ro,l,m,b,x);y&&t.push(y)}if(this.isLineLoop){let x=d.getX(p-1),g=d.getX(f),m=Yl(this,e,ro,l,x,g,p-1);m&&t.push(m)}}else{let f=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){let m=Yl(this,e,ro,l,x,x+1,x);m&&t.push(m)}if(this.isLineLoop){let x=Yl(this,e,ro,l,p-1,f,p-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Yl(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(uc.fromBufferAttribute(o,s),fc.fromBufferAttribute(o,r),t.distanceSqToSegment(uc,fc,Eh,zp)>n)return;Eh.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Eh);if(!(c<e.near||c>e.far))return{distance:c,point:zp.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Gp=new k,Hp=new k,_o=class extends yr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Gp.fromBufferAttribute(t,s),Hp.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Gp.distanceTo(Hp);e.setAttribute("lineDistance",new qe(n,1))}else Ge("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Mo=class extends yr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},ma=class extends bn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Re(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Vp=new Qe,Oh=new xr,jl=new Un,Kl=new k,So=class extends wt{constructor(e=new xt,t=new ma){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),jl.copy(n.boundingSphere),jl.applyMatrix4(s),jl.radius+=r,e.ray.intersectsSphere(jl)===!1)return;Vp.copy(s).invert(),Oh.copy(e.ray).applyMatrix4(Vp);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=u,x=f;p<x;p++){let g=c.getX(p);Kl.fromBufferAttribute(h,g),Wp(Kl,g,l,s,e,t,this)}}else{let u=Math.max(0,a.start),f=Math.min(h.count,a.start+a.count);for(let p=u,x=f;p<x;p++)Kl.fromBufferAttribute(h,p),Wp(Kl,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Wp(i,e,t,n,s,r,a){let o=Oh.distanceSqToPoint(i);if(o<t){let l=new k;Oh.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var wo=class extends en{constructor(e=[],t=Er,n,s,r,a,o,l,c,d){super(e,t,n,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vr=class extends en{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var us=class extends en{constructor(e,t,n=Si,s,r,a,o=jt,l=jt,c,d=cs,h=1){if(d!==cs&&d!==vs)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:h};super(u,s,r,a,o,l,d,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ha(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},To=class extends us{constructor(e,t=Si,n=Er,s,r,a=jt,o=jt,l,c=cs){let d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,n,s,r,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ao=class extends en{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Jt=class i extends xt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],d=[],h=[],u=0,f=0;p("z","y","x",-1,-1,n,t,e,a,r,0),p("z","y","x",1,-1,n,t,-e,a,r,1),p("x","z","y",1,1,e,n,t,s,a,2),p("x","z","y",1,-1,e,n,-t,s,a,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new qe(c,3)),this.setAttribute("normal",new qe(d,3)),this.setAttribute("uv",new qe(h,2));function p(x,g,m,b,y,v,M,w,_,S,I){let P=v/_,R=M/S,D=v/2,V=M/2,N=w/2,X=_+1,W=S+1,U=0,ne=0,O=new k;for(let z=0;z<W;z++){let q=z*R-V;for(let $=0;$<X;$++){let ee=$*P-D;O[x]=ee*b,O[g]=q*y,O[m]=N,c.push(O.x,O.y,O.z),O[x]=0,O[g]=0,O[m]=w>0?1:-1,d.push(O.x,O.y,O.z),h.push($/_),h.push(1-z/S),U+=1}}for(let z=0;z<S;z++)for(let q=0;q<_;q++){let $=u+q+X*z,ee=u+q+X*(z+1),G=u+(q+1)+X*(z+1),Z=u+(q+1)+X*z;l.push($,ee,Z),l.push(ee,G,Z),ne+=6}o.addGroup(f,ne,I),f+=ne,u+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var jn=class i extends xt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],u=[],f=[],p=0,x=[],g=n/2,m=0;b(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(d),this.setAttribute("position",new qe(h,3)),this.setAttribute("normal",new qe(u,3)),this.setAttribute("uv",new qe(f,2));function b(){let v=new k,M=new k,w=0,_=(t-e)/n;for(let S=0;S<=r;S++){let I=[],P=S/r,R=P*(t-e)+e;for(let D=0;D<=s;D++){let V=D/s,N=V*l+o,X=Math.sin(N),W=Math.cos(N);M.x=R*X,M.y=-P*n+g,M.z=R*W,h.push(M.x,M.y,M.z),v.set(X,_,W).normalize(),u.push(v.x,v.y,v.z),f.push(V,1-P),I.push(p++)}x.push(I)}for(let S=0;S<s;S++)for(let I=0;I<r;I++){let P=x[I][S],R=x[I+1][S],D=x[I+1][S+1],V=x[I][S+1];(e>0||I!==0)&&(d.push(P,R,V),w+=3),(t>0||I!==r-1)&&(d.push(R,D,V),w+=3)}c.addGroup(m,w,0),m+=w}function y(v){let M=p,w=new Ne,_=new k,S=0,I=v===!0?e:t,P=v===!0?1:-1;for(let D=1;D<=s;D++)h.push(0,g*P,0),u.push(0,P,0),f.push(.5,.5),p++;let R=p;for(let D=0;D<=s;D++){let N=D/s*l+o,X=Math.cos(N),W=Math.sin(N);_.x=I*W,_.y=g*P,_.z=I*X,h.push(_.x,_.y,_.z),u.push(0,P,0),w.x=X*.5+.5,w.y=W*.5*P+.5,f.push(w.x,w.y),p++}for(let D=0;D<s;D++){let V=M+D,N=R+D;v===!0?d.push(N,N+1,V):d.push(N+1,N,V),S+=3}c.addGroup(m,S,v===!0?1:2),m+=S}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Eo=class i extends jn{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},pc=class i extends xt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),c(n),d(),this.setAttribute("position",new qe(r,3)),this.setAttribute("normal",new qe(r.slice(),3)),this.setAttribute("uv",new qe(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(b){let y=new k,v=new k,M=new k;for(let w=0;w<t.length;w+=3)f(t[w+0],y),f(t[w+1],v),f(t[w+2],M),l(y,v,M,b)}function l(b,y,v,M){let w=M+1,_=[];for(let S=0;S<=w;S++){_[S]=[];let I=b.clone().lerp(v,S/w),P=y.clone().lerp(v,S/w),R=w-S;for(let D=0;D<=R;D++)D===0&&S===w?_[S][D]=I:_[S][D]=I.clone().lerp(P,D/R)}for(let S=0;S<w;S++)for(let I=0;I<2*(w-S)-1;I++){let P=Math.floor(I/2);I%2===0?(u(_[S][P+1]),u(_[S+1][P]),u(_[S][P])):(u(_[S][P+1]),u(_[S+1][P+1]),u(_[S+1][P]))}}function c(b){let y=new k;for(let v=0;v<r.length;v+=3)y.x=r[v+0],y.y=r[v+1],y.z=r[v+2],y.normalize().multiplyScalar(b),r[v+0]=y.x,r[v+1]=y.y,r[v+2]=y.z}function d(){let b=new k;for(let y=0;y<r.length;y+=3){b.x=r[y+0],b.y=r[y+1],b.z=r[y+2];let v=g(b)/2/Math.PI+.5,M=m(b)/Math.PI+.5;a.push(v,1-M)}p(),h()}function h(){for(let b=0;b<a.length;b+=6){let y=a[b+0],v=a[b+2],M=a[b+4],w=Math.max(y,v,M),_=Math.min(y,v,M);w>.9&&_<.1&&(y<.2&&(a[b+0]+=1),v<.2&&(a[b+2]+=1),M<.2&&(a[b+4]+=1))}}function u(b){r.push(b.x,b.y,b.z)}function f(b,y){let v=b*3;y.x=e[v+0],y.y=e[v+1],y.z=e[v+2]}function p(){let b=new k,y=new k,v=new k,M=new k,w=new Ne,_=new Ne,S=new Ne;for(let I=0,P=0;I<r.length;I+=9,P+=6){b.set(r[I+0],r[I+1],r[I+2]),y.set(r[I+3],r[I+4],r[I+5]),v.set(r[I+6],r[I+7],r[I+8]),w.set(a[P+0],a[P+1]),_.set(a[P+2],a[P+3]),S.set(a[P+4],a[P+5]),M.copy(b).add(y).add(v).divideScalar(3);let R=g(M);x(w,P+0,b,R),x(_,P+2,y,R),x(S,P+4,v,R)}}function x(b,y,v,M){M<0&&b.x===1&&(a[y]=b.x-1),v.x===0&&v.z===0&&(a[y]=M/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function m(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var ai=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ge("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let d=n[s],u=n[s+1]-d,f=(a-d)/u;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Ne:new k);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new k,s=[],r=[],a=[],o=new k,l=new Qe;for(let f=0;f<=e;f++){let p=f/e;s[f]=this.getTangentAt(p,new k)}r[0]=new k,a[0]=new k;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=c&&(c=d,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ot(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(ot(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(s[p],f*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Ro=class extends ai{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Ne){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=l-this.aX,f=c-this.aY;l=u*d-f*h+this.aX,c=u*h+f*d+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},mc=class extends Ro{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function _u(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,h){let u=(a-r)/c-(o-r)/(c+d)+(o-a)/d,f=(o-a)/d-(l-a)/(d+h)+(l-o)/h;u*=d,f*=d,s(a,o,u,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Xp=new k,qp=new k,Rh=new _u,Ch=new _u,Ph=new _u,ga=class extends ai{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new k){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%r]:(qp.subVectors(s[0],s[1]).add(s[0]),c=qp);let h=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(Xp.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Xp),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(h),f),x=Math.pow(h.distanceToSquared(u),f),g=Math.pow(u.distanceToSquared(d),f);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),Rh.initNonuniformCatmullRom(c.x,h.x,u.x,d.x,p,x,g),Ch.initNonuniformCatmullRom(c.y,h.y,u.y,d.y,p,x,g),Ph.initNonuniformCatmullRom(c.z,h.z,u.z,d.z,p,x,g)}else this.curveType==="catmullrom"&&(Rh.initCatmullRom(c.x,h.x,u.x,d.x,this.tension),Ch.initCatmullRom(c.y,h.y,u.y,d.y,this.tension),Ph.initCatmullRom(c.z,h.z,u.z,d.z,this.tension));return n.set(Rh.calc(l),Ch.calc(l),Ph.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new k().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function $p(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function k1(i,e){let t=1-i;return t*t*e}function U1(i,e){return 2*(1-i)*i*e}function F1(i,e){return i*i*e}function co(i,e,t,n){return k1(i,e)+U1(i,t)+F1(i,n)}function O1(i,e){let t=1-i;return t*t*t*e}function B1(i,e){let t=1-i;return 3*t*t*i*e}function z1(i,e){return 3*(1-i)*i*i*e}function G1(i,e){return i*i*i*e}function ho(i,e,t,n,s){return O1(i,e)+B1(i,t)+z1(i,n)+G1(i,s)}var gc=class extends ai{constructor(e=new Ne,t=new Ne,n=new Ne,s=new Ne){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Ne){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ho(e,s.x,r.x,a.x,o.x),ho(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xa=class extends ai{constructor(e=new k,t=new k,n=new k,s=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new k){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(ho(e,s.x,r.x,a.x,o.x),ho(e,s.y,r.y,a.y,o.y),ho(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xc=class extends ai{constructor(e=new Ne,t=new Ne){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ne){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ne){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},yc=class extends ai{constructor(e=new k,t=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new k){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new k){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vc=class extends ai{constructor(e=new Ne,t=new Ne,n=new Ne){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Ne){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(co(e,s.x,r.x,a.x),co(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Co=class extends ai{constructor(e=new k,t=new k,n=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new k){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(co(e,s.x,r.x,a.x),co(e,s.y,r.y,a.y),co(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},bc=class extends ai{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ne){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],d=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return n.set($p(o,l.x,c.x,d.x,h.x),$p(o,l.y,c.y,d.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Ne().fromArray(s))}return this}},H1=Object.freeze({__proto__:null,ArcCurve:mc,CatmullRomCurve3:ga,CubicBezierCurve:gc,CubicBezierCurve3:xa,EllipseCurve:Ro,LineCurve:xc,LineCurve3:yc,QuadraticBezierCurve:vc,QuadraticBezierCurve3:Co,SplineCurve:bc});var Po=class i extends pc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}};var Mt=class i extends xt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,d=l+1,h=e/o,u=t/l,f=[],p=[],x=[],g=[];for(let m=0;m<d;m++){let b=m*u-a;for(let y=0;y<c;y++){let v=y*h-r;p.push(v,-b,0),x.push(0,0,1),g.push(y/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let b=0;b<o;b++){let y=b+c*m,v=b+c*(m+1),M=b+1+c*(m+1),w=b+1+c*m;f.push(y,v,w),f.push(v,M,w)}this.setIndex(f),this.setAttribute("position",new qe(p,3)),this.setAttribute("normal",new qe(x,3)),this.setAttribute("uv",new qe(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Io=class i extends xt{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],d=[],h=e,u=(t-e)/s,f=new k,p=new Ne;for(let x=0;x<=s;x++){for(let g=0;g<=n;g++){let m=r+g/n*a;f.x=h*Math.cos(m),f.y=h*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,d.push(p.x,p.y)}h+=u}for(let x=0;x<s;x++){let g=x*(n+1);for(let m=0;m<n;m++){let b=m+g,y=b,v=b+n+1,M=b+n+2,w=b+1;o.push(y,v,w),o.push(v,M,w)}}this.setIndex(o),this.setAttribute("position",new qe(l,3)),this.setAttribute("normal",new qe(c,3)),this.setAttribute("uv",new qe(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Lo=class i extends xt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,d=[],h=new k,u=new k,f=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let b=[],y=m/n,v=a+y*o,M=e*Math.cos(v),w=Math.sqrt(e*e-M*M),_=0;m===0&&a===0?_=.5/t:m===n&&l===Math.PI&&(_=-.5/t);for(let S=0;S<=t;S++){let I=S/t,P=s+I*r;h.x=-w*Math.cos(P),h.y=M,h.z=w*Math.sin(P),p.push(h.x,h.y,h.z),u.copy(h).normalize(),x.push(u.x,u.y,u.z),g.push(I+_,1-y),b.push(c++)}d.push(b)}for(let m=0;m<n;m++)for(let b=0;b<t;b++){let y=d[m][b+1],v=d[m][b],M=d[m+1][b],w=d[m+1][b+1];(m!==0||a>0)&&f.push(y,v,w),(m!==n-1||l<Math.PI)&&f.push(v,M,w)}this.setIndex(f),this.setAttribute("position",new qe(p,3)),this.setAttribute("normal",new qe(x,3)),this.setAttribute("uv",new qe(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var No=class i extends xt{constructor(e=new Co(new k(-1,-1,0),new k(-1,1,0),new k(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new k,l=new k,c=new Ne,d=new k,h=[],u=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new qe(h,3)),this.setAttribute("normal",new qe(u,3)),this.setAttribute("uv",new qe(f,2));function x(){for(let y=0;y<t;y++)g(y);g(r===!1?t:0),b(),m()}function g(y){d=e.getPointAt(y/t,d);let v=a.normals[y],M=a.binormals[y];for(let w=0;w<=s;w++){let _=w/s*Math.PI*2,S=Math.sin(_),I=-Math.cos(_);l.x=I*v.x+S*M.x,l.y=I*v.y+S*M.y,l.z=I*v.z+S*M.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=d.x+n*l.x,o.y=d.y+n*l.y,o.z=d.z+n*l.z,h.push(o.x,o.y,o.z)}}function m(){for(let y=1;y<=t;y++)for(let v=1;v<=s;v++){let M=(s+1)*(y-1)+(v-1),w=(s+1)*y+(v-1),_=(s+1)*y+v,S=(s+1)*(y-1)+v;p.push(M,w,S),p.push(w,_,S)}}function b(){for(let y=0;y<=t;y++)for(let v=0;v<=s;v++)c.x=y/t,c.y=v/s,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new H1[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Pr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Yp(s))s.isRenderTargetTexture?(Ge("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Yp(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function _n(i){let e={};for(let t=0;t<i.length;t++){let n=Pr(i[t]);for(let s in n)e[s]=n[s]}return e}function Yp(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function V1(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Mu(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:at.workingColorSpace}var Hm={clone:Pr,merge:_n},W1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,X1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Fn=class extends bn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=W1,this.fragmentShader=X1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Pr(e.uniforms),this.uniformsGroups=V1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Re().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ne().fromArray(s.value);break;case"v3":this.uniforms[n].value=new k().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Et().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Ke().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Qe().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},_c=class extends Fn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},qt=class extends bn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Re(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qo,this.normalScale=new Ne(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},hn=class extends qt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ne(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ot(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Re(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Re(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Re(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return dr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){dr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Nn=class extends bn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=qo,this.normalScale=new Ne(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=Lc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Mc=class extends bn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Rm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Sc=class extends bn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Us(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function ao(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function q1(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function jp(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){let o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function $1(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}var Ui=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},wc=class extends Ui{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:kh,endingEnd:kh}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Uh:r=e,o=2*t-n;break;case Fh:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Uh:a=e,l=2*n-t;break;case Fh:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}let c=(n-t)*.5,d=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(n-t)/(s-t),x=p*p,g=x*p,m=-u*g+2*u*x-u*p,b=(1+u)*g+(-1.5-2*u)*x+(-.5+u)*p+1,y=(-1-f)*g+(1.5+f)*x+.5*p,v=f*g-f*x;for(let M=0;M!==o;++M)r[M]=m*a[d+M]+b*a[c+M]+y*a[l+M]+v*a[h+M];return r}},Tc=class extends Ui{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=(n-t)/(s-t),h=1-d;for(let u=0;u!==o;++u)r[u]=a[c+u]*h+a[l+u]*d;return r}},Ac=class extends Ui{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ec=class extends Ui{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this.inTangents,h=this.outTangents;if(!d||!h){let p=(n-t)/(s-t),x=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*p;return r}let u=o*2,f=e-1;for(let p=0;p!==o;++p){let x=a[c+p],g=a[l+p],m=f*u+p*2,b=h[m],y=h[m+1],v=e*u+p*2,M=d[v],w=d[v+1],_=j1(n,t,b,M,s);r[p]=Vm(_,x,y,w,g)}return r}};function Vm(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Y1(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function j1(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Vm(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let l=Y1(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var On=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Us(t,this.TimeBufferType),this.values=Us(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Us(e.times,Array),values:Us(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),ao(e.settings)&&(n.settings={inTangents:Us(e.settings.inTangents,Array),outTangents:Us(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ac(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Tc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new wc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ec(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case hr:t=this.InterpolantFactoryMethodDiscrete;break;case ur:t=this.InterpolantFactoryMethodLinear;break;case Ql:t=this.InterpolantFactoryMethodSmooth;break;case Dh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ge("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return hr;case this.InterpolantFactoryMethodLinear:return ur;case this.InterpolantFactoryMethodSmooth:return Ql;case this.InterpolantFactoryMethodBezier:return Dh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;ao(this.settings)&&(Kp(this.settings.inTangents,e),Kp(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;ao(this.settings)&&(Zp(this.settings.inTangents,e),Zp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ye("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ye("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Ye("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Ye("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Jx(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Ye("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ql,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],d=e[o+1];if(c!==d&&(o!==1||c!==e[0]))if(s)l=!0;else{let h=o*n,u=h-n,f=h+n;for(let p=0;p!==n;++p){let x=t[h+p];if(x!==t[u+p]||x!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*n,u=a*n;for(let f=0;f!==n;++f)t[u+f]=t[h+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,ao(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Kp(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Zp(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}On.prototype.ValueTypeName="";On.prototype.TimeBufferType=Float32Array;On.prototype.ValueBufferType=Float32Array;On.prototype.DefaultInterpolation=ur;var fs=class extends On{constructor(e,t,n){super(e,t,n)}};fs.prototype.ValueTypeName="bool";fs.prototype.ValueBufferType=Array;fs.prototype.DefaultInterpolation=hr;fs.prototype.InterpolantFactoryMethodLinear=void 0;fs.prototype.InterpolantFactoryMethodSmooth=void 0;var Do=class extends On{constructor(e,t,n,s){super(e,t,n,s)}};Do.prototype.ValueTypeName="color";var ps=class extends On{constructor(e,t,n,s){super(e,t,n,s)}};ps.prototype.ValueTypeName="number";var Rc=class extends Ui{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t),c=e*o;for(let d=c+o;c!==d;c+=4)In.slerpFlat(r,0,a,c-o,a,c,l);return r}},ms=class extends On{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Rc(this.times,this.values,this.getValueSize(),e)}};ms.prototype.ValueTypeName="quaternion";ms.prototype.InterpolantFactoryMethodSmooth=void 0;var gs=class extends On{constructor(e,t,n){super(e,t,n)}};gs.prototype.ValueTypeName="string";gs.prototype.ValueBufferType=Array;gs.prototype.DefaultInterpolation=hr;gs.prototype.InterpolantFactoryMethodLinear=void 0;gs.prototype.InterpolantFactoryMethodSmooth=void 0;var zs=class extends On{constructor(e,t,n,s){super(e,t,n,s)}};zs.prototype.ValueTypeName="vector";var ko=class{constructor(e="",t=-1,n=[],s=Em){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=zi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(Z1(n[a]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(On.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let d=q1(l);l=jp(l,1,d),c=jp(c,1,d),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new ps(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],d=c.name.match(r);if(d&&d.length>1){let h=d[1],u=s[h];u||(s[h]=u=[]),u.push(c)}}let a=[];for(let o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function K1(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return ps;case"vector":case"vector2":case"vector3":case"vector4":return zs;case"color":return Do;case"quaternion":return ms;case"bool":case"boolean":return fs;case"string":return gs}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Z1(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=K1(i.type);if(i.times===void 0){let n=[],s=[];$1(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),ao(i.settings)&&(t.settings={inTangents:Us(i.settings.inTangents,Float32Array),outTangents:Us(i.settings.outTangents,Float32Array)}),t}var Ni={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(Jp(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!Jp(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function Jp(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Cc=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return d=d.normalize("NFC"),l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,u=c.length;h<u;h+=2){let f=c[h],p=c[h+1];if(f.global&&(f.lastIndex=0),f.test(d))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Wm=new Cc,Fi=class{constructor(e){this.manager=e!==void 0?e:Wm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Fi.DEFAULT_MATERIAL_NAME="__DEFAULT";var as={},Bh=class extends Error{constructor(e,t){super(e),this.response=t}},ya=class extends Fi{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Ni.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(as[e]!==void 0){as[e].push({onLoad:t,onProgress:n,onError:s});return}as[e]=[],as[e].push({onLoad:t,onProgress:n,onError:s});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ge("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let d=as[e],h=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=u?parseInt(u):0,p=f!==0,x=0,g=new ReadableStream({start(m){b();function b(){h.read().then(({done:y,value:v})=>{if(y)m.close();else{x+=v.byteLength;let M=new ProgressEvent("progress",{lengthComputable:p,loaded:x,total:f});for(let w=0,_=d.length;w<_;w++){let S=d[w];S.onProgress&&S.onProgress(M)}m.enqueue(v),b()}},y=>{m.error(y)})}}});return new Response(g)}else throw new Bh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(d=>new DOMParser().parseFromString(d,o));case"json":return c.json();default:if(o==="")return c.text();{let h=/charset="?([^;"\s]*)"?/i.exec(o),u=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(u);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{Ni.add(`file:${e}`,c);let d=as[e];delete as[e];for(let h=0,u=d.length;h<u;h++){let f=d[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{let d=as[e];if(d===void 0)throw this.manager.itemError(e),c;delete as[e];for(let h=0,u=d.length;h<u;h++){let f=d[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var na=new WeakMap,Pc=class extends Fi{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ni.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=na.get(a);h===void 0&&(h=[],na.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=ca("img");function l(){d(),t&&t(this);let h=na.get(this)||[];for(let u=0;u<h.length;u++){let f=h[u];f.onLoad&&f.onLoad(this)}na.delete(this),r.manager.itemEnd(e)}function c(h){d(),s&&s(h),Ni.remove(`image:${e}`);let u=na.get(this)||[];for(let f=0;f<u.length;f++){let p=u[f];p.onError&&p.onError(h)}na.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ni.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var Uo=class extends Fi{constructor(e){super(e)}load(e,t,n,s){let r=new en,a=new Pc(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},br=class extends wt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Re(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},_r=class extends br{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Re(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ih=new Qe,Qp=new k,em=new k,va=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ne(512,512),this.mapType=zn,this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Bs,this._frameExtents=new Ne(1,1),this._viewportCount=1,this._viewports=[new Et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Qp.setFromMatrixPosition(e.matrixWorld),t.position.copy(Qp),em.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(em),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Ih.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ih,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===la||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ih)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Zl=new k,Jl=new In,Li=new k,Fo=class extends wt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Zl,Jl,Li),Li.x===1&&Li.y===1&&Li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zl,Jl,Li.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Zl,Jl,Li),Li.x===1&&Li.y===1&&Li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zl,Jl,Li.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ks=new k,tm=new Ne,nm=new Ne,Yt=class extends Fo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=fr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(oo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return fr*2*Math.atan(Math.tan(oo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ks.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ks.x,ks.y).multiplyScalar(-e/ks.z),ks.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ks.x,ks.y).multiplyScalar(-e/ks.z)}getViewSize(e,t){return this.getViewBounds(e,tm,nm),t.subVectors(nm,tm)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(oo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},zh=class extends va{constructor(){super(new Yt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=fr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Mr=class extends br{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.target=new wt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new zh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Gh=class extends va{constructor(){super(new Yt(90,1,.5,500)),this.isPointLightShadow=!0}},xs=class extends br{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Gh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Sr=class extends Fo{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Hh=class extends va{constructor(){super(new Sr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Oi=class extends br{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(wt.DEFAULT_UP),this.updateMatrix(),this.target=new wt,this.shadow=new Hh}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var ys=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Lh=new WeakMap,Oo=class extends Fi{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ge("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ge("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ni.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{Lh.has(a)===!0?(s&&s(Lh.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Ni.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Lh.set(l,c),Ni.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Ni.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ia=-90,sa=1,ba=class extends wt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Yt(ia,sa,e,t);s.layers=this.layers,this.add(s);let r=new Yt(ia,sa,e,t);r.layers=this.layers,this.add(r);let a=new Yt(ia,sa,e,t);a.layers=this.layers,this.add(a);let o=new Yt(ia,sa,e,t);o.layers=this.layers,this.add(o);let l=new Yt(ia,sa,e,t);l.layers=this.layers,this.add(l);let c=new Yt(ia,sa,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===ri)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===la)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(h,u,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ic=class extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Su="\\[\\]\\.:\\/",J1=new RegExp("["+Su+"]","g"),wu="[^"+Su+"]",Q1="[^"+Su.replace("\\.","")+"]",ey=/((?:WC+[\/:])*)/.source.replace("WC",wu),ty=/(WCOD+)?/.source.replace("WCOD",Q1),ny=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",wu),iy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",wu),sy=new RegExp("^"+ey+ty+ny+iy+"$"),ry=["material","materials","bones","map"],Vh=class{constructor(e,t,n){let s=n||Lt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Lt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(J1,"")}static parseTrackName(e){let t=sy.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);ry.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ge("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ye("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ye("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ye("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ye("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ye("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;Ye("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Lt.Composite=Vh;Lt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Lt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Lt.prototype.GetterByBindingType=[Lt.prototype._getValue_direct,Lt.prototype._getValue_array,Lt.prototype._getValue_arrayElement,Lt.prototype._getValue_toArray];Lt.prototype.SetterByBindingTypeAndVersioning=[[Lt.prototype._setValue_direct,Lt.prototype._setValue_direct_setNeedsUpdate,Lt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_array,Lt.prototype._setValue_array_setNeedsUpdate,Lt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_arrayElement,Lt.prototype._setValue_arrayElement_setNeedsUpdate,Lt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Lt.prototype._setValue_fromArray,Lt.prototype._setValue_fromArray_setNeedsUpdate,Lt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var IS=new Float32Array(1);var Wh=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};function Tu(i,e,t,n){let s=ay(n);switch(t){case lu:return i*e;case Oc:return i*e/s.components*s.byteLength;case Bc:return i*e/s.components*s.byteLength;case Gs:return i*e*2/s.components*s.byteLength;case zc:return i*e*2/s.components*s.byteLength;case cu:return i*e*3/s.components*s.byteLength;case oi:return i*e*4/s.components*s.byteLength;case Gc:return i*e*4/s.components*s.byteLength;case Bo:case zo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Go:case Ho:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Vc:case Xc:return Math.max(i,16)*Math.max(e,8)/4;case Hc:case Wc:return Math.max(i,8)*Math.max(e,8)/2;case qc:case $c:case jc:case Kc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Yc:case Vo:case Zc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Jc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Qc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case ed:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case td:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case nd:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case id:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case sd:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case rd:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ad:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case od:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case ld:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case cd:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case dd:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case hd:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ud:case fd:case pd:return Math.ceil(i/4)*Math.ceil(e/4)*16;case md:case gd:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Wo:case xd:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ay(i){switch(i){case zn:case su:return{byteLength:1,components:1};case Aa:case ru:case wi:return{byteLength:2,components:1};case Uc:case Fc:return{byteLength:2,components:4};case Si:case kc:case Jn:return{byteLength:4,components:1};case au:case ou:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ge("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function u0(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ly(i){let e=new WeakMap;function t(o,l){let c=o.array,d=o.usage,h=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,d),o.onUploadCallback();let f;if(c instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=i.SHORT;else if(c instanceof Uint32Array)f=i.UNSIGNED_INT;else if(c instanceof Int32Array)f=i.INT;else if(c instanceof Int8Array)f=i.BYTE;else if(c instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,l,c){let d=l.array,h=l.updateRanges;if(i.bindBuffer(c,o),h.length===0)i.bufferSubData(c,0,d);else{h.sort((f,p)=>f.start-p.start);let u=0;for(let f=1;f<h.length;f++){let p=h[u],x=h[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++u,h[u]=x)}h.length=u+1;for(let f=0,p=h.length;f<p;f++){let x=h[f];i.bufferSubData(c,x.start*d.BYTES_PER_ELEMENT,d,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var cy=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dy=`#ifdef USE_ALPHAHASH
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
#endif`,hy=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,uy=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,fy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,py=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,my=`#ifdef USE_AOMAP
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
#endif`,gy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xy=`#ifdef USE_BATCHING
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
#endif`,yy=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,vy=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,by=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_y=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,My=`#ifdef USE_IRIDESCENCE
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
#endif`,Sy=`#ifdef USE_BUMPMAP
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
#endif`,wy=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ty=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ay=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ey=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ry=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Cy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Py=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Iy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Ly=`#define PI 3.141592653589793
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
} // validated`,Ny=`vec3 transformedNormal = objectNormal;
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
#endif`,Dy=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ky=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Uy=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Fy=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Oy="gl_FragColor = linearToOutputTexel( gl_FragColor );",By=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,zy=`#ifdef USE_ENVMAP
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
#endif`,Gy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Hy=`#ifdef USE_ENVMAP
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
#endif`,Vy=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wy=`#ifdef USE_ENVMAP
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
#endif`,Xy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$y=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jy=`#ifdef USE_GRADIENTMAP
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
}`,Ky=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Qy=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,ev=`#ifdef USE_ENVMAP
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
#endif`,tv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,nv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,iv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,rv=`PhysicalMaterial material;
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
#endif`,av=`uniform sampler2D dfgLUT;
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
}`,ov=`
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
#endif`,lv=`#if defined( RE_IndirectDiffuse )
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
#endif`,cv=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dv=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,hv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,uv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,mv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,yv=`#if defined( USE_POINTS_UV )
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
#endif`,vv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_v=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mv=`#if defined( USE_MORPHCOLORS )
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
#endif`,Sv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wv=`#ifdef USE_MORPHTARGETS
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
#endif`,Tv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Av=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ev=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Rv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Iv=`#ifdef USE_NORMALMAP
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
#endif`,Lv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Nv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,kv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Uv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Fv=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Ov=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Bv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Gv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Hv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Vv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Wv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,qv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,$v=`float getShadowMask() {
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
}`,Yv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,jv=`#ifdef USE_SKINNING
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
#endif`,Kv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Zv=`#ifdef USE_SKINNING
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
#endif`,Jv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Qv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,eb=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tb=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,nb=`#ifdef USE_TRANSMISSION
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
#endif`,ib=`#ifdef USE_TRANSMISSION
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
#endif`,sb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rb=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ab=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ob=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,lb=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cb=`uniform sampler2D t2D;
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
}`,db=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hb=`uniform float backgroundBlurriness;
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
}`,ub=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fb=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pb=`#include <common>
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
}`,mb=`#if DEPTH_PACKING == 3200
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
}`,gb=`#define DISTANCE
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
}`,xb=`#define DISTANCE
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
}`,yb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,vb=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bb=`uniform float scale;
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
}`,_b=`uniform vec3 diffuse;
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
}`,Mb=`#include <common>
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
}`,Sb=`uniform vec3 diffuse;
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
}`,wb=`#define LAMBERT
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
}`,Tb=`#define LAMBERT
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
}`,Ab=`#define MATCAP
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
}`,Eb=`#define MATCAP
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
}`,Rb=`#define NORMAL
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
}`,Cb=`#define NORMAL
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
}`,Pb=`#define PHONG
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
}`,Ib=`#define PHONG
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
}`,Lb=`#define STANDARD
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
}`,Nb=`#define STANDARD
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
}`,Db=`#define TOON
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
}`,kb=`#define TOON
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
}`,Ub=`uniform float size;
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
}`,Fb=`uniform vec3 diffuse;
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
}`,Ob=`#include <common>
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
}`,Bb=`uniform vec3 color;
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
}`,zb=`uniform float rotation;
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
}`,Gb=`uniform vec3 diffuse;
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
}`,rt={alphahash_fragment:cy,alphahash_pars_fragment:dy,alphamap_fragment:hy,alphamap_pars_fragment:uy,alphatest_fragment:fy,alphatest_pars_fragment:py,aomap_fragment:my,aomap_pars_fragment:gy,batching_pars_vertex:xy,batching_vertex:yy,begin_vertex:vy,beginnormal_vertex:by,bsdfs:_y,iridescence_fragment:My,bumpmap_pars_fragment:Sy,clipping_planes_fragment:wy,clipping_planes_pars_fragment:Ty,clipping_planes_pars_vertex:Ay,clipping_planes_vertex:Ey,color_fragment:Ry,color_pars_fragment:Cy,color_pars_vertex:Py,color_vertex:Iy,common:Ly,defaultnormal_vertex:Ny,displacementmap_pars_vertex:Dy,displacementmap_vertex:ky,emissivemap_fragment:Uy,emissivemap_pars_fragment:Fy,colorspace_fragment:Oy,colorspace_pars_fragment:By,envmap_fragment:zy,envmap_common_pars_fragment:Gy,envmap_pars_fragment:Hy,envmap_pars_vertex:Vy,envmap_physical_pars_fragment:ev,envmap_vertex:Wy,fog_vertex:Xy,fog_pars_vertex:qy,fog_fragment:$y,fog_pars_fragment:Yy,gradientmap_pars_fragment:jy,lightmap_pars_fragment:Ky,lights_lambert_fragment:Zy,lights_lambert_pars_fragment:Jy,lights_pars_begin:Qy,lights_toon_fragment:tv,lights_toon_pars_fragment:nv,lights_phong_fragment:iv,lights_phong_pars_fragment:sv,lights_physical_fragment:rv,lights_physical_pars_fragment:av,lights_fragment_begin:ov,lights_fragment_maps:lv,lights_fragment_end:cv,lightprobes_pars_fragment:dv,logdepthbuf_fragment:hv,logdepthbuf_pars_fragment:uv,logdepthbuf_pars_vertex:fv,logdepthbuf_vertex:pv,map_fragment:mv,map_pars_fragment:gv,map_particle_fragment:xv,map_particle_pars_fragment:yv,metalnessmap_fragment:vv,metalnessmap_pars_fragment:bv,morphinstance_vertex:_v,morphcolor_vertex:Mv,morphnormal_vertex:Sv,morphtarget_pars_vertex:wv,morphtarget_vertex:Tv,normal_fragment_begin:Av,normal_fragment_maps:Ev,normal_pars_fragment:Rv,normal_pars_vertex:Cv,normal_vertex:Pv,normalmap_pars_fragment:Iv,clearcoat_normal_fragment_begin:Lv,clearcoat_normal_fragment_maps:Nv,clearcoat_pars_fragment:Dv,iridescence_pars_fragment:kv,opaque_fragment:Uv,packing:Fv,premultiplied_alpha_fragment:Ov,project_vertex:Bv,dithering_fragment:zv,dithering_pars_fragment:Gv,roughnessmap_fragment:Hv,roughnessmap_pars_fragment:Vv,shadowmap_pars_fragment:Wv,shadowmap_pars_vertex:Xv,shadowmap_vertex:qv,shadowmask_pars_fragment:$v,skinbase_vertex:Yv,skinning_pars_vertex:jv,skinning_vertex:Kv,skinnormal_vertex:Zv,specularmap_fragment:Jv,specularmap_pars_fragment:Qv,tonemapping_fragment:eb,tonemapping_pars_fragment:tb,transmission_fragment:nb,transmission_pars_fragment:ib,uv_pars_fragment:sb,uv_pars_vertex:rb,uv_vertex:ab,worldpos_vertex:ob,background_vert:lb,background_frag:cb,backgroundCube_vert:db,backgroundCube_frag:hb,cube_vert:ub,cube_frag:fb,depth_vert:pb,depth_frag:mb,distance_vert:gb,distance_frag:xb,equirect_vert:yb,equirect_frag:vb,linedashed_vert:bb,linedashed_frag:_b,meshbasic_vert:Mb,meshbasic_frag:Sb,meshlambert_vert:wb,meshlambert_frag:Tb,meshmatcap_vert:Ab,meshmatcap_frag:Eb,meshnormal_vert:Rb,meshnormal_frag:Cb,meshphong_vert:Pb,meshphong_frag:Ib,meshphysical_vert:Lb,meshphysical_frag:Nb,meshtoon_vert:Db,meshtoon_frag:kb,points_vert:Ub,points_frag:Fb,shadow_vert:Ob,shadow_frag:Bb,sprite_vert:zb,sprite_frag:Gb},Ie={common:{diffuse:{value:new Re(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new Ne(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Re(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Re(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Re(16777215)},opacity:{value:1},center:{value:new Ne(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},Hi={basic:{uniforms:_n([Ie.common,Ie.specularmap,Ie.envmap,Ie.aomap,Ie.lightmap,Ie.fog]),vertexShader:rt.meshbasic_vert,fragmentShader:rt.meshbasic_frag},lambert:{uniforms:_n([Ie.common,Ie.specularmap,Ie.envmap,Ie.aomap,Ie.lightmap,Ie.emissivemap,Ie.bumpmap,Ie.normalmap,Ie.displacementmap,Ie.fog,Ie.lights,{emissive:{value:new Re(0)},envMapIntensity:{value:1}}]),vertexShader:rt.meshlambert_vert,fragmentShader:rt.meshlambert_frag},phong:{uniforms:_n([Ie.common,Ie.specularmap,Ie.envmap,Ie.aomap,Ie.lightmap,Ie.emissivemap,Ie.bumpmap,Ie.normalmap,Ie.displacementmap,Ie.fog,Ie.lights,{emissive:{value:new Re(0)},specular:{value:new Re(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:rt.meshphong_vert,fragmentShader:rt.meshphong_frag},standard:{uniforms:_n([Ie.common,Ie.envmap,Ie.aomap,Ie.lightmap,Ie.emissivemap,Ie.bumpmap,Ie.normalmap,Ie.displacementmap,Ie.roughnessmap,Ie.metalnessmap,Ie.fog,Ie.lights,{emissive:{value:new Re(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:rt.meshphysical_vert,fragmentShader:rt.meshphysical_frag},toon:{uniforms:_n([Ie.common,Ie.aomap,Ie.lightmap,Ie.emissivemap,Ie.bumpmap,Ie.normalmap,Ie.displacementmap,Ie.gradientmap,Ie.fog,Ie.lights,{emissive:{value:new Re(0)}}]),vertexShader:rt.meshtoon_vert,fragmentShader:rt.meshtoon_frag},matcap:{uniforms:_n([Ie.common,Ie.bumpmap,Ie.normalmap,Ie.displacementmap,Ie.fog,{matcap:{value:null}}]),vertexShader:rt.meshmatcap_vert,fragmentShader:rt.meshmatcap_frag},points:{uniforms:_n([Ie.points,Ie.fog]),vertexShader:rt.points_vert,fragmentShader:rt.points_frag},dashed:{uniforms:_n([Ie.common,Ie.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:rt.linedashed_vert,fragmentShader:rt.linedashed_frag},depth:{uniforms:_n([Ie.common,Ie.displacementmap]),vertexShader:rt.depth_vert,fragmentShader:rt.depth_frag},normal:{uniforms:_n([Ie.common,Ie.bumpmap,Ie.normalmap,Ie.displacementmap,{opacity:{value:1}}]),vertexShader:rt.meshnormal_vert,fragmentShader:rt.meshnormal_frag},sprite:{uniforms:_n([Ie.sprite,Ie.fog]),vertexShader:rt.sprite_vert,fragmentShader:rt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:rt.background_vert,fragmentShader:rt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:rt.backgroundCube_vert,fragmentShader:rt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:rt.cube_vert,fragmentShader:rt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:rt.equirect_vert,fragmentShader:rt.equirect_frag},distance:{uniforms:_n([Ie.common,Ie.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:rt.distance_vert,fragmentShader:rt.distance_frag},shadow:{uniforms:_n([Ie.lights,Ie.fog,{color:{value:new Re(0)},opacity:{value:1}}]),vertexShader:rt.shadow_vert,fragmentShader:rt.shadow_frag}};Hi.physical={uniforms:_n([Hi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new Ne(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Re(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new Ne},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Re(0)},specularColor:{value:new Re(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new Ne},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:rt.meshphysical_vert,fragmentShader:rt.meshphysical_frag};var bd={r:0,b:0,g:0},Hb=new Qe,f0=new Ke;f0.set(-1,0,0,0,1,0,0,0,1);function Vb(i,e,t,n,s,r){let a=new Re(0),o=s===!0?0:1,l,c,d=null,h=0,u=null;function f(b){let y=b.isScene===!0?b.background:null;if(y&&y.isTexture){let v=b.backgroundBlurriness>0;y=e.get(y,v)}return y}function p(b){let y=!1,v=f(b);v===null?g(a,o):v&&v.isColor&&(g(v,1),y=!0);let M=i.xr.getEnvironmentBlendMode();M==="additive"?t.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||y)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(b,y){let v=f(y);v&&v.isCubeTexture?(c===void 0&&(c=new $e(new Jt(1,1,1),new Fn({name:"BackgroundCubeMaterial",uniforms:Pr(Hi.backgroundCube.uniforms),vertexShader:Hi.backgroundCube.vertexShader,fragmentShader:Hi.backgroundCube.fragmentShader,side:un,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,w,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Hb.makeRotationFromEuler(y.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(f0),c.material.toneMapped=at.getTransfer(v.colorSpace)!==Tt,(d!==v||h!==v.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=v,h=v.version,u=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new $e(new Mt(2,2),new Fn({name:"BackgroundMaterial",uniforms:Pr(Hi.background.uniforms),vertexShader:Hi.background.vertexShader,fragmentShader:Hi.background.fragmentShader,side:Kn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=at.getTransfer(v.colorSpace)!==Tt,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(d!==v||h!==v.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,d=v,h=v.version,u=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function g(b,y){b.getRGB(bd,Mu(i)),t.buffers.color.setClear(bd.r,bd.g,bd.b,y,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,y=1){a.set(b),o=y,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,g(a,o)},render:p,addToRenderList:x,dispose:m}}function Wb(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(R,D,V,N,X){let W=!1,U=h(R,N,V,D);r!==U&&(r=U,c(r.object)),W=f(R,N,V,X),W&&p(R,N,V,X),X!==null&&e.update(X,i.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,v(R,D,V,N),X!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(X).buffer))}function l(){return i.createVertexArray()}function c(R){return i.bindVertexArray(R)}function d(R){return i.deleteVertexArray(R)}function h(R,D,V,N){let X=N.wireframe===!0,W=n[D.id];W===void 0&&(W={},n[D.id]=W);let U=R.isInstancedMesh===!0?R.id:0,ne=W[U];ne===void 0&&(ne={},W[U]=ne);let O=ne[V.id];O===void 0&&(O={},ne[V.id]=O);let z=O[X];return z===void 0&&(z=u(l()),O[X]=z),z}function u(R){let D=[],V=[],N=[];for(let X=0;X<t;X++)D[X]=0,V[X]=0,N[X]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:V,attributeDivisors:N,object:R,attributes:{},index:null}}function f(R,D,V,N){let X=r.attributes,W=D.attributes,U=0,ne=V.getAttributes();for(let O in ne)if(ne[O].location>=0){let q=X[O],$=W[O];if($===void 0&&(O==="instanceMatrix"&&R.instanceMatrix&&($=R.instanceMatrix),O==="instanceColor"&&R.instanceColor&&($=R.instanceColor)),q===void 0||q.attribute!==$||$&&q.data!==$.data)return!0;U++}return r.attributesNum!==U||r.index!==N}function p(R,D,V,N){let X={},W=D.attributes,U=0,ne=V.getAttributes();for(let O in ne)if(ne[O].location>=0){let q=W[O];q===void 0&&(O==="instanceMatrix"&&R.instanceMatrix&&(q=R.instanceMatrix),O==="instanceColor"&&R.instanceColor&&(q=R.instanceColor));let $={};$.attribute=q,q&&q.data&&($.data=q.data),X[O]=$,U++}r.attributes=X,r.attributesNum=U,r.index=N}function x(){let R=r.newAttributes;for(let D=0,V=R.length;D<V;D++)R[D]=0}function g(R){m(R,0)}function m(R,D){let V=r.newAttributes,N=r.enabledAttributes,X=r.attributeDivisors;V[R]=1,N[R]===0&&(i.enableVertexAttribArray(R),N[R]=1),X[R]!==D&&(i.vertexAttribDivisor(R,D),X[R]=D)}function b(){let R=r.newAttributes,D=r.enabledAttributes;for(let V=0,N=D.length;V<N;V++)D[V]!==R[V]&&(i.disableVertexAttribArray(V),D[V]=0)}function y(R,D,V,N,X,W,U){U===!0?i.vertexAttribIPointer(R,D,V,X,W):i.vertexAttribPointer(R,D,V,N,X,W)}function v(R,D,V,N){x();let X=N.attributes,W=V.getAttributes(),U=D.defaultAttributeValues;for(let ne in W){let O=W[ne];if(O.location>=0){let z=X[ne];if(z===void 0&&(ne==="instanceMatrix"&&R.instanceMatrix&&(z=R.instanceMatrix),ne==="instanceColor"&&R.instanceColor&&(z=R.instanceColor)),z!==void 0){let q=z.normalized,$=z.itemSize,ee=e.get(z);if(ee===void 0)continue;let G=ee.buffer,Z=ee.type,ae=ee.bytesPerElement,pe=Z===i.INT||Z===i.UNSIGNED_INT||z.gpuType===kc;if(z.isInterleavedBufferAttribute){let ie=z.data,te=ie.isInterleavedBuffer===!0?ie.stride:ie.itemSize,ce=z.offset;if(ie.isInstancedInterleavedBuffer||ie.isInstancedBufferAttribute){for(let J=0;J<O.locationSize;J++)m(O.location+J,ie.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let J=0;J<O.locationSize;J++)g(O.location+J);i.bindBuffer(i.ARRAY_BUFFER,G);for(let J=0;J<O.locationSize;J++)y(O.location+J,$/O.locationSize,Z,q,te*ae,(ce+$/O.locationSize*J)*ae,pe)}else{if(z.isInstancedBufferAttribute){for(let ie=0;ie<O.locationSize;ie++)m(O.location+ie,z.meshPerAttribute);R.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=z.meshPerAttribute*z.count)}else for(let ie=0;ie<O.locationSize;ie++)g(O.location+ie);i.bindBuffer(i.ARRAY_BUFFER,G);for(let ie=0;ie<O.locationSize;ie++)y(O.location+ie,$/O.locationSize,Z,q,$*ae,$/O.locationSize*ie*ae,pe)}}else if(U!==void 0){let q=U[ne];if(q!==void 0)switch(q.length){case 2:i.vertexAttrib2fv(O.location,q);break;case 3:i.vertexAttrib3fv(O.location,q);break;case 4:i.vertexAttrib4fv(O.location,q);break;default:i.vertexAttrib1fv(O.location,q)}}}}b()}function M(){I();for(let R in n){let D=n[R];for(let V in D){let N=D[V];for(let X in N){let W=N[X];for(let U in W)d(W[U].object),delete W[U];delete N[X]}}delete n[R]}}function w(R){if(n[R.id]===void 0)return;let D=n[R.id];for(let V in D){let N=D[V];for(let X in N){let W=N[X];for(let U in W)d(W[U].object),delete W[U];delete N[X]}}delete n[R.id]}function _(R){for(let D in n){let V=n[D];for(let N in V){let X=V[N];if(X[R.id]===void 0)continue;let W=X[R.id];for(let U in W)d(W[U].object),delete W[U];delete X[R.id]}}}function S(R){for(let D in n){let V=n[D],N=R.isInstancedMesh===!0?R.id:0,X=V[N];if(X!==void 0){for(let W in X){let U=X[W];for(let ne in U)d(U[ne].object),delete U[ne];delete X[W]}delete V[N],Object.keys(V).length===0&&delete n[D]}}}function I(){P(),a=!0,r!==s&&(r=s,c(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:P,dispose:M,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:g,disableUnusedAttributes:b}}function Xb(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function a(l,c,d){d!==0&&(i.drawArraysInstanced(n,l,c,d),t.update(c,n,d))}function o(l,c,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,d);let u=0;for(let f=0;f<d;f++)u+=c[f];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function qb(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==oi&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let S=_===wi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==zn&&_!==Jn&&!S&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(Ge("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&Ge("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&Ge("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),M=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:y,maxFragmentUniforms:v,maxSamples:M,samples:w}}function $b(i){let e=this,t=null,n=0,s=!1,r=!1,a=new _i,o=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let f=h.length!==0||u||n!==0||s;return s=u,n=h.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,f){let p=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,m=i.get(h);if(!s||p===null||p.length===0||r&&!g)r?d(null):c();else{let b=r?0:n,y=b*4,v=m.clippingState||null;l.value=v,v=d(p,u,y,f);for(let M=0;M!==y;++M)v[M]=t[M];m.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(h,u,f,p){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=f+x*4,b=u.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let y=0,v=f;y!==x;++y,v+=4)a.copy(h[y]).applyMatrix4(b,o),a.normal.toArray(g,v),g[v+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}var jo=class extends Ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new wo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Jt(5,5,5),r=new Fn({name:"CubemapFromEquirect",uniforms:Pr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:un,blending:Tr});r.uniforms.tEquirect.value=t;let a=new $e(s,r),o=t.minFilter;return t.minFilter===Bn&&(t.minFilter=Ut),new ba(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Xm=256,Yb=3,jb=20,p0=256,m0=16,Kb=3,Zb=new k,Jb=new Re,Md=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ba(1,10,null),this._boxMesh=new $e(new Jt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=Zb}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),d=this._getSourceTarget(!0);t>0&&(d.texture.mipmapsAutoUpdate=!1);let h=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,x=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(e.background=l.getClearColor(Jb));let g=new ba(n,s,d);return g.position.copy(o),g.update(l,e),l.autoClear=h,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=p,e.background=x,t>0&&(d.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ym(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=$m(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Xm,yu(e))}_fromTexture(e,t){e.mapping===Er||e.mapping===Sa?this._setSize(e.image.length===0?Xm:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=qm(e,!1,!1),n=Math.log2(e)-Yb;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=qm(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Er||e.mapping===Sa?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ym()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=$m()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Qb(),this._integrationMaterial=e_());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/m0);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Kb)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(p0*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=t_());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function qm(i,e,t){return new jo(i,{minFilter:Bn,generateMipmaps:e,type:wi,colorSpace:Pn,depthBuffer:t})}function Ko(i,e,t){return new Fn({name:i,uniforms:e,vertexShader:rt.cube_vert,fragmentShader:t,side:un,blending:Tr,depthTest:!1,depthWrite:!1})}function Qb(){return Ko("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${p0}u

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
	`)}function e_(){return Ko("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:m0}},`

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
	`)}function t_(){return Ko("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${jb}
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
	`)}function $m(){return Ko("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Ym(){return Ko("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function n_(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===wa||f===Nc)if(e.has(u)){let p=e.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let x=new jo(p.height);return x.fromEquirectangularTexture(i,u),e.set(u,x),u.addEventListener("dispose",c),o(x.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,p=f===wa||f===Nc,x=f===Er||f===Sa;if(p||x){let g=t.get(u),m=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==m)return n===null&&(n=new Md(i)),g=p?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),g.texture;if(g!==void 0)return g.texture;{let b=u.image;return p&&b&&b.height>0||x&&b&&l(b)?(n===null&&(n=new Md(i)),g=p?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,t.set(u,g),u.addEventListener("dispose",d),g.texture):null}}}return u}function o(u,f){return f===wa?u.mapping=Er:f===Nc&&(u.mapping=Sa),u}function l(u){let f=0,p=6;for(let x=0;x<p;x++)u[x]!==void 0&&f++;return f===p}function c(u){let f=u.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function d(u){let f=u.target;f.removeEventListener("dispose",d);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function i_(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&dr("WebGLRenderer: "+n+" extension not supported."),s}}}function s_(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let x=r.get(p);x&&(e.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),t.memory.geometries++),x}function d(p){let x=p.attributes;for(let g in x)e.update(x[g],i.ARRAY_BUFFER)}function h(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let b=x!==null?x.array.length:g.array.length/3-1,y=g.count>=65535?yo:xo,v=new y(Math.ceil(b/3)*6,1),M=v.array;if(x!==null){let _=x.array;m=x.version;for(let S=0,I=0;S<b;S+=3){let P=_[S+0],R=_[S+1],D=_[S+2];M[I++]=P,M[I++]=R,M[I++]=R,M[I++]=D,M[I++]=D,M[I++]=P}}else{m=g.version;for(let _=0,S=0;_<b;_+=3){let I=_+0,P=_+1,R=_+2;M[S++]=I,M[S++]=P,M[S++]=P,M[S++]=R,M[S++]=R,M[S++]=I}}v.version=m;let w=r.get(p);w&&e.remove(w),r.set(p,v)}function u(p){let x=r.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&h(p)}else h(p);return r.get(p)}function f(){for(let p in s){let x=s[p].deref();x!==void 0&&l(x)}}return{get:c,update:d,getWireframeAttribute:u,dispose:f}}function r_(i,e,t){let n;function s(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,u){i.drawElements(n,u,r,h*a),t.update(u,n,1)}function c(h,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,h*a,f),t.update(u,n,f))}function d(h,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,h,0,f);let x=0;for(let g=0;g<f;g++)x+=u[g];t.update(x,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d}function a_(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Ye("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function o_(i,e,t){let n=new WeakMap,s=new Et;function r(a,o,l){let c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0,u=n.get(o);if(u===void 0||u.count!==h){let I=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",I)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],y=0;f===!0&&(y=1),p===!0&&(y=2),x===!0&&(y=3);let v=o.attributes.position.count*y,M=1;v>e.maxTextureSize&&(M=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let w=new Float32Array(v*M*4*h),_=new po(w,v,M,h);_.type=Jn,_.needsUpdate=!0;let S=y*4;for(let P=0;P<h;P++){let R=g[P],D=m[P],V=b[P],N=v*M*4*P;for(let X=0;X<R.count;X++){let W=X*S;f===!0&&(s.fromBufferAttribute(R,X),w[N+W+0]=s.x,w[N+W+1]=s.y,w[N+W+2]=s.z,w[N+W+3]=0),p===!0&&(s.fromBufferAttribute(D,X),w[N+W+4]=s.x,w[N+W+5]=s.y,w[N+W+6]=s.z,w[N+W+7]=0),x===!0&&(s.fromBufferAttribute(V,X),w[N+W+8]=s.x,w[N+W+9]=s.y,w[N+W+10]=s.z,w[N+W+11]=V.itemSize===4?s.w:1)}}u={count:h,texture:_,size:new Ne(v,M)},n.set(o,u),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function l_(i,e,t,n,s){let r=new WeakMap;function a(c){let d=s.render.frame,h=c.geometry,u=e.get(c,h);if(r.get(u)!==d&&(e.update(u),r.set(u,d)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==d&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,d))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==d&&(f.update(),r.set(f,d))}return u}function o(){r=new WeakMap}function l(c){let d=c.target;d.removeEventListener("dispose",l),n.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:a,dispose:o}}var c_={[Kh]:"LINEAR_TONE_MAPPING",[Zh]:"REINHARD_TONE_MAPPING",[Jh]:"CINEON_TONE_MAPPING",[Qh]:"ACES_FILMIC_TONE_MAPPING",[tu]:"AGX_TONE_MAPPING",[nu]:"NEUTRAL_TONE_MAPPING",[eu]:"CUSTOM_TONE_MAPPING"};function d_(i,e,t,n,s,r){let a=new Ln(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,d=new xt;d.setAttribute("position",new qe([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute("uv",new qe([0,2,0,0,2,0],2));let h=new _c({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new $e(d,h),f=new Sr(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,b=null,y=[],v=!1;this.setSize=function(M,w){a.setSize(M,w),o!==null&&o.setSize(M,w),l!==null&&l.setSize(M,w);for(let _=0;_<y.length;_++){let S=y[_];S.setSize&&S.setSize(M,w)}},this.setEffects=function(M){y=M,v=y.length>0&&y[0].isRenderPass===!0;let w=a.width,_=a.height;y.length>0&&o===null&&(o=new Ln(w,_,{type:wi,depthBuffer:!1,stencilBuffer:!1}),l=new Ln(w,_,{type:wi,depthBuffer:!1,stencilBuffer:!1}));let S=s===!0&&y.some(I=>I.needsDepthTexture===!0);S!==(a.depthTexture!==null)&&(S===!0&&c===null&&(c=new us(w,_),r===!0&&(c.format=vs,c.type=Cr)),a.dispose(),a.depthTexture=S?c:null,a.resolveDepthBuffer=S,a.storeMultisampledDepthBuffer=S);for(let I=0;I<y.length;I++){let P=y[I];P.setSize&&P.setSize(w,_),S&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(M,w){if(g||M.toneMapping===Bi&&y.length===0)return!1;if(b=w,w!==null){let _=w.width,S=w.height;(a.width!==_||a.height!==S)&&this.setSize(_,S)}return v===!1&&M.setRenderTarget(a),m=M.toneMapping,M.toneMapping=Bi,!0},this.hasRenderPass=function(){return v},this.end=function(M,w){M.toneMapping=m,g=!0;let _=a,S=o;for(let I=0;I<y.length;I++){let P=y[I];P.enabled!==!1&&(P.render(M,S,_,w),P.needsSwap!==!1&&(_=S,S=S===o?l:o))}if(p!==M.outputColorSpace||x!==M.toneMapping){p=M.outputColorSpace,x=M.toneMapping,h.defines={},at.getTransfer(p)===Tt&&(h.defines.SRGB_TRANSFER="");let I=c_[x];I&&(h.defines[I]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=_.texture,M.setRenderTarget(b),M.render(u,f),b=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),d.dispose(),h.dispose()}}var g0=new en,x0=new us(1,1),y0=new To(1),v0=new po,b0=new dc,_0=new wo,jm=[],Km=[],Zm=new Float32Array(16),Jm=new Float32Array(9),Qm=new Float32Array(4);function Ca(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=jm[s];if(r===void 0&&(r=new Float32Array(s),jm[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function tn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function nn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function wd(i,e){let t=Km[e];t===void 0&&(t=new Int32Array(e),Km[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function h_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function u_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;i.uniform2fv(this.addr,e),nn(t,e)}}function f_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(tn(t,e))return;i.uniform3fv(this.addr,e),nn(t,e)}}function p_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;i.uniform4fv(this.addr,e),nn(t,e)}}function m_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(tn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,n))return;Qm.set(n),i.uniformMatrix2fv(this.addr,!1,Qm),nn(t,n)}}function g_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(tn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,n))return;Jm.set(n),i.uniformMatrix3fv(this.addr,!1,Jm),nn(t,n)}}function x_(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(tn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),nn(t,e)}else{if(tn(t,n))return;Zm.set(n),i.uniformMatrix4fv(this.addr,!1,Zm),nn(t,n)}}function y_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function v_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;i.uniform2iv(this.addr,e),nn(t,e)}}function b_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(tn(t,e))return;i.uniform3iv(this.addr,e),nn(t,e)}}function __(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;i.uniform4iv(this.addr,e),nn(t,e)}}function M_(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function S_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(tn(t,e))return;i.uniform2uiv(this.addr,e),nn(t,e)}}function w_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(tn(t,e))return;i.uniform3uiv(this.addr,e),nn(t,e)}}function T_(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(tn(t,e))return;i.uniform4uiv(this.addr,e),nn(t,e)}}function Td(i){return i.version===0&&(i.compareFunction=fu,i.needsUpdate=!0),i}function A_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Td(x0):r=g0,t.setTexture2D(e||r,s)}function E_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||b0,s)}function R_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Td(y0):r=_0,t.setTextureCube(e||r,s)}function C_(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||v0,s)}function P_(i){switch(i){case 5126:return h_;case 35664:return u_;case 35665:return f_;case 35666:return p_;case 35674:return m_;case 35675:return g_;case 35676:return x_;case 5124:case 35670:return y_;case 35667:case 35671:return v_;case 35668:case 35672:return b_;case 35669:case 35673:return __;case 5125:return M_;case 36294:return S_;case 36295:return w_;case 36296:return T_;case 35678:case 36198:case 36298:case 36306:case 35682:return A_;case 35679:case 36299:case 36307:return E_;case 35680:case 36300:case 36308:case 36293:return R_;case 36289:case 36303:case 36311:case 36292:return C_}}function I_(i,e){i.uniform1fv(this.addr,e)}function L_(i,e){let t=Ca(e,this.size,2);i.uniform2fv(this.addr,t)}function N_(i,e){let t=Ca(e,this.size,3);i.uniform3fv(this.addr,t)}function D_(i,e){let t=Ca(e,this.size,4);i.uniform4fv(this.addr,t)}function k_(i,e){let t=Ca(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function U_(i,e){let t=Ca(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function F_(i,e){let t=Ca(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function O_(i,e){i.uniform1iv(this.addr,e)}function B_(i,e){i.uniform2iv(this.addr,e)}function z_(i,e){i.uniform3iv(this.addr,e)}function G_(i,e){i.uniform4iv(this.addr,e)}function H_(i,e){i.uniform1uiv(this.addr,e)}function V_(i,e){i.uniform2uiv(this.addr,e)}function W_(i,e){i.uniform3uiv(this.addr,e)}function X_(i,e){i.uniform4uiv(this.addr,e)}function q_(i,e,t){let n=this.cache,s=e.length,r=wd(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Td(x0):a=g0;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function $_(i,e,t){let n=this.cache,s=e.length,r=wd(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||b0,r[a])}function Y_(i,e,t){let n=this.cache,s=e.length,r=wd(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Td(y0):a=_0;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function j_(i,e,t){let n=this.cache,s=e.length,r=wd(t,s);tn(n,r)||(i.uniform1iv(this.addr,r),nn(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||v0,r[a])}function K_(i){switch(i){case 5126:return I_;case 35664:return L_;case 35665:return N_;case 35666:return D_;case 35674:return k_;case 35675:return U_;case 35676:return F_;case 5124:case 35670:return O_;case 35667:case 35671:return B_;case 35668:case 35672:return z_;case 35669:case 35673:return G_;case 5125:return H_;case 36294:return V_;case 36295:return W_;case 36296:return X_;case 35678:case 36198:case 36298:case 36306:case 35682:return q_;case 35679:case 36299:case 36307:return $_;case 35680:case 36300:case 36308:case 36293:return Y_;case 36289:case 36303:case 36311:case 36292:return j_}}var Ru=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=P_(t.type)}},Cu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=K_(t.type)}},Pu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Au=/(\w+)(\])?(\[|\.)?/g;function e0(i,e){i.seq.push(e),i.map[e.id]=e}function Z_(i,e,t){let n=i.name,s=n.length;for(Au.lastIndex=0;;){let r=Au.exec(n),a=Au.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){e0(t,c===void 0?new Ru(o,i,e):new Cu(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new Pu(o),e0(t,h)),t=h}}}var Ra=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Z_(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function t0(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var J_=37297,Q_=0;function eM(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var n0=new Ke;function tM(i){at._getMatrix(n0,at.workingColorSpace,i);let e=`mat3( ${n0.elements.map(t=>t.toFixed(4))} )`;switch(at.getTransfer(i)){case uo:return[e,"LinearTransferOETF"];case Tt:return[e,"sRGBTransferOETF"];default:return Ge("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function i0(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+eM(i.getShaderSource(e),o)}else return r}function nM(i,e){let t=tM(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var iM={[Kh]:"Linear",[Zh]:"Reinhard",[Jh]:"Cineon",[Qh]:"ACESFilmic",[tu]:"AgX",[nu]:"Neutral",[eu]:"Custom"};function sM(i,e){let t=iM[e];return t===void 0?(Ge("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var _d=new k;function rM(){at.getLuminanceCoefficients(_d);let i=_d.x.toFixed(4),e=_d.y.toFixed(4),t=_d.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function aM(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Yo).join(`
`)}function oM(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function lM(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Yo(i){return i!==""}function s0(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function r0(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var cM=/^[ \t]*#include +<([\w\d./]+)>/gm;function Iu(i){return i.replace(cM,dM)}function dM(i,e){let t=rt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Iu(t)}var hM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function a0(i){return i.replace(hM,uM)}function uM(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function o0(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var fM={[wr]:"SHADOWMAP_TYPE_PCF",[_a]:"SHADOWMAP_TYPE_VSM"};function pM(i){return fM[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var mM={[Sa]:"ENVMAP_MODE_REFRACTION"};function gM(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":mM[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var xM={[Lc]:"ENVMAP_BLENDING_MULTIPLY",[wm]:"ENVMAP_BLENDING_MIX",[Tm]:"ENVMAP_BLENDING_ADD"};function yM(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":xM[i.combine]||"ENVMAP_BLENDING_NONE"}function vM(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=pM(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",d=gM(t),h=yM(t),u=aM(t),f=oM(r),p=s.createProgram(),x,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Yo).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Yo).join(`
`),g.length>0&&(g+=`
`)):(x=[o0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Yo).join(`
`),g=[o0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Bi?"#define TONE_MAPPING":"",t.toneMapping!==Bi?rt.tonemapping_pars_fragment:"",t.toneMapping!==Bi?sM("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",rt.colorspace_pars_fragment,nM("linearToOutputTexel",t.outputColorSpace),rM(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Yo).join(`
`)),a=Iu(a),a=s0(a,t),a=r0(a,t),o=Iu(o),o=s0(o,t),o=r0(o,t),a=a0(a),o=a0(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",t.glslVersion===gu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===gu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let b=m+x+a,y=m+g+o,v=t0(s,s.VERTEX_SHADER,b),M=t0(s,s.FRAGMENT_SHADER,y);s.attachShader(p,v),s.attachShader(p,M),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function w(P){if(i.debug.checkShaderErrors){let R=s.getProgramInfoLog(p)||"",D=s.getShaderInfoLog(v)||"",V=s.getShaderInfoLog(M)||"",N=R.trim(),X=D.trim(),W=V.trim(),U=!0,ne=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(U=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,v,M);else{let O=i0(s,v,"vertex"),z=i0(s,M,"fragment");Ye("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+N+`
`+O+`
`+z)}else N!==""?Ge("WebGLProgram: Program Info Log:",N):(X===""||W==="")&&(ne=!1);ne&&(P.diagnostics={runnable:U,programLog:N,vertexShader:{log:X,prefix:x},fragmentShader:{log:W,prefix:g}})}s.deleteShader(v),s.deleteShader(M),_=new Ra(s,p),S=lM(s,p)}let _;this.getUniforms=function(){return _===void 0&&w(this),_};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,J_)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Q_++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=M,this}var bM=0,Lu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Nu(e),t.set(e,n)),n}},Nu=class{constructor(e){this.id=bM++,this.code=e,this.usedTimes=0}};function _M(i){return i===Gs||i===Vo||i===Wo}function MM(i,e,t,n,s,r){let a=new mo,o=new Lu,l=new Set,c=[],d=new Map,h=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,S,I,P,R,D){let V=P.fog,N=R.geometry,X=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?P.environment:null,W=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,U=e.get(_.envMap||X,W),ne=u[_.type],O=n.precision;_.precision!==null&&(O=n.getMaxPrecision(_.precision),O!==_.precision&&Ge("WebGLProgram.getParameters:",_.precision,"not supported, using",O,"instead."));let z=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,q=z!==void 0?z.length:0,$=0;N.morphAttributes.position!==void 0&&($=1),N.morphAttributes.normal!==void 0&&($=2),N.morphAttributes.color!==void 0&&($=3);let ee,G,Z,ae;if(ne){let Pe=Hi[ne];ee=Pe.vertexShader,G=Pe.fragmentShader}else{ee=_.vertexShader,G=_.fragmentShader;let Pe=o.getVertexShaderStage(_),At=o.getFragmentShaderStage(_);o.update(_,Pe,At),Z=Pe.id,ae=At.id}let pe=i.getRenderTarget(),ie=i.state.buffers.depth.getReversed(),te=R.isInstancedMesh===!0,ce=R.isBatchedMesh===!0,J=!!_.map,he=!!_.matcap,ue=!!U,me=ue&&U.isPMREMTexture===!0,Xe=!!_.aoMap,je=!!_.lightMap,vt=!!_.bumpMap&&_.wireframe===!1,dt=!!_.normalMap,cn=!!_.displacementMap,Ot=!!_.emissiveMap,wn=!!_.metalnessMap,Tn=!!_.roughnessMap,sn=_.anisotropy>0,H=_.clearcoat>0,An=_.diffuseRoughness>0,Gt=_.dispersion>0,Ht=_.retroreflectivity>0,Ce=_.iridescence>0,Qt=_.sheen>0,We=_.transmission>0,Je=sn&&!!_.anisotropyMap,L=H&&!!_.clearcoatMap,A=H&&!!_.clearcoatNormalMap,j=H&&!!_.clearcoatRoughnessMap,fe=An&&!!_.diffuseRoughnessMap,de=Ce&&!!_.iridescenceMap,_e=Ce&&!!_.iridescenceThicknessMap,Ae=Qt&&!!_.sheenColorMap,re=Qt&&!!_.sheenRoughnessMap,oe=!!_.specularMap,Se=!!_.specularColorMap,F=!!_.specularIntensityMap,le=We&&!!_.transmissionMap,se=We&&!!_.thicknessMap,we=!!_.gradientMap,be=!!_.alphaMap,Me=_.alphaTest>0,He=!!_.alphaHash,st=!!_.extensions,ge=Bi;_.toneMapped&&(pe===null||pe.isXRRenderTarget===!0)&&(ge=i.toneMapping);let Ve=me?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,tt={shaderID:ne,shaderType:_.type,shaderName:_.name,vertexShader:ee,fragmentShader:G,defines:_.defines,customVertexShaderID:Z,customFragmentShaderID:ae,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:O,batching:ce,batchingColor:ce&&R._colorsTexture!==null,instancing:te,instancingColor:te&&R.instanceColor!==null,instancingMorph:te&&R.morphTexture!==null,outputColorSpace:pe===null?i.outputColorSpace:pe.isXRRenderTarget===!0?pe.texture.colorSpace:at.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:J,matcap:he,envMap:ue,envMapMode:ue&&U.mapping,envMapPMREM:me,envMapMaxLod:me?Ve.length-1:null,envMapSize:me?Ve[0].width:null,aoMap:Xe,lightMap:je,bumpMap:vt,normalMap:dt,displacementMap:cn,emissiveMap:Ot,normalMapObjectSpace:dt&&_.normalMapType===Cm,normalMapTangentSpace:dt&&_.normalMapType===qo,packedNormalMap:dt&&_.normalMapType===qo&&_M(_.normalMap.format),metalnessMap:wn,roughnessMap:Tn,anisotropy:sn,anisotropyMap:Je,clearcoat:H,clearcoatMap:L,clearcoatNormalMap:A,clearcoatRoughnessMap:j,diffuseRoughness:An,diffuseRoughnessMap:fe,dispersion:Gt,retroreflection:Ht,iridescence:Ce,iridescenceMap:de,iridescenceThicknessMap:_e,sheen:Qt,sheenColorMap:Ae,sheenRoughnessMap:re,specularMap:oe,specularColorMap:Se,specularIntensityMap:F,transmission:We,transmissionMap:le,thicknessMap:se,gradientMap:we,opaque:_.transparent===!1&&_.blending===Ma&&_.alphaToCoverage===!1,alphaMap:be,alphaTest:Me,alphaHash:He,combine:_.combine,mapUv:J&&f(_.map.channel),aoMapUv:Xe&&f(_.aoMap.channel),lightMapUv:je&&f(_.lightMap.channel),bumpMapUv:vt&&f(_.bumpMap.channel),normalMapUv:dt&&f(_.normalMap.channel),displacementMapUv:cn&&f(_.displacementMap.channel),emissiveMapUv:Ot&&f(_.emissiveMap.channel),metalnessMapUv:wn&&f(_.metalnessMap.channel),roughnessMapUv:Tn&&f(_.roughnessMap.channel),anisotropyMapUv:Je&&f(_.anisotropyMap.channel),clearcoatMapUv:L&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:A&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:fe&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:de&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:_e&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:Ae&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:re&&f(_.sheenRoughnessMap.channel),specularMapUv:oe&&f(_.specularMap.channel),specularColorMapUv:Se&&f(_.specularColorMap.channel),specularIntensityMapUv:F&&f(_.specularIntensityMap.channel),transmissionMapUv:le&&f(_.transmissionMap.channel),thicknessMapUv:se&&f(_.thicknessMap.channel),alphaMapUv:be&&f(_.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(dt||sn),vertexNormals:!!N.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!N.attributes.uv&&(J||be),fog:!!V,useFog:_.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||N.attributes.normal===void 0&&dt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:ie,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:q,morphTextureStride:$,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:D.filter(Pe=>Pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:ge,decodeVideoTexture:J&&_.map.isVideoTexture===!0&&at.getTransfer(_.map.colorSpace)===Tt,decodeVideoTextureEmissive:Ot&&_.emissiveMap.isVideoTexture===!0&&at.getTransfer(_.emissiveMap.colorSpace)===Tt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===mt,flipSided:_.side===un,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:st&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(st&&_.extensions.multiDraw===!0||ce)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return tt.vertexUv1s=l.has(1),tt.vertexUv2s=l.has(2),tt.vertexUv3s=l.has(3),l.clear(),tt}function x(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let I in _.defines)S.push(I),S.push(_.defines[I]);return _.isRawShaderMaterial===!1&&(g(S,_),m(S,_),S.push(i.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function g(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function m(_,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function b(_){let S=u[_.type],I;if(S){let P=Hi[S];I=Hm.clone(P.uniforms)}else I=_.uniforms;return I}function y(_,S){let I=d.get(S);return I!==void 0?++I.usedTimes:(I=new vM(i,S,_,s),c.push(I),d.set(S,I)),I}function v(_){if(--_.usedTimes===0){let S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),d.delete(_.cacheKey),_.destroy()}}function M(_){o.remove(_)}function w(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:b,acquireProgram:y,releaseProgram:v,releaseShaderCache:M,programs:c,dispose:w}}function SM(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function wM(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function l0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function c0(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,p,x,g,m){let b=i[e];return b===void 0?(b={id:u.id,object:u,geometry:f,material:p,materialVariant:a(u),groupOrder:x,renderOrder:u.renderOrder,z:g,group:m},i[e]=b):(b.id=u.id,b.object=u,b.geometry=f,b.material=p,b.materialVariant=a(u),b.groupOrder=x,b.renderOrder=u.renderOrder,b.z=g,b.group=m),e++,b}function l(u,f,p,x,g,m,b){b.reversedDepth===!0&&(g=-g);let y=o(u,f,p,x,g,m);p.transmission>0?n.push(y):p.transparent===!0?s.push(y):t.push(y)}function c(u,f,p,x,g,m){let b=o(u,f,p,x,g,m);p.transmission>0?n.unshift(b):p.transparent===!0?s.unshift(b):t.unshift(b)}function d(u,f){t.length>1&&t.sort(u||wM),n.length>1&&n.sort(f||l0),s.length>1&&s.sort(f||l0)}function h(){for(let u=e,f=i.length;u<f;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:h,sort:d}}function TM(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new c0,i.set(n,[a])):s>=r.length?(a=new c0,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function AM(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new k,color:new Re};break;case"SpotLight":t={position:new k,direction:new k,color:new Re,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new k,color:new Re,distance:0,decay:0};break;case"HemisphereLight":t={direction:new k,skyColor:new Re,groundColor:new Re};break;case"RectAreaLight":t={color:new Re,position:new k,halfWidth:new k,halfHeight:new k};break}return i[e.id]=t,t}}}function EM(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ne,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var RM=0;function CM(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function PM(i){let e=new AM,t=EM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new k);let s=new k,r=new Qe,a=new Qe;function o(c){let d=0,h=0,u=0;for(let D=0;D<9;D++)n.probe[D].set(0,0,0);let f=0,p=0,x=0,g=0,m=0,b=0,y=0,v=0,M=0,w=0,_=0,S=0,I=0,P=0;c.sort(CM);for(let D=0,V=c.length;D<V;D++){let N=c[D],X=N.color,W=N.intensity,U=N.distance,ne=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Gs?ne=N.shadow.map.texture:ne=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)d+=X.r*W,h+=X.g*W,u+=X.b*W;else if(N.isLightProbe){for(let O=0;O<9;O++)n.probe[O].addScaledVector(N.sh.coefficients[O],W);P++}else if(N.isSunLight){let O=e.get(N);if(O.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let z=N.shadow,q=t.get(N);q.shadowIntensity=z.intensity,q.shadowBias=z.bias,q.shadowNormalBias=z.normalBias,q.shadowRadius=z.radius,q.shadowMapSize.copy(z.mapSize).multiply(z.getFrameExtents()),n.sunShadow[p]=q,n.sunShadowMap[p]=ne;let $=z.getViewportCount();for(let ee=0;ee<$;ee++)n.sunShadowMatrix[x+ee]=z.getMatrix(ee),n.sunShadowCascade[x+ee]=z._cascadeData[ee];x+=$,p++}n.sun[f]=O,f++}else if(N.isDirectionalLight){let O=e.get(N);if(O.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let z=N.shadow,q=t.get(N);q.shadowIntensity=z.intensity,q.shadowBias=z.bias,q.shadowNormalBias=z.normalBias,q.shadowRadius=z.radius,q.shadowMapSize=z.mapSize,n.directionalShadow[g]=q,n.directionalShadowMap[g]=ne,n.directionalShadowMatrix[g]=N.shadow.matrix,M++}n.directional[g]=O,g++}else if(N.isSpotLight){let O=e.get(N);O.position.setFromMatrixPosition(N.matrixWorld),O.color.copy(X).multiplyScalar(W),O.distance=U,O.coneCos=Math.cos(N.angle),O.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),O.decay=N.decay,n.spot[b]=O;let z=N.shadow;if(N.map&&(n.spotLightMap[S]=N.map,S++,z.updateMatrices(N),N.castShadow&&I++),n.spotLightMatrix[b]=z.matrix,N.castShadow){let q=t.get(N);q.shadowIntensity=z.intensity,q.shadowBias=z.bias,q.shadowNormalBias=z.normalBias,q.shadowRadius=z.radius,q.shadowMapSize=z.mapSize,n.spotShadow[b]=q,n.spotShadowMap[b]=ne,_++}b++}else if(N.isRectAreaLight){let O=e.get(N);O.color.copy(X).multiplyScalar(W),O.halfWidth.set(N.width*.5,0,0),O.halfHeight.set(0,N.height*.5,0),n.rectArea[y]=O,y++}else if(N.isPointLight){let O=e.get(N);if(O.color.copy(N.color).multiplyScalar(N.intensity),O.distance=N.distance,O.decay=N.decay,N.castShadow){let z=N.shadow,q=t.get(N);q.shadowIntensity=z.intensity,q.shadowBias=z.bias,q.shadowNormalBias=z.normalBias,q.shadowRadius=z.radius,q.shadowMapSize=z.mapSize,q.shadowCameraNear=z.camera.near,q.shadowCameraFar=z.camera.far,n.pointShadow[m]=q,n.pointShadowMap[m]=ne,n.pointShadowMatrix[m]=N.shadow.matrix,w++}n.point[m]=O,m++}else if(N.isHemisphereLight){let O=e.get(N);O.skyColor.copy(N.color).multiplyScalar(W),O.groundColor.copy(N.groundColor).multiplyScalar(W),n.hemi[v]=O,v++}}y>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ie.LTC_FLOAT_1,n.rectAreaLTC2=Ie.LTC_FLOAT_2):(n.rectAreaLTC1=Ie.LTC_HALF_1,n.rectAreaLTC2=Ie.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=h,n.ambient[2]=u;let R=n.hash;(R.sunLength!==f||R.directionalLength!==g||R.pointLength!==m||R.spotLength!==b||R.rectAreaLength!==y||R.hemiLength!==v||R.numSunShadows!==p||R.numDirectionalShadows!==M||R.numPointShadows!==w||R.numSpotShadows!==_||R.numSpotMaps!==S||R.numLightProbes!==P)&&(n.sun.length=f,n.directional.length=g,n.spot.length=b,n.rectArea.length=y,n.point.length=m,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.directionalShadowMatrix.length=M,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-I,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=I,n.numLightProbes=P,R.sunLength=f,R.directionalLength=g,R.pointLength=m,R.spotLength=b,R.rectAreaLength=y,R.hemiLength=v,R.numSunShadows=p,R.numDirectionalShadows=M,R.numPointShadows=w,R.numSpotShadows=_,R.numSpotMaps=S,R.numLightProbes=P,n.version=RM++)}function l(c,d){let h=0,u=0,f=0,p=0,x=0,g=0,m=d.matrixWorldInverse;for(let b=0,y=c.length;b<y;b++){let v=c[b];if(v.isSunLight){let M=n.sun[h];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(m),h++}else if(v.isDirectionalLight){let M=n.directional[u];M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),u++}else if(v.isSpotLight){let M=n.spot[p];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let M=n.rectArea[x];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(m),a.identity(),r.copy(v.matrixWorld),r.premultiply(m),a.extractRotation(r),M.halfWidth.set(v.width*.5,0,0),M.halfHeight.set(0,v.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),x++}else if(v.isPointLight){let M=n.point[f];M.position.setFromMatrixPosition(v.matrixWorld),M.position.applyMatrix4(m),f++}else if(v.isHemisphereLight){let M=n.hemi[g];M.direction.setFromMatrixPosition(v.matrixWorld),M.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function d0(i){let e=new PM(i),t=[],n=[],s=[];function r(h){d.camera=h,t.length=0,n.length=0,s.length=0}function a(h){h.isLightProbeGrid?s.push(h):t.push(h)}function o(h){n.push(h)}function l(){e.setup(t),s.sort((h,u)=>h.priority-u.priority||h.id-u.id)}function c(h){e.setupView(t,h)}let d={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:d,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function IM(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new d0(i),e.set(s,[o])):r>=a.length?(o=new d0(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var LM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,NM=`uniform sampler2D shadow_pass;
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
}`,DM=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],kM=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],h0=new Qe,$o=new k,Eu=new k;function UM(i,e,t){let n=new Bs,s=new Ne,r=new Ne,a=new Et,o=new Mc,l=new Sc,c={},d=t.maxTextureSize,h={[Kn]:un,[un]:Kn,[mt]:mt},u=new Fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ne},radius:{value:4}},vertexShader:LM,fragmentShader:NM}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let p=new xt;p.setAttribute("position",new Xt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new $e(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=wr;let m=this.type;this.render=function(w,_,S){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||w.length===0)return;this.type===rm&&(Ge("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=wr);let I=i.getRenderTarget(),P=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),D=i.state;D.setBlending(Tr),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let V=m!==this.type;V&&_.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(X=>X.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,X=w.length;N<X;N++){let W=w[N],U=W.shadow;if(U===void 0){Ge("WebGLShadowMap:",W,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;s.copy(U.mapSize);let ne=U.getFrameExtents();s.multiply(ne),r.copy(U.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/ne.x),s.x=r.x*ne.x,U.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/ne.y),s.y=r.y*ne.y,U.mapSize.y=r.y));let O=i.state.buffers.depth.getReversed();if(U.camera._reversedDepth=O,U.map===null||V===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===_a){if(W.isPointLight){Ge("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new Ln(s.x,s.y,{format:Gs,type:wi,minFilter:Ut,magFilter:Ut,generateMipmaps:!1}),U.map.texture.name=W.name+".shadowMap",U.map.depthTexture=new us(s.x,s.y,Jn),U.map.depthTexture.name=W.name+".shadowMapDepth",U.map.depthTexture.format=cs,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=jt,U.map.depthTexture.magFilter=jt}else W.isPointLight?(U.map=new jo(s.x),U.map.depthTexture=new To(s.x,Si)):(U.map=new Ln(s.x,s.y),U.map.depthTexture=new us(s.x,s.y,Si)),U.map.depthTexture.name=W.name+".shadowMap",U.map.depthTexture.format=cs,this.type===wr?(U.map.depthTexture.compareFunction=O?uu:hu,U.map.depthTexture.minFilter=Ut,U.map.depthTexture.magFilter=Ut):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=jt,U.map.depthTexture.magFilter=jt);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==s.x||U.map.height!==s.y)&&U.map.setSize(s.x,s.y);let z=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();W.isPointLight!==!0&&U.updateMatrices(W,S);let q=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:S.layers;for(let $=0;$<z;$++){let ee=U.getCamera($);if(W.isPointLight){let G=U.camera,Z=U.matrix,ae=W.distance||G.far;ae!==G.far&&(G.far=ae,G.updateProjectionMatrix()),$o.setFromMatrixPosition(W.matrixWorld),G.position.copy($o),Eu.copy(G.position),Eu.add(DM[$]),G.up.copy(kM[$]),G.lookAt(Eu),G.updateMatrixWorld(),Z.makeTranslation(-$o.x,-$o.y,-$o.z),h0.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),U._frustum.setFromProjectionMatrix(h0,G.coordinateSystem,G.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)i.setRenderTarget(U.map,$),i.clear();else{$===0&&(i.setRenderTarget(U.map),i.clear());let G=U.getViewport($);a.set(r.x*G.x,r.y*G.y,r.x*G.z,r.y*G.w),D.viewport(a)}n=U.getFrustum($),v(_,S,ee,W,q,this.type)}U.isPointLightShadow!==!0&&this.type===_a&&b(U,S),U.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(I,P,R)};function b(w,_){let S=e.update(x);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,f.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),w.mapPass===null?w.mapPass=new Ln(s.x,s.y,{format:Gs,type:wi}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),u.uniforms.shadow_pass.value=w.map.depthTexture,u.uniforms.resolution.value.set(w.map.width,w.map.height),u.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(_,null,S,u,x,null),f.uniforms.shadow_pass.value=w.mapPass.texture,f.uniforms.resolution.value.set(w.map.width,w.map.height),f.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(_,null,S,f,x,null)}function y(w,_,S,I){let P=null,R=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(R!==void 0)P=R;else if(P=S.isPointLight===!0?l:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let D=P.uuid,V=_.uuid,N=c[D];N===void 0&&(N={},c[D]=N);let X=N[V];X===void 0&&(X=P.clone(),N[V]=X,_.addEventListener("dispose",M)),P=X}if(P.visible=_.visible,P.wireframe=_.wireframe,I===_a?P.side=_.shadowSide!==null?_.shadowSide:_.side:P.side=_.shadowSide!==null?_.shadowSide:h[_.side],P.alphaMap=_.alphaMap,P.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,P.map=_.map,P.clipShadows=_.clipShadows,P.clippingPlanes=_.clippingPlanes,P.clipIntersection=_.clipIntersection,P.displacementMap=_.displacementMap,P.displacementScale=_.displacementScale,P.displacementBias=_.displacementBias,P.wireframeLinewidth=_.wireframeLinewidth,P.linewidth=_.linewidth,S.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let D=i.properties.get(P);D.light=S}return P}function v(w,_,S,I,P,R){if(w.visible===!1)return;if(w.layers.test(P)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&R===_a)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let N=e.update(w),X=w.material;if(Array.isArray(X)){let W=N.groups;for(let U=0,ne=W.length;U<ne;U++){let O=W[U],z=X[O.materialIndex];if(z&&z.visible){let q=y(w,z,I,R);w.onBeforeShadow(i,w,_,S,N,q,O),i.renderBufferDirect(S,null,N,q,w,O),w.onAfterShadow(i,w,_,S,N,q,O)}}}else if(X.visible){let W=y(w,X,I,R);w.onBeforeShadow(i,w,_,S,N,W,null),i.renderBufferDirect(S,null,N,W,w,null),w.onAfterShadow(i,w,_,S,N,W,null)}}let V=w.children;for(let N=0,X=V.length;N<X;N++)v(V[N],_,S,I,P,R)}function M(w){w.target.removeEventListener("dispose",M);for(let S in c){let I=c[S],P=w.target.uuid;P in I&&(I[P].dispose(),delete I[P])}}}function FM(i,e){function t(){let F=!1,le=new Et,se=null,we=new Et(0,0,0,0);return{setMask:function(be){se!==be&&!F&&(i.colorMask(be,be,be,be),se=be)},setLocked:function(be){F=be},setClear:function(be,Me,He,st,ge){ge===!0&&(be*=st,Me*=st,He*=st),le.set(be,Me,He,st),we.equals(le)===!1&&(i.clearColor(be,Me,He,st),we.copy(le))},reset:function(){F=!1,se=null,we.set(-1,0,0,0)}}}function n(){let F=!1,le=!1,se=null,we=null,be=null;return{setReversed:function(Me){if(le!==Me){let He=e.get("EXT_clip_control");Me?He.clipControlEXT(He.LOWER_LEFT_EXT,He.ZERO_TO_ONE_EXT):He.clipControlEXT(He.LOWER_LEFT_EXT,He.NEGATIVE_ONE_TO_ONE_EXT),le=Me;let st=be;be=null,this.setClear(st)}},getReversed:function(){return le},setTest:function(Me){Me?ie(i.DEPTH_TEST):te(i.DEPTH_TEST)},setMask:function(Me){se!==Me&&!F&&(i.depthMask(Me),se=Me)},setFunc:function(Me){if(le&&(Me=Bm[Me]),we!==Me){switch(Me){case tc:i.depthFunc(i.NEVER);break;case nc:i.depthFunc(i.ALWAYS);break;case ic:i.depthFunc(i.LESS);break;case aa:i.depthFunc(i.LEQUAL);break;case sc:i.depthFunc(i.EQUAL);break;case rc:i.depthFunc(i.GEQUAL);break;case ac:i.depthFunc(i.GREATER);break;case oc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}we=Me}},setLocked:function(Me){F=Me},setClear:function(Me){be!==Me&&(be=Me,le&&(Me=1-Me),i.clearDepth(Me))},reset:function(){F=!1,se=null,we=null,be=null,le=!1}}}function s(){let F=!1,le=null,se=null,we=null,be=null,Me=null,He=null,st=null,ge=null;return{setTest:function(Ve){F||(Ve?ie(i.STENCIL_TEST):te(i.STENCIL_TEST))},setMask:function(Ve){le!==Ve&&!F&&(i.stencilMask(Ve),le=Ve)},setFunc:function(Ve,tt,Pe){(se!==Ve||we!==tt||be!==Pe)&&(i.stencilFunc(Ve,tt,Pe),se=Ve,we=tt,be=Pe)},setOp:function(Ve,tt,Pe){(Me!==Ve||He!==tt||st!==Pe)&&(i.stencilOp(Ve,tt,Pe),Me=Ve,He=tt,st=Pe)},setLocked:function(Ve){F=Ve},setClear:function(Ve){ge!==Ve&&(i.clearStencil(Ve),ge=Ve)},reset:function(){F=!1,le=null,se=null,we=null,be=null,Me=null,He=null,st=null,ge=null}}}let r=new t,a=new n,o=new s,l={},c=new WeakMap,d={},h={},u={},f=new WeakMap,p=[],x=null,g=!1,m=null,b=null,y=null,v=null,M=null,w=null,_=null,S=new Re(0,0,0),I=0,P=!1,R=null,D=null,V=null,N=null,X=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,ne=0,O=i.getParameter(i.VERSION);O.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(O)[1]),U=ne>=1):O.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),U=ne>=2);let z=null,q={},$=i.getParameter(i.SCISSOR_BOX),ee=i.getParameter(i.VIEWPORT),G=new Et().fromArray($),Z=new Et().fromArray(ee);function ae(F,le,se,we){let be=new Uint8Array(4),Me=i.createTexture();i.bindTexture(F,Me),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let He=0;He<se;He++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(le,0,i.RGBA,1,1,we,0,i.RGBA,i.UNSIGNED_BYTE,be):i.texImage2D(le+He,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,be);return Me}let pe={};pe[i.TEXTURE_2D]=ae(i.TEXTURE_2D,i.TEXTURE_2D,1),pe[i.TEXTURE_CUBE_MAP]=ae(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),pe[i.TEXTURE_2D_ARRAY]=ae(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),pe[i.TEXTURE_3D]=ae(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ie(i.DEPTH_TEST),a.setFunc(aa),vt(!1),dt(Xh),ie(i.CULL_FACE),Xe(Tr);function ie(F){d[F]!==!0&&(i.enable(F),d[F]=!0)}function te(F){d[F]!==!1&&(i.disable(F),d[F]=!1)}function ce(F,le){return u[F]!==le?(i.bindFramebuffer(F,le),u[F]=le,F===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=le),F===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=le),!0):!1}function J(F,le){let se=p,we=!1;if(F){se=f.get(le),se===void 0&&(se=[],f.set(le,se));let be=F.textures;if(se.length!==be.length||se[0]!==i.COLOR_ATTACHMENT0){for(let Me=0,He=be.length;Me<He;Me++)se[Me]=i.COLOR_ATTACHMENT0+Me;se.length=be.length,we=!0}}else se[0]!==i.BACK&&(se[0]=i.BACK,we=!0);we&&i.drawBuffers(se)}function he(F){return x!==F?(i.useProgram(F),x=F,!0):!1}let ue={[Ar]:i.FUNC_ADD,[om]:i.FUNC_SUBTRACT,[lm]:i.FUNC_REVERSE_SUBTRACT};ue[cm]=i.MIN,ue[dm]=i.MAX;let me={[hm]:i.ZERO,[um]:i.ONE,[fm]:i.SRC_COLOR,[Yh]:i.SRC_ALPHA,[vm]:i.SRC_ALPHA_SATURATE,[xm]:i.DST_COLOR,[mm]:i.DST_ALPHA,[pm]:i.ONE_MINUS_SRC_COLOR,[jh]:i.ONE_MINUS_SRC_ALPHA,[ym]:i.ONE_MINUS_DST_COLOR,[gm]:i.ONE_MINUS_DST_ALPHA,[bm]:i.CONSTANT_COLOR,[_m]:i.ONE_MINUS_CONSTANT_COLOR,[Mm]:i.CONSTANT_ALPHA,[Sm]:i.ONE_MINUS_CONSTANT_ALPHA};function Xe(F,le,se,we,be,Me,He,st,ge,Ve){if(F===Tr){g===!0&&(te(i.BLEND),g=!1);return}if(g===!1&&(ie(i.BLEND),g=!0),F!==am){if(F!==m||Ve!==P){if((b!==Ar||M!==Ar)&&(i.blendEquation(i.FUNC_ADD),b=Ar,M=Ar),Ve)switch(F){case Ma:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zn:i.blendFunc(i.ONE,i.ONE);break;case qh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case $h:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ye("WebGLState: Invalid blending: ",F);break}else switch(F){case Ma:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case qh:Ye("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case $h:Ye("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ye("WebGLState: Invalid blending: ",F);break}y=null,v=null,w=null,_=null,S.set(0,0,0),I=0,m=F,P=Ve}return}be=be||le,Me=Me||se,He=He||we,(le!==b||be!==M)&&(i.blendEquationSeparate(ue[le],ue[be]),b=le,M=be),(se!==y||we!==v||Me!==w||He!==_)&&(i.blendFuncSeparate(me[se],me[we],me[Me],me[He]),y=se,v=we,w=Me,_=He),(st.equals(S)===!1||ge!==I)&&(i.blendColor(st.r,st.g,st.b,ge),S.copy(st),I=ge),m=F,P=!1}function je(F,le){F.side===mt?te(i.CULL_FACE):ie(i.CULL_FACE);let se=F.side===un;le&&(se=!se),vt(se),F.blending===Ma&&F.transparent===!1?Xe(Tr):Xe(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let we=F.stencilWrite;o.setTest(we),we&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Ot(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ie(i.SAMPLE_ALPHA_TO_COVERAGE):te(i.SAMPLE_ALPHA_TO_COVERAGE)}function vt(F){R!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),R=F)}function dt(F){F!==im?(ie(i.CULL_FACE),F!==D&&(F===Xh?i.cullFace(i.BACK):F===sm?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):te(i.CULL_FACE),D=F}function cn(F){F!==V&&(U&&i.lineWidth(F),V=F)}function Ot(F,le,se){F?(ie(i.POLYGON_OFFSET_FILL),(N!==le||X!==se)&&(N=le,X=se,a.getReversed()&&(le=-le,se=-se),i.polygonOffset(le,se))):te(i.POLYGON_OFFSET_FILL)}function wn(F){F?ie(i.SCISSOR_TEST):te(i.SCISSOR_TEST)}function Tn(F){F===void 0&&(F=i.TEXTURE0+W-1),z!==F&&(i.activeTexture(F),z=F)}function sn(F,le,se){se===void 0&&(z===null?se=i.TEXTURE0+W-1:se=z);let we=q[se];we===void 0&&(we={type:void 0,texture:void 0},q[se]=we),(we.type!==F||we.texture!==le)&&(z!==se&&(i.activeTexture(se),z=se),i.bindTexture(F,le||pe[F]),we.type=F,we.texture=le)}function H(){let F=q[z];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function An(){try{i.compressedTexImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Gt(){try{i.compressedTexImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Ht(){try{i.texSubImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Ce(){try{i.texSubImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Qt(){try{i.compressedTexSubImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function We(){try{i.compressedTexSubImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function Je(){try{i.texStorage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function L(){try{i.texStorage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function A(){try{i.texImage2D(...arguments)}catch(F){Ye("WebGLState:",F)}}function j(){try{i.texImage3D(...arguments)}catch(F){Ye("WebGLState:",F)}}function fe(F){return h[F]!==void 0?h[F]:i.getParameter(F)}function de(F,le){h[F]!==le&&(i.pixelStorei(F,le),h[F]=le)}function _e(F){G.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),G.copy(F))}function Ae(F){Z.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),Z.copy(F))}function re(F,le){let se=c.get(le);se===void 0&&(se=new WeakMap,c.set(le,se));let we=se.get(F);we===void 0&&(we=i.getUniformBlockIndex(le,F.name),i.uniformBlockBinding(le,we,we),se.set(F,we))}function oe(F,le,se){let be=c.get(le).get(F);l[be]!==se&&(i.bindBufferBase(i.UNIFORM_BUFFER,be,se),l[be]=se)}function Se(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),d={},h={},z=null,q={},u={},l={},f=new WeakMap,p=[],x=null,g=!1,m=null,b=null,y=null,v=null,M=null,w=null,_=null,S=new Re(0,0,0),I=0,P=!1,R=null,D=null,V=null,N=null,X=null,G.set(0,0,i.canvas.width,i.canvas.height),Z.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ie,disable:te,bindFramebuffer:ce,drawBuffers:J,useProgram:he,setBlending:Xe,setMaterial:je,setFlipSided:vt,setCullFace:dt,setLineWidth:cn,setPolygonOffset:Ot,setScissorTest:wn,activeTexture:Tn,bindTexture:sn,unbindTexture:H,compressedTexImage2D:An,compressedTexImage3D:Gt,texImage2D:A,texImage3D:j,pixelStorei:de,getParameter:fe,updateUBOMapping:re,uniformBlockBinding:oe,texStorage2D:Je,texStorage3D:L,texSubImage2D:Ht,texSubImage3D:Ce,compressedTexSubImage2D:Qt,compressedTexSubImage3D:We,scissor:_e,viewport:Ae,reset:Se}}function OM(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ne,d=new WeakMap,h=new Set,u,f=new WeakMap,p=new Set,x=new FinalizationRegistry(L=>p.delete(L)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(L,A){return g?new OffscreenCanvas(L,A):ca("canvas")}function b(L,A,j){let fe=1,de=Je(L);if((de.width>j||de.height>j)&&(fe=j/Math.max(de.width,de.height)),fe<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let _e=Math.floor(fe*de.width),Ae=Math.floor(fe*de.height);u===void 0&&(u=m(_e,Ae));let re=A?m(_e,Ae):u;return re.width=_e,re.height=Ae,re.getContext("2d").drawImage(L,0,0,_e,Ae),Ge("WebGLRenderer: Texture has been resized from ("+de.width+"x"+de.height+") to ("+_e+"x"+Ae+")."),re}else return"data"in L&&Ge("WebGLRenderer: Image in DataTexture is too big ("+de.width+"x"+de.height+")."),L;return L}function y(L){return L.generateMipmaps}function v(L){i.generateMipmap(L)}function M(L){return L.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?i.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(L,A,j,fe,de,_e=!1){if(L!==null){if(i[L]!==void 0)return i[L];Ge("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let Ae;fe&&(Ae=e.get("EXT_texture_norm16"),Ae||Ge("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let re=A;if(A===i.RED&&(j===i.FLOAT&&(re=i.R32F),j===i.HALF_FLOAT&&(re=i.R16F),j===i.UNSIGNED_BYTE&&(re=i.R8),j===i.UNSIGNED_SHORT&&Ae&&(re=Ae.R16_EXT),j===i.SHORT&&Ae&&(re=Ae.R16_SNORM_EXT)),A===i.RED_INTEGER&&(j===i.UNSIGNED_BYTE&&(re=i.R8UI),j===i.UNSIGNED_SHORT&&(re=i.R16UI),j===i.UNSIGNED_INT&&(re=i.R32UI),j===i.BYTE&&(re=i.R8I),j===i.SHORT&&(re=i.R16I),j===i.INT&&(re=i.R32I)),A===i.RG&&(j===i.FLOAT&&(re=i.RG32F),j===i.HALF_FLOAT&&(re=i.RG16F),j===i.UNSIGNED_BYTE&&(re=i.RG8),j===i.UNSIGNED_SHORT&&Ae&&(re=Ae.RG16_EXT),j===i.SHORT&&Ae&&(re=Ae.RG16_SNORM_EXT)),A===i.RG_INTEGER&&(j===i.UNSIGNED_BYTE&&(re=i.RG8UI),j===i.UNSIGNED_SHORT&&(re=i.RG16UI),j===i.UNSIGNED_INT&&(re=i.RG32UI),j===i.BYTE&&(re=i.RG8I),j===i.SHORT&&(re=i.RG16I),j===i.INT&&(re=i.RG32I)),A===i.RGB_INTEGER&&(j===i.UNSIGNED_BYTE&&(re=i.RGB8UI),j===i.UNSIGNED_SHORT&&(re=i.RGB16UI),j===i.UNSIGNED_INT&&(re=i.RGB32UI),j===i.BYTE&&(re=i.RGB8I),j===i.SHORT&&(re=i.RGB16I),j===i.INT&&(re=i.RGB32I)),A===i.RGBA_INTEGER&&(j===i.UNSIGNED_BYTE&&(re=i.RGBA8UI),j===i.UNSIGNED_SHORT&&(re=i.RGBA16UI),j===i.UNSIGNED_INT&&(re=i.RGBA32UI),j===i.BYTE&&(re=i.RGBA8I),j===i.SHORT&&(re=i.RGBA16I),j===i.INT&&(re=i.RGBA32I)),A===i.RGB&&(j===i.UNSIGNED_SHORT&&Ae&&(re=Ae.RGB16_EXT),j===i.SHORT&&Ae&&(re=Ae.RGB16_SNORM_EXT),j===i.UNSIGNED_INT_5_9_9_9_REV&&(re=i.RGB9_E5),j===i.UNSIGNED_INT_10F_11F_11F_REV&&(re=i.R11F_G11F_B10F)),A===i.RGBA){let oe=_e?uo:at.getTransfer(de);j===i.FLOAT&&(re=i.RGBA32F),j===i.HALF_FLOAT&&(re=i.RGBA16F),j===i.UNSIGNED_BYTE&&(re=oe===Tt?i.SRGB8_ALPHA8:i.RGBA8),j===i.UNSIGNED_SHORT&&Ae&&(re=Ae.RGBA16_EXT),j===i.SHORT&&Ae&&(re=Ae.RGBA16_SNORM_EXT),j===i.UNSIGNED_SHORT_4_4_4_4&&(re=i.RGBA4),j===i.UNSIGNED_SHORT_5_5_5_1&&(re=i.RGB5_A1)}return(re===i.R16F||re===i.R32F||re===i.RG16F||re===i.RG32F||re===i.RGBA16F||re===i.RGBA32F)&&e.get("EXT_color_buffer_float"),re}function _(L,A){let j;return L?A===null||A===Si||A===Cr?j=i.DEPTH24_STENCIL8:A===Jn?j=i.DEPTH32F_STENCIL8:A===Aa&&(j=i.DEPTH24_STENCIL8,Ge("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===Si||A===Cr?j=i.DEPTH_COMPONENT24:A===Jn?j=i.DEPTH_COMPONENT32F:A===Aa&&(j=i.DEPTH_COMPONENT16),j}function S(L,A){return y(L)===!0||L.isFramebufferTexture&&L.minFilter!==jt&&L.minFilter!==Ut?Math.log2(Math.max(A.width,A.height))+1:L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?A.mipmaps.length:1}function I(L){let A=new WeakRef(L);n.get(L).__ref=A,p.add(A),x.register(L,A,A)}function P(L){let A=n.get(L).__ref;A!==void 0&&(p.delete(A),x.unregister(A))}function R(L){V(L.target)}function D(L){N(L.target)}function V(L){L.removeEventListener("dispose",R),P(L),W(L),L.isVideoTexture&&d.delete(L),L.isHTMLTexture&&h.delete(L)}function N(L){L.removeEventListener("dispose",D),P(L),ne(L)}function X(){for(let L of p){let A=L.deref();A!==void 0&&(A.isRenderTarget===!0?N(A):V(A))}p.clear(),h.clear()}function W(L){let A=n.get(L);if(A.__webglInit===void 0)return;let j=L.source,fe=f.get(j);if(fe){let de=fe[A.__cacheKey];de.usedTimes--,de.usedTimes===0&&U(L),Object.keys(fe).length===0&&f.delete(j)}n.remove(L)}function U(L){let A=n.get(L);i.deleteTexture(A.__webglTexture);let j=L.source,fe=f.get(j);delete fe[A.__cacheKey],a.memory.textures--}function ne(L){let A=n.get(L);A.__depthDisposeCallback&&A.__depthDisposeCallback();let j=L.depthTexture;if(j&&j.renderTarget===L&&V(j),L.isWebGLCubeRenderTarget)for(let de=0;de<6;de++){if(Array.isArray(A.__webglFramebuffer[de]))for(let _e=0;_e<A.__webglFramebuffer[de].length;_e++)i.deleteFramebuffer(A.__webglFramebuffer[de][_e]);else i.deleteFramebuffer(A.__webglFramebuffer[de]);A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer[de])}else{if(Array.isArray(A.__webglFramebuffer))for(let de=0;de<A.__webglFramebuffer.length;de++)i.deleteFramebuffer(A.__webglFramebuffer[de]);else i.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&i.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&i.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let de=0;de<A.__webglColorRenderbuffer.length;de++)A.__webglColorRenderbuffer[de]&&i.deleteRenderbuffer(A.__webglColorRenderbuffer[de]);A.__webglDepthRenderbuffer&&i.deleteRenderbuffer(A.__webglDepthRenderbuffer)}let fe=L.textures;for(let de=0,_e=fe.length;de<_e;de++){let Ae=n.get(fe[de]);Ae.__webglTexture&&(i.deleteTexture(Ae.__webglTexture),a.memory.textures--),n.remove(fe[de])}n.remove(L)}let O=0;function z(){O=0}function q(){return O}function $(L){O=L}function ee(){let L=O;return L>=s.maxTextures&&Ge("WebGLTextures: Trying to use "+(L+1)+" texture units while this GPU supports only "+s.maxTextures),O+=1,L}function G(L){let A=[];return A.push(L.wrapS),A.push(L.wrapT),A.push(L.wrapR||0),A.push(L.magFilter),A.push(L.minFilter),A.push(L.anisotropy),A.push(L.internalFormat),A.push(L.format),A.push(L.type),A.push(L.generateMipmaps),A.push(L.mipmapsAutoUpdate),A.push(L.premultiplyAlpha),A.push(L.flipY),A.push(L.unpackAlignment),A.push(L.colorSpace),A.join()}function Z(L,A){let j=n.get(L);if(L.isVideoTexture&&Qt(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&j.__version!==L.version){let fe=L.image;if(fe===null)Ge("WebGLRenderer: Texture marked for update but no image data found.");else if(fe.complete===!1)Ge("WebGLRenderer: Texture marked for update but image is incomplete");else{je(j,L,A);return}}else L.isExternalTexture&&(j.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,j.__webglTexture,i.TEXTURE0+A)}function ae(L,A){let j=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&j.__version!==L.version){je(j,L,A);return}else L.isExternalTexture&&(j.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,j.__webglTexture,i.TEXTURE0+A)}function pe(L,A){let j=n.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&j.__version!==L.version){je(j,L,A);return}t.bindTexture(i.TEXTURE_3D,j.__webglTexture,i.TEXTURE0+A)}function ie(L,A){let j=n.get(L);if(L.version>0&&j.__version!==L.version){vt(j,L,A);return}t.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture,i.TEXTURE0+A)}let te={[vn]:i.REPEAT,[si]:i.CLAMP_TO_EDGE,[oa]:i.MIRRORED_REPEAT},ce={[jt]:i.NEAREST,[Dc]:i.NEAREST_MIPMAP_NEAREST,[Rr]:i.NEAREST_MIPMAP_LINEAR,[Ut]:i.LINEAR,[Ta]:i.LINEAR_MIPMAP_NEAREST,[Bn]:i.LINEAR_MIPMAP_LINEAR},J={[Im]:i.NEVER,[fu]:i.ALWAYS,[Lm]:i.LESS,[hu]:i.LEQUAL,[Nm]:i.EQUAL,[uu]:i.GEQUAL,[Dm]:i.GREATER,[km]:i.NOTEQUAL};function he(L,A){if(A.type===Jn&&e.has("OES_texture_float_linear")===!1&&(A.magFilter===Ut||A.magFilter===Ta||A.magFilter===Rr||A.magFilter===Bn||A.minFilter===Ut||A.minFilter===Ta||A.minFilter===Rr||A.minFilter===Bn)&&Ge("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(L,i.TEXTURE_WRAP_S,te[A.wrapS]),i.texParameteri(L,i.TEXTURE_WRAP_T,te[A.wrapT]),(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)&&i.texParameteri(L,i.TEXTURE_WRAP_R,te[A.wrapR]),i.texParameteri(L,i.TEXTURE_MAG_FILTER,ce[A.magFilter]),i.texParameteri(L,i.TEXTURE_MIN_FILTER,ce[A.minFilter]),A.compareFunction&&(i.texParameteri(L,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(L,i.TEXTURE_COMPARE_FUNC,J[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===jt||A.minFilter!==Rr&&A.minFilter!==Bn||A.type===Jn&&e.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||n.get(A).__currentAnisotropy){let j=e.get("EXT_texture_filter_anisotropic");i.texParameterf(L,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,s.getMaxAnisotropy())),n.get(A).__currentAnisotropy=A.anisotropy}}}function ue(L,A){let j=!1;L.__webglInit===void 0&&(L.__webglInit=!0,A.addEventListener("dispose",R),I(A));let fe=A.source,de=f.get(fe);de===void 0&&(de={},f.set(fe,de));let _e=G(A);if(_e!==L.__cacheKey){de[_e]===void 0&&(de[_e]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,j=!0),de[_e].usedTimes++;let Ae=de[L.__cacheKey];Ae!==void 0&&(de[L.__cacheKey].usedTimes--,Ae.usedTimes===0&&U(A)),L.__cacheKey=_e,L.__webglTexture=de[_e].texture}return j}function me(L,A,j){return Math.floor(Math.floor(L/j)/A)}function Xe(L,A,j,fe){let _e=L.updateRanges;if(_e.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,A.width,A.height,j,fe,A.data);else{_e.sort((F,le)=>F.start-le.start);let Ae=0;for(let F=1;F<_e.length;F++){let le=_e[Ae],se=_e[F],we=le.start+le.count,be=me(se.start,A.width,4),Me=me(le.start,A.width,4);se.start<=we+1&&be===Me&&me(se.start+se.count-1,A.width,4)===be?le.count=Math.max(le.count,se.start+se.count-le.start):(++Ae,_e[Ae]=se)}_e.length=Ae+1;let re=t.getParameter(i.UNPACK_ROW_LENGTH),oe=t.getParameter(i.UNPACK_SKIP_PIXELS),Se=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,A.width);for(let F=0,le=_e.length;F<le;F++){let se=_e[F],we=Math.floor(se.start/4),be=Math.ceil(se.count/4),Me=we%A.width,He=Math.floor(we/A.width),st=be,ge=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Me),t.pixelStorei(i.UNPACK_SKIP_ROWS,He),t.texSubImage2D(i.TEXTURE_2D,0,Me,He,st,ge,j,fe,A.data)}L.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,re),t.pixelStorei(i.UNPACK_SKIP_PIXELS,oe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Se)}}function je(L,A,j){let fe=i.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(fe=i.TEXTURE_2D_ARRAY),A.isData3DTexture&&(fe=i.TEXTURE_3D);let de=ue(L,A),_e=A.source;t.bindTexture(fe,L.__webglTexture,i.TEXTURE0+j);let Ae=n.get(_e);if(_e.version!==Ae.__version||de===!0){if(t.activeTexture(i.TEXTURE0+j),(typeof ImageBitmap<"u"&&A.image instanceof ImageBitmap)===!1){let ge=at.getPrimaries(at.workingColorSpace),Ve=A.colorSpace===Ti?null:at.getPrimaries(A.colorSpace),tt=A.colorSpace===Ti||ge===Ve?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt)}t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment);let oe=b(A.image,!1,s.maxTextureSize);oe=We(A,oe);let Se=r.convert(A.format,A.colorSpace),F=r.convert(A.type),le=w(A.internalFormat,Se,F,A.normalized,A.colorSpace,A.isVideoTexture);he(fe,A);let se,we=A.mipmaps,be=A.isVideoTexture!==!0,Me=Ae.__version===void 0||de===!0,He=_e.dataReady,st=S(A,oe);if(A.isDepthTexture)le=_(A.format===vs,A.type),Me&&(be?t.texStorage2D(i.TEXTURE_2D,1,le,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,le,oe.width,oe.height,0,Se,F,null));else if(A.isDataTexture)if(we.length>0){be&&Me&&t.texStorage2D(i.TEXTURE_2D,st,le,we[0].width,we[0].height);for(let ge=0,Ve=we.length;ge<Ve;ge++)se=we[ge],be?He&&t.texSubImage2D(i.TEXTURE_2D,ge,0,0,se.width,se.height,Se,F,se.data):t.texImage2D(i.TEXTURE_2D,ge,le,se.width,se.height,0,Se,F,se.data);A.generateMipmaps=!1}else be?(Me&&t.texStorage2D(i.TEXTURE_2D,st,le,oe.width,oe.height),He&&Xe(A,oe,Se,F)):t.texImage2D(i.TEXTURE_2D,0,le,oe.width,oe.height,0,Se,F,oe.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){be&&Me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,st,le,we[0].width,we[0].height,oe.depth);for(let ge=0,Ve=we.length;ge<Ve;ge++)if(se=we[ge],A.format!==oi)if(Se!==null)if(be){if(He)if(A.layerUpdates.size>0){let tt=Tu(se.width,se.height,A.format,A.type);for(let Pe of A.layerUpdates){let At=se.data.subarray(Pe*tt/se.data.BYTES_PER_ELEMENT,(Pe+1)*tt/se.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ge,0,0,Pe,se.width,se.height,1,Se,At)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ge,0,0,0,se.width,se.height,oe.depth,Se,se.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ge,le,se.width,se.height,oe.depth,0,se.data,0,0);else Ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else be?He&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,ge,0,0,0,se.width,se.height,oe.depth,Se,F,se.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ge,le,se.width,se.height,oe.depth,0,Se,F,se.data);A.layerUpdates.size>0&&A.clearLayerUpdates()}else{be&&Me&&t.texStorage2D(i.TEXTURE_2D,st,le,we[0].width,we[0].height);for(let ge=0,Ve=we.length;ge<Ve;ge++)se=we[ge],A.format!==oi?Se!==null?be?He&&t.compressedTexSubImage2D(i.TEXTURE_2D,ge,0,0,se.width,se.height,Se,se.data):t.compressedTexImage2D(i.TEXTURE_2D,ge,le,se.width,se.height,0,se.data):Ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):be?He&&t.texSubImage2D(i.TEXTURE_2D,ge,0,0,se.width,se.height,Se,F,se.data):t.texImage2D(i.TEXTURE_2D,ge,le,se.width,se.height,0,Se,F,se.data)}else if(A.isDataArrayTexture)if(be){if(Me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,st,le,oe.width,oe.height,oe.depth),He)if(A.layerUpdates.size>0){let ge=Tu(oe.width,oe.height,A.format,A.type);for(let Ve of A.layerUpdates){let tt=oe.data.subarray(Ve*ge/oe.data.BYTES_PER_ELEMENT,(Ve+1)*ge/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ve,oe.width,oe.height,1,Se,F,tt)}A.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,Se,F,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,le,oe.width,oe.height,oe.depth,0,Se,F,oe.data);else if(A.isData3DTexture)be?(Me&&t.texStorage3D(i.TEXTURE_3D,st,le,oe.width,oe.height,oe.depth),He&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,Se,F,oe.data)):t.texImage3D(i.TEXTURE_3D,0,le,oe.width,oe.height,oe.depth,0,Se,F,oe.data);else if(A.isFramebufferTexture){if(Me)if(be)t.texStorage2D(i.TEXTURE_2D,st,le,oe.width,oe.height);else{let ge=oe.width,Ve=oe.height;for(let tt=0;tt<st;tt++)t.texImage2D(i.TEXTURE_2D,tt,le,ge,Ve,0,Se,F,null),ge>>=1,Ve>>=1}}else if(A.isHTMLTexture){if("texElementImage2D"in i){let ge=i.canvas;if(ge.hasAttribute("layoutsubtree")||ge.setAttribute("layoutsubtree","true"),oe.parentNode!==ge){ge.appendChild(oe),h.add(A),ge.onpaint=Ve=>{let tt=Ve.changedElements;for(let Pe of h)tt.includes(Pe.image)&&(Pe.needsUpdate=!0)},ge.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,oe);else{let tt=i.RGBA,Pe=i.RGBA,At=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,tt,Pe,At,oe)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(we.length>0){if(be&&Me){let ge=Je(we[0]);t.texStorage2D(i.TEXTURE_2D,st,le,ge.width,ge.height)}for(let ge=0,Ve=we.length;ge<Ve;ge++)se=we[ge],be?He&&t.texSubImage2D(i.TEXTURE_2D,ge,0,0,Se,F,se):t.texImage2D(i.TEXTURE_2D,ge,le,Se,F,se);A.generateMipmaps=!1}else if(be){if(Me){let ge=Je(oe);t.texStorage2D(i.TEXTURE_2D,st,le,ge.width,ge.height)}He&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Se,F,oe)}else t.texImage2D(i.TEXTURE_2D,0,le,Se,F,oe);y(A)&&A.mipmapsAutoUpdate===!0&&v(fe),Ae.__version=_e.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function vt(L,A,j){if(A.image.length!==6)return;let fe=ue(L,A),de=A.source;t.bindTexture(i.TEXTURE_CUBE_MAP,L.__webglTexture,i.TEXTURE0+j);let _e=n.get(de);if(de.version!==_e.__version||fe===!0){t.activeTexture(i.TEXTURE0+j);let Ae=at.getPrimaries(at.workingColorSpace),re=A.colorSpace===Ti?null:at.getPrimaries(A.colorSpace),oe=A.colorSpace===Ti||Ae===re?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,A.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,A.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,oe);let Se=A.isCompressedTexture||A.image[0].isCompressedTexture,F=A.image[0]&&A.image[0].isDataTexture,le=[];for(let Pe=0;Pe<6;Pe++)!Se&&!F?le[Pe]=b(A.image[Pe],!0,s.maxCubemapSize):le[Pe]=F?A.image[Pe].image:A.image[Pe],le[Pe]=We(A,le[Pe]);let se=le[0],we=r.convert(A.format,A.colorSpace),be=r.convert(A.type),Me=w(A.internalFormat,we,be,A.normalized,A.colorSpace),He=A.isVideoTexture!==!0,st=_e.__version===void 0||fe===!0,ge=de.dataReady,Ve=S(A,se);he(i.TEXTURE_CUBE_MAP,A);let tt;if(A.isDepthTexture){if(Me=_(A.format===vs,A.type),st)if(He)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,Me,se.width,se.height);else for(let Pe=0;Pe<6;Pe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,0,Me,se.width,se.height,0,we,be,null)}else if(Se){He&&st&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,Me,se.width,se.height);for(let Pe=0;Pe<6;Pe++){tt=le[Pe].mipmaps;for(let At=0;At<tt.length;At++){let rn=tt[At];A.format!==oi?we!==null?He?ge&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At,0,0,rn.width,rn.height,we,rn.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At,Me,rn.width,rn.height,0,rn.data):Ge("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):He?ge&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At,0,0,rn.width,rn.height,we,be,rn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At,Me,rn.width,rn.height,0,we,be,rn.data)}}}else{if(tt=A.mipmaps,He&&st){tt.length>0&&Ve++;let Pe=Je(le[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ve,Me,Pe.width,Pe.height)}for(let Pe=0;Pe<6;Pe++)if(F){He?ge&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,0,0,0,le[Pe].width,le[Pe].height,we,be,le[Pe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,0,Me,le[Pe].width,le[Pe].height,0,we,be,le[Pe].data);for(let At=0;At<tt.length;At++){let Rs=tt[At].image[Pe].image;He?ge&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At+1,0,0,Rs.width,Rs.height,we,be,Rs.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At+1,Me,Rs.width,Rs.height,0,we,be,Rs.data)}}else{He?ge&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,0,0,0,we,be,le[Pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,0,Me,we,be,le[Pe]);for(let At=0;At<tt.length;At++){let rn=tt[At];He?ge&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At+1,0,0,we,be,rn.image[Pe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pe,At+1,Me,we,be,rn.image[Pe])}}}y(A)&&A.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),_e.__version=de.version,A.onUpdate&&A.onUpdate(A)}L.__version=A.version}function dt(L,A,j,fe,de,_e){let Ae=r.convert(j.format,j.colorSpace),re=r.convert(j.type),oe=w(j.internalFormat,Ae,re,j.normalized,j.colorSpace),Se=n.get(A),F=n.get(j);if(F.__renderTarget=A,!Se.__hasExternalTextures){let le=Math.max(1,A.width>>_e),se=Math.max(1,A.height>>_e);de===i.TEXTURE_3D||de===i.TEXTURE_2D_ARRAY?t.texImage3D(de,_e,oe,le,se,A.depth,0,Ae,re,null):t.texImage2D(de,_e,oe,le,se,0,Ae,re,null)}t.bindFramebuffer(i.FRAMEBUFFER,L),Ce(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,de,F.__webglTexture,0,Ht(A)):(de===i.TEXTURE_2D||de>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&de<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,fe,de,F.__webglTexture,_e),t.bindFramebuffer(i.FRAMEBUFFER,null)}function cn(L,A,j){if(i.bindRenderbuffer(i.RENDERBUFFER,L),A.depthBuffer){let fe=A.depthTexture,de=fe&&fe.isDepthTexture?fe.type:null,_e=_(A.stencilBuffer,de),Ae=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Ce(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ht(A),_e,A.width,A.height):j?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ht(A),_e,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,_e,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ae,i.RENDERBUFFER,L)}else{let fe=A.textures;for(let de=0;de<fe.length;de++){let _e=fe[de],Ae=r.convert(_e.format,_e.colorSpace),re=r.convert(_e.type),oe=w(_e.internalFormat,Ae,re,_e.normalized,_e.colorSpace);Ce(A)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ht(A),oe,A.width,A.height):j?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ht(A),oe,A.width,A.height):i.renderbufferStorage(i.RENDERBUFFER,oe,A.width,A.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ot(L,A,j){let fe=A.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,L),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let de=n.get(A.depthTexture);de.__renderTarget=A;let _e=fe?A.depthTexture.image[0]:A.depthTexture.image;(!de.__webglTexture||_e.width!==A.width||_e.height!==A.height)&&(_e.width=A.width,_e.height=A.height,A.depthTexture.needsUpdate=!0),fe?ie(A.depthTexture,0):Z(A.depthTexture,0);let Ae=de.__webglTexture,re=Ht(A),oe=fe?i.TEXTURE_CUBE_MAP_POSITIVE_X+j:i.TEXTURE_2D,Se=A.depthTexture.format===vs?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(A.depthTexture.format===cs)Ce(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Se,oe,Ae,0,re):i.framebufferTexture2D(i.FRAMEBUFFER,Se,oe,Ae,0);else if(A.depthTexture.format===vs)Ce(A)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Se,oe,Ae,0,re):i.framebufferTexture2D(i.FRAMEBUFFER,Se,oe,Ae,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function wn(L){let A=n.get(L),j=L.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==L.depthTexture){let fe=L.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),fe){let de=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,fe.removeEventListener("dispose",de)};fe.addEventListener("dispose",de),A.__depthDisposeCallback=de}A.__boundDepthTexture=fe}if(L.depthTexture&&!A.__autoAllocateDepthBuffer)if(j)for(let fe=0;fe<6;fe++)Ot(A.__webglFramebuffer[fe],L,fe);else L.texture.mipmaps.length>0?Ot(A.__webglFramebuffer[0],L,0):Ot(A.__webglFramebuffer,L,0);else if(j){A.__webglDepthbuffer=[];for(let fe=0;fe<6;fe++)if(t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[fe]),A.__webglDepthbuffer[fe]===void 0)A.__webglDepthbuffer[fe]=i.createRenderbuffer(),cn(A.__webglDepthbuffer[fe],L,!1);else{let de=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=A.__webglDepthbuffer[fe];i.bindRenderbuffer(i.RENDERBUFFER,_e),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,_e)}}else if(L.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=i.createRenderbuffer(),cn(A.__webglDepthbuffer,L,!1);else{let de=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=A.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,_e),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,_e)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Tn(L,A,j){let fe=n.get(L);A!==void 0&&dt(fe.__webglFramebuffer,L,L.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),j!==void 0&&wn(L)}function sn(L){let A=L.texture,j=n.get(L),fe=n.get(A);L.addEventListener("dispose",D),I(L);let de=L.textures,_e=L.isWebGLCubeRenderTarget===!0,Ae=de.length>1;if(Ae||(fe.__webglTexture===void 0&&(fe.__webglTexture=i.createTexture()),fe.__version=A.version,a.memory.textures++),_e){j.__webglFramebuffer=[];for(let re=0;re<6;re++)if(A.mipmaps.length>0){j.__webglFramebuffer[re]=[];for(let oe=0;oe<A.mipmaps.length;oe++)j.__webglFramebuffer[re][oe]=i.createFramebuffer()}else j.__webglFramebuffer[re]=i.createFramebuffer()}else{if(A.mipmaps.length>0){j.__webglFramebuffer=[];for(let re=0;re<A.mipmaps.length;re++)j.__webglFramebuffer[re]=i.createFramebuffer()}else j.__webglFramebuffer=i.createFramebuffer();if(Ae)for(let re=0,oe=de.length;re<oe;re++){let Se=n.get(de[re]);Se.__webglTexture===void 0&&(Se.__webglTexture=i.createTexture(),a.memory.textures++)}if(L.samples>0&&Ce(L)===!1){j.__webglMultisampledFramebuffer=i.createFramebuffer(),j.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,j.__webglMultisampledFramebuffer);for(let re=0;re<de.length;re++){let oe=de[re];j.__webglColorRenderbuffer[re]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,j.__webglColorRenderbuffer[re]);let Se=r.convert(oe.format,oe.colorSpace),F=r.convert(oe.type),le=w(oe.internalFormat,Se,F,oe.normalized,oe.colorSpace,L.isXRRenderTarget===!0),se=Ht(L);i.renderbufferStorageMultisample(i.RENDERBUFFER,se,le,L.width,L.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,j.__webglColorRenderbuffer[re])}i.bindRenderbuffer(i.RENDERBUFFER,null),L.depthBuffer&&(j.__webglDepthRenderbuffer=i.createRenderbuffer(),cn(j.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(_e){t.bindTexture(i.TEXTURE_CUBE_MAP,fe.__webglTexture),he(i.TEXTURE_CUBE_MAP,A);for(let re=0;re<6;re++)if(A.mipmaps.length>0)for(let oe=0;oe<A.mipmaps.length;oe++)dt(j.__webglFramebuffer[re][oe],L,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,oe);else dt(j.__webglFramebuffer[re],L,A,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);y(A)?v(i.TEXTURE_CUBE_MAP):A.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}else if(Ae){for(let re=0,oe=de.length;re<oe;re++){let Se=de[re],F=n.get(Se),le=i.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(le=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(le,F.__webglTexture),he(le,Se),dt(j.__webglFramebuffer,L,Se,i.COLOR_ATTACHMENT0+re,le,0),y(Se)&&v(le)}t.unbindTexture()}else{let re=i.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(re=L.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(re,fe.__webglTexture),he(re,A),A.mipmaps.length>0)for(let oe=0;oe<A.mipmaps.length;oe++)dt(j.__webglFramebuffer[oe],L,A,i.COLOR_ATTACHMENT0,re,oe);else dt(j.__webglFramebuffer,L,A,i.COLOR_ATTACHMENT0,re,0);y(A)?v(re):A.mipmaps.length>0&&i.texParameteri(re,i.TEXTURE_MAX_LEVEL,A.mipmaps.length-1),t.unbindTexture()}L.depthBuffer&&wn(L)}function H(L){let A=L.textures;for(let j=0,fe=A.length;j<fe;j++){let de=A[j];if(y(de)&&de.mipmapsAutoUpdate===!0){let _e=M(L),Ae=n.get(de).__webglTexture;t.bindTexture(_e,Ae),v(_e),t.unbindTexture()}}}let An=[];function Gt(L){if(L.samples>0){if(Ce(L)===!1){let A=L.textures,j=L.width,fe=L.height,de=i.COLOR_BUFFER_BIT,_e=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ae=n.get(L),re=A.length>1;if(re)for(let Se=0;Se<A.length;Se++)t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),L.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ae.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ae.__webglFramebuffer);for(let Se=0;Se<A.length;Se++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(de|=i.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(de|=i.STENCIL_BUFFER_BIT)),re){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ae.__webglColorRenderbuffer[Se]);let F=n.get(A[Se]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,F,0)}i.blitFramebuffer(0,0,j,fe,0,0,j,fe,de,i.NEAREST),l===!0&&(An.length=0,An.push(i.COLOR_ATTACHMENT0+Se),L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&An.push(_e),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,An))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),re)for(let Se=0;Se<A.length;Se++){t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.RENDERBUFFER,Ae.__webglColorRenderbuffer[Se]);let F=n.get(A[Se]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ae.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Se,i.TEXTURE_2D,F,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ae.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.storeMultisampledDepthBuffer===!1&&l){let A=L.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[A])}}}function Ht(L){return Math.min(s.maxSamples,L.samples)}function Ce(L){let A=n.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Qt(L){let A=a.render.frame;d.get(L)!==A&&(d.set(L,A),L.update())}function We(L,A){let j=L.colorSpace,fe=L.format,de=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||j!==Pn&&j!==Ti&&(at.getTransfer(j)===Tt?(fe!==oi||de!==zn)&&Ge("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ye("WebGLTextures: Unsupported texture color space:",j)),A}function Je(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(c.width=L.naturalWidth||L.width,c.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(c.width=L.displayWidth,c.height=L.displayHeight):(c.width=L.width,c.height=L.height),c}this.allocateTextureUnit=ee,this.resetTextureUnits=z,this.getTextureUnits=q,this.setTextureUnits=$,this.setTexture2D=Z,this.setTexture2DArray=ae,this.setTexture3D=pe,this.setTextureCube=ie,this.rebindTextures=Tn,this.setupRenderTarget=sn,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=Gt,this.setupDepthRenderbuffer=wn,this.setupFrameBufferTexture=dt,this.useMultisampledRTT=Ce,this.dispose=X}function BM(i,e){function t(n,s=Ti){let r,a=at.getTransfer(s);if(n===zn)return i.UNSIGNED_BYTE;if(n===Uc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Fc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===au)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ou)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===su)return i.BYTE;if(n===ru)return i.SHORT;if(n===Aa)return i.UNSIGNED_SHORT;if(n===kc)return i.INT;if(n===Si)return i.UNSIGNED_INT;if(n===Jn)return i.FLOAT;if(n===wi)return i.HALF_FLOAT;if(n===lu)return i.ALPHA;if(n===cu)return i.RGB;if(n===oi)return i.RGBA;if(n===cs)return i.DEPTH_COMPONENT;if(n===vs)return i.DEPTH_STENCIL;if(n===Oc)return i.RED;if(n===Bc)return i.RED_INTEGER;if(n===Gs)return i.RG;if(n===zc)return i.RG_INTEGER;if(n===Gc)return i.RGBA_INTEGER;if(n===Bo||n===zo||n===Go||n===Ho)if(a===Tt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Bo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===zo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ho)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Bo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===zo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Go)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ho)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Hc||n===Vc||n===Wc||n===Xc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Hc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Vc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Wc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Xc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===qc||n===$c||n===Yc||n===jc||n===Kc||n===Vo||n===Zc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===qc||n===$c)return a===Tt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Yc)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===jc)return r.COMPRESSED_R11_EAC;if(n===Kc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Vo)return r.COMPRESSED_RG11_EAC;if(n===Zc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Jc||n===Qc||n===ed||n===td||n===nd||n===id||n===sd||n===rd||n===ad||n===od||n===ld||n===cd||n===dd||n===hd)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Jc)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Qc)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ed)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===td)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===nd)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===id)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===sd)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===rd)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ad)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===od)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ld)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===cd)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===dd)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===hd)return a===Tt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ud||n===fd||n===pd)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ud)return a===Tt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===fd)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===pd)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===md||n===gd||n===Wo||n===xd)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===md)return r.COMPRESSED_RED_RGTC1_EXT;if(n===gd)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Wo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===xd)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Cr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var zM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,GM=`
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

}`,Du=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ao(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Fn({vertexShader:zM,fragmentShader:GM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new $e(new Mt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ku=class extends Di{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,h=null,u=null,f=null,p=null,x=typeof XRWebGLBinding<"u",g=new Du,m={},b=t.getContextAttributes(),y=null,v=null,M=[],w=[],_=new Ne,S=null,I=null,P=new Yt;P.viewport=new Et;let R=new Yt;R.viewport=new Et;let D=[P,R],V=new Ic,N=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let Z=M[G];return Z===void 0&&(Z=new ua,M[G]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(G){let Z=M[G];return Z===void 0&&(Z=new ua,M[G]=Z),Z.getGripSpace()},this.getHand=function(G){let Z=M[G];return Z===void 0&&(Z=new ua,M[G]=Z),Z.getHandSpace()};function W(G){let Z=w.indexOf(G.inputSource);if(Z===-1)return;let ae=M[Z];ae!==void 0&&(ae.update(G.inputSource,G.frame,c||a),ae.dispatchEvent({type:G.type,data:G.inputSource}))}function U(){s.removeEventListener("select",W),s.removeEventListener("selectstart",W),s.removeEventListener("selectend",W),s.removeEventListener("squeeze",W),s.removeEventListener("squeezestart",W),s.removeEventListener("squeezeend",W),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",ne);for(let G=0;G<M.length;G++){let Z=w[G];Z!==null&&(w[G]=null,M[G].disconnect(Z))}N=null,X=null,g.reset();for(let G in m)delete m[G];if(e.setRenderTarget(y),f=null,u=null,h=null,s=null,v=null,ee.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(_.width,_.height,!1),I!==null){let G=I.camera;G.fov=I.fov,G.zoom=I.zoom,G.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&Ge("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){o=G,n.isPresenting===!0&&Ge("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(G){c=G},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",W),s.addEventListener("selectstart",W),s.addEventListener("selectend",W),s.addEventListener("squeeze",W),s.addEventListener("squeezestart",W),s.addEventListener("squeezeend",W),s.addEventListener("end",U),s.addEventListener("inputsourceschange",ne),b.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let ae=null,pe=null,ie=null;b.depth&&(ie=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ae=b.stencil?vs:cs,pe=b.stencil?Cr:Si);let te={colorFormat:t.RGBA8,depthFormat:ie,scaleFactor:r};h=this.getBinding(),u=h.createProjectionLayer(te),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),v=new Ln(u.textureWidth,u.textureHeight,{format:oi,type:zn,depthTexture:new us(u.textureWidth,u.textureHeight,pe,void 0,void 0,void 0,void 0,void 0,void 0,ae),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let ae={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ae),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new Ln(f.framebufferWidth,f.framebufferHeight,{format:oi,type:zn,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ee.setContext(s),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ne(G){for(let Z=0;Z<G.removed.length;Z++){let ae=G.removed[Z],pe=w.indexOf(ae);pe>=0&&(w[pe]=null,M[pe].disconnect(ae))}for(let Z=0;Z<G.added.length;Z++){let ae=G.added[Z],pe=w.indexOf(ae);if(pe===-1){for(let te=0;te<M.length;te++)if(te>=w.length){w.push(ae),pe=te;break}else if(w[te]===null){w[te]=ae,pe=te;break}if(pe===-1)break}let ie=M[pe];ie&&ie.connect(ae)}}function O(G,Z){Z===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(Z.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let Z=G.near,ae=G.far;g.texture!==null&&(g.depthNear>0&&(Z=g.depthNear),g.depthFar>0&&(ae=g.depthFar)),V.near=R.near=P.near=Z,V.far=R.far=P.far=ae,(N!==V.near||X!==V.far)&&(s.updateRenderState({depthNear:V.near,depthFar:V.far}),N=V.near,X=V.far),V.layers.mask=G.layers.mask|6,P.layers.mask=V.layers.mask&-5,R.layers.mask=V.layers.mask&-3;let pe=G.parent,ie=V.cameras;O(V,pe);for(let te=0;te<ie.length;te++)O(ie[te],pe);V.projectionMatrix.copy(P.projectionMatrix),V.projectionMatrixInverse.copy(P.projectionMatrixInverse),I===null&&G.isPerspectiveCamera&&(I={camera:G,fov:G.fov,zoom:G.zoom}),z(G,V,pe)};function z(G,Z,ae){ae===null?G.matrix.copy(Z.matrixWorld):(G.matrix.copy(ae.matrixWorld),G.matrix.invert(),G.matrix.multiply(Z.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(Z.projectionMatrix),G.projectionMatrixInverse.copy(Z.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=fr*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return V},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(G){l=G,u!==null&&(u.fixedFoveation=G),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=G)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(V)},this.getCameraTexture=function(G){return m[G]};let q=null;function $(G,Z){if(d=Z.getViewerPose(c||a),p=Z,d!==null){let ae=d.views;f!==null&&(e.setRenderTargetFramebuffer(v,f.framebuffer),e.setRenderTarget(v));let pe=!1;ae.length!==V.cameras.length&&(V.cameras.length=0,pe=!0);for(let J=0;J<ae.length;J++){let he=ae[J],ue=null;if(f!==null)ue=f.getViewport(he);else{let Xe=h.getViewSubImage(u,he);ue=Xe.viewport,J===0&&(e.setRenderTargetTextures(v,Xe.colorTexture,Xe.depthStencilTexture),e.setRenderTarget(v))}let me=D[J];me===void 0&&(me=new Yt,me.layers.enable(J),me.viewport=new Et,D[J]=me),me.matrix.fromArray(he.transform.matrix),me.matrix.decompose(me.position,me.quaternion,me.scale),me.projectionMatrix.fromArray(he.projectionMatrix),me.projectionMatrixInverse.copy(me.projectionMatrix).invert(),me.viewport.set(ue.x,ue.y,ue.width,ue.height),J===0&&(V.matrix.copy(me.matrix),V.matrix.decompose(V.position,V.quaternion,V.scale)),pe===!0&&V.cameras.push(me)}let ie=s.enabledFeatures;if(ie&&ie.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=n.getBinding();let J=h.getDepthInformation(ae[0]);J&&J.isValid&&J.texture&&g.init(J,s.renderState)}if(ie&&ie.includes("camera-access")&&x){e.state.unbindTexture(),h=n.getBinding();for(let J=0;J<ae.length;J++){let he=ae[J].camera;if(he){let ue=m[he];ue||(ue=new Ao,m[he]=ue);let me=h.getCameraImage(he);ue.sourceTexture=me}}}}for(let ae=0;ae<M.length;ae++){let pe=w[ae],ie=M[ae];pe!==null&&ie!==void 0&&ie.update(pe,Z,c||a)}q&&q(G,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),p=null}let ee=new u0;ee.setAnimationLoop($),this.setAnimationLoop=function(G){q=G},this.dispose=function(){}}},HM=new Qe,M0=new Ke;M0.set(-1,0,0,0,1,0,0,0,1);function VM(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Mu(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,y,v){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),d(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&f(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,b,y):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===un&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===un&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=e.get(m),y=b.envMap,v=b.envMapRotation;y&&(g.envMap.value=y,g.envMapRotation.value.setFromMatrix4(HM.makeRotationFromEuler(v)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(M0),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,b,y){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=y*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function d(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,b){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===un&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let b=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function WM(i,e,t,n){let s={},r={};function a(b,y){let v=y.program;n.uniformBlockBinding(b,v,s[b.id])}function o(b,y){let v=s[b.id];v===void 0&&(p(b),v=l(b),s[b.id]=v,b.addEventListener("dispose",g));let M=y.program;n.updateUBOMapping(b,M);let w=e.render.frame;r[b.id]!==w&&(c(b),r[b.id]=w)}function l(b){let y=i.createBuffer(),v=b.__size,M=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,v,M),i.bindBuffer(i.UNIFORM_BUFFER,null),y}function c(b){let y=s[b.id],v=b.uniforms,M=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let w=0,_=v.length;w<_;w++){let S=v[w];if(Array.isArray(S))for(let I=0,P=S.length;I<P;I++)d(S[I],w,I,M);else d(S,w,0,M)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(b,y,v,M){if(u(b,y,v,M)===!0){let w=b.__offset,_=b.value;if(Array.isArray(_)){let S=0;for(let I=0;I<_.length;I++){let P=_[I],R=x(P,!0);h(P,b.__data,S),S+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else h(_,b.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,b.__data)}}function h(b,y,v){typeof b=="number"||typeof b=="boolean"?y[v]=b:b.isMatrix3?(y[v]=b.elements[0],y[v+1]=b.elements[1],y[v+2]=b.elements[2],y[v+3]=0,y[v+4]=b.elements[3],y[v+5]=b.elements[4],y[v+6]=b.elements[5],y[v+7]=0,y[v+8]=b.elements[6],y[v+9]=b.elements[7],y[v+10]=b.elements[8],y[v+11]=0):ArrayBuffer.isView(b)?y.set(b.subarray(0,y.length-v),v):b.toArray(y,v)}function u(b,y,v,M){let w=b.value,_=y+"_"+v;if(Array.isArray(w)){M[_]===void 0&&(M[_]=[]);let S=M[_],I=!1;for(let P=0;P<w.length;P++)f(w[P],S,P)===!0&&(I=!0);return I}return f(w,M,_)}function f(b,y,v){if(y[v]===void 0)return typeof b=="number"||typeof b=="boolean"?y[v]=b:ArrayBuffer.isView(b)?y[v]=b.slice():y[v]=b.clone(),!0;{let M=y[v];if(typeof b=="number"||typeof b=="boolean"){if(M!==b)return y[v]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(M.equals(b)===!1)return M.copy(b),!0}}return!1}function p(b){let y=b.uniforms,v=0,M=16;for(let _=0,S=y.length;_<S;_++){let I=Array.isArray(y[_])?y[_]:[y[_]];for(let P=0,R=I.length;P<R;P++){let D=I[P],V=Array.isArray(D.value)?D.value:[D.value],N=Array.isArray(y[_])||Array.isArray(D.value),X=v;for(let U=0,ne=V.length;U<ne;U++){let O=V[U],z=x(O,N),q=v%M,$=q%z.boundary,ee=q+$;v+=$,ee!==0&&M-ee<z.storage&&(v+=M-ee),U===0&&(X=v),v+=z.storage}let W=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new W((v-X)/Float32Array.BYTES_PER_ELEMENT),D.__offset=X}}let w=v%M;return w>0&&(v+=M-w),b.__size=v,b.__cache={},this}function x(b,y){let v={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(v.boundary=4,v.storage=4):b.isVector2?(v.boundary=8,v.storage=8):b.isVector3||b.isColor?(v.boundary=16,v.storage=12):b.isVector4?(v.boundary=16,v.storage=16):b.isMatrix3?(v.boundary=16,v.storage=48):b.isMatrix4?(v.boundary=16,v.storage=64):b.isTexture?Ge("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(v.boundary=16,v.storage=b.byteLength):Ge("WebGLRenderer: Unsupported uniform value type.",b),y===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function g(b){let y=b.target;y.removeEventListener("dispose",g),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function m(){for(let b in s)i.deleteBuffer(s[b]);s={},r={}}return{bind:a,update:o,dispose:m}}var XM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Gi=null;function qM(){return Gi===null&&(Gi=new Os(XM,16,16,Gs,wi),Gi.name="DFG_LUT",Gi.minFilter=Ut,Gi.magFilter=Ut,Gi.wrapS=si,Gi.wrapT=si,Gi.generateMipmaps=!1,Gi.needsUpdate=!0),Gi}var Sd=class{constructor(e={}){let{canvas:t=Um(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:f=zn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=f,g=new Set([Gc,zc,Bc]),m=new Set([zn,Si,Aa,Cr,Uc,Fc]),b=new Uint32Array(4),y=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},M=null,w=null,_=[],S=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Bi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,R=!1,D=null,V=null,N=null,X=null;this._outputColorSpace=Wt;let W=0,U=0,ne=null,O=-1,z=null,q=new Et,$=new Et,ee=null,G=new Re(0),Z=0,ae=t.width,pe=t.height,ie=1,te=null,ce=null,J=new Et(0,0,ae,pe),he=new Et(0,0,ae,pe),ue=!1,me=new Bs,Xe=new hc,je=!1,vt=!1,dt=new Qe,cn=new k,Ot=new Et,wn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Tn=!1;function sn(){return ne===null?ie:1}let H=n;function An(E,B){return t.getContext(E,B)}let Gt,Ht,Ce,Qt,We,Je,L,A,j,fe,de,_e,Ae,re,oe,Se,F,le,se,we,be,Me,He;try{let E={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ve,!1),t.addEventListener("webglcontextrestored",tt,!1),t.addEventListener("webglcontextcreationerror",Pe,!1),H===null){let B="webgl2";if(H=An(B,E),H===null)throw An(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}st()}catch(E){throw t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",tt,!1),t.removeEventListener("webglcontextcreationerror",Pe,!1),Ye("WebGLRenderer: "+E.message),E}function st(){Gt=new i_(H),Gt.init(),be=new BM(H,Gt),Ht=new qb(H,Gt,e,be),Ce=new FM(H,Gt),Ht.reversedDepthBuffer&&u&&Ce.buffers.depth.setReversed(!0),V=H.createFramebuffer(),N=H.createFramebuffer(),X=H.createFramebuffer(),Qt=new a_(H),We=new SM,Je=new OM(H,Gt,Ce,We,Ht,be,Qt),L=new n_(P),A=new ly(H),Me=new Wb(H,A),j=new s_(H,A,Qt,Me),fe=new l_(H,j,A,Me,Qt),le=new o_(H,Ht,Je),oe=new $b(We),de=new MM(P,L,Gt,Ht,Me,oe),_e=new VM(P,We),Ae=new TM,re=new IM(Gt),F=new Vb(P,L,Ce,fe,p,l),Se=new UM(P,fe,Ht),He=new WM(H,Qt,Ht,Ce),se=new Xb(H,Gt,Qt),we=new r_(H,Gt,Qt),Qt.programs=de.programs,P.capabilities=Ht,P.extensions=Gt,P.properties=We,P.renderLists=Ae,P.shadowMap=Se,P.state=Ce,P.info=Qt}x!==zn&&(I=new d_(x,t.width,t.height,o,s,r));let ge=new ku(P,H);this.xr=ge,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let E=Gt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Gt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return ie},this.setPixelRatio=function(E){E!==void 0&&(ie=E,this.setSize(ae,pe,!1))},this.getSize=function(E){return E.set(ae,pe)},this.setSize=function(E,B,Q=!0){if(ge.isPresenting){Ge("WebGLRenderer: Can't change size while VR device is presenting.");return}ae=E,pe=B,t.width=Math.floor(E*ie),t.height=Math.floor(B*ie),Q===!0&&(t.style.width=E+"px",t.style.height=B+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,E,B)},this.getDrawingBufferSize=function(E){return E.set(ae*ie,pe*ie).floor()},this.setDrawingBufferSize=function(E,B,Q){ae=E,pe=B,ie=Q,t.width=Math.floor(E*Q),t.height=Math.floor(B*Q),this.setViewport(0,0,E,B)},this.setEffects=function(E){if(x===zn){Ye("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let B=0;B<E.length;B++)if(E[B].isOutputPass===!0){Ge("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(q)},this.getViewport=function(E){return E.copy(J)},this.setViewport=function(E,B,Q,Y){E.isVector4?J.set(E.x,E.y,E.z,E.w):J.set(E,B,Q,Y),Ce.viewport(q.copy(J).multiplyScalar(sn()).round())},this.getScissor=function(E){return E.copy(he)},this.setScissor=function(E,B,Q,Y){E.isVector4?he.set(E.x,E.y,E.z,E.w):he.set(E,B,Q,Y),Ce.scissor($.copy(he).multiplyScalar(sn()).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(E){Ce.setScissorTest(ue=E)},this.setOpaqueSort=function(E){te=E},this.setTransparentSort=function(E){ce=E},this.getClearColor=function(E){return E.copy(F.getClearColor())},this.setClearColor=function(){F.setClearColor(...arguments)},this.getClearAlpha=function(){return F.getClearAlpha()},this.setClearAlpha=function(){F.setClearAlpha(...arguments)},this.clear=function(E=!0,B=!0,Q=!0){let Y=0;if(E){let K=!1;if(ne!==null){let Ee=ne.texture.format;K=g.has(Ee)}if(K){let Ee=ne.texture.type,ke=m.has(Ee),Te=F.getClearColor(),Le=F.getClearAlpha(),ze=Te.r,et=Te.g,ft=Te.b;ke?(b[0]=ze,b[1]=et,b[2]=ft,b[3]=Le,H.clearBufferuiv(H.COLOR,0,b)):(y[0]=ze,y[1]=et,y[2]=ft,y[3]=Le,H.clearBufferiv(H.COLOR,0,y))}else Y|=H.COLOR_BUFFER_BIT}B&&(Y|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(Y|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&H.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),D=E},this.dispose=function(){t.removeEventListener("webglcontextlost",Ve,!1),t.removeEventListener("webglcontextrestored",tt,!1),t.removeEventListener("webglcontextcreationerror",Pe,!1),F.dispose(),Ae.dispose(),re.dispose(),Je.dispose(),We.dispose(),L.dispose(),fe.dispose(),j.dispose(),Me.dispose(),He.dispose(),de.dispose(),ge.dispose(),ge.removeEventListener("sessionstart",Qf),ge.removeEventListener("sessionend",ep),er.stop()};function Ve(E){E.preventDefault(),fo("WebGLRenderer: Context Lost."),R=!0}function tt(){fo("WebGLRenderer: Context Restored."),R=!1;let E=Qt.autoReset,B=Se.enabled,Q=Se.autoUpdate,Y=Se.needsUpdate,K=Se.type;st(),Qt.autoReset=E,Se.enabled=B,Se.autoUpdate=Q,Se.needsUpdate=Y,Se.type=K}function Pe(E){Ye("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function At(E){let B=E.target;B.removeEventListener("dispose",At),rn(B)}function rn(E){Rs(E),We.remove(E)}function Rs(E){let B=We.get(E).programs;B!==void 0&&(B.forEach(function(Q){de.releaseProgram(Q)}),E.isShaderMaterial&&de.releaseShaderCache(E))}this.renderBufferDirect=function(E,B,Q,Y,K,Ee){B===null&&(B=wn);let ke=K.isMesh&&K.matrixWorld.determinantAffine()<0,Te=Xx(E,B,Q,Y,K);Ce.setMaterial(Y,ke);let Le=Q.index,ze=1;if(Y.wireframe===!0){if(Le=j.getWireframeAttribute(Q),Le===void 0)return;ze=2}let et=Q.drawRange,ft=Q.attributes.position,Fe=et.start*ze,pt=(et.start+et.count)*ze;Ee!==null&&(Fe=Math.max(Fe,Ee.start*ze),pt=Math.min(pt,(Ee.start+Ee.count)*ze)),Le!==null?(Fe=Math.max(Fe,0),pt=Math.min(pt,Le.count)):ft!=null&&(Fe=Math.max(Fe,0),pt=Math.min(pt,ft.count));let Kt=pt-Fe;if(Kt<0||Kt===1/0)return;Me.setup(K,Y,Te,Q,Le);let kt,Pt=se;if(Le!==null&&(kt=A.get(Le),Pt=we,Pt.setIndex(kt)),K.isMesh)Y.wireframe===!0?(Ce.setLineWidth(Y.wireframeLinewidth*sn()),Pt.setMode(H.LINES)):Pt.setMode(H.TRIANGLES);else if(K.isLine){let pn=Y.linewidth;pn===void 0&&(pn=1),Ce.setLineWidth(pn*sn()),K.isLineSegments?Pt.setMode(H.LINES):K.isLineLoop?Pt.setMode(H.LINE_LOOP):Pt.setMode(H.LINE_STRIP)}else K.isPoints?Pt.setMode(H.POINTS):K.isSprite&&Pt.setMode(H.TRIANGLES);if(K.isBatchedMesh)if(Gt.get("WEBGL_multi_draw"))Pt.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{let pn=K._multiDrawStarts,Oe=K._multiDrawCounts,En=K._multiDrawCount,St=Le?A.get(Le).bytesPerElement:1,tr=We.get(Y).currentProgram.getUniforms();for(let mn=0;mn<En;mn++)tr.setValue(H,"_gl_DrawID",mn),Pt.render(pn[mn]/St,Oe[mn])}else if(K.isInstancedMesh)Pt.renderInstances(Fe,Kt,K.count);else if(Q.isInstancedBufferGeometry){let pn=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Oe=Math.min(Q.instanceCount,pn);Pt.renderInstances(Fe,Kt,Oe)}else Pt.render(Fe,Kt)};function Jf(E,B,Q,Y){D!==null&&E.isNodeMaterial&&D.setObject(Y,E),je===!0&&oe.setState(E,Q,!1),E.transparent===!0&&E.side===mt&&E.forceSinglePass===!1?(E.side=un,E.needsUpdate=!0,$a(E,B,Y),E.side=Kn,E.needsUpdate=!0,$a(E,B,Y),E.side=mt):$a(E,B,Y)}this.compile=function(E,B,Q=null){Q===null&&(Q=E),D!==null&&D.renderStart(E,B,Q),w=re.get(Q),w.init(B),S.push(w),Q.traverseVisible(function(K){K.isLight&&K.layers.test(B.layers)&&(w.pushLight(K),K.castShadow&&w.pushShadow(K))}),E!==Q&&E.traverseVisible(function(K){K.isLight&&K.layers.test(B.layers)&&(w.pushLight(K),K.castShadow&&w.pushShadow(K))}),w.setupLights(),D!==null&&D.updateLights(w.state.lightsArray),vt=this.localClippingEnabled,je=oe.init(this.clippingPlanes,vt),je===!0&&oe.setGlobalState(this.clippingPlanes,B),D!==null&&Se.render(w.state.shadowsArray,Q,B);let Y=new Set;return E.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;let Ee=K.material;if(Ee)if(Array.isArray(Ee))for(let ke=0;ke<Ee.length;ke++){let Te=Ee[ke];Jf(Te,Q,B,K),Y.add(Te)}else Jf(Ee,Q,B,K),Y.add(Ee)}),w=S.pop(),D!==null&&D.renderEnd(),Y},this.compileAsync=function(E,B,Q=null){let Y=this.compile(E,B,Q);return new Promise(K=>{function Ee(){if(Y.forEach(function(ke){let Le=We.get(ke).currentProgram;(Le===void 0||Le.isReady())&&Y.delete(ke)}),Y.size===0){K(E);return}setTimeout(Ee,10)}Gt.get("KHR_parallel_shader_compile")!==null?Ee():setTimeout(Ee,10)})};let nh=null;function Vx(E){nh&&nh(E)}function Qf(){er.stop()}function ep(){er.start()}let er=new u0;er.setAnimationLoop(Vx),typeof self<"u"&&er.setContext(self),this.setAnimationLoop=function(E){nh=E,ge.setAnimationLoop(E),E===null?er.stop():er.start()},ge.addEventListener("sessionstart",Qf),ge.addEventListener("sessionend",ep),this.render=function(E,B){if(B!==void 0&&B.isCamera!==!0){Ye("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;D!==null&&D.renderStart(E,B);let Q=ge.enabled===!0&&ge.isPresenting===!0,Y=I!==null&&(ne===null||Q)&&I.begin(P,ne);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),ge.enabled===!0&&ge.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ge.cameraAutoUpdate===!0&&ge.updateCamera(B),B=ge.getCamera()),E.isScene===!0&&E.onBeforeRender(P,E,B,ne),w=re.get(E,S.length),w.init(B),w.state.textureUnits=Je.getTextureUnits(),S.push(w),dt.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?Xe.setFromArrayCamera(B):me.setFromProjectionMatrix(dt,ri,B.reversedDepth),vt=this.localClippingEnabled,je=oe.init(this.clippingPlanes,vt),M=Ae.get(E,_.length),M.init(),_.push(M),this.info.render.frame++,ge.enabled===!0&&ge.isPresenting===!0){let ke=P.xr.getDepthSensingMesh();ke!==null&&ih(ke,B,-1/0,P.sortObjects)}ih(E,B,0,P.sortObjects),M.finish(),D!==null&&D.updateLights(w.state.lightsArray),P.sortObjects===!0&&M.sort(te,ce),Tn=ge.enabled===!1||ge.isPresenting===!1||ge.hasDepthSensing()===!1,Tn&&F.addToRenderList(M,E),this.info.autoReset===!0&&this.info.reset(),je===!0&&oe.beginShadows();let K=w.state.shadowsArray;if(Se.render(K,E,B),je===!0&&oe.endShadows(),(Y&&I.hasRenderPass())===!1){let ke=M.opaque,Te=M.transmissive;if(w.setupLights(),B.isArrayCamera){let Le=B.cameras;if(Te.length>0)for(let ze=0,et=Le.length;ze<et;ze++){let ft=Le[ze];np(ke,Te,E,ft)}Tn&&F.render(E);for(let ze=0,et=Le.length;ze<et;ze++){let ft=Le[ze];tp(M,E,ft,ft.viewport)}}else Te.length>0&&np(ke,Te,E,B),Tn&&F.render(E),tp(M,E,B)}ne!==null&&U===0&&(Je.updateMultisampleRenderTarget(ne),Je.updateRenderTargetMipmap(ne)),Y&&I.end(P),E.isScene===!0&&E.onAfterRender(P,E,B),Me.resetDefaultState(),O=-1,z=null,S.pop(),S.length>0?(w=S[S.length-1],Je.setTextureUnits(w.state.textureUnits),je===!0&&oe.setGlobalState(P.clippingPlanes,w.state.camera)):w=null,_.pop(),_.length>0?M=_[_.length-1]:M=null,D!==null&&D.renderEnd()};function ih(E,B,Q,Y){if(E.visible===!1)return;if(E.layers.test(B.layers)){if(E.isGroup)Q=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(B);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){let ke=B.isArrayCamera?Xe:me;if(!E.frustumCulled||E.intersectsFrustum(ke)){Y&&Ot.setFromMatrixPosition(E.matrixWorld).applyMatrix4(dt);let Te=fe.update(E),Le=E.material;Le.visible&&M.push(E,Te,Le,Q,Ot.z,null,B)}}else if(E.isMesh||E.isLine||E.isPoints){let ke=B.isArrayCamera?Xe:me;if(!E.frustumCulled||E.intersectsFrustum(ke)){let Te=fe.update(E),Le=E.material;if(Y&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ot.copy(E.boundingSphere.center)):(Te.boundingSphere===null&&Te.computeBoundingSphere(),Ot.copy(Te.boundingSphere.center)),Ot.applyMatrix4(E.matrixWorld).applyMatrix4(dt)),Array.isArray(Le)){let ze=Te.groups;for(let et=0,ft=ze.length;et<ft;et++){let Fe=ze[et],pt=Le[Fe.materialIndex];pt&&pt.visible&&M.push(E,Te,pt,Q,Ot.z,Fe,B)}}else Le.visible&&M.push(E,Te,Le,Q,Ot.z,null,B)}}}let Ee=E.children;for(let ke=0,Te=Ee.length;ke<Te;ke++)ih(Ee[ke],B,Q,Y)}function tp(E,B,Q,Y){let{opaque:K,transmissive:Ee,transparent:ke}=E;w.setupLightsView(Q),je===!0&&oe.setGlobalState(P.clippingPlanes,Q),Y&&Ce.viewport(q.copy(Y)),K.length>0&&bl(K,B,Q),Ee.length>0&&bl(Ee,B,Q),ke.length>0&&bl(ke,B,Q),Ce.buffers.depth.setTest(!0),Ce.buffers.depth.setMask(!0),Ce.buffers.color.setMask(!0),Ce.setPolygonOffset(!1)}function np(E,B,Q,Y){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[Y.id]===void 0){let Fe=Gt.has("EXT_color_buffer_half_float")||Gt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[Y.id]=new Ln(1,1,{generateMipmaps:!0,type:Fe?wi:zn,minFilter:Bn,samples:Math.max(4,Ht.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:at.workingColorSpace})}let Ee=w.state.transmissionRenderTarget[Y.id],ke=Y.viewport||q;Ee.setSize(ke.z*P.transmissionResolutionScale,ke.w*P.transmissionResolutionScale);let Te=P.getRenderTarget(),Le=P.getActiveCubeFace(),ze=P.getActiveMipmapLevel();P.setRenderTarget(Ee),P.getClearColor(G),Z=P.getClearAlpha(),Z<1&&P.setClearColor(16777215,.5),P.clear(),Tn&&F.render(Q);let et=P.toneMapping;P.toneMapping=Bi;let ft=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),w.setupLightsView(Y),je===!0&&oe.setGlobalState(P.clippingPlanes,Y),bl(E,Q,Y),Je.updateMultisampleRenderTarget(Ee),Je.updateRenderTargetMipmap(Ee),Gt.has("WEBGL_multisampled_render_to_texture")===!1){let Fe=!1;for(let pt=0,Kt=B.length;pt<Kt;pt++){let kt=B[pt],{object:Pt,geometry:pn,material:Oe,group:En}=kt;if(Oe.side===mt&&Pt.layers.test(Y.layers)){let St=Oe.side;Oe.side=un,Oe.needsUpdate=!0,ip(Pt,Q,Y,pn,Oe,En),Oe.side=St,Oe.needsUpdate=!0,Fe=!0}}Fe===!0&&(Je.updateMultisampleRenderTarget(Ee),Je.updateRenderTargetMipmap(Ee))}P.setRenderTarget(Te,Le,ze),P.setClearColor(G,Z),ft!==void 0&&(Y.viewport=ft),P.toneMapping=et}function bl(E,B,Q){let Y=B.isScene===!0?B.overrideMaterial:null;for(let K=0,Ee=E.length;K<Ee;K++){let ke=E[K],{object:Te,geometry:Le,group:ze}=ke,et=ke.material;et.allowOverride===!0&&Y!==null&&(et=Y),Te.layers.test(Q.layers)&&ip(Te,B,Q,Le,et,ze)}}function ip(E,B,Q,Y,K,Ee){D!==null&&K.isNodeMaterial&&D.setObject(E,K),E.onBeforeRender(P,B,Q,Y,K,Ee),E.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),K.onBeforeRender(P,B,Q,Y,E,Ee),K.transparent===!0&&K.side===mt&&K.forceSinglePass===!1?(K.side=un,K.needsUpdate=!0,P.renderBufferDirect(Q,B,Y,K,E,Ee),K.side=Kn,K.needsUpdate=!0,P.renderBufferDirect(Q,B,Y,K,E,Ee),K.side=mt):P.renderBufferDirect(Q,B,Y,K,E,Ee),E.onAfterRender(P,B,Q,Y,K,Ee)}function sp(E){let B=0;for(let Q of E)Q.texture!==null&&B++;return B}function $a(E,B,Q){B.isScene!==!0&&(B=wn);let Y=We.get(E),K=w.state.lights,Ee=w.state.shadowsArray,ke=K.state.version,Te=de.getParameters(E,K.state,Ee,B,Q,w.state.lightProbeGridArray),Le=de.getProgramCacheKey(Te),ze=Y.programs;Y.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?B.environment:null,Y.fog=B.fog;let et=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;Y.envMap=L.get(E.envMap||Y.environment,et),Y.envMapRotation=Y.environment!==null&&E.envMap===null?B.environmentRotation:E.envMapRotation,ze===void 0&&(E.addEventListener("dispose",At),ze=new Map,Y.programs=ze,Y.programVariants=new Map);let ft=ze.get(Le);if(ft!==void 0){if(Y.currentProgram===ft&&Y.lightsStateVersion===ke)return ap(E,Te),ft}else Te.uniforms=de.getUniforms(E),D!==null&&E.isNodeMaterial&&D.build(E,Q,Te),E.onBeforeCompile(Te,P),ft=de.acquireProgram(Te,Le),ze.set(Le,ft),Y.uniforms=Te.uniforms;let Fe=Y.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Fe.clippingPlanes=oe.uniform),ap(E,Te),Y.needsLights=$x(E),Y.lightsStateVersion=ke,Y.needsLights&&(Fe.ambientLightColor.value=K.state.ambient,Fe.lightProbe.value=K.state.probe,Fe.sunLights.value=K.state.sun,Fe.sunLightShadows.value=K.state.sunShadow,Fe.directionalLights.value=K.state.directional,Fe.directionalLightShadows.value=K.state.directionalShadow,Fe.spotLights.value=K.state.spot,Fe.spotLightShadows.value=K.state.spotShadow,Fe.rectAreaLights.value=K.state.rectArea,Fe.ltc_1.value=K.state.rectAreaLTC1,Fe.ltc_2.value=K.state.rectAreaLTC2,Fe.pointLights.value=K.state.point,Fe.pointLightShadows.value=K.state.pointShadow,Fe.hemisphereLights.value=K.state.hemi,Fe.sunShadowMatrix.value=K.state.sunShadowMatrix,Fe.sunShadowCascade.value=K.state.sunShadowCascade,Fe.directionalShadowMatrix.value=K.state.directionalShadowMatrix,Fe.spotLightMatrix.value=K.state.spotLightMatrix,Fe.spotLightMap.value=K.state.spotLightMap,Fe.pointShadowMatrix.value=K.state.pointShadowMatrix),Y.numLightProbeGrids=sp(w.state.lightProbeGridArray),Y.currentProgram=ft,Y.uniformsList=null,ft}function Wx(E,B,Q,Y,K){let Ee=We.get(E),ke=Ee.currentProgram.id+","+Y+","+K,Te=Ee.programVariants.get(ke);return Te===void 0?(Te=$a(E,B,Q),Ee.programVariants.set(ke,Te)):(Ee.currentProgram=Te,Ee.uniformsList=null,Ee.outputColorSpace=Y,Ee.toneMapping=K),Te}function rp(E){if(E.uniformsList===null){let B=E.currentProgram.getUniforms();E.uniformsList=Ra.seqWithValue(B.seq,E.uniforms)}return E.uniformsList}function ap(E,B){let Q=We.get(E);Q.outputColorSpace=B.outputColorSpace,Q.batching=B.batching,Q.batchingColor=B.batchingColor,Q.instancing=B.instancing,Q.instancingColor=B.instancingColor,Q.instancingMorph=B.instancingMorph,Q.skinning=B.skinning,Q.morphTargets=B.morphTargets,Q.morphNormals=B.morphNormals,Q.morphColors=B.morphColors,Q.morphTargetsCount=B.morphTargetsCount,Q.numClippingPlanes=B.numClippingPlanes,Q.numIntersection=B.numClipIntersection,Q.vertexAlphas=B.vertexAlphas,Q.vertexTangents=B.vertexTangents,Q.toneMapping=B.toneMapping}function Xx(E,B,Q,Y,K){B.isScene!==!0&&(B=wn),Je.resetTextureUnits();let Ee=B.fog,ke=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?B.environment:null,Te=ne===null?P.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:at.workingColorSpace,Le=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,ze=L.get(Y.envMap||ke,Le),et=Y.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,ft=!!Q.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Fe=!!Q.morphAttributes.position,pt=!!Q.morphAttributes.normal,Kt=!!Q.morphAttributes.color,kt=Bi;Y.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(kt=P.toneMapping);let Pt=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,pn=Pt!==void 0?Pt.length:0,Oe=We.get(Y),En=w.state.lights;if(je===!0&&(vt===!0||E!==z)){let Vt=E===z&&Y.id===O;oe.setState(Y,E,Vt)}let St=!1,tr=!1;Y.version===Oe.__version?Oe.needsLights&&Oe.lightsStateVersion!==En.state.version||K.isBatchedMesh&&Oe.batching===!1||!K.isBatchedMesh&&Oe.batching===!0||K.isBatchedMesh&&Oe.batchingColor===!0&&K._colorsTexture===null||K.isBatchedMesh&&Oe.batchingColor===!1&&K._colorsTexture!==null||K.isInstancedMesh&&Oe.instancing===!1||!K.isInstancedMesh&&Oe.instancing===!0||K.isSkinnedMesh&&Oe.skinning===!1||!K.isSkinnedMesh&&Oe.skinning===!0||K.isInstancedMesh&&Oe.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&Oe.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&Oe.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&Oe.instancingMorph===!1&&K.morphTexture!==null||Oe.envMap!==ze||Y.fog===!0&&Oe.fog!==Ee||Oe.numClippingPlanes!==void 0&&(Oe.numClippingPlanes!==oe.numPlanes||Oe.numIntersection!==oe.numIntersection)||Oe.vertexAlphas!==et||Oe.vertexTangents!==ft||Oe.morphTargets!==Fe||Oe.morphNormals!==pt||Oe.morphColors!==Kt||Oe.morphTargetsCount!==pn||Oe.numLightProbeGrids!==sp(w.state.lightProbeGridArray)?St=!0:(Oe.outputColorSpace!==Te||Oe.toneMapping!==kt)&&(tr=!0):(St=!0,Oe.__version=Y.version);let mn=Oe.currentProgram;(St===!0||tr===!0)&&(mn=tr===!0?Wx(Y,B,K,Te,kt):$a(Y,B,K),D&&Y.isNodeMaterial&&D.onUpdateProgram(Y,mn,Oe));let _l=!1,Cs=!1,nr=!1,_t=mn.getUniforms(),dn=Oe.uniforms;if(Ce.useProgram(mn.program)&&(_l=!0,Cs=!0,nr=!0),Y.id!==O&&(O=Y.id,Cs=!0),_l||z!==E){Ce.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),_t.setValue(H,"projectionMatrix",E.projectionMatrix),_t.setValue(H,"viewMatrix",E.matrixWorldInverse);let an=_t.map.cameraPosition;an!==void 0&&an.setValue(H,cn.setFromMatrixPosition(E.matrixWorld)),Ht.logarithmicDepthBuffer&&_t.setValue(H,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&_t.setValue(H,"isOrthographic",E.isOrthographicCamera===!0),z!==E&&(z=E,Cs=!0,nr=!0)}if(Oe.needsLights&&(En.state.sunShadowMap.length>0&&_t.setValue(H,"sunShadowMap",En.state.sunShadowMap,Je),En.state.directionalShadowMap.length>0&&_t.setValue(H,"directionalShadowMap",En.state.directionalShadowMap,Je),En.state.spotShadowMap.length>0&&_t.setValue(H,"spotShadowMap",En.state.spotShadowMap,Je),En.state.pointShadowMap.length>0&&_t.setValue(H,"pointShadowMap",En.state.pointShadowMap,Je)),K.isSkinnedMesh){_t.setOptional(H,K,"bindMatrix"),_t.setOptional(H,K,"bindMatrixInverse");let Vt=K.skeleton;Vt&&(Vt.boneTexture===null&&Vt.computeBoneTexture(),_t.setValue(H,"boneTexture",Vt.boneTexture,Je))}K.isBatchedMesh&&(_t.setOptional(H,K,"batchingTexture"),_t.setValue(H,"batchingTexture",K._matricesTexture,Je),_t.setOptional(H,K,"batchingIdTexture"),_t.setValue(H,"batchingIdTexture",K._indirectTexture,Je),_t.setOptional(H,K,"batchingColorTexture"),K._colorsTexture!==null&&_t.setValue(H,"batchingColorTexture",K._colorsTexture,Je));let pi=Q.morphAttributes;if((pi.position!==void 0||pi.normal!==void 0||pi.color!==void 0)&&le.update(K,Q,mn),(Cs||Oe.receiveShadow!==K.receiveShadow)&&(Oe.receiveShadow=K.receiveShadow,_t.setValue(H,"receiveShadow",K.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&B.environment!==null&&(dn.envMapIntensity.value=B.environmentIntensity),dn.dfgLUT!==void 0&&(dn.dfgLUT.value=qM()),Cs){if(_t.setValue(H,"toneMappingExposure",P.toneMappingExposure),Oe.needsLights&&qx(dn,nr),Ee&&Y.fog===!0&&_e.refreshFogUniforms(dn,Ee),_e.refreshMaterialUniforms(dn,Y,ie,pe,w.state.transmissionRenderTarget[E.id]),Oe.needsLights&&Oe.numLightProbeGrids>0){let Vt=v,an=0;for(let es of w.state.lightProbeGridArray)es.texture!==null&&(Vt.textures[an]=es.texture,Vt.min[an]=es.boundingBox.min,Vt.max[an]=es.boundingBox.max,Vt.resolution[an]=es.resolution,an++);for(let es in Vt)Vt[es].length=an;dn.probesSH.value=Vt.textures,dn.probesMin.value=Vt.min,dn.probesMax.value=Vt.max,dn.probesResolution.value=Vt.resolution}Ra.upload(H,rp(Oe),dn,Je)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(Ra.upload(H,rp(Oe),dn,Je),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&_t.setValue(H,"center",K.center),_t.setValue(H,"modelViewMatrix",K.modelViewMatrix),_t.setValue(H,"normalMatrix",K.normalMatrix),_t.setValue(H,"modelMatrix",K.matrixWorld),Y.uniformsGroups!==void 0){let Vt=Y.uniformsGroups;for(let an=0,es=Vt.length;an<es;an++){let lp=Vt[an];He.update(lp,mn),He.bind(lp,mn)}}return mn}function qx(E,B){E.ambientLightColor.needsUpdate=B,E.lightProbe.needsUpdate=B,E.sunLights.needsUpdate=B,E.sunLightShadows.needsUpdate=B,E.directionalLights.needsUpdate=B,E.directionalLightShadows.needsUpdate=B,E.pointLights.needsUpdate=B,E.pointLightShadows.needsUpdate=B,E.spotLights.needsUpdate=B,E.spotLightShadows.needsUpdate=B,E.rectAreaLights.needsUpdate=B,E.hemisphereLights.needsUpdate=B}function $x(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return ne},this.setRenderTargetTextures=function(E,B,Q){let Y=We.get(E);Y.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),We.get(E.texture).__webglTexture=B,We.get(E.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:Q,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,B){let Q=We.get(E);Q.__webglFramebuffer=B,Q.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(E,B=0,Q=0){ne=E,W=B,U=Q;let Y=null,K=!1,Ee=!1;if(E){let Te=We.get(E);if(Te.__useDefaultFramebuffer!==void 0){Ce.bindFramebuffer(H.FRAMEBUFFER,Te.__webglFramebuffer),q.copy(E.viewport),$.copy(E.scissor),ee=E.scissorTest,Ce.viewport(q),Ce.scissor($),Ce.setScissorTest(ee),O=-1;return}else if(Te.__webglFramebuffer===void 0)Je.setupRenderTarget(E);else if(Te.__hasExternalTextures)Je.rebindTextures(E,We.get(E.texture).__webglTexture,We.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let et=E.depthTexture;if(Te.__boundDepthTexture!==et){if(et!==null&&We.has(et)&&(E.width!==et.image.width||E.height!==et.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Je.setupDepthRenderbuffer(E)}}let Le=E.texture;(Le.isData3DTexture||Le.isDataArrayTexture||Le.isCompressedArrayTexture)&&(Ee=!0);let ze=We.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(ze[B])?Y=ze[B][Q]:Y=ze[B],K=!0):E.samples>0&&Je.useMultisampledRTT(E)===!1?Y=We.get(E).__webglMultisampledFramebuffer:Array.isArray(ze)?Y=ze[Q]:Y=ze,q.copy(E.viewport),$.copy(E.scissor),ee=E.scissorTest}else q.copy(J).multiplyScalar(ie).floor(),$.copy(he).multiplyScalar(ie).floor(),ee=ue;if(Q!==0&&(Y=V),Ce.bindFramebuffer(H.FRAMEBUFFER,Y)&&Ce.drawBuffers(E,Y),Ce.viewport(q),Ce.scissor($),Ce.setScissorTest(ee),K){let Te=We.get(E.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+B,Te.__webglTexture,Q)}else if(Ee){let Te=B;for(let Le=0;Le<E.textures.length;Le++){let ze=We.get(E.textures[Le]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+Le,ze.__webglTexture,Q,Te)}}else if(E!==null&&Q!==0){let Te=We.get(E.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Te.__webglTexture,Q)}O=-1};function op(E){let B=We.get(E);return(B.__readFormat!==E.format||B.__readType!==E.type)&&(B.__readFormat=E.format,B.__readType=E.type,B.__formatReadable=Ht.textureFormatReadable(E.format),B.__typeReadable=Ht.textureTypeReadable(E.type)),B}this.readRenderTargetPixels=function(E,B,Q,Y,K,Ee,ke,Te=0){if(!(E&&E.isWebGLRenderTarget)){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Le=We.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ke!==void 0&&(Le=Le[ke],Array.isArray(Le)&&(Le=Le[0])),Le){Ce.bindFramebuffer(H.FRAMEBUFFER,Le);try{let ze=E.textures[Te],et=ze.format,ft=ze.type;E.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Te);let Fe=op(ze);if(Fe.__formatReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Fe.__typeReadable===!1){Ye("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=E.width-Y&&Q>=0&&Q<=E.height-K&&H.readPixels(B,Q,Y,K,be.convert(et),be.convert(ft),Ee)}finally{let ze=ne!==null?We.get(ne).__webglFramebuffer:null;Ce.bindFramebuffer(H.FRAMEBUFFER,ze)}}},this.readRenderTargetPixelsAsync=async function(E,B,Q,Y,K,Ee,ke,Te=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Le=We.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ke!==void 0&&(Le=Le[ke],Array.isArray(Le)&&(Le=Le[0])),Le)if(B>=0&&B<=E.width-Y&&Q>=0&&Q<=E.height-K){Ce.bindFramebuffer(H.FRAMEBUFFER,Le);let ze=E.textures[Te],et=ze.format,ft=ze.type;E.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+Te);let Fe=op(ze);if(Fe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Fe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let pt=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,pt),H.bufferData(H.PIXEL_PACK_BUFFER,Ee.byteLength,H.STREAM_READ),H.readPixels(B,Q,Y,K,be.convert(et),be.convert(ft),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let Kt=ne!==null?We.get(ne).__webglFramebuffer:null;Ce.bindFramebuffer(H.FRAMEBUFFER,Kt);let kt=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await Om(H,kt,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,pt),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,Ee),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(pt),H.deleteSync(kt),Ee}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,B=null,Q=0){let Y=Math.pow(2,-Q),K=Math.floor(E.image.width*Y),Ee=Math.floor(E.image.height*Y),ke=B!==null?B.x:0,Te=B!==null?B.y:0;Je.setTexture2D(E,0),H.copyTexSubImage2D(H.TEXTURE_2D,Q,0,0,ke,Te,K,Ee),Ce.unbindTexture()},this.copyTextureToTexture=function(E,B,Q=null,Y=null,K=0,Ee=0){let ke,Te,Le,ze,et,ft,Fe,pt,Kt,kt=E.isCompressedTexture?E.mipmaps[Ee]:E.image;if(Q!==null)ke=Q.max.x-Q.min.x,Te=Q.max.y-Q.min.y,Le=Q.isBox3?Q.max.z-Q.min.z:1,ze=Q.min.x,et=Q.min.y,ft=Q.isBox3?Q.min.z:0;else{let _t=Math.pow(2,-K);ke=Math.floor(kt.width*_t),Te=Math.floor(kt.height*_t),E.isDataArrayTexture?Le=kt.depth:E.isData3DTexture?Le=Math.floor(kt.depth*_t):Le=1,ze=0,et=0,ft=0}Y!==null?(Fe=Y.x,pt=Y.y,Kt=Y.z):(Fe=0,pt=0,Kt=0);let Pt=be.convert(B.format),pn=be.convert(B.type),Oe;B.isData3DTexture?(Je.setTexture3D(B,0),Oe=H.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Je.setTexture2DArray(B,0),Oe=H.TEXTURE_2D_ARRAY):(Je.setTexture2D(B,0),Oe=H.TEXTURE_2D),Ce.activeTexture(H.TEXTURE0),Ce.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,B.flipY),Ce.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),Ce.pixelStorei(H.UNPACK_ALIGNMENT,B.unpackAlignment);let En=Ce.getParameter(H.UNPACK_ROW_LENGTH),St=Ce.getParameter(H.UNPACK_IMAGE_HEIGHT),tr=Ce.getParameter(H.UNPACK_SKIP_PIXELS),mn=Ce.getParameter(H.UNPACK_SKIP_ROWS),_l=Ce.getParameter(H.UNPACK_SKIP_IMAGES);Ce.pixelStorei(H.UNPACK_ROW_LENGTH,kt.width),Ce.pixelStorei(H.UNPACK_IMAGE_HEIGHT,kt.height),Ce.pixelStorei(H.UNPACK_SKIP_PIXELS,ze),Ce.pixelStorei(H.UNPACK_SKIP_ROWS,et),Ce.pixelStorei(H.UNPACK_SKIP_IMAGES,ft);let Cs=E.isDataArrayTexture||E.isData3DTexture,nr=B.isDataArrayTexture||B.isData3DTexture;if(E.isDepthTexture){let _t=We.get(E),dn=We.get(B),pi=We.get(_t.__renderTarget),Vt=We.get(dn.__renderTarget);Ce.bindFramebuffer(H.READ_FRAMEBUFFER,pi.__webglFramebuffer),Ce.bindFramebuffer(H.DRAW_FRAMEBUFFER,Vt.__webglFramebuffer);for(let an=0;an<Le;an++)Cs&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,We.get(E).__webglTexture,K,ft+an),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,We.get(B).__webglTexture,Ee,Kt+an)),H.blitFramebuffer(ze,et,ze+ke,et+Te,Fe,pt,Fe+ke,pt+Te,H.DEPTH_BUFFER_BIT,H.NEAREST);Ce.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(K!==0||E.isRenderTargetTexture||We.has(E)){let _t=We.get(E),dn=We.get(B);Ce.bindFramebuffer(H.READ_FRAMEBUFFER,N),Ce.bindFramebuffer(H.DRAW_FRAMEBUFFER,X);for(let pi=0;pi<Le;pi++)Cs?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,_t.__webglTexture,K,ft+pi):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,_t.__webglTexture,K),nr?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,dn.__webglTexture,Ee,Kt+pi):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,dn.__webglTexture,Ee),K!==0?H.blitFramebuffer(ze,et,ze+ke,et+Te,Fe,pt,Fe+ke,pt+Te,H.COLOR_BUFFER_BIT,H.NEAREST):nr?H.copyTexSubImage3D(Oe,Ee,Fe,pt,Kt+pi,ze,et,ke,Te):H.copyTexSubImage2D(Oe,Ee,Fe,pt,ze,et,ke,Te);Ce.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ce.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else nr?E.isDataTexture||E.isData3DTexture?H.texSubImage3D(Oe,Ee,Fe,pt,Kt,ke,Te,Le,Pt,pn,kt.data):B.isCompressedArrayTexture?H.compressedTexSubImage3D(Oe,Ee,Fe,pt,Kt,ke,Te,Le,Pt,kt.data):H.texSubImage3D(Oe,Ee,Fe,pt,Kt,ke,Te,Le,Pt,pn,kt):E.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,Ee,Fe,pt,ke,Te,Pt,pn,kt.data):E.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,Ee,Fe,pt,kt.width,kt.height,Pt,kt.data):H.texSubImage2D(H.TEXTURE_2D,Ee,Fe,pt,ke,Te,Pt,pn,kt);Ce.pixelStorei(H.UNPACK_ROW_LENGTH,En),Ce.pixelStorei(H.UNPACK_IMAGE_HEIGHT,St),Ce.pixelStorei(H.UNPACK_SKIP_PIXELS,tr),Ce.pixelStorei(H.UNPACK_SKIP_ROWS,mn),Ce.pixelStorei(H.UNPACK_SKIP_IMAGES,_l),Ee===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&H.generateMipmap(Oe),Ce.unbindTexture()},this.initRenderTarget=function(E){We.get(E).__webglFramebuffer===void 0&&Je.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Je.setTextureCube(E,0):E.isData3DTexture?Je.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Je.setTexture2DArray(E,0):Je.setTexture2D(E,0),Ce.unbindTexture()},this.resetState=function(){W=0,U=0,ne=null,Ce.reset(),Me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=at._getDrawingBufferColorSpace(e),t.unpackColorSpace=at._getUnpackColorSpace()}};function S0(i){let e=new Rt,t={frames:[],lamps:[],skin:[]},n=new k(0,1,0);function s(c,d,h,u,f){let p=new wt;p.position.set(...d),p.scale.set(...h),f&&p.quaternion.copy(f),p.updateMatrix(),t[c].push([p.matrix,new Re(u)])}function r(c,d,h,u,f=!1){let p=new k(...c),x=new k(...d),g=x.clone().sub(p);s(f?"lamps":"frames",p.lerp(x,.5).toArray(),[h,g.length(),h],u,new In().setFromUnitVectors(n,g.normalize()))}function a(c,d,h,u,f){let p=[[-1.42,.235],[-1.08,.46],[-.44,.88],[.03,1],[.53,.91],[.91,.54],[1.04,.13],[1.06,0]],x=16,g=(m,b)=>[c+u*m[1]*Math.cos(b*Math.PI*2/x),d+u*m[0],h+u*m[1]*Math.sin(b*Math.PI*2/x)];for(let m=0;m<x;m++){for(let b=1;b<p.length;b++){let y=g(p[b-1],m),v=g(p[b-1],m+1),M=g(p[b],m+1),w=g(p[b],m),_=new Re(b===1||b===6?f[0]:f[m%f.length]);for(let S of b===p.length-1?[y,v,w]:[y,v,M,y,M,w])t.skin.push([S,_])}m%4===0&&r(g(p[0],m),g([-1.83,.12],m),u*.018,5650220)}s("frames",[c,d-1.91*u,h],[.29*u,.22*u,.29*u],8343097),s("lamps",[c,d-1.55*u,h],[.09*u,.22*u,.09*u],16767095)}function o(c,d,h,u){let f=(x,g,m=0)=>[c+h*x,h*g,d+h*m];for(let x of[-1,1])r(f(4*x,-3),f(0,24),1.2*h,2770530),r(f(4*x,-3,5),f(0,24,5),1.2*h,2770530),r(f(0,35),f(x*(x<0?14:28),26),.24*h,2770530);for(let x of[-12,0,9,24])r(f(x,24),f(x,26),.5*h,u);for(let x of[24,26])r(f(-15,x),f(29,x),.94*h,u);for(let x=-14;x<28;x+=3)r(f(x,24),f(x+3,26),.44*h,u);r(f(0,24),f(0,35),1.12*h,u),r(f(-5,9),f(5,9),.67*h,2770530),r(f(0,24,-1.7),f(0,24,6.7),1.9*h,2770530);for(let x of[17,20])r(f(x,24),f(x,11),.18*h,2770530);s("frames",f(18.5,10),[8*h,2.4*h,2.4*h],u),s("frames",f(-10,22),[6*h,3.8*h,3.2*h],2770530),s("lamps",f(0,35),[1.2*h,1.3*h,1.2*h],16771996)}function l(c,d,h){let u=(f,p)=>[c+f*(1-p/9)*4,h*p/9,d];for(let f=0;f<9;f++){let p=f%2?16362891:10302552;for(let x of[-1,1])r(u(x,f),u(x,f+1),.59,p),f<8&&r(u(x,f),u(-x,f+1),.25,p);f%3===0&&r(u(-1,f),u(1,f),.55,10395565)}s("lamps",[c,h,d],[1.25,2.5,1.25],16743525),s("lamps",[c,h-13,d],[8.5,.4,.7],16764107),s("frames",[c,h-14,d],[9.2,1.7,1.8],2830662)}if(i===0)a(-91,37,-173,10,[16767365,13388084,12795947,16770733]),a(124,48,-237,14,[2982291,16768689,2982291,2376295]),a(235,24,245,8,[16764498,13061671]);else if(i===1)o(-51,-120,1.49,15427630),o(27,-203,1.8,14850863),o(263,54,1.3,15231525),o(41,249,1.45,15838520);else{l(-86,-143,44),l(-109,-160,33),l(351,-123,52),l(77,222,39);for(let c=0;c<10;c++){let d=Math.PI*2*c/10;s("lamps",[140+Math.cos(d)*280,35+c%4*3,Math.sin(d)*265],[1,1.4,1],16759408)}}for(let c of["frames","lamps"]){let d=t[c];if(!d.length)continue;let h=new Mi(new Jt,c==="lamps"?new Ze:new Nn,d.length);d.forEach(([u,f],p)=>{h.setMatrixAt(p,u),h.setColorAt(p,f)}),e.add(h)}if(t.skin.length){let c=new xt;c.setAttribute("position",new qe(t.skin.flatMap(([d])=>d),3)),c.setAttribute("color",new qe(t.skin.flatMap(([,d])=>d.toArray()),3)),c.computeVertexNormals(),e.add(new $e(c,new Nn({vertexColors:!0,side:mt,flatShading:!0})))}return e}var Uu=Math.PI*2,Gn=[-1,1],T0=(i,e)=>new Re(i).multiplyScalar(e);function Ou(i,e){let t=[],n=[],s=new Map;function r(p,x,g,m){s.has(m)||s.set(m,new Re(m).toArray());let b=s.get(m);t.push(...p,...x,...g),n.push(...b,...b,...b)}function a(p,x,g,m,b){r(p,x,g,b),r(p,g,m,b)}function o(p,x,g){for(let m=0;m<p.length;m++){let b=(m+1)%p.length;a(p[m],p[b],x[b],x[m],typeof g=="function"?g(m):g)}}function l(p,x,g,m,b,y,v){let M=S=>[[p+S,x-b/2,g-y/2],[p+S,x-b/2,g+y/2],[p+S,x+b/2,g+y/2],[p+S,x+b/2,g-y/2]],w=M(-m/2),_=M(m/2);o(w,_,v),a(...w,v),a(..._,v)}function c(p,x,g,m){let b=new k().fromArray(x).sub(new k().fromArray(p)).normalize(),y=new k(Math.abs(b.y)>.9?1:0,Math.abs(b.y)>.9?0:1,0).cross(b).normalize().multiplyScalar(g/2),v=new k().crossVectors(b,y);function M(S){return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([I,P])=>new k().fromArray(S).addScaledVector(y,I).addScaledVector(v,P).toArray())}let w=M(p),_=M(x);o(w,_,m),a(...w,m),a(..._,m)}e({tri:r,quad:a,join:o,block:l,beam:c});let d=new xt;d.setAttribute("position",new qe(t,3)),d.setAttribute("color",new qe(n,3)),d.computeVertexNormals(),d.computeBoundingBox(),d.computeBoundingSphere();let h=new Nn({vertexColors:!0,side:mt}),u=new $e(d,h);u.name=i+" \xB7 facets",u.castShadow=!0;let f=new Rt;return f.name=i,f.add(u),f}var Bt=1316901,Pa=2369844,Ir=3686481,Ia=11778753,Hn=16775652,Ai=16757566,_s=16208424,Qn=1452353;function w0(i,e,t){let{join:n,tri:s,quad:r}=i,a=(f,p,x)=>[f*e,.35+Math.cos(x)*p,t+Math.sin(x)*p],o=(f,p)=>Array.from({length:20},(x,g)=>a(f,p,g*Uu/20)),l=[[.695,.298,Bt],[.726,.35,1907747],[.932,.35,2763571],[.971,.325,Bt],[.983,.301,2500400],[.985,.25,1119779],[.987,.231,Ia],[.987,.218,6312778],[.971,.191,Qn]],c;l.forEach(([f,p],x)=>{let g=o(f,p);c&&n(c,g,l[x-1][2]),(x===l.length-1||x===0)&&g.forEach((m,b)=>s(m,g[(b+1)%g.length],a(f,0,0),Pa)),c=g});let d=o(.992,.063);for(let f=0;f<10;f++){let p=Uu*f/10,x=f%2?.052:-.052,g=b=>a(.991,.05,p+b*.24),m=b=>a(.984,.208,p+x+b*.078);r(g(-1),g(1),m(1),m(-1),f%2===0?16766084:15312458),s(d[f*2],d[(f*2+2)%20],a(.992,0,0),Ir),s(d[f*2],d[f*2+1],d[(f*2+2)%20],Ia)}for(let f=0;f<5;f++){let p=Uu*f/5;r(a(.993,.022,p-.23),a(.993,.022,p+.23),a(.993,.039,p+.2),a(.993,.039,p-.2),Ia)}let h=(f,p)=>Array.from({length:13},(x,g)=>a(f,p,-2.066+g*4.132/12)),u=[h(.886,.357),h(.999,.361),h(1,.389),h(.944,.421)];for(let f=0;f<3;f++)for(let p=0;p<12;p++)r(u[f][p],u[f][p+1],u[f+1][p+1],u[f+1][p],[Bt,Pa,Ir][f])}function A0(i=16736830){return Ou("Summit coupe",e=>{let{quad:t,block:n,beam:s}=e,r=new Re(i),a=T0(r,.66),o=r.clone().lerp(new Re(Hn),.17),l=[0,.044,.058,.217,.231],c=[r,Qn,Hn,Qn];function d(x,g,m,b,y,v){for(let M of Gn){let w=I=>[...l,I],_=w(y),S=w(v);for(let I=0;I<_.length-1;I++)t([M*_[I],x,g],[M*_[I+1],x,g],[M*S[I+1],m,b],[M*S[I],m,b],c[I]||r)}}let h=[[-1.992,.602,.729,.852,.589],[-1.794,.674,.758,.91,.659],[-1.545,.714,.772,.954,.746],[-1.123,.748,.78,.96,.766],[-.831,.759,.771,.958,.746],[.739,.78,.769,.958,.748],[1.124,.793,.772,.959,.788],[1.468,.801,.789,.959,.783],[1.81,.785,.784,.923,.742],[1.979,.76,.748,.89,.714]];for(let x=1;x<h.length;x++){let[g,m,b,y,v]=h[x-1],[M,w,_,S,I]=h[x];d(m,g,w,M,b,_);for(let P of Gn){let R=(N,X,W)=>[N*P,X,W],D=R(y,v,g),V=R(S,I,M);t(R(b,m,g),D,V,R(_,w,M),r),t(D,R(y,v-.049,g),R(S,I-.049,M),V,o),t(R(y,v-.049,g),R(.812,.485,g),R(.812,.485,M),R(S,I-.049,M),a),t(R(.812,.485,g),R(.788,.151,g),R(.788,.151,M),R(.812,.485,M),a)}}n(0,.176,0,1.56,.096,3.988,Bt);for(let x of Gn){for(let b=0;b<5;b++){let y=-1.421+.061*b,v=.714+(y+1.545)*.08;n(x*.522,v+.004,y,.222,.012,.034,Pa)}w0(e,x,-1.23),w0(e,x,1.23);for(let b of Gn){let y=b>0?1.986:2.007,v=(S,I,P)=>[S*x,I,P*b],M=b>0?.714:.589,w=v(.953,.622,1.585),_=v(.877,M,y);t(w,_,v(.877,.187,y),v(.953,.174,1.585),r),t(w,_,v(b>0?.89:.852,M,y-.028),v(.948,b>0?.779:.731,1.585),r),t(w,v(.953,.174,1.585),v(.783,.174,1.585),v(.781,.604,1.585),a),t(v(.932,.394,1.809),v(.889,.386,y-.02),v(.889,.454,y-.02),v(.932,.455,1.809),b<0?Ai:12399647)}n(.916*x,.417,0,.066,.595,1.755,r),n(.799*x,.197,0,.36,.146,1.73,Pa),n(.961*x,.215,0,.052,.065,1.756,o);let g=(b,y)=>[.953*x,b,y],m=[[.254,.255],[.281,.37],[.384,.556],[.405,.612],[.432,.668]];for(let b=1;b<m.length;b++){let[y,v]=m[b-1],[M,w]=m[b];t(g(y,-.848),g(M,-.848),g(w,.848),g(v,.848),[Qn,Hn,Qn,Ai][b-1])}n(.962*x,.613,.403,.025,.048,.193,Bt),n(.962*x,.491,-.138,.02,.359,.354,Hn),n(.973*x,.595,-.138,.008,.058,.207,Qn),s([.975*x,.593,-.138-.079*x],[.975*x,.369,-.138+.034*x],.058,Qn),s([.784*x,.79,-.67],[.937*x,.862,-.596],.035,Bt),n(.933*x,.883,-.605,.134,.077,.131,r),n(.937*x,.884,-.534,.107,.052,.014,7712706)}let u=[[-.884,.756,.774,-.24,1.22,.624],[-.755,.765,.787,-.19,1.237,.622],[.21,.78,.8,.211,1.249,.633],[.309,.784,.799,.304,1.25,.631],[.992,.793,.787,.572,1.222,.621],[1.405,.789,.752,.729,1.209,.613]];for(let x of Gn){let g=function(m,b){let[y,v,M,w,_,S]=u[m];return[x*(M+(S-M)*b),v+(_-v)*b,y+(w-y)*b]};var p=g;for(let m=1;m<u.length;m++){let b=m===1||m===3||m===5,y=[0,.08,.54,.79,.925,1],v=[Bt,1583165,2508893,4681865,Bt];for(let _=1;_<y.length;_++){let S=y[_-1],I=y[_];t(g(m-1,S),g(m-1,I),g(m,I),g(m,S),b?m===3?Bt:r:v[_-1])}let M=u[m-1],w=u[m];t(g(m-1,0),g(m,0),[x*.743,w[1]-.035,w[0]],[x*.74,M[1]-.035,M[0]],a)}}for(let x=1;x<u.length;x++){let[,,,g,m,b]=u[x-1],[,,,y,v,M]=u[x];d(m,g,v,y,b,M)}function f(x,g){let[m,b,y,v,M,w]=u[x],_=(I,P)=>[I*(y+(w-y)*P),b+(M-b)*P,m+(v-m)*P],S=[0,.062,.27,.68,.784,.845,.933,1];for(let I=1;I<S.length;I++)t(_(-1,S[I-1]),_(1,S[I-1]),_(1,S[I]),_(-1,S[I]),g[I-1])}f(0,[Bt,1780796,2312025,6129042,4416377,3495268,Bt]),f(5,[Bt,1254193,2638162,3364457,3760501,4286848,Bt]),n(0,.785,1.408,1.529,.041,.09,Bt),n(0,.755,-.881,1.54,.034,.057,Bt),n(0,.353,-1.978,1.768,.443,.061,r),n(0,.556,-1.981,1.702,.086,.029,r),n(0,.185,-1.981,1.865,.116,.13,Bt),n(0,.153,-2.018,1.851,.036,.064,Qn),n(0,.473,-2.014,1.614,.155,.029,Bt),n(0,.306,-2.012,.824,.119,.047,Pa);for(let x=-5;x<=5;x++)n(x*.067,.306,-2.039,.014,.112,.011,Bt);for(let x of Gn){for(let g of[.444,.657])n(x*g,.481,-2.028,.187,.113,.025,Ia),n(x*g,.486,-2.044,.157,.082,.01,Hn);n(x*.79,.462,-2.031,.071,.091,.029,Ai),n(x*.699,.299,-2.01,.209,.118,.043,Bt),n(x*.699,.302,-2.035,.152,.064,.021,Ai)}n(0,.486,-2.03,.145,.041,.018,Ai),n(0,.46,1.95,1.812,.526,.086,r),n(0,.728,1.953,1.69,.049,.048,r),n(0,.558,1.996,1.772,.233,.038,Bt),n(0,.298,1.963,1.894,.181,.159,Ir),n(0,.194,1.981,1.756,.128,.097,Bt),n(0,.372,2.035,1.85,.047,.027,r),n(0,.522,2.02,.459,.171,.025,15517545);for(let x=0;x<5;x++)n((x-2)*.072,.524,2.035,.044,x===2?.023:.072,.013,Qn);for(let x of Gn){for(let g of[0,1]){let m=x*(.534+g*.216);n(m,.561,2.02,.196,.172,.022,13773090),n(m,.587,2.036,.163,.064,.014,16729648),n(m,.511,2.037,.165,.027,.014,16741217)}n(x*.371,.551,2.026,.082,.112,.017,Hn),n(x*.864,.561,2.029,.064,.153,.015,Ai),n(x*.622,.212,2.016,.226,.139,.058,Ia),n(x*.622,.212,2.047,.195,.112,.006,Bt);for(let g of[.166,.371])n(x*g,.179,2.002,.039,.127,.093,Ir);s([x*.607,.752,1.636],[x*.694,1.05,1.817],.071,Pa),n(x*.927,1.012,1.821,.044,.194,.329,r)}n(0,1.025,1.819,1.86,.075,.246,Bt),n(0,1.072,1.924,1.846,.037,.046,o),n(0,.972,1.886,.402,.05,.077,16726048);for(let x of Gn)n(.14*x,1.067,1.802,.161,.014,.2,Hn)})}function Fu(i,e,t,n,s,r,a){for(let o=0;o<r;o++)for(let l=0;l<a;l++){let c=e+(o-r/2)*s,d=t+(l-a/2)*s;i([c,d,n],[c+s,d,n],[c+s,d+s,n],[c,d+s,n],(o+l)%2?Hn:Bt)}}function E0(){return Ou("Paddock grandstand",({quad:i,block:e,beam:t})=>{let a=[_s,Ai,Hn,6863064,1412743,3753829,11876676,15847343],o=[12152135,14851435,16170898,7619635],l=[3416362,6960685,2104872,14388546],c=739,d=()=>((c=Math.imul(c,1664525)+1013904223>>>0)>>>8)/16777216,h=u=>u[Math.floor(d()*u.length)];e(0,.224,0,18.48,.448,4.421,3163481),e(0,1.278,-2.14,18.441,1.733,.112,7965584);for(let u=0;u<5;u++){let f=.557+.414*u,p=1.592-u*.8;e(0,f/2,p,18.426,f,.809,u%2?8228755:10266274);for(let x of[-3.016,3.016])e(x,f-.127,p+.491,1.062,.224,.288,10987161);for(let x of[-1,0,1]){let g=x*6.032;e(g,f+.09,p,4.902,.18,.486,u%2?9649714:12604206);for(let m=0;m<7;m++){if(d()<.196)continue;let b=g+(m-3)*.691,y=f+.615+d()*.154,v=h(a);e(b,f+.202,p+.239,.349,.187,.428,Qn),e(b,(y+f+.235)/2,p,.425,y-f-.228,.283,v),e(b,y+.116,p+.03,.206,.246,.235,h(o)),e(b,y+.211,p-.007,.231,.108,.248,d()<.32?v:h(l)),d()<.14&&t([b+.177,y-.072,p],[b+.311,y+.21,p+.085],.103,v)}}}for(let u of[-9,-3,3,9])e(u,2.185,-2.008,.158,4.37,.158,3163481),t([u,3.291,-2.011],[u,4.613,.945],.142,3163481),t([u,4.032,-2.404],[u,4.841,2.48],.158,3163481),t([u,4.417,.003],[u,4.831,2.422],.094,7965584);for(let u=0;u<12;u++){let f=(u/12-.5)*19,p=((u+1)/12-.5)*19,x=u%2===0?_s:Hn;i([f,4.071,-2.588],[p,4.071,-2.588],[p,4.937,2.57],[f,4.937,2.57],x),e((f+p)/2,4.811,2.548,p-f,.301,.104,x),e((f+p)/2,4.025,-2.56,p-f,.171,.112,x)}e(0,4.689,2.61,18.988,.078,.079,Qn);for(let u of[-8.671,-.754,7.44]){e(u,5.045,-1.69,.062,2.37,.062,3163481);let f=u<-1?_s:u<0?Ai:882291,p=[u,6.191,-1.69],x=[u+.62,6.085,-1.517],g=[u+1.314,6.211,-1.78],m=([b,y,v])=>[b,y-.598,v];i(p,x,m(x),m(p),f),i(x,g,m(g),m(x),T0(f,.87))}for(let u of Gn){let f=u*9.144;e(f,2.675,-1.976,.095,1.577,.095,3163481),e(f,.859,2.033,.095,1.584,.095,3163481),t([f,3.428,-1.994],[f,1.573,2.048],.095,3163481),t([f,3.035,-1.994],[f,1.179,2.048],.066,3163481)}e(0,.727,2.192,18.582,.926,.224,Hn),e(0,1.204,2.205,18.608,.112,.288,3163481);for(let u of[-6.112,0,6.112]){e(u,.736,2.329,6.049,.849,.076,u===0?_s:882291),Fu(i,u-1.812,.741,2.371,.277,6,3);for(let p=0;p<3;p++){let x=u+.217+p*.739;i([x,.406,2.373],[x+.47,.406,2.373],[x+.929,1.076,2.373],[x+.459,1.076,2.373],Hn)}}})}var $M={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,19,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],"-":[0,0,0,31,0,0,0],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14]};function YM(i,e,t){let n=String(e).normalize("NFD").toUpperCase().replace(/[^ A-Z0-9-]/g,"").trim().slice(0,15)||"APEX",s=n.length*6-1,r=Math.min(.254,8.35/s),a=Math.min(.178,r*1.632),o=(l,c)=>[(r*(l-s/2)+(3.5-c)*a*.166)*t,7.147+a*(3.5-c),.58*t];[...n].forEach((l,c)=>{let d=$M[l];d&&d.forEach((h,u)=>{let f=-1;for(let p=0;p<=5;p++){let x=p<5&&h&16>>p;if(x&&f<0&&(f=p),!x&&f>=0){let g=c*6+f,m=c*6+p;i(o(g,u),o(m,u),o(m,u+1),o(g,u+1),Hn),f=-1}}})})}function R0(i="APEX"){return Ou("Finish gantry",({quad:e,block:t,beam:n})=>{for(let s of Gn){let r=s*8.006;t(r,.301,0,1.512,.602,2.575,Ir),t(r,.794,0,1.361,.421,1.885,_s),t(r,3.624,0,1.029,5.452,1.121,Qn);for(let a of Gn){t(r,3.609,a*.594,.747,5.415,.082,_s),Fu(e,r,1.697,a*.642,.237,3,5);for(let o=0;o<3;o++){let l=3.882+o*.55;for(let c of Gn)e([r+.322*c,l-.19,a*.641],[r+.322*c,l+.045,a*.641],[r,l+.275,a*.641],[r,l+.031,a*.641],Hn)}n([r+s*.535,.391,a*1.123],[r+s*.535,3.55,a*.385],.14,Ir),t(r+s*.512,4.099,a*.501,.123,5.815,.132,Ia)}}t(0,7.144,0,17.872,2.141,1.133,Qn),t(0,8.148,0,17.954,.366,1.227,_s),t(0,7.984,0,17.966,.094,1.254,Ai),t(0,6.224,0,17.942,.265,1.261,_s),t(0,6.355,0,17.924,.068,1.28,Ai);for(let s of Gn){YM(e,i,s);for(let r of Gn){Fu(e,r*6.97,7.14,s*.574,.369,10,4);for(let a=0;a<2;a++){let o=r*(4.37+a*.358);e([o,6.427,s*.58],[o+.179*r,6.427,s*.58],[o+.417*r,7.84,s*.58],[o+.238*r,7.84,s*.58],a===0?_s:Ai)}}}t(0,5.886,0,3.65,.63,.735,Bt);for(let s=-2;s<=2;s++)t(s*.671,5.878,0,.528,.471,.772,Ir),t(s*.671,5.878,0,.362,.312,.799,5437088)})}function C0(i,e){let n=new Float32Array(4464),s=new Xt(n,3);s.setUsage(mu);let r=new xt;r.setAttribute("position",s),r.setDrawRange(0,0);let a=new Ze({color:1381913,opacity:.32,transparent:!0,side:mt,depthWrite:!1}),o=new $e(r,a);o.frustumCulled=!1,i.add(o);let l=0,c=0,d=0,h=null;function u(f){let p=xe(e,f.d-1.339,f.offset-f.slip*1.35),x=p.yaw+f.slip;return g=>[p.x+g*Math.cos(x),.012,p.z+g*Math.sin(x)]}return(f,p,x,g)=>{(x==="idle"||x==="cup"||x==="armed"||f.tick<l)&&(c=d=0,r.setDrawRange(0,0),h=null);let m=u(f);if(h&&f.tick>l&&f.tick-l<14&&x==="run"&&f.speed>9&&Math.abs(f.offset)<5.4&&(p||Math.abs(f.slip)>.27)){let b=c*36;for(let y of[-.86,.86]){let v=h(y-.118),M=h(y+.118),w=m(y+.118),_=m(y-.118);for(let S of[v,M,w,v,w,_])n.set(S,b),b+=3}c=(c+1)%124,s.needsUpdate=!0,d=Math.min(124,d+1),r.setDrawRange(0,d*12)}a.opacity=.33-.19*g,l=f.tick,h=m}}function Bu(i,e){if(e===du)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Ea||e===Xo){let t=i.getIndex();if(t===null){let r=[],a=i.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Ea)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function P0(i){let e=new Map,t=new Map,n=i.clone();return I0(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function I0(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)I0(i.children[n],e.children[n],t)}var Ad=class extends Fi{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new qu(t)}),this.register(function(t){return new $u(t)}),this.register(function(t){return new Yu(t)}),this.register(function(t){return new sf(t)}),this.register(function(t){return new rf(t)}),this.register(function(t){return new af(t)}),this.register(function(t){return new Ku(t)}),this.register(function(t){return new Zu(t)}),this.register(function(t){return new Ju(t)}),this.register(function(t){return new Qu(t)}),this.register(function(t){return new Xu(t)}),this.register(function(t){return new ef(t)}),this.register(function(t){return new ju(t)}),this.register(function(t){return new nf(t)}),this.register(function(t){return new tf(t)}),this.register(function(t){return new Vu(t)}),this.register(function(t){return new Ed(t,lt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Ed(t,lt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new of(t)})}load(e,t,n,s){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=ys.extractUrlBase(e);a=ys.resolveURL(c,this.path)}else a=ys.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new ya(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(d){t(d),r.manager.itemEnd(e)},o)}catch(d){o(d)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===U0){try{a[lt.KHR_BINARY_GLTF]=new lf(e)}catch(h){s&&s(h);return}r=JSON.parse(a[lt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new mf(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let d=0;d<this.pluginCallbacks.length;d++){let h=this.pluginCallbacks[d](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let d=0;d<r.extensionsUsed.length;++d){let h=r.extensionsUsed[d],u=r.extensionsRequired||[];switch(h){case lt.KHR_MATERIALS_UNLIT:a[h]=new Wu;break;case lt.KHR_DRACO_MESH_COMPRESSION:a[h]=new cf(r,this.dracoLoader);break;case lt.KHR_TEXTURE_TRANSFORM:a[h]=new df;break;case lt.KHR_MESH_QUANTIZATION:a[h]=new hf;break;default:u.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function jM(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function $t(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var lt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Vu=class{constructor(e){this.parser=e,this.name=lt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,d=new Re(16777215);l.color!==void 0&&d.setRGB(l.color[0],l.color[1],l.color[2],Pn);let h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Oi(d),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new xs(d),c.distance=h;break;case"spot":c=new Mr(d),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Vi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}},Wu=class{constructor(){this.name=lt.KHR_MATERIALS_UNLIT}getMaterialType(){return Ze}extendParams(e,t,n){let s=[];e.color=new Re(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Pn),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Wt))}return Promise.all(s)}},Xu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},qu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Ne(r,r)}return Promise.all(s)}},$u=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},Yu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},ju=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},Ku=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_SHEEN}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Re(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Pn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Wt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},Zu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},Ju=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_VOLUME}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Re().setRGB(r[0],r[1],r[2],Pn),Promise.all(s)}},Qu=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_IOR}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},ef=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Re().setRGB(r[0],r[1],r[2],Pn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Wt)),Promise.all(s)}},tf=class{constructor(e){this.parser=e,this.name=lt.EXT_MATERIALS_BUMP}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},nf=class{constructor(e){this.parser=e,this.name=lt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return $t(this.parser,e,this.name)!==null?hn:null}extendMaterialParams(e,t){let n=$t(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},sf=class{constructor(e){this.parser=e,this.name=lt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},rf=class{constructor(e){this.parser=e,this.name=lt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},af=class{constructor(e){this.parser=e,this.name=lt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=s.images[a.source],l=n.textureLoader;if(o.uri){let c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}},Ed=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=s.byteOffset||0,c=s.byteLength||0,d=s.count,h=s.byteStride,u=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(d,h,u,s.mode,s.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(d*h);return a.decodeGltfBuffer(new Uint8Array(f),d,h,u,s.mode,s.filter),f})})}else return null}},of=class{constructor(e){this.name=lt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==li.TRIANGLES&&c.mode!==li.TRIANGLE_STRIP&&c.mode!==li.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=n.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(d=>(l[c]=d,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let d=c.pop(),h=d.isGroup?d.children:[d],u=c[0].count,f=[];for(let p of h){let x=new Qe,g=new k,m=new In,b=new k(1,1,1),y=new Mi(p.geometry,p.material,u);for(let M=0;M<u;M++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,M),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,M),l.SCALE&&b.fromBufferAttribute(l.SCALE,M),y.setMatrixAt(M,x.compose(g,m,b));let v=null;for(let M in l)if(M==="_COLOR_0"){let w=l[M];y.instanceColor=new hs(w.array,w.itemSize,w.normalized)}else if(M!=="TRANSLATION"&&M!=="ROTATION"&&M!=="SCALE"){if(v===null){let _=y.geometry;v=new xt,v.name=_.name;for(let S in _.attributes)v.setAttribute(S,_.attributes[S]);for(let S in _.morphAttributes)v.morphAttributes[S]=_.morphAttributes[S];_.index!==null&&v.setIndex(_.index),v.morphTargetsRelative=_.morphTargetsRelative;for(let S of _.groups)v.addGroup(S.start,S.count,S.materialIndex);_.boundingBox!==null&&(v.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(v.boundingSphere=_.boundingSphere.clone()),v.drawRange.start=_.drawRange.start,v.drawRange.count=_.drawRange.count,v.userData=Object.assign({},_.userData),y.geometry=v}let w=l[M];v.setAttribute(M,new hs(w.array,w.itemSize,w.normalized))}wt.prototype.copy.call(y,p),this.parser.assignFinalMaterial(y),f.push(y)}return d.isGroup?(d.clear(),d.add(...f),d):f[0]}))}},U0="glTF",Zo=12,L0={JSON:1313821514,BIN:5130562},lf=class{constructor(e){this.name=lt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Zo),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==U0)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Zo,r=new DataView(e,Zo),a=0;for(;a<s;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===L0.JSON){let c=new Uint8Array(e,Zo+a,o);this.content=n.decode(c)}else if(l===L0.BIN){let c=Zo+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},cf=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=lt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let d in a){let h=ff[d]||d.toLowerCase();o[h]=a[d]}for(let d in e.attributes){let h=ff[d]||d.toLowerCase();if(a[d]!==void 0){let u=n.accessors[e.attributes[d]],f=La[u.componentType];c[h]=f.name,l[h]=u.normalized===!0}}return t.getDependency("bufferView",r).then(function(d){return new Promise(function(h,u){s.decodeDracoFile(d,function(f){for(let p in f.attributes){let x=f.attributes[p],g=l[p];g!==void 0&&(x.normalized=g)}h(f)},o,c,Pn,u)})})}},df=class{constructor(){this.name=lt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},hf=class{constructor(){this.name=lt.KHR_MESH_QUANTIZATION}},Rd=class extends Ui{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,d=s-t,h=(n-t)/d,u=h*h,f=u*h,p=e*c,x=p-c,g=-2*f+3*u,m=f-u,b=1-g,y=m-u+h;for(let v=0;v!==o;v++){let M=a[x+v+o],w=a[x+v+l]*d,_=a[p+v+o],S=a[p+v]*d;r[v]=b*M+y*w+g*_+m*S}return r}},KM=new In,uf=class extends Rd{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return KM.fromArray(r).normalize().toArray(r),r}},li={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},La={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},N0={9728:jt,9729:Ut,9984:Dc,9985:Ta,9986:Rr,9987:Bn},D0={33071:si,33648:oa,10497:vn},zu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ff={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Hs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},ZM={CUBICSPLINE:void 0,LINEAR:ur,STEP:hr},Gu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function JM(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new qt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Kn})),i.DefaultMaterial}function Lr(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Vi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function QM(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,d=e.length;c<d;c++){let h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let a=[],o=[],l=[];for(let c=0,d=e.length;c<d;c++){let h=e[c];if(n){let u=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;a.push(u)}if(s){let u=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;o.push(u)}if(r){let u=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(u)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let d=c[0],h=c[1],u=c[2];return n&&(i.morphAttributes.position=d),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=u),i.morphTargetsRelative=!0,i})}function e2(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function t2(i){let e,t=i.extensions&&i.extensions[lt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Hu(t.attributes):e=i.indices+":"+Hu(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+Hu(i.targets[n]);return e}function Hu(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function pf(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function n2(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var i2=new Qe,mf=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new jM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?(this.textureLoader=new Uo(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Oo(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new ya(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){let o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return Lr(r,o,s),Vi(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,d]of a.children.entries())r(d,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[lt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,a){n.load(ys.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let a=zu[s.type],o=La[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new Xt(c,a,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=zu[s.type],c=La[s.componentType],d=c.BYTES_PER_ELEMENT,h=d*l,u=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0,x,g;if(f&&f!==h){let m=Math.floor(u/f),b="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+m+":"+s.count,y=t.cache.get(b);y||(x=new c(o,m*f,s.count*f/d),y=new mr(x,f/d),t.cache.add(b,y)),g=new Fs(y,l,u%f/d,p)}else o===null?x=new c(s.count*l):x=new c(o,u,s.count*l),g=new Xt(x,l,p);if(s.sparse!==void 0){let m=zu.SCALAR,b=La[s.sparse.indices.componentType],y=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,M=new b(a[1],y,s.sparse.count*m),w=new c(a[2],v,s.sparse.count*l);o!==null&&(g=new Xt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let _=0,S=M.length;_<S;_++){let I=M[_];if(g.setX(I,w[_*l]),l>=2&&g.setY(I,w[_*l+1]),l>=3&&g.setZ(I,w[_*l+2]),l>=4&&g.setW(I,w[_*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){let s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(d){d.flipY=!1,d.name=a.name||o.name||"",d.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(d.name=o.uri);let u=(r.samplers||{})[a.sampler]||{};return d.magFilter=N0[u.magFilter]||Ut,d.minFilter=N0[u.minFilter]||Bn,d.wrapS=D0[u.wrapS]||vn,d.wrapT=D0[u.wrapT]||vn,d.generateMipmaps=!d.isCompressedTexture&&d.minFilter!==jt&&d.minFilter!==Ut,s.associations.set(d,{textures:e}),d}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let a=s.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,d;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)d=n.getDependency("bufferView",a.bufferView).then(function(u){return new Promise(function(f,p){t.parse(u,f,p)})});else{if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(u){c=!0;let f=new Blob([u],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");d=Promise.resolve(l).then(function(u){return new Promise(function(f,p){let x=f;t.isImageBitmapLoader===!0&&(x=function(g){let m=new en(g);m.needsUpdate=!0,f(m)}),t.load(ys.resolveURL(u,r.path),x,void 0,p)})})}let h=d.then(function(u){return c===!0&&o.revokeObjectURL(l),Vi(u,a),u.userData.mimeType=a.mimeType||n2(a.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[lt.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[lt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[lt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new ma,bn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,l=this.cache.get(o);l||(l=new pa,bn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return qt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],a,o={},l=r.extensions||{},c=[];if(l[lt.KHR_MATERIALS_UNLIT]){let h=s[lt.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),c.push(h.extendParams(o,r,t))}else{let h=r.pbrMetallicRoughness||{};if(o.color=new Re(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){let u=h.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],Pn),o.opacity=u[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",h.baseColorTexture,Wt)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=mt);let d=r.alphaMode||Gu.OPAQUE;if(d===Gu.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,d===Gu.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Ze&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new Ne(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;o.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==Ze&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Ze){let h=r.emissiveFactor;o.emissive=new Re().setRGB(h[0],h[1],h[2],Pn)}return r.emissiveTexture!==void 0&&a!==Ze&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Wt)),Promise.all(c).then(function(){let h=new a(o);return r.name&&(h.name=r.name),Vi(h,r),t.associations.set(h,{materials:e}),r.extensions&&Lr(s,h,r),h})}createUniqueName(e){let t=Lt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[lt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return k0(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],d=t2(c),h=s[d];if(h)a.push(h.promise);else{let u;c.extensions&&c.extensions[lt.KHR_DRACO_MESH_COMPRESSION]?u=r(c):u=k0(new xt,c,t),c.mode===li.TRIANGLE_STRIP?u=u.then(f=>Bu(f,Xo)):c.mode===li.TRIANGLE_FAN&&(u=u.then(f=>Bu(f,Ea))),s[d]={primitive:c,promise:u},a.push(u)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let d=a[l].material===void 0?JM(this.cache):this.getDependency("material",a[l].material);o.push(d)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),d=l[l.length-1],h=[];for(let f=0,p=d.length;f<p;f++){let x=d[f],g=a[f],m,b=c[f];if(g.mode===li.TRIANGLES||g.mode===li.TRIANGLE_STRIP||g.mode===li.TRIANGLE_FAN||g.mode===void 0){let y=r.isSkinnedMesh===!0,v=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");y&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),m=y&&v?new vo(x,b):new $e(x,b),m.isSkinnedMesh===!0&&m.normalizeSkinWeights()}else if(g.mode===li.LINES)m=new _o(x,b);else if(g.mode===li.LINE_STRIP)m=new yr(x,b);else if(g.mode===li.LINE_LOOP)m=new Mo(x,b);else if(g.mode===li.POINTS)m=new So(x,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(m.geometry.morphAttributes).length>0&&e2(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),Vi(m,r),g.extensions&&Lr(s,m,g),t.assignFinalMaterial(m),h.push(m)}for(let f=0,p=h.length;f<p;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return r.extensions&&Lr(s,h[0],r),h[0];let u=new Rt;r.extensions&&Lr(s,u,r),t.associations.set(u,{meshes:e});for(let f=0,p=h.length;f<p;f++)u.add(h[f]);return u})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Yt(vd.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Sr(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Vi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),a=s,o=[],l=[];for(let c=0,d=a.length;c<d;c++){let h=a[c];if(h){o.push(h);let u=new Qe;r!==null&&u.fromArray(r.array,c*16),l.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new bo(o,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],d=[];for(let h=0,u=s.channels.length;h<u;h++){let f=s.channels[h],p=s.samplers[f.sampler],x=f.target,g=x.node,m=s.parameters!==void 0?s.parameters[p.input]:p.input,b=s.parameters!==void 0?s.parameters[p.output]:p.output;x.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",b)),c.push(p),d.push(x))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(d)]).then(function(h){let u=h[0],f=h[1],p=h[2],x=h[3],g=h[4],m=[];for(let y=0,v=u.length;y<v;y++){let M=u[y],w=f[y],_=p[y],S=x[y],I=g[y];if(M===void 0)continue;M.updateMatrix&&M.updateMatrix();let P=n._createAnimationTracks(M,w,_,S,I);if(P)for(let R=0;R<P.length;R++)m.push(P[R])}let b=new ko(r,void 0,m);return Vi(b,s),b})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,d=o.length;c<d;c++)a.push(n.getDependency("node",o[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let d=c[0],h=c[1],u=c[2];u!==null&&d.traverse(function(f){f.isSkinnedMesh&&f.bind(u,i2)});for(let f=0,p=h.length;f<p;f++)d.add(h[f]);if(d.userData.pivot!==void 0&&h.length>0){let f=d.userData.pivot,p=h[0];d.pivot=new k().fromArray(f),d.position.x-=f[0],d.position.y-=f[1],d.position.z-=f[2],p.position.set(0,0,0),delete d.userData.pivot}return d})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let d;if(r.isBone===!0?d=new fa:c.length>1?d=new Rt:c.length===1?d=c[0]:d=new wt,d!==c[0])for(let h=0,u=c.length;h<u;h++)d.add(c[h]);if(r.name&&(d.userData.name=r.name,d.name=a),Vi(d,r),r.extensions&&Lr(n,d,r),r.matrix!==void 0){let h=new Qe;h.fromArray(r.matrix),d.applyMatrix4(h)}else r.translation!==void 0&&d.position.fromArray(r.translation),r.rotation!==void 0&&d.quaternion.fromArray(r.rotation),r.scale!==void 0&&d.scale.fromArray(r.scale);if(!s.associations.has(d))s.associations.set(d,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let h=s.associations.get(d);s.associations.set(d,{...h})}return s.associations.get(d).nodes=e,d}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new Rt;n.name&&(r.name=s.createUniqueName(n.name)),Vi(r,n),n.extensions&&Lr(t,r,n);let a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let d=0,h=l.length;d<h;d++){let u=l[d];u.parent!==null?r.add(P0(u)):r.add(u)}let c=d=>{let h=new Map;for(let[u,f]of s.associations)(u instanceof bn||u instanceof en)&&h.set(u,f);return d.traverse(u=>{let f=s.associations.get(u);f!=null&&h.set(u,f)}),h};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}Hs[r.path]===Hs.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let d;switch(Hs[r.path]){case Hs.weights:d=ps;break;case Hs.rotation:d=ms;break;case Hs.translation:case Hs.scale:d=zs;break;default:n.itemSize===1?d=ps:d=zs;break}let h=s.interpolation!==void 0?ZM[s.interpolation]:ur,u=this._getArrayFromAccessor(n);for(let f=0,p=l.length;f<p;f++){let x=new d(l[f]+"."+Hs[r.path],t.array,u,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),a.push(x)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=pf(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof ms?uf:Rd;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function s2(i,e,t){let n=e.attributes,s=new Yn;if(n.POSITION!==void 0){let o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new k(l[0],l[1],l[2]),new k(c[0],c[1],c[2])),o.normalized){let d=pf(La[o.componentType]);s.min.multiplyScalar(d),s.max.multiplyScalar(d)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new k,l=new k;for(let c=0,d=r.length;c<d;c++){let h=r[c];if(h.POSITION!==void 0){let u=t.json.accessors[h.POSITION],f=u.min,p=u.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),u.normalized){let x=pf(La[u.componentType]);l.multiplyScalar(x)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;let a=new Un;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function k0(i,e,t){let n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(let a in n){let o=ff[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){let a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return at.workingColorSpace!==Pn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${at.workingColorSpace}" not supported.`),Vi(i,e),s2(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?QM(i,e.targets,t):i})}var F0=["a79.glb","alps_field.webp","witsand_private_harbor.webp","qwantani_night.webp","asphalt_01.webp","aerial_grass_rock.webp","a79-cabin.glb"],Ft={skies:[],road:null,grass:null,prototype:null,cabin:null},Cd;function gf(i){if(Cd)return Cd;let e=0;return Cd=Promise.allSettled(F0.map(async(t,n)=>{try{let s=await fetch("./"+t,{signal:AbortSignal.timeout(12500)});if(!s.ok)throw Error("Missing local asset");if(t.endsWith(".glb")){let{scene:r}=await new Ad().parseAsync(await s.arrayBuffer(),"");if(t==="a79-cabin.glb"){for(let a of["A79_Cabin","A79_Steer","A79_Wiper","A79_Tech","A79_Mirror"])if(!r.getObjectByName(a))throw Error("Incomplete interior");Ft.cabin=r;return}if(!r.getObjectByName("A79")||!r.getObjectByName("WheelFR"))throw Error("Bad body");Ft.prototype=r}else{let r=await createImageBitmap(await s.blob());n===4?Ft.road=r:n===5?Ft.grass=r:Ft.skies[n-1]=r}}finally{i?.(++e,F0.length)}})),Cd}var Vs=[16274450,14692654,2204575,4213460,13878965,1382179];function ht(i,e,t){let n=document.createElement("canvas");n.width=i,n.height=e;let s=n.getContext("2d");t(s,i,e);let r=new vr(n);return r.colorSpace=Wt,r}function Jo(i,e=[]){let t=new Set(e);i.traverse(n=>{if(n.geometry&&t.add(n.geometry),n.isInstancedMesh&&t.add(n),n.material){let s=Array.isArray(n.material)?n.material:[n.material];for(let r of s){t.add(r);for(let a of Object.values(r))a?.isTexture&&t.add(a);for(let a of Object.values(r.uniforms||{}))a.value?.isTexture&&t.add(a.value)}}});for(let n of t)n?.dispose()}function Nr(i,e,t){let n=i.createRadialGradient(e/2,t/2,1,e/2,t/2,e/2);n.addColorStop(0,"#fff"),n.addColorStop(.21,"rgba(255,255,255,.52)"),n.addColorStop(.5,"rgba(255,255,255,.14)"),n.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=n,i.fillRect(0,0,e,t)}function r2(i,e,t){i.scale(e,t),i.fillStyle="rgba(12,9,12,.69)",i.filter="blur(8px)",i.fillRect(.158,.129,.684,.742),i.filter="blur(2px)";for(let n of[.16,.76])for(let s of[.22,.695])i.fillRect(n,s,.084,.085);i.fillRect(.238,.214,.524,.574)}function a2(i){let e=[],t=[],n=[],s=[];i.traverse(a=>{if(!a.isMesh)return;let{position:o,normal:l}=a.geometry.attributes,c=a.material.color,d=e.length/3;e.push(...o.array),t.push(...l.array);for(let h=0;h<o.count;h++)n.push(c.r,c.g,c.b);if(a.geometry.index)for(let h of a.geometry.index.array)s.push(d+h);else for(let h=0;h<o.count;h++)s.push(d+h)});let r=new xt;return r.setAttribute("position",new qe(e,3)),r.setAttribute("normal",new qe(t,3)),r.setAttribute("color",new qe(n,3)),r.setIndex(s),r}function O0(i,e,t,n,s){let r=new gr(i);return r.position.set(e,t,n),r.scale.set(s,s*.73,1),r}function o2(i){let e=[-1,1],t=16106050,n=11120297,s=4346466,r=new Rt;for(let a of e)for(let o of e){let l=1.351*o,c=(u,f,p,x,g=22)=>{let m=new $e(new jn(u,u,f,g),new qt({color:x,roughness:.32,metalness:.53}));m.position.set(a*p,.339,l),m.rotation.z=Math.PI*.5,r.add(m)};c(.203,.046,.836,n),c(.119,.06,.856,s),c(.045,.127,.887,t,8);let d=new $e(new Jt(.111,.167,.076),new qt({color:13185803}));d.position.set(a*.842,.339,l+.157),r.add(d);let h=new $e(new jn(.051,.069,.29,10),new qt({color:n}));h.position.set(a*.761,.039,l*.643),r.add(h)}return r.visible=!1,i.add(r),r}function B0(i,e){let t=Ft.prototype,n=ht(128,256,r2),s=ht(64,64,Nr),r=t&&a2(t.getObjectByName("WheelFR")),a=new qt({roughness:.46,metalness:.34,vertexColors:!0}),o=new ds({map:s,color:16721413,depthWrite:!1,blending:Zn,opacity:.8,transparent:!0}),l=new ds({map:s,color:10416127,depthWrite:!1,blending:Zn,opacity:.8,transparent:!0}),c=new Ze({color:8776959,transparent:!0,opacity:.135,depthWrite:!1,side:Kn});return[Vs[0],16038945,1206993,8447740].map((d,h)=>{let u=h===3,f=new Rt,p=[],x=new Rt,g=new Rt,m,b,y,v,M,w=new Ze({side:mt});if(t){let P=t.getObjectByName("A79").clone(!0);if(P.traverse(R=>{if(!R.isMesh)return;if(R.castShadow=!u,R.receiveShadow=!u,u){R.material=c;return}let D=R.material.clone();D.name==="Enamel"&&(h===0&&e>0&&(D=new hn({name:"Enamel",metalness:.33,roughness:.245,clearcoat:.84,clearcoatRoughness:.128})),m=D,D.color.setHex(d)),D.name==="Brake"&&(b=D),D.name==="Smoked"&&(D.roughness=.15,D.metalness=.73),h===0&&D.name==="Livery"&&(y=D),h&&D.name==="Livery"&&D.color.setHex(h===1?2301473:16186107),D.side=Kn,R.material=D}),f.add(P),h===1||h===2){let R=ht(224,122,(V,N,X)=>{V.fillStyle="#20242a",V.fillRect(0,0,N,X),V.fillStyle="#f8eed3",V.font="italic 900 108px sans-serif",V.textAlign="center",V.fillText(h===1?"12":"51",N*.475,100)}),D=new Ze({map:R});v=new $e(new Mt(.467,.204),D),v.position.set(0,.597,2.273),f.add(v);for(let V of[-1,1]){let N=new $e(new Mt(.631,.327),D);N.position.set(V*.952,.514,-.213),N.rotation.y=V*Math.PI/2,f.add(N)}}for(let R of["FR","FL","RR","RL"]){let D=t.getObjectByName("Wheel"+R),V=new Rt,N=new Rt;V.position.copy(D.position);let X=new $e(r,u?c:a);X.quaternion.copy(D.quaternion),X.castShadow=X.receiveShadow=!u,N.add(X);let W;u||(W=new $e(new Io(.278,.286,36),w),W.rotation.y=Math.PI/2,W.position.x=Math.sign(D.position.x)*.147,W.visible=!1,V.add(W)),V.add(N),f.add(V),p.push({steering:V,rotor:N,ring:W,front:R[0]==="F",centre:D.position.x})}}else{let P=A0(d);u&&P.traverse(R=>{R.isMesh&&(R.material=c)}),f.add(P)}let _=new $e(new Mt(3.14,5.63),new Ze({map:n,transparent:!0,opacity:.96,depthWrite:!1}));if(_.rotation.order="YXZ",_.rotation.x=-Math.PI*.5,f.rotation.order="YXZ",h===0){for(let P of[-1,1]){x.add(O0(o,P*.571,.615,2.284,.93)),g.add(O0(l,P*.608,.27,2.352,.68));let R=new $e(new Eo(.066,.52,8),new Ze({color:12381695,transparent:!0,opacity:.72,depthWrite:!1,blending:Zn}));R.rotation.x=Math.PI/2,R.position.set(P*.615,.269,2.58),g.add(R)}f.add(x,g)}i.add(f,_);let S=0;function I(P,R,D,V,N=0,X=!1,W=0,U=0){N>0&&!M&&(M=o2(f)),M&&(M.visible=N>0&&N<1),!u&&X&&w.color.setHex([16761409,7135665,5479935][U]??16761409),v&&(v.visible=X),m&&h===0&&(m.color.setHex(Vs[V]??Vs[0]),y&&y.color.setHex(V===5?16365884:16773849));let ne=h===0?R:P.speed<S-.11;if(S=P.speed,b&&(b.emissiveIntensity=ne?3.5:X?.76+W*1.1:.36),h===0){x.visible=ne,g.visible=!!P.boost;let z=D?1:.92+.09*Math.sin(P.tick*1.71);g.scale.z=z,g.position.z=2.33*(1-z)}let O=N?Math.min(1,Math.max(0,Math.min(N-.25,.72-N)*5)):0;for(let{rotor:z,steering:q,ring:$,front:ee,centre:G}of p)$&&($.visible=X),q.position.x=G+Math.sign(G)*O*.39,z.rotation.x=-P.wheels/.339,ee&&(q.rotation.y=-P.steer*.32)}return{body:f,shade:_,animate:I}})}var zt=[{venue:0,back:!1,rain:[0,0,0],air:25,pace:.72},{venue:1,back:!1,rain:[.18,.46,.71],air:17,pace:.77},{venue:2,back:!1,rain:[.06,0,0],air:11,pace:.81},{venue:1,back:!0,rain:[.94,.92,.68],air:14,pace:.84},{venue:0,back:!0,rain:[.68,.47,.12],air:21,pace:.87},{venue:2,back:!0,rain:[0,.06,0],air:13,pace:.9}],Xi=16,Pd=i=>i===0||i===1||i===2;function z0(i){let e=Ya(i.venue);if(!i.back)return e;let t=e.points.length;return{...e,points:e.points.map((n,s)=>{let r=e.points[(t-s)%t];return{x:r.x,z:r.z,k:-r.k,yaw:r.yaw+(r.yaw>0?-Math.PI:Math.PI)}})}}function Qo(i,e){let t=e<1?0:1,n=nt(e-t,0,1);return i.rain[t]+(i.rain[t+1]-i.rain[t])*n*n*(3-2*n)}function xf(i){let e=(i.rain[0]+i.rain[1]*2+i.rain[2])/4;return e<.24?0:e<.64?1:2}function el(i){if(!Pd(i))throw Error("tyre");return{energy:55,heat:58,tyre:i,wear:0,cooling:!1,deploying:!1,recharging:!1,tow:0,spent:0,recovered:0,pads:0,grip:1}}function yf(i,e){let t=[1.046-.62*e**1.25,.978-.3*Math.abs(e-.45),.991-.47*Math.max(0,.77-e)][i.tyre];return nt(t-.003*Math.max(0,i.wear-68),.52,1.05)}function G0(i,e,t){let n=xi(i,e,0,.91),s=t&12||n&12,r=t&2?2:t&1?n&3:0;return s|r|t&Xi}function vf(i,e,t){if(e.speed<16||e.impact||Math.abs(xe(i,e.d).k)>.016)return 0;let n=0;for(let s of t){let r=s.d-e.d;if(s.end||r<=4.45||r>=24||Math.abs(s.speed-e.speed)>15)continue;let a=Math.abs(s.offset-e.offset),o=nt(1.11-a/1.94,0,1)*nt((24-r)/14,0,1);n=Math.max(n,o)}return n}function bf(i,e,t,n,s,r=[]){if(t.end)return;let a=!!(s&2),o=!!(s&1)&&!a,l=t.speed,c=t.d,d=t.bumps,h=Qo(e,c/i.length),u=t.boost>1;if(n.tow=o&&r.length?vf(i,t,r):0,n.grip=yf(n,h),n.heat>=106&&(n.cooling=!0),n.heat<=87&&(n.cooling=!1),n.deploying=!!(s&Xi)&&o&&!u&&!n.cooling&&n.energy>=16*gt&&l>4,n.recharging=!1,n.deploying&&(n.energy-=16*gt,n.spent+=16*gt,t.boost=2),gi(i,t,s&15),t.boost>1&&!u&&n.pads++,a&&t.bumps===d&&l>3){let x=Math.min(100-n.energy,Math.max(0,l*l-t.speed*t.speed)*.015);n.recovered+=x,n.recharging=x>0,n.energy+=x}let f=Math.min(1.3,Math.abs(xe(i,c).k)*l*l/28),p=(o?.9:0)+(a?.62:0)+f*.68+(n.deploying?6.7:0);if(n.heat=nt(n.heat+gt*(p-(n.heat-(e.air+26))*(.038+h*.041)),e.air,122),n.wear=nt(n.wear+Math.max(0,t.d-c)*(.019+.022*f+.027*Math.abs(t.slip)+.044*Math.max(0,.92-n.grip)),0,100),t.bumps===d){let x=n.grip-1,g=x*f;t.speed=nt(t.speed+gt*((o?9*x:0)+6.9*g+(n.deploying?2.8:0)+n.tow*3.1),0,t.boost?62:56),t.slip=nt(t.slip+gt*Math.min(0,g)*t.steer*.66,-1.15,1.15)}}function H0(i){return[-3.35,3.35].map((e,t)=>{let n=ni(e);return n.d=5.1+3.1*t,{driver:n,lane:e,car:el(xf(i)),pace:i.pace+t*.058}})}function V0(i,e,t){let{driver:n,car:s}=t;if(n.end)return;let r=xi(i,n,t.lane,t.pace);Math.abs(xe(i,n.d+19).k)<.009&&n.speed>11&&s.energy>12&&s.heat<97&&r&1&&(r|=Xi),bf(i,e,n,s,r)}function _f(i,e){return 1+e.filter(t=>t.d>i.d||t.d===i.d&&t.tick<i.tick).length}function Dr(i,e){if(i!==1&&i!==2&&i!==3)throw Error("place");return[0,6,4,2][i]+Number(e)}function W0(i){let e=[];if(Array.isArray(i))for(let t of i.slice(0,zt.length)){if(!t||typeof t!="object"||![1,2,3].includes(t.place)||!Number.isInteger(t.tick)||t.tick<=0||t.tick>sr||!Pd(t.tyre)||typeof t.clean!="boolean"||typeof t.aided!="boolean")break;let{place:n,tick:s,clean:r,tyre:a,aided:o}=t,l={place:n,tick:s,clean:r,tyre:a,aided:o};t.laurel===!0&&o&&n===1&&r&&(l.laurel=!0),e.push(l)}return e}var Wi=i=>!!i&&i.place===1&&i.clean&&(!i.aided||i.laurel===!0),tl=i=>i.filter(Wi).length;function X0(i,e,t){if(!Number.isInteger(e)||e<0||e>=zt.length||e>i.length)throw Error("locked");let n=i[e],s=Dr(t.place,t.clean),r=n?Dr(n.place,n.clean):-1;return s>r||s===r&&t.tick<n.tick?(i[e]={...t},Wi(n)&&!Wi(t)&&(i[e].laurel=!0),!0):n&&!Wi(n)&&Wi(t)?(n.laurel=!0,!0):!1}var Id=i=>i.reduce((e,t)=>e+Dr(t.place,t.clean),0);function Na(i){if(i.length!==zt.length)return 0;let e=Id(i);return e>=35?3:e>=25?2:1}function q0(i,e,t,n,s){return e.end!=="finish"||e.d<i.length*ir?null:{place:_f(e,t),tick:e.tick,clean:e.bumps===0,tyre:n,aided:s}}var ci=6,ve={gate:-166,approach:130,split:-84,release:65,merge:137,lane:13.65,box:18.9,line:9.43,limit:60/3.6,bays:[-11,-42,20]},nl=[[0,0],[0,-104],[0,-188],[0,-229],[43,-271],[130,-272],[188,-214],[256,-220],[318,-269],[400,-253],[450,-150],[430,-38],[377,59],[326,82],[264,61],[214,108],[204,207],[142,279],[54,284],[0,246],[0,191],[0,96]];function $0(){let i=[[0,0,0]],e=nl.length,t=0;for(let l=0;l<e;l++){let c=nl[(l+e-1)%e],d=nl[l],h=nl[(l+1)%e],u=nl[(l+2)%e];for(let f=1;f<=100;f++){let p=f/100,x=1-p,g=M=>d[M]*(1+2*p)*x*x+h[M]*p*p*(3-2*p)+.5*p*x*((h[M]-c[M])*x-(u[M]-d[M])*p),m=g(0),b=g(1),[y,v]=i.at(-1);t+=Math.hypot(m-y,b-v),i.push([m,b,t])}}let n=Math.ceil(t/.84),s=t/n,r=[],a=0;for(let l=0;l<n;l++){let c=l*s;for(;c>i[a+1][2];)a++;let[d,h,u]=i[a],[f,p,x]=i[a+1],g=(c-u)/(x-u);r.push({x:d+(f-d)*g,z:h+(p-h)*g,yaw:0,k:0})}let o=l=>r[(l+n)%n];for(let l=0;l<n;l++){let c=o(l-1),d=o(l+1);r[l].yaw=Math.atan2(d.x-c.x,c.z-d.z)}for(let l=0;l<n;l++){let c=o(l+3).yaw-o(l-3).yaw;r[l].k=Math.atan2(Math.sin(c),Math.cos(c))/(6*s)}return{id:1,points:r,length:t,spacing:s,quay:!0}}var Ld=(i,e)=>i.length*e+ve.gate,Ws=(i,e)=>e-Math.round(e/i.length)*i.length,ln=(i,e,t)=>{let n=nt((t-i)/(e-i),0,1);return n*n*(3-2*n)};function kr(i,e,t){if(i<ve.split)return t+(ve.lane-t)*ln(ve.gate,ve.split,i);if(i>ve.release)return ve.lane+(3.15-ve.lane)*ln(ve.release,ve.merge,i);let n=Math.abs(i-e);return ve.lane+(ve.box-ve.lane)*(1-ln(1.75,22,n))}function Nd(i,e,t){return(kr(i+.05,e,t)-kr(i-.05,e,t))*10}function Dd(i,e,t,n,s){let r=xe(i,i.length*e+t,kr(t,n,s));return{...r,yaw:r.yaw+Math.atan(Nd(t,n,s))}}var Y0=[[.015,.015,.115,.84,.96,.84,.64],[.91,.85,.48,.135,.045,.01,0],[.18,.68,.32,.1,.37,.88,.97]],sl=60,Ud=[33,44,53],il=[-1,12,24,36,48,0],K0=60*600;function Z0(i){let e=i;return!e||!Number.isInteger(e.ticks)||e.ticks<5400||e.ticks>K0||!Number.isInteger(e.rank)||e.rank<1||e.rank>3||!Number.isInteger(e.stops)||e.stops<1||e.stops>=ci||typeof e.assisted!="boolean"||typeof e.clean!="boolean"?null:{rank:e.rank,ticks:e.ticks,stops:e.stops,assisted:e.assisted,clean:e.clean}}var l2=[79,12,51],j0=i=>i===0||i===1||i===2;function Mf(i,e){let t=nt(Math.floor(e/54),0,5),n=Y0[i][t],s=Y0[i][t+1];return n+(s-n)*ln(t*54,t*54+54,e)}function Ei(i,e){let t=e*gt,n=Mf(i,t),s=.24*n+.46*Mf(i,t-12)+.3*Mf(i,t-32);return{rain:n,water:s,dark:ln(0,272,t)}}function Da(i,e){let t=(Ei(i,e+900).water+Ei(i,e+3300).water*2+Ei(i,e+5520).water)/4;return t<.235?0:t<.63?1:2}function J0(i,e){if(!i.quay||!j0(e.sky)||!Pd(e.tyre)||!j0(e.load)||typeof e.assist!="boolean"||typeof e.aim!="boolean")throw Error("entry");let t={...e},n=l2.map((s,r)=>{let a=ni([0,-3.22,3.22][r]);a.d=[0,5.3,9.3][r];let o=r?r===1?Da(t.sky,0):[0,2,1][t.sky]:t.tyre,l=r?[0,36,47][r]:Ud[t.load];return{index:r,number:s,driver:a,car:el(o),firstTyre:o,tank:l,starting:l,used:0,economy:!1,request:0,rightLane:!1,tyres:0,fill:0,pit:null,stops:[],failed:"",missed:0,exit:0,input:0,previousLap:0,pace:[.96,.901,.929][r]}});return{road:i,entry:t,clock:0,sky:Ei(t.sky,0),cars:n}}function Fd(i){return i.cars.slice().sort((e,t)=>{let n=e.driver,s=t.driver;return+!!e.failed-+!!t.failed||s.d-n.d||n.tick-s.tick||e.index-t.index})}function Q0(i){let e=i.cars[0];return e.driver.end!=="finish"||e.failed?null:{rank:Fd(i).indexOf(e)+1,ticks:e.driver.tick,stops:e.stops.length,clean:e.driver.bumps===0,assisted:i.entry.assist}}var eg=(i,e)=>!e||i.rank<e.rank||i.rank===e.rank&&i.ticks<e.ticks,Ur=(i,e)=>nt(e.driver.d/i.road.length,0,ci);function Xs(i,e){let t=Math.floor((e.driver.d-ve.gate)/i.road.length)+1;return t>=ci?null:{lap:t,distance:Ld(i.road,t)-e.driver.d}}var kd=i=>i.economy?8.05:9.55,wf=i=>i.tank/kd(i);function c2(i,e=i.cars[0]){let t=Xs(i,e);return!t||e.driver.end||e.pit?!1:(e.request=e.request?0:t.lap,e.rightLane=!1,e.missed=0,!0)}var tg=i=>i?1.09:1.75,ng=i=>i>.01?.41+i/8.4:0,ig=3.62;function sg(i,e,t){return Math.round((tg(i)+ng(t)+(e?ig:0))*60)}function di(i){let e=i.service,t=(e.hold-i.left)/60,n=tg(e.precise),s=ng(e.fuel),r=e.fuel>.01?nt((t-n)/s,0,1):0,a=e.fitted?nt((t-n-s)/ig,0,1):0;return{stage:i.phase!=="work"?i.phase:t<n?"align":t<n+s?"fuel":"tyre",fuel:r,wheels:a}}function Od(i){let e=i.pit;return e?.phase==="work"?i.tank+di(e).fuel*e.service.fuel:i.tank}function rg(i,e,t,n=!1){let s=Math.max(0,Ld(i.road,t)-e.driver.d)/42,r=e.tyres===4?e.car.tyre:e.tyres===0?Da(i.entry.sky,i.clock+Math.round(s*60)):e.tyres-1,a=e.tyres!==4,o=Math.max(0,t-Ur(i,e)),l=Math.max(0,e.tank-o*kd(e)),c=Math.ceil((ci-t)*10.25+1.6-l),d=il[e.fill]<0?c:il[e.fill],h=nt(d,0,sl-l);return{lap:t,start:i.clock,hold:sg(n,a,h),fitted:a,tyre:r,fuel:h,inTank:l,before:e.car.tyre,wear:e.car.wear,precise:n}}var Bd=i=>i.fitted||i.fuel>.01;function Tf(i,e=i.cars[0]){if(e.pit)return e.pit.service;let t=Xs(i,e);return t?rg(i,e,t.lap):null}function ag(i,e=i.cars[0]){let t=Xs(i,e),n=e.pit,s=Tf(i,e),r=n?.phase==="out",a=s&&!r,o=a?s.lap:Ur(i,e),l=n?n.start:i.clock+Math.round((t?.distance??0)*60/42),c=n||!t?!0:e.tank>(t.lap-Ur(i,e))*kd(e),d=(ci-o)*kd(e),h=a?s.inTank+s.fuel:e.tank;return{service:s,reach:c,reserve:h-d,water:Ei(i.entry.sky,l).water,later:Ei(i.entry.sky,l+3600).water,compound:Da(i.entry.sky,l)}}function og(i,e){let t=i.cars[0];if(t.driver.end||t.pit)return!1;if(e==="map")t.economy=!t.economy;else if(Xs(i,t)){if(e==="box")return c2(i);e==="tyre"?t.tyres=(t.tyres+1)%5:t.fill=(t.fill+1)%il.length}else return!1;return!0}function d2(i,e){let t=Xs(i,e);if(!t||t.distance>i.road.length*.66||e.pit||e.request)return;let n=e.index===1?[2,3,2][i.entry.sky]:[3,4,4][i.entry.sky],s=i.entry.sky===2&&e.index===1&&e.stops.length===1&&t.lap===4;(!e.stops.length&&t.lap>=n||s||wf(e)<1.07)&&(e.request=t.lap,e.tyres=s?3:0,e.fill=0)}var Fr=i=>i.offset>=1.55&&i.offset<=6.05&&Math.abs(i.slip)<.32;function h2(i,e,t){let n=e.driver,s=Fr(n);if(e.request=0,!e.index&&i.entry.aim&&!s){e.missed=i.clock+240;return}let r=rg(i,e,t,s);e.pit={phase:"in",metre:n.d-t*i.road.length,from:n.offset,lap:t,start:i.clock,service:r,left:r.hold,bay:ve.bays[e.index]},n.boost=0,e.car.deploying=e.car.recharging=!1,e.car.tow=0}function lg(i,e){let t=nt(e,0,i.tank);i.tank-=t,i.used+=t}function Sf(i,e){i.failed=e,i.driver.end="time",i.driver.speed=0}function u2(i,e){let t=e.pit,n=e.driver,s=e.car;if(e.input=0,n.impact=Math.max(0,n.impact-1),n.steer*=.79,s.heat=Math.max(36,s.heat-gt*1.35),t.phase==="work"){if(--t.left<=0){let p=t.service;e.tank+=p.fuel,p.fitted&&(s.tyre=p.tyre,s.wear=0),Bd(p)&&e.stops.push(p),t.phase="out"}return}let r=t.metre,a=t.phase==="in",o=r<ve.split?Math.sqrt(ve.limit**2+46*Math.max(0,ve.split-r-(n.speed+10.2*gt)*gt)):r>ve.release?38:ve.limit,l=a?Math.min(o,Math.sqrt(Math.max(.5,19*(t.bay-r)))):o;n.speed=nt(n.speed+10.2*gt,0,l);let c=Nd(r,t.bay,t.from),d=a?t.bay:ve.merge,h=kr(Math.min(r+4,d),t.bay,t.from);for(let p of i.cars){if(p===e||p.driver.end)continue;let x=p.driver,g=x.d-n.d,m=g-Math.round(g/i.road.length)*i.road.length,b=Math.abs(x.offset-h);if(m>0&&m<15&&b<2.54){let y=Math.max(0,m-4.9);n.speed=Math.min(n.speed,y/gt,Math.hypot(x.speed,Math.sqrt(40*y)))}!a&&r>ve.release&&!p.pit&&m<=0&&m>-14&&b<3.65&&x.speed>n.speed+4&&(n.speed=Math.max(0,n.speed-26*gt))}let u=Math.min(r+n.speed*gt/Math.hypot(1,c),d),f=Math.hypot(u-r,kr(u,t.bay,t.from)-n.offset);if(lg(e,f*6.2/i.road.length),n.wheels+=f,t.metre=u,n.d=i.road.length*t.lap+u,n.offset=kr(u,t.bay,t.from),n.slip=Math.atan(Nd(u,t.bay,t.from)),n.steer=nt((n.slip-Math.atan(c))*9,-.85,.85),e.input=n.speed>l-.05?0:1,a&&u===t.bay){n.speed=0;let p=t.service;p.start=i.clock,p.inTank=e.tank,p.fuel=Math.min(p.fuel,sl-e.tank),t.left=p.hold=sg(p.precise,p.fitted,p.fuel),t.phase="work"}else!a&&u===ve.merge&&(e.pit=null,e.exit=i.clock+120)}function f2(i,e,t){let n=e.driver;if(!e.index&&!i.entry.assist)return t;let s=Xs(i,e),r=e.index===1?-3.15:e.index===2?3.15:0;if(e.request&&s&&(!i.entry.aim||e.index)){let l=1-ln(0,123,s.distance);r+=(3.64-r)*l}else e.request&&s&&s.distance<=ve.approach&&(t&8&&(e.rightLane=!0),t&4&&(e.rightLane=!1),e.rightLane&&(r=3.8));let a=e.pace*Math.min(1.02,Math.sqrt(Math.max(.52,e.car.grip))+.045),o=xi(i.road,n,r,a);if(e.index){let l=Math.abs(xe(i.road,n.d+20).k)<.008;return o|(l&&n.speed>18&&e.car.energy>10&&e.car.heat<97&&!e.economy?Xi:0)}return(t&12||o&12)|(t&2?2:t&1?o&3:0)|t&Xi}function p2(i,e,t){let{road:n,sky:s}=i,r=e.driver,a=e.car;e.index&&d2(i,e);let o=xe(n,r.d).k,l=r.speed,c=s.water;a.grip=yf(a,c);let d=f2(i,e,t);e.input=d;let h=!!(d&1)&&!(d&2),u=!!(d&2),f=+!!(d&8)-+!!(d&4),p=Math.abs(r.offset)>6.15,x=i.cars.filter(W=>W!==e&&!W.pit&&!W.driver.end).map(W=>W.driver),g=Math.min(1.36,Math.abs(o)*l*l/28),m=nt(1-a.grip,0,.7),b=nt(Math.abs(r.slip)*r.speed*.084,0,1.35);a.tow=h?vf(n,r,x):0,a.heat>=106&&(a.cooling=!0),a.heat<=87&&(a.cooling=!1),a.deploying=h&&!!(d&Xi)&&!e.economy&&!a.cooling&&a.energy>=16*gt&&l>5,a.recharging=!1,a.deploying&&(a.energy-=16*gt,a.spent+=16*gt),r.boost=a.deploying?2:0,r.impact=Math.max(0,r.impact-1),r.steer+=(f-r.steer)*(f?.136:.215);let y=a.grip*(p?.78:1),v=1-.0016*(e.tank-28),M=h?12.22*v*(e.economy?.819:1)*(.26+.74*y):0,w=(p?4.8+.018*l*l:.8+.0039*l*l)+m*g*8.15+b*1.35+(a.wear>93?(a.wear-93)*.4:0),_=M+(a.deploying?10.3:0)+a.tow*3.1-w-(u?22.5*(1-m*.42):0);if(r.speed=nt(l+_*gt,0,a.deploying?61:56),u&&l>3){let W=nt((l*l-r.speed*r.speed)*.015,0,100-a.energy);a.energy+=W,a.recovered+=W,a.recharging=W>0}let S=nt(1-o*r.offset,.6,1.4),I=r.speed*Math.cos(r.slip)*gt/S,P=r.speed*gt*Math.sin(r.slip);for(let W of i.cars){if(W===e||W.driver.end)continue;let U=W.driver,ne=U.d-r.d,O=ne-Math.round(ne/n.length)*n.length;O<=0||O>6.2||Math.abs(U.offset-r.offset-P)>=2.08||O-I<4.64&&(I=Math.min(I,Math.max(0,O-4.64)),r.speed=Math.min(r.speed,U.speed*.992))}let R=r.steer*Math.min(1.68,r.speed*.14)*(p?.8:1)*(1-m*g*.315);if(r.slip=nt(r.slip+R*gt-o*I,-1.15,1.15),r.slip*=1-(f?.012:.031),r.offset+=Math.sin(r.slip)*r.speed*gt,Math.abs(r.offset)>8.15){let W=Math.sign(r.offset);r.offset=W*8.15,r.slip=-W*.19,r.steer=0,r.impact||(r.speed*=.68,r.bumps++,a.wear=Math.min(100,a.wear+2.6)),r.impact=16}let D=r.speed*gt;r.wheels+=D;let V=(12.8+g*8.3+Math.abs(r.slip)*11+(a.tyre===2?26*Math.max(0,.63-c):a.tyre===1?9*Math.max(0,.32-c):0)+(a.deploying?3:0))*(e.economy?.81:1);a.wear=nt(a.wear+V*D/n.length,0,100);let N=(h?.94:0)+(u?.62:0)+g*.68+(a.deploying?6.7:0);a.heat=nt(a.heat+gt*(N-(a.heat-42)*(.038+c*.041)),12,122);let X=(6.92+(h?3.04:.44)+(a.deploying?.28:0)+Number(p)*.52)*(e.economy?.815:1);lg(e,D*X/n.length),r.d+=I,e.request&&r.d>=Ld(n,e.request)&&h2(i,e,e.request)}function cg(i,e){if(!i.cars[0].driver.end){i.clock++,i.sky=Ei(i.entry.sky,i.clock);for(let t of i.cars){let n=t.driver;n.end||(n.tick=i.clock,t.pit?u2(i,t):p2(i,t,e),n.d/i.road.length>=(n.splits.length+1)/3&&(n.splits.push(n.tick),n.splits.length%3||(t.previousLap=n.tick-(n.splits.at(-4)||0))),n.d>=i.road.length*ci?(n.d=i.road.length*ci,t.stops.length?n.end="finish":Sf(t,"service")):t.tank<=0?Sf(t,"fuel"):i.clock>=K0&&Sf(t,"limit"))}}}var zd=[0,14.4,23.2,32.45,42.7,53.35,62.2];function ka(i){let e=0;for(;e<5&&i>zd[e+1];)e++;let t=(i-zd[e])/(zd[e+1]-zd[e]),n=e?4400:950;return{gear:e+1,rpm:Math.round(n+(7650-n)*nt(t,0,1))}}function dg(){let i=new AudioContext,e=i.createGain(),t=i.createDynamicsCompressor(),n=i.createGain();t.threshold.value=-16,t.ratio.value=5,n.gain.value=0,e.connect(t).connect(n).connect(i.destination);let s=i.createBuffer(1,i.sampleRate*2,i.sampleRate),r=s.getChannelData(0),a=794205,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;for(let $=0;$<r.length;$++)r[$]=2*o()-1;function l($,ee,G=1){let Z=i.createBiquadFilter(),ae=i.createGain();return Z.type=$,Z.frequency.value=ee,Z.Q.value=G,ae.gain.value=0,Z.connect(ae),ae.connect(e),{gain:ae.gain,filter:Z,node:ae}}function c($,ee,G){let Z=i.createOscillator(),ae=l(ee,G,.63);return Z.type=$,Z.connect(ae.filter),Z.start(),{...ae,hz:Z.frequency}}function d($,ee,G){let Z=i.createBufferSource(),ae=l($,ee,G);return Z.buffer=s,Z.loop=!0,Z.connect(ae.filter),Z.start(0,o()),ae}let h=c("sawtooth","lowpass",500),u=c("triangle","lowpass",300),f=c("square","bandpass",890),p=d("lowpass",690,.55),x=d("highpass",2230,.51),g=d("bandpass",288,.63),m=d("bandpass",1400,7),b=d("bandpass",3100,1.3),y=d("bandpass",848,1.2),v=c("triangle","lowpass",2150),M=c("sawtooth","bandpass",830),w=d("bandpass",2340,1.56),_=c("sawtooth","bandpass",1460),S=c("sawtooth","lowpass",622),I=d("bandpass",1390,1.38),P=i.createStereoPanner();S.node.disconnect(),S.node.connect(P).connect(e);let R=($,ee,G=.042)=>$.setTargetAtTime(ee,i.currentTime,G);function D($,ee,G){let Z=i.currentTime,ae=i.createBufferSource();ae.buffer=s;let{gain:pe,filter:ie,node:te}=l("lowpass",ee,.83);pe.setValueAtTime($,Z),pe.exponentialRampToValueAtTime(1e-4,Z+G),ae.connect(ie),ae.start(Z),ae.stop(Z+G+.01),ae.onended=()=>{ae.disconnect(),ie.disconnect(),te.disconnect()}}let V=-1,N="",X=0,W=-1,U=0;function ne($,ee,G,Z,ae,pe,ie){let te=ee?.cars[0],ce=te?.pit,J=ce&&di(ce),he=J?.stage||"track";if(N&&N!==he){let sn={in:[.17,910,.096],align:[.51,411,.24],fuel:[.23,1830,.17],tyre:[.42,831,.19],out:[.31,667,.16],track:[.148,1370,.083]}[he];D(...sn)}N=he,te?.request&&te.request!==X&&D(.138,912,.086),X=te?.request||0;let ue=N==="fuel",me=N==="tyre"&&(J.wheels>.13&&J.wheels<.27||J.wheels>.66&&J.wheels<.85),Xe=me?Math.floor(J.wheels*67):-1;Xe>=0&&Xe!==W&&D(.122,1200+o()*920,.042),W=Xe,R(w.gain,me?.168:ue?.079:N==="align"?.048:0,.022),R(w.filter.frequency,me?2316:ue?661:3150),R(_.hz,me?354+Math.sin($.tick*1.72)*52:ue?62:112,.016),R(_.filter.frequency,me?1237:259),R(_.gain,me?.112:ue?.047:0,.016);let je=G*Math.min(1,$.speed/38);R(y.filter.frequency,Z?510+je*389:1258),R(y.gain,Z?G*.064+je*.091:je*.062);let vt=Z&&!ae&&G>.08,dt=Math.floor($.tick/39);vt&&V>=0&&dt!==V&&D(.091,499,.086),V=vt?dt:-1;let cn=Math.abs(Math.sin(Math.PI*$.tick/39));R(I.gain,vt?G*(.011+.054*cn):0),R(I.filter.frequency,598+cn*523),Z&&G>.4&&$.tick>U&&(U=$.tick+Math.round(6+o()*15),D(G*.031,1112+o()*660,.048)),R(v.hz,350+21.4*$.speed),R(v.gain,$.boost?.014:0),R(M.hz,115+7.82*$.speed+ie*12),R(M.gain,$.speed>4?.026*(1.3-pe):0);let Ot=37,wn=0,Tn=0;if(ee)for(let sn=1;sn<ee.cars.length;sn++){let H=ee.cars[sn].driver,An=Math.hypot(H.offset-$.offset,H.d-$.d);!H.end&&An<Ot&&(Ot=An,wn=nt((H.offset-$.offset)/5,-1,1),Tn=ka(H.speed).rpm/29)}R(P.pan,wn,.09),R(S.gain,.069*(1-Ot/37)**2),R(S.hz,Tn||128,.062),R(S.filter.frequency,930-14*Ot)}let O=0,z=0,q=!1;return{wake(){i.resume().catch(()=>{})},update($,ee,G,Z,ae=null,pe=!1,ie=!1){let te=G>0,ce=$.speed,{gear:J,rpm:he}=ka(ce),ue=ee&1&&!(ee&2),me=he/30,Xe=ue?1:.27;if(R(n.gain,G*.74,.035),!te){O=$.bumps,z=0,q=!1,N="",V=W=-1,U=X=0;return}ne($,ae,Z,pe,ie,Xe,J);let je=ae?.cars[0].pit,dt=je&&Math.abs(ce-60/3.6)<.12&&$.tick%12<4?.41:1,cn=je?.phase==="work"?.32:pe?.85:1;R(h.hz,me*(1+.003*Math.sin($.tick*1.407)),.033),R(u.hz,me*.502,.032),R(f.hz,me*1.002,.029),R(h.filter.frequency,177+he*(ue?.176:.064),.075),R(f.filter.frequency,me*3.6,.049),R(h.gain,(.061+.082*Xe)*dt*cn),R(u.gain,(.064+.059*Xe)*cn),R(f.gain,.031*Xe*dt*cn),R(p.gain,(pe?.144:.24)*(ce/62)**2),R(p.filter.frequency,245+ce*17),R(g.gain,ce/62*(!je&&Math.abs($.offset)>6?.29:.16)),R(x.gain,Z*(.031+ce*82e-5));let Ot=nt(Math.abs($.slip)*ce*.094+(ee&2?.31:0)-.138,0,1);R(m.gain,Ot*Math.min(1,ce/12)*.156),R(m.filter.frequency,1170+ce*19+Math.sin($.tick*.15)*64),R(b.gain,$.boost?.102:0),z&&J!==z&&D(.192,380,.088),$.bumps>O&&D(.79,603,.329),$.boost&&!q&&D(.074,2450,.17),z=J,O=$.bumps,q=!!$.boost}}}var qi=[-.204,1.064,.185],al=Math.PI*2,Ua="#ffbd47",Or="#47fae4",qs="#fff4df",Gd="#070d15",$i="Consolas,monospace",m2='"Barlow Condensed","Arial Narrow",sans-serif';function Mn(i,e,t,n,s,r=qs,a="center",o=m2){i.textAlign=a,i.textBaseline="middle",i.fillStyle=r,i.font="900 "+s+"px "+o,i.fillText(String(e),t,n)}function Vn(i,e,t,n,s,r){i.fillStyle=r,i.fillRect(e,t,n,s)}function rl(i,e,t,n,s,r,a,o){i.save(),i.translate(e/2,t/2),i.beginPath(),i.arc(0,0,e/2,0,al),i.fillStyle=Gd,i.fill();for(let l=0;l<41;l++){let c=l*.115-2.3,d=o(l/40)?"#ff6240":"#fff6dd";i.save(),i.rotate(c);let h=l%8===0;Vn(i,h?-3:-1.55,-124,h?6:3.1,h?21:10,d),i.restore(),h&&Mn(i,Math.round(l/40*s),Math.sin(c)*84,-Math.cos(c)*84,23,d)}Mn(i,r,0,-38,24,Ua),Mn(i,a,0,49,22,Or),i.rotate(nt(n,0,1)*4.6-2.3),i.shadowColor="#ff4026",i.shadowBlur=6,i.beginPath(),i.moveTo(-6,28),i.lineTo(-7,-12),i.lineTo(-1,-114),i.lineTo(1,-114),i.lineTo(7,-12),i.lineTo(6,28),i.closePath(),i.fillStyle="#ff5d21",i.fill(),i.shadowBlur=0,i.beginPath(),i.arc(0,0,12,0,al),i.fillStyle=qs,i.fill(),i.restore()}function g2(i,e,t){Vn(i,0,0,e,t,"#999");for(let n=0;n<16;n++)for(let s=0;s<16;s++){let r=(n+s)%4<2;for(let a=0;a<8;a++){let o=Math.round((r?190:222)+Math.sin(a*Math.PI/7)*27-a%2*13);Vn(i,n*8+(r?a:0),s*8+(r?0:a),r?1:8,r?8:1,"rgb("+[o,o,o].join(",")+")")}}}function x2(i){let e=new Fn({uniforms:{wet:{value:0},elapsed:{value:0},phase:{value:0},isSteady:{value:!1}},transparent:!0,depthWrite:!1,side:mt,vertexShader:`
   varying vec2 at;
   void main(){
    at=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   varying vec2 at;
   uniform float wet, elapsed, phase;
   uniform bool isSteady;
   float random(vec2 p){
     vec3 k=fract(vec3(p.xyx)*vec3(.107,.137,.293));
     k+=dot(k,k.yzx+17.47);
     return fract((k.x+k.z)*k.y);
   }
   vec2 bead(vec2 pos,float grid){
     vec2 cell=floor(pos*grid);
     float id=random(cell), id2=random(cell+159.6);
     vec2 q=fract(pos*grid)-.22-.56*vec2(id,id2);
     float age=fract(id+elapsed*(.25+id2*.33));
     q.y+=(age*age-.25)*.132;
     float radius=(.034+.126*id2)*smoothstep(.0,.11,age)*smoothstep(0.,.26,1.-age);
     q.y*=.87;
     float d=length(q);
     float aa=max(.023,fwidth(d)*.5);
     float fall=1.-smoothstep(radius-aa,radius+aa,d);
     float gleam=1.-smoothstep(.002,.07+aa,length(q-vec2(-.024,.049)));
     float edge=smoothstep(radius*.67,radius+aa,d);
     return vec2(gleam*.95+edge*.72+.08,fall*step(id,.45+.54*wet)*smoothstep(0.,.045,radius));
   }
   void main(){
     float a=atan(-at.x,at.y);
     float u=acos(clamp((.015-a)/1.375,-1.,1.))/6.2831853;
     float age=min(fract(phase-u),fract(phase+u));
     float radius=length(at);
     float arc=smoothstep(.11,.124,radius)*(1.-smoothstep(.66,.68,radius))*(1.-smoothstep(1.36,1.40,abs(a-.015)));
     float weight=mix(1.,isSteady?.23:smoothstep(.005,.41,age)*.69,arc);
     vec2 b=bead(at,53.);
     ${i?`vec2 other=bead(at+vec2(.237,-.063),91.);
     if(other.y*.68>b.y)b=vec2(other.x,other.y*.68);`:""}
     vec3 tint=mix(vec3(.006,.011,.017),vec3(.82,.92,1.),min(1.,b.x));
     float mask=smoothstep(.035,.48,wet)*weight;
     gl_FragColor=vec4(tint,mask*min(.76,b.y*.72));
     #include <colorspace_fragment>
   }`}),t=new $e(new Mt(1.51,.806).translate(-.021,.39,0),e);return t.position.set(.021,.787,-.806),t.rotation.x=.93,t.renderOrder=10,t}function hg(i,e,t){let n=Ft.cabin,s=new pr,r=new Yt(60,1,.018,6),a=n.getObjectByName("A79_Steer").clone(!0);a.position.y-=.017;let o=n.getObjectByName("A79_Mirror").clone(!0),l=n.getObjectByName("A79_Cabin").clone(!0),c=n.getObjectByName("A79_Wiper").clone(!0),d=ht(128,128,g2);d.wrapS=d.wrapT=vn,d.anisotropy=t?4:1;let h,u;for(let O of[l,a,c,o])O.traverse(z=>{if(!z.isMesh)return;let q=z.material=z.material.clone();if(q.side=mt,q.name==="Enamel"&&(h=q),q.name==="Livery"&&(u=q),q.name==="Basketweave"||q.name==="Microfibre"||q.name==="Flocked"){z.geometry=z.geometry.clone();let $=z.geometry.attributes.position,ee=q.name==="Basketweave"?10:22,G=new Xt(new Float32Array($.count*2),2);for(let Z=0;Z<$.count;Z++){let ae=$.getX(Z),pe=$.getY(Z)+.69*$.getZ(Z);G.setXY(Z,ee*(ae-pe),ee*(ae+pe))}z.geometry.setAttribute("uv",G),q.map=d}}),s.add(O);let f=x2(t),p=new _r(16774371,9733527,1.8),x=new Oi(16770749,1.6),g=new xs(16747570,.046,1.23,1.47),m=new Oi(7838948,.8);x.position.set(-1.6,1.8,-1.7),m.position.set(1.3,1.4,1.2),g.position.set(-.175,.93,-.175),s.add(f,p,x,g,m);function b(O,z,q,$,ee,G){let Z=new $e(new Mt($,ee),new Ze({map:G,toneMapped:!1,transparent:!0}));return Z.position.set(O,z,q),z===1.142?o.add(Z):s.add(Z),Z}function y(O,z,q,$,ee,G,Z){let ae=ht(G,Z,()=>{});ae.generateMipmaps=!1,ae.minFilter=Ut,b(O,z,q,$,ee,ae);let pe=ae.image.getContext("2d");return ie=>{pe.clearRect(0,0,G,Z),ie(pe,G,Z),ae.needsUpdate=!0}}let v=y(qi[0],.868,-.434,.272,.106,672,262),M=y(qi[0]-.209,.864,-.422,.1,.1,256,256),w=y(qi[0]+.209,.864,-.422,.1,.1,256,256),_=y(qi[0],.943,-.439,.27,.012,864,48),S=ht(588,140,(O,z,q)=>{Vn(O,0,0,z,q,"#171a1f"),Vn(O,7,9,23,122,"#ffa843"),Vn(O,35,9,7,122,"#ffa843"),Mn(O,"A79",58,71,105,qs,"left",$i),Mn(O,"RUN GROUP",289,47,38,Ua,"left",$i),Mn(O,"TYPE 04   LHD",289,98,31,qs,"left",$i)});b(.179,.85,-.37,.164,.037,S);let I=ht(432,80,(O,z,q)=>{Vn(O,0,0,z,q,"#202128");for(let[$,ee]of["IGN","PUMP","AUX"].entries())Mn(O,ee,72+144*$,40,52,qs,"center",$i)});b(.173,.812,-.349,.15,.025,I);let P=new Yt(24,4.2,.35,730),R=t?new Ln(t===2?588:420,t===2?140:100):null;if(R){let z=b(.054,1.142,-.312,.247,.055,R.texture).geometry.attributes.uv;for(let q=0;q<z.count;q++)z.setX(q,1-z.getX(q))}let D=R?null:y(.054,1.142,-.312,.247,.055,420,100),V=-999,N="";function X(O,z,q){let $=z[0];if(V===$.tick||Math.abs($.tick-V)<(q?11:t===2?4:7))return;if(V=$.tick,D){D((ae,pe,ie)=>{Vn(ae,0,0,pe,ie,"#111923");let ce=z.slice(1,3).filter(Boolean).map((J,he)=>({gap:$.d-J.d,lateral:J.offset-$.offset,number:he?51:12})).filter(J=>J.gap>0&&J.gap<110).sort((J,he)=>J.gap-he.gap)[0];Mn(ae,"REAR",18,53,43,Ua,"left",$i),Mn(ae,ce?"#"+ce.number+"  "+Math.round(ce.gap)+" m":"\u2014",278,53,43,ce&&ce.gap<8?"#ff785f":qs,"center",$i),ce&&Vn(ae,202+nt(ce.lateral,-6,6)*29,83,16,10,Or)});return}let ee=O.yaw+$.slip;P.position.set(O.x-2.27*Math.sin(ee),1.23,O.z+2.27*Math.cos(ee)),P.rotation.set(-.068,Math.PI-ee,0,"YXZ");let G=i.getRenderTarget(),Z=i.shadowMap.autoUpdate;i.shadowMap.autoUpdate=!1,i.setRenderTarget(R),i.render(e,P),i.setRenderTarget(G),i.shadowMap.autoUpdate=Z}function W(O,z,{race:q,car:$}){let ee=q?.cars[0],G=ee?.pit,Z=ee?Od(ee):null,{gear:ae,rpm:pe}=ka(z.speed),ie=Math.round(3.6*z.speed),te=Math.min(O.quay?6:2,Math.floor(z.d/O.length)+1),ce=[Math.floor(z.tick/3),q?.entry.sky,$?.tyre,ie,ae,Math.round(pe/60),te,G?.phase].join("/");if(ce===N)return;N=ce;let J=$?.cooling?"#ff6040":$?.deploying?Or:Ua,he=Math.round(nt((pe-2850)/4720,0,1)*18);v((ue,me,Xe)=>{Vn(ue,0,0,me,Xe,Gd),Vn(ue,0,0,157,200,G?Or:J),Mn(ue,G?.phase==="work"?"N":ae,78,102,181,Gd),Mn(ue,ie,310,88,154,qs),Mn(ue,"KM/H",310,174,42,J,"center",$i),Vn(ue,468,6,3,179,"#434856"),Mn(ue,G?"PIT":ee?.request?"BOX":"LAP",568,45,46,G?Or:Ua,"center",$i),Mn(ue,G?.phase==="work"?(G.left/60).toFixed(1):G?60:te,568,127,G?.phase==="work"?76:106),Vn(ue,0,210,me,49,"#212b38"),Mn(ue,Math.round(pe/100)*100+" RPM",12,237,34,qs,"left",$i),Mn(ue,ee?Z.toFixed(1)+" L":$?"ERS "+Math.round($.energy)+"%":"A79",651,237,34,Or,"right",$i)}),_((ue,me,Xe)=>{Vn(ue,0,0,me,Xe,Gd);for(let je=0;je<18;je++){let vt=je<8?Or:je<14?Ua:"#ff4624";ue.fillStyle=je<he?vt:"#36373b",ue.shadowColor=vt,ue.shadowBlur=je<he?19:0,ue.beginPath(),ue.arc(je*48+24,24,17,0,al),ue.fill()}ue.shadowBlur=0}),M($?(...ue)=>rl(...ue,$.energy/100,100,"ERS","%",me=>me<.18):(...ue)=>rl(...ue,pe/8e3,8,"RPM","\xD71k",me=>me>.86)),Z!=null?w((...ue)=>rl(...ue,Z/sl,sl,"FUEL","L",me=>me<.18)):w($?(...ue)=>rl(...ue,$.heat/125,125,"TEMP","\xB0C",me=>me>.83):(...ue)=>rl(...ue,ie/240,240,"V","km/h",me=>me>.89))}function U(O,z,q,$,ee){let G=z.yaw+q.slip,Z=ee?0:Math.sin(q.tick*1.17)*q.impact*94e-5,ae=ee?0:q.steer*.023,pe=-.103+(ee?0:(q.speed-32)*14e-5),ie=qi[0]+ae;O.position.set(z.x+ie*Math.cos(G)-qi[2]*Math.sin(G),qi[1]+.051+Z,z.z+ie*Math.sin(G)+qi[2]*Math.cos(G)),O.rotation.set(pe,-G-(ee?0:q.steer*.018),ee?0:-.016*q.steer-Z,"YXZ"),O.fov=nt(($.fov??53)+6+(1.4-Math.min(1.4,O.aspect))*25+(ee?0:q.speed*.043),50,90),O.view?.enabled&&O.clearViewOffset(),O.updateProjectionMatrix(),r.fov=O.fov,r.aspect=O.aspect,r.updateProjectionMatrix(),r.position.set(ie,qi[1]+Z,qi[2]),r.rotation.set(pe,ee?0:-q.steer*.018,ee?0:-.003*q.steer,"YXZ")}function ne(O,z,q,$,ee,G,Z,ae){let pe=$[0],ie=.497*Math.tan(O.fov*Math.PI/360)*O.aspect;o.position.x=Math.min(0,r.position.x+ie*.91-.196),o.position.y=Math.min(.029,-.218*o.position.x),o.visible=O.aspect>.56,o.visible&&X(z,$,ee),W(q,pe,Z);let te=Z.race?.sky.dark??+(q.id===2);s.environment=e.environment,s.environmentRotation.copy(e.environmentRotation),s.environmentIntensity=.78-(.42*te+.19*G),p.intensity=2.2-te*1.35-G*.22,x.intensity=2.32-te*2.08-G*.22;let ce=ee?.5:(Math.cos(pe.d*al/29)*.5+.5)**4;g.intensity=.047+te*(.093+ce*.041),m.intensity=1.1+te*(.38+ce*.94),h?.color.setHex(Vs[ae]??Vs[0]),u?.color.setHex(ae===5?16365884:16773849),a.rotation.set(-.26,0,-pe.steer*(ee?.22:.68),"XYZ");let J=pe.tick%78/78,he=G>.08&&!ee?J:0;c.rotation.set(.93,0,.015-1.375*Math.cos(he*al),"XYZ"),f.visible=G>.035;let ue=f.material.uniforms;ue.wet.value=G,ue.elapsed.value=ee?0:pe.tick/60,ue.phase.value=he,ue.isSteady.value=ee;let me=i.autoClear;i.autoClear=!1,i.clearDepth(),i.render(s,r),i.autoClear=me}return{place:U,draw:ne,reset(){V=-999,N=""},dispose(){s.environment=null,Jo(s),R?.dispose()}}}function ei(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0)/4294967296}var y2=[{turn:.222,haze:14275528,ambient:14018559,ground:10192475,sun:16770748,sky:8829416,slope:[.59,.77,-.73],base:5859124,intensity:2.86,fill:1.04,density:.00415},{turn:.424,haze:13361131,ambient:14218239,ground:11646388,sun:16773335,sky:11196410,slope:[-.56,1,-.38],base:3567748,intensity:3.09,fill:.92,density:.00345},{turn:.233,haze:5397368,ambient:9287167,ground:10054799,sun:10469375,sky:3159637,slope:[-.57,.63,.54],base:2435895,intensity:.82,fill:1.11,density:.0052}];function ug(i){let e=i.points.filter((t,n)=>!(n%8));return(t,n)=>{if(i.id===1)return-2.68;let s=8e4;for(let d of e)s=Math.min(s,(t-d.x)**2+(n-d.z)**2);let r=Math.sqrt(s);if(r<22)return-.113;let a=Math.min(1,(r-22)/17),o=Math.max(0,Math.sin(.034*t+.013*n-.31)+Math.cos(.023*n-.35)),l=3.12+Math.sin(.14*t)*.91+.53*Math.cos(.081*n+.69)+1.07*Math.sin(.056*t+.069*n),c=Math.min(1,(r-23)/64);return-.113+a*a*(3-2*a)*l+Math.max(0,c)**2*(i.id===2?10+10*o:2+4.4*o)}}function fg(i,e,t,n,s,r,a){let o=y2[s.id],l=s.id===2,c=s.id===1;e.fog=new go(o.haze,o.density),n.color.set(o.ambient),n.groundColor.set(o.ground),t.color.set(o.sun);let d=new k(...o.slope).normalize().multiplyScalar(118),h=Ft.skies[s.id],u=ht(r?4096:2048,r?1152:576,(U,ne,O)=>{if(h)U.drawImage(h,0,0,ne,O);else{let z=U.createLinearGradient(0,0,0,O);z.addColorStop(0,l?"#04072b":"#316bae"),z.addColorStop(.85,l?"#464269":"#e5e9ec"),z.addColorStop(1,l?"#363647":"#869399"),U.fillStyle=z,U.fillRect(0,0,ne,O)}});u.wrapS=vn;let f=s.quay?ht(r?2048:1024,r?576:288,(U,ne,O)=>{Ft.skies[2]?U.drawImage(Ft.skies[2],0,0,ne,O):(U.fillStyle="#141935",U.fillRect(0,0,ne,O))}):null;f&&(f.wrapS=vn);let p=new $e(new Lo(640,36,22),new Fn({defines:s.quay?{QUAY:1}:{},uniforms:{nightSky:{value:f},twilight:{value:0},image:{value:u},turn:{value:o.turn},tint:{value:new Re(l?9809151:16777215)},rain:{value:0},shade:{value:l?.64:1}},vertexShader:"varying vec3 direction; void main(){ direction=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:`
      varying vec3 direction;
      uniform sampler2D image;
      #ifdef QUAY
      uniform sampler2D nightSky;
      uniform float twilight;
      #endif
      uniform float turn,rain,shade;
      uniform vec3 tint;
      void main(){
        vec3 n=normalize(direction);
        float u=0.5+atan(n.z,n.x)*0.1591549431+turn;
        float v=1.-(.5-asin(clamp(n.y,-1.,1.))*.3183098862)*1.7777778;
        vec3 c=texture2D(image,vec2(u,clamp(v,.001,.999))).rgb*tint*shade;
        #ifdef QUAY
        float light=1.-twilight;
        float h=clamp(n.y,0.,1.);
        float glow=pow(max(0.,dot(n,normalize(vec3(-.26,.084-.26*twilight,-1.)))),13.);
        float sun=length(n-normalize(vec3(-.26,.084-.26*twilight,-1.)));
        vec3 clouds=c*vec3(.25,.187,.178);
        vec3 warm=vec3(.74,.246,.115)*exp(-h*7.)*(.46+1.02*glow);
        vec3 dusk=clouds+warm+vec3(.028,.031,.13);
        dusk+=vec3(.93,.68,.39)*(1.-smoothstep(.017,.020,sun)+.55*exp(-sun*16.));
        vec3 stars=texture2D(nightSky,vec2(u-.21,clamp(v,.001,.999))).rgb;
        vec3 late=stars*vec3(.46,.51,.71)+vec3(.012,.017,.041)+vec3(.097,.058,.103)*exp(-h*7.);
        c=mix(late,dusk,light*light);
        c=mix(c,vec3(.16,.224,.32)*(light*.53+.16+dot(c,vec3(.45,.34,.21))),.79*rain);
        #else
        c=mix(c,vec3(.236,.28,.334)*(.5+dot(c,vec3(.29,.55,.16))),.86*rain);
        #endif
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,side:un,depthWrite:!1}));p.renderOrder=-5,i.add(p);let x=ht(r>1?1024:512,r>1?512:256,(U,ne,O)=>{U.drawImage(u.image,0,0,ne,O*9/16),U.fillStyle=l?"#1e2133":c?"#69717e":"#847d6a",U.fillRect(0,O*9/16,ne,O*7/16),U.fillStyle=l?"#faaf50":"#cdd6df";for(let z=0;z<32;z++)U.fillRect(z*ne/32,O*.521,ne*.018,3)});x.mapping=wa,e.environment=x,e.environmentRotation.y=o.turn*Math.PI*2,e.environmentIntensity=l?.82:1.18;let g=ht(256,256,(U,ne,O)=>{let z=ei(9981+s.id);U.fillStyle="#b8b8b8",U.fillRect(0,0,ne,O);for(let q=0;q<3100;q++)U.fillStyle=q%2?"rgba(26,38,26,.21)":"rgba(246,242,231,.23)",U.fillRect(z()*ne,z()*O,c?z()*33:2+z()*4,c?1:2+z()*5)});if(!c&&Ft.grass){let U=r?1024:512,ne=g.image;ne.width=ne.height=U,ne.getContext("2d").drawImage(Ft.grass,0,0,U,U),g.needsUpdate=!0,g.anisotropy=r?4:2}g.wrapS=g.wrapT=vn,g.repeat.set(c?72:54,c?74:54);let m=c?1:r?164:112,b=s.quay?1370:850,y=new Mt(b,b,m,m),v=y.attributes.position;if(!c){for(let U=0;U<v.count;U++)v.setZ(U,a(v.getX(U)+120,-v.getY(U)));y.computeVertexNormals()}let M=new $e(y,new qt({color:c||!Ft.grass?o.base:l?7763352:12772542,roughness:c?.21:.96,metalness:c?.51:0,map:g,bumpMap:r?g:null,bumpScale:c?.12:.025}));M.rotation.x=-Math.PI*.5,M.position.set(120,c?-2.68:0,0),M.receiveShadow=!0,M.material.fog=l,i.add(M);let w=new Re(11322062),_=new Re(o.haze),S=new Re(15834227),I=new Re(4673396),P=new Re(16759691),R=new Re(8690395),D=new Re(8427437),V=new Re(4149352),N=new Re;function X(U,ne,O,z,q,$=0){let ee=Math.round(ne.x*5)*.2,G=Math.round(ne.z*5)*.2;t.target.position.set(ee,0,G),t.position.copy(d).add(t.target.position),t.intensity=o.intensity*(1-.76*O),n.intensity=o.fill*(1-.24*O),e.fog.density=o.density+O*.0052,e.fog.color.copy(_).lerp(w,O*.75),s.quay&&(p.material.uniforms.twilight.value=$,e.fog.color.copy(S).lerp(I,$).lerp(N.copy(D).lerp(V,$),O*.85),e.fog.density=.003+O*.0035,t.color.copy(P).lerp(R,$),t.position.set(ee-26,34+$*32,G-102),t.intensity=(2.55-1.64*$)*(1-.41*O),n.intensity=1.55-.34*$,n.color.set(10930431),n.groundColor.set(7692935),e.environmentIntensity=.72-.36*$-.116*O,M.material.color.setScalar(.41-.22*$)),p.position.copy(U.position),p.material.uniforms.rain.value=O,c&&!q&&g.offset.set(z*72e-6,z*18e-5)}function W(U,ne){if(c)return-2.68;let O=(U-120+425)*m/850,z=(ne+425)*m/850,q=Math.floor(O),$=Math.floor(z);if(q<0||q>=m||$<0||$>=m)return a(U,ne);let ee=$*(m+1)+q,G=O-q,Z=z-$,ae=v.getZ(ee),pe=v.getZ(ee+m+1),ie=v.getZ(ee+m+2),te=v.getZ(ee+1);return G+Z<=1?ae+Z*(pe-ae)+G*(te-ae):ie+(1-Z)*(te-ie)+(1-G)*(pe-ie)}return{update:X,reflection:x,ground:W}}function v2(){let t=ei(181824),n=new Uint8Array(4*65536),s=new Float32Array(65536);for(let[l,c]of[[5,.58],[12,.24],[29,.13],[84,.05]]){let d=Float32Array.from({length:l*l},t),h=(f,p)=>d[f%l+p%l*l],u=(f,p,x)=>f+(p-f)*x*x*(3-2*x);for(let f=0;f<65536;f++){let p=f%256*l/256,x=Math.floor(f/256)*l/256,g=Math.floor(p),m=Math.floor(x);s[f]+=c*u(u(h(g,m),h(g+1,m),p-g),u(h(g,m+1),h(g+1,m+1),p-g),x-m)}}for(let l=0;l<65536;l++)n[l*4]=Math.round(98+t()*65),n[l*4+2]=n[l*4+3]=255;let r=new Os(n,256,256);r.colorSpace=Ti,r.wrapS=r.wrapT=vn,r.minFilter=Bn,r.magFilter=Ut,r.generateMipmaps=!0,r.repeat.set(.57,.34);let a=-1;function o(l){let c=Math.round(l*15);if(c!==a){a=c;for(let d=0;d<65536;d++){let h=Math.min(1,Math.max(0,(s[d]-.91+c*.027)*4.5));n[d*4+1]=Math.round(255-150*h)}r.needsUpdate=!0}}return o(0),{texture:r,change:o}}function pg(i,e,t){let n=e.quay&&t?v2():null,s=[],r=[],a=[],o=[],l=ht(t?1024:512,t?1024:512,(p,x,g)=>{if(Ft.road)p.drawImage(Ft.road,0,0,x,g);else{let m=ei(24538);p.fillStyle="#534d47",p.fillRect(0,0,x,g);for(let b=0;b<15e3;b++)p.fillStyle=b%2?"#403b37":"#71665b",p.fillRect(m()*x,m()*g,1.4,1.4)}});l.wrapS=l.wrapT=vn,l.anisotropy=t>1?8:t?4:2;let c=Math.ceil(e.length/1.49),d=Math.floor(e.length/3.2);for(let p=0;p<=c;p++){let x=p/c*e.length,g=xe(e,x),m=Math.min(1,Math.abs(g.k)*74),b=1.48*Math.sin(2*Math.PI*p/c*3)+Math.min(.9,Math.max(-.9,g.k*38)),y=.055*Math.sin(x*.45),v=[[-7.13,1.34],[-6.3,1.23],[-5.7,1.08],[-5.21,.97],[-4.12,.94],[b-1.42,.96],[b-1.01+y,.84-m*.21],[b-.81,.85-m*.22],[b-.47,.93],[b+.63,.96],[b+.78+y,.83-m*.23],[b+1.01,.817-m*.19],[b+1.38,.938],[4.23,.941],[4.96,.94],[5.85,1.04],[6.3,1.23],[7.13,1.34]];for(let M=0;M<v.length;M++){let[w,_]=v[M];s.push(g.x+Math.cos(g.yaw)*w,0,g.z+Math.sin(g.yaw)*w),r.push(.76*_,.954*_,1.29*_),a.push(w/3.21,p/c*d);let S=p*v.length+M;M&&p&&o.push(S-v.length-1,S-v.length,S,S-v.length-1,S,S-1)}}let h=new xt;h.setAttribute("position",new qe(s,3)),h.setAttribute("color",new qe(r,3)),h.setAttribute("uv",new qe(a,2)),h.setIndex(o),h.computeVertexNormals();let u=new qt({map:l,vertexColors:!0,bumpMap:n?.texture??(t?l:null),roughnessMap:n?.texture??null,bumpScale:.011,roughness:.89,metalness:.032}),f=new $e(h,u);return f.receiveShadow=!0,i.add(f),p=>{n?.change(p),u.roughness=.87-(n?.415:.57)*p,u.metalness=.047+.24*p,u.color.setScalar(1-.39*p)}}var Af=new Map;function b2(i){if(Af.has(i))return Af.get(i);let e=i===1,t=ei(9164+i*1831),n=ht(512,512,(s,r,a)=>{let o=[],l=(h,u,f,p,x)=>{s.lineCap="round",s.lineWidth=x,s.strokeStyle="#55483e",s.beginPath(),s.moveTo(h,u),s.lineTo(f,p),s.stroke(),s.lineWidth=x*.27,s.strokeStyle="#9e8d75",s.beginPath(),s.moveTo(h-x*.21,u),s.lineTo(f-x*.23,p),s.stroke()};function c(h,u,f,p,x,g){let m=h+Math.sin(f)*p,b=u-Math.cos(f)*p;if(l(h,u,m,b,x),g<3&&o.push([m,b,14+t()*19+8*g]),g!==0)for(let y of[-1,0,1]){let v=f*.83+y*(.43+.32*t())+.33*(t()-.5);c(m,b,v,p*(.64+.135*t()),x*.54,g-1)}}if(e){l(256,512,256,51,14);for(let h=0;h<66;h++){let u=t()*2-1,f=418-5.8*h,p=(.84+.24*t())*125*(1-.0137*h),x=256+u*p;l(256,f-9,x,f+6,3);for(let g=0;g<6;g++)o.push([256+u*p*g/5,f+8*t(),14+t()*16])}}else i===2?(l(242,512,254,397,28),c(254,405,-.22,95,22,5),c(247,361,-.97,113,11,4),c(254,379,1.072,115,13,4),c(237,437,1.24,83,9,3)):(l(257,512,255,398,21),c(255,406,.025,106,16,5),c(253,378,-.662,93,13,4),c(255,356,.648,84,12,4));let d=e?["#162427","#263639","#3e5257","#5c7571","#728f86","#9fb4a6"]:["#3b372d","#575541","#757150","#9e9c72","#c5c58a","#f7f0ab"];for(let h=0;h<o.length;h++){let[u,f,p]=o[h],x=Math.floor(2.4*t()),g=d[Math.min(4,x)];s.fillStyle=g,s.beginPath(),s.ellipse(u,f,p*.54,e?p*.4:p*.63,0,0,Math.PI*2),s.fill();for(let m=0;m<46;m++){let b=t()*Math.PI*2,y=Math.sqrt(t())*p,v=y*Math.cos(b),M=y*Math.sin(b),w=u+v,_=f+M*(e?.64:1),S=t()*3+1,I=Math.max(0,Math.min(5,Math.round(x+1.4-1.6*M/p+.4*v/p+t())));s.fillStyle=d[I],s.beginPath(),s.ellipse(w,_,S*1.94,S,b,0,Math.PI*2),s.fill(),s.fillRect(w+4,_-3,1+t()*3,1.8)}}for(let h of[0,1]){s.save(),h&&(s.translate(r,0),s.scale(-1,1)),s.globalCompositeOperation="destination-in";let u=s.createLinearGradient(0,0,26,0);u.addColorStop(0,"rgba(0,0,0,0)"),u.addColorStop(1,"black"),s.fillStyle=u,s.fillRect(0,0,r,a),s.restore()}});return Af.set(i,n.image),n.dispose(),n.image}function Nt(i,e,t,n,s=!1,r=!1){if(!n.length)return e.dispose(),t.dispose(),null;let a=new Mi(e,t,n.length),o=new wt;return n.forEach(([l,c,d,h,u,f,p,x],g)=>{o.position.set(l,c,d),o.rotation.y=p,o.scale.set(h,u,f),o.updateMatrix(),a.setMatrixAt(g,o.matrix),x!==void 0&&a.setColorAt(g,new Re(x))}),a.castShadow=s,a.receiveShadow=r,i.add(a),a}function mg(i,e,t,n,s,r){let a=e.id===0,o=[[],[],[]],l=[],c=[],d=[15310152,11574632,9678722,14315819,15977327,10267986,12437129,9413754],h=[12538157,2977161,14916662,4681825,7879720,10266027];function u(m,b,y=13){for(let v=0;v<e.points.length;v+=5){let M=e.points[v];if((M.x-m)**2+(M.z-b)**2<y*y)return!1}return!0}if(e.id===1){let m=ht(512,256,(y,v,M)=>{y.fillStyle="#ccc",y.fillRect(0,0,v,M);for(let w=13;w<v-16;w+=19)y.fillStyle="#777",y.fillRect(w,11,4,M-22),y.fillStyle="#fff",y.fillRect(w+11,11,4,M-22);y.strokeStyle="#555",y.lineWidth=7,y.strokeRect(4,5,v-8,M-10),y.fillStyle="#303037",y.fillRect(34,54,229,97),y.fillStyle="#f8f6dd",y.font="900 italic 53px sans-serif",y.fillText("SALT",63,122);for(let w=0;w<3;w++)y.fillRect(211+w*12,76,6,46);y.fillRect(368,32,115,53),y.fillStyle="#383844",y.font="900 16px monospace",y.fillText("P 079  22G1",373,54),y.fillRect(374,61,83,4)}),b=0;for(let y=66;y<e.length-23;y+=8.2){let v=Math.sin(.042*y)>0?1:-1;if(n()<.43)continue;let M=xe(e,y,17.2*v);if(!u(M.x,M.z,16))continue;let w=-M.yaw+Math.PI*.5;s.push([M.x,-1.69,M.z,8.35,3.55,9.52,w,5727347]),s.push([M.x,.068,M.z,8.36,.19,9.65,w,12432544]);for(let _=-1;_<2;_++){let S=1+Math.floor(n()*3),I=M.x+_*2.85*Math.cos(M.yaw),P=M.z+_*2.85*Math.sin(M.yaw);for(let R=0;R<S;R++)l.push([I,.15+2.55*(R+.5),P,6.37,2.51,2.47,w,h[b++%h.length]])}}Nt(i,new Jt,new Nn({map:m}),l,!0,!0);return}let f=t?940:512;for(let m=0;m<f;m++){let b=n()*e.length,y=n()<.5?1:-1,v=14+n()**1.5*128;if((b<72||b>e.length-20)&&v<27)continue;let{x:M,z:w}=xe(e,b,v*y);if(!u(M,w,14))continue;let _=4.2+n()*10.66,S=n()*Math.PI,I=a?m%6===0:!0,P=I?a?10337709:4806523:d[m%d.length],R=new Re(P).multiplyScalar((.73+n()*.41)*(a?1:.86)),D=r(M,w);D<.03&&c.push([M,.005,w,_*.67,1,_*.64,S]);let V=o[I?1:m%3===0?2:0],N=(I?.73:.97)*(.8+n()*.45);for(let X=0;X<2;X++)V.push([M,_*.5+D-.26,w,_*N,_,1,S,R]),S+=Math.PI*.5}if(c.length){let m=ht(48,48,Nr),b=new Ze({color:1248778,map:m,transparent:!0,opacity:.73,depthWrite:!1});Nt(i,new Mt().rotateX(-Math.PI/2),b,c)}let p=ht(384,192,(m,b,y)=>{let v=ei(8261+e.id);for(let M=0;M<535;M++){let w=v()*b,_=(.21+.75*v())*y*(.54+.44*Math.sin(w*.036)**2),S=(v()-.5)*53;m.fillStyle=["#7a7f33","#58582b","#9c9741","#c4b272","#d4c883"][M%5],m.beginPath(),m.moveTo(w-3,y),m.quadraticCurveTo(w+S*.23,y-_*.69,w+S,y-_),m.lineTo(w+2,y),m.fill(),M%13===0&&(m.fillStyle="#dbc382",m.beginPath(),m.ellipse(w+S,y-_,2,6,S*.012,0,Math.PI*2),m.fill())}}),x=[],g=[];for(let m=60;m<e.length-21;m+=3.13){let b=n()<.5?1:-1,y=xe(e,m,b*(11.2+n()*5.6));if(!u(y.x,y.z,10.43))continue;let v=.64+n()*1.08;if(x.push([y.x,.5*v-.16,y.z,4.23+n()*2.9,v,1,-y.yaw+Math.PI/2,a?9999212:4212843]),n()<.38){let M=xe(e,m,b*(13+n()*4));u(M.x,M.z,12.7)&&g.push([M.x,.174,M.z,v*1.14,v*.64,v*1.31,n()*2*Math.PI,a?11508099:7566216])}}if(Nt(i,new Mt,new Ze({map:p,alphaTest:.49,side:mt}),x),g.length){let m=ht(256,256,(v,M,w)=>{Ft.grass?v.drawImage(Ft.grass,0,0,M,w):(v.fillStyle="#a5a197",v.fillRect(0,0,M,w))}),b=new Po(1,1),y=b.attributes.position;for(let v=0;v<y.count;v++){let M=y.getX(v),w=y.getY(v),_=y.getZ(v),S=1+.1*Math.sin(M*6-_*3.1+w*11);y.setXYZ(v,M*S,(w*.74+Math.sin(_*1.3)*.17)*S,_*S)}b.computeVertexNormals(),Nt(i,b,new Nn({map:m}),g,!0,!0)}for(let[m,b]of o.entries()){if(!b.length)continue;let y=new vr(b2(m));y.colorSpace=Wt;let v=new Ze({map:y,alphaTest:.39,side:mt});Nt(i,new Mt,v,b,!0)}}function gg(i,e){let t=[],n=[];for(let o=0;o<e.length;o+=29){let l=o%2?1:-1,c=xe(e,o,l*8.46),d=xe(e,o-1.6,l*3.48);t.push([c.x,7.36,c.z,4.73,3.54,1,-c.yaw,16764804]),n.push([d.x,.034,d.z,21.6,1,29,-d.yaw,16763032])}let s=ht(128,128,Nr),r=new Ze({map:s,transparent:!0,opacity:.94,depthWrite:!1,blending:Zn,side:mt}),a=new Ze({map:s,transparent:!0,opacity:.244,blending:Zn,depthWrite:!1});Nt(i,new Mt,r,t),Nt(i,new Mt().rotateX(-Math.PI/2),a,n)}function xg(i,e,t,n){let s=[[],[]],r=[],a=[],o=[];for(let l=0;l<e.length;l+=7.5){let c=xe(e,l),d=c.k>0?-1:1,h=Math.abs(c.k);for(let u of[-1,1]){if(e.quay&&u>0&&(l<142||l>e.length-177))continue;let f=xe(e,l,u*9.68);if((l<67||l>e.length-24||u===d&&h>.0095)&&t){a.push([f.x,1.75,f.z,.076,3.45,.094,-f.yaw,4674395]);let g=xe(e,l+7.5,u*9.68),m=Math.hypot(g.x-f.x,g.z-f.z);r.push([(f.x+g.x)/2,2.01,(f.z+g.z)/2,m,2.31,1,Math.atan2(f.z-g.z,g.x-f.x)])}if(u===d&&h>.014){let g=xe(e,l,u*9.212);s[+(d<0)].push([g.x,1.878,g.z,1.86,.966,1,-g.yaw-u*.377]),n.push([g.x,1.167,g.z,.075,1.32,.075,-g.yaw,5396061])}}l>(e.quay?145:67)&&l<e.length-(e.quay?176:50)&&Math.abs(c.k)<.004&&Math.abs(xe(e,l+48).k)>.021&&(!o.length||l-o.at(-1).d>92)&&o.push({d:l,side:Math.sign(xe(e,l+48).k)})}for(let l=0;l<2;l++){let c=ht(256,128,(d,h,u)=>{d.fillStyle="#14191b",d.fillRect(0,0,h,u),d.strokeStyle="#e5e2ce",d.lineWidth=5,d.strokeRect(2,2,h-4,u-4),d.fillStyle="#ffc432",l||(d.translate(h,0),d.scale(-1,1));for(let f=0;f<3;f++){let p=13+f*76;d.beginPath(),d.moveTo(p,10),d.lineTo(p+38,10),d.lineTo(p+77,64),d.lineTo(p+38,118),d.lineTo(p,118),d.lineTo(p+39,64),d.fill()}});Nt(i,new Mt,new Ze({map:c}),s[l])}for(let l of[50,25]){let c=ht(128,92,(h,u,f)=>{h.fillStyle="#f5f5ec",h.fillRect(0,0,u,f),h.fillStyle="#303745",h.font="900 79px sans-serif",h.fillText(String(l),18,77)}),d=o.map(({d:h,side:u})=>{let f=xe(e,h+50-l,-u*9.21);return[f.x,2.31,f.z,1.23,.879,1,-f.yaw+u*.41]});Nt(i,new Mt,new Ze({map:c}),d)}if(a.length){Nt(i,new Jt,new Nn,a,!0);let l=ht(384,128,(d,h,u)=>{d.strokeStyle="#3d464a",d.lineWidth=1.6;for(let f=-u;f<h+u;f+=15)for(let p of[-1,1])d.beginPath(),d.moveTo(f,0),d.lineTo(f+p*u,u),d.stroke();d.fillStyle="#576366",d.fillRect(0,0,h,5),d.fillRect(0,u-4,h,4)}),c=new Ze({map:l,side:mt,alphaTest:.53});Nt(i,new Mt,c,r)}}var yg=[-1,1],ol=16106050,vg=11120297,Fa=2106665,bg=4346466;function Hd(i,e,t,n,s,r="#fffadd"){i.font="900 "+s+"px Consolas, monospace",i.textBaseline="middle",i.textAlign="center",i.fillStyle=r,i.fillText(e,t,n)}function _g(i,e,t){let n=i.createRadialGradient(e/2,t/2,4,e/2,t/2,e/2);n.addColorStop(0,"rgba(9,8,7,.91)"),n.addColorStop(.33,"rgba(8,7,9,.72)"),n.addColorStop(.64,"rgba(8,9,13,.37)"),n.addColorStop(1,"rgba(10,9,13,0)"),i.fillStyle=n,i.fillRect(0,0,e,t)}function Mg(i,{box:e,sign:t,glow:n,beam:s},r){let a=ei(912779),o=ht(768,1024,(m,b,y)=>{m.fillStyle="#19202334",m.fillRect(0,0,b,y);for(let v=0;v<9100;v++)m.fillStyle=a()>.65?"#edefef30":"#140e173a",m.fillRect(a()*b,a()*y,a()*4,a()*5);m.filter="blur(3px)";for(let v of yg)for(let M=0;M<87;M++){m.lineWidth=a()*3+.4,m.strokeStyle="rgba(6,5,8,"+(.033+a()*.071)+")";let w=b*.5+v*65+a()*30-15;m.beginPath(),m.moveTo(w-252,-33);let _=a()*40;m.bezierCurveTo(w+_,197,w,326,w,y*.49),m.bezierCurveTo(w+_*.14,759,w-44,868,w-324,y+100),m.stroke()}m.filter="none";for(let v=0;v<9;v++){let M=v*128;m.fillStyle="#12151942",m.fillRect(0,M,b,2),m.fillStyle="#ede3c132",m.fillRect(0,M+2,b,1)}}),l=new Ze({map:o,transparent:!0,opacity:.81,depthWrite:!1});Nt(i,new Mt().rotateX(-Math.PI/2),l,ve.bays.map(m=>[ve.box,.008,-m,9.87,1,14.95,0]));let c=[],d=ht(384,640,(m,b,y)=>{m.fillStyle="#292f35",m.fillRect(0,0,b,y),m.fillStyle="#151b22",m.fillRect(13,10,358,154),Hd(m,"A79",192,69,105),Hd(m,"PIT   /   01",192,139,32,"#83ecda");for(let v=0;v<6;v++){let M=188+v*74;m.fillStyle="#12181e",m.fillRect(12,M,360,68),m.fillStyle=v%3?"#3b454d":"#f36226",m.fillRect(14,M+3,356,61),m.fillStyle="#12181e",m.fillRect(61,M+16,262,18),m.fillStyle="#d3dadd",m.fillRect(61,M+17,262,6);for(let w of[36,348])m.fillStyle="#101720",m.fillRect(w-4,M+12,8,8)}}),h=ht(512,72,(m,b,y)=>{m.fillStyle="#192229",m.fillRect(0,0,b,y),m.fillStyle="#e49a39",m.transform(1,0,-.8,1,0,0);for(let v=0;v<10;v++)m.fillRect(v*64,0,34,y)}),u=ht(432,208,(m,b,y)=>{m.fillStyle="#1e2732",m.fillRect(0,0,b,y),m.fillStyle="#ff752a",m.fillRect(3,3,14,y-6),Hd(m,"01 / 79",223,76,88),Hd(m,"SERVICE   CREW",227,158,37,"#86ecdb")}),f=[],p=[];for(let[m,b]of ve.bays.entries()){let y=-b;c.push([22.24,.047,y,5.63,1,12.33,0]);for(let v of yg){let M=y+v*4.84,w=19.18+v*2.18;c.push([w,.044,M,1.53,1,1.56,0]);let _=1.293;f.push([w,_,M,.253,.023,.253,0,5462368],[w,_+.012,M,.198,.024,.198,0,2567476]);for(let S=0;S<4;S++)p.push([w,.285+S*.32,M,.356,.014,.356,0,[ol,7991483,6993407][m]]);if(m===0){for(let S=0;S<4;S++){let I=y+v*(.99+.58*S);t(d,21.839,.955,I,.492,1.258,-Math.PI/2),e(22.24,2.038,I,.826,.081,.575,vg),e(22.24,.154,I,.79,.124,.565,Fa),r&&(s([22.18,2.094,I],[22.18,2.296,I],.13,S%2?vg:ol),s([22.18,2.296,I],[22.18,2.39,I],.077,Fa))}e(21.86,1.909,y+v*1.865,.1,.132,2.33,bg),t(h,21.79,1.91,y+v*1.865,2.2,.106,-Math.PI/2),e(22.78,.121,y+v*4.38,.387,.215,.434,Fa),s([22.246,.21,y+v*4.1],[22.734,.33,y+v*4.28],.094,ol);for(let S=0;S<9;S++){let I=2*Math.PI*S/9,P=2*Math.PI*(S+1)/9;for(let R=0;R<2;R++)s([22.43-R*.061,1.619+.279*Math.cos(I),y+v*3.94+.28*Math.sin(I)],[22.43-R*.061,1.619+.279*Math.cos(P),y+v*3.94+.28*Math.sin(P)],.054,R?ol:Fa)}e(22.549,1.62,y+v*3.94,.39,.61,.702,bg),n(22.263,1.629,y+v*3.94,.063,.078,.092,10025435)}}m===0&&(t(u,24.161,2.73,y,3.91,1.82,-Math.PI/2),e(22.68,.7,y,.64,1.38,1.22,Fa),t(u,22.352,.78,y,1.12,.552,-Math.PI/2))}Nt(i,new jn(1,1,1,r?20:12),new qt({roughness:.37,metalness:.57}),f),Nt(i,new jn(1,1,1,r?20:12,1,!0),new Ze,p);let x=new Ze({map:ht(128,128,_g),transparent:!0,depthWrite:!1,opacity:.88}),g=Nt(i,new Mt().rotateX(-Math.PI/2),x,c);g.renderOrder=3}function Sg(i,e,t){let n=new $e(new Mt(1.63,1.54).rotateX(-Math.PI*.5),new Ze({map:ht(96,96,_g),transparent:!0,depthWrite:!1}));n.renderOrder=4;let s=19,r=new xt,a=new Xt(new Float32Array((s+1)*6),3),o=[];for(let p=0;p<s;p++)o.push(2*p,2*p+1,2*p+2,2*p+1,2*p+3,2*p+2);r.setAttribute("position",a),r.setIndex(o);let l=new $e(r,new qt({color:e<0?ol:Fa,side:mt}));l.frustumCulled=!1;let c=new k,d=new k(22.36,.163,-ve.bays[0]+t*4.118),h=new k,u=new k,f=new xa(c,h,u,d);return i.add(n,l),p=>{n.position.set(p.position.x,.049,p.position.z),c.set(.316,.024,.389).applyQuaternion(p.quaternion).add(p.position),h.set(c.x+e*.96,.029,c.z+t*1.39),u.set(19.2,.033,d.z+t*2.37);for(let x=0;x<=s;x++){let g=x/s,m=f.getPoint(g),b=f.getTangent(g);for(let y=0;y<2;y++){let v=y?.013:-.013;a.setXYZ(x*2+y,m.x-b.z*v,Math.max(.05,m.y),m.z+b.x*v)}}a.needsUpdate=!0,r.computeVertexNormals()}}var Dt=3290688,Ms=11775396,$s=2437956,ll=16756565,Sn=16774095,ti=7007722,Ri=15819809,Wn=[-1,1],_2=["#fc6424","#ffc954","#349af7"],M2=[Ri,16763721,2397162],S2=[79,12,51];function Oa(i,e,t,n,s="#ffb643",r="#101722",a="#f7f0db"){return ht(t,n,(o,l,c)=>{o.fillStyle=r,o.fillRect(0,0,l,c),o.fillStyle=s,o.fillRect(0,0,l,.063*c),o.fillRect(0,.965*c,l,.035*c),o.save(),o.translate(l*.053,0),o.transform(1,0,-.31,1,0,0);for(let d=0;d<3;d++)o.fillRect(c*(.16+d*.166),c*.213,c*.108,c*.576);o.restore(),o.textAlign="center",o.textBaseline="middle",o.font="italic 900 "+Math.round(c*(e?.588:.748))+"px sans-serif",o.fillStyle=a,o.fillText(i,l*.535,c*(e?.413:.532),l-c*1.14),e&&(o.font="bold "+Math.round(c*.145)+"px Consolas, monospace",o.fillStyle=s,o.fillText(e,l*.547,c*.81,l-c*1.12))})}function w2(i,e,t,n){let s=ei(826),r=ht(512,1024,(d,h,u)=>{let f=d.createLinearGradient(0,0,0,u);f.addColorStop(0,"#677389"),f.addColorStop(1,"#1c2532"),d.fillStyle=f,d.fillRect(0,0,h,u);for(let p=0;p<h;p+=32)for(let x=0;x<u;x+=32){let g=s();d.fillStyle=["#35404e","#162233","#263347","#29333c","#1d2634"][Math.floor(5*s())],d.fillRect(p+1,x+1,30,30),!(g<.6)&&(d.fillStyle=g<.68?"#ffeead":g<.79?"#9ebed2":g<.89?"#836955":"#827f83",d.fillRect(p+3,x+4,26,17+s()*6),d.fillStyle="#192737",d.fillRect(p+14,x+3,2,26),g>.87&&d.fillRect(p+3,x+14,11,11))}}),a=[],o=[];function l(d,h,u,f){for(let p=0;p<u;p++){let x=d+(f?p*34:s()*43),g=h+(f?s()*43:p*34),m=17+s()*13,b=16+s()*9,y=21+s()**1.5*94;a.push([x,y*.5-2,g,m,y,b,0,s()>.42?16777215:12233670]),t(x,y-1,g,m+.48,1.16,b+.48,Dt),t(x-2,y,g+1,m*.56,5,b*.52,Dt),t(x,-1.69,g,36,3.8,45,$s),y>57&&(t(x,y+5,g,.485,11,.485,Dt),n(x,y+10.5,g,.93,.91,.84,16729896),o.push([x,y+10.5,g,5,4.13,1,0,15091249]),n(x+m*.47,y-1.42,g,m*.05,.44,b+1,s()<.5?ti:ll))}}l(-142,-302,19,!1),l(534,-280,21,!1),l(-100,-433,18,!0),l(-50,368,17,!0),l(124,-143,6,!0),l(306,185,6,!0);let c=new Ze({map:r});return Nt(i,new Jt,c,a),e&&Nt(i,new Mt,new Ze({map:ht(64,64,Nr),side:mt,transparent:!0,opacity:.48,depthWrite:!1,blending:Zn}),o),c}function T2(i,e,t){let n=[],s=[];function r(d,h,u,f,p,x,g,m=0){e.push([d,h,u,f,p,x,m,g])}function a(d,h,u,f,p,x,g,m=0){t.push([d,h,u,f,p,x,m,g])}function o(d,h,u,f,p=!1){let x=new k(...d),g=new k(...h),m=g.clone().sub(x),b=new wt;b.position.lerpVectors(x,g,.5),b.scale.set(u,m.length(),u),b.quaternion.setFromUnitVectors(new k(0,1,0),m.normalize()),b.updateMatrix(),(p?s:n).push([b.matrix,f])}function l(){for(let[d,h]of[[n,new qt({roughness:.43,metalness:.26})],[s,new Ze]]){let u=new Mi(new jn(.5,.5,1,6),h,d.length);d.forEach(([f,p],x)=>{u.setMatrixAt(x,f),u.setColorAt(x,new Re(p))}),i.add(u)}}function c(d,h,u,f,p,x,g=0){let m=new $e(new Mt(p,x),new Ze({map:d}));return m.position.set(h,u,f),m.rotation.y=g,i.add(m),m}return{box:r,glow:a,beam:o,render:l,sign:c}}function A2(i,{box:e,glow:t,beam:n,sign:s}){for(let r of[868,970]){let a=xe(i,r),o=(l,c,d)=>{let h=xe(i,l,c);return[h.x,d,h.z]};for(let l of Wn){let c=o(r,l*12.7,-3.3),d=o(r,l*11.3,17),h=o(r,l*7.7,51);e(c[0],-.9,c[2],6.1,5,8,$s,-a.yaw),n(c,d,2.52,Ms),n(d,h,1.73,Ms),n(o(r-1.21,l*11.19,16.9),o(r-.93,l*7.71,51),.182,ti,!0),t(h[0],51,h[2],1.74,1.47,1.72,ll);for(let u=0;u<9;u++)for(let f of Wn){let p=r+f*(9.4+u*4.28),x=o(p,l*11.69,.55),g=o(r,l*(9.09-.172*u),37+u*1.48);n(g,x,.152,Ms),n(x,o(p,l*11.69,1.36),.295,u%2?Sn:ll,!0)}}for(let[l,c]of[[14,11.46],[46,8.35]])n(o(r,-c,l),o(r,c,l),1.9,Ms),n(o(r-1,-c,l-.42),o(r-1,c,l-.42),.144,ti,!0);s(Oa("NORTH SPAN","R U N A   /   0 6",768,136,"#74f3fc"),...o(r-1.14,0,14.23),12.8,2.28,-a.yaw)}for(let r=792;r<1034;r+=3.8)for(let a of Wn){let o=xe(i,r,a*10.67);e(o.x,-.54,o.z,2.92,1.36,4.6,Dt,-o.yaw),t(o.x,.69,o.z,1.23,.092,3.32,ti,-o.yaw)}}function E2({box:i,beam:e,glow:t}){let n=ei(58);for(let[s,r,a]of[[64,110,1],[76,-176,-1],[325,4,1],[171,-68,-1],[-49,34,-1]]){i(s,-1.27,r,46,3.1,71,Ms);for(let l=0;l<6;l++)for(let c=0;c<3;c++){let d=s+l%3*3.1-9,h=r+(l<3?1:-1)*21,u=[13260596,9848635,4624276,3692921,Ms][Math.floor(n()*5)];i(d,1.67+c*2.7,h,3,2.65,11.9,u),i(d,1.7+c*2.7,h+5.97,.055,2.28,.07,Dt)}for(let l of Wn)i(s,8.6,r+l*6.8,2.35,17,1.98,Ri),e([s,16,r+l*6.8],[s+5,5,r+l*6.8],1.27,Ri),e([s,16,r+l*6.8],[s-5,5,r+l*6.8],1.27,Ri),e([s,35,r+l*2],[s+a*28,22,r+l*1.2],.22,Dt),e([s,35,r+l*2],[s-a*12,22,r+l*1.2],.22,Dt);i(s,17,r,9,1.7,16,Ri),i(s,26,r,2.95,19,3.9,Ri),i(s+8*a,21,r,46,1.76,3.6,Ri),i(s-11*a,21,r,5,4,5,$s),t(s,35.6,r,3.04,.67,4.21,ll);for(let l=0;l<14;l++){let c=s+a*(l*2-1);e([c,22,r],[c+a,23.9,r],.41,Ri),e([c+a,23.9,r],[c+a*2,22,r],.41,Ri)}e([s,23.9,r],[s+a*27,23.9,r],.34,ll,!0);let o=s+a*23;i(o,15,r,.14,11,.14,Dt),i(o,9.3,r,3.2,.51,1.1,Ri)}}function R2(i,e,{box:t,sign:n,beam:s}){let r=-ve.gate;t(10.73,2.77,r-.11,.28,5.61,.3,Dt),t(6.01,5.73,r-.11,9.78,.38,.31,Dt),t(3.8,5.47,r,4.62,1.56,.36,Dt),s([10.67,4.6,r-.16],[8.93,5.7,r-.13],.19,Dt);let a=ht(480,160,()=>{});a.generateMipmaps=!1,a.minFilter=Ut,n(a,3.8,5.47,r+.192,4.52,1.47);let o=[];for(let d=0;d<18;d++){let h=ve.gate-d*4.6;for(let u of Wn){let f=xe(e,h,3.8+u*2.25);o.push([f.x,.05,f.z,.263,.035,d===0?2.16:1.04,-f.yaw,Sn])}}let l=new Ze({color:ti});Nt(i,new Jt,l,o);let c="";return d=>{let h=d?.cars[0],u=h&&(h.request||h.pit?.phase==="in"),f=u?d.entry.aim&&!h.pit&&!Fr(h.driver)?"line":"ready":"idle";if(f===c)return;c=f;let p=f==="ready"?"#65ffda":f==="line"?"#ffc341":"#748699",x=a.image.getContext("2d");x.fillStyle="#061117",x.fillRect(0,0,480,160),x.fillStyle=p,x.fillRect(0,0,480,9),x.fillRect(0,151,480,9);for(let g of Wn)x.save(),x.translate(240+g*169,76),x.lineWidth=18,x.strokeStyle=p,f==="idle"?x.fillRect(-28,-7,56,14):(f==="line"&&x.rotate(Math.PI*.5*g),x.beginPath(),x.moveTo(0,-39),x.lineTo(0,34),x.moveTo(-34,4),x.lineTo(0,38),x.lineTo(34,4),x.stroke()),x.restore();x.textAlign="center",x.font="900 132px Consolas, monospace",x.fillText(u?"79":"\u2013",240,123),a.needsUpdate=!0,l.color.set(p),l.visible=!!u}}function C2(i,e,{box:t,glow:n,sign:s,beam:r},a){let o=(y,v,M,w,_,S=.021)=>t(y,S,-(v+M)/2,w,.01,M-v,_),l=(y,v,M,w,_,S=.021)=>t((v+M)/2,S,-y,M-v,.009,w,_);t(17.25,-1.62,13,20.5,3.19,310,5462114),t(16.55,-.024,13,19.5,.04,309,6513776),o(10.65,-162,132,.12,Sn),o(15.91,-125,92,.13,Sn),o(16.56,-91,69,1.08,1272696,.01),o(17.18,-89,67,.08,Sn),o(23.16,-160,132,.165,Sn);for(let y of[3.2,4.4])for(let v=-214;v<-167;v+=6){let M=xe(e,v,y);n(M.x,.032,M.z,.093,.014,3.72,ti,-M.yaw)}for(let y of Wn){let[v,M]=y<0?[-166,-84]:[65,137];for(let w=v;w<M;w+=3.5){let _=ln(v,M,w),S=6.5+6.5*(y<0?_:1-_),I=6.5+6.5*(y<0?1-ln(v,M,w+3.5):ln(v,M,w+3.5));r([S,.025,-w],[I,.025,-w-3.5],.115,Sn,!0)}}for(let y=-152;y<120;y+=5)o(12.12,y,y+2.55,.134,Sn),t(25,.585,-y,.79,1.12,5,Dt),n(24.565,.84,-y,.1,.132,4.68,y%15?ti:Sn);for(let y=ve.gate;y>=ve.gate-34;y-=7)for(let v of Wn){let M=xe(e,y,3.77+v*1.315),w=xe(e,y+2.36,3.77);r([M.x,.043,M.z],[w.x,.043,w.z],.143,ti,!0)}for(let y of[ve.gate,ve.split,ve.release]){let v=y===ve.gate;l(y,v?1.55:9.78,v?6.05:23,.48,Sn);let M=v?10.7:23.1;t(M,2,-y,.174,4.2,.174,Dt),n(M,3.25,-y,.389,1.67,.31,ti);let w=v?Oa("BOX  \u2198","R U N A   /   1 6 6  m",600,176,"#60fff7"):y<0?Oa("60","P I T   L A N E",352,168,"#ffc251"):Oa("EXIT","M E R G E",352,168,"#7effd3");s(w,M-.79,4.1,-y+.123,v?6.57:4.44,2.1,-.13)}t(ve.line,.54,9.5,.59,1.09,149,Ms);for(let y=ve.split;y<ve.release;y+=3.71)t(9.12,.53,-y,.065,.75,3.63,y>7?Dt:1272696),n(9.09,1,-y,.08,.063,3.61,y>7?Sn:ti),t(9.44,1.53,-y,.083,1.06,.077,Dt);t(9.44,2.065,9.5,.071,.074,149,Dt);for(let y of Wn)t(9.46*y,3.6,-21,.64,7.2,.81,$s),n(9.46*y,2.57,-20.56,.593,4.34,.04,ti),r([9.46*y,4.82,-21],[6.9*y,7.52,-21],.361,Dt);t(0,7.12,-21,20,2.94,1.3,Dt),s(Oa("R U N A   Q U A Y","S I X   L A P S      /      E N D U R A N C E",1152,162),0,7.12,-20.327,20.02,2.92);for(let y=-2;y<=2;y++)t(y*.576,5.44,-20.92,.47,.47,.48,$s),n(y*.576,5.44,-20.646,.31,.29,.12,7339964);let d=[],h=[],u=[],f=ht(512,160,()=>{});f.generateMipmaps=!1,f.minFilter=Ut;for(let[y,v]of ve.bays.entries()){let M=-v,w=S2[y],_=M2[y],S=Oa("A"+w,"P I T   /   0"+(y+1),512,192,_2[y]);for(let P of Wn){o(ve.box+P*1.36,v-3.62,v+3.62,.105,_,.023),l(v+P*3.59,ve.box-1.42,ve.box+1.42,.106,_,.023),t(22.78,2.19,M+P*4.38,.21,4.42,.27,Ms),t(20.219,4.32,M+P*4.38,5.4,.22,.33,Dt),n(20.54,4.18,M+P*4.38,4.37,.054,.21,Sn),r([22.78,2.8,M+P*4.38],[21.21,4.19,M+P*4.38],.115,Dt),t(21.86,3.92,M+P*4.38,.38,.55,.72,$s);let R=19.18+P*2.18;for(let D=0;D<4;D++)u.push([R,.18+D*.32,M+P*4.84,.351,.31,.351,0,2697772]);for(let D=0;D<4;D++)t(22.24,1.09,M+P*(.99+.58*D),.775,1.82,.529,D%2?Dt:_),n(21.84,1.632,M+P*(.99+.58*D),.037,.053,.445,ti)}for(let P of[-1,0,1]){let R=M+P*9.38;t(31.52,3.21,R,12.97,6.42,9.32,$s),t(24.85,3.08,R,.57,5.56,9.24,Dt),t(24.49,2.32,R,.18,4.17,8.48,1973797);for(let D=0;D<8;D++)t(24.34,1.21+D*.45,R,.14,.12,8.24,5464427);t(24.48,5,R,.71,1.06,9.29,_),t(24.11,4.79,R,2.12,.133,9.31,Dt),n(23.21,4.69,R,.22,.088,8.14,Sn),t(26.65,7,R,7.44,2.4,9.31,$s);for(let D=-2;D<=2;D++)n(22.91,7,R+D*1.81,.045,1.637,1.7,D===1&&P!==0?9347756:3425362),n(22.87,7.75,R+D*1.81,.03,.067,1.65,D%2?ti:Sn);t(26.51,8.32,R,8.46,.36,9.4,Ms),t(22.3,8.75,R,.043,.66,9.29,Dt),n(22.25,8.82,R,.03,.066,9.29,Sn),d.push([23.09,4.63,R,8.13,3.24,1,-1.4,Sn]),h.push([19.91,.039,R,14.4,1,16.9,0,_])}s(S,22.17,8.93,M,9.29,3.48,-Math.PI/2),s(S,19.72,4.27,M+4.57,3.77,1.425),s(y===0?f:S,ve.box,2.39,M-4.135,3.87,1.188);for(let P of Wn)t(ve.box+P*1.86,3.63,M-4.27,.065,1.39,.068,Dt);t(19.52,4.19,M-4.27,5.91,.2,.16,Dt);let I=s(S,ve.box,.034,M,2.1,.78);I.rotation.x=-Math.PI*.5}Nt(i,new jn(1,1,1,a?20:11),new qt({roughness:.82}),u,!0,!0);let p=new Rt;i.add(p);let x=new ga([new k(22.73,3.9,15.31),new k(21.37,3.77,14.419),new k(20.82,1.14,12.38),new k(19.88,.838,12.156)]);p.add(new $e(new No(x,23,.07,8,!1),new qt({color:2763303})));let g=new $e(new Jt(.37,.23,.22),new qt({color:Ri}));g.position.set(19.92,.84,12.16),p.add(g);let m="";return{lampFlares:d,lightPools:h,update:y=>{let v=y?.cars[0],M=v?.pit,w=M?di(M):null;p.visible=w?.stage==="fuel";let _=M?.phase==="work"?(M.left/60).toFixed(1):M?.phase==="out"?"GO":"A79",S=M?.phase==="out"?"#65ffdc":M?"#ffc844":"#fff0d6",I=w?.stage==="fuel"?"F U E L":w?.stage==="tyre"?"T Y R E S":w?.stage==="out"?"6 0   K M / H":"B O X   0 1";if(_+I===m)return;m=_+I;let P=f.image.getContext("2d");P.fillStyle="#061115",P.fillRect(0,0,512,160),P.fillStyle=S,P.fillRect(0,0,512,6),P.font="900 110px Consolas, monospace",P.textAlign="center",P.fillText(_,256,99),P.font="700 31px sans-serif",P.fillText(I,256,142),f.needsUpdate=!0}}}function P2(i,e){let t=Ft.cabin?.getObjectByName("A79_Tech"),n=new Rt;i.add(n);let s=[];if(t)for(let a of Wn)for(let o of Wn){if(!e&&a>0&&o>0)continue;let l=t.clone(!0);l.rotation.order="YXZ",l.rotation.y=a*Math.PI/2,l.traverse(c=>{c.isMesh&&(c.castShadow=!!e)}),n.add(l),s.push({body:l,side:a,axle:o,update:Sg(n,a,o)})}let r=new xs(16773078,0,13,1.71);return r.position.set(17.91,3.54,10.64),i.add(r),(a,o)=>{let l=a?.cars[0],c=l?.pit,d=l&&l.driver.offset>9&&Math.abs(Ws(a.road,l.driver.d)-ve.bays[0])<35;if(r.intensity=d?64:0,n.visible=!!(d&&c?.service.fitted&&c.phase==="work"),!n.visible)return;let{wheels:h}=di(c);for(let{body:u,side:f,axle:p,update:x}of s){let g=o?1:ln(0,.13,h)*(1-ln(.9,1,h)),m=o?0:ln(.25,.46,h)*(1-ln(.52,.72,h)),b=1-g,y=o?0:Math.sin(a.clock*1.73+f*p)*.011*g;u.position.set(ve.box+f*(1.71+.431*m+.89*b+y),.04,-ve.bays[0]+1.351*p+p*1.49*b),u.rotation.x=o?0:.092*Math.sin(h*6.28)-.044+y,u.rotation.y=f*(Math.PI/2-.29*b*p),x(u)}}}function I2(i,e,t,n,s){let r=[],a=ht(128,128,Nr);for(let x=0;x<e.length;x+=29){let g=x%2?1:-1;if(g>0&&Math.abs(Ws(e,x))<175)continue;let m=xe(e,x,g*8.46),b=xe(e,x-1.6,g*3.48),y=xe(e,x-5,g*5.87),v=g<0?16760426:9954559;t.push([m.x,7.36,m.z,6.43,4.82,1,-m.yaw,v]),n.push([b.x,.034,b.z,18.3,1,29,-b.yaw,v]),r.push([y.x,.036,y.z,3.6,1,34,-y.yaw,v])}let o=ht(96,384,(x,g,m)=>{let b=ei(109);for(let y=0;y<3200;y++){let v=b(),M=b(),w=(1-Math.abs(v*2-1))**2*(1-Math.abs(M*2-1))**1.5;x.fillStyle="rgba(255,255,255,"+.59*w+")",x.fillRect(v*g,M*m,b()*7+1,b()*3+.6)}}),l=x=>new Ze({map:x,transparent:!0,opacity:.87,depthWrite:!1,blending:Zn,side:mt}),c=l(a),d=l(a),h=l(o);Nt(i,new Mt,c,t),Nt(i,new Mt().rotateX(-Math.PI*.5),d,n),Nt(i,new Mt().rotateX(-Math.PI*.5),h,r);let u=[0,1,2].map(()=>{let x=new Rt,g=l(o);g.color.set(16460048);for(let m of Wn){let b=new $e(new Mt(1.45,7.1),g);b.position.set(m*.571,.046,4.32),b.rotation.x=-Math.PI*.5,x.add(b)}return i.add(x),{body:x,red:g}}),f=[],p=s?12:5;for(let x of[1,2])for(let g=0;g<p;g++){let m=new ds({map:a,transparent:!0,depthWrite:!1,color:15003647}),b=new gr(m);i.add(b),f.push({i:x,k:g,o:b})}return(x,g)=>{let m=x?.sky.dark??0,b=x?.sky.water??0;d.opacity=.083+.21*m+.11*b,c.opacity=.53+.42*m,h.opacity=b*(.66+.23*m);for(let[y,{body:v,red:M}]of u.entries()){let w=x?.cars[y];if(v.visible=!!(w&&b>.064&&!w.driver.end),!v.visible)continue;let _=w.driver,S=xe(e,_.d,_.offset);v.position.set(S.x,0,S.z),v.rotation.y=-S.yaw-_.slip,M.opacity=(w.input&2?1.14:.39)*b}for(let{i:y,k:v,o:M}of f){let w=x?.cars[y].driver,_=w?w.d-x.cars[0].driver.d:0;if(M.visible=!!(w&&!w.end&&_>3.9&&_<92&&b>.13&&w.speed>11),!M.visible)continue;let S=((g?0:x.clock/49)+v/p)%1,I=2.3+S*9,P=v%2?-1:1,R=xe(e,w.d-I,w.offset+P*(.81+1.57*S));M.position.set(R.x,.29+S*.59,R.z),M.scale.set(1.71+S*4.29,.89+S*2.08,1),M.material.opacity=b*Math.min(1,w.speed/39)*(.32-S*.31)*(s?1:1.55)}}}function wg(i,e,t,n,s){let r=T2(i,n,s),a=w2(i,t,r.box,r.glow);A2(e,r),E2(r);let o=C2(i,e,r,t),l=R2(i,e,r);Mg(i,r,t),r.render();let c=I2(i,e,o.lampFlares,o.lightPools,t),d=P2(i,t);return(h,u)=>{let f=h?.sky.dark??0;a.color.setScalar(.68+.32*f),o.update(h),l(h),d(h,u),c(h,u)}}function L2(i){return i==="high"?2:i==="low"||matchMedia("(pointer:coarse)").matches||innerWidth<700||navigator.hardwareConcurrency<=4?0:1}function Tg(i,e={}){let t=L2(e.graphics),n={antialias:t>0,alpha:!1},s=i.getContext("webgl2",n);if(!s||s.isContextLost())return null;let r=new Sd({canvas:i,context:s,...n});r.shadowMap.enabled=!!t,r.shadowMap.type=wr;let a=new Yt(54,1,.2,840),o=new pr,l=new Oi;if(l.castShadow=!!t,t){let R=t>1?49:37,D=t>1?2048:1024;Object.assign(l.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:18,far:240}),l.shadow.camera.updateProjectionMatrix(),l.shadow.mapSize.set(D,D),l.shadow.normalBias=.018,l.shadow.bias=-2e-4,l.shadow.radius=1.78}let c=new _r,d=new Mr(16772556,0,66,.53,.42,1.42);o.add(l,l.target,c,d,d.target);let h,u,f,p,x,g,m,b=B0(o,t),y=new k,v=null;function M(R=[]){if(v&&(o.remove(v),v.geometry.dispose(),v.material.dispose(),v=null),!R.length)return;let D=[],V=[];for(let{d:X,offset:W,cue:U}of R){let ne=new Re(U==="brake"?16740424:U==="gas"?4124630:16768908),O=(z,q,$,ee)=>{for(let[G,Z]of[z,q,$,z,$,ee]){let ae=xe(h,X+Z,W+G);D.push(ae.x,.067,ae.z),V.push(ne.r,ne.g,ne.b)}};if(U==="brake")for(let z of[-.42,.27])O([-.82,z],[.82,z],[.82,z+.32],[-.82,z+.32]);else if(U==="lift")O([-.37,0],[0,.54],[.37,0],[0,-.54]);else for(let z of[-1,1])O([z*.58,-.65],[0,.31],[0,.83],[z*.58,-.13])}let N=new xt;N.setAttribute("position",new qe(D,3)),N.setAttribute("color",new qe(V,3)),v=new $e(N,new Ze({vertexColors:!0,side:mt})),o.add(v)}function w(){let R=Math.max(2,i.clientWidth),D=Math.max(2,i.clientHeight),V=[56e4,16e5,285e4][t];r.setPixelRatio(Math.min(t?1.66:1.04,devicePixelRatio,Math.sqrt(V/(R*D)))),r.setSize(R,D,!1),a.aspect=R/D,a.updateProjectionMatrix()}function _(R){u&&(o.remove(u),o.environment=null,Jo(u,[f?.reflection])),u=new Rt,o.add(u),h=R,g?.reset(),R.quay||u.add(S0(R.id));let D=ei(42023+R.id*765),V=R.id===2,N=R.id===1,X=ug(R);f=fg(u,o,l,c,R,t,X),p=pg(u,R,t),x=C0(u,R);let W=[],U=[];function ne(te,ce,J,he,ue,me,Xe,je,vt){te.push([ce,J,he,ue,me,Xe,je,vt])}function O(te,ce,J,he=0,ue=0){let me=xe(R,te,ce);return J.rotation.y=-me.yaw+ue,J.position.set(me.x,he,me.z),u.add(J),J}function z(te,ce,J,he,ue,me,Xe,je=0,vt=W){let dt=xe(R,te,ce);ne(vt,dt.x,J,dt.z,he,ue,me,-dt.yaw+je,Xe)}let q=[],$=[];function ee(te,ce,J){let he=xe(R,te,ce);return[he.x,J,he.z]}function G(te,ce,J,he,ue){let me=new Re(ue);for(let Xe of[te,ce,J,te,J,he])q.push(...Xe),$.push(me.r,me.g,me.b)}function Z(te,ce,J,he,ue,me,Xe){G(ee(te,J,ue),ee(te,he,me),ee(ce,he,me),ee(ce,J,ue),Xe)}let ae=Math.ceil(R.length/1.49);for(let te=0;te<ae;te++){let ce=te/ae*R.length,J=(te+1)/ae*R.length;Z(ce,J,-9.6,9.6,-.028,-.028,V?3617864:9536633),te%8===0&&Z(ce,J,-.047,.047,.009,.009,V?12692096:12762546);for(let he of[-1,1]){if(R.quay&&he>0){let ue=Ws(R,ce);if(ue>ve.gate-1.5&&ue<ve.merge+1.5){ue>ve.split&&ue<ve.release&&Z(ce,J,6.12,6.28,.014,.014,16116694);continue}}Z(ce,J,6.12*he,6.28*he,.014,.014,16116694),Z(ce,J,6.46*he,7.15*he,.023,.082,te%4<2?12728877:15786952),Z(ce,J,7.15*he,7.26*he,.081,.007,4470834),Z(ce,J,7.27*he,7.79*he,.005,.005,V?3166314:N?3175541:4682599),Z(ce,J,9.34*he,9.38*he,-.06,.689,te%16<8?3422267:14537926),Z(ce,J,9.38*he,9.67*he,.69,.69,12499377);for(let ue=0;ue<3;ue++){let me=.18+.161*ue;Z(ce,J,9.31*he,9.25*he,me,me+.074,ue?8882827:6645866),Z(ce,J,9.25*he,9.31*he,me+.074,me+.148,12632508)}N&&Z(ce,J,9.65*he,9.65*he,-3,.72,5594468),te%5===0&&(z(ce,9.53*he,.533,.143,1.24,.135,4474182),z(ce,9.54*he,1.153,.187,.173,.197,he<0?16763466:15428916,0,U))}}for(let te of[1,2]){let ce=te*R.length/3;for(let J of[-1,1]){z(ce,J*9.22,2.55,.29,5.1,.38,1384236),z(ce,J*9.22,4,.38,1.88,.45,9432027,0,U),z(ce,J*8.15,5.08,2.45,.22,.35,1450295);for(let he=0;he<=te;he++)z(ce,J*(7.3+he*.42),5.08,.22,.24,.39,9432027,0,U);Z(ce-.08,ce+.08,J*1.6,J*6.2,.029,.029,8838349)}}for(let te=0;te<24;te++)for(let ce=0;ce<2;ce++)Z(-.54+.54*ce,.54*ce,te*.54-6.48,(te+1)*.54-6.48,.022,.022,(ce+te)%2?1644827:15724265);for(let[te,ce]of[[0,0],[5.1,-3.35],[8.2,3.35],[-5.1,-3.35],[-7.4,3.35]]){Z(te+2.25,te+2.39,ce-1.42,ce+1.42,.022,.022,15986138);for(let J of[-1,1])Z(te+.37,te+2.26,ce+1.36*J,ce+1.465*J,.023,.023,15986138)}for(let[te,ce]of(R.quay?[]:Ps).entries()){let J=ce*R.length,he=rr(R.id,te);Z(J-5.5,J+5.5,he-2.1,he+2.1,.022,.022,14243353);for(let ue=-4;ue<=4;ue+=2)for(let me of[-1,1])G(ee(J+ue-1,he+2*me,.045),ee(J+ue,he,.045),ee(J+ue+.8,he,.045),ee(J+ue-.2,he+2*me,.045),16771920)}let pe=new xt;pe.setAttribute("position",new qe(q,3)),pe.setAttribute("color",new qe($,3)),pe.computeVertexNormals();let ie=new $e(pe,new Nn({vertexColors:!0,side:mt}));ie.receiveShadow=!0,u.add(ie),R.quay||O(21,0,R0(["AMBER","HARBOUR","NIGHT PASS"][R.id])).traverse(ce=>{ce.isMesh&&(ce.castShadow=ce.receiveShadow=!0)});for(let te of R.quay?[-1]:[-1,1]){let ce=E0();ce.traverse(J=>{J.isMesh&&(J.castShadow=J.receiveShadow=!0)});for(let J=0;J<3;J++){let he=O(2+J*21,14.4*te,ce.clone(),0,-te*Math.PI/2);he.scale.x=1.075,N&&z(2+J*21,te*15,-1.5,12,3,23,5399926)}}for(let te=0;te<R.length;te+=29){let ce=te%2?1:-1;R.quay&&ce>0&&Math.abs(Ws(R,te))<175||(z(te,ce*10.4,3.8,.136,7.6,.136,4674397),z(te,ce*9.24,7.55,2.5,.117,.161,5264476),z(te,ce*8.46,7.42,.93,.124,.43,V?16764804:16774879,0,U),!V&&te%3!==0&&(z(te,ce*10.4,5.9,.09,2.22,1.17,te%3===1?13190947:15390380),z(te,ce*10.4,5.16,.11,.14,1.18,16775647)))}xg(u,R,t,W),V&&gg(u,R),m=R.quay?wg(u,R,t,W,U):null,R.quay||mg(u,R,t,D,W,f.ground),Nt(u,new Jt,new Nn,W,!0,!0),Nt(u,new Jt,new Ze,U)}let S=(R,D=0,V=0,N=0)=>{a.fov=R,D?a.setViewOffset(i.width,i.height,V*i.width,N*i.height,i.width,i.height):a.view?.enabled&&a.clearViewOffset(),a.updateProjectionMatrix()};function I(R,D=!1,V=!1,N="run",X=0,W={}){let U=R[0],ne=N==="night",O=N==="idle"||N==="cup"||ne,q=W.race?.cars[0].pit?.phase==="work"&&W.pitView,$=W.race?.sky.dark??0,ee=xe(h,U.d,U.offset),G=Math.max(0,1.32-a.aspect),Z=e.fov??53,ae=!O&&!q&&e.view==="cabin"&&!!Ft.cabin;if(ae)g??=hg(r,o,t),g.place(a,ee,U,e,D);else if(q){let ie=Math.min(1.37,Math.max(1,1.48/a.aspect));a.position.set(ve.box-3.91*ie,1.86,ee.z-4.81*ie),a.lookAt(ve.box,.74,ee.z),S(46+G*27)}else if(ne){let ie=a.aspect<1.28||i.clientWidth<720,te=ie?Math.max(1.01,1.28/a.aspect):Math.max(1.15,1.86/a.aspect);a.position.set(ee.x-4.1*te,1.54,ee.z-4.97*te),a.lookAt(ee.x,.74,ee.z),S(ie?43:38,1,ie?0:.192,ie?.008:-.029)}else if(O){let ie=N==="cup"?1:e.angle??0,te=[-.691,2.46,1.378,.464][ie]-ee.yaw,ce=i.clientWidth<643&&a.aspect<1.88,J=ce?Math.max(5.41,6.6/a.aspect):Math.max(5.87,13.62/a.aspect);a.position.set(ee.x+Math.sin(te)*J,(ie===2?1.27:1.69)+G*.37,ee.z+Math.cos(te)*J),a.lookAt(ee.x,.74,ee.z),S(ce?44:36,1,ce?.041:-.179,ce?.186:-.018)}else{let ie=e.view==="hood"||e.view==="cabin",te=e.view==="far"?9.32:7.31,ce=ie?-.961:te+2.6*G,J=xe(h,U.d-ce,U.offset*(ie?1:.977)+U.slip*(ie?.88:-1.22)),he=xe(h,U.d+(ie?13:7.87),U.offset*.94+U.slip*(ie?3.11:1.91)),ue=e.view==="far"?.77:0,me=Z+G*19+(D?0:U.speed*.062+(U.boost?2.45:0));if(S(me),a.position.set(J.x,ie?1.147:2.683+ue+G*1.6,J.z),a.lookAt(he.x,ie?.82:.884+G*.21,he.z),D||a.rotateZ(-.017*U.steer-.0024*U.impact*Math.sin(U.tick*1.17)),!ie){a.updateMatrixWorld();let Xe=ee.yaw+U.slip;y.set(ee.x-2.28*Math.sin(Xe),.15,ee.z+2.28*Math.cos(Xe)).project(a);let je=Math.min(.312,Math.max(.19,.442-86/Math.max(1,i.clientHeight))),vt=Math.sign(y.x)*Math.max(0,Math.abs(y.x)-.178)*.34,dt=Math.min(.105,Math.max(0,-y.y*.5-je));(vt||dt)&&a.setViewOffset(i.width,i.height,i.width*vt,i.height*dt,i.width,i.height)}}b.forEach(({body:ie,shade:te,animate:ce},J)=>{let he=R[J],ue=J===3&&he&&Math.abs(U.d-he.d)<1.9&&Math.abs(U.offset-he.offset)<1.26,me=J&&he&&U.d-he.d>(ae?-3.1:-.2)&&U.d-he.d<(ae?2.4:11.2)&&Math.abs(U.offset-he.offset)<1.9;if(ie.visible=!!he&&(!ae||!!J)&&!ue&&!me&&(!O||!J),te.visible=ie.visible&&J!==3,!ie.visible)return;let Xe=J?xe(h,he.d,he.offset):ee;if(J&&(Xe.x-ee.x)**2+(Xe.z-ee.z)**2>155**2){ie.visible=te.visible=!1;return}ie.position.set(Xe.x,.051,Xe.z),ie.rotation.y=-Xe.yaw-he.slip,ie.rotation.z=-he.steer*(D?.006:.021),ie.rotation.x=!J&&V&&!D?-.012:0,te.position.set(Xe.x,.038,Xe.z),te.rotation.y=ie.rotation.y;let je=W.race?.cars[J]?.pit,vt=je?.phase==="work"&&!D?di(je).wheels:0;ie.position.y+=.088*ln(0,.15,vt)*(1-ln(.85,1,vt));let dt=vt>.56&&je?.service.fitted?je.service.tyre:W.race?.cars[J]?.car.tyre;ce(he,V,D,e.paint||0,vt,!!h.quay,X,dt)});let pe=h.id===2||X>.4||!!m;if(d.intensity=pe?m?131+$*164:h.id===2?184:66:0,pe){let ie=xe(h,U.d+2,U.offset+U.slip*1.7),te=xe(h,U.d+17,U.offset+U.slip*4.8);d.position.set(ie.x,.86,ie.z),d.target.position.set(te.x,.02,te.z)}m?.(W.race,D),p(W.race?.sky.water??X),x(U,V,N,X),f.update(a,O?ee:xe(h,U.d+14),X,U.tick,D,$),r.render(o,a),ae&&g.draw(a,ee,h,R,D,X,W,e.paint)}w();function P(){g?.dispose(),o.environment=null,Jo(o,[f?.reflection]),l.shadow.dispose(),r.dispose(),s.isContextLost()||r.forceContextLoss()}return{resize:w,build:_,render:I,showLine:M,dispose:P}}function ws(i,e,t,n=14){let s=document.createElement("canvas");s.width=Math.ceil(i*n),s.height=Math.ceil(e*n);let r=s.getContext("2d");return r.translate(s.width/2,s.height/2),r.scale(n,n),t(r),a=>a.drawImage(s,-i/2,-e/2,i,e)}function yt(i,e,t){i.fillStyle=e,i.beginPath(),i.moveTo(t[0],t[1]);for(let n=2;n<t.length;n+=2)i.lineTo(t[n],t[n+1]);i.closePath(),i.fill()}function ye(i,e,t,n,s,r){i.fillStyle=e,i.fillRect(t,n,s,r)}function Ss(i,e,t,n,s,r){i.fillStyle=e,i.beginPath(),i.ellipse(t,n,s,r,0,0,Math.PI*2),i.fill()}function Rg(i,e,t,n,s){let r=i.createRadialGradient(t,n,0,t,n,s);r.addColorStop(0,e),r.addColorStop(1,e.slice(0,7)+"00"),ye(i,r,t-s,n-s,2*s,2*s)}var Cg=[["#ff4a20","#ff9e49","#bd2921"],["#ffb928","#ffe479","#c26815"],["#3385f3","#74daff","#254faa"],["#57eee0","#c3fff4","#219bbf"]];function N2(i){return ws(3.8,5.6,e=>{e.scale(.022,.022);let[t,n,s]=Cg[i],r="#111829",a="#26374d",o="#fff7e2";i!==3&&yt(e,"#17142380",[-44,-74,31,-87,70,-58,73,81,58,112,-30,112,-46,85]);for(let l of[-49,36])ye(e,r,l,-67,13,35),ye(e,r,l,50,13,33);yt(e,r,[-46,-73,-39,-92,-25,-96,25,-96,39,-92,46,-73,47,83,41,95,-41,95,-47,83]),yt(e,s,[-43,-72,-36,-89,-24,-92,24,-92,36,-89,43,-72,44,82,39,92,-39,92,-44,82]),yt(e,t,[-42,-70,-35,-87,-23,-91,23,-91,35,-87,42,-70,43,76,37,85,-37,85,-43,76]);for(let l of[-1,1])e.save(),e.scale(l,1),ye(e,o,3,-90,9,175),ye(e,r,12,-90,1.6,175),yt(e,r,[18,-88,35,-88,40,-73,17,-73]),yt(e,"#fff9cf",[20,-86,34,-86,37,-77,20,-77]),yt(e,r,[17,-65,30,-68,27,-55,19,-53]),yt(e,n,[34,-69,41,-71,43,65,37,48]),yt(e,r,[32,-26,52,-31,55,-24,36,-15]),ye(e,t,43,-27,10,5),yt(e,a,[32,-20,38,-27,39,41,31,34]),ye(e,"#abdcf5",36,-15,2,38),ye(e,r,32,14,9,4),ye(e,r,24,76,6,9),ye(e,"#f15132",19,85,22,4),e.restore();yt(e,r,[-39,-38,-30,-44,30,-44,39,-38,30,-10,-30,-10]),yt(e,a,[-35,-37,-27,-41,29,-41,36,-37,27,-14,-27,-14]),yt(e,"#58778e",[-34,-36,-27,-39,18,-39,-16,-15,-27,-15]),yt(e,"#91bacb",[-31,-36,-25,-39,-13,-39,-29,-26]),yt(e,r,[-29,30,29,30,36,53,32,60,-32,60,-36,53]),yt(e,"#34445c",[-26,32,26,32,31,56,-31,56]),ye(e,n,-28,-14,56,3),ye(e,s,-28,28,56,3),ye(e,r,-49,68,98,10),ye(e,n,-47,68,94,2);for(let l of[-51,46])ye(e,t,l,63,5,17);for(let l of[-31,20])ye(e,r,l,92,11,5)},36)}function Pg(){let i=Cg.map((n,s)=>N2(s)),e=ws(12,21,n=>{let s=n.createLinearGradient(0,9,0,-10);s.addColorStop(0,"#ffecbc8a"),s.addColorStop(1,"#ffeecc00");for(let r of[-1,1])yt(n,s,[r*.43,9.5,r*.8,9.5,r*5.7,-10.5,-r*1.1,-10.5])}),t=ws(3.6,3.6,n=>Rg(n,"#ff3e1acc",0,0,1.8));return function(s,r,a,o,l,c){if(r===3&&(s.globalAlpha=.54),l&&r!==3&&Ag(e,s,0,-11.2),r===0&&a.boost){let d=(c?1.6:1.75+.17*Math.sin(a.tick*.4))*Math.min(1,a.boost/8);for(let h of[-.6,.6])yt(s,"#2fd1ffca",[h-.24,2.03,h+.24,2.03,h,2.1+d]),yt(s,"#e3ffff",[h-.13,2.03,h+.13,2.03,h,2.1+d*.7])}if(i[r](s),r===0&&(l||o))for(let d of[-.66,.66])o&&Ag(t,s,d,1.94),ye(s,o?"#fff5b4":"#ff5337",d-.2,1.87,.4,.14)}}function Ag(i,e,t,n){e.translate(t,n),i(e),e.translate(-t,-n)}function D2(i,e){return ws(11,11,t=>{yt(t,"#20213650",[-2,1,1,-2,4,0,5,3,2,5,-1,4]);for(let n=0;n<(e?2:1);n++){let s=e?14:10,r=[],a=n?.69:1;for(let o=0;o<s;o++){let l=2*Math.PI*o/s,c=a*(e?o%2?1.94:3.85:3.3+Math.sin(o*8)*.46);r.push([Math.cos(l)*c,Math.sin(l)*c])}for(let o=0;o<s;o++){let[l,c]=r[o],d=l+c>2?0:l+c>-.5?1:l+c>-3?2:3;yt(t,i[d],[-.65*a,-.6*a,l,c,...r[(o+1)%s]])}e||(yt(t,i[2],[-2.8,-1.1,-.8,-2.4,.42,-.75,-1.15,.42]),yt(t,i[3],[-1.95,-1.72,-.8,-2.4,-.54,-1.25]))}})}function Eg(i){return ws(15,15,e=>{Ss(e,"#25203144",2.55,3.28,4.36,3.84),Ss(e,"#612f28",0,0,4.28,4.28);for(let n=0;n<16;n++){let s=n*Math.PI/8;e.fillStyle=i[n%2],e.beginPath(),e.moveTo(0,0),e.arc(0,0,4.15,s,s+Math.PI/8+.01),e.fill()}let t=e.createRadialGradient(-1.6,-1.6,.12,-.7,-.4,4.55);t.addColorStop(0,"#fff0c083"),t.addColorStop(.63,"#fff0cd00"),t.addColorStop(1,"#4721377e"),Ss(e,t,0,0,4.15,4.15),Ss(e,"#743738",0,0,.7,.7),Ss(e,"#fe8c3b",0,0,.5,.5)})}function k2(i){return ws(12,18,e=>{ye(e,"#17466370",-3.85,-6.55,9.38,15.08),ye(e,"#b3a285",-4.8,-7.5,9.6,15),ye(e,"#77685c",-4.5,-7.1,9,14.2);for(let t=0;t<3;t++)for(let n=0;n<2;n++){let s=["#ee6436","#ffa539","#337aab","#227862"][(i+t+2*n)%4],r=-4.23+t*2.88,a=-6.66+n*6.86;ye(e,"#233c5188",r+.31,a+.31,2.7,6.35),ye(e,s,r,a,2.7,6.35),ye(e,"#fff1c381",r,a,.15,6.35);for(let o=1;o<14;o++)ye(e,"#19263e3e",r+.27,a+.42*o,2.22,.13);ye(e,"#fff0d6",r+.3,a+.2,.73,.47)}for(let t=0;t<4;t++)Ss(e,"#273149",-4.85,-5.5+t*3.65,.43,.65)})}function U2(){return ws(9,17,i=>{yt(i,"#1852716e",[-2.4,-3,.5,-6.8,3.3,-4,3.6,5.6,2.9,7,-1.85,7]),yt(i,"#fff6df",[-2.6,-3.3,-1.5,-5.3,0,-7.4,1.5,-5.3,2.6,-3.3,2.8,5.6,1.8,6.4,-1.8,6.4,-2.8,5.6]),yt(i,"#db8054",[-2.2,-3.2,0,-6.5,2.2,-3.2,2.27,5.6,-2.27,5.6]),ye(i,"#263947",-2,-2.7,4,6),ye(i,"#72b0c1",-1.6,-2.43,3.2,1.6),ye(i,"#ffeed1",-1.85,-1.05,3.7,3.65),ye(i,"#eebd83",-1.25,-.6,2.5,1.4),Ss(i,"#39485d",0,1.4,.37,.37);for(let e of[-1.6,.8])ye(i,"#21364a",e,5.8,.8,1.3)})}function F2(){return ws(16,16,i=>{yt(i,"#14132a9a",[-2,1,-1,-1,6,2,7,5,4,7]),ye(i,"#282544",-2,-2,4,4);for(let e of[0,Math.PI/2]){i.save(),i.rotate(e);for(let t of[-1,1]){ye(i,"#97a8c3",-5,t*1.35,10,.23);for(let n=0;n<5;n++){let s=-5+n*2;yt(i,"#6874a9",[s,t*1.35,s+.18,t*1.35,s+2,-t*1.35,s+1.79,-t*1.35])}Rg(i,"#ff577d89",5*t,0,2),Ss(i,"#ff8b79",5*t,0,.4,.4)}i.restore()}ye(i,"#fa8877",-.53,-.53,1.06,1.06)})}function O2(i,e){return ws(10,24,t=>{ye(t,"#21213560",-3.1,-10,8,21.8),ye(t,"#16253a",-3.8,-10.9,7.6,21.8);let n=e?["#78d2c8","#49487c","#c16186","#65446b","#987eb6"]:["#ffc346","#d14e27","#efddd0","#477491","#725546"];for(let s=0;s<5;s++){ye(t,"#7b818d",-3.5+s*.86,-10.6,.57,21.2);for(let r=0;r<34;r++){if(i()>.87||r===16||r===17)continue;let a=-3.3+s*.86,o=-10.25+r*.62;ye(t,n[Math.floor(i()*n.length)],a-.23,o-.23,.48,.52),Ss(t,"#262437",a-.09,o,.17,.22)}}for(let s of[-10.45,-5.22,0,5.22])ye(t,"#ffe9b7",.66,s,2.93,5.02),ye(t,"#ee5529",1.18,s,2.42,5.02),ye(t,"#ffc540",3.31,s,.3,5.02),yt(t,"#22273d44",[1.18,s,3.61,s+3.1,3.61,s+5.02,1.18,s+5.02]);ye(t,"#25344c",-3.82,-10.8,.47,21.6);for(let s=-10.7;s<10.7;s+=3.54)ye(t,"#73e8ce",-3.87,s,.3,1.73)})}function B2(i,e,t){let n=[["#b2a25c","#b6a45f","#c3ac65","#bdac6b","#af9f59"],["#318d9f","#3499aa","#42a5b5","#48acb4","#3d9dac"],["#282d52","#303658","#32395e","#34355c","#392f53"]][e],s=document.createElement("canvas");s.width=s.height=512;let r=s.getContext("2d");ye(r,n[0],0,0,512,512);let a=()=>n[Math.floor(t()*n.length)];for(let l=0;l<512;l+=128)for(let c=0;c<512;c+=128){let d=c+35+t()*65,h=l+35+t()*65;for(let[u,f,p,x]of[[0,0,128,0],[128,0,128,128],[128,128,0,128],[0,128,0,0]])yt(r,a(),[c+u,l+f,c+p,l+x,d,h])}for(let l=0;l<220;l++){let c=t()*512,d=t()*512;if(e===1){let h=2+t()*28;yt(r,l%3?"#97e4dc6b":"#22658244",[c,d,c+h,d-5,c+h+6,d-4,c+4,d+2])}else{let h=e===2?"#9685ce4c":"#f1d0749e";ye(r,l%3?h:"#6b5c5a50",c,d,1+t()*3,1+t()*3)}}let o=i.createPattern(s,"repeat");return o.setTransform(new DOMMatrix().scale(.09)),o}function Ig(i,e){let t=381023+e.id*491,n=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=e.id===2,r=e.id===1,a=B2(i,e.id,n),o=[];function l(h,u,f,p=1,x=0){let g=xe(e,u,f);o.push({...g,sprite:h,angle:x,scale:p})}if(r){let p=function(x,g,m,b,y){if(e.quay&&m>0&&(g<175||g>e.length-201))return;let v=xe(e,g,m),M=9*b;f.some(w=>(w.x-v.x)**2+(w.z-v.z)**2<(M+w.radius)**2)||e.points.some((w,_)=>_%5===0&&(w.x-v.x)**2+(w.z-v.z)**2<(10+M)**2)||(f.push({...v,radius:M}),l(x,g,m,b,y))};var d=p;let h=U2(),u=[0,1,2].map(k2),f=[];for(let x of[-1,1])for(let g=0;g<e.length;g+=23+n()*6){let m=xe(e,g),b=g<61||n()>.51;p(b?h:u[Math.floor(n()*3)],g,x*(g<61?26:19+n()*7),.76+n()*.28,m.yaw+(b?(n()-.5)*1.1:0)),n()>.4&&p(u[0],g+9,x*(41+n()*5),1,m.yaw+.1)}}else{let u=(s?[["#181d40","#28285c","#415994","#548cad"],["#242041","#492c5f","#773d6f","#bc597e"],["#151c43","#1d3d5a","#28668b","#478aa3"],["#251c45","#442e6f","#705094","#9a76b5"]]:[["#9b4126","#ce6430","#ed8933","#ffc748"],["#7a3534","#af3832","#d34928","#fe7547"],["#573a2b","#bf762a","#efae31","#ffdf72"],["#184249","#215946","#357962","#63937a"]]).map((p,x)=>D2(p,x===3||s));for(let p of[-1,1])for(let x=0;x<e.length;x+=4+n()*2.2)for(let g=0;g<5;g++){let m=x+n()*6,b=14+g*8.15+n()*6;n()<.24||(m<66||m>e.length-15)&&b<23||l(u[Math.floor(n()*u.length)],m,p*b,.67+n()*.82,n()*.88)}let f=s?[F2()]:[Eg(["#ee5b34","#ffdf85"]),Eg(["#23788c","#fcdfbb"])];for(let p=0;p<12;p++){let x=9+e.length*p/12;l(f[p%f.length],x,(p%2?1:-1)*(p<1?26:20+n()*14),s?1:1.13,xe(e,x).yaw)}}let c=O2(n,s);for(let h of[-1,1])for(let u of[2,26,50])e.quay&&h>0||l(c,u,h*15.25,1,xe(e,u).yaw+(h===1?0:Math.PI));return function(u,f){let{x:p,z:x,radius:g}=f;ye(u,a,p-g,x-g,2*g,2*g);let m=(g+16)**2;for(let b of o)(b.x-p)**2+(b.z-x)**2>m||(u.save(),u.translate(b.x,b.z),u.rotate(b.angle),u.scale(b.scale,b.scale),b.sprite(u),u.restore())}}var dl="#fbf2dc",Ba="#66edda",cl="#192432",Ng=["#ff7839","#ffc834","#58bdff"],Lg=["79","12","51"];function Br(i,e,t,n,s){i.fillStyle=e,i.beginPath(),i.arc(t,n,s,0,Math.PI*2),i.fill()}function Vd(i,e,t,n,s,r=dl){i.fillStyle=r,i.textAlign="center",i.textBaseline="middle",i.font="900 "+s+"px sans-serif",i.fillText(e,t,n)}function Wd(i,e,t,n,s=[]){i.beginPath(),i.setLineDash(s),e.forEach(([r,a])=>i.lineTo(r,a)),i.strokeStyle=t,i.lineWidth=n,i.stroke(),i.setLineDash([])}function z2(i,e,t,n){let s=di(e).wheels;for(let r of[-1,1])for(let a of[-1,1]){let o=n?0:Math.sin(Math.PI*s)*.39,l=ve.box+r*(1.71+o),c=-e.bay+a*1.35;ye(i,cl,l-.32,c-.31,.64,.62),ye(i,Ng[0],l-.21,c-.32,.42,.64),Br(i,dl,l,c,.17),Br(i,"#126477",l-r*.086,c,.115),ye(i,"#cfbd82",l-r*.59,c-.06,r*.42,.12),!n&&s>.1&&s<.94&&Br(i,Ba,l-r*.49,c,.076+.036*Math.cos(t))}}function Dg(i){let e=[];for(let n=ve.gate;n<=ve.merge;n+=1.5){let s=Dd(i,1,n,ve.bays[0],3.64);e.push([s.x,s.z])}let t=[];for(let n=0;n<i.points.length;n+=7)t.push(i.points[n]);return(n,s,r,a)=>{if(!r)return;let o=r.cars[0],l=o.pit,c=(f,p)=>(f-s.x)**2+(p-s.z)**2<(s.radius+14)**2;n.save();let d=.06+.29*r.sky.dark+.17*r.sky.water;ye(n,"rgba(9,17,40,"+d+")",s.x-s.radius,s.z-s.radius,2*s.radius,2*s.radius);let h=r.sky.water;for(let f of t)if(c(f.x,f.z)){let p=h>.53?"#bee2ff":"#e6bb54",x=n.createRadialGradient(f.x,f.z,.12,f.x,f.z,6.6);x.addColorStop(0,p+"22"),x.addColorStop(1,p+"00"),ye(n,x,f.x-7,f.z-7,14,14)}for(let f of[868,970])for(let p of[-1,1]){let x=xe(i,f,p*11.4);if(c(x.x,x.z)){Br(n,cl,x.x,x.z,1.52),Br(n,Ba,x.x,x.z,.88);for(let g=0;g<5;g++)for(let m of[-1,1]){let b=xe(i,f+m*(7+5*g),p*13.8);Wd(n,[[b.x,b.z],[x.x,x.z]],"#adcfdd",.08)}}}let u=Ws(i,o.driver.d);if(u<ve.gate-s.radius||u>ve.merge+s.radius||s.x>80){n.restore();return}ye(n,"#182433",9.23,-138,15.92,305),ye(n,"#364554",9.66,-137,14.94,303),ye(n,"#526278",7.05,-137,3.8,72),ye(n,"#526278",7.05,84,3.8,82),ye(n,"#334153",5.92,-137,2.1,72),ye(n,"#334153",5.92,84,2.1,82),ye(n,"#a9b5b9",10.87,-136,.13,301),ye(n,"#a9b5b9",15.84,-136,.13,301),ye(n,"#2ca6a3",16.12,-67,.76,156);for(let f=-136;f<161;f+=4.5)ye(n,dl,12.12,f,.1,2.4),ye(n,Ba,24.8,f,.22,2.8);ye(n,dl,9.82,-ve.split-.23,14.63,.46),ye(n,dl,9.82,-ve.release-.23,14.63,.46);for(let[f,p,x]of[[12.8,-ve.split+3,"60"],[12.8,-ve.release+3,"GO"],[12.8,-ve.gate-2,"BOX"]])ye(n,cl,f-2.8,p-1.42,5.6,2.84),Vd(n,x,f,p,1.85);ye(n,Ba,1.55,-ve.gate-.29,4.5,.58);for(let f=0;f<6;f++){let p=xe(i,ve.gate-f*5.1,3.8);n.save(),n.translate(p.x,p.z),n.rotate(p.yaw),Wd(n,[[-1.11,2],[0,.67],[1.11,2]],Ba,.29),n.restore()}if(l||o.request){let f=r.entry.aim&&!l&&!Fr(o.driver)?"#ffc341":Ba;Wd(n,e,f,.235,[1.17,.77]);for(let p of[-1,1]){let x=[];for(let g=0;g<72;g+=2){let m=xe(i,ve.gate-g,3.8+p*2.25);x.push([m.x,m.z])}Wd(n,x,f,.28,[.86,1.48])}ye(n,cl,7.15,-ve.gate+.1,3.05,2.19),Vd(n,"79",8.65,-ve.gate+1.23,1.63,f)}for(let[f,p]of ve.bays.entries()){let x=-p,g=Ng[f];ye(n,"#132137",23.24,x-13.45,12.64,26.9),ye(n,g,23.24,x-13.45,.64,26.9);for(let m=0;m<6;m++)ye(n,"#506275",24.16,x-13.1+m*4.4,11.38,4),ye(n,"#263141",24.42,x-12.8+m*4.4,10.8,3.4);ye(n,cl,24.19,x-2.23,9.93,4.46),Vd(n,"A"+Lg[f],29.16,x,3.35,g);for(let m of[-1,1]){ye(n,g,ve.box-1.36,x+m*3.4,2.72,.1),ye(n,g,ve.box+m*1.36,x-3.4,.1,6.8);for(let b=0;b<4;b++)Br(n,"#0e1114",22.16,x+m*(1.32+b*.834),.364),Br(n,"#9b9d8e",22.16,x+m*(1.32+b*.834),.194)}Vd(n,Lg[f],ve.box,x-4.81,1.67,g)}l?.phase==="work"&&l.service.fitted&&z2(n,l,r.clock,a),n.restore()}}function G2(i,e,t,n,s,r){let a=xe(i,e.d,e.offset*(i.quay?.91:.73)),o=xe(i,e.d-5),l=xe(i,e.d+10),c=Math.atan2(l.x-o.x,o.z-l.z),d=r?.22:s?0:e.impact*.002*Math.sin(e.tick*1.17),h=r?39:s?51:44+e.speed*.23+(e.boost?2:0),u=Math.min(t/27,n/h);return{x:a.x,z:a.z,yaw:c+d,left:t*(r&&t>680?.61:.5),top:n*(r?.64:.63),scale:u,radius:Math.hypot(t*.65,n*.68)/u+2}}function H2(i){return i.quay?[]:Ps.map((e,t)=>({d:e*i.length,offset:rr(i.id,t)}))}function Ys(i,e,t){i.save(),i.translate(e.x,e.z),i.rotate(e.yaw),t(),i.restore()}function Ef(i,e,t,n,s,r){yt(i,e,[t-s,n+r,t,n-r,t+s,n+r,t+s,n,t,n-2*r,t-s,n])}function V2(i){ye(i,"#222434",-6.5,-1,13,2);for(let e=0;e<20;e++)for(let t=0;t<3;t++)(e+t)%2===0&&ye(i,"#fff6dc",-6.5+.65*e,-.975+.65*t,.65,.65);for(let e of[-1,1]){ye(i,"#1c2034",e*8.15-.84,-1.03,1.68,2.06),ye(i,"#ff5532",e*8.15-.51,-.89,1.02,1.78);for(let t of[-1,0,1])ye(i,"#fff3ae",e*8.15-.35,.45*t-.09,.7,.18)}}function W2(i,e){for(let t of[-1,1]){ye(i,"#82e1cb",t>0?1.6:-6.2,-.12,4.6,.24),ye(i,"#131929",t*8.15-1,-1.09,2,2.18);for(let n=0;n<e+1;n++)ye(i,"#97ffea",t*8.15-.65,-.87+.67*n,1.3,.32)}}function X2(i,e,t){let n=(s,r)=>{let a=xe(e,t.d+s,t.offset+r);return[a.x,a.z]};for(let s=-5.5;s<5.5;s++)yt(i,"#bd531f",[...n(s,-2.1),...n(s,2.1),...n(s+1,2.1),...n(s+1,-2.1)]);for(let s=-4;s<=4;s+=2)Ys(i,xe(e,t.d+s,t.offset),()=>Ef(i,"#ffe646",0,0,2,.77))}function q2(i,e){if(e==="brake")for(let t of[-.54,.18])ye(i,"#ff7445",-.82,t,1.64,.36);else e==="lift"?yt(i,"#ffdf8c",[-.56,0,0,-.8,.56,0,0,.8]):Ef(i,"#4ff2d4",0,.22,.71,.56)}function $2(i){let e=i.id===2,t=i.id===1,n=new Path2D,s=[],r=[],a=[];i.points.forEach((d,h)=>{h?n.lineTo(d.x,d.z):n.moveTo(d.x,d.z)}),n.closePath();let o=xe(i,i.quay?0:20),l=[1,2].map(d=>xe(i,i.length*d/3)),c=H2(i);for(let d=0;d<i.length;d+=6){let h=xe(i,d);if(Math.abs(h.k)>.014){let u=Math.sign(h.k);s.push({...xe(i,d,-9.6*u),direction:u})}}for(let d=0;d*15<i.length;d++)for(let h of[-1,1])i.quay&&h>0&&(d*15<142||d*15>i.length-169)||r.push({...xe(i,d*15,h*9.39),side:h});for(let d=0;d<6;d++)a.push(xe(i,9-3*d,d%2?-3.4:3.4));return function(h,u){let f=x=>(x.x-u.x)**2+(x.z-u.z)**2<(u.radius+12)**2;h.lineJoin="round";function p(x,g,m=[]){h.setLineDash(m),h.lineWidth=x,h.strokeStyle=g,h.stroke(n)}p(20.3,t?"#184360":"#1c1b2c80"),p(19.72,e?"#825775":"#253450"),p(19.6,e?"#ffa952":"#ffedd2",[9.5,9.5]),p(18.64,e?"#46405b":t?"#92a2a3":"#ab9283"),p(18.03,e?"#3b3951":t?"#83939a":"#958277"),p(14.86,"#292b3d"),p(14.53,e?"#ef4e70":"#f1442e"),p(14.48,"#fff3d4",[2.97,2.97]),p(13.04,"#272537"),p(12.74,"#fff5dc"),p(12.35,e?"#292b42":t?"#495968":"#504f58"),p(10.08,"#1114240f"),p(8.76,"#ffffff08"),p(6.83,"#11152f0b"),p(5.42,"#ffffff07"),p(.15,e?"#dbac6a":"#f4d28e",[4.48,4.48]),h.setLineDash([]);for(let x of a)f(x)&&Ys(h,x,()=>{ye(h,"#fff2d7a1",-1.42,-2.53,2.84,.12);for(let g of[-1.42,1.3])ye(h,"#fff2d7a1",g,-2.53,.12,.87)});f(o)&&Ys(h,o,()=>V2(h)),l.forEach((x,g)=>{f(x)&&Ys(h,x,()=>W2(h,g+1))});for(let x of c)f(xe(i,x.d))&&X2(h,i,x);for(let x of r)f(x)&&Ys(h,x,()=>{if(ye(h,"#191b30",-.38,-.38,.76,.76),e){let g=h.createRadialGradient(0,0,.04,0,0,3.8),m=x.side<0?"#ffbf57":"#ff6377";g.addColorStop(0,m+"9b"),g.addColorStop(1,m+"00"),ye(h,g,-3.8,-3.8,7.6,7.6)}ye(h,x.side<0?"#ffc837":"#ff623f",-.24,-.24,.48,.48)});for(let x of s)f(x)&&Ys(h,x,()=>{ye(h,"#141829",-.83,-1.21,1.66,2.42),h.rotate(x.direction*Math.PI/2),Ef(h,"#ffbe3c",0,.22,.84,.38)})}}function kg(i){let e=i.getContext("2d",{alpha:!1}),t=Pg(),n,s,r,a,o,l,c,d=[];function h(){o=Math.max(2,i.clientWidth),l=Math.max(2,i.clientHeight),c=Math.min(1.65,devicePixelRatio||1,Math.sqrt(176e4/(o*l)));let x=Math.round(o*c),g=Math.round(l*c);i.width!==x&&(i.width=x),i.height!==g&&(i.height=g)}function u(x){n=x,s=Ig(e,n),r=$2(n),a=n.quay?Dg(n):null}function f(x){d=x.map(({d:g,offset:m,cue:b})=>({...xe(n,g,m),cue:b}))}function p(x,g,m,b,y=0,v={}){let M=x[0],w=G2(n,M,o,l,g,b==="idle");e.setTransform(c,0,0,c,0,0),e.translate(w.left,w.top),e.scale(w.scale,w.scale),e.rotate(-w.yaw),e.translate(-w.x,-w.z),s(e,w),r(e,w),a?.(e,w,v.race,g);let _=S=>(S.x-w.x)**2+(S.z-w.z)**2<(w.radius+6)**2;for(let S of d)_(S)&&Ys(e,S,()=>q2(e,S.cue));for(let S of[1,2,3,0]){let I=x[S];if(!I||S===3&&Math.abs(M.d-I.d)<1.9&&Math.abs(M.offset-I.offset)<1.26)continue;let P=xe(n,I.d,I.offset);_(P)&&(P.yaw+=I.slip,Ys(e,P,()=>t(e,S,I,m,n.id===2||v.race?.sky.dark>.45,g)))}}return h(),{build:u,showLine:f,render:p,resize:h,dispose(){i.width=1,i.height=1}}}function Ug(i,e,t,n={}){let s=i,r,a,o,l=[],c=!1;function d(p){p.target!==s||c||(p.preventDefault(),u(!0,"lost"))}function h(){s.removeEventListener("webglcontextlost",d);try{r?.dispose()}catch(x){if(c)throw x}r=null;let p=s.cloneNode(!1);s.replaceWith(p),s=p}function u(p,x="selected"){if(r&&h(),c=p,!c)try{if(r=Tg(s,n),!r)throw new Error("WebGL 2 unavailable");s.addEventListener("webglcontextlost",d),a&&r.build(a),l.length&&r.showLine(l),o&&r.render(...o)}catch{h(),c=!0,x="unavailable"}c&&(r=kg(s),a&&r.build(a),l.length&&r.showLine(l),o&&r.render(...o)),t(c,x,s)}function f(p,...x){try{r[p](...x)}catch(g){if(c)throw g;console.warn("3D renderer stopped",g?.message),u(!0,"lost")}}return u(e),{revise(){c||u(!1,"settings")},toggle(){u(!c)},resize(){f("resize")},build(p){a=p,o=null,l=[],f("build",a)},showLine(p){l=p,f("showLine",l)},render(...p){o=p,f("render",...p)}}}var Og=Object.freeze({gas:"KeyW",brake:"KeyS",left:"KeyA",right:"KeyD"}),Fg={ArrowUp:"gas",ArrowDown:"brake",ArrowLeft:"left",ArrowRight:"right"},Bg=i=>typeof i=="string"&&/^(Key[A-Z]|Digit[0-9])$/.test(i)&&i!=="KeyP"&&i!=="KeyR",Rf=i=>i.replace(/^Key|^Digit/,"");function Y2(i){let e={...Og};if(i&&Object.keys(e).every(t=>Bg(i[t]))&&new Set(Object.keys(e).map(t=>i[t])).size===4)for(let t in e)e[t]=i[t];return e}function zg({onPause:i,onStart:e,onReset:t,onPlan:n}){let s=Y2(Rn("amber.keys",null)),r=new Set,a=new Map,o="",l=new Set,c=!1,d=y=>T(...{gas:["Plyn","Gas"],brake:["Brzda","Brake"],left:["V\u013Eavo","Left"],right:["Vpravo","Right"]}[y]),h=C("#bindingNote"),u=C("#keySettings");function f(){for(let y of Object.keys(s)){let v=C('[data-binding="'+y+'"]');v.textContent=o===y?"\u2026":Rf(s[y]),v.setAttribute("aria-label",(o===y?T("\u010Cak\xE1m na kl\xE1ves","Listening"):Rf(s[y]))+" \xB7 "+d(y)),v.setAttribute("aria-pressed",String(o===y)),C("#display-"+y).textContent=Rf(s[y])}}function p(){o="",h.textContent=T("Vyber kl\xE1ves. \u0160\xEDpky funguj\xFA v\u017Edy, P a R s\xFA vyhraden\xE9.","Choose a key. Arrow keys always work. P and R are reserved."),f()}for(let y of u.querySelectorAll("[data-binding]"))y.addEventListener("click",()=>{x(),i(!0),o=y.dataset.binding,h.textContent=T("Stla\u010D p\xEDsmeno alebo \u010D\xEDslicu. Esc zru\u0161\xED zmenu.","Press a letter or number. Esc cancels."),f()}),y.addEventListener("blur",()=>{o&&p()});C("#preset").onclick=()=>{Object.assign(s,Og),gn("amber.keys",s),x(),p()},u.addEventListener("toggle",()=>{u.open?i(!0):p()});function x(){r.clear(),a.clear(),l.clear();for(let y of document.querySelectorAll("[data-key]"))delete y.dataset.down}window.addEventListener("keydown",y=>{if(y.ctrlKey||y.altKey||y.metaKey)return;if(o){if(y.code==="Tab"||(y.preventDefault(),y.repeat))return;if(y.code==="Escape"){p();return}if(!Bg(y.code)){h.textContent=T("Zvo\u013E p\xEDsmeno okrem P a R alebo \u010D\xEDslicu.","Use a letter other than P or R, or a digit.");return}let _=Object.keys(s).find(I=>s[I]===y.code);_&&(s[_]=s[o]),s[o]=y.code;let S=gn("amber.keys",s);p(),h.textContent=S?T("Ovl\xE1danie ulo\u017Een\xE9.","Controls saved."):T("Zmena plat\xED len v tomto okne.","Changed for this tab only.");return}if(/SELECT|INPUT|TEXTAREA/.test(y.target.tagName)||y.target.isContentEditable)return;if(y.code==="KeyP"||y.code==="Escape"||y.code==="KeyR"){y.repeat||(y.code==="KeyR"?t():i());return}let v={Space:"box",Comma:"tyre",Period:"fuel",Slash:"map"}[y.code];if(v&&!(y.code==="Space"&&y.target.closest?.("button,summary"))){(!y.repeat&&n?.(v)||y.repeat&&C("#app").dataset.night==="true")&&y.preventDefault();return}let M=y.code==="ShiftLeft"||y.code==="ShiftRight",w=M?"boost":Fg[y.code]||Object.keys(s).find(_=>s[_]===y.code);w&&(M||y.preventDefault(),r.add(y.code),w==="gas"&&!y.repeat&&e())}),window.addEventListener("keyup",y=>r.delete(y.code)),window.addEventListener("blur",x);for(let y of document.querySelectorAll("[data-key]")){y.addEventListener("pointerdown",v=>{v.pointerType==="mouse"&&v.button!==0||(v.preventDefault(),y.setPointerCapture(v.pointerId),a.set(v.pointerId,y.dataset.key),y.dataset.down="true",y.dataset.key==="gas"&&e())});for(let v of["lostpointercapture","pointerup","pointercancel"])y.addEventListener(v,M=>{a.delete(M.pointerId),[...a.values()].includes(y.dataset.key)||delete y.dataset.down});y.addEventListener("contextmenu",v=>v.preventDefault())}let g=!1,m=new Set;function b(){let y;if(document.hasFocus()&&!o)try{y=Array.from(navigator.getGamepads?.()||[]).find(v=>v?.connected&&v.mapping==="standard")}catch{}if(l.clear(),y){let v=M=>y.buttons[M]?.pressed||y.buttons[M]?.value>.32;(y.axes[0]<-.28||v(14))&&l.add("left"),(y.axes[0]>.28||v(15))&&l.add("right"),(v(7)||v(0))&&l.add("gas"),v(2)&&l.add("boost"),(v(6)||v(1))&&l.add("brake"),v(9)&&!g&&i(),g=!!v(9);for(let[M,w]of[[3,"box"],[4,"tyre"],[5,"fuel"],[10,"map"]])v(M)?(m.has(M)||n?.(w),m.add(M)):m.delete(M);l.has("gas")&&e()}else c&&(m.clear(),g=!1,i(!0));c=!!y,C("#pad").hidden=!c}return p(),{poll:b,release:x,key:y=>l.has(y)||y==="boost"&&(r.has("ShiftLeft")||r.has("ShiftRight"))||[...a.values()].includes(y)||r.has(s[y])||[...r].some(v=>Fg[v]===y)}}function za(i,e){if(e!==void 0&&(!/^[0-9a-f]+$/.test(e)||e.length>sr))throw Error("inputs");let t=e?.length??sr,n=new Float64Array(t+1),s=new Float32Array(t+1),r=new Float32Array(t+1),a=new Uint8Array(t),o=ni(),l=[structuredClone(o)];for(;!o.end&&o.tick<t;){let c=e===void 0?xi(i,o):parseInt(e[o.tick],16);a[o.tick]=c,gi(i,o,c),n[o.tick]=o.d,s[o.tick]=o.offset,r[o.tick]=o.speed,!o.end&&o.splits.length===l.length&&l.push(structuredClone(o))}if(o.end!=="finish"||e!==void 0&&o.tick!==e.length)throw Error("unfinished trace");return{distance:n,lateral:s,speed:r,keys:a,entries:l,finish:o}}function js(i,e){let t=0,n=i.finish.tick;for(;t<n;){let s=t+n>>>1;i.distance[s]<e?t=s+1:n=s}return t}function Cf(i,e){let t=i.entries[e];if(!Number.isInteger(e)||!t)throw Error("sector");let n=i.finish.splits[e];return{entry:structuredClone(t),ticks:n-t.tick,end:i.distance[n]}}function Gg(i,e){return e.tick-js(i,e.d)}function Ts(i){return(i<0?"\u2212":i>0?"+":"\xB1")+(Math.abs(i)/60).toFixed(2)}function Ga(i,e){return i.splits[e]-(i.splits[e-1]??0)}function Hg(i,e){let{entry:t,end:n}=Cf(i,e),s=[];for(let r=t.d+1.5;r<n-1.5;r+=3.5){let a=js(i,r),o=js(i,r+2),l=0,c=0;for(let h=a;h<o;h++)i.keys[h]&2?c++:i.keys[h]&1&&l++;let d=c?"brake":l>(o-a)/2?"gas":"lift";s.push({d:r,offset:i.lateral[a],cue:d})}return s}var Vg=`
 <section id="academy" class="pitwall" hidden aria-labelledby="practiceTitle">
   <div class="topline"><small>${T("Tr\xE9ning","Practice")} / ${T("bez rekordu","unranked")}</small>
   <button id="back" aria-label="${T("Sp\xE4\u0165 na \u0161tart","Back to grid")}">\xD7</button></div>
   <h2 id="practiceTitle">${T("Vyber \xFAsek","Choose a sector")}</h2>
   <p>${T("Za\u010Dni v r\xFDchlosti tr\xE9nera. Sk\xFAs jeho \u010Das prekona\u0165 a \xFAsek si \u013Eubovo\u013Ene zopakuj.","Start at the coach\u2019s entry speed. Try to beat the target and repeat any section.")}</p>
   <div id="sectors"></div>
   <div class="keyline">${j2()}</div>
 </section>
 <section id="report" class="pitwall" hidden aria-labelledby="runTime">
   <small id="runLabel"></small>
   <h2 id="runTime"></h2>
   <p id="sectorStat"></p>
   <div id="splitSheet"></div>
   <div class="laps"><button id="redo" class="primary">${T("Zopakova\u0165","Retry")}</button><button id="nextSector">${T("\u010Eal\u0161\xED \xFAsek","Next sector")}</button><button id="change">${T("\xDAseky","Sectors")}</button><button id="out">${T("Trate","Tracks")}</button></div>
 </section>
`;function j2(){return`<span><i class="fast"></i>${T("Plyn","Gas")}</span><span><i class="coast"></i>${T("Ubra\u0165","Lift")}</span><span><i class="slow"></i>${T("Brzda","Brake")}</span>`}var Ha=i=>T("Kolo ","Lap ")+(1+Math.floor(i/3))+" / S"+(i%3+1);function hl(i){return i<0?"gain":i>0?"loss":"even"}function Wg(i,e){return[0,1].map(t=>`<div class="sectorRow"><small>${T("Kolo","Lap")} ${t+1}</small>${[0,1,2].map(n=>{let s=t*3+n,r=Ga(i.finish,s),a=e[s];return`<button data-section="${s}" aria-label="${Ha(s)} \xB7 ${It(r)}"><b>S${n+1}</b>${It(r)}${a?`<i class="${hl(a-r)}">${Ts(a-r)}</i>`:""}</button>`}).join("")}</div>`).join("")}function Xg(i,e){let t=[];for(let n=0;n<3;n++){let s=i.splits[n]===void 0?1/0:Ga(i,n),r=i.splits[n+3]===void 0?1/0:Ga(i,n+3);t.push(Math.min(s,r))}return[0,1].filter(n=>i.splits.length>n*3).map(n=>{let s=n*3+2,r=i.splits[s]===void 0?"\u2014":It(i.splits[s]-(i.splits[s-3]||0));return`<div class="lapline"><span>${T("Kolo","Lap")} ${n+1}<b>${r}</b></span>${[0,1,2].map(a=>{let o=n*3+a;if(i.splits[o]===void 0)return"<span>\u2014</span>";let l=Ga(i,o),c=e?l-Ga(e.finish,o):0;return`<span>S${a+1}<b class="${t[a]===l?"quick":""}">${It(l)}</b>${e?`<i class="${hl(c)}">${Ts(c)}</i>`:""}</span>`}).join("")}</div>`}).join("")}var Ks=[T("Such\xE9","Slicks"),T("Do vlhka","Inters"),T("Do da\u017E\u010Fa","Wets")],Yg=[T("Pr\xEDliv","Tidefall"),T("Vyjasnenie","Clearing"),T("Dve vlny","Two fronts")],jg=[T("Such\xFD \u0161tart. Najviac vody po tretej min\xFAte.","Dry start. Standing water peaks after three minutes."),T("Siln\xFD d\xE1\u017E\u010F od \u0161tartu. Tra\u0165 postupne vysych\xE1.","Heavy rain at the start. The racing line dries gradually."),T("Skor\xE1 preh\xE1nka, kr\xE1tke sucho a d\xE1\u017E\u010F pred cie\u013Eom.","Early shower, a short dry spell and late rain.")],K2=[T("Pod\u013Ea vody","Forecast"),...Ks,T("Ponecha\u0165","Keep set")],Z2=il.map(i=>i<0?T("Do cie\u013Ea","To flag"):i===0?T("Vynecha\u0165","No fuel"):"+"+i+" L"),Nf={in:T("Vjazd","Entry"),align:T("Zastavenie","On marks"),fuel:T("Tankovanie","Fuelling"),tyre:T("Prezutie","Tyre change"),out:T("V\xFDjazd","Release")},kf=T("No\u010Dn\xE1 \u0161estka","Night Six"),Pf=i=>"<i>"+i+"</i>",ut=(i,e)=>{let t=document.getElementById(i);t.textContent!==String(e)&&(t.textContent=e)},Yi=(i,e=1)=>Ml?i.toFixed(e).replace(".",","):i.toFixed(e),qd=i=>Yi(i/60)+" s",J2=T("Kolo","Lap"),Kg=T("Palivo","Fuel"),Df=T("Pneumatiky","Tyres"),Q2=T("\u0160tart","Grid"),eS=T("Aspo\u0148 raz natankuj alebo prezuj.","Make at least one fuel or tyre stop."),qg=i=>Math.max(1,Math.min(6,1+Math.floor(i.splits.length/3))),tS='<svg viewBox="0 0 42 39" aria-hidden="true"><path d="M37 24a16 16 0 1 1-21-19A15 15 0 0 0 37 24Z"/><path d="M20 13h20m-16 5h12m-5-10h8"/></svg>',Zg=`
<button id="endurance">${tS}<span><small>RUNA QUAY &nbsp; / &nbsp; 06</small><strong>${kf}</strong></span>
 <em>${T("BOXOV\xC1 ULI\u010CKA","PIT LANE")}</em><b>\u2192</b></button>`,Jg=`<div id="quayTag" hidden><span>RUNA QUAY</span> <b>06</b> <i>${T("Vytrvalos\u0165","Endurance")}</i></div>`,If=(i,e,t)=>`
<div class="choices" role="group" aria-label="${i}">
  ${t.map((n,s)=>`<button data-choice="${e}" data-option="${s}" aria-pressed="false">${e==="tyre"?"<i></i>":""}${n}</button>`).join("")}
</div>`,Lf=(i,e,t=!0)=>`<label><input id="${i}" type="checkbox" ${t?"checked":""}>${e}</label>`,Uf=T("V 3. kole stla\u010D medzern\xEDk alebo BOX pred \u0161\xEDpkami vpravo. Servis aj v\xFDjazd preberie t\xEDm.","On lap 3 press Space or BOX before the arrows on the right. The team handles service and release."),Ff=T("Dr\u017E plyn. Shift + plyn zapne ERS.","Hold gas. Shift + gas deploys ERS."),nS=T("Medzern\xEDk objedn\xE1 alebo zru\u0161\xED BOX. \u010Ciarka men\xED pneumatiky, bodka palivo a lomka re\u017Eim motora. Na ovl\xE1da\u010Di pou\u017Ei Y, LB, RB a stla\u010Denie \u013Eavej p\xE1\u010Dky. Pauza uk\xE1\u017Ee odhad vody pri br\xE1ne a o min\xFAtu, trvanie servisu a z\xE1sobu v cieli pri aktu\xE1lnom re\u017Eime. \u010C\xEDsla s\xFA orienta\u010Dn\xE9.","Space calls or cancels BOX. Comma cycles tyres, period changes fuel and slash switches the engine map. On a controller use Y, LB, RB and the left stick click. Pause to compare water at the gate and a minute later, stop duration and fuel at the flag on the chosen map. Values are estimates."),Qg=`<p><b>${kf} \xB7 RUNA QUAY</b> ${Ff} ${Uf} ${nS} ${T("V okne BOX prejdi posledn\xFDch 166 m pred cie\u013Eom vpravo. Presn\xFD n\xE1jazd medzi zna\u010Dkami skr\xE1ti servis o 0,66 s. Pri ru\u010Dnom vjazde sa pri minut\xED br\xE1ny o kolo prihl\xE1s znova.","For a precise entry, cross the right-hand gate 166 m before the line. This shortens service by 0.66 s. If you miss a manual gate, call again next lap.")}</p>`,iS=`<section id="pitWall" aria-labelledby="wallLabel" hidden>
 <div class="wallLine"><h2 id="wallLabel">${T("Pauza","Paused")}</h2><b id="wallTime"></b><strong id="wallTarget"></strong></div>
 <div class="wallGrid">
  <div><span>${T("Voda","Water")} / +60 s</span><strong id="wallWater"></strong><small id="wallTyre"></small></div>
  <div><span>${T("Servis","Stationary")}</span><strong id="wallHold"></strong><small id="wallFuel"></small></div>
  <div><span>${T("V cieli","At flag")} \u2248</span><strong id="wallMargin"></strong><small id="wallMap"></small></div>
 </div>
 <p id="wallAdvice" role="status"></p>
</section>`,ex=`
${iS}
<section id="nightEntry" hidden aria-labelledby="nightHeading">
 <div class="nightHero">
  <small>${T("VYTRVALOSTN\xC9 PRETEKY","ENDURANCE RACE")} <span> / 06</span></small>
  <h2 id="nightHeading">${kf}</h2>
  <p>RUNA QUAY <span>\u2022</span> 6 \xD7 1 838 m <span>\u2022</span> ${T("limit 10 min","10 min limit")}</p>
 </div>
 <div id="nightSlip">
  <b>${T("Prv\xE1 jazda","First run")}</b> ${Ff} ${Uf}
 </div>
 <div class="nightBook">
  <div class="specTop"><strong>A79</strong> <b>${T("Pl\xE1n pretekov","Race plan")}</b><em id="nightBest"></em></div>
  <div class="specContent">
   <h3>${Pf("01")} ${T("Podmienky","Conditions")} <small>${T("Voda na trati","Track water")} %</small></h3>
   ${If(T("Po\u010Dasie","Weather"),"sky",Yg)}
   <div id="nightGraph"></div>
   <p id="weatherText"></p>
   <h3>${Pf("02")} ${Df} <small id="nightPick"></small></h3>
   ${If(Df,"tyre",Ks)}
   <h3>${Pf("03")} ${Kg} <small id="nightRange"></small></h3>
   ${If(T("N\xE1dr\u017E na \u0161tarte","Starting fuel"),"load",Ud.map(i=>i+" L"))}
   <div class="nightOptions">${Lf("guide",T("Pomoc s riaden\xEDm","Steering assist"))}${Lf("precise",T("Ru\u010Dn\xFD vjazd","Manual pit entry"),!1)}${Lf("pitView",T("Kamera v boxe","Pit camera"))}</div>
   <p id="entryRule"></p>
  </div>
  <div class="specFoot">
   <button id="leaveNight">\u2190 ${T("Gar\xE1\u017E","Garage")}</button>
   <button id="startNight"><span class="flag"></span> ${T("Na \u0161tart","To the grid")} \u2197</button>
  </div>
 </div>
</section>
<div id="nightHUD" hidden>
 <div id="nightOrder">
  <div class="nightPosition"><b id="nightPos"></b> <span>/ 3</span></div>
  <div id="nightField"></div>
 </div>
 <div id="surfaceHUD">
  <div><svg viewBox="0 0 12 16" aria-hidden="true"><path d="M6 1 C5 4 1 7 1 10a5 5 0 0 0 10 0C11 7 7 4 6 1Z" fill="#80f2dc"/><path d="M3 9Q2.5 12 6 13" fill="none" stroke="#12212b" stroke-width="1.3"/></svg><span>${T("VODA","WATER")}</span> <b id="nightWater"></b> <em>+60 s</em> <b id="future"></b></div>
  <svg id="trend" viewBox="0 0 156 20" aria-hidden="true" preserveAspectRatio="none"></svg>
 </div>
 <div class="nightStatus">
  <div class="nightBurn"><span id="nightRubber"></span><b id="nightWear"></b><span id="nightPetrol"></span></div>
  <div class="nightCells"><b id="nightERS"></b><i><em id="nightCharge"></em></i><span id="nightTemp"></span></div>
 </div>
 <div id="gateInfo"><strong id="pitSignal"></strong> <span id="pitSign"></span></div>
</div>
<section id="nightReport" hidden aria-labelledby="nightFlag">
 <div class="nightScore">
  <header><span>RUNA QUAY &nbsp; // &nbsp; 06</span><strong id="nightSky"></strong></header>
  <div class="raceRank"><h2 id="nightFlag"></h2><b id="nightClock"></b></div>
  <p id="nightStatus"></p>
  <div id="nightFinishers"></div>
  <div class="debrief">
   <div><h3>${T("\u010Casy k\xF4l","Lap times")}</h3><div id="nightLaps"></div></div>
   <div><h3>${T("Denn\xEDk t\xEDmu","Crew log")}</h3><div id="nightWork"></div></div>
  </div>
  <div id="nightNotes"></div>
  <div class="specFoot"><button id="nightExit">${T("Gar\xE1\u017E","Garage")}</button><button id="nightAdjust">${T("Zmeni\u0165 pl\xE1n","Edit plan")}</button><button id="againNight">${T("Odvetn\xFD \u0161tart","Race again")} \u2197</button></div>
 </div>
</section>`,Xd=(i,e,t,n)=>`<button id="op-${i}" data-command="${i}" title="${t}">
 <kbd>${e}</kbd><span>${n}</span><b id="choice-${i}"></b>
</button>`,tx=`<section id="nightBar" hidden aria-label="${T("Po\u017Eiadavky pre t\xEDm","Pit instructions")}">
 <div class="nightCommands">
  ${Xd("box","\u2423",T("Medzern\xEDk \xB7 objedna\u0165 alebo zru\u0161i\u0165 servis","Space \xB7 call or cancel service"),"BOX")}
  ${Xd("tyre",",",T("\u010Eal\u0161ia s\xFAprava","Next compound"),Df)}
  ${Xd("fuel",".",T("Prida\u0165 palivo v boxe","Refuel in pit"),Kg)}
  ${Xd("map","/",T("Prep\xEDna\u0165 v\xFDkon a \xFAsporu","Switch between race and economy"),T("Motor","Map"))}
 </div>
 <div id="pitDesk"><strong id="pitCall" role="status"></strong><span id="pitDetail"></span></div>
</section>`;function nx(){return{sky:0,tyre:0,load:1,assist:!0,aim:!1}}function ix(i,e,t,n,s,r){C("#endurance").onclick=()=>e(),C("#leaveNight").onclick=C("#nightExit").onclick=n,C("#startNight").onclick=C("#againNight").onclick=()=>t(),C("#nightAdjust").onclick=()=>e(),C("#pitView").checked=!r;for(let a of Sl("[data-choice]"))a.onclick=()=>{let{choice:o,option:l}=a.dataset;i[o]=Number(l),o==="sky"&&(i.tyre=Da(i.sky,0)),e(a)};for(let[a,o]of[["guide","assist"],["precise","aim"]]){let l=document.getElementById(a);l.checked=i[o],l.onchange=()=>{i[o]=l.checked,e(l)}}for(let a of Sl("[data-command]")){let o=-1;a.onpointerdown=l=>{o=-1,!(a.disabled||l.isPrimary||l.pointerType!=="touch")&&(l.preventDefault(),o=l.pointerId,s(a.dataset.command))},a.onclick=l=>{o>=0&&l.pointerId===o||(s(a.dataset.command),l.detail&&a.blur())}}}var sx=new Map,rx=i=>"amber.six."+i.sky+"."+Number(i.assist)+Number(i.aim);function ax(i){let e=rx(i);return sx.get(e)??Z0(Rn(e))}function sS(i){let e=[];for(let t=0;t<=100;t++){let n=Ei(i,t*180);e.push([4+t*4.12,53-n.water*46])}return`<svg viewBox="0 0 420 75" role="img" aria-label="${jg[i]}">
 <path d="M4 7H416M4 30H416M4 53H416" fill="none" stroke="#424b53" />
 ${[0,1,2,3,4,5].map(t=>{let n=4+82.4*t;return`<path d="M${n} 7V53" stroke="#424b53"/><text x="${n}" y="70" text-anchor="${t?t===5?"end":"middle":"start"}">${t}:00</text>`}).join("")}
 <path d="M4 53 L${e.join(" ")} L416 53Z" fill="#6ce1dc22" />
 <polyline points="${e.join(" ")}" fill="none" stroke="#70e6da" stroke-width="2.8" />
</svg>`}function ox(i){let e=ax(i);ut("nightBest",e?"P"+e.rank+" \xB7 "+It(e.ticks):T("Prv\xFD pokus","New run"));for(let n of Sl("[data-choice]"))n.setAttribute("aria-pressed",String(i[n.dataset.choice]===+n.dataset.option));C("#nightGraph").innerHTML=sS(i.sky),ut("weatherText",jg[i.sky]),ut("nightPick",T("Tip na \u0161tart \xB7 ","Start on \xB7 ")+Ks[Da(i.sky,0)]),ut("nightRange",T("Dojazd \u2248 ","Range \u2248 ")+Yi(Ud[i.load]/9.55)+T(" kola"," laps"));let t=i.aim?i.assist?T("130 m pred br\xE1nou \u0165ukni doprava. Pomoc podr\u017E\xED stopu.","Within 130 m of the gate, tap right. Assist holds your line."):T("Pri zna\u010Dke BOX prejdi medzi \u0161\xEDpkami vpravo. Pri minut\xED zavolaj t\xEDm znova.","Cross between the arrows on the right at BOX. If you miss, call again next lap."):T("Po objednan\xED \u0165a od \u0161\xEDpok vedie t\xEDm.","After a call, the team takes over at the arrows.");ut("entryRule",eS+" "+t),C("#nightSlip").innerHTML=`<b>${T("Prv\xE1 jazda","First run")}</b> ${i.assist?Ff:T("Ovl\xE1daj plyn, brzdu aj smer.","Control throttle, brake and steering.")} ${i.aim?T("V 3. kole zavolaj BOX medzern\xEDkom alebo tla\u010Didlom a prejdi br\xE1nou vpravo.","On lap 3 call BOX with Space or the button and take the gate on the right."):Uf}`}function lx(i,e){let t=!!e&&["run","armed","pause"].includes(i);C("#app").dataset.night=String(!!e),C("#nightEntry").hidden=i!=="night",C("#nightReport").hidden=i!=="night-result",C("#pitWall").hidden=!e||i!=="pause",C("#nightBar").hidden=C("#nightHUD").hidden=!t,C("#quayTag").hidden=!e,C(".trackSwitch").hidden=!!e,C("#endurance").hidden=i!=="idle",C("#replayFiles").hidden=!!e,e&&(C("#track").disabled=C("#prev").disabled=C("#next").disabled=C("#import").disabled=!0,C("#leave").textContent=T("Pl\xE1n","Plan"),C("#tip").textContent=t?T("Shift + plyn \xB7 ERS. Po\u010Das pauzy m\xF4\u017Ee\u0161 meni\u0165 pl\xE1n.","Shift + gas \xB7 ERS. Edit the plan while paused."):T("Jeden servis je povinn\xFD. \u010Cas be\u017E\xED od prv\xE9ho stla\u010Denia plynu.","One service is required. The clock starts on throttle."),C("#app").dataset.pit="track",C("#app").dataset.box="0")}var cx=i=>i>0?"+":i<0?"\u2212":"",dx=i=>cx(i)+Math.round(Math.abs(i))+" m",rS=[0,1,2];function aS(i){let e=i.cars[0],t=Fd(i);ut("nightPos","P"+(t.indexOf(e)+1));let n=C("#nightField");n.children.length||(n.innerHTML=rS.map(s=>`<div><b id="car-${s}"></b> <span id="gap-${s}"></span></div>`).join(""));for(let[s,r]of t.entries()){let a=n.children[s],o=r.driver.d-e.driver.d,l=r.failed?"DNF":r.driver.end?"FIN":r.pit?"BOX":r===e?T("TY","YOU"):dx(o);a.dataset.team!==String(r.number)&&(a.dataset.team=r.number),ut("car-"+s,"#"+r.number),ut("gap-"+s,l)}}function oS(i,e){return i.pit?.phase==="work"?Nf[e.stage]:i.pit?Nf[i.pit.phase]:i.request?T("BOX potvrden\xFD","BOX confirmed"):i.stops.length?T("Servis splnen\xFD","Stop complete"):T("Povinn\xFD servis","Service required")}function lS(i,e,t,n,s){let r=e.pit;if(r){let c=Nf[n.stage];if(r.phase==="work")return[c,qd(r.left),!1];let d=r.metre>=ve.split&&r.metre<=ve.release;return[c,d?"\u2264 60 km/h":r.phase==="out"?T("Priprav plyn","Get ready"):T("Vedie t\xEDm","Auto"),!1]}if(e.exit>i.clock)return[T("Prevezmi riadenie","Take control"),T("Plyn","Gas"),!1];if(e.missed>i.clock)return[T("Mimo br\xE1ny","Missed gate"),t?T("Objednaj znova","Call again"):"\u2014",!0];if(e.request&&t){let c=i.entry.aim&&t.distance<=ve.approach,d=Fr(e.driver),h=i.entry.assist?e.rightLane?d?T("Dr\u017E stopu","Hold line"):T("Asistent \u2192","Assist \u2192"):T("\u0164ukni \u2192","Tap \u2192"):d?T("Dr\u017E stopu","Hold line"):e.driver.offset>6.05?"\u2190 BOX":"BOX \u2192";return[c?h:"BOX \xB7 L"+t.lap,Math.ceil(t.distance)+" m",c&&!d]}if(!t)return[e.stops.length?T("Do cie\u013Ea","Finish"):T("Ch\xFDba servis","No stop"),Math.ceil(i.road.length*(ci-Ur(i,e)))+" m",!e.stops.length];let o=wf(e)<Math.min(ci-Ur(i,e)+.055,1.14)||!e.stops.length&&t.lap===5;return o||!e.stops.length&&t.lap>=3?[o?T("Posledn\xE1 \u0161anca","Last call"):T("Zavolaj BOX","Call BOX"),Math.ceil(t.distance)+" m",o]:[T("Dojazd","Range"),Yi(s/(e.economy?8.05:9.55))+T(" kola"," laps"),!1]}function cS(i,e){let{service:t,reach:n,reserve:s,water:r,later:a,compound:o}=ag(i,e),l=!!t,c=t&&Bd(t),d=!!(e.request||e.pit),h=p=>Math.round(p*100)+"%",u=l?(d?"BOX":"\u2248 BOX")+" \xB7 L"+t.lap:T("Cie\u013E","Flag");ut("wallTarget",u),ut("wallTime",It(i.clock)),ut("wallWater",h(r)+" \u2192 "+h(a)),ut("wallTyre",T("Tip","Tip")+" \xB7 "+Ks[o]),ut("wallHold",l?qd(t.hold):"\u2014"),ut("wallFuel",l?"+"+Yi(t.fuel)+" L":"\u2014"),ut("wallMargin",cx(s)+Yi(Math.abs(s))+" L"),ut("wallMap",e.economy?T("\xDAspora","Save"):T("V\xFDkon","Race"));let f=!n||s<1||l&&!c||!l&&!e.stops.length;C("#pitWall").classList.toggle("caution",f),ut("wallAdvice",n?!l&&!e.stops.length?T("Minul si posledn\xFA br\xE1nu bez servisu.","You passed the final gate without service."):l&&!c?T("Pr\xE1zdny servis sa ner\xE1ta. Pridaj palivo alebo prezuj.","An empty visit does not count. Add fuel or fit tyres."):s<0?e.pit||!l?T("N\xEDzky dojazd. Po v\xFDjazde sk\xFAs \xFAsporu alebo \u010Fal\u0161\xED BOX.","Low range. Try Save or another stop when available."):T("Palivo nemus\xED vysta\u010Di\u0165. Pridaj litre alebo sk\xFAs \xFAsporu.","Fuel may run out. Add litres or try Save."):s<1?T("Mal\xE1 rezerva. Dojazd z\xE1vis\xED od tempa.","Low reserve. Range depends on pace."):l?e.pit?T("T\xEDm pracuje pod\u013Ea potvrden\xE9ho pl\xE1nu.","The crew is following the locked plan."):t.tyre!==o?T("Skontroluj dez\xE9n pre nasleduj\xFAcu min\xFAtu.","Check your tyres for the next minute."):d?T("BOX objednan\xFD. Pl\xE1n m\xF4\u017Ee\u0161 meni\u0165 a\u017E po br\xE1nu.","BOX called. Edit your plan up to the gate."):T("Odhad pre najbli\u017E\u0161\xED vjazd. Potvr\u010F tla\u010Didlom BOX.","Next gate estimate. Press BOX to confirm."):T("Br\xE1na je za tebou. Dojazd z\xE1vis\xED od tempa.","Last gate passed. Range depends on pace."):T("Do boxu m\xF4\u017Ee ch\xFDba\u0165 palivo. Sk\xFAs \xFAsporu.","You may run dry before the gate. Try Save."))}var $g="";function Of(i,e){let t=i.cars[0],n=t.car,s=t.driver,r=t.pit,a=r?di(r):null,o=Od(t),l=Xs(i,t),c=Tf(i,t),d=C("#app");if(d.dataset.pit=a?.stage??"track",d.dataset.box=String(t.request),d.dataset.lap=String(qg(s)),d.dataset.stops=String(t.stops.length),d.dataset.rubber=String(n.tyre),d.dataset.tank=t.tank.toFixed(1),e==="night"||e==="night-result")return;e==="pause"&&cS(i,t),aS(i),ut("lap",J2+" "+qg(s)+" / 6"),ut("nightWater",Math.round(i.sky.water*100)+"%"),ut("future",Math.round(Ei(i.entry.sky,i.clock+3600).water*100)+"%");let h=i.entry.sky+"/"+Math.floor(i.clock/60);if($g!==h){$g=h;let y=Array.from({length:31},(v,M)=>[M*5.2,18-Ei(i.entry.sky,i.clock+M*120).water*16]);C("#trend").innerHTML=`<path d="M0 10H156" stroke="#57636b" stroke-dasharray="2 2"/><polyline points="${y.join(" ")}" fill="none" stroke="#83efe3" stroke-width="2.7"/>`}ut("nightRubber",Ks[n.tyre]),ut("nightWear",Math.round(100-n.wear)+"%"),ut("nightPetrol",Yi(o)+" L"),ut("nightERS","ERS "+Math.round(n.energy)+"%"),ut("nightTemp",Math.round(n.heat)+"\xB0C"),C("#nightCharge").style.width=n.energy+"%",C(".nightStatus").dataset.energy=n.cooling?"hot":n.deploying?"use":n.recharging?"charge":"normal";let[u,f,p]=lS(i,t,l,a,o);ut("pitSignal",u),ut("pitSign",f),C("#gateInfo").classList.toggle("urgent",p);let x=!!r||!l;for(let y of["box","tyre","fuel","map"]){let v=C("#op-"+y);v.disabled=y==="map"?!!r:x}C("#op-box").setAttribute("aria-pressed",String(!!r||!!t.request)),C("#op-map").setAttribute("aria-pressed",String(t.economy)),ut("choice-box",r?T("T\xEDm","Crew"):l?t.request?T("Zru\u0161i\u0165","Cancel"):T("Zavola\u0165","Call"):"\u2014"),ut("choice-tyre",K2[t.tyres]),ut("choice-fuel",Z2[t.fill]),ut("choice-map",t.economy?T("\xDAspora","Save"):T("V\xFDkon","Race")),ut("pitCall",oS(t,a));let g=c&&Bd(c)?[c.fitted?Ks[c.tyre]:T("Bez prezutia","Keep set"),"+"+Yi(c.fuel)+" L",(r?"":"\u2248 ")+qd(c.hold)].join(" \xB7 "):T("Pr\xE1zdny servis sa ner\xE1ta.","Empty service does not count."),m=t.stops.length?"":T("BOX v 3. kole","BOX on lap 3"),b=r?g:l?e==="armed"&&m?m+" \xB7 "+T("Medzern\xEDk","Space"):!t.request&&l.lap<=2&&m?m+" \xB7 "+T("Medzern\xEDk","Space"):"L"+l.lap+"  /  "+g:t.stops.length?T("Udr\u017E tempo do cie\u013Ea.","Bring it home."):T("Posledn\xE1 br\xE1na je za tebou.","The final gate has passed.");ut("pitDetail",b),C(".progress div").style.width=Ur(i,t)/ci*100+"%",C("#event").textContent=e!=="run"||r?"":s.impact?T("BARI\xC9RA","BARRIER"):n.cooling?T("CHLADENIE","COOLING"):n.tow>.28?T("V Z\xC1VESE","DRAFT"):n.deploying?"ERS":""}function hx(i){let e=i.cars[0],t=i.entry,n=Q0(i),s=ax(t),r=n&&eg(n,s),a=rx(t),o=!r||gn(a,n);r&&sx.set(a,n);let l={fuel:T("Palivo sa minulo. Objednaj skor\u0161\xED servis alebo zapni \xFAsporu.","Out of fuel. Stop earlier or switch to Save."),limit:T("Uplynulo desa\u0165 min\xFAt. Pri pr\xEDprave servisu m\xF4\u017Ee\u0161 \u010Das pozastavi\u0165.","Ten minutes elapsed. Pause to plan a stop."),service:T("Ch\xFDba platn\xFD servis. Do konca piateho kola natankuj alebo prezuj.","No valid service. Refuel or change tyres by the end of lap five.")};ut("nightFlag",n?"P"+n.rank+" / 3":"DNF"),ut("nightSky",Yg[t.sky]),ut("nightClock",It(e.driver.tick));let c=r?o?T("Rekord v tejto kateg\xF3rii","Best in class"):T("Rekord len v tomto okne","Best in this tab"):s?T("Rekord ","Best ")+"P"+s.rank+" \xB7 "+It(s.ticks):"";ut("nightStatus",e.failed?l[e.failed]:[n.rank===1?T("V\xED\u0165azstvo","Victory"):T("V cieli","Finished"),c,e.driver.bumps?T("N\xE1razy ","Impacts ")+e.driver.bumps:T("Bez n\xE1razu","Clean run")].filter(Boolean).join(" \xB7 ")),C("#nightFinishers").innerHTML=Fd(i).map((u,f)=>{let p=u.driver,x=e.driver.d-p.d,g=u.failed?"DNF":p.end==="finish"?It(p.tick):dx(-x);return`<div data-team="${u.number}"><b>${u.failed?"\u2014":"P"+(f+1)}</b><span>#${u.number}</span> <em>${g}</em></div>`}).join("");let d=[];for(let u=2;u<e.driver.splits.length;u+=3)d.push(e.driver.splits[u]-(e.driver.splits[u-3]??0));let h=Math.min(...d);C("#nightLaps").innerHTML=Array.from({length:6},(u,f)=>{let p=d[f],x=e.stops.find(g=>g.lap===f+1);return`<div class="${p===h?"quick":""}"><span>L${f+1}</span> <i style="width:${p?40*p/Math.max(...d):0}%"></i><small>${x?"BOX":p===h?T("TOP","BEST"):""}</small> <b>${p?It(p):"\u2014"}</b></div>`}).join(""),C("#nightWork").innerHTML=`<div><span>${Q2}</span><b>${Ks[e.firstTyre]} \xB7 ${e.starting} L</b></div>`+e.stops.map(u=>`<div><span>L${u.lap} \xB7 ${qd(u.hold)}</span><b>${u.fitted?Ks[u.tyre]:T("Rovnak\xE9","Kept")} \xB7 +${Yi(u.fuel)} L</b></div>`).join("")+`<div><span>${T("Spotreba","Burn")}</span><b>${Yi(e.used)} L</b></div><div><span>${T("Zostatok","Remaining")}</span><b>${Yi(e.tank)} L</b></div>`,ut("nightNotes",[T("Poradie pri dojazde","Order at the flag"),t.assist?T("S pomocou","Assisted"):T("Bez pomoci","Unassisted"),t.aim?T("Ru\u010Dn\xFD vjazd","Manual gate"):T("Automatick\xFD vjazd","Auto gate")].join(" \xB7 "))}var $d=`<svg viewBox="0 0 42 46" aria-hidden="true">
 <path d="M10 4h22v8c0 12-4 16-11 20-7-4-11-8-11-20zM16 42h10M21 32v9M9 10H3q0 12 9 13M33 10h6q0 12-9 13" fill="none" stroke="currentColor" stroke-width="3"/>
 <path d="m22 11-6 10h3l6-10zm5 0-5 10h3l5-10z" stroke="none" fill="currentColor"/>
</svg>`,dS=`<svg viewBox="0 0 36 32" aria-hidden="true">
 <path d="M8 20a6 6 0 0 1 1-12 9 9 0 0 1 17 2 5 5 0 0 1 1 10H8m3 4-2 4m9-4-2 4m9-4-2 4" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/>
</svg>`,ux=[T("Sucho","Slicks"),T("Prechodn\xE9","Intermediates"),T("D\xE1\u017E\u010F","Wets")],hS=[T("Najr\xFDchlej\u0161ie na suchom asfalte. V da\u017Edi sa viac \u0161m\xFDkaj\xFA.","Fastest on dry asphalt. Expect understeer on a wet track."),T("Ist\xE9 na vlhkej trati aj pri premenlivom po\u010Das\xED.","Predictable on a damp track or in changing conditions."),T("Najlep\u0161ie odv\xE1dzaj\xFA vodu. Na suchu r\xFDchlo str\xE1caj\xFA pri\u013Enavos\u0165.","Channel standing water away. They lose grip quickly in the dry.")],fx=`
 <section class="sheet briefing" id="meet" hidden aria-labelledby="roundTitle">
  <header><span>${$d} AMBER CUP</span><strong id="bank"></strong>
   <button id="closeCup" aria-label="${T("Sp\xE4\u0165 do gar\xE1\u017Ee","Back to garage")}">\xD7</button></header>
  <div id="meetings" role="group" aria-label="${T("Podujatia","Meetings")}"></div>
  <small id="roundKicker"></small>
  <h2 id="roundTitle"></h2>
  <div class="forecast">
    ${dS}<span>${T("Mokr\xE1 tra\u0165","Surface water")}<b id="temp"></b></span>
    <div id="water"></div>
  </div>
  <fieldset class="compound">
   <legend>${T("Pneumatiky","Tyre compound")}</legend>
   ${ux.map((i,e)=>`<label class="type${e}">
     <input type="radio" name="tyre" value="${e}"><i></i>${i}
    </label>`).join("")}
  </fieldset>
  <p id="tyreNote" role="status"></p>
  <label class="copilot"><input id="aid" type="checkbox">
   <span>${T("Pomoc s riaden\xEDm a brzden\xEDm","Steering and brake assist")}</span>
  </label>
  <p id="coachNote"></p>
  <div class="join"><button class="primary" id="enterCup">${T("Na \u0161tart","Join grid")} <span>\u2192</span></button>
   <small id="roundRecord"></small></div>
  <p class="terms">${T("Body za umiestnenie 6 / 4 / 2. \u010Cist\xE1 jazda +1. Ulo\u017Een\xE9 iba v tomto prehliada\u010Di.","Places pay 6 / 4 / 2 points. Clean run +1. Saved in this browser only.")}</p>
 </section>
 <section class="sheet podium" id="podium" hidden aria-labelledby="placeTitle">
  <header><span>${$d} AMBER CUP</span><strong id="cupTotal"></strong></header>
  <small id="cupLabel"></small>
  <h2 id="placeTitle"></h2>
  <div id="award"></div>
  <p id="cupSummary"></p>
  <div id="cupChart"></div>
  <p id="cupNote" role="status"></p>
  <div class="resultsActions">
   <button id="advanceRound" class="primary"></button>
   <button id="repeatRound">${T("Odznova","Retry")}</button>
   <button id="toGarage">${T("Gar\xE1\u017E","Garage")}</button>
  </div>
 </section>
 <aside id="tower" hidden>
   <div class="rank"><strong id="racePos"></strong> / 3</div>
   <ol id="standings"></ol>
 </aside>
 <div class="battery" hidden>
   <div class="energy"><span>ERS</span><b id="charge"></b><span id="boostLabel"></span></div>
   <div class="chargeLine"><i></i></div>
   <div class="thermal"><b id="temperature"></b><span id="tyreLife"></span><span id="rain"></span></div>
 </div>
`;function px(i,e,t,n){let s=zt[e],r=i[e];C("#meetings").innerHTML=zt.map((a,o)=>{let l=o===e,c=o>i.length,d=i[o],h=o+1+" \xB7 "+T(...kn[a.venue].name)+(a.back?T(" \xB7 opa\u010Dn\xFD smer"," \xB7 reverse"):"")+(c?T(" \xB7 zamknut\xE9"," \xB7 locked"):Wi(d)?T(" \xB7 \u010Dist\xE9 v\xED\u0165azstvo bez pomoci"," \xB7 clean unassisted win"):"");return`<button data-round="${o}" aria-label="${h}" ${c?"disabled":""}
      aria-pressed="${l}"><b>0${o+1}</b>${d?`<em>${Wi(d)?"\u2605":"+"}${Dr(d.place,d.clean)}</em>`:c?'<svg viewBox="0 0 17 19" aria-hidden="true"><rect x="3" y="8" width="11" height="9"/><path d="M5 8V5a3.5 3.5 0 1 1 7 0v3"/></svg>':"\u2197"}</button>`}).join(""),C("#bank").textContent=Id(i)+" / 42 "+T("b.","pts"),C("#roundKicker").textContent=T("Podujatie ","Round ")+(e+1)+" / 6 \xB7 "+(s.back?T("Opa\u010Dn\xFD smer","Reverse"):T("Z\xE1kladn\xFD smer","Forward"))+" \xB7 "+T("2 kol\xE1","2 laps"),C("#roundTitle").textContent=T(...kn[s.venue].name),C("#temp").textContent=s.air+" \xB0C",C("#water").innerHTML=s.rain.map((a,o)=>`<span><small>${o===0?T("\u0160tart","Grid"):o===1?T("Kolo 2","Lap 2"):T("Cie\u013E","Flag")}</small>
    <b>${Math.round(a*100)}%</b><i style="--level:${a*100}%"></i></span>`).join(""),C('[name=tyre][value="'+t+'"]').checked=!0,C("#aid").checked=n,C("#roundRecord").textContent=r?T("Najlep\u0161ia jazda","Best finish")+" \xB7 P"+r.place+" \xB7 "+It(r.tick)+(Wi(r)?" \u2605":""):T("Brzden\xEDm dob\xEDja\u0161 ERS. S plynom dr\u017E Shift alebo ERS.","Braking charges ERS. Hold Shift or ERS with gas."),Bf(t),zf(n)}function Bf(i){C("#tyreNote").textContent=hS[i]}function zf(i){C("#coachNote").textContent=i?T("Dr\u017E plyn. Pomocn\xEDk brzd\xED a dr\u017E\xED stopu, k\xFDm nezasiahne\u0161.","Hold gas. Assistance brakes and steers until you intervene."):T("Ovl\xE1da\u0161 ka\u017Ed\xFD prejazd. Pred ostrou z\xE1krutou brzdi.","You control every corner. Brake before a tight turn.")}function Gf(i){C("#trophyCounter").textContent=i.length+" / "+zt.length;let e=Na(i);C("#trophyTitle").textContent=tl(i)===zt.length?T("\u010Cierne zlato","Black Gold"):e===3?T("Majster","Champion"):e===2?T("Striebro","Silver"):e===1?T("Bronz","Bronze"):i.length?T("Pokra\u010Dova\u0165","Continue"):T("\u0160ampion\xE1t","Championship")}function uS(i){let e=Na(i);return["",T("Bronzov\xE1 trofej","Bronze trophy"),T("Strieborn\xE1 trofej","Silver trophy"),T("Majster Amber Cupu","Amber Cup champion")][e]}function mx(i,e,t,n,s,r){let{index:a,car:o,assisted:l}=e,c=a===zt.length-1,d=Na(i),h=Id(i);C("#cupTotal").textContent=h+" / 42 "+T("b.","pts"),C("#cupLabel").textContent=T("Podujatie ","Round ")+(a+1)+" / 6 \xB7 "+T(...kn[zt[a].venue].name)+" \xB7 "+(l?T("S pomocou","Assisted"):T("Bez pomoci","Unassisted")),C("#placeTitle").textContent=n?c?uS(i):T(n.place+". miesto","P"+n.place+" finish"):T("\u010Cas vypr\u0161al","Time up"),C("#podium").dataset.medal=c&&n?d:0,C("#award").innerHTML=n?`<span><small>${T("\u010Cas","Time")}</small><b>${It(t.tick)}</b></span>
     <span><small>${T("Poz\xEDcia","Finish")}</small><b>P${n.place}</b></span>
     <span><small>${T("Body","Points")}</small><b>+${Dr(n.place,n.clean)}</b></span>
     <span><small>${T("N\xE1razy","Hits")}</small><b>${t.bumps}</b></span>`:"",C("#cupSummary").textContent=n?ux[o.tyre]+" \xB7 ERS +"+Math.round(o.recovered)+" "+T("b. z brzdenia","pts recovered")+" \xB7 "+T("Opotrebovanie ","Wear ")+Math.round(o.wear)+"%":T("Dr\u017E plyn a vysk\xFA\u0161aj pomocn\xEDka. Do cie\u013Ea treba d\xF4js\u0165 za 4:30.","Hold the gas and try the assists. Cross the line within 4:30."),C("#cupChart").innerHTML=zt.map((p,x)=>`<span class="${x===a?"current":""}"><small>0${x+1}${Wi(i[x])?" \u2605":""}</small><b>${i[x]?"P"+i[x].place:"\u2013"}</b>
      <i style="--level:${i[x]?Dr(i[x].place,i[x].clean)/7*100:0}%"></i></span>`).join("");let u=tl(i),f=u===zt.length?T("V\u0161etk\xFDch \u0161es\u0165 hviezd! V gar\xE1\u017Ei \u010Dak\xE1 lak \u010Cierne zlato.","All six stars! The Black Gold finish is ready in the garage."):d===3?"\u2605 "+u+" / 6 \xB7 "+T("\u010Cist\xE9 v\xED\u0165azstv\xE1 bez pomoci odomkn\xFA zlat\xE9 pruhy.","Win cleanly without assists to unlock gold stripes."):T("Striebro od 25 bodov. Zlato od 35.","Silver from 25 points. Gold from 35.");C("#cupNote").textContent=(r?"":T("Postup ost\xE1va iba v tomto okne. ","Progress is available in this tab only. "))+(n?s?f:T("Lep\u0161\xED v\xFDsledok zost\xE1va v platnosti. ","Better result retained. ")+f:T("Body ost\xE1vaj\xFA rovnak\xE9.","Points unchanged.")),C("#advanceRound").textContent=c||!n?T("Podujatia","Meetings"):T("\u010Eal\u0161ie preteky \u2192","Next race \u2192")}var fS=["79","Saffron","Indigo"];function gx(i,e,t,n){let{car:s}=i,r=[t,...n].map((a,o)=>({driver:a,i:o})).sort((a,o)=>o.driver.d-a.driver.d||a.driver.tick-o.driver.tick);C("#racePos").textContent="P"+_f(t,n),(!t.tick||!i.drawn||t.tick-i.drawn>=8)&&(i.drawn=t.tick,C("#standings").innerHTML=r.map(({driver:a,i:o})=>{let l=a.d-t.d;return`<li data-car="${o}"><i></i><b>${o?fS[o]:T("Ty","You")}</b><em>${o?(l>=0?"+":"\u2212")+Math.round(Math.abs(l))+" m":"#79"}</em></li>`}).join("")),C(".battery").dataset.action=s.cooling?"hot":s.recharging?"charge":s.deploying?"give":s.energy<1?"empty":"",C(".chargeLine i").style.width=s.energy+"%",C("#charge").textContent=Math.round(s.energy)+"%",C("#boostLabel").textContent=s.cooling?T("Chladenie","Cooling"):s.recharging?T("Dob\xEDjanie","Regen"):s.deploying?T("Z\xE1ber","Boost"):s.energy<1?T("Pr\xE1zdne","Empty"):matchMedia("(pointer:coarse)").matches?T("Dr\u017E ERS","Hold ERS"):T("Dr\u017E Shift","Hold Shift"),C("#temperature").textContent=Math.round(s.heat)+" \xB0C",C("#tyreLife").textContent=T("Gumy ","Tyres ")+(100-Math.round(s.wear))+"%",C("#rain").textContent=T("Voda ","Wet ")+Math.round(Qo(i.m,t.d/e.length)*100)+"%"}function pS(){return`<svg viewBox="0 0 160 160" aria-hidden="true">
   <circle cx="80" cy="80" r="77" fill="#141619" stroke="#e1decfcc" stroke-width="1.5"/>
   <circle cx="80" cy="80" r="73" fill="none" stroke="#313236" stroke-width="4"/>
   ${Array.from({length:41},(e,t)=>{let n=214+t*7.26,s=t>=35;return`<g transform="rotate(${n} 80 80)"><path d="M80 9v${t%5?6:11}"
      stroke="${s?"#ff643e":"#f5f2e7"}" stroke-width="${t%5?1.5:3.1}"/>
      ${t%5?"":`<text x="80" y="33" text-anchor="middle" fill="${s?"#ff8250":"#fff9e8"}"
         transform="rotate(${-n} 80 29)">${t/5}</text>`}</g>`}).join("")}
   <path id="needle" d="M79 12h2l3 69h-8z" fill="#ff642d"/>
   <circle cx="80" cy="80" r="30" fill="#24252a" stroke="#42454a"/>
   <text x="80" y="127" font-size="10" text-anchor="middle" fill="#e1c58b">\xD71000</text>
  </svg>`}var xx=`
 <canvas id="spray" aria-hidden="true" hidden></canvas>
 <div id="tach" class="dial">
  <div class="tachFace">${pS()}<b id="gear"></b></div>
  <div class="velocity">
   <em id="speed">000</em><small>km/h</small>
   <div class="pedals"><i id="braking"></i><b id="steering"></b><i id="power"></i></div>
  </div>
 </div>
 <div class="chrono">
   <div class="sectors"><small id="lap"></small><span><i></i><i></i><i></i></span></div>
   <strong id="clock"></strong>
   <div class="compare"><small id="reference"></small><b id="gap"></b></div>
   <small id="delta"></small>
 </div>
 <div id="pace" hidden><span>\u21B1</span><b></b><small></small></div>
`;function Hf(i,e,t,n,s,r){let a=ka(e.speed);C("#needle").setAttribute("transform","rotate("+(214+a.rpm/8e3*290.4)+" 80 80)"),C("#gear").textContent=a.gear,C("#tach").classList.toggle("rev",a.rpm>7170),C("#power").classList.toggle("on",!!(t&1)&&!(t&2)),C("#braking").classList.toggle("on",!!(t&2)),C("#steering").style.setProperty("--pos",50+44*e.steer+"%"),C("#speed").textContent=String(Math.round(e.speed*3.6)).padStart(3,"0");let o=r?r.index%3:Math.min(i.quay?17:5,e.splits.length)%3;C(".sectors span").className="s"+o;let l=C("#pace");if(!n.advice||!s||r||e.speed<12){l.hidden=!0;return}let c;for(let d=12;d<98;d+=3){let h=xe(i,e.d+d).k,u=Math.sqrt(26/Math.max(1e-5,Math.abs(h))),f=Math.max(0,(e.speed**2-u**2)/37);if(u<e.speed-2.2&&d<f+24){c={side:h>0?1:-1,d,top:u,brake:d<f+8};break}}l.hidden=!c,c&&(l.classList.toggle("slow",c.brake),C("#pace span").textContent=c.side===1?"\u21B1":"\u21B0",C("#pace b").textContent=c.brake?T("Brzdi","Brake"):T("Uber","Lift"),C("#pace small").textContent=Math.round(c.d/5)*5+" m")}function yx(i,e,t,n){let s=C("#spray");if(s.hidden=i<.23||!n,s.hidden)return;let r=Math.min(1060,Math.max(s.clientWidth,1)),a=Math.round(s.clientHeight*r/Math.max(1,s.clientWidth));(s.width!==r||s.height!==a)&&(s.width=r,s.height=a);let o=s.getContext("2d");o.clearRect(0,0,r,a);let l=t?0:e.tick/60,c=h=>h-Math.floor(h);o.lineWidth=1,o.strokeStyle="rgba(233,247,255,"+(.065+i*.152)+")",o.beginPath();let d=t?22:142;for(let h=0;h<d*i;h++){let u=c(h*.41714+Math.cos(h*197)*.16),f=c(h*.81932+Math.sin(h*31.4)*.123+l*(1.3+h%13*.053)),p=u*r,x=f*a,g=t?2.45:(7+e.speed*.21)*(1+h%6*.11);o.moveTo(p,x),o.lineTo(p+(u-.5)*g*.97,x+g)}o.stroke()}var vx=`
 <details id="analysis">
  <summary>${T("D\xE1ta z oboch k\xF4l","Compare the laps")}</summary>
  <canvas width="840" height="196" id="plot" aria-label="${T("R\xFDchlos\u0165 pod\u013Ea polohy na trati","Speed by position on track")}"></canvas>
  <label><span id="metres"></span>
    <input type="range" id="sampleAt" min="0" max="1000" value="560"
      aria-label="${T("Poloha na trati","Position on track")}"></label>
  <div id="readout"></div>
 </details>
`;function bx(i,e){let t=za(i,e),n=C("#sampleAt"),s=C("#plot"),r=s.getContext("2d"),a=s.width,o=s.height,l=["#ffbd50","#79ede4"],c=u=>u&2?T("brzda","brake"):u&1?T("plyn","gas"):T("vo\u013Enobeh","coast"),d=[0,1].map(u=>{let f=new Path2D;for(let p=0;p<=600;p++){let x=js(t,(u+p/600)*i.length),g=2+(a-4)*p/600,m=o-5-t.speed[x]/62*(o-15);f.lineTo(g,m)}return f});function h(){let u=+n.value/1e3;r.clearRect(0,0,a,o),r.fillStyle="#14171b",r.fillRect(0,0,a,o),r.fillStyle="#474c53";for(let x=1;x<3;x++)r.fillRect(x*a/3,0,2,o);for(let x=0;x<5;x++)r.fillRect(0,Math.round(o*x/5),a,1);let f=[],p=d.map((x,g)=>{r.lineWidth=3.6,r.strokeStyle=l[g],r.setLineDash(g?[12,6]:[]),r.stroke(x);let m=js(t,(g+u)*i.length);f.push(m-(g?t.finish.splits[2]:0));let b=Math.round(t.speed[m]*3.6);return`<span><small>${T("Kolo","Lap")} ${g+1} \xB7 ${c(t.keys[Math.min(t.finish.tick-1,m)])}</small>
       <b style="color:${l[g]}">${b} km/h</b></span>`});r.fillStyle="#fff",r.fillRect(u*(a-3),0,3,o),C("#metres").textContent=Math.round(u*i.length)+" m",n.setAttribute("aria-valuetext",C("#metres").textContent),C("#readout").innerHTML=p.join("")+`<span><small>\u0394 ${T("kolo 2","lap 2")}</small><b>${Ts(f[1]-f[0])} s</b></span>`}n.oninput=h,s.onclick=u=>{n.value=Math.round(1e3*(u.clientX-s.getBoundingClientRect().left)/s.clientWidth),h()},h()}var _x=`
<header class="row mast">
 <h1><svg viewBox="0 0 38 26" aria-hidden="true"><path fill="#f95328" d="M0 26 12 0h8L8 26zm13 0L25 0h8L21 26z"/><path fill="#ffc141" d="m26 26 6-14h6l-6 14z"/></svg>AMBER <b>CIRCUIT</b></h1>
 ${Jg}
 <div class="trackSwitch">
  <button id="prev" aria-label="${T("Predo\u0161l\xE1 tra\u0165","Previous track")}">\u2039</button>
  <select id="track" aria-label="${T("Tra\u0165","Course")}">${kn.map((i,e)=>'<option value="'+e+'">0'+(e+1)+" \xB7 "+T(...i.name)+"</option>").join("")}</select>
  <button id="next" aria-label="${T("\u010Eal\u0161ia tra\u0165","Next track")}">\u203A</button>
 </div>
 <div class="trackTools">
  <button id="viewMode"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19V9l3-4h12l3 4v10h-3v-2H6v2ZM3 10h18M6 13h2m8 0h2"/></svg><span></span></button>
  <button id="camera" aria-pressed="false" aria-label="${T("Stabiln\xE1 kamera","Steady camera")}" title="${T("Stabiln\xE1 kamera \xB7 bez otrasov a n\xE1klonu","Steady camera \xB7 no shake or roll")}">
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h4l2-3h8l2 3h4v13H2zm14 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0"/></svg><span>${T("Stabiln\xE1 kamera","Steady camera")}</span>
  </button>
  <button id="sound" aria-pressed="false" aria-label="${T("Zvuk motora","Engine audio")}" title="${T("Zvuk motora","Engine audio")}">
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="off" d="m16 9 6 6m-6 0 6-6"/><path class="on" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg>
  </button>
 </div>
</header>
<section class="game">
 <canvas id="view" aria-label="${T("Poh\u013Ead na pretek\xE1rsku tra\u0165","Race track view")}"></canvas>

 ${xx}
 <div id="coach"><span id="cue"></span><b id="target"></b></div>
 ${Vg}
 ${fx}
 ${ex}
 <canvas id="map" width="360" height="320" aria-label="${T("Mapa trate","Track map")}"></canvas>
 <div id="signal" role="status"></div>
 <output id="event" aria-live="off"></output>
 <div id="grid">
  <div class="raceIntro">
   <small><i></i>${T("\u010Casovka","Time trial")} <b id="number"></b> / 03</small>
   <h2 id="courseName"></h2>
   <p><b id="distance"></b> <span id="best"></span></p>
  </div>
  <div class="raceActions">
   <button id="go" class="primary"><span class="flag"></span>${T("\u0160tart","Race")}</button>
   <button id="practice">${T("Tr\xE9ning","Practice")}</button>
   <button id="demo" aria-label="${T("Uk\xE1\u017Ekov\xE1 jazda","Demo drive")}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L20 12 7 20Z"/></svg>${T("Uk\xE1\u017Eka","Demo")}
   </button>
  </div>
  <button id="career">${$d}
   <span><small>AMBER CUP</small><strong id="trophyTitle"></strong></span>
   <em id="trophyCounter"></em><b>\u2192</b>
  </button>
  ${Zg}
 </div>
 <div id="look">
  <button id="spin" aria-label="${T("Oto\u010Di\u0165 poh\u013Ead na auto","Rotate showroom camera")}" title="${T("Oto\u010Di\u0165 poh\u013Ead na auto","Rotate showroom camera")}">
    <svg viewBox="0 0 30 24" aria-hidden="true"><path d="M11 5q16-2 17 6T5 18Q-1 16 3 10M5 5h6v6"/></svg>
    A79 <b>GT</b>
  </button>
  <button id="paint" disabled><i></i><span></span></button>
 </div>
 <div class="drive row">
  <button id="pause" hidden></button>
  <button id="reset" hidden>\u21BA ${T("Odznova","Restart")}</button>
  <button id="leave" hidden>${T("Do menu","Exit run")}</button>
 </div>
 <section id="finish" class="sheet" hidden aria-labelledby="time">
  <small id="label"></small><h2 id="time"></h2><p id="stat"></p>
  <small id="versus"></small><div id="splits"></div>
  ${vx}
  <p id="verification" role="status"></p><div class="row podActions"><button class="primary" id="again">${T("\u010Eal\u0161ia jazda","Drive again")} \u2197</button>
  <button id="retrain">${T("Tr\xE9ning","Practice")}</button><button id="garage">${T("Trate","Tracks")}</button></div>
 </section>
 <div class="progress"><div></div></div>
</section>
${tx}
<section class="touch">
 <button data-key="left" aria-label="${T("V\u013Eavo","Left")}">\u25C0</button>
 <button data-key="right" aria-label="${T("Vpravo","Right")}">\u25B6</button>
 <button data-key="boost" hidden>ERS</button>
 <button data-key="brake">${T("Brzda","Brake")}</button>
 <button data-key="gas">${T("Plyn","Gas")}</button>
</section>
<div class="pit">
 <div class="actions">
  <div class="keys">
   <div><kbd id="display-gas">W</kbd>${T("Plyn","Gas")}</div><div><kbd id="display-brake">S</kbd>${T("Brzda","Brake")}</div>
   <div><kbd id="display-left">A</kbd><kbd id="display-right">D</kbd>${T("Riadenie","Steer")}</div>
   <div><kbd>P</kbd>${T("Pauza","Pause")}</div>
  </div>
  <span id="pad" hidden>${T("Ovl\xE1da\u010D pripojen\xFD","Gamepad connected")}</span>
  <p id="tip">${T("V z\xE1krute uber plyn. \u017Dlt\xE9 \u0161\xEDpky ti daj\xFA turbo.","Lift off for corners. Yellow chevrons trigger turbo.")}</p>
 </div>
</div>
<footer>
 <details id="keySettings"><summary>${T("Ovl\xE1danie a nastavenia","Controls and settings")}</summary>
  <div class="rules">
   <div class="setup">
   <label>${T("Kvalita grafiky","Graphics quality")}<select id="graphics">
    <option value="auto">${T("Automatick\xE1","Auto")}</option>
    <option value="high">${T("Vysok\xE1","High")}</option>
    <option value="low">${T("\xDAsporn\xE1","Economy")}</option>
   </select></label>
   <label>${T("Poh\u013Ead","View")}<select id="perspective">
    <option value="chase">${T("Za autom","Chase")}</option>
    <option value="far">${T("Vzdialen\xFD","Wide")}</option>
    <option value="hood">${T("Kapota","Hood")}</option>
    <option value="cabin">${T("Kokpit A79","A79 cockpit")}</option>
   </select></label>
   <label>${T("Zorn\xE9 pole","Field of view")} <b id="degrees"></b><input type="range" min="46" max="68" id="fov"></label>
   <label>${T("Hlasitos\u0165","Volume")} <b id="loud"></b><input type="range" min="0" max="100" step="5" id="volume"></label>
   <label><input id="advice" type="checkbox"> ${T("Pokyny do z\xE1krut","Corner cues")}</label>
   </div>
   <div class="renderChoice">
    <button id="overhead" aria-pressed="false" aria-describedby="viewNote">${T("Poh\u013Ead zhora \xB7 2D","Top-down view \xB7 2D")}</button>
    <p id="viewNote" role="status"></p>
   </div>
   <p>${T("\u0160\xEDpky hore a dole ovl\xE1daj\xFA plyn a brzdu, do str\xE1n zat\xE1\u010Da\u0161. P zastav\xED \u010Das, R re\u0161tartuje. Vodiace aut\xE1 nemaj\xFA kol\xEDzie. Tla\u010Didlom s fotoapar\xE1tom vypne\u0161 n\xE1klon a zmenu zorn\xE9ho po\u013Ea pri zr\xFDchlen\xED.","Use up and down to accelerate and brake, left and right to steer. P pauses and R restarts. Pacer cars are non-contact. The camera button suppresses roll, shake and speed-related changes in field of view.")}</p>
   <p>${T("Tr\xE9ning obnov\xED jazdu tr\xE9nera pri prejazde medzi\u010Dasom. \u0160\xEDpky na trati znamenaj\xFA plyn, koso\u0161tvorce vo\u013Enobeh, dve prie\u010Dky brzdenie. \xDAsek spust\xED\u0161 plynom. Z\xE1porn\xFD rozdiel znamen\xE1 n\xE1skok.","Practice restores the coach\u2019s exact car state at a timing gate. Arrows mark throttle, diamonds mark lift and double bars mark braking. Start with the gas pedal. A negative gap means you are ahead.")}</p>
   <p>${T("V Amber Cupe dr\u017E s plynom Shift, ERS alebo tla\u010Didlo X na gamepade. Brzden\xEDm dob\xEDja\u0161 energiu. Pri 106 \xB0C mus\xED syst\xE9m vychladn\xFA\u0165 na 87 \xB0C. Nov\xE9 laky z\xEDska\u0161 po 2, 4 a 6 pretekoch a za zlato. Na rovinke sa zaves za s\xFApera. V jeho z\xE1vetr\xED zr\xFDchli\u0161. Z\xEDskaj hviezdu za \u010Dist\xE9 v\xED\u0165azstvo bez pomoci v ka\u017Edom podujat\xED a odomkni lak \u010Cierne zlato.","In Amber Cup hold Shift, ERS or gamepad X with gas. Braking recovers charge. At 106 \xB0C deployment stops until the system cools to 87 \xB0C. New paint finishes unlock after 2, 4 and 6 races and for gold. Draft behind a rival on straights for extra acceleration. Earn a star for a clean, unassisted win at every meeting to unlock the Black Gold finish.")}</p>
   ${Qg}
   <div class="bindings">${[["gas","Plyn","Gas"],["brake","Brzda","Brake"],["left","V\u013Eavo","Left"],["right","Vpravo","Right"]].map(([i,e,t])=>"<label>"+T(e,t)+'<button data-binding="'+i+'"></button></label>').join("")}<button id="preset">${T("Obnovi\u0165 WASD","Reset WASD")}</button></div>
   <p role="status" id="bindingNote"></p>
   <p>${T("\u0160tandardn\xFD gamepad pou\u017E\xEDva \u013Eav\xFA p\xE1\u010Dku, RT alebo A pre plyn, LT alebo B pre brzdu a tla\u010Didlo Menu pre pauzu.","On a standard gamepad use the left stick, RT or A to accelerate, LT or B to brake, and Menu to pause.")}</p>
  </div>
 </details>
 <details id="replayFiles"><summary>${T("Z\xE1znam jazdy","Replay files")}</summary>
  <div class="row"><button id="import">${T("Na\u010D\xEDta\u0165 z\xE1znam","Load ghost")}</button><button id="save" disabled>${T("Stiahnu\u0165 jazdu","Export run")}</button>
  <input type="file" id="file" hidden accept=".json,application/json"><span id="personal"></span></div>
 </details>
</footer>`;var ul=["chase","far","hood","cabin"],mS=[T("Za autom","Chase"),T("Vzdialen\xFD","Wide"),T("Kapota","Hood"),T("Kokpit A79","A79 cockpit")],Mx=[T("Jant\xE1r","Amber"),T("Karm\xEDn","Carmine"),T("Tyrkys","Lagoon"),T("Indigo","Indigo"),T("Tit\xE1n","Titanium"),T("\u010Cierne zlato","Black Gold")];function Sx(i,e){let t=Rn(i);return e.includes(t)?t:e[0]}function Vf(i,e,t,n){let s=Rn(i,e);return Number.isInteger(s)&&s>=t&&s<=n?s:e}function wx(i){return{graphics:Sx("amber.quality",["auto","high","low"]),view:Sx("amber.view",ul),fov:Vf("amber.fov",53,46,68),volume:Vf("amber.volume",70,0,100),advice:Rn("amber.advice",!0)!==!1,angle:0,paint:Vf("amber.paint",0,0,Wf(i)-1)}}function Wf(i){return 1+Math.floor(i.length/2)+ +(Na(i)===3)+ +(tl(i)===zt.length)}function Yd(i,e){let t=Wf(e);C("#paint").disabled=t<2;let n=e.length<zt.length?2*(1+Math.floor(e.length/2)):T("zlato","gold"),s=t===1?T("Nov\xFD lak po 2 pretekoch","New paint after 2 races"):T("Zmeni\u0165 lak","Change paint")+" \xB7 "+Mx[i.paint%t]+" \xB7 "+(i.paint+1)+" / "+t+(t<5?T(" \xB7 \u010Fal\u0161\xED po "," \xB7 next at ")+n:t===5?T(" \xB7 \u0161es\u0165 \u010Dist\xFDch v\xED\u0165azstiev bez pomoci"," \xB7 six clean unassisted wins"):"");C("#paint").title=s,C("#paint").setAttribute("aria-label",s),C("#paint span").textContent=Mx[i.paint],C("#paint i").style.background="#"+Vs[i.paint].toString(16).padStart(6,"0")}function Tx(i,e,t,n,s){function r(o){i.view=o,C("#perspective").value=o;let l=mS[ul.indexOf(o)];C("#viewMode span").textContent=l,C("#viewMode").title=T("Zmeni\u0165 poh\u013Ead","Cycle view")+" \xB7 "+l,C("#viewMode").setAttribute("aria-label",C("#viewMode").title)}function a(o){r(o),gn("amber.view",i.view),t()}C("#graphics").value=i.graphics,C("#graphics").onchange=o=>{i.graphics=o.target.value,gn("amber.quality",i.graphics),n()},C("#perspective").onchange=o=>a(o.target.value),C("#viewMode").onclick=()=>a(ul[(ul.indexOf(i.view)+1)%ul.length]),r(i.view);for(let[o,l,c]of[["volume","loud","%"],["fov","degrees","\xB0"]]){let d=C("#"+o);d.value=i[o],C("#"+l).textContent=i[o]+c,d.oninput=()=>{i[o]=+d.value,C("#"+l).textContent=i[o]+c,o==="volume"?s():t()},d.onchange=()=>gn("amber."+o,i[o])}return C("#advice").checked=i.advice,C("#advice").onchange=o=>{i.advice=o.target.checked,gn("amber.advice",i.advice),t()},C("#spin").onclick=()=>{i.angle=(i.angle+1)%4,t()},C("#paint").onclick=()=>{i.paint=(i.paint+1)%Wf(e);let o=gn("amber.paint",i.paint);Yd(i,e),o||mi(T("Lak ost\xE1va iba v tomto okne.","Paint finish lasts for this tab.")),t()},Yd(i,e),r}var fn=W0(Rn("amber.cup",[])),ji=wx(fn),Yf=new URLSearchParams(location.search).get("view")==="2d";C("#revs").hidden=!1;C("#warming").textContent=T("Pr\xEDprava trate","Preparing the track");C("#warm").value=1;Yf||await gf(i=>C("#warm").value=i+1);var Xf=!Yf,qf="",fl=T("Kokpit sa nena\u010D\xEDtal. Zapnut\xFD je poh\u013Ead z kapoty.","Cockpit unavailable. Using the hood camera.");C("#app").innerHTML=_x;document.body.classList.toggle("embed",window.parent!==window);var Es=Ug(C("#view"),Yf,(i,e,t)=>{C("#app").dataset.renderer=i?"2d":"3d",C("#overhead").setAttribute("aria-pressed",String(i)),t.setAttribute("aria-label",i?T("Tra\u0165 zhora \xB7 tvoje auto je oran\u017Eov\xE9","Top-down circuit \xB7 your car is orange"):T("Poh\u013Ead na pretek\xE1rsku tra\u0165","Race track view"));let n=T("V 2D vid\xED\u0161 tra\u0165 zhora. Oran\u017Eov\xE9 auto riadi\u0161 ty, tyrkysov\xE9 ukazuje porovn\xE1vaciu jazdu. Ovl\xE1danie aj meranie \u010Dasu zost\xE1vaj\xFA rovnak\xE9.","In 2D you look down on the track. Drive the orange car. A cyan ghost shows the reference run. Timing and controls stay the same."),s=e==="lost"?T("3D zobrazenie sa preru\u0161ilo. Hra pokra\u010Duje v 2D.","The 3D view was lost. The game switched to 2D."):e==="unavailable"?T("WebGL 2 je nedostupn\xE9.","WebGL 2 is unavailable."):"";qf=[s,n].filter(Boolean).join(" "),C("#viewNote").textContent=qf,i&&(C("#app").dataset.cabin="false"),e==="lost"?mi(s):e!=="settings"&&C("#app").dataset.state&&mi(s||(i?T("Poh\u013Ead zhora \xB7 2D","Top-down view \xB7 2D"):T("Zobrazenie trate \xB7 3D","Track view \xB7 3D"))),C("#app").dataset.state==="idle"&&(C("#tip").textContent=Fx())},ji);C("#overhead").onclick=()=>{Es.toggle(),C("#app").dataset.renderer==="3d"&&!Xf&&gf().then(()=>{Xf=!0,Es.revise(),Ii()}),Ii()};var fi=zg({onPause:i=>{if(!i&&bt){if(Be==="night")return Dx();if(Be==="night-result"||Be==="armed")return eh()}if(!i&&(Be==="cup"||Be==="podium"))return Cx();(!i||Be==="run")&&vl()},onStart:()=>{Be==="armed"&&(ct||Ct||bt)?(Be="run",qa=performance.now(),Qi()):(Be==="idle"||Be==="armed")&&Ji()},onReset:Bx,onPlan:kx}),zr=fi.key,ui=Rn("amber.steady",matchMedia("(prefers-reduced-motion: reduce)").matches)===!0;C("#app").dataset.steady=String(ui);C("#camera").setAttribute("aria-pressed",String(ui));C("#camera").onclick=()=>{ui=!ui,C("#app").dataset.steady=String(ui),gn("amber.steady",ui),C("#camera").setAttribute("aria-pressed",String(ui)),Ii(),mi(ui?T("Stabiln\xE1 kamera","Steady camera"):T("Dynamick\xE1 kamera","Dynamic camera"))};var pl=kn.map(()=>[]),Pi,yl,ct=null,Ki=0,jd="",De,Ue,Xn,Zs,hi,As,Js,Be="idle",Dn=!1,gl=0,Xa=0,Va=0,qa=0,Kd=!0,Wa={enabled:!1};function Ax(){return bt?bt.sky.rain:Ct?Qo(Ct.m,Ue.d/De.length):Be==="cup"?zt[Zi].rain[0]:0}function Jd(){Wa.engine?.update(Ue,Ki,Be==="run"&&Wa.enabled?ji.volume/100:0,Ax(),bt,C("#app").dataset.cabin==="true",ui)}function gS(i){if(i)try{Wa.engine??=dg(),Wa.engine.wake()}catch{mi(T("Zvuk sa nepodarilo spusti\u0165","Audio unavailable"));return}Wa.enabled=i,C("#sound").setAttribute("aria-pressed",String(i)),Jd()}C("#sound").onclick=()=>gS(!Wa.enabled);C("#app").addEventListener("click",i=>{!i.detail||!bt||i.target.closest?.("#pause,#camera,#sound,#viewMode")?.blur()});var Zi=Math.min(fn.length,zt.length-1),Zd=zt.map((i,e)=>fn[e]?.tyre??xf(i)),xl=Rn("amber.assist",!0)!==!1,Ct=null,$f=!1,Ex=()=>!!Ct||Be==="cup";function Qd(i){if(!Number.isInteger(i)||!zt[i]||i>fn.length)return;fi.release(),Zi=i;let e=zt[i];px(fn,i,Zd[i],xl),Qs(e.venue,void 0,e),C("#meet").scrollTop=0,C("#meetings [aria-pressed=true]").focus({preventScroll:!0})}function Rx(){fi.release(),Ji(!0,!1,null,Zi),document.activeElement instanceof HTMLElement&&document.activeElement.blur()}function Cx(){fi.release(),Qs(De.id),C("#career").focus({preventScroll:!0})}function xS(){let i=q0(De,Ue,Xn,Ct.car.tyre,Ct.assisted),e=fn.length,t=i&&X0(fn,Zi,i),n=!t||gn("amber.cup",fn);Be="podium",Gf(fn),Yd(ji,fn),mx(fn,Ct,Ue,i,t,n),fn.length!==e&&!(fn.length%2)&&fn.length<6&&(C("#cupNote").textContent=T("V gar\xE1\u017Ei \u010Dak\xE1 nov\xFD lak. ","New paint unlocked in the garage. ")+C("#cupNote").textContent),Qi(),C("#podium").scrollTop=0,C("#advanceRound").focus({preventScroll:!0})}function yS(i){let e=Ue.splits.length,t=i|(zr("boost")?Xi:0);Ki=Ct.assisted?G0(De,Ue,t):t,bf(De,Ct.m,Ue,Ct.car,Ki,Xn);for(let n of Ct.rivals)V0(De,Ct.m,n);Ue.splits.length!==e&&(Xa=Ue.tick,C("#delta").textContent=Ha(e)+" \xB7 "+It(Ue.tick)),Ue.end&&xS()}C("#career").onclick=()=>Qd(Math.min(fn.length,zt.length-1));C("#closeCup").onclick=C("#toGarage").onclick=Cx;C("#enterCup").onclick=C("#repeatRound").onclick=Rx;C("#advanceRound").onclick=()=>Qd(Ue.end==="finish"&&Zi+1<zt.length?Zi+1:Zi);C("#meetings").onclick=i=>{let e=i.target.closest("button[data-round]");e&&!e.disabled&&Qd(+e.dataset.round)};C(".compound").onchange=i=>{i.target.name==="tyre"&&(Zd[Zi]=+i.target.value,Bf(Zd[Zi]))};C("#aid").onchange=i=>{xl=i.target.checked,gn("amber.assist",xl),zf(xl)};Gf(fn);var jf=nx(),bt=null,Px=0,Ix=ji.view;function eh(i=null){fi.release(),bt||(Px=De?.id??0,Ix=ji.view,Rn("amber.view",null)||Hx("cabin"),$f=!1,De=$0(),Es.build(De),zx()),Lx("night"),ox(jf),!i&&!Zf&&(Kf(),C(".specContent").scrollTop=0,C('[data-choice="sky"][aria-pressed=true]').focus({preventScroll:!0}))}function Kf(){window.parent===window&&window.scrollTo({top:0,behavior:"instant"})}function Lx(i){gl++,Ct=ct=hi=As=null,bt=J0(De,jf),Ue=bt.cars[0].driver,Xn=bt.cars.slice(1).map(e=>e.driver),Va=Xa=Ki=0,Dn=!1,Be=i,C("#app").dataset.practice="false",C("#app").dataset.section="",C("#finish").hidden=C("#academy").hidden=C("#report").hidden=!0,C("#keySettings").open=C("#replayFiles").open=!1,C("#save").disabled=!0,C("#event").textContent=C("#delta").textContent="",Es.showLine([]),qa=performance.now(),Qi(),Ii()}function Nx(){fi.release(),Lx("armed"),Kf(),document.activeElement instanceof HTMLElement&&document.activeElement.blur()}function Dx(){fi.release(),bt=null,Rn("amber.view",null)||Hx(Ix),Qs(Px),C("#endurance").focus({preventScroll:!0})}function kx(i){return!bt||!["armed","run","pause"].includes(Be)?!1:(og(bt,i)&&Of(bt,Be),!0)}function vS(i){cg(bt,i|(zr("boost")?Xi:0)),Ki=bt.cars[0].input,Ue.end&&(fi.release(),Be="night-result",hx(bt),Qi(),C("#nightReport").scrollTop=0,Kf(),C("#againNight").focus({preventScroll:!0}))}var Ux=()=>"amber.1."+De.id;function bS(){let i=Rn(Ux(),null);if(i?.track===De.id)try{return{inputs:i.inputs,result:sh(De.id,i.inputs)}}catch{}return null}function Qs(i,e,t=null){let n=!!t?.back;(!De||De.quay||i!==De.id||$f!==n)&&($f=n,De=n?z0(t):Ya(i),Es.build(De),Pi=za(De),C("#track").value=i,zx()),Zs=t?null:bS(),As=e||Zs,yl=As?za(De,As.inputs):Pi,jd=e?T("Stopa","Ghost"):Zs?T("Rekord","Best"):T("Tr\xE9ner","Coach"),C("#distance").textContent="2 \xD7 "+Math.round(De.length)+" m",C("#number").textContent="0"+(De.id+1),C("#courseName").textContent=T(...kn[De.id].name),C("#best").textContent=T("Rekord","Personal best")+"  "+(Zs?It(Zs.result.tick):"\u2014"),C("#personal").textContent=As?(e?T("Na\u010D\xEDtan\xE1 stopa","Imported ghost"):T("Vlastn\xE1 stopa","Best ghost"))+" \xB7 "+It(As.result.tick):T("Stopu z\xEDska\u0161 po prvej jazde.","Finish a run to set a ghost."),Ji(!1,!1,null,null,!!t)}function Ji(i=!0,e=!1,t=null,n=null,s=!1){Ct=n===null?null:{index:n,m:zt[n],car:el(Zd[n]),rivals:H0(zt[n]),assisted:xl},gl++,Dn=e,Ki=0,ct=t===null?null:{...Cf(Pi,t),index:t},Es.showLine(ct?Hg(Pi,t):[]),Ue=ct?structuredClone(ct.entry):ni(),Ct?Xn=Ct.rivals.map(r=>r.driver):(Xn=[ni(-3.4),ni(3.4)],Xn[0].d=6.2,Xn[1].d=9),hi=ct?structuredClone(ct.entry):As&&!Dn&&!Ct?ni():null,Js="",Xa=0,Va=0,Be=s?"cup":ct||Ct?"armed":i?"run":"idle",qa=performance.now(),(i||s)&&(C("#keySettings").open=!1,C("#replayFiles").open=!1),C("#finish").hidden=C("#academy").hidden=C("#report").hidden=!0,C("#reference").textContent=ct?T("Tr\xE9ner","Coach"):jd,C("#app").dataset.practice=String(!!ct),C("#app").dataset.section=ct?String(ct.index):"",C("#save").disabled=!0,C("#event").textContent="",C("#delta").textContent="",Qi(),Ii()}function Fx(){return C("#app").dataset.renderer==="2d"?T("Poh\u013Ead zhora. Riadi\u0161 oran\u017Eov\xE9 auto. \u017Dlt\xE9 \u0161\xEDpky ti daj\xFA turbo.","Top-down view. Drive the orange car. Yellow chevrons trigger turbo."):T("V z\xE1krute uber plyn. \u017Dlt\xE9 \u0161\xEDpky ti daj\xFA turbo.","Lift off for corners. Yellow chevrons trigger turbo.")}function Qi(){let i=Be==="run"||Be==="pause",e=Be==="idle",t=Be==="armed",n=Ex(),s=i||t;C("#app").dataset.racing=String(s),C("#app").dataset.cup=String(n),C("#meet").hidden=Be!=="cup",C("#podium").hidden=Be!=="podium",C("#look").hidden=!e,C("#tower").hidden=C(".battery").hidden=!(Ct&&s),C('[data-key="boost"]').hidden=!((Ct||bt)&&s),C("#leave").textContent=n?T("Podujatia","Meetings"):T("Do menu","Exit run"),C("#career").hidden=!e,C("#grid").hidden=!e&&!(Dn&&Be==="run"),C("#app").dataset.demo=String(Dn),C("#leave").hidden=!(Be==="pause"||t),C("#demo").disabled=!e,C("#practice").hidden=!e,C("#coach").hidden=!ct||Be!=="run",C(".compare").hidden=Dn||n||!!bt,C("#tip").textContent=n?T("ERS alebo Shift + plyn. Brzden\xEDm dob\xEDja\u0161, pri 106 \xB0C mus\xED ERS vychladn\xFA\u0165.","Hold ERS or Shift with gas. Brake to recharge. Cool down at 106 \xB0C."):ct?T("\u0160\xEDpky znamenaj\xFA plyn, koso\u0161tvorec vo\u013Enobeh a dve prie\u010Dky brzdenie.","Arrows mean gas, diamonds mean lift, double bars mean brake."):Be==="academy"?T("\u010Cas \xFAseku sa spust\xED a\u017E po stla\u010Den\xED plynu.","The sector clock starts when you press the throttle."):e?Fx():T("Z\xE1porn\xFD rozdiel znamen\xE1 n\xE1skok.","A negative gap means you\u2019re ahead."),C("#go").hidden=i,C("#demo").hidden=i,C("#pause").hidden=!i,C("#reset").hidden=Be!=="pause",C("#pause").textContent=Be==="pause"?"\u25B6 "+T("Pokra\u010Dova\u0165","Resume"):"\u2161 "+T("Pauza","Pause"),C("#signal").textContent=Be==="pause"?T("PAUZA","PAUSED"):Be==="run"&&Dn?T("UK\xC1\u017DKOV\xC1 JAZDA","DEMO DRIVE"):"",C("#import").disabled=i||n,C("#track").disabled=n||i&&!Dn&&Be!=="pause",C("#prev").disabled=C("#next").disabled=C("#track").disabled;for(let r of["gas","brake","left","right","boost"]){let a=C('[data-key="'+r+'"]');a.disabled=!(i||t)}t&&(C("#signal").textContent=T("Dr\u017E plyn a vy\u0161tartuj","Hold gas to start")),Dn&&i?(C("#go").hidden=!1,C("#go").textContent="\u25B6 "+T("Jazdi\u0165","Drive")):C("#go").innerHTML='<span class="flag"></span>'+T("\u0160tart","Race"),C("#app").dataset.state=Be,lx(Be,bt),Be!=="run"&&(C("#event").textContent="",C("#pace").hidden=!0),Jd()}function vl(){(Be==="run"||Be==="pause")&&(Be=Be==="run"?"pause":"run",Qi(),Ii(),Va=0,qa=performance.now())}C("#track").onchange=i=>Qs(+i.target.value);function Ox(){Ji(!1,!1),Be="armed",Qi(),Ii(),C("#keySettings").open=!1,C("#replayFiles").open=!1,document.activeElement instanceof HTMLElement&&document.activeElement.blur()}C("#go").onclick=C("#again").onclick=Ox;C("#garage").onclick=C("#leave").onclick=()=>{if(fi.release(),bt)return eh();if(Ct)return Qd(Zi);Ji(!1,!1),C("#go").focus({preventScroll:!0})};C("#prev").onclick=()=>Qs((De.id+kn.length-1)%kn.length);C("#next").onclick=()=>Qs((De.id+1)%kn.length);C("#demo").onclick=()=>Ji(!0,!0);C("#pause").onclick=vl;C("#reset").onclick=Bx;function Bx(){if(bt)return Be==="night"?void 0:Nx();if(Be!=="cup"){if(Ct)return Rx();if(ct)return th(ct.index);Be!=="academy"&&(zr("gas")?Ji():Ox())}}function _S(){fi.release(),Ji(!1,!1),Be="academy",C("#sectors").innerHTML=Wg(Pi,pl[De.id]),C("#academy").hidden=!1,Qi(),C("#sectors button").focus({preventScroll:!0})}function th(i){fi.release(),Ji(!0,!1,i),document.activeElement instanceof HTMLElement&&document.activeElement.blur()}C("#practice").onclick=C("#change").onclick=C("#retrain").onclick=_S;C("#sectors").onclick=i=>{let e=i.target.closest("button[data-section]");e&&th(+e.dataset.section)};C("#back").onclick=C("#out").onclick=()=>{Ji(!1,!1),C("#practice").focus({preventScroll:!0})};C("#redo").onclick=()=>th(ct.index);C("#nextSector").onclick=()=>th((ct.index+1)%Pi.entries.length);function MS(){Be="report";let{entry:i,index:e,ticks:t}=ct,n=Ue.tick-i.tick,s=n-t,r=Ue.splits.length===e+1,a=pl[De.id][e];r&&(!a||n<a)&&(pl[De.id][e]=n),Qi(),C("#runLabel").textContent=T("Tr\xE9ning","Practice")+" / "+Ha(e),C("#runTime").textContent=r?It(n):T("\u010Cas vypr\u0161al","Time up"),C("#sectorStat").textContent=T("N\xE1razy ","Impacts ")+(Ue.bumps-i.bumps)+" \xB7 "+T("V\xFDjazd ","Exit ")+Math.round(Ue.speed*3.6)+" km/h",C("#splitSheet").innerHTML=`<div>${T("Tr\xE9ner","Coach")}<b>${It(t)}</b></div><div>${T("Rozdiel","Gap")}<b class="${hl(s)}">${r?Ts(s):"\u2014"}</b></div><div>${T("Najlep\u0161\xED \u010Das","Session best")}<b>${pl[De.id][e]?It(pl[De.id][e]):"\u2014"}</b></div>`,C("#report").hidden=!1,C("#redo").focus({preventScroll:!0})}addEventListener("blur",()=>{Be==="run"&&vl()});document.addEventListener("visibilitychange",()=>{document.hidden&&Be==="run"&&vl()});C("#import").onclick=()=>C("#file").click();C("#file").onchange=async i=>{let e=i.target.files[0];if(i.target.value="",!(!e||bt||Ex()||Be==="run"))try{if(e.size>32768)throw Error();let{track:t,inputs:n}=JSON.parse(await e.text()),s=sh(t,n);Qs(t,{inputs:n,result:s}),mi(T("Stopa je pripraven\xE1","Ghost loaded"))}catch{mi(T("Neplatn\xFD z\xE1znam jazdy","Invalid recording"))}};C("#save").onclick=()=>cp("amber-"+(De.id+1)+".json",JSON.stringify({track:De.id,inputs:Js}),"application/json");async function SS(){Be="finish",Qi();let i=Ue.end==="finish",e=gl;C("#finish").hidden=!1,C("#finish").scrollTop=0,C("#analysis").open=!1,C("#analysis").hidden=!i,i&&bx(De,Js),C("#replayFiles").open=i,C("#save").disabled=!i,C("#label").textContent=i?Dn?T("Uk\xE1\u017Ekov\xE1 jazda","Demo drive"):T("Cie\u013E","Finish"):T("\u010Cas vypr\u0161al","Time up"),C("#time").textContent=It(Ue.tick),C("#stat").textContent=T("N\xE1razy","Impacts")+" "+Ue.bumps+"   \xB7   "+T("Priemer","Average")+" "+Math.round(Ue.d/(Ue.tick*gt)*3.6)+" km/h",C("#splits").innerHTML=Xg(Ue,Dn?null:yl),C("#versus").textContent=Dn?"":T("Rozdiel","Gap")+" / "+jd;let t=C("#verification");if(t.textContent="",!(!i||Dn)){if(!Zs||Ue.tick<Zs.result.tick){let n=gn(Ux(),{track:De.id,inputs:Js});Zs=As={inputs:Js,result:Ue},yl=za(De,Js),jd=T("Rekord","Best"),C("#best").textContent=T("Rekord","Personal best")+"  "+It(Ue.tick),C("#personal").textContent=T("Vlastn\xE1 stopa","Best ghost")+" \xB7 "+It(Ue.tick),C("#label").textContent=T("Nov\xFD rekord","Personal best"),n||mi(T("Rekord plat\xED len v tomto okne","Best run kept for this tab only"))}t.textContent=T("Kontrolujem z\xE1znam\u2026","Checking replay\u2026");try{let n=await fetch(location.pathname.startsWith("/play/")?"/api/amber":"/api/lab",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({track:De.id,inputs:Js}),signal:AbortSignal.timeout(6e3)}),s=await n.json();if(e!==gl)return;if(!n.ok||s.tick!==Ue.tick||s.bumps!==Ue.bumps||JSON.stringify(s.splits)!==JSON.stringify(Ue.splits))throw Error();t.textContent=T("Server potvrdil \u010Das aj prejazdy","Server matched time and sectors")}catch{e===gl&&(t.textContent=T("Iba lok\xE1lny z\xE1znam","Local recording only"))}}}function wS(){let i=Dn?xi(De,Ue):+zr("gas")+2*zr("brake")+4*zr("left")+8*zr("right");if(bt)return vS(i);if(Ct)return yS(i);Ki=i,ct||(Js+=i.toString(16));let e=Ue.splits.length;if(gi(De,Ue,i),ct){hi.end||gi(De,hi,Pi.keys[hi.tick]),(Ue.splits.length>ct.index||Ue.end)&&MS();return}if(gi(De,Xn[0],xi(De,Xn[0],-3.4,.85)),gi(De,Xn[1],xi(De,Xn[1],3.4,.91)),hi&&!hi.end&&gi(De,hi,parseInt(As.inputs[hi.tick],16)),Ue.splits.length>e){let t=Ue.tick-yl.finish.splits[e];C("#delta").textContent=Ha(e)+" \xB7 "+(Dn?It(Ue.tick):Ts(t)),Xa=Ue.tick}Ue.end&&SS()}var it=C("#map").getContext("2d"),ml,Ci;function zx(){let i=De.points.map(o=>o.x),e=De.points.map(o=>o.z),t=Math.min(...i),n=Math.min(...e),s=Math.max(...i)-t,r=Math.max(...e)-n,a=Math.min(300/s,264/r);Ci=o=>[180+(o.x-t-s*.5)*a,160+(o.z-n-r*.5)*a],ml=new Path2D,De.points.forEach((o,l)=>{l?l%4===0&&ml.lineTo(...Ci(o)):ml.moveTo(...Ci(o))}),ml.closePath()}function TS(){it.clearRect(0,0,360,320),it.lineJoin="round";for(let[o,l]of[["#172337b8",22],["#fffcec",8]])it.strokeStyle=o,it.lineWidth=l,it.stroke(ml);function i(o,l,c,d){it.beginPath(),it.arc(o,l,c,0,2*Math.PI),it.fillStyle=d,it.fill(),it.lineWidth=4,it.strokeStyle="#192532",it.stroke()}let e=ct?ct.index%3:Ue.splits.length%3;it.beginPath();let t=e*De.length/3,n=t+De.length/3;for(let o=t;o<=n;o+=2.5)it.lineTo(...Ci(xe(De,o)));it.lineWidth=10,it.strokeStyle="#ffae3f",it.stroke();for(let o=0;o<3;o++){let[l,c]=Ci(xe(De,o*De.length/3));it.fillStyle="#192532",it.fillRect(l-11,c-11,22,22),it.fillStyle=o?"#baf3e9":"#ffffff",it.fillRect(l-7,c-7,14,14)}if(bt){it.beginPath();for(let o=ve.gate;o<=ve.merge;o+=3)it.lineTo(...Ci(Dd(De,1,o,ve.bays[0],3.64)));it.strokeStyle="#50eed2",it.lineWidth=5,it.stroke(),i(...Ci(xe(De,ve.gate)),9,"#65ead7")}else Ps.forEach(o=>i(...Ci(xe(De,o*De.length)),8,"#ffe139"));ct||Xn.forEach((o,l)=>i(...Ci(xe(De,o.d,bt?o.offset:0)),9,l?"#42adff":"#ffb448")),hi&&i(...Ci(xe(De,hi.d)),11,"#8de1e0");let s=xe(De,Ue.d,bt?Ue.offset:0),[r,a]=Ci(s);it.save(),it.translate(r,a),it.rotate(s.yaw+Ue.slip),it.beginPath(),it.moveTo(0,-21),it.lineTo(15,15),it.lineTo(0,10),it.lineTo(-15,15),it.closePath(),it.fillStyle="#ff5a37",it.fill(),it.lineWidth=4,it.strokeStyle="#211b2c",it.stroke(),it.restore()}function Ii(){let i=Ax(),e=!!bt&&C("#pitView").checked&&bt.cars[0].pit?.phase==="work";Es.render([Ue,...ct?[null,null]:Xn,hi],ui,!!(Ki&2),Be,i,{car:bt?.cars[0].car??Ct?.car,race:bt,pitView:e});let t=!e&&ji.view==="cabin"&&!!Ft.cabin&&C("#app").dataset.renderer==="3d",n=C("#app"),s=Xf&&n.dataset.renderer==="3d"&&ji.view==="cabin"&&!Ft.cabin;s&&C("#viewNote").textContent!==fl?(C("#viewNote").textContent=fl,C("#viewMode span").textContent=T("Kapota","Hood"),C("#viewMode").title=T("Zmeni\u0165 poh\u013Ead","Cycle view")+" \xB7 "+fl,C("#viewMode").setAttribute("aria-label",C("#viewMode").title),mi(fl)):!s&&C("#viewNote").textContent===fl&&(C("#viewNote").textContent=qf),n.dataset.cabin!==String(t)&&(n.dataset.cabin=String(t)),yx(t?0:i,Ue,ui,Be==="run"),Ct&&Be!=="podium"&&gx(Ct,De,Ue,Xn),TS(),Jd();let r=ct?Ue.tick-ct.entry.tick:Ue.tick;if(C("#clock").textContent=It(r),bt){Hf(De,Ue,Ki,ji,Be==="run"&&!bt.cars[0].pit,null),Of(bt,Be);return}C("#lap").textContent=ct?Ha(ct.index):T("Kolo","Lap")+" "+Math.min(2,Math.floor(Ue.d/De.length)+1)+" / "+ir+" \xB7 S"+(Math.min(5,Ue.splits.length)%3+1);let a=Gg(ct?Pi:yl,Ue);if(C("#gap").className=hl(a),C("#gap").textContent=Ts(a),ct){let l=js(Pi,Math.min(ct.end,Ue.d+Math.max(4,Ue.speed*.25))),c=Pi.keys[l];C("#target").textContent=Math.round(Pi.speed[l]*3.6)+" km/h",C("#cue").textContent=c&2?T("Brzda","Brake"):c&1?T("Plyn","Gas"):T("Ubra\u0165","Lift"),C("#coach").dataset.pedal=c&2?"brake":c&1?"gas":"lift"}Hf(De,Ue,Ki,ji,Be==="run",ct),C(".progress div").style.width=Math.min(1,ct?(Ue.d-ct.entry.d)/(ct.end-ct.entry.d):Ue.d/(De.length*ir))*100+"%",Xa&&Ue.tick-Xa>180&&(C("#delta").textContent="");let o=Ps.map((l,c)=>[(l*De.length-Ue.d%De.length+De.length)%De.length,rr(De.id,c)]).find(([l])=>l<64);C("#event").textContent=Be!=="run"?"":Ue.impact?T("BARI\xC9RA","BARRIER"):Ct?.car.tow>.28?T("V Z\xC1VESE","SLIPSTREAM"):Ct?.car.deploying?"ERS":Ue.boost?"TURBO":o?o[1]<0?"\u25C0 TURBO":"TURBO \u25B6":""}function Gx(i){let e=Math.max(0,Math.min(.2,(i-qa)/1e3));if(qa=i,Kd&&fi.poll(),Kd&&Be==="run"){for(Va+=e;Va>=gt&&Be==="run";)wS(),Va-=gt;Ii()}requestAnimationFrame(Gx)}var Hx=Tx(ji,fn,Ii,()=>{Es.revise(),Ii()},Jd);ix(jf,eh,Nx,Dx,kx,ui);var Zf=new URLSearchParams(location.search).get("mode")==="endurance";Zf?eh():Qs(0);Zf=!1;new ResizeObserver(()=>{Es.resize(),Ii()}).observe(C(".game"));new IntersectionObserver(i=>{Kd=i.at(-1).isIntersecting,!Kd&&Be==="run"&&vl()}).observe(C(".game"));C("#warm").value=9;C("#revs").hidden=!0;dp();requestAnimationFrame(Gx);
