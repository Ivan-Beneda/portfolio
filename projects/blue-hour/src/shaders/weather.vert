varying vec2 tile;
varying vec3 tint;
varying float alpha;
uniform vec2 viewport;
#ifdef PLUME
attribute vec4 puff;
#endif
void main(){
 float clock=cycle.w;
 #ifdef PLUME
 float age=fract(puff.x+clock*.127);
 float k=age*(.74+.54*puff.z);
 float twist=clock*.742+age*7.;
 vec3 p=vec3(1.728,8.562,-1.768);
 p+=vec3(.633+.061*cos(twist),1.914,-.273)*k;
 p.x+=(.33*age+1.663*age*age)*lamps.w+sin(twist)*age*.34;
 p.z+=age*.181*sin(puff.y*21.18+age*4.793);
 vec4 eye=viewMatrix*vec4(p,1.);
 float scale=.342+1.569*age;
 float angle=2.4*puff.y+.66*age+sin(twist)*.077;
 float c=cos(angle),s=sin(angle);
 vec2 corner=mat2(c,s,-s,c)*position.xy;
 eye.xy+=scale*corner*vec2(1.047,1.14);
 gl_Position=projectionMatrix*eye;
 tile=uv;
 tint=skyLight*.942+fogLight*.401+vec3(1.,.452,.182)*.041*(1.-age);
 alpha=(.632+.177*puff.w)*smoothstep(0.,.151,age)*(1.-age)*lamps.x;
 #else
 float k=hash21(position.xz);
 float q=hash21(position.zy);
 vec3 p=position;
 // A broad spectrum of terminal velocities and side-slip in metre units.
 p.y=mod(p.y-(.51+.91*k)*clock,18.);
 float a=position.x*11.+clock*(.671+q);
 p.x=mod(p.x+17.+clock*lamps.w*.422+.347*cos(a)+.296*sin(a*.33),35.)-17.;
 p.z+=.119*cos(a*1.35)+.271*sin(.72*a+1.17);
 vec4 view=viewMatrix*vec4(p,1.);
 float depth=-view.z;
 gl_Position=projectionMatrix*view;
 float projected=viewport.y*projectionMatrix[1][1]*.5/max(1.,depth);
 float diameter=.006+.015*k+.007*q;
 float defocus=clamp(1.-depth*.126,0.,1.);
 gl_PointSize=clamp(1.14+diameter*projected+3.1*defocus,1.12,12.);
 float visible=step(q,lamps.z)*smoothstep(.62,2.1,depth)*smoothstep(0.,.147,p.y);
 alpha=(.35+.48*k)*visible*(1.-defocus*.51);
 tint=skyLight*1.41+moonlight*.58+sunlight*.542+vec3(.223,.263,.33);
 tint+=lamps.y*vec3(.791,.326,.117)*exp(-.126*dot(p-vec3(1.,1.4,5.),p-vec3(1.,1.4,5.)));
 tile=vec2(1.-defocus,q);
 #endif
}
