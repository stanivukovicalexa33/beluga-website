/* Beluga: scroll drives eight continuous shots, drawn frame by frame on a canvas. No libraries. */
(function(){'use strict';
var d=document,w=window,root=d.documentElement,B=w.BELUGA,mq=w.matchMedia('(prefers-reduced-motion: reduce)');
var $=function(s,e){return(e||d).querySelector(s)},$$=function(s,e){return[].slice.call((e||d).querySelectorAll(s))};
var clamp=function(v,a,b){return v<a?a:v>b?b:v},ss=function(p,a,b){var t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t)};
/* ---- age gate ---- */
var gate=$('.kapija'),main=$('#sadrzaj'),head=$('.glava'),foot=$('.podnozje');
function lock(on){[main,head,foot].forEach(function(e){if(e)e.inert=on});root.classList.toggle('zakljucano',on)}
function seen(v){try{if(v)sessionStorage.setItem('beluga18','da');return sessionStorage.getItem('beluga18')==='da'}catch(e){return false}}
var delay=150;if(seen()){gate.hidden=true}else{delay=-1;lock(true);var sred=function(){if(gate.hidden)return;var q=$('.pitanje',gate),e=$('.znak',gate).offsetHeight,g=q.offsetTop-$('.znak',gate).offsetTop-e;gate.style.setProperty('--vr',Math.max(14,Math.round((w.innerHeight-e-g-q.offsetHeight)/2))+'px')};sred();w.addEventListener('resize',sred);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(sred);
 $('[data-da]',gate).addEventListener('click',function(){seen(1);if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(12);lock(false);ziv.forEach(live);
  begin(mq.matches?0:900);measure();if(!mq.matches)acts.forEach(function(A){A.layout()});kick();if(mq.matches){gate.hidden=true;main.focus({preventScroll:true});return}
  gate.classList.add('rez1');setTimeout(function(){gate.classList.add('rez2')},430);setTimeout(function(){gate.hidden=true;main.focus({preventScroll:true})},1650)});
 $('[data-ne]',gate).addEventListener('click',function(){gate.classList.add('ne');$('h2',gate).textContent=gate.getAttribute('data-ne-tekst');$('h2',gate).focus()})}
/* ---- sizes: small and large viewport, so the phone address bar never makes the picture jump ---- */
var probe=d.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none';d.body.appendChild(probe);
var V={};function measure(){V.w=root.clientWidth;V.h=w.innerHeight;V.s=probe.offsetHeight||V.h;V.por=V.w<=V.s}
/* ---- one act ---- */
function Act(el){var A=this;A.el=el;A.n=el.getAttribute('data-cin');A.N=+el.getAttribute('data-kadrova');A.stage=$('.bina',el);A.cv=$('canvas',el);A.ctx=A.cv.getContext('2d',{alpha:false});A.vid=$('video',el);
 A.map=el.getAttribute('data-mapa').split(',').map(function(x){return x.split(':').map(Number)});
 A.beats=$$('.takt',el).map(function(b){return{el:b,k:-1,on:null}});
 A.tags=$$('.sloj',el).map(function(b){return{el:b,on:null}});
 A.p=0;A.shown=-1;A.last=-1;A.img=[];A.near=false;A.set=''}
Act.prototype.windows=function(){this.beats.concat(this.tags).forEach(function(b){var e=b.el,m=V.por&&e.getAttribute('data-odm');if(m){m=m.split(',').map(Number);b.a=m[0];b.b=m[1]}else{var q=e.getAttribute('data-od').split(',').map(Number);b.a=q[0];b.b=q.length>1?q[1]:+e.getAttribute('data-do')}b.on=null;b.k=-1})};
Act.prototype.frame=function(p){var m=this.map,i=1;while(i<m.length-1&&p>m[i][0])i++;var a=m[i-1],b=m[i],t=clamp((p-a[0])/((b[0]-a[0])||1),0,1);return Math.round((a[1]+(b[1]-a[1])*t)*(this.N-1))};
Act.prototype.layout=function(){var A=this,W=A.stage.clientWidth,H=A.stage.clientHeight,S=V.s,s,fw,fh,x,y,d0;
 if(V.por){fw=720;fh=1440;var c=W/fw;s=clamp((S-(W<700?222:380))/(.572*fh),.78*c,1.18*c);d0=.592*fh*s;y=(+A.el.getAttribute('data-dy')||0)*fh*s;if(s<c&&(A.n==='v'||s>.9*c)){if(A.n==='v')y=.592*fh*(s-c);s=c}x=(W-fw*s)/2}
 else{fw=1600;fh=900;s=Math.min(Math.max(W/fw,H/fh),H/(.87*fh),W/(.86*fw));x=(W-fw*s)*(W<fw*s?.62:.5);y=(H-fh*s)/2}
 /* the film: tilt the view so that the health warning never covers the hands */
 A.nagib=!V.por&&A.n==='v'?-Math.max(0,y+fh*s-.9*S):0;
 A.g={s:s,x:x,y:y,w:fw*s,h:fh*s,W:W,H:H};A.stage.style.setProperty('--dno',Math.round(V.por?(A.n==='v'?Math.min(d0-.024*S,.87*S-(W<700?152:210)):d0):y+.592*fh*s)+'px');var k=Math.min(w.devicePixelRatio||1,Math.max(1,1/s),2);A.k=k;A.cv.width=Math.round(W*k);A.cv.height=Math.round(H*k);A.last=-1;
 if(A.vid){A.vid.style.width=A.g.w+'px';A.vid.style.height=A.g.h+'px';A.vid.style.transform='translate('+x+'px,'+y+'px)';A.gap=A.g.w<W-1||A.g.h<H-1}
 A.windows();
 A.tags.forEach(function(t){var f=t.el.getAttribute(V.por?'data-m':'data-d').split(',').map(Number);if(f[2]>1||(!V.por&&t.el.classList.contains('red'))){t.el.style.transform='translate('+(f[2]===2?0:x+f[0]*fw*s)+'px,'+(y+f[1]*fh*s)+'px)';return}t.el.classList.toggle('levo',f[2]===1);var tx=V.por?(f[2]===1?x+.42*fw*s-Math.max(20,W*.05):x+.58*fw*s+Math.max(20,W*.05)):x+f[0]*fw*s;t.el.style.transform='translate('+tx+'px,'+Math.max(V.por?0:H<500?76:98,y+f[1]*fh*s)+'px)'});
 var set=V.por?'m':'d';if(set!==A.set){A.set=set;A.img=[];A.queue=null;A.last=-1;if(A.vid){A.vid.removeAttribute('src');A.vid.classList.remove('ide');A.vsrc=false}if(A.near)A.load()}};
Act.prototype.url=function(i){return B.put+'kadrovi/'+this.n+this.set+'/'+('00'+i).slice(-3)+'.webp'};
/* coarse first: every 16th frame, then 8th ... so the scroll works long before everything has arrived */
Act.prototype.load=function(){var A=this;if(A.queue)return;var q=[],had={},st=[16,8,4,2,1],lim=(navigator.connection&&(navigator.connection.saveData||/2g|3g/.test(navigator.connection.effectiveType||'')))?3:5;for(var z=0;z<lim;z++)for(var i=0;i<A.N;i+=st[z])if(!had[i]){had[i]=1;q.push(i)}if(!had[A.N-1])q.splice(8,0,A.N-1);A.queue=q;var set=A.set;
 var tries={};function next(){if(!q.length||A.set!==set||A.queue!==q)return;var i=q.shift(),im=new Image();im.decoding='async';im.onload=function(){if(A.set!==set||A.queue!==q)return;A.img[i]=im;if(Math.abs(i-A.want)<=Math.abs(A.last-A.want)||A.last<0){A.last=-1;kick()}next()};im.onerror=function(){if((tries[i]=(tries[i]||0)+1)<3)q.push(i);setTimeout(next,400)};im.src=A.url(i)}
 for(var c=0;c<6;c++)next()};
Act.prototype.free=function(){this.queue=null;this.img=[];this.last=-1;this.near=false;this.set='';this.shown=-1};
Act.prototype.pick=function(i){if(this.img[i])return i;for(var k=1;k<this.N;k++){if(this.img[i-k])return i-k;if(this.img[i+k])return i+k}return-1};
Act.prototype.draw=function(p){var A=this,i=A.frame(p);A.want=i;var j=A.pick(i);if(j<0||j===A.last)return;A.last=j;var c=A.ctx,g=A.g,k=A.k;c.setTransform(k,0,0,k,0,0);c.fillStyle='#050409';c.fillRect(0,0,g.W,g.H);c.drawImage(A.img[j],g.x,g.y+A.nagib*clamp((p-.17)/.14,0,1),g.w,g.h);
 function fade(x0,y0,x1,y1,rx,ry,rw,rh){var q=c.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'#050409');q.addColorStop(1,'rgba(5,4,9,0)');c.fillStyle=q;c.fillRect(rx,ry,rw,rh)}
 if(g.x>1){var m=Math.min(g.w*.12,40+g.x*1.5);fade(g.x,0,g.x+m,0,g.x-1,0,m+1,g.H);fade(g.x+g.w,0,g.x+g.w-m,0,g.x+g.w-m,0,m+1,g.H)}
 if(g.y>1){var n=g.h*.12;fade(0,g.y,0,g.y+n,0,g.y-1,g.W,n+1)}if(g.y+g.h<g.H-1){var o=g.h*.12;fade(0,g.y+g.h,0,g.y+g.h-o,0,g.y+g.h-o,g.W,o+1)}
 for(var a=1;a<5;a++){var im=A.img[i+a*(A.dir||1)];if(im&&im.decode&&!im._d){im._d=1;im.decode().catch(function(){})}}};
