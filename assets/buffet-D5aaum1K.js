import{n as e,r as t,t as n}from"./gl-CANzdtun.js";import{t as r}from"./shop-CvJggth4.js";var i=t+`
uniform vec3 col,wall;uniform vec4 L,R2;uniform float mid,sc,pitch; // L,R2: full, open, popped, strain
float wide(float y,float b){float up=.40+.02*smoothstep(-.1,-.6,y);float hip=.42+.03*smoothstep(.1,.5,y);
  float w=mix(up,hip,smoothstep(-.1,.2,y));return w+b*.13*exp(-pow((y+.10)/.26,2.));}
float bandY(float x,float b){return .10+b*.085*(1.-pow(clamp(abs(x)/.5,0.,1.),1.8))+.012*(1.-x*x*4.);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res.y;
  bool gq=p.x<mid;vec4 S=gq?L:R2;
  float cx=gq?mid*.5:mid*1.5;
  vec2 k=(p-vec2(cx,.46))/sc;
  float b=S.x,x=k.x,y=k.y,aa=1.6/(res.y*sc);
  float w=wide(y,b);
  // wall and soft shadow
  vec3 c=wall*(1.1-.26*length((p-vec2(cx-.1,.2))*vec2(.9,.8)));
  float sd=abs(x-.03)-w;c*=1.-.33*smoothstep(.07,-.01,sd);
  if(abs(x)<w+aa){
    float nx=x/w,by=bandY(x,b),bh=.092,H=res.y*sc/dpr/pitch;
    // the body: a barrel, and a belly on it
    float bel=exp(-pow((y+.09-b*.03)/.23,2.));
    float dy=-2.*(y+.09-b*.03)/.053*bel*b*.16*(1.-nx*nx);
    vec3 body=normalize(vec3(pow(abs(nx),1.5)*sign(nx)*1.35,-dy*.62*-1.,.35+sqrt(max(0.,1.-nx*nx))));
    vec3 alb,m=body;Yarn yn;float ao=1.,spec=.6;
    float sx=asin(clamp(nx,-1.,1.))*w*1.15; // cloth lies round the body
    float edge=smoothstep(aa,-aa,abs(x)-w);
    float vv=S.y;                    // opening of the waist
    vec3 r=vec3(0);
    if(y<by-.004){ // shirt
      yn=weave(vec2(sx,y)*H*1.5,2.,vec2(.95),1.5*H/(res.y*sc));
      alb=vec3(.60,.635,.675);
      // the more he eats, the harder the placket works
      float tug=S.x*S.x;vec2 q=vec2(sx,y);
      
      float fo=.030*sin(q.y*39.+2.*vn(q*8.))*exp(-abs(q.x)*7.)*tug+.075*vn(q*vec2(3.4,2.1)+(gq?0.:7.));
      float e=.006;vec2 q2=q+vec2(e,0),q3=q+vec2(0,e);
      float fx=.030*sin(q2.y*39.+2.*vn(q2*8.))*exp(-abs(q2.x)*7.)*tug+.075*vn(q2*vec2(3.4,2.1)+(gq?0.:7.));
      float fy=.030*sin(q3.y*39.+2.*vn(q3*8.))*exp(-abs(q3.x)*7.)*tug+.075*vn(q3*vec2(3.4,2.1)+(gq?0.:7.));
      m=bend(body,normalize(vec3((fo-fx)/e*.7,(fo-fy)/e*.7,1.)));
      // tucked in: it blouses over the band
      float tk=smoothstep(.10,.0,by-y);m=normalize(m+vec3(.35*sin(sx*60.+3.*vn(q*20.))*tk,.75*tk,0.));ao*=1.-.55*smoothstep(.022,.0,by-y);
      float pl=abs(sx-.0)-.032;ao*=1.-.35*smoothstep(aa*3.,0.,abs(pl));
      float gape=max(0.,tug*.013*cos((y+.46-.0825)/.165*2.*PI)-abs(sx+.03)*1.);
      if(gape>0.){alb=vec3(.52,.33,.23);ao*=.5;}
      for(int i=0;i<8;i++){float yy=-1.12+float(i)*.165;if(yy>by-.05)continue;vec2 bq=vec2(sx,y-yy);float d=length(bq)-.0125;
        ao*=1.-.4*smoothstep(.008,.0,length(bq-vec2(.004,.005))-.0125)*step(0.,d);
        if(d<0.){alb=vec3(.9);m=normalize(vec3(bq*30.*smoothstep(-.005,0.,d)*2.,1.));yn.n=vec3(0,0,1);yn.tone=1.;yn.ao=1.;spec=3.;
          vec2 hq=abs(bq)-.0032;if(length(hq)<.0015){alb=vec3(.25);}}}
      alb*=yn.tone;
      r=light(alb,bend(m,yn.n),ao*mix(1.,yn.ao,.5),spec);
    } else {
      float ty=y-by;           // depth below the top of the band
      bool band=ty<bh;
      // how wide the front stands open at this height
      float gap=gq?0.:S.z*max(0.,.115*pow(max(0.,1.-ty/.34),.75))*step(ty,.34);
      float shift=band&&gq?vv:0.;
      vec2 q=vec2(sx,y);
      if(!gq&&gap>0.&&abs(x-.012)<gap){ // ordinary pair, open: striped boxers
        float st=smoothstep(.22,.3,abs(fract(sx*30.)-.5));alb=mix(vec3(.74,.80,.86),vec3(.16,.31,.58),st);
        yn=weave(q*H*1.4,2.,vec2(.95),1.4*H/(res.y*sc));alb*=yn.tone;
        if(ty<.05){alb=vec3(.78);float rb=abs(fract(ty*150.)-.5);ao*=.75+.4*rb;}
        ao*=.55+.45*smoothstep(0.,.035,gap-abs(x-.012));
        r=light(alb,bend(body,yn.n),ao*yn.ao,.5);
      } else if(gq&&band&&sx>.045&&sx<.045+shift){ // the hidden elastic
        float rb=fract(sx*170.);alb=vec3(.022);
        float l1=smoothstep(.0022,.0012,abs(ty-bh*.3)-.0022),l2=smoothstep(.0022,.0012,abs(ty-bh*.7)-.0022);
        alb=mix(alb,vec3(.62,.012,.02),max(l1,l2));
        m=normalize(body+vec3((rb-.5)*.9,0,0));
        float ed=min(sx-.045,.045+shift-sx);ao=.45+.55*smoothstep(0.,.014,ed);
        r=light(alb,m,ao,1.2)+vec3(.006);
      } else {
        // trousers: 2/2 twill with a faint check, creases, seams
        float gx=sx-(gq&&band&&sx>.045?shift:0.);
        vec2 tq=vec2(gx,y);
        yn=weave(tq*H,4.,vec2(.95),H/(res.y*sc));
        alb=col*yn.tone;
        vec2 ck=abs(fract(tq*vec2(9.,9.))-.5);alb*=1.+.10*(smoothstep(.035,.0,ck.x)+smoothstep(.035,.0,ck.y));
        float st=0.;             // stitches
        float dash=smoothstep(.35,.25,abs(fract((band?gx:y)*95.)-.5));
        if(band){
          m=normalize(body+vec3(0,(ty/bh-.5)*.7,0));
          ao*=.55+.45*smoothstep(0.,.006,ty)*smoothstep(0.,.005,bh-ty);
          st=max(smoothstep(aa*1.6,0.,abs(ty-.007)),smoothstep(aa*1.6,0.,abs(ty-bh+.007)))*dash*step(ty,bh);
          // the tab end
          float tb=abs(gx-.045);ao*=1.-.6*smoothstep(.006,.0,gx-.045)*step(.045,gx);st=max(st,smoothstep(aa*1.6,0.,abs(gx-.038))*smoothstep(.35,.25,abs(fract(y*95.)-.5)));
          // strain runs from the button when nothing gives
          if(!gq){vec2 d=vec2(sx,ty-bh*.5);float a=atan(d.y,abs(d.x));float l=length(d);float rr=sin(a*17.+vn(q*20.)*2.);m=normalize(m+vec3(0,rr*.9,0)*S.w*(1.-S.z)*smoothstep(.02,.05,l)*exp(-l*5.));}
          // belt loops
          for(int i=0;i<2;i++){float lx=(i==0?-1.:1.)*.235;float d=abs(gx-lx)-.0135;if(d<0.){m=normalize(body+vec3((gx-lx)*40.,0,.2));ao=.75+.25*smoothstep(0.,-.004,d);st=0.;}else ao*=1.-.5*smoothstep(.012,.0,d)*step(lx,gx);}
        } else {
          float leg=y-by-bh;
          ao*=.6+.4*smoothstep(0.,.02,leg);
          float side=sign(sx);float cr=abs(abs(sx)-.21-.02*leg);
          m=normalize(body+vec3(-side*sign(abs(sx)-.21-.02*leg)*.35*exp(-cr*22.)*smoothstep(.02,.2,leg),0,0));
          float e=.006,f0=fbm(q*vec2(5.,3.)),f1=fbm((q+vec2(e,0))*vec2(5.,3.)),f2=fbm((q+vec2(0,e))*vec2(5.,3.));
          m=normalize(m+vec3((f0-f1),(f0-f2),0.)/e*.045);
          // creases under a full belly
          m=normalize(m+vec3(0,.6*b*sin(leg*70.+3.*vn(q*6.))*exp(-leg*13.)*exp(-pow(abs(sx)*2.4,2.)),0));
          if(!gq){float a=atan(leg+.05,abs(sx));m=normalize(m+vec3(0,sin(a*21.+3.*vn(q*9.))*.8*S.w*(1.-S.z)*exp(-length(vec2(sx,leg))*5.),0));}
          // fly
          float fl=sx-.004;ao*=1.-.55*smoothstep(.010,.0,fl)*step(0.,fl)*step(leg,.40);
          float jx=.052*sqrt(max(0.,1.-pow(max(0.,leg-.22)/.07,2.)));
          if(leg<.29)st=max(st,smoothstep(aa*1.7,0.,abs(sx+jx))*dash);
          // slanted pockets
          float px=.30+.10*clamp(leg/.26,0.,1.);float pd=(abs(sx)-px)*.93;
          if(leg<.26){ao*=1.-.6*smoothstep(.010,.0,pd)*step(0.,pd);st=max(st,smoothstep(aa*1.7,0.,abs(pd+.009))*dash);}
        }
        alb=mix(alb,alb*1.7+.035,st*.75);
        if(gap>0.){float gd=abs(x-.012)-gap;m=normalize(m+vec3(-sign(x-.012)*exp(-gd*60.)*.9,0,0));ao*=.6+.4*smoothstep(0.,.012,gd);}
        r=light(alb,bend(m,yn.n),ao*yn.ao,.6);
      }
    }
    r*=.62+.38*smoothstep(1.,.72,abs(nx));
    c=mix(c,r,edge);
  }
  float md=abs(p.x-mid)*res.y/dpr;c=mix(c,wall*1.5+.02,smoothstep(1.6,.8,md));
  o=vec4(tone(c*1.12)+(h2(gl_FragCoord.xy)-.5)/255.,1.);
}`;function a(t,a){let c=new n(t),l=c.program(i),u=1,d=1,f=1,p=1,m=e(a.color),h=a.dark,g=0,_=0,v=0,y=0,b=0,x=0,S=0,C=!1,w=0,T={x:0,y:0,vx:0,vy:0,z:1,vz:0,a:0,va:0,on:!1},E=()=>p/2,D=()=>Math.min(p*.49,.86),O=e=>.46+(.1+e*.085+.012+.046)*D(),k=()=>a.onState({plates:_,phase:C?_>=5&&b>1?`done`:`running`:`idle`,popped:+!!b}),A=()=>{b=.001,Object.assign(T,{x:E()*1.5,y:O(v),vx:-.16,vy:-1.15,z:1,vz:1.5,a:0,va:13,on:!0})},j={resize(e,n,r){u=e,d=n,f=r,p=e/n,t.width=e,t.height=n},act(e,t){if(e===`go`&&(a.compact?S=.001:j.act(`plates`,_>=5?0:_+1)),e===`plates`){let e=Math.round(t??0);e>_&&(w=.5),_=e,C=_>0||C,_<4&&(b=0,T.on=!1),k()}e===`clean`&&(_=0,b=0,v=0,y=0,x=0,C=!1,S=0,T.on=!1,a.onState({plates:0,phase:`idle`,popped:0}))},pointer(e){e===`down`&&(C=!0,j.act(`go`))},resting:()=>!S&&!T.on&&Math.abs(y)<.002&&Math.abs(_/5-v)<.002&&w<=0&&(b===0||b>1.5),look(t){t.color&&(m=e(t.color)),t.dark!==void 0&&(h=t.dark)},step(e){g+=e,w=Math.max(0,w-e),S&&(S+=e,_=Math.min(5,Math.floor(S/.9)),S>8&&(S=0)),y+=((_/5-v)*90-y*9)*e,v+=y*e,_>=4&&v>.76&&!b&&A(),b&&(b+=e),x+=(+!!b-x)*Math.min(1,e*(b?11:9)),T.on&&(T.vy+=2.3*e,T.vz-=.9*e,T.x+=T.vx*e,T.y+=T.vy*e,T.z+=T.vz*e,T.a+=T.va*e,T.y>1.3&&(T.on=!1)),C&&k()},draw(){let t=Math.max(0,v),n=Math.min(1,t*1.35);c.pass(l,null,{res:[u,d],time:g,dpr:f,col:m,wall:h?[.05,.06,.057]:e(`#ced4d2`),mid:E(),sc:D(),pitch:a.compact?2.6:3.3,L:[t,.115*t,0,0],R2:[t,0,x,n]})},paint(e,t,n,i){let c=Math.max(0,v),l=D()*n,u=E()*.5*n,d=O(c)*n;if(o(e,u+.014*l,d,.027*l,0,1),b||o(e,E()*1.5*n+.014*l,d,.027*l,0,1),!a.compact&&c>.04){let t=u+.045*l,n=t+Math.min(.12,.115*c)*1*l,a=d+.075*l,o=.055*l;e.fillStyle=`#ffcf24`,e.fillRect(t,a,n-t,o),e.strokeStyle=`#171717`,e.lineWidth=f;for(let r=0;r<=8;r++){let i=t+.115*l*r/8;if(i>n+1)break;e.beginPath(),e.moveTo(i,a),e.lineTo(i,a+o*(r%4?.3:.6)),e.stroke()}if(_===5&&c>.93){e.font=`600 ${Math.max(24*f,.075*l)}px "Barlow Condensed", Prompt, sans-serif`,e.textAlign=`left`,e.textBaseline=`top`;let n=`+`+i(r.inch),s=e.measureText(n).width+16*f,c=Math.max(32*f,.1*l);e.fillStyle=`#ffcf24`,e.fillRect(t,a+o-1,s,c),e.fillStyle=`#171717`,e.textBaseline=`middle`,e.fillText(n,t+8*f,a+o+c*.53)}}let p=Math.min(.062*n,.17*E()*n);if(!a.compact)for(let t of[E(),E()*2])for(let r=0;r<_;r++)s(e,t*n-p*1.25,n*.86-r*p*.2-(r===_-1?w*w*.5*n*.5:0),p,f,r);if(T.on&&o(e,T.x*n,T.y*n,.027*l*T.z,T.a,Math.cos(T.a*.7)),b&&b<2.6&&!a.compact){e.save(),e.globalAlpha=Math.min(1,b*6,(2.6-b)*3);let a=Math.min(17*f,E()*n*.09);e.font=`500 ${a}px Prompt, "PingFang SC", sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`;let o=i(r.pop),s=e.measureText(o).width+22*f,c=Math.min(E()*1.5*n,t-s/2-8*f),l=.09*n;e.fillStyle=`#171717`,e.beginPath(),e.roundRect(c-s/2,l-a,s,a*2,a),e.fill(),e.fillStyle=`#fff`,e.fillText(o,c,l+f),e.restore()}},dispose(){c.dispose()}};return j}function o(e,t,n,r,i,a){e.save(),e.translate(t,n),e.rotate(i),e.scale(1,Math.max(.12,Math.abs(a))),e.fillStyle=`rgba(0,0,0,.4)`,e.beginPath(),e.arc(r*.13,r*.2,r*1.05,0,7),e.fill();let o=e.createLinearGradient(-r,-r,r,r);o.addColorStop(0,`#e3e5e6`),o.addColorStop(.4,`#9a9ea2`),o.addColorStop(1,`#4b4f53`),e.fillStyle=o,e.beginPath(),e.arc(0,0,r,0,7),e.fill(),(o=e.createLinearGradient(-r,-r,r,r)).addColorStop(0,`#5a5e62`),o.addColorStop(1,`#c2c5c8`),e.fillStyle=o,e.beginPath(),e.arc(0,0,r*.72,0,7),e.fill(),e.fillStyle=`#85898d`,e.beginPath(),e.arc(0,0,r*.66,0,7),e.fill(),e.strokeStyle=`#2a2c2f`,e.lineWidth=r*.12,e.lineCap=`round`,e.beginPath(),e.moveTo(-r*.2,-r*.2),e.lineTo(r*.2,r*.2),e.moveTo(r*.2,-r*.2),e.lineTo(-r*.2,r*.2),e.stroke(),e.fillStyle=`#08090a`;for(let[t,n]of[[-1,-1],[1,-1],[-1,1],[1,1]])e.beginPath(),e.arc(t*r*.21,n*r*.21,r*.1,0,7),e.fill();e.restore()}function s(e,t,n,r,i,a){e.save(),e.translate(t+Math.sin(a*2.4)*r*.05,n),a===0&&(e.fillStyle=`rgba(0,0,0,.22)`,e.beginPath(),e.ellipse(r*.1,r*.16,r*1.08,r*.33,0,0,7),e.fill());let o=e.createLinearGradient(-r,0,r,0);o.addColorStop(0,`#fff`),o.addColorStop(.6,`#dfe3e3`),o.addColorStop(1,`#a4abab`),e.fillStyle=o,e.beginPath(),e.ellipse(0,r*.07,r,r*.31,0,0,7),e.fill(),e.fillStyle=`#f7f8f8`,e.beginPath(),e.ellipse(0,0,r,r*.3,0,0,7),e.fill(),e.strokeStyle=`#2d6be4`,e.lineWidth=Math.max(1,i*1.2),e.beginPath(),e.ellipse(0,0,r*.88,r*.255,0,0,7),e.stroke(),(o=e.createLinearGradient(-r,0,r,0)).addColorStop(0,`#ccd2d2`),o.addColorStop(1,`#fff`),e.fillStyle=o,e.beginPath(),e.ellipse(0,r*.02,r*.62,r*.17,0,0,7),e.fill(),e.fillStyle=`#b5651d`;for(let t=0;t<4;t++)e.beginPath(),e.ellipse(Math.cos(t*2+a)*r*.35,Math.sin(t*3+a)*r*.08,r*.05,r*.025,t,0,7),e.fill();e.restore()}export{a as buffet};