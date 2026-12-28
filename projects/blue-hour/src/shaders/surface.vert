varying vec3 worldPos;
varying vec3 baseNormal;
varying vec2 tile;
varying vec2 corner;
varying float ao;
#ifdef HOUSE
attribute vec2 trim;
attribute vec4 stain;
#endif
#ifdef FIELD
uniform sampler2D prints;
#endif
void main(){
 worldPos=position;baseNormal=normal;
 tile=uv;corner=vec2(.5);ao=1.;
 #ifdef HOUSE
 corner=trim;ao=stain.r;
 #endif
 #ifdef FIELD
 vec2 track=(position.xz+vec2(3.,-3.))/vec2(12.,16.);
 worldPos.y-=(1.-texture2D(prints,track).r)*.048;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(worldPos,1.);
}
