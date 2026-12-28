varying vec3 worldPos;
varying vec3 vNorm;
varying vec2 tile;
varying float shade;
#ifdef SPRAY
attribute vec4 branch;
attribute vec4 pose;
#elif defined(TRUNK)
attribute vec4 trunk;
#else
attribute vec4 tree;
attribute vec2 kind;
#endif
vec2 wind(vec3 p){
 float s=cycle.w;
 float v=sin(p.x*.31+p.z*.47+s*.623)+.41*sin(p.x*3.1+s*1.221+p.y*.43);
 return vec2(1.,.427)*v*lamps.w;
}
void main(){
 float atlas=0.;
 #ifdef SPRAY
 float a=pose.x;
 vec3 side=vec3(cos(a),0.,sin(a));
 float leaf=uv.x-.075,h=uv.y-.709;
 float phase=cycle.w*1.74+14.2*branch.x+a*1.73;
 float pitch=pose.w*.36+.101*pose.z-.014;
 vec3 p=branch.xyz+(side*leaf+vec3(0.,h*.501+pitch*leaf,0.))*branch.w;
 p.y+=leaf*leaf*.027*branch.w*lamps.w*sin(phase);
 p.xz+=wind(branch.xyz)*(.111*pose.z+.009*leaf);
 vec3 crossSide=vec3(-side.z,0.,side.x);
 p+=crossSide*(h*branch.w*.207+sin(leaf*4.3)*branch.w*.067);
 shade=.675+.34*pose.z+.087*cos(a*8.);
 atlas=pose.y;
 vNorm=side;
 #elif defined(TRUNK)
 vec3 p=position*trunk.w+vec3(trunk.x,trunk.y+.5*trunk.w,trunk.z);
 p.xz+=wind(trunk.xyz)*(.107*uv.y);
 vNorm=normal;shade=.5+.38*uv.y;
 #else
 float a=kind.y;
 vec3 p=tree.xyz+tree.w*((position.y+.5)*vec3(0.,1.,0.)+position.x*.495*vec3(cos(a),0.,-sin(a)));
 p.xz+=wind(tree.xyz)*(.164*uv.y*uv.y+.014);
 shade=.775+.205*uv.y+.047*sin(tree.x*.871);
 atlas=kind.x;vNorm=vec3((uv.x-.5)*1.667,.0,.641);
 #endif
 tile=(uv*.999+.0005+vec2(mod(atlas,2.),1.-floor(atlas*.5)))*.5;
 worldPos=p;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
