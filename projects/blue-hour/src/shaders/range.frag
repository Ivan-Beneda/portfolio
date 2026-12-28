varying vec3 worldPos;
varying vec3 baseNormal;
uniform sampler2D granite;
uniform float farRange;
void main(){
 vec3 p=worldPos;
 float altitude=p.y/max(length(p.xz),1.);
 vec3 n=normalize(baseNormal);
 vec2 rockUV=vec2(p.x-p.z,p.y+.043*p.z);
 vec3 striations=texture2D(granite,rockUV*.024).rgb;
 vec3 grain=texture2D(granite,rockUV*vec2(.076,.041)).rgb;
 float plate=texture2D(clouds,p.xz*.0014).g;
 float exposed=n.y*1.077+.24*striations.r+.21*grain.r+.32*plate;
 float snow=smoothstep(.874,1.201,exposed+altitude*.49);
 n=tangentNormal(p,n,rockUV,(striations.gb-.5)*.8+(grain.gb-.5)*.35);
 vec3 stone=vec3(.18,.179,.187)*(.233+striations.r+grain.r*.48);
 vec3 surface=mix(stone,vec3(.834,.889,.966),snow);
 float light=sat(dot(n,sunDirection));
 float peak=smoothstep(.059,.214,altitude);
 vec3 warm=light*sunlight*(.084+peak*1.006);
 warm+=cycle.y*peak*vec3(.541,.214,.139)*light;
 vec3 cold=moonlight*sat(dot(n,moonDirection));
 vec3 base=surface*(ambient(n)*(.58+.18*plate)+warm+cold);
 float depth=.139+.193*farRange+.393*(1.-peak);
 vec3 haze=mix(fogLight,horizon,.287*peak);
 vec3 result=mix(base,haze,depth);
 gl_FragColor=vec4(result,1.);
}
