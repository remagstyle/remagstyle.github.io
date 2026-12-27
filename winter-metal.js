// Procedural fluted metal sphere. Repaint only when the light moves.
window.winterMetal=canvas=>{
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
   const s=gl.createShader(type)
   gl.shaderSource(s,source);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Shader unavailable')
   gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 point; varying vec2 p; void main(){p=point; gl_Position=vec4(point,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,`precision mediump float;
 varying vec2 p;
 uniform float light;
 void main(){
   float r=dot(p,p);
   if(r>1.)discard;
   vec3 n=vec3(p,sqrt(max(0.,1.-r)));
   float a=atan(n.x,n.z);
   n=normalize(n+vec3(cos(a),0.,-sin(a))*.16*sin(34.*a)*length(n.xz));
   vec3 h=normalize(vec3(-.46+light,.55,1.));
   float s=max(dot(n,h),0.);
   vec3 env=reflect(vec3(0.,0.,-1.),n);
   float band=smoothstep(.64,.96,abs(env.x))*.48;
   vec3 c=mix(vec3(.25,.085,.025),vec3(1.,.78,.43),.44+.38*n.y+.13*sin(a*34.)+.12*env.y);
   c+=vec3(1.,.85,.55)*(band+.62*pow(s,14.)+.9*pow(s,100.)+.36*pow(1.-n.z,3.));
   gl_FragColor=vec4(c,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const at=gl.getAttribLocation(program,'point')
 gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0)
 const u=gl.getUniformLocation(program,'light')
 return {paint(x){gl.uniform1f(u,x);gl.drawArrays(gl.TRIANGLES,0,3)},dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program)}}
}
