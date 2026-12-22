import{n as e,r as t,t as n}from"./gl-CANzdtun.js";var r=t+`
uniform sampler2D field,wet;
uniform vec3 col;uniform float pitch,split,cupOn,cupR,liquid;uniform vec2 cup,fres;
vec2 uvOf(vec2 p){return vec2(p.x*res.y/res.x,1.-p.y);}
const float TH=.36;
float lift(vec4 f){return max(0.,(f.x-TH)/(1.-TH));}
vec3 room(vec3 r){
  // what a wet bead sees: a tall window upper left, a dim room, a bright ceiling edge
  float win=smoothstep(.0,.07,.34-abs(r.x+.52))*smoothstep(.0,.07,.36-abs(r.y+.46));
  win*=1.-.75*smoothstep(.035,.0,abs(r.x+.5))-.0;
  float strip=smoothstep(.10,.0,abs(r.x-.62))*smoothstep(.7,.1,abs(r.y-.1))*.35;
  return vec3(.16,.18,.2)*(.6-.5*r.y)+win*vec3(3.6,3.5,3.3)+strip*vec3(.9,1.,1.1);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res.y;
  float aa=1./res.y;
  vec4 f=texture(field,uvOf(p));
  vec2 e=1.3/fres;vec2 u=uvOf(p);
  vec2 g=vec2(texture(field,u+vec2(e.x,0)).x-texture(field,u-vec2(e.x,0)).x,-(texture(field,u+vec2(0,e.y)).x-texture(field,u-vec2(0,e.y)).x))/(2.*e*vec2(res.x/res.y,1.));
  float s=min(lift(f),1.6);
  float R=f.w/max(f.x,.001)*.62;                 // bead radius
  float edge=fwidth(f.x);
  float inside=smoothstep(TH-edge*.8,TH+edge*.8,f.x);
  float hgt=R*sqrt(s)*1.05;
  vec2 sl=g*R*.62/sqrt(max(s,.045));
  vec3 bn=normalize(vec3(-sl,1.));
  float cof=clamp(f.y/max(f.x,.001),0.,1.),cur=clamp(f.z/max(f.x,.001),0.,1.);
  // the bead is a lens: it looks at the yarns under it, larger
  vec2 q=p-inside*bn.xy*hgt*(.85+.3*bn.z);
  bool cotton=p.x>split;
  vec2 t=q*pitch;
  float px=pitch/res.y;
  vec3 m=foldN(q,cotton?4.7:1.3,cotton?.55:.8);
  Yarn y;vec3 alb=col;
  if(cotton){y=weave(t*.8+31.,2.,vec2(1.02),px);alb=mix(col,vec3(dot(col,vec3(.33))),.7);alb=mix(alb,vec3(.56,.55,.52),.62);}
  else y=weave(vec2(t.x,t.y),4.,vec2(.97),px);
  float seam=abs(p.x-split);
  float sh=1.-.62*exp(-seam*seam*res.y*res.y/(dpr*dpr*30.))-.18*smoothstep(.03,0.,cotton?seam:1.);
  m.x+=(cotton?-1.:1.)*.7*exp(-seam*42.);
  vec3 n=bend(m,y.n);
  float ao=y.ao*sh*(.82+.18*smoothstep(.0,.12,fold(q,cotton?4.7:1.3)));
  alb*=y.tone;
  float spec=.8;
  if(cotton){
    vec4 w=texture(wet,uvOf(q));
    vec2 we=3./res;vec2 uq=uvOf(q);
    float ring=abs(texture(wet,uq+vec2(we.x,0)).y-w.y)+abs(texture(wet,uq+vec2(0,we.y)).y-w.y);
    // some yarns drink further than others: the edge of a stain is a comb, not a cloud
    vec2 tc=floor(t*.8+31.);
    float th=.45+.75*h1(tc.x+3.)*vn(vec2(tc.x*.7,t.y*.12))*1.5+.5*h1(tc.y+51.)*vn(vec2(t.x*.12,tc.y*.7))*1.5;
    float wt=smoothstep(.05,.13,w.x*th);
    w.yz*=smoothstep(.02,.12,(w.y+w.z)*th);
    alb=mix(alb,alb*alb*.8+alb*.12,wt*.9);
    float pc=1.-exp(-(w.y*3.4+ring*5.)*(.6+.4*th)),pu=1.-exp(-w.z*4.*(.6+.4*th));
    alb*=mix(vec3(1),vec3(.24,.11,.045),pc);
    alb=mix(alb,alb*vec3(1.05,.42,.05)+vec3(.10,.028,0.)*(1.-wt*.4),pu);
    spec=mix(spec,2.2,wt);ao=mix(ao,mix(ao,1.,.25),wt);
  }
  // stitches of the seam
  {float sd=abs(p.x-split-(cotton?1.:-1.)*7.*dpr/res.y);float yy=p.y*res.y/(9.*dpr);float a=(fract(yy)-.5);
   float st=smoothstep(1.,.6,length(vec2(sd*res.y/(1.5*dpr),a*2.6)));
   alb=mix(alb,alb*.55+.10,st);n=normalize(mix(n,vec3((p.x-split)*0.,a,1.),st*.7));ao=mix(ao,1.,st);}
  // shadow and the bright spot a bead throws on the cloth
  float shw=0.,cau=0.;
  if(inside<1.){
    vec2 d=normalize(vec2(.72,.5));
    vec4 f1=texture(field,uvOf(p-d*.008)),f2=texture(field,uvOf(p-d*.017));
    shw=max(smoothstep(TH*.55,TH*1.5,f1.x),.8*smoothstep(TH*.6,TH*1.8,f2.x))*(1.-inside);
    cau=smoothstep(TH*1.5,TH*3.,f2.x)*(1.-inside)*(1.-.8*max(cof,cur));
  }
  vec3 c=light(alb,n,ao,spec);
  c*=1.-.62*shw;c+=cau*alb*.5;
  if(inside>0.){
    float th=hgt/.03;
    float away=dot(normalize(bn.xy+1e-5),normalize(vec2(.72,.5)))*length(bn.xy);
    vec3 under=c*(.72+1.5*pow(max(0.,away),1.6));     // light gathers on the far side
    vec3 abs3=cof*vec3(2.5,5.4,10.5)+cur*vec3(.05,1.2,5.)+(1.-cof-cur)*vec3(.07,.03,.02);
    vec3 b=under*exp(-abs3*(.25+th*1.05));
    b+=cof*vec3(.13,.036,.006)*pow(max(0.,away),1.6)*1.5;
    vec3 body=vec3(.74,.27,.018)*(.45+.75*max(0.,dot(bn,normalize(LK)))+.55*max(0.,away));
    float fleck=smoothstep(.62,.8,vn(p*res.y/dpr*.22));
    body=mix(body,vec3(.32,.05,.005),fleck*.5);
    b=mix(b,body,cur*(1.-exp(-th*3.2)));
    float fr=.03+.97*pow(1.-bn.z,4.);
    b=b*(1.-fr*.6)+room(reflect(vec3(0,0,-1),bn))*(fr*.75+.13);
    float rimd=smoothstep(.0,.16,s);
    b*=mix(.5,1.,rimd);
    c=mix(c,b,inside);
  }
  // the cup, held above the cloth
  if(cupOn>0.){
    vec2 k=(p-cup)/cupR;bool bowl=liquid>.5;
    float shd=smoothstep(1.55,.55,length(k-vec2(.62,.62)));
    c*=1.-.5*shd*cupOn;
    vec3 gl=vec3(.86,.86,.84);
    float w=aa/cupR*1.5;
    // handle
    if(!bowl){vec2 hq=k-vec2(.78,-.86);float hd=abs(length(hq)-.34)-.105;float hm=smoothstep(w,-w,hd);
      float t2=(length(hq)-.34)/.105;vec3 hn=normalize(vec3(normalize(hq)*t2,sqrt(max(0.,1.-t2*t2))+.2));
      vec3 hc=gl*(.24+.8*max(0.,dot(hn,normalize(LK))))+.8*pow(max(0.,dot(hn,normalize(normalize(LK)+vec3(0,0,1)))),60.);
      c=mix(c,hc,hm*cupOn);}
    // outside wall, seen because the cup is tilted towards us
    vec2 bk=k-vec2(0,-.24);float bd=length(bk*vec2(1.02,1.));float bm=smoothstep(1.+w,1.-w,bd);
    vec3 bnn=normalize(vec3(bk*1.1,.55));
    vec3 bc=gl*(.2+.78*max(0.,dot(bnn,normalize(LK))));
    if(bowl){float a=atan(bk.y,bk.x);float dec=smoothstep(.05,.0,abs(bd-.93))+smoothstep(.1,.02,abs(bd-.84+.03*sin(a*14.)));bc=mix(bc,bc*vec3(.12,.22,.55),clamp(dec,0.,1.));}
    c=mix(c,bc,bm*cupOn);
    float d=length(k);float lip=smoothstep(1.+w,1.-w,d);
    float rt=(d-.93)/.07;vec3 rn=normalize(vec3(k/max(d,.01)*rt,sqrt(max(0.,1.-rt*rt))+.15));
    vec3 rc=gl*(.34+.72*max(0.,dot(rn,normalize(LK))))+.9*pow(max(0.,dot(rn,normalize(normalize(LK)+vec3(0,0,1)))),50.);
    vec3 inn=gl*(.3+.5*smoothstep(-.9,.9,dot(k,vec2(.72,.5))))*(.55+.45*smoothstep(-1.,.1,k.y));
    vec2 lk=k-vec2(0,.13);float ld=length(lk*vec2(1.,1.06));float lm=smoothstep(.79+w,.79-w,ld);
    vec3 lc;
    if(bowl){float oil=smoothstep(.55,.72,fbm(lk*5.+time*.05));lc=mix(vec3(.62,.2,.012),vec3(.86,.42,.05),fbm(lk*3.+4.));lc=mix(lc,vec3(.45,.07,.004),oil*.7);
      float leaf=smoothstep(.03,.0,length((lk-vec2(-.2,-.1))*mat2(.8,.6,-1.5,2.))-.16);lc=mix(lc,vec3(.05,.13,.02),leaf);}
    else{lc=mix(vec3(.055,.02,.007),vec3(.018,.007,.003),smoothstep(.8,.2,ld));float cr=smoothstep(.1,.0,abs(ld-.75))*(.5+.8*fbm(lk*9.));lc=mix(lc,vec3(.42,.2,.07),clamp(cr,0.,1.));}
    lc+=smoothstep(.13,.06,length((lk-vec2(-.34,-.34))*mat2(.9,.5,-.5,1.7)))*.55*(bowl?.35:.6);
    lc*=.7+.3*smoothstep(-.8,-.2,k.y);
    vec3 ic=mix(inn,lc,lm);
    vec3 cc=mix(rc,ic,smoothstep(.865+w,.865-w,d));
    c=mix(c,cc,lip*cupOn);
  }
  float vg=1.-.16*pow(length((p-vec2(res.x/res.y*.5,.5))*vec2(res.y/res.x*1.5,1.5)),2.4);
  o=vec4(tone(c*vg*1.12)+(h2(gl_FragCoord.xy)-.5)/255.,1.);
}`,i=t+`
uniform sampler2D wet;uniform float dt;
void main(){
  vec2 u=gl_FragCoord.xy/res,e=1./res;
  vec4 c=texture(wet,u);
  vec2 p=gl_FragCoord.xy;
  // cotton drinks along its yarns: some run ahead
  float kx=.35+1.5*pow(vn(vec2(p.x*.05,floor(p.y)*.9)),2.),ky=.35+1.5*pow(vn(vec2(floor(p.x)*.9+40.,p.y*.05)),2.);
  vec4 l=texture(wet,u-vec2(e.x,0)),r=texture(wet,u+vec2(e.x,0)),d=texture(wet,u-vec2(0,e.y)),t=texture(wet,u+vec2(0,e.y));
  float K=.33*dt*60.;
  float al=K*kx*min(1.,(c.x+l.x)*.62),ar=K*kx*min(1.,(c.x+r.x)*.62),ad=K*ky*min(1.,(c.x+d.x)*.62),at=K*ky*min(1.,(c.x+t.x)*.72);
  al=min(al,.24);ar=min(ar,.24);ad=min(ad,.24);at=min(at,.24);
  vec4 n=c+al*(l-c)+ar*(r-c)+ad*(d-c)+at*(t-c);
  n.x*=1.-.012*dt;
  n.yz=c.yz+(n.yz-c.yz)*.8;
  o=n;
}`,a={coffee:0,curry:1,rain:2},o=1.6;function s(t,s){let c=new n(t),l=c.program(r),u=c.program(i),d=1,f=1,p=1,m=1,h=1,g=e(s.color),_=null,v=null,y=null,b=[],x=[],S=0,C=0,w=.3,T=.2,E=.3,D=.2,O=0,k=!1,A=0,j=0,M=0,N=0,P=.55,F=0,I=0,L=()=>m*.68,R=()=>Math.min(.13,m*.15)*(C===1?1.12:1),z=Math.random,B=(e,t,n,r,i=0,a=0)=>{b.length<150&&b.push({x:e,y:t,vx:i,vy:a,r:n,k:r,grow:0,trail:[],run:0,stick:.75+z()*.5})},V=(e,t,n,r=1)=>{if(B(e+(z()-.5)*.012,t+(z()-.5)*.012,(.0135+z()*.008)*r,n),F++,z()<.5*r){let r=z()*6.283,i=.03+z()*z()*.13;B(e+Math.cos(r)*i,t+Math.sin(r)*i*.8,.0022+z()*z()*.0105,n)}},H={resize(e,n,r){d=e,f=n,p=r,m=e/n,h=n/r,t.width=e,t.height=n;for(let e of[_,v,y])c.free(e);let i=Math.min(1,960/n);_=c.target(Math.round(e*i),Math.round(n*i));let a=Math.min(1,380/n);v=c.target(Math.round(e*a),Math.round(n*a)),y=c.target(v.w,v.h)},pointer(e,t,n){e===`hover`?!k&&!A&&O>.5&&(E=t*m,D=n):(E=t*m,D=Math.min(n,.86),e===`down`&&(A=0,k=!0,w=O>.4?w:E,T=O>.4?T:D-.05),e===`up`&&(k=!1),M=0)},act(e,t){M=0,e in a?(C!==a[e]&&H.act(`clean`),C=a[e],t!==0&&(A=.001,k=!1)):e===`go`?(A=.001,k=!1):e===`tilt`?P=t??.55:e===`tiltx`?N=t??0:e===`clean`&&(b=[],x=[],A=0,k=!1,O=0,F=0,I=0,c.splat(v,[],m,!0),c.splat(y,[],m,!0),s.onState({phase:`idle`}))},resting:()=>M>1.5&&!k&&!A,look(t){t.color&&(g=e(t.color))},step(e){if(S+=e,A){A+=e;let t=Math.min(1,A/3.4),n=t*t*(3-2*t);E=m*(.2+.68*n),D=.17+.05*Math.sin(t*9),A<.1&&(w=E,T=D-.1),k=t>.06&&t<1,t>=1&&(A=0,k=!1)}if(O+=((k||A?1:0)-O)*Math.min(1,e*(k?14:4)),w+=(E-w)*Math.min(1,e*16),T+=(D-T)*Math.min(1,e*16),k)for(M=0,j+=e*(C===2?46:44);j>1;)if(j--,C===2){let e=z()*6.283,t=Math.sqrt(z())*.26,n=A>0;B(n?z()*m:w+Math.cos(e)*t,n?z()*.95:T+.1+Math.sin(e)*t,.004+z()*z()*.021,2),F++}else V(w,T+R()*1.42,C);let t=Math.hypot(N,P)||1e-6,n=!1;x=[];let r=L();for(let i of b){if(i.grow=Math.min(1,i.grow+e*11),i.x>r){let t=i.r**3;i.r-=e*(.02+i.r*.9),i.vx*=.8,i.vy*=.8;let r=Math.max(0,i.r)**3,a=Math.max(.009,i.r*1.3),o=(t-r)/(a*a)*(i.k===2?150:62);o>0&&(x.push(i.x+(z()-.5)*.004,i.y,a*1.6,+(i.k===0),+(i.k===1),o),I++),n=!0;continue}let a=i.r*i.r*t*5200,o=.95*i.stick*(i.run>0?.42:1);if(a>o){let n=Math.min(.62,(a-o*.8)*.13),r=Math.sin(i.y*31+i.stick*40)*.13+Math.sin(i.y*11+i.stick*9)*.1;i.vx+=((N/t+P/t*r)*n-i.vx)*Math.min(1,e*7),i.vy+=(P/t*n-i.vy)*Math.min(1,e*7),i.run+=e}else i.vx*=1-Math.min(1,e*9),i.vy*=1-Math.min(1,e*9),Math.hypot(i.vx,i.vy)<.01&&(i.run=0);let s=Math.hypot(i.vx,i.vy);if(s>.004){if(n=!0,i.x+=i.vx*e,i.y+=i.vy*e,i.trail.unshift(i.x,i.y),i.trail.length>28&&(i.trail.length=28),s>.12&&i.r>.011&&z()<e*s*11&&b.length<130){let e=i.r*(.1+z()*z()*.32),t=Math.min(i.trail.length-2,20);B(i.trail[t],i.trail[t+1]-i.r*.6,e,i.k),i.r=Math.cbrt(Math.max(1e-9,i.r**3-e**3))}}else i.trail.length&&(i.trail.length=Math.max(0,i.trail.length-2))}for(let e=0;e<b.length;e++)for(let t=e+1;t<b.length;t++){let n=b[e],r=b[t];if(n.r<=0||r.r<=0)continue;let i=n.x-r.x,a=n.y-r.y,o=(n.r+r.r)*.82;if(i*i+a*a<o*o){let[e,t]=n.r>=r.r?[n,r]:[r,n],i=e.r**3,a=t.r**3,o=i+a;e.x+=(t.x-e.x)*(a/o),e.y+=(t.y-e.y)*(a/o),e.vx=(e.vx*i+t.vx*a)/o,e.vy=(e.vy*i+t.vy*a)/o,a>i*.4&&z()<.5&&(e.k=t.k),e.r=Math.min(.062,Math.cbrt(o)),t.r=0}}b=b.filter(e=>e.r>.0016&&e.y<1.12&&e.x>-.1&&e.x<m+.1&&e.y>-.1),n?M=0:M+=e;for(let t=0;t<2;t++)c.pass(u,y,{wet:v.tex,res:[v.w,v.h],dt:Math.min(e,.02),time:S,dpr:p}),[v,y]=[y,v];if(x.length)for(let e=0;e<x.length;e+=6){let t=x[e+5];c.splat(v,[x[e],x[e+1],x[e+2],x[e+3],x[e+4],0],m,!1,Math.min(.5,t))}F&&s.onState({phase:k||A?`running`:`done`,beads:b.filter(e=>e.x<r).length,stain:+(I>20)})},draw(){let e=[];for(let t of b){let n=t.r*(.35+.65*t.grow)*(t.grow<1?1+.35*Math.sin(t.grow*3.14):1),r=+(t.k===0),i=+(t.k===1),a=Math.hypot(t.vx,t.vy);if(e.push(t.x,t.y,n*o,r,i,n*o),a>.03){let s=Math.min(n*1.9,a*.085),c=t.vx/a,l=t.vy/a;for(let a=1;a<=3;a++){let u=a/3,d=n*(1-.36*u);e.push(t.x-c*s*u,t.y-l*s*u,d*o,r,i,n*o)}}}if(k&&C<2)for(let t=0;t<9;t++){let n=t/8,r=.0105-.003*n+Math.sin(S*40+t)*6e-4;e.push(w+Math.sin(S*23+t*.8)*.0012*n,T+R()*(.9+.5*n),r*o,+(C===0),+(C===1),r*o)}c.splat(_,e,m,!0),c.pass(l,null,{field:_.tex,wet:v.tex,res:[d,f],fres:[_.w,_.h],time:S,dpr:p,col:g,pitch:h/(s.compact?2.6:p>1.4?3.3:4.3),split:L(),cup:[w,T-(1-O)*.12],cupOn:C===2?0:Math.min(1,O*1.3),cupR:R()*(1+(1-O)*.12),liquid:C})},dispose(){c.dispose()}};return H}export{s as coffee};