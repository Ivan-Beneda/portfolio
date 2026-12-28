varying vec3 ray;
float stars(vec2 uv){
 vec2 cell=floor(uv);
 float v=hash21(cell);
 vec2 dx=fract(uv)-vec2(.2+.6*hash21(cell+4.41),.2+.6*hash21(cell+31.83));
 return smoothstep(.972,1.,v)*exp(-106.*dot(dx,dx));
}
void main(){
 vec3 d=normalize(ray);
 float rise=sat(d.y);
 float glow=exp(-3.41*abs(d.x+.861)-10.53*abs(rise-.082));
 float band=smoothstep(.051,.407,rise+.021*d.x);
 vec3 c=mix(horizon,zenith,pow(band,.683));
 c+=glow*vec3(1.081,.365,.071)*(cycle.x+.51*cycle.y);
 vec2 uv=d.xz/(max(.023,d.y)+.109);
 vec3 n=texture2D(clouds,uv*vec2(.047,.063)+vec2(.0031,-.00092)*cycle.w*lamps.w).rgb;
 vec3 m=texture2D(clouds,uv*vec2(.076,.124)+n.g*.078-vec2(.0016,.00072)*cycle.w*lamps.w).rgb;
 vec2 bands=vec2(d.x-d.z,rise*12.+.043*n.r);
 vec3 cirrus=texture2D(clouds,bands*.147+vec2(.00097,0.)*lamps.w*cycle.w).rgb;
 float fluff=smoothstep(.374,.687,.47*n.r+.273*m.g+.087*m.r+.17*cirrus.g)*smoothstep(.054,.16,rise);
 fluff+=smoothstep(.501,.756,cirrus.r+.094*m.g)*.191;
 fluff=min(.971,fluff);
 float density=.69+.225*lamps.z;
 vec3 haze=cloudLight*(.744+.73*n.r)+vec3(.577,.213,.137)*glow*(cycle.x+.5*cycle.y);
 c=mix(c,haze,fluff*density*.721);
 c+=vec3(.846,.342,.102)*cycle.x*exp(-16.*length(vec2(d.x+.784,d.y-.129)));
 vec2 polar=vec2(atan(d.x,-d.z),asin(d.y));
 float radiance=stars(polar*86.)*.651+stars(polar*141.-24.67)*.416;
 c+=vec3(.87,.902,1.)*radiance*cycle.z*(1.-fluff)*smoothstep(.098,.246,rise);
 float moon=length(d-normalize(vec3(-.701,.247,-.676)));
 float radius=.0112;
 float disc=1.-smoothstep(radius-.00091,radius,moon);
 float lunarShade=smoothstep(.007,.011,length(d-normalize(vec3(-.694,.252,-.682))));
 vec3 pale=vec3(.69,.825,1.);
 c+=cycle.z*(1.-fluff*.832)*pale*(disc*(.293+2.873*lunarShade)+.373*exp(-99.*moon)+.118*exp(-17.*moon));
 gl_FragColor=vec4(c,1.);
}
