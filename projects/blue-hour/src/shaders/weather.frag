varying vec2 tile;
varying vec3 tint;
varying float alpha;
void main(){
 if(alpha<.002)discard;
 #ifdef PLUME
 vec2 uv=tile-.5;
 float disc=1.-smoothstep(.18,.48,length(uv));
 vec2 rot=vec2(sin(cycle.w*.94),cos(cycle.w*.553))*.041;
 vec3 curl=texture2D(clouds,tile*.241+rot).rgb;
 float k=texture2D(clouds,tile*.513+curl.r*.191-vec2(.023,-.046)*cycle.w).r;
 float smoke=smoothstep(.22,.91,.393*k+.607*curl.g)*disc;
 gl_FragColor=vec4(tint,smoke*alpha*.47);
 #else
 vec2 d=gl_PointCoord-.5;
 d.x+=d.y*.196;
 float dist=length(d*vec2(1.121,.932));
 float soft=1.-smoothstep(.026+tile.x*.18,.49,dist);
 gl_FragColor=vec4(tint,alpha*soft);
 #endif
}
