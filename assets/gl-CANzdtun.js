var e=`#version 300 es
precision highp float;
out vec4 o;
uniform vec2 res;
uniform float time,dpr;
const float PI=3.14159265;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;}
struct Yarn{vec3 n;float tone;float ao;float gap;};
// t: position in yarns. rep: 4 = 2/2 twill, 2 = plain. open: how far the yarns are pulled apart (1 = shut).
Yarn weave(vec2 t,float rep,vec2 open,float px){
  float si=floor(t.x),sj=floor(t.y);
  t.x+=.16*(vn(vec2(t.y*.21,si*3.7))-.5);t.y+=.16*(vn(vec2(t.x*.21,sj*5.3))-.5);
  float i=floor(t.x),j=floor(t.y);
  float wa=.8+.2*h1(i+.3),wb=.8+.2*h1(j+9.7);
  float a=(fract(t.x)-.5)*2.*open.x*wa,b=(fract(t.y)-.5)*2.*open.y*wb;
  float k=2.*PI/rep;
  float pa=(t.y+i)*k,pb=(t.x+j)*k;
  float ca=sqrt(max(0.,1.-a*a)),cb=sqrt(max(0.,1.-b*b));
  float ha=abs(a)<1.?ca*.6+.8*cos(pa):-9.,hb=abs(b)<1.?cb*.6-.8*cos(pb):-9.;
  bool w=ha>hb;
  float hh=max(ha,hb);
  Yarn y;
  y.gap=hh<-5.?1.:0.;
  float al=w?t.y:t.x,ac=w?a:b,id=w?i:j+77.;
  float tw=sin((al*2.6+ac*.75+h1(id)*9.)*PI*2.);
  float fib=vn(vec2(al*3.+ac*2.,ac*5.+id*13.));
  float sl=w?.8*k*sin(pa):-.8*k*sin(pb);
  vec3 n=w?vec3(a*.8,sl*.4,ca+.62):vec3(sl*.4,b*.8,cb+.62);
  n.xy+=(w?vec2(1.,.4):vec2(.4,1.))*tw*.16+(vec2(vn(t*6.3),vn(t*6.3+19.))-.5)*.34;
  y.n=normalize(n);
  y.tone=1.+(h1(id*1.7)-.5)*.16+tw*.05+(fib-.5)*.26+(vn(t*vec2(.09,.11)+3.)-.5)*.07;
  y.ao=mix(.5,1.,smoothstep(-.5,1.1,hh));
  float f=smoothstep(.22,.6,px);
  y.n=normalize(mix(y.n,vec3(0,0,1),f));y.tone=mix(y.tone,1.,f*.8);y.ao=mix(y.ao,.78,f);
  return y;
}
// Jersey: rows of interlocked loops, seen as small V stitches.
Yarn knit(vec2 t,vec2 open,float px){
  float c=floor(t.x);
  t.y+=.12*(vn(vec2(t.x*.4,c))-.5);
  float x=(fract(t.x)-.5),v=fract(t.y),r=floor(t.y);
  float s=sign(x);x=abs(x);
  Yarn y;float best=-9.;vec3 n=vec3(0,0,1);float al=0.,ac=0.;
  for(int k=0;k<2;k++){
    float vv=v+float(k);
    float cx=.09+.17*vv,d=(x-cx)/.175;
    float hh=abs(d)<1.?sqrt(1.-d*d)-.55*vv+.25*sin(vv*PI*.5):-9.;
    if(hh>best){best=hh;ac=d;al=vv;n=vec3(s*d,.45-.25*vv,sqrt(max(0.,1.-d*d))+.4);}
  }
  y.gap=0.;
  float tw=sin((al*3.+ac)*PI*2.);
  n.x+=tw*.12;
  y.n=normalize(n);y.tone=1.+(h2(vec2(c,r))-.5)*.08+tw*.03+(vn(t*7.)-.5)*.16;
  y.ao=mix(.38,1.,smoothstep(-.7,.9,best));
  float f=smoothstep(.22,.6,px);
  y.n=normalize(mix(y.n,vec3(0,0,1),f));y.tone=mix(y.tone,1.,f*.8);y.ao=mix(y.ao,.8,f);
  return y;
}
const vec3 LK=vec3(-.72,-.5,.48);
vec3 light(vec3 alb,vec3 n,float ao,float rough){
  float d=dot(n,normalize(LK));
  float key=max(0.,(d+.18)/1.18);
  float fill=.5+.5*dot(n,normalize(vec3(.5,-.3,.8)));
  float rim=pow(1.-clamp(n.z,0.,1.),2.5);
  vec3 c=alb*(key*vec3(1.78,1.7,1.58)+fill*fill*vec3(.33,.37,.43))*ao;
  vec3 hv=normalize(normalize(LK)+vec3(0,0,1));
  c+=(.012+.05*alb)*pow(max(0.,dot(n,hv)),14.)*.6*rough*ao;
  c+=(alb*.5+.02)*rim*.35*ao;
  return c;
}
vec3 tone(vec3 c){c=c*(1.+c*.12)/(1.+c*.42);return pow(clamp(c,0.,1.),vec3(1./2.2));}
float fold(vec2 p,float seed){
  vec2 q=p+.16*vec2(vn(p*1.3+seed),vn(p*1.3+seed+9.));
  float a=dot(q,vec2(.86,.5)),b=dot(q,vec2(.98,-.2));
  float r1=.5+.5*sin(a*5.4+seed+1.2*vn(q*1.1+seed));
  float r2=.5+.5*sin(b*8.7+seed*2.+2.*vn(q*.9+3.));
  return .15*r1*r1*(3.-2.*r1)+.05*r2*r2*vn(q*1.7+4.);
}
vec3 foldN(vec2 p,float seed,float amt){float e=.008;float h=fold(p,seed);
  return normalize(vec3((h-fold(p+vec2(e,0),seed))/e*amt,(h-fold(p+vec2(0,e),seed))/e*amt,1.));}
vec3 bend(vec3 m,vec3 n){return normalize(vec3(m.xy+n.xy,m.z*n.z));}
`;function t(e){let t=parseInt(e.replace(`#`,``).slice(0,6),16),n=e=>(e/255)**2.2;return[n(t>>16&255),n(t>>8&255),n(t&255)]}var n=class{canvas;gl;float;vao;spots=null;constructor(e){this.canvas=e;let t=e.getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1,powerPreference:`low-power`});if(!t)throw Error(`no webgl2`);this.gl=t,this.float=!!(t.getExtension(`EXT_color_buffer_float`)??t.getExtension(`EXT_color_buffer_half_float`)),this.vao=t.createVertexArray()}program(e,t=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`){let n=this.gl,r=n.createProgram();for(let[i,a]of[[n.VERTEX_SHADER,t],[n.FRAGMENT_SHADER,e]]){let e=n.createShader(i);n.shaderSource(e,a),n.compileShader(e),n.attachShader(r,e)}if(n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS)&&!n.isContextLost()){let e=n.getAttachedShaders(r).map(e=>n.getShaderInfoLog(e)).join(`
`);throw Error(`shader: `+e+n.getProgramInfoLog(r))}return r}target(e,t){let n=this.gl,r=n.createTexture(),i=n.createFramebuffer();n.bindTexture(n.TEXTURE_2D,r),this.float?n.texImage2D(n.TEXTURE_2D,0,n.RGBA16F,e,t,0,n.RGBA,n.HALF_FLOAT,null):n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,e,t,0,n.RGBA,n.UNSIGNED_BYTE,null);for(let[e,t]of[[n.TEXTURE_MIN_FILTER,n.LINEAR],[n.TEXTURE_MAG_FILTER,n.LINEAR],[n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE],[n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE]])n.texParameteri(n.TEXTURE_2D,e,t);return n.bindFramebuffer(n.FRAMEBUFFER,i),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,r,0),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),{tex:r,fb:i,w:e,h:t}}free(e){e&&(this.gl.deleteTexture(e.tex),this.gl.deleteFramebuffer(e.fb))}uniforms(e,t){let n=this.gl,r=0;for(let i in t){let a=n.getUniformLocation(e,i),o=t[i];a&&(typeof o==`number`?n.uniform1f(a,o):Array.isArray(o)?o.length===2?n.uniform2fv(a,o):o.length===3?n.uniform3fv(a,o):n.uniform4fv(a,o):(n.activeTexture(n.TEXTURE0+r),n.bindTexture(n.TEXTURE_2D,o),n.uniform1i(a,r++)))}}pass(e,t,n){let r=this.gl;r.bindFramebuffer(r.FRAMEBUFFER,t?.fb??null),r.viewport(0,0,t?.w??this.canvas.width,t?.h??this.canvas.height),r.disable(r.BLEND),r.useProgram(e),r.bindVertexArray(this.vao),this.uniforms(e,n),r.drawArrays(r.TRIANGLES,0,3)}splat(e,t,n,r,i=1){let a=this.gl;if(!this.spots){let e=this.program(`#version 300 es
precision highp float;in vec2 q;in vec3 c;out vec4 o;uniform float gain;
void main(){float d=dot(q,q);if(d>1.)discard;float f=(1.-d)*(1.-d)*gain;o=f*vec4(1.,c);}`,`#version 300 es
layout(location=0)in vec3 a;layout(location=1)in vec3 b;uniform float asp;out vec2 q;out vec3 c;
void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;c=b;vec2 p=a.xy+q*a.z;gl_Position=vec4(p.x/asp*2.-1.,1.-p.y*2.,0.,1.);}`),t=a.createVertexArray(),n=a.createBuffer();a.bindVertexArray(t),a.bindBuffer(a.ARRAY_BUFFER,n);for(let[e,t]of[[0,0],[1,12]])a.enableVertexAttribArray(e),a.vertexAttribPointer(e,3,a.FLOAT,!1,24,t),a.vertexAttribDivisor(e,1);this.spots={prog:e,vao:t,buf:n,data:new Float32Array(4200)}}let o=this.spots,s=Math.min(t.length/6,700);if(a.bindFramebuffer(a.FRAMEBUFFER,e.fb),a.viewport(0,0,e.w,e.h),r&&(a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT)),s){for(let e=0;e<s*6;e++)o.data[e]=t[e];a.useProgram(o.prog),a.bindVertexArray(o.vao),a.bindBuffer(a.ARRAY_BUFFER,o.buf),a.bufferData(a.ARRAY_BUFFER,o.data.subarray(0,s*6),a.DYNAMIC_DRAW),this.uniforms(o.prog,{asp:n,gain:i}),a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE),a.drawArraysInstanced(a.TRIANGLE_STRIP,0,4,s),a.disable(a.BLEND)}}dispose(){this.gl.getExtension(`WEBGL_lose_context`)?.loseContext()}};export{t as n,e as r,n as t};