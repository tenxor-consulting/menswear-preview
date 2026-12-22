import{n as e,r as t,t as n}from"./gl-CANzdtun.js";var r=t+`
uniform vec3 col,wall;
uniform float pull,span,halfH,rip,pitch;
float bell(float x){return exp(-x*x);}
void main(){
  vec2 uv=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;
  bool inserted=uv.x>.5;
  vec2 p=vec2(fract(uv.x*2.)-.5,(uv.y-.5)*2.*res.y/res.x);
  float px=2./res.x;
  float waist=1.-smoothstep(.0,halfH,abs(p.y));
  float edge=.414-.044*pull*waist+.0035*(vn(vec2(p.y*23.,sign(p.x)+4.))-.5);
  float border=min(edge-abs(p.x),halfH-abs(p.y));
  vec3 bg=wall*(1.08-.28*length(uv-vec2(.21,.13)))+.012*(h2(gl_FragCoord.xy)-.5);
  bg*=1.-.38*smoothstep(-.036,.012,border+sign(p.x)*.012);
  if(border < -px){o=vec4(tone(bg),1.);return;}
  vec2 q=vec2(p.x*.414/edge,p.y/(1.+pull*.23));
  float r=length(q);
  vec2 radius=vec2(span,.071+.22*span);
  vec2 z=q/radius;
  float oval=(length(z)-1.)*mix(radius.y,radius.x,abs(z.x)/max(1.,length(z)));
  float angle=atan(z.y,z.x);
  float join=inserted?oval:r;
  float field=inserted?bell(join/.078):exp(-r*7.);
  float stretch=pull*field;
  float wave=sin(atan(q.y,q.x)*16.+vn(q*11.)*3.);
  vec3 n=foldN(q*1.38+2.,inserted?3.1:2.1,.62-.4*pull);
  vec2 radial=q/max(.001,r);
  n.xy+=vec2(-radial.y,radial.x)*wave*pull*exp(-r*4.)*(inserted?.27:1.2);
  q.y-=stretch*.024*sign(q.y)*smoothstep(.0,.06,abs(q.y));
  bool inside=inserted&&oval<0.;
  vec2 coord=inside?mat2(.80,.60,-.60,.80)*q+3.:q;
  Yarn y=weave(coord*pitch,4.,vec2(.97,.97+.17*stretch),pitch*px);
  vec3 base=(col+vec3(.003,.004,.006))*y.tone*(inside?1.19:1.);
  float ao=y.ao;
  // A raised double row, a recessed seam and individual lockstitches.
  bool vertical=abs(q.x)<abs(q.y);
  float across=vertical?q.x:q.y,along=vertical?q.y:q.x;
  float seam=abs(across);
  vec2 dir=vertical?vec2(1,0):vec2(0,1);
  if(inserted && oval<.014){
    seam=abs(oval); across=oval; dir=normalize(z/radius+vec2(.00001));
    along=angle*floor(PI*(radius.x+radius.y)/.026)*.026/(2.*PI);
    ao*=1.-.65*step(0.,oval)*exp(-seam*105.);
    n.xy+=dir*bell((oval+.004)/.009)*.75;
  }
  float dash=abs(fract(along/.026)-.5);
  float thread=abs(seam-.015);
  float aa=max(.001,px*.65);
  float st=(1.-smoothstep(.0018,.0028+aa,thread))*(1.-smoothstep(.28,.42,dash));
  ao*=1.-.66*bell(seam/.0045)-.24*bell((thread-.003)/.003)*bell((dash-.4)/.14);
  n.xy+=dir*sign(across)*(.48*bell((seam-.019)/.009)-.85*bell((seam-.005)/.006));
  n.xy+=dir*.16*sin(along*242.)*exp(-seam*39.);
  float selvedge=1.-smoothstep(.011,.014,border);
  ao*=1.-selvedge*(.34+.18*sin((q.y+border)*620.));
  vec3 cloth=light(base,bend(normalize(n),y.n),ao,.82);
  // Warmest at the four-way join. A wider insert shares the load.
  float stress=pull*(inserted?(.34+.042/span)*field:2.1*exp(-r*5.8));
  vec3 heat=mix(vec3(1.,.53,.045),vec3(.98,.048,.009),smoothstep(.5,.94,stress));
  cloth=mix(cloth,heat*(.42+.68*y.ao)*y.tone,clamp(stress,0.,.87)*(.35+.65*ao));
  cloth=mix(cloth,(col*.44+.24)*(.8+.38*cos(thread*580.)),st);
  if(!inserted && rip>0.){
    float x=p.x/(.19*rip);
    float arc=max(0.,1.-x*x);
    float gap=arc*(.046+.046*pull)*sqrt(rip);
    float torn=abs(p.y)-gap+(.5-vn(p*vec2(220.,35.)))*.013;
    if(arc>0.){
      cloth*=1.-.77*bell(torn/.009);
      cloth+=vec3(.18,.14,.10)*bell((torn-.009)/.005)*h2(floor(p*400.));
      cloth=mix(bg*(.08+.43*smoothstep(0.,.046,-torn)),cloth,smoothstep(-px,px,torn));
    }
  }
  float jaw=halfH-abs(p.y);
  cloth*=1.-.53*exp(-max(0.,jaw-.034)*67.);
  o=vec4(tone(mix(bg,cloth,smoothstep(-px,px,border)))+(h2(gl_FragCoord.xy)-.5)/255.,1.);
}`;function i(t,i){let s=new n(t),c=s.program(r),l=e(i.color),u=i.dark,d=1,f=8,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=!1,S=0,C=0,w=()=>t.height/t.width*(.63+.145*p),T=()=>i.onState({width:f,pull:Math.round(p*24),phase:p||m||h?`running`:_?`done`:`idle`});return{resize(e,n,r){t.width=e,t.height=n,d=r},look(t){t.color&&(l=e(t.color)),t.dark!==void 0&&(u=t.dark)},act(e,t){e===`width`&&t&&(f=t),e===`clean`&&(h=g=p=m=_=v=S=C=0,x=!1),e===`go`&&(h=.001),e===`hold`&&t&&(h=0,g=.001),e===`hold`&&!t&&g&&(g<.2?h=g:m=0,g=0),e===`release`&&g&&(g=m=0),T()},pointer(e,t,n){e===`down`&&(x=!0,y=t,b=n,h=g=0),e===`move`&&x&&(m=Math.min(1,Math.hypot(t-y,n-b)/.38),p=m),e===`up`&&(x=!1,m=0)},step(e){(h||g)&&(h&&(h+=e),g&&(g+=e),m=Math.min(1,(h||g)/1.35),h>2.55&&(h=m=0)),p+=(m-p)*(1-Math.exp(-e*14)),Math.abs(m-p)<.001&&(p=m),S=Math.max(S,Math.min(7,Math.floor((p-.54)*16))),C-=e,_<S&&C<=0&&(_++,C=.055),v+=(_/7-v)*(1-Math.exp(-e*11)),Math.abs(v-_/7)<.001&&(v=_/7),T()},resting:()=>!g&&!h&&p===m&&_===S&&v===_/7,draw(){let{width:n,height:r}=t;s.pass(c,null,{res:[n,r],col:l,wall:e(u?`#414846`:`#d5d9d6`),pull:p,span:.05+f*.022,halfH:w(),rip:v,pitch:n/(d*(i.compact?5:6.6))})},paint(e,t,n){e.save(),e.translate(t/4,n/2),e.scale(t/2,t/2);for(let t of[0,1])for(let n of[-1,1])a(e,t,n*w(),n);o(e,_,v,p),e.restore()},dispose(){s.dispose()}}}function a(e,t,n,r){e.save(),e.translate(t,n);let i=e.createLinearGradient(-.053,0,.053,0);for(let[e,t]of[`#34393c`,`#999e9f`,`#fafafa`,`#868b8c`,`#383d41`].entries())i.addColorStop(e/4,t);e.fillStyle=i,e.fillRect(-.053,0,.106,r*2),e.fillStyle=`#26292b`,e.beginPath(),e.roundRect(-.438,-.035,.876,.078,.009),e.fill();let a=e.createLinearGradient(0,-.035,0,.035);for(let[e,t]of[`#626a70`,`#f4f6f6`,`#c9ccce`,`#b3b8bc`,`#92999d`,`#828789`,`#4f5559`,`#33393c`].entries())a.addColorStop(e/7,t);e.fillStyle=a,e.beginPath(),e.roundRect(-.438,-.036,.876,.072,.008),e.fill();for(let t of[-.374,-.13,.13,.374]){e.save(),e.translate(t,0),e.fillStyle=`#363a3c`,e.beginPath(),e.arc(.001,.002,.021,0,Math.PI*2),e.fill(),e.fillStyle=a,e.beginPath(),e.arc(0,0,.019,0,Math.PI*2),e.fill(),e.rotate(t*9+r),e.fillStyle=`#363a3c`,e.beginPath();for(let t=0;t<6;t++)e.lineTo(.009*Math.cos(t*Math.PI/3),.009*Math.sin(t*Math.PI/3));e.fill(),e.restore()}e.restore()}function o(e,t,n,r){e.lineCap=`round`;for(let i=-3;i<=3;i++){let a=i*.048,o=i>0?i*2:1-i*2,s=Math.max(0,1-(a/(.19*n||.001))**2)*(.046+.046*r)*Math.sqrt(n);if(e.beginPath(),o>t)e.moveTo(a-.004,-.016-s),e.lineTo(a+.004,.016+s);else for(let t of[-1,1]){let n=t*(s+.012),r=.022*Math.cos(i*7.7+t*2),o=t*(.68+.31*Math.sin(i*14.8+t));e.moveTo(a,n),e.bezierCurveTo(a+r,n-o*.053,a+r*2,n+o*.016,a+r*1.4,n-o*.04),e.quadraticCurveTo(a+r-.012,n-o*.062,a+r*.3,n-o*.03)}e.strokeStyle=`#17130f99`,e.lineWidth=.006,e.stroke(),e.strokeStyle=`#e1d3b8`,e.lineWidth=.0034,e.stroke()}}export{i as gusset};