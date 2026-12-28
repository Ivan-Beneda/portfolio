// Colour calculations use linear radiance. Only the finishing pass encodes sRGB.
uniform vec3 sunlight;
uniform vec3 moonlight;
uniform vec3 skyLight;
uniform vec3 fogLight;
uniform vec3 horizon;
uniform vec3 zenith;
uniform vec3 cloudLight;
uniform vec3 sunDirection;
uniform vec3 moonDirection;
uniform vec4 cycle; // last light, blue hour, night, elapsed seconds
uniform vec4 lamps; // inside, porch, precipitation, breeze
uniform sampler2D clouds;
uniform sampler2D shadeMap;
uniform mat4 shadeProjection;
uniform vec2 shadowStep;
uniform float mirrorPass;
uniform float fine;
const float PI3 = 3.14159265;
float sat(float v){return clamp(v,0.,1.);}
float sqr(float v){return v*v;}
float pow5(float v){return v*v*v*v*v;}
float hash21(vec2 a){
 vec3 p=fract(vec3(a.xyx)*vec3(.1031,.11369,.13787));
 p+=dot(p,p.yzx+19.19);
 return fract((p.x+p.y)*p.z);
}
vec3 fog(vec3 c,vec3 p,float distanceToEye){
 float depth=max(0.,distanceToEye-17.);
 float density=.008+lamps.z*.003;
 float lift=exp(-max(0.,p.y-2.)*.142);
 float t=1.-exp(-density*depth*(.51+.65*lift));
 return mix(c,fogLight,min(.91,t));
}
float shadow(vec3 p,vec3 n){
 vec3 u=(shadeProjection*vec4(p+n*.013,1.)).xyz*.5+.5;
 if(any(lessThan(u,vec3(.002)))||any(greaterThan(u,vec3(.998))))return 1.;
 float test=u.z-.000276;
 float v=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  float d=textureLod(shadeMap,u.xy+vec2(float(i),float(j))*shadowStep,0.).x;
  v+=step(test,d);
 }
 return v/9.;
}
vec3 specularGGX(vec3 n,vec3 eye,vec3 light,float roughness,vec3 f0){
 vec3 h=normalize(eye+light);
 float vh=sat(dot(eye,h)),nl=sat(dot(n,light)),nv=max(.012,dot(n,eye)),nh=sat(dot(n,h));
 float r=max(.037,roughness*roughness),r2=r*r;
 float v=.5/max(.001,nl*sqrt(nv*nv*(1.-r2)+r2)+nv*sqrt(nl*nl*(1.-r2)+r2));
 float d=r2/max(1e-5,PI3*sqr(nh*nh*(r2-1.)+1.));
 return min(vec3(4.),d*v*mix(f0,vec3(1.),pow5(1.-vh)))*nl;
}
vec3 tangentNormal(vec3 p,vec3 n,vec2 texCoord,vec2 slope){
 vec3 a=dFdx(p),b=dFdy(p);
 vec2 s=dFdx(texCoord),t=dFdy(texCoord);
 vec3 c=cross(b,n),d=cross(n,a);
 vec3 tangent=c*s.x+d*t.x, bitangent=c*s.y+d*t.y;
 float w=inversesqrt(max(1.e-14,max(dot(tangent,tangent),dot(bitangent,bitangent))));
 return normalize(n+(tangent*slope.x+bitangent*slope.y)*w);
}
vec3 ambient(vec3 n){
 return skyLight*(.72+.35*n.y)+vec3(.051,.037,.031)*cycle.x*(.95-n.y);
}
float lamp(vec3 offset,vec3 n){
 float q=dot(offset,offset);
 return (.14+.86*sat(dot(n,offset*inversesqrt(max(.0004,q)))))/(q+.113);
}
vec3 tungsten=vec3(1.,.452,.182);
vec3 terraceLight(vec3 p,vec3 n){
 float s=lamp(vec3(3.956,1.008,7.244)-p,n)+lamp(vec3(4.791,1.008,10.468)-p,n);
 s+=.86*(lamp(vec3(.516,1.84,4.87)-p,n)+lamp(vec3(2.728,1.84,4.87)-p,n));
 s+=1.17*(lamp(vec3(-2.808,2.658,3.669)-p,n)+lamp(vec3(2.808,2.658,3.669)-p,n));
 return vec3(1.,.418,.145)*s*lamps.y;
}
float windowPools(vec3 p){
 float fromDeck=smoothstep(4.9,5.63,p.z);
 float lane=(p.x+.18)/(1.+max(0.,p.z-3.1)*.172);
 float masking=smoothstep(.011,.09,abs(fract(lane/.953+.5)-.5));
 float gable=fromDeck*(1.-smoothstep(1.76,2.79,abs(lane)))*exp(-.395*abs(p.z-5.67))*(.45+.55*masking);
 float wing=smoothstep(1.11,1.86,p.z)*exp(-sqr((p.x-5.36)/1.613)-sqr((p.z-1.959)/2.364));
 return lamps.x*(gable*.77+wing*.575);
}