Act.prototype.text=function(p){var A=this,H=V.h/((A.el.offsetHeight-A.stage.offsetHeight)||1);
 var sen=0;A.beats.forEach(function(b){var f=Math.min(.34*H,(b.b-b.a)/3),i=b.a<=0?1:ss(p,b.a,b.a+f),o=b.b>=1?1:1-ss(p,b.b-f*.7,b.b),k=Math.round((b.a<=0?A.intro:i)*o*100)/100,on=k>.01;if(on!==b.on){b.on=on;b.el.classList.toggle('vidi',on)}if(k!==b.k){b.k=k;b.el.style.setProperty('--k',k)}if(k>sen)sen=k});
 A.tags.forEach(function(t){if(p>t.a&&p<t.b&&!t.el.classList.contains('red'))sen=V.por?1:Math.max(sen,.6)});sen=Math.round(Math.min(1,sen*1.7)*50)/50;if(sen!==A.sen){A.sen=sen;A.stage.style.setProperty('--sen',sen)}
 A.tags.forEach(function(t){var on=p>t.a&&p<t.b;if(on!==t.on){t.on=on;t.el.classList.toggle('vidi',on)}});
 if(A.n==='1'){var h=p<.03;if(h!==A.h0){A.h0=h;$('.hint',A.el).style.opacity=h?1:0}}
 var hp={'3':.27,f:.555,v:.4625,h:.70}[A.n];if(hp){var cut=p>hp;if(A.cut===false&&cut&&A.near&&A.dir>0&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(10);A.cut=cut}};
Act.prototype.idle=function(p){var A=this,v=A.vid;if(!v)return;var on=p<.012&&!A.gap&&A.on&&!d.hidden;if(on&&!A.vsrc){A.vsrc=true;v.src=B.put+'video/pocetak-'+A.set+'.mp4'}
 if(on){if(v.paused){var r=v.play();if(r&&r.catch)r.catch(function(){})}}else if(!v.paused&&p>=.012){clearTimeout(A.vt);A.vt=setTimeout(function(){v.pause()},380)}v.classList.toggle('ide',on&&A.vplay===true)};
/* ---- drive loop: rests when nothing moves ---- */
var acts=$$('.cin').map(function(e){return new Act(e)}),raf=0,lt=0,smooth=.15;
var ready=0;function begin(ms){setTimeout(function(){ready=1;kick()},ms)}acts.forEach(function(A){A.intro=A.n==='1'?0:1;if(A.vid)A.vid.addEventListener('playing',function(){A.vplay=true;A.idle(A.p)})});
function target(A){var r=A.el.getBoundingClientRect();return clamp(-r.top/((r.height-A.stage.offsetHeight)||1),0,1)}
function tick(now){var dt=Math.min(100,now-(lt||now-16)),more=false;lt=now;var k=1-Math.pow(1-smooth,dt/16.667);
 acts.forEach(function(A){if(A.n==='1'&&ready&&A.intro<1){A.intro=Math.min(1,A.intro+dt/1100);more=true}if(!A.on&&A.shown>=0)return;var t=target(A);if(A.shown<0)A.shown=t;A.dir=t>=A.shown?1:-1;A.shown+=(t-A.shown)*k;if(Math.abs(t-A.shown)<.0004)A.shown=t;else more=true;A.p=A.shown;A.draw(A.p);A.text(A.p);A.idle(A.p)});
 if(vreme())more=true;if(more)raf=w.requestAnimationFrame(tick);else{raf=0;lt=0}}
function kick(){if(!raf&&!root.classList.contains('mirno'))raf=w.requestAnimationFrame(tick)}
/* ---- eighteen months ---- */
var T=$('.vreme'),fz=$$('.faza',T),bro=$('.brojac .broj',T),sl=$$('.sl img',T),tv=-1,cur='';
function vreme(){if(!T.on)return false;var y=V.h*.56,m=0,pr=[];fz.forEach(function(f,i){var r=$('.t',f).getBoundingClientRect(),p=clamp((y-r.top)/r.height,0,1);pr[i]=p;var q=Math.round(p*500)/500;if(f._p!==q){f._p=q;f.style.setProperty('--p',q)}});
 m=pr[4]>0?Math.max(1,Math.ceil(pr[4]*18)):0;var g=ss(pr[2],.15,1),b=ss(pr[4],.02,.7),key=Math.round(g*100)+'|'+Math.round(b*100);if(key!==cur){cur=key;sl[1].style.opacity=g;sl[2].style.opacity=b}if(m!==tv){tv=m;bro.textContent=m||1;bro.parentNode.classList.toggle('nula',!m)}return false}
/* ---- calm version for people who switched animations off ---- */
function calm(){var c=mq.matches;root.classList.toggle('mirno',c);if(c){ziv.forEach(live);$$('.slika').forEach(function(i){if(!i.src)i.src=B.put+'kadrovi/'+i.getAttribute('data-k').replace('*',V.por?'m':'d')});bro.textContent='18';bro.parentNode.classList.remove('nula');sl[2].style.opacity=1;fz.forEach(function(f){f.style.setProperty('--p',1)})}else{acts.forEach(function(A){A.near=false;A.set='';A.layout()});ziv.forEach(live);tv=-1;cur='';kick()}}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var A=e.target._a;A.on=e.isIntersecting;if(!A.on&&A.vid)A.vid.pause();kick()})}),pre=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!mq.matches){var A=e.target._a;if(!A.near){A.near=true;if(!A.set)A.layout();A.load();kick()}}})},{rootMargin:'160% 0px'}),far=new IntersectionObserver(function(es){es.forEach(function(e){var A=e.target._a;if(!e.isIntersecting&&A.near)A.free()})},{rootMargin:'700% 0px'});
/* ---- living photographs ---- */
var ziv=$$('video[data-ziv]'),vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;v._on=e.isIntersecting;live(v)})},{rootMargin:'30% 0px'});
function live(v){var on=v._on&&!mq.matches&&!d.hidden&&!root.classList.contains('zakljucano'),s=V.por?'m':'d';if(on&&v._s!==s){v._s=s;v.classList.remove('ide');v.src=B.put+'video/'+v.getAttribute('data-ziv')+'-'+s+'.mp4'}if(on){var r=v.play();if(r&&r.catch)r.catch(function(){})}else if(!v.paused)v.pause()}
ziv.forEach(function(v){v.addEventListener('playing',function(){v.classList.add('ide')});vio.observe(v)});
var tio=new IntersectionObserver(function(es){T.on=es[0].isIntersecting;kick()});tio.observe(T);
var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}})},{rootMargin:'0px 0px -14% 0px'});$$('[data-in]').forEach(function(e){rio.observe(e)});
/* ---- parallax of the photographs ---- */
var par=$$('.pod img[data-par]');function photos(){if(mq.matches)return;par.forEach(function(i){var r=i.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>V.h)return;var p=clamp((V.h-r.top)/(V.h+r.height),0,1);i.style.transform='translate3d(0,'+(-p*10.7).toFixed(2)+'%,0)'})}
/* ---- start ---- */
if(delay>=0)begin(delay);measure();acts.forEach(function(A){A.el._a=A;A.set='';if(!mq.matches)A.layout();io.observe(A.el);pre.observe(A.el);far.observe(A.el)});calm();photos();
w.addEventListener('scroll',function(){kick();photos()},{passive:true});
var ow=V.w,oh=V.s;w.addEventListener('resize',function(){measure();if(V.w===ow&&Math.abs(V.s-oh)<2){kick();return}ow=V.w;oh=V.s;ziv.forEach(live);if(!mq.matches)acts.forEach(function(A){A.layout()});kick();photos()});
d.addEventListener('visibilitychange',function(){ziv.forEach(live);acts.forEach(function(A){if(d.hidden&&A.vid)A.vid.pause()});kick()});
(mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){measure();calm()});
})();
