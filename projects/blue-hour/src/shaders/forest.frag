varying vec3 worldPos;
varying vec3 vNorm;
varying vec2 tile;
varying float shade;
uniform sampler2D grove;
void main(){
 vec3 p=worldPos;
 if(mirrorPass>.5 && p.z<3.19)discard;
 float dst=length(p-cameraPosition);
 vec3 n=normalize(vNorm);
 #ifdef TRUNK
 vec3 data=texture2D(grove,vec2(tile.x*1.2,tile.y*4.)).rgb;
 vec3 base=vec3(.118,.086,.061)*(.49+.871*data.r);
 #else
 vec4 photo=texture2D(grove,tile);
 if(photo.a<.321)discard;
 vec3 base=photo.rgb;
 float white=smoothstep(.03,.307,photo.b);
 n=normalize(mix(n,vec3(0.,1.,0.),.071+.554*white));
 #endif
 #ifdef TREE_DEPTH
 gl_FragColor=vec4(0.,0.,0.,1.);
 #else
 float direct=.159+.721*sat(dot(n,sunDirection));
 float sun=1.;
 #if defined(SPRAY) || defined(TRUNK)
 sun=shadow(p,n);
 #endif
 vec3 light=skyLight*(.73+.19*n.y)+moonlight*(.28+sat(dot(n,moonDirection)))+sun*sunlight*direct;
 if(dst<28.)light+=terraceLight(p,n)*.716;
 vec3 c=base*light*shade;
 #ifndef TRUNK
 c+=skyLight*vec3(.046,.089,.129)*(.64+.36*white);
 #endif
 gl_FragColor=vec4(fog(c,p,dst),1.);
 #endif
}
