varying vec2 vUV;
uniform sampler2D frame;
uniform vec2 stepSize;
uniform float gate;
vec3 hot(vec2 uv){
 vec3 c=texture2D(frame,uv).rgb;
 float k=max(c.r,max(c.g,c.b));
 return min(vec3(5.),c*mix(1.,smoothstep(.428,1.61,k),gate));
}
void main(){
 vec3 b=hot(vUV)*.216;
 b+=.231*(hot(vUV+stepSize*1.319)+hot(vUV-stepSize*1.319));
 b+=.122*(hot(vUV+stepSize*3.248)+hot(vUV-stepSize*3.248));
 b+=.039*(hot(vUV+stepSize*5.421)+hot(vUV-stepSize*5.421));
 gl_FragColor=vec4(b,1.);
}
