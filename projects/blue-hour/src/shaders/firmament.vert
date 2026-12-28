varying vec3 ray;
void main(){
 ray=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
}
