varying vec3 worldPos;
varying vec3 baseNormal;
varying vec2 tile;
varying vec2 corner;
varying float ao;
uniform vec3 pigment;
uniform vec2 physical;
uniform float interior;
uniform float fabric;
uniform float timber;
uniform float masonry;
uniform float luminous;
uniform float frozen;
uniform sampler2D powder;
uniform sampler2D roomVisibility;
uniform sampler2D grain;
uniform sampler2D granite;
uniform sampler2D footprints;
uniform sampler2D prints;
uniform sampler2D reflection;
uniform mat4 reflected;
float edgeTone(vec2 corner){
 vec2 dist=min(corner,1.-corner)/max(fwidth(corner),vec2(.0001));
 return 1.-smoothstep(.0,1.08,min(dist.x,dist.y));
}
vec3 fire(float flicker){
 return vec3(1.,.276,.043)*(.89+.048*flicker);
}
vec3 warmRoom(vec3 p,vec3 n,float flicker){
 float low=lamp(vec3(-.652,3.319,1.056)-p,n);
 float high=lamp(vec3(.124,4.629,-.358)-p,n);
 float shade=lamp(vec3(1.379,2.127,.04)-p,n);
 float stove=lamp(vec3(-2.218,1.521,2.074)-p,n);
 float back=lamp(vec3(.196,2.525,-1.945)-p,n);
 float loft=lamp(vec3(-.912,4.473,-2.61)-p,n);
 float kitchen=lamp(vec3(5.36,2.493,.19)-p,n);
 vec3 chandelier=vec3(1.,.478,.222)*(low*3.53+high*4.85+1.79*back+2.55*loft);
 chandelier+=tungsten*(shade*1.52+kitchen*3.26);
 return lamps.x*(chandelier+stove*1.49*fire(flicker)+vec3(.864,.316,.104));
}
void main(){
 vec3 p=worldPos;
 if(mirrorPass>.5 && p.z<3.19)discard;
 vec3 n=normalize(baseNormal);
 vec3 eye=normalize(cameraPosition-p);
 float distanceToEye=length(cameraPosition-p);
 if(dot(n,eye)<0.)n=-n;
 #ifdef WINDOW
 vec3 reflectedDir=reflect(-eye,n);
 vec4 proj=reflected*vec4(p,1.);
 vec2 rc=proj.xy/max(.001,proj.w)*.5+.5;
 float wave=texture2D(clouds,tile*vec2(.21,.08)).g-.5;
 float skyAmount=smoothstep(.04,.284,reflectedDir.y+.052*wave);
 vec3 tint=mix(skyLight*vec3(.385,.479,.525),skyLight*vec3(.946,1.217,1.562),skyAmount);
 if(fine>.25 && n.z>.8 && p.z>3.1 && all(greaterThan(rc,vec2(.0))) && all(lessThan(rc,vec2(1.)))){
   tint=mix(tint,texture2D(reflection,rc+vec2(.001,.002)*wave).rgb,.887);
 }
 float frost=smoothstep(.595,.753,abs(wave)+.301*texture2D(powder,tile*.61).r);
 float fresnel=.09+.84*pow5(1.-sat(dot(eye,n)));
 float silver=pow(sat(dot(reflectedDir,moonDirection)),568.);
 vec3 c=tint+silver*moonlight;
 gl_FragColor=vec4(c,mix(fresnel,.67,frost));
 return;
 #else
 float sun=shadow(p,n);
 float smoothA=sat(dot(n,eye));
 vec3 base=pigment,emission=vec3(0.);
 float occlude=1.;
 float roughness=physical.x,metal=physical.y;
 float flicker=.674*sin(cycle.w*2.7)+.251*sin(cycle.w*7.57)+.119*sin(cycle.w*12.17);
 float ice=0.,drift=0.,glitter=0.;
 vec3 bounce=vec3(0.);
 #ifdef HOUSE
 occlude=mix(.086,1.,ao);
 float edge=edgeTone(corner)*(1.-interior);
 if(timber>.01){
   vec2 st=tile*vec2(1.61,.451);
   vec3 fibre=texture2D(grain,st).rgb;
   float ring=texture2D(grain,st*vec2(.3,1.12)).r;
   float pores=texture2D(grain,st*vec2(3.2,2.71)).r;
   float k=(fibre.r-.55)*1.78+(ring-.6)*.712+(pores-.58)*.58;
   base*=max(.25,1.+k);
   base+=vec3(.034,.021,.011)*edge;
   roughness=clamp(roughness+.214*k,.39,.95);
   n=tangentNormal(p,n,st,(fibre.gb-.5)*vec2(.717,.494));
 }
 if(masonry>.01){
   vec2 st=(p.xy+vec2(p.z,p.z*.216))*vec2(.957,1.6);
   vec3 veins=texture2D(granite,st).rgb;
   base*=.43+veins.r*1.05+edge*.132;
   n=tangentNormal(p,n,st,(veins.gb-.5)*1.48);
 }
 if(fabric>.01){
   float thread=texture2D(powder,tile*4.).r;
   float weave=sin(tile.x*870.)*sin(tile.y*402.);
   float gain=1.-smoothstep(.002,.013,max(fwidth(tile.x),fwidth(tile.y)));
   base*=.383+thread+.081*weave*gain;
   base+=vec3(.118,.074,.04)*pow5(1.-smoothA);
 }
 if(luminous>0.){
   if(luminous<1.46)emission=tungsten*6.79*lamps.y;
   else if(luminous<2.46)emission=tungsten*5.26*lamps.x;
   else{
     float flame=texture2D(clouds,tile*vec2(1.98,.65)+vec2(0.,-.77)*cycle.w).r;
     emission=fire(flicker)*lamps.x*8.*smoothstep(.319,.64,flame+.041);
   }
   base*=.277;
 }
 if(frozen>.5)ice=1.;
 #endif
 #if !defined(HOUSE) && !defined(FIELD)
 if(frozen>.5)ice=1.;
 if(masonry>.01){
   vec3 grains=texture2D(granite,tile*1.22).rgb;
   base*=.41+grains.r*1.21;
   n=tangentNormal(p,n,tile,(grains.gb-.5)*1.76);
 }
 #endif
 #ifdef FIELD
 ice=1.;
 vec2 mapped=(p.xz+16.)/32.;
 vec2 track=(p.xz+vec2(3.,-3.))/vec2(12.,16.);
 float mark=texture2D(prints,track).r;
 float hx=texture2D(prints,track+vec2(.001302,.0)).r;
 float hz=texture2D(prints,track+vec2(.0,.0009765)).r;
 n=normalize(n+vec3(mark-hx,0.,mark-hz)*3.1);
 occlude=texture2D(footprints,mapped).r;
 occlude=occlude*(.527+.473*mark);
 drift=(1.-mark);
 #endif
 if(ice>.5){
   vec2 st=vec2(p.x+p.y*.659,p.z+p.y*.613);
   vec3 fluff=texture2D(powder,st*.329).rgb;
   vec3 snow=texture2D(powder,st*1.025).rgb;
   vec3 iceLace=texture2D(powder,st*.07).rgb;
   float k=(snow.r-.47)*.577+(fluff.r-.51)*.755+(iceLace.r-.51)*.92;
   n=tangentNormal(p,n,st,(fluff.gb-.5)*.57+(snow.gb-.5)*.62+(iceLace.gb-.5)*.46);
   float graze=pow5(1.-smoothA);
   base=vec3(.843,.928,.998)*(1.+k-.265*drift);
   roughness=.571+snow.r*.374;
   metal=.0;
   bounce+=skyLight*graze*.156;
   float star=hash21(floor(st*171.));
   glitter=smoothstep(.995,1.,star)*(1.-smoothstep(.02,.08,fwidth(st.x)))*frozen;
 }
 vec3 radiance;
 vec3 f0=mix(vec3(.037),base,metal);
 if(interior>.5){
   vec3 warm=warmRoom(p,n,flicker);
   vec3 soft=skyLight*(.141+.115*max(.0,n.z));
   float indirect=texture2D(roomVisibility,corner).r;
   radiance=base*(soft+warm*(.076+.992*indirect))*occlude;
   vec3 bulbDir=normalize(vec3(-.652,3.319,1.056)-p);
   radiance+=specularGGX(n,eye,bulbDir,roughness,f0)*.62*lamps.x*tungsten;
 }else{
   vec3 sky=ambient(n)*(.22+.78*occlude);
   vec3 local=vec3(0.);
   if(p.y<5.4&&p.z>-.21&&distanceToEye<37.){
      local=terraceLight(p,n)*(.85+.07*flicker)*(1.-smoothstep(3.21,5.4,p.y))*smoothstep(-.21,1.14,p.z);
      local*=.16+.84*smoothstep(-.58,.11,n.z+p.z-3.31);
      #ifdef FIELD
      local+=tungsten*windowPools(p)*max(.08,n.y);
      #endif
      float side=smoothstep(.45,1.32,p.y)*exp(-sqr((p.z-3.24)/.78)-sqr((abs(p.x)-2.38)/.897));
      local+=lamps.x*vec3(.596,.223,.097)*side*(1.-smoothstep(2.83,3.682,p.y));
   }
   float incoming=sat(dot(n,sunDirection));
   vec3 direct=sunlight*incoming*sun+moonlight*sat(dot(n,moonDirection));
   radiance=base*(1.-metal*.65)*(sky*occlude+(direct+local)*pow(occlude,.57));
   radiance+=sunlight*sun*specularGGX(n,eye,sunDirection,roughness,f0);
   radiance+=moonlight*specularGGX(n,eye,moonDirection,roughness,f0);
   radiance+=(.057+metal*.46)*ambient(n)*mix(f0,vec3(1.),pow5(1.-sat(dot(n,eye))))*occlude;
   radiance+=glitter*(sunlight*.73+skyLight*.97)+bounce*occlude;
 }
 #ifdef HOUSE
 gl_FragColor=vec4(radiance+emission,1.);
 #else
 gl_FragColor=vec4(fog(radiance+emission,p,distanceToEye),1.);
 #endif
 #endif
}
