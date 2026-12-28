uniform sampler2D frame;
uniform sampler2D halo;
uniform vec2 pixel;
uniform float exposure;
uniform float focus;
uniform float clarity;
varying vec2 vUV;
vec3 encode(vec3 linearValue){
 vec3 low=linearValue*12.92;
 vec3 high=1.055*pow(max(linearValue,vec3(.0)),vec3(.41666667))-.055;
 return mix(low,high,step(vec3(.0031308),linearValue));
}
vec3 curve(vec3 hdr){
 vec3 a=hdr*(2.14*hdr+.056);
 vec3 b=hdr*(2.26*hdr+.621)+.156;
 vec3 c=a/b;
 return clamp(c,0.,1.);
}
float pixelLuma(vec3 c){return dot(c,vec3(.24,.63,.13));}
float grain(vec2 uv){return fract(52.982*.0113+52.982*fract(dot(uv,vec2(.06711056,.00583715))));}
void main(){
 vec2 uv=vUV,q=uv*2.-1.;
 vec3 c=texture2D(frame,uv).rgb;
 vec3 north=texture2D(frame,uv+vec2(0.,pixel.y)).rgb;
 vec3 west=texture2D(frame,uv-vec2(pixel.x,0.)).rgb;
 vec3 east=texture2D(frame,uv+vec2(pixel.x,0.)).rgb;
 vec3 south=texture2D(frame,uv-vec2(0.,pixel.y)).rgb;
 vec3 blur=.25*(north+west+east+south);
 float hi=max(max(pixelLuma(north),pixelLuma(south)),max(pixelLuma(east),pixelLuma(west)));
 float lo=min(min(pixelLuma(north),pixelLuma(south)),min(pixelLuma(east),pixelLuma(west)));
 float edge=smoothstep(.069,.213,hi-lo);
 c=mix(c,blur,.174*edge+clarity*.091);
 vec3 bloom=texture2D(halo,uv).rgb;
 c+=bloom*.172;
 float vignette=1.-.168*dot(q,q);
 c=curve(c*exposure*max(.64,vignette));
 float tone=pixelLuma(c);
 c=mix(vec3(tone),c,1.013);
 c=c*vec3(1.,.996,.98)+vec3(.0026,.0048,.0091)*(1.-tone);
 c=encode(c);
 gl_FragColor=vec4(c+(grain(gl_FragCoord.xy)-.5)*.0034,1.);
}
