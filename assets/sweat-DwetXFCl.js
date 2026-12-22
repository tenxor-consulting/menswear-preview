import{n as e,r as t,t as n}from"./gl-CANzdtun.js";var r=t+`
uniform vec3 col,wall;uniform float mid,sc,pitch,run,swing,bob;uniform vec2 swt,wet;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bodyW(float y){return .265-.018*smoothstep(-.2,.12,y)+.012*smoothstep(.1,.5,y);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res.y;
  bool gq=p.x<mid;float cx=gq?mid*.5:mid*1.5;
  float SW=gq?swt.x:swt.y,WT=gq?wet.x:wet.y;
  vec2 k=(p-vec2(cx,.47))/sc;
  float ph=swing+(gq?0.:1.3);
  k.y+=bob*.022*abs(sin(ph));k.x+=bob*.006*sin(ph);
  float ro=bob*.025*sin(ph);k=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*k;
  float aa=1.5/(res.y*sc);
  vec3 c=wall*(1.1-.26*length((p-vec2(cx-.1,.2))*vec2(.9,.8)));
  // outline
  float ax=abs(k.x),sg=sign(k.x);
  float top=-.43+.42*max(0.,ax-.10)*(1.+ax);
  vec2 bq=vec2(ax-bodyW(k.y),max(top-k.y,k.y-.455-.008*cos(k.x*7.)));
  float dB=max(bq.x,bq.y);
  float sw=bob*.05*sin(ph)*sg;
  vec2 A=vec2(.235,-.262),B=vec2(.41+sw*.4,-.035-sw);
  vec2 dir=normalize(B-A),q=vec2(ax,k.y)-A;float al=dot(q,dir),ac=q.x*-dir.y+q.y*dir.x;
  float L=length(B-A),hw=mix(.115,.098,clamp(al/L,0.,1.));
  float dS=max(abs(ac)-hw,max(-al-.05,al-L));
  dS=-smin(-dS,-(top-k.y-.004),.05);
  float seamx=ax-(.232+.030*smoothstep(-.14,-.36,k.y)-.012*smoothstep(-.3,-.2,k.y));
  bool slv=seamx>0.&&dS<dB+.03&&k.y<.02+.2*ax&&dS<.01;
  float d=smin(dB,dS,.018);
  float nk=length((k-vec2(0,-.445))/vec2(.108,.082))-1.;float dn=nk*.085;
  float out1=max(d,-dn);
  float sh=smoothstep(.055,-.02,min(max(bq.x-.02,bq.y-.03),dS-.02));c*=1.-.22*sh;
  float cov=smoothstep(aa,-aa,d);
  if(cov>0.){
    float H=res.y*sc/dpr/pitch;vec3 r;
    if(dn<0.){ // inside of the back, seen through the neck
      Yarn y=knit(k*H,vec2(1),H/(res.y*sc));
      r=light(col*.62*y.tone,normalize(vec3(-k.x*3.,.5,.6)+vec3(y.n.xy*.4,0)),y.ao*(.42+.5*smoothstep(-.02,-.07,dn)),.3);
      float tp=k.y+.43;if(tp<.0)r=c;
      float lb=length((k-vec2(0,-.425))/vec2(.026,.012));if(max(abs(k.x)-.022,abs(k.y+.408)-.011)<0.){r=light(vec3(.04),vec3(0,0,1),1.,.4);}
    } else {
      vec3 m;vec2 uvq;float ao=1.;
      vec2 fq=k*2.1+(gq?0.:5.);
      if(slv){float nx=ac/hw;m=normalize(vec3(sg*(-dir.y)*nx*1.0,dir.x*nx*1.0,.35+sqrt(max(0.,1.-nx*nx))));uvq=vec2(ac,al);
        ao*=.62+.38*smoothstep(0.,.035,seamx);
        float hm=L-al;ao*=1.-.3*smoothstep(.0015,0.,abs(hm-.026));m=normalize(m+vec3(dir.x*sg,dir.y,0)*.35*smoothstep(.006,.0,abs(hm-.023)));
        // creases gather under the arm
        m=normalize(m+vec3(sg*.5,-.3,0.)*sin(al*70.+3.*vn(k*20.))*exp(-al*9.)*smoothstep(-.05,.1,ac)*.7);
      } else {float nx=k.x/bodyW(k.y);m=normalize(vec3(sign(nx)*pow(abs(nx),1.7)*1.25,(-.10-k.y)*.35,.35+sqrt(max(0.,1.-nx*nx))));uvq=k;
        ao*=.7+.3*smoothstep(0.,.03,-seamx+max(0.,k.y+.1)*2.);
        vec2 ap=vec2(ax-.24,k.y+.135);float a=atan(ap.y,-ap.x),l=length(ap);
        m=normalize(m+vec3(sg*sin(a),cos(a),0.)*sin(a*9.+2.*vn(k*9.))*exp(-l*7.)*smoothstep(0.,.05,l)*.55);
        float hm=.455+.008*cos(k.x*7.)-k.y;ao*=1.-.3*smoothstep(.0015,0.,abs(hm-.03));
      }
      vec3 f=foldN(fq*.75,gq?2.2:3.9,.30+.12*bob);m=bend(m,f);
      Yarn y=knit(uvq*H,vec2(1),H/(res.y*sc));
      vec3 alb=col*y.tone*(1.+.22*(h2(floor(uvq*H*vec2(1.,.5)))-.5)); // heather
      float rib=dn;
      if(rib<.021){float a=atan(k.x,k.y+.445);m=normalize(m+vec3(0,.5*(rib/.021-.5),0)+vec3(cos(a),-sin(a),0)*sin(a*190.)*.28);ao*=.72+.28*smoothstep(.021,.012,rib);}
      ao*=1.-.45*smoothstep(.006,0.,rib-.021)*step(.021,rib);
      // how far the sweat has come: arms first, then chest and collar
      float n=.045*(fbm(k*9.+3.)-.5)*2.+.012*(vn(uvq*H*.35)-.5);
      float e1=length(vec2(ax-.235,(k.y+.10)*.72))-(.02+.165*SW);
      float e2=length(vec2(k.x*1.15,(k.y+.17)*.62))-(-.10+.24*SW);
      float e3=abs(length((k-vec2(0,-.445))/vec2(1.25,1.))-.09)-(-.035+.09*SW);
      float e=min(e1,min(e2,e3))+n;
      float st=smoothstep(.008,-.012,e)*step(.01,SW);
      float ring=smoothstep(.012,.0,abs(e+.004))*step(.01,SW);
      // washing wets everything; it dries from the top, seams and hem last
      float dl=.5+.9*(k.y+.1)+.35*(fbm(k*6.)-.5)+.3*smoothstep(.05,.0,min(abs(seamx),min(-bq.x,.455-k.y)));
      float w2=WT>=.999?1.:smoothstep(-.10,.10,WT*1.75-.35-(1.-dl));w2*=step(.004,WT);
      float W=clamp(max(st,w2),0.,1.);
      alb*=mix(vec3(1),vec3(.36,.38,.42),W);alb*=1.-.12*ring*(1.-w2);
      ao=mix(ao,ao*1.04,W);
      vec3 nn=bend(m,normalize(mix(y.n,vec3(0,0,1),W*.45)));
      r=light(alb,nn,ao*y.ao,.4+1.5*W);
    }
    c=mix(c,r,cov);
  }
  float md=abs(p.x-mid)*res.y/dpr;c=mix(c,wall*1.5+.02,smoothstep(1.6,.8,md));
  o=vec4(tone(c*1.12)+(h2(gl_FragCoord.xy)-.5)/255.,1.);
}`;function i(t,i){let a=new n(t),o=a.program(r),s=1,c=1,l=1,u=1,d=e(i.color),f=i.dark,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=!1,x=0,S=!1,C=0,w=[],T=()=>u/2,E=()=>Math.min(u*(i.compact&&u<1.2?.66:.52),.93);return{resize(e,n,r){s=e,c=n,l=r,u=e/n,t.width=e,t.height=n},pointer(e){e===`down`&&(b=!0,S=!0,x=0,h=g=0),e===`up`&&(b=!1)},act(e,t){e===`hold`&&(b=!!t,t&&(S=!0,x=0,h=g=0)),e===`go`&&(S=!0,m<.98&&(y=Math.max(y,.001)),x=0,h=g=0,i.compact&&(C=4.2)),e===`dry`&&(S=!0,y=0,b=!1,x=.001),e===`clean`&&(m=h=g=y=x=C=0,b=!1,S=!1,w.length=0,i.onState({phase:`idle`}))},resting:()=>!b&&!y&&!x&&_<.004&&!w.length,look(t){t.color&&(d=e(t.color)),t.dark!==void 0&&(f=t.dark)},step(e){p+=e,C&&(C-=e)<=0&&(C=0,x=.001),y&&(y+=e)>3.6&&(y=0);let t=b||y>0;if(_+=(+!!t-_)*Math.min(1,e*7),v+=e*13*_,t&&(m=Math.min(1,m+e/3.3)),x){if((x+=e)<.7?(h=g=Math.min(1,x/.55),x>.5&&(m=0)):(h=Math.max(0,1-(x-.7)/3),g=Math.max(0,1-(x-.7)/11)),x>.5)for(let[t,n]of[[.5,h],[1.5,g]])n>.45&&Math.random()<e*7*n&&w.push({x:T()*t+(Math.random()-.5)*.5*E(),y:.47+.46*E(),v:0});x>6.2&&(x=0)}for(let t of w)t.v+=2.6*e,t.y+=t.v*e;for(;w.length&&w[0].y>1.05;)w.shift();S&&i.onState({phase:t||x||_>.01?`running`:`done`,dry:+(h<.05&&g>.2)})},draw(){a.pass(o,null,{res:[s,c],time:p,dpr:l,col:d,wall:f?[.05,.06,.057]:e(`#ced4d2`),mid:T(),sc:E(),pitch:i.compact?2.8:3.4,bob:_,swing:v,swt:[0,m],wet:[h,g]})},paint(e,t,n){e.lineCap=`round`;for(let t of w)e.strokeStyle=f?`rgba(220,235,240,.7)`:`rgba(70,90,98,.6)`,e.lineWidth=2.4*l,e.beginPath(),e.moveTo(t.x*n,t.y*n),e.lineTo(t.x*n,(t.y-Math.min(.03,t.v*.02))*n),e.stroke();if(i.compact||!(x>.7||g>.05))return;let r=Math.min(34*l,t*.07),a=t/2,o=r+14*l,s=Math.min(1,(1-g)*2)*Math.PI*2;e.fillStyle=`#fff`,e.beginPath(),e.arc(a,o,r,0,7),e.fill(),e.strokeStyle=`#171717`,e.lineWidth=2.5*l,e.stroke(),e.fillStyle=`#ffcf24`,e.beginPath(),e.moveTo(a,o),e.arc(a,o,r-5*l,-Math.PI/2,-Math.PI/2+s),e.fill(),e.lineWidth=1.5*l;for(let t=0;t<12;t++){let n=t/12*6.2832;e.beginPath(),e.moveTo(a+Math.cos(n)*r*.84,o+Math.sin(n)*r*.84),e.lineTo(a+Math.cos(n)*r*.72,o+Math.sin(n)*r*.72),e.stroke()}e.lineWidth=3*l,e.beginPath(),e.moveTo(a,o),e.lineTo(a+Math.sin(s)*r*.66,o-Math.cos(s)*r*.66),e.stroke()},dispose(){a.dispose()}}}export{i as sweat};