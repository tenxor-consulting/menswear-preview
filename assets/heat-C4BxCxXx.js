import{r as e,t}from"./gl-CANzdtun.js";import{t as n}from"./shop-D5rIRfb4.js";var r=`
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(r1,r2,t);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float hand(vec2 p){ // an open right hand, fingers up, one unit high
  float palm=cap(p,vec2(-.07,.18),vec2(.09,.17),.155,.145);
  palm=smin(palm,cap(p,vec2(.0,.26),vec2(.0,.40),.14,.105),.05);palm=smin(palm,cap(p,vec2(0,.42),vec2(-.03,.98),.102,.125),.05);
  float f=cap(p,vec2(-.165,.05),vec2(-.235,-.2),.055,.042);
  f=min(f,cap(p,vec2(-.062,.02),vec2(-.085,-.34),.058,.044));
  f=min(f,cap(p,vec2(.045,.02),vec2(.055,-.37),.058,.044));
  f=min(f,cap(p,vec2(.145,.05),vec2(.18,-.27),.055,.043));
  f=min(f,smin(cap(p,vec2(.16,.24),vec2(.29,.07),.068,.056),cap(p,vec2(.29,.07),vec2(.335,-.03),.055,.044),.03));
  return smin(palm,f,.045);
}`,i=e+r+`
uniform sampler2D f;uniform vec4 at;uniform float dt,press,asp,mid,size;
void main(){
  vec2 u=gl_FragCoord.xy/res,e=1./res;vec4 c=texture(f,u);
  vec4 b=(texture(f,u+vec2(e.x,0))+texture(f,u-vec2(e.x,0))+texture(f,u+vec2(0,e.y))+texture(f,u-vec2(0,e.y)))*.25;
  vec2 p=vec2(u.x*asp,1.-u.y);bool gq=p.x<mid;
  float d=hand((p-(gq?at.xy:at.zw))/size);
  float on=smoothstep(.02,-.05,d)*press;
  float uneven=.75+.5*vn(p*22.);
  c=mix(c,b,gq?.22:.1);
  if(gq){c.x+=(-.78*uneven-c.x)*on*dt*5.;c.x*=1.-dt*.24;c.y+=(1.-c.y)*on*dt*3.;c.y*=1.-dt*.42;}
  else{c.x+=(.42*uneven-c.x)*on*dt*1.7;c.x*=1.-dt*.07;c.y=0.;}
  o=c;
}`,a=e+r+`
uniform sampler2D f;uniform vec4 at;uniform float press,mid,size,pitch;
vec3 pal(float t){ // cool blue to white hot, no purple
  t=clamp(t,0.,1.);
  vec3 c=mix(vec3(.0,.022,.085),vec3(.0,.10,.42),smoothstep(0.,.2,t));
  c=mix(c,vec3(.0,.42,.5),smoothstep(.18,.36,t));
  c=mix(c,vec3(.55,.55,.06),smoothstep(.36,.52,t));
  c=mix(c,vec3(.95,.33,.02),smoothstep(.5,.66,t));
  c=mix(c,vec3(.78,.05,.02),smoothstep(.66,.8,t));
  return mix(c,vec3(1.5,1.2,.75),smoothstep(.82,1.,t));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res.y,u=gl_FragCoord.xy/res;
  bool gq=p.x<mid;float px=pitch/res.y;
  vec4 F=texture(f,u);
  vec3 m=foldN(p,gq?1.3:4.7,.75);
  Yarn y;if(gq)y=weave(p*pitch,4.,vec2(1.12),px);else y=weave(p*pitch*.8+31.,2.,vec2(.9),px);
  vec3 n=bend(m,y.n);
  float lum=max(0.,dot(n,normalize(LK)));
  float fo=fold(p,gq?1.3:4.7);
  float T0=.60+.055*fbm(p*3.+time*.03)+fo*.35;
  float air=F.y*fbm(vec2(p.x*9.+.6*vn(p*6.),p.y*5.+time*1.1));
  float t=T0+F.x*(gq?.8:.72)+(y.ao-.8)*.10-(gq?y.gap*(.08+.35*F.y):0.);
  t-=gq?smoothstep(.24,.5,air)*.11:0.;
  vec3 c=pal(t)*(.55+.62*lum)*(.72+.28*y.ao);
  // warm air leaves through the weave
  if(gq){vec2 a=p;a.x+=.02*sin(p.y*21.+time*2.);float cx=floor(a.x*34.);float k=h1(cx);float yy=fract(a.y*1.4+time*(.22+.3*k)+k*7.);
    float cx2=(fract(a.x*34.)-.5);float s=smoothstep(.13,.0,abs(cx2))*smoothstep(.0,.25,yy)*smoothstep(.55,.25,yy)*step(.35,k);
    vec2 uu=vec2(p.x*res.y/res.x,1.-(p.y+.05));float src=texture(f,uu).y;
    c+=s*src*vec3(1.15,.62,.2)*.55;}
  float sm=abs(p.x-mid);c*=1.-.75*exp(-sm*sm*res.y*res.y/(dpr*dpr*18.));
  // the hand itself: the warmest thing in the picture
  vec2 hp=(p-(gq?at.xy:at.zw))/size;float d=hand(hp);
  float hv=smoothstep(.012,-.012,d);
  vec3 hc=pal(.80+.16*smoothstep(0.,-.13,d)-.05*vn(hp*9.));
  c=mix(c,hc*(.8+.25*smoothstep(0.,-.1,d)),hv*press*(gq?0.:.42));
  float ln=smoothstep(2.2*dpr/res.y/size,.8*dpr/res.y/size,abs(d));
  c=mix(c,vec3(1.3,1.1,.8),ln*press*.9);
  // sensor grain, very light
  c*=.97+.06*h2(floor(gl_FragCoord.xy/dpr)+floor(time*12.));
  o=vec4(tone(c*1.25),1.);
}`;function o(e,r){let o=new t(e),s=o.program(a),c=o.program(i),l=1,u=1,d=1,f=1,p=0,m=null,h=null,g=.5,_=.5,v=0,y=!1,b=0,x=!1,S=0,C=()=>f*.5,w=()=>Math.min(.62,f*.62),T=()=>[g*C(),_,C()+g*C(),_];return{resize(t,n,r){l=t,u=n,d=r,f=t/n,e.width=t,e.height=n,o.free(m),o.free(h);let i=260/n;m=o.target(Math.round(t*i),260),h=o.target(m.w,m.h)},pointer(e,t,n){e!==`hover`&&(e===`up`?y=!1:(e===`down`&&(y=!0,x=!0,b=0,S=0),y&&(g=Math.min(.74,Math.max(.26,t*2%1)),_=Math.min(.66,Math.max(.34,n-.02)))))},act(e){e===`go`&&(b=.001,x=!0,g=.5,_=.5,S=0),e===`clean`&&(b=0,y=!1,x=!1,v=0,o.splat(m,[],f,!0),o.splat(h,[],f,!0),r.onState({phase:`idle`}))},step(e){p+=e,S+=e,b&&(b+=e)>2.6&&(b=0);let t=y||b>0;v+=(+!!t-v)*Math.min(1,e*(t?9:12)),o.pass(c,h,{f:m.tex,res:[m.w,m.h],at:T(),dt:Math.min(e,.02),press:t?v:0,asp:f,mid:C(),size:w(),time:p,dpr:d}),[m,h]=[h,m],x&&r.onState({phase:t?`running`:`done`})},draw(){o.pass(s,null,{f:m.tex,res:[l,u],at:T(),press:v,mid:C(),size:w(),pitch:u/d/(r.compact?3.4:4.6),time:p,dpr:d})},paint(e,t,i,a){if(r.compact)return;e.font=`500 ${14*d}px Prompt, sans-serif`,e.textBaseline=`middle`,e.fillStyle=`#fff`,e.shadowColor=`rgba(0,0,0,.7)`,e.shadowBlur=6*d;let o=26*d,s=Math.min(150*d,t*.24),c=e.measureText(a(n.hot)).width,l=t-14*d-c,u=l-8*d-s;e.textAlign=`left`,e.fillText(a(n.hot),l,o),e.textAlign=`right`,e.fillText(a(n.cool),u-8*d,o);let f=e.createLinearGradient(u+s,0,u,0);for(let[e,t]of[[0,`#fff3d6`],[.14,`#e8402a`],[.34,`#fb9a28`],[.5,`#cfc93c`],[.68,`#1fb2bb`],[.85,`#1760b8`],[1,`#0a1c48`]])f.addColorStop(e,t);e.fillStyle=f,e.fillRect(u,o-5*d,s,10*d),e.shadowBlur=0},dispose(){o.dispose()}}}export{o as heat};