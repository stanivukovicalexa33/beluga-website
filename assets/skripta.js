/* Beluga: scroll drives the continuous shots, drawn frame by frame on a canvas. No libraries. */
(function(){'use strict';
var d=document,w=window,root=d.documentElement,B=w.BELUGA,mq=w.matchMedia('(prefers-reduced-motion: reduce)');
var $=function(s,e){return(e||d).querySelector(s)},$$=function(s,e){return[].slice.call((e||d).querySelectorAll(s))};
var clamp=function(v,a,b){return v<a?a:v>b?b:v},ss=function(p,a,b){var t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t)};
/* newer browsers get AVIF and AV1, which keep dark gradients clean; older ones get WebP and H.264 */
var BM=!!(w.createImageBitmap&&w.fetch&&location.protocol!=='file:'),AV=null,AV1=!!d.createElement('video').canPlayType('video/mp4; codecs="av01.0.12M.10"'),spor=!!(navigator.connection&&(navigator.connection.saveData||/2g|3g/.test(navigator.connection.effectiveType||''))),dpr=function(){return w.devicePixelRatio||1};
var klip=function(n){return B.put+'video/'+n+(V.por?'-m':'-d')+(AV1?'-av1':'')+'.mp4'};
/* ---- age gate ---- */
var gate=$('.kapija'),main=$('#sadrzaj'),head=$('.glava'),foot=$('.podnozje');
function lock(on){[main,head,foot].forEach(function(e){if(e)e.inert=on});root.classList.toggle('zakljucano',on)}
function seen(v){try{if(v)sessionStorage.setItem('beluga18','da');return sessionStorage.getItem('beluga18')==='da'}catch(e){return false}}
var delay=150,G=null;if(seen()){gate.hidden=true}else{delay=-1;lock(true);G={cv:$('canvas',gate),img:[],bm:{},got:0,n:$('.vrata',gate).getAttribute('data-n').split(',').map(Number)};G.ctx=G.cv.getContext('2d');
 /* the crest sits on the seam of the picture; picture and question are placed together, centred as one group */
 var sred=function(){if(gate.hidden)return;var W=w.innerWidth,H=w.innerHeight,p=W<=H,fw=p?900:1600,fh=p?1600:1000,cy=p?516:316,cr=p?90:83,s=Math.max(W/fw,H/fh),q=$('.pitanje',gate).offsetHeight,g=clamp(H*.022,8,26),top=(H-(2*cr*s+g+q))/2,y=clamp(top-(cy-cr)*s,H-fh*s,0),x=(W-fw*s)/2,v=$('.vrata',gate).style;
  v.setProperty('--vx',x+'px');v.setProperty('--vy',y+'px');v.setProperty('--vw',fw*s+'px');v.setProperty('--vh',fh*s+'px');gate.style.setProperty('--pt',Math.round(Math.max(6,Math.min(y+(cy+cr)*s+g,H-q-8)))+'px');G.p=p;G.r=[x,y,fw*s,fh*s];G.k=Math.min(dpr(),2,Math.max(1,Math.sqrt(8.4e6/(W*H))));G.W=W;G.H=H};
 sred();w.addEventListener('resize',function(){if(!G.t0)sred()});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(sred);
 G.url=function(i){return B.put+'kadrovi/g'+(G.p?'m':AV&&!spor&&G.r[2]*dpr()>1750?'x':'d')+(AV?'a':'')+'/'+('00'+i).slice(-3)+(AV?'.avif':'.webp')};
 G.load=function(){if(mq.matches||gate.hidden)return;G.N=G.n[G.p?1:0];var q=[],had={};[8,4,2].concat(AV&&!spor?[1]:[]).forEach(function(z){for(var i=0;i<G.N;i+=z)if(!had[i]){had[i]=1;q.push(i)}});
  function next(){if(!q.length||gate.hidden)return;var i=q.shift(),ok=function(x){G.img[i]=x;G.got++;if(!G.dosta&&G.got>=G.N*.5)G.pusti();next()};if(BM)fetch(G.url(i)).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(ok,next);else{var m=new Image();m.onload=function(){ok(m)};m.onerror=next;m.src=G.url(i)}}for(var c=0;c<8;c++)next()};
 /* the doors come first, the scenes start loading when half of the doors are here or on the click */
 G.pusti=function(){G.dosta=1;acts.forEach(function(A){if(A.near)A.load()})};
 G.uzmi=function(i){var x=G.img[i];if(!x||G.bm[i])return;if(!BM){G.bm[i]=x;return}G.bm[i]=1;createImageBitmap(x).then(function(b){if(gate.hidden){b.close();return}G.bm[i]=b},function(){delete G.bm[i]})};
 G.blizu=function(i){for(var k=0;k<6;k++){if(G.img[i-k])return i-k;if(k&&k<3&&G.img[i+k])return i+k}return-1};
 G.kraj=function(){gate.hidden=true;for(var k in G.bm)if(G.bm[k].close)G.bm[k].close();G.bm={};G.img=[];G.cv.width=G.cv.height=1;main.focus({preventScroll:true});setTimeout(function(){root.classList.remove('ulaz')},1500)};
 /* 30 pictures a second; if one is late the nearest earlier one stays, the doors never jump back */
 G.korak=function(now){if(!G.t0)G.t0=now;var i=Math.floor((now-G.t0)*.030),c=G.ctx,j=-1,e;if(i>=G.N){G.kraj();return}
  for(e=0;e<9;e++){var u=G.blizu(i+e);if(u>=0)G.uzmi(u)}for(e in G.bm){e=+e;if(G.bm[e]!==1&&e<=i+1&&e>j)j=e}for(e in G.bm)if(+e<j&&G.bm[e]!==1){if(G.bm[e].close)G.bm[e].close();delete G.bm[e]}
  if(j>=0&&j!==G.last){G.last=j;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,G.cv.width,G.cv.height);c.setTransform(G.k,0,0,G.k,0,0);c.imageSmoothingQuality='high';c.drawImage(G.bm[j],G.r[0],G.r[1],G.r[2],G.r[3]);if(!G.on){G.on=1;gate.classList.add('rez2')}}
  var z=i/G.N;$('.sjaj',gate).style.opacity=(ss(z,0,.16)*(1-ss(z,.22,.82))).toFixed(3);w.requestAnimationFrame(G.korak)};
 $('[data-da]',gate).addEventListener('click',function(){if(G.go)return;G.go=1;seen(1);if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(12);sred();lock(false);G.pusti();ziv.forEach(live);
  begin(mq.matches?0:1500);measure();if(!mq.matches)acts.forEach(function(A){A.layout()});kick();if(mq.matches){gate.hidden=true;main.focus({preventScroll:true});return}
  gate.classList.add('rez1');root.classList.add('ulaz');G.cv.width=Math.round(G.W*G.k);G.cv.height=Math.round(G.H*G.k);for(var i=0;i<8;i++)G.uzmi(i);
  setTimeout(function(){if(G.got<9){gate.classList.add('bledi');setTimeout(G.kraj,820)}else w.requestAnimationFrame(G.korak)},520)});
 $('[data-ne]',gate).addEventListener('click',function(){gate.classList.add('ne');$('h2',gate).textContent=gate.getAttribute('data-ne-tekst');sred();$('h2',gate).focus()})}
/* ---- sizes: small and large viewport, so the phone address bar never makes the picture jump ---- */
var probe=d.createElement('div');probe.style.cssText='position:fixed;left:0;top:0;width:1px;height:100vh;height:100svh;visibility:hidden;pointer-events:none';d.body.appendChild(probe);
var V={};function measure(){V.w=root.clientWidth;V.h=w.innerHeight;V.s=probe.offsetHeight||V.h;V.por=V.w<=V.s;root.style.setProperty('--dpr',dpr())}
/* ---- one act ---- */
function Act(el){var A=this;A.el=el;A.n=el.getAttribute('data-cin');A.N=+el.getAttribute('data-kadrova');A.stage=$('.bina',el);A.cv=$('canvas',el);A.ctx=A.cv.getContext('2d',{alpha:false});A.vid=$('video',el);
 A.map=el.getAttribute('data-mapa').split(',').map(function(x){return x.split(':').map(Number)});
 A.beats=$$('.takt',el).map(function(b){return{el:b,k:-1,on:null}});
 A.tags=$$('.sloj',el).map(function(b){return{el:b,on:null}});
 if($('.vod',el)){var sv=d.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','vode');sv.setAttribute('aria-hidden','true');A.tags.forEach(function(t){if(!t.el.hasAttribute('data-t'))return;var g=d.createElementNS(sv.namespaceURI,'g');if(t.el.classList.contains('da'))g.setAttribute('class','da');g.innerHTML='<path pathLength="1"/><circle class="o" r="9"/><circle r="3.5"/>';sv.appendChild(g);t.g=g;t.tr=['data-t','data-tm'].map(function(a){return t.el.getAttribute(a).split(';').map(function(x){return x.split(',').map(function(v){return v/1000})})})});A.stage.insertBefore(sv,$('.takt',el))}
 A.tk=$('.tok',el);if(A.tk){A.tk._n=$('.broj',A.tk);A.tk._j=$('p>span',A.tk);
  /* the line takes the colours of the leaf from 40 plain pieces: a real gradient makes the graphics card stop for a moment */
  var C=[[0,140,198,63],[.28,111,168,47],[.46,224,176,48],[.62,196,133,58],[1,141,90,53]],h='';for(var i=0;i<40;i++){var y=i/39,j=0;while(j<3&&y>C[j+1][0])j++;var a=C[j],b=C[j+1],u=(y-a[0])/(b[0]-a[0]);h+='<em style="background:rgb('+[1,2,3].map(function(z){return Math.round(a[z]+(b[z]-a[z])*u)}).join()+')"></em>'}$('s',A.tk).innerHTML=h}
 A.p=0;A.shown=-1;A.last=-1;A.img=[];A.near=false;A.set=''}
Act.prototype.windows=function(){this.beats.concat(this.tags).forEach(function(b){var e=b.el,m=V.por&&e.getAttribute('data-odm');if(m){m=m.split(',').map(Number);b.a=m[0];b.b=m[1]}else{var q=e.getAttribute('data-od').split(',').map(Number);b.a=q[0];b.b=q.length>1?q[1]:+e.getAttribute('data-do')}b.on=null;b.k=-1})};
Act.prototype.frame=function(p){var m=this.map,i=1;while(i<m.length-1&&p>m[i][0])i++;var a=m[i-1],b=m[i],t=clamp((p-a[0])/((b[0]-a[0])||1),0,1);return Math.round((a[1]+(b[1]-a[1])*t)*(this.N-1))};
Act.prototype.layout=function(){var A=this,W=A.stage.clientWidth,H=A.stage.clientHeight,S=V.s,s,fw,fh,x,y,d0;
 if(V.por){fw=720;fh=1440;var c=W/fw;s=clamp((S-(W<700?222:380))/(.572*fh),.78*c,(A.n==='k'||A.n==='f'?1.05:1.18)*c);d0=.592*fh*s;y=(+A.el.getAttribute('data-dy')||0)*fh*s;if(s<c&&(A.n==='v'||s>.9*c)){if(A.n==='v')y=.592*fh*(s-c);s=c}x=(W-fw*s)/2}
 else{fw=1600;fh=900;s=Math.min(Math.max(W/fw,H/fh),H/(.87*fh),W/(.86*fw));x=(W-fw*s)*(W<fw*s?.62:.5);y=(H-fh*s)/2}
 /* the film: tilt the view so that the health warning never covers the hands */
 A.nagib=!V.por&&A.n==='v'?-Math.max(0,y+fh*s-.9*S):0;
 A.g={s:s,x:x,y:y,w:fw*s,h:fh*s,W:W,H:H};A.stage.style.setProperty('--dno',Math.round(V.por?(A.n==='v'?Math.min(d0-.024*S,.87*S-(W<700?152:210)):d0):y+.592*fh*s)+'px');var k=V.por?Math.min(dpr(),Math.max(1,1/s),2):Math.min(dpr(),2,Math.max(1,Math.sqrt(8.4e6/(W*H))));A.k=k;A.cv.width=Math.round(W*k);A.cv.height=Math.round(H*k);A.last=-1;
 if(A.vid){A.vid.style.width=A.g.w+'px';A.vid.style.height=A.g.h+'px';A.vid.style.transform='translate('+x+'px,'+y+'px)';A.gap=A.g.w<W-1||A.g.h<H-1}
 A.windows();A.lin=-1;A.tok();
 A.tags.forEach(function(t){var f=t.el.getAttribute(V.por?'data-m':'data-d').split(',').map(Number);if(f[2]>1||(!V.por&&t.el.classList.contains('red'))){t.el.style.transform='translate('+(f[2]===2?0:x+f[0]*fw*s)+'px,'+(y+f[1]*fh*s)+'px)';t.x=x+f[0]*fw*s;t.y=y+f[1]*fh*s;return}t.el.classList.toggle('levo',f[2]===1);var tx=V.por?(f[2]===1?x+.42*fw*s-Math.max(20,W*.05):x+.58*fw*s+Math.max(20,W*.05)):x+f[0]*fw*s;t.x=tx;t.y=Math.max(V.por?0:H<500?76:98,y+f[1]*fh*s);t.el.style.transform='translate('+tx+'px,'+t.y+'px)'});
 /* the plant labels keep their distance from each other and from the edge of the screen */
 if(!V.por&&A.n==='z'){var pr=0;A.tags.slice().sort(function(a,b){return a.y-b.y}).forEach(function(t){t.x=Math.min(t.x,W-t.el.offsetWidth-10);t.y=Math.max(t.y,pr);pr=t.y+t.el.offsetHeight+(H<500?9:16);t.el.style.transform='translate('+t.x+'px,'+t.y+'px)'})}
 if(AV===null)return;
 /* 2560 px pictures only where the screen can show them */
 var set=(V.por?'m':AV&&!spor&&fw*s*dpr()>1750?'x':'d')+(AV?'a':'');if(set!==A.set){A.set=set;A.img=[];A.queue=null;A.last=-1;A.brisi();if(A.vid){A.vid.removeAttribute('src');A.vid.classList.remove('ide');A.vsrc=false}if(A.near)A.load()}};
Act.prototype.url=function(i){return B.put+'kadrovi/'+this.n+this.set+'/'+('00'+i).slice(-3)+(AV?'.avif':'.webp')};
/* coarse first: every 16th frame, then 8th ... so the scroll works long before everything has arrived */
Act.prototype.load=function(){var A=this;if(G&&!G.dosta&&!mq.matches&&!gate.hidden)return;if(A.queue||!A.set)return;var q=[],had={},st=[16,8,4,2,1],lim=spor?3:AV?5:4;for(var z=0;z<lim;z++)for(var i=0;i<A.N;i+=st[z])if(!had[i]){had[i]=1;q.push(i)}if(!had[A.N-1])q.splice(8,0,A.N-1);A.queue=q;var set=A.set;
 var tries={};function next(){if(!q.length||A.set!==set||A.queue!==q)return;var i=q.shift(),ok=function(x){if(A.set!==set||A.queue!==q)return;A.img[i]=x;if(Math.abs(i-A.want)<=Math.abs(A.last-A.want)||A.last<0){A.last=-1;kick()}next()},ne=function(){if((tries[i]=(tries[i]||0)+1)<3)q.push(i);setTimeout(next,400)};
  if(BM)fetch(A.url(i)).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(ok,ne);else{var im=new Image();im.decoding='async';im.onload=function(){ok(im)};im.onerror=ne;im.src=A.url(i)}}
 for(var c=0;c<6;c++)next()};
Act.prototype.free=function(){this.queue=null;this.img=[];this.brisi();this.last=-1;this.near=false;this.set='';this.shown=-1};
Act.prototype.pick=function(i){if(this.img[i])return i;for(var k=1;k<this.N;k++){if(this.img[i-k])return i-k;if(this.img[i+k])return i+k}return-1};
/* ready pictures around the current frame; the page never waits for a picture to be unpacked */
Act.prototype.brisi=function(i,n){var b=this.bm||{};for(var k in b)if(i===undefined||(Math.abs(k-i)>9&&+k!==n)){if(b[k]&&b[k].close)b[k].close();delete b[k]}this.bm=b};
Act.prototype.trazi=function(i){var A=this,x=A.img[i],bm=A.bm;if(!x||bm[i]||A.ceka>5)return;bm[i]=1;A.ceka=(A.ceka||0)+1;createImageBitmap(x).then(function(b){A.ceka--;if(A.img[i]!==x||bm[i]!==1){b.close();if(A.img[i]===x)kick();return}bm[i]=b;if(A.last!==A.want)kick()},function(){A.ceka--;delete bm[i];if(BM){BM=false;acts.forEach(function(a){var q=a.near;a.free();a.near=q;a.layout()});kick()}})};
Act.prototype.spremna=function(i){var r=-1;for(var k in this.bm)if(this.bm[k]!==1&&(r<0||Math.abs(k-i)<Math.abs(r-i)))r=+k;return r};
/* the pointer starts on the leaf and follows it, the label stays still */
Act.prototype.vodi=function(i){var A=this,g=A.g,m=V.por?1:0;A.tags.forEach(function(t){if(!t.g)return;var T=t.tr[m],f=clamp(i/3,0,T.length-1),a=Math.min(T.length-2,Math.floor(f)),u=f-a,x=g.x+(T[a][0]+(T[a+1][0]-T[a][0])*u)*g.w,y=g.y+(T[a][1]+(T[a+1][1]-T[a][1])*u)*g.h,q;x=Math.round(x*10)/10;y=Math.round(y*10)/10;
 if(m){var X=parseFloat(getComputedStyle(t.el.firstElementChild).paddingLeft)||24,Y=t.y-12,z=g.W-X*.62;q='M'+(x+9)+' '+y+'H'+z+'V'+Y+'H'+X}else{var lx=t.x-12,k=Math.min(46,(lx-x)*.4);q='M'+(x+8)+' '+(y+(t.y-y)*8/Math.max(20,lx-k-x))+'L'+(lx-k)+' '+t.y+'H'+lx}
 if(q!==t.q){t.q=q;t.g.childNodes[0].setAttribute('d',q);for(var c=1;c<3;c++){t.g.childNodes[c].setAttribute('cx',x);t.g.childNodes[c].setAttribute('cy',y)}}})};
Act.prototype.draw=function(p){var A=this,i,j;i=A.frame(p);A.want=i;if(A.tags.length&&A.tags[0].g&&A.lin!==i){A.lin=i;A.vodi(i)}
 if(BM){var n0=A.pick(i);A.brisi(i,n0);if(n0>=0){A.trazi(n0);for(var e=1;e<6;e++){var u=i+e*(A.dir||1);if(A.img[u])A.trazi(u)}}j=A.spremna(i)}else j=A.pick(i);
 if(j<0||j===A.last)return;A.last=j;var slika=BM?A.bm[j]:A.img[j];var c=A.ctx,g=A.g,k=A.k;c.setTransform(k,0,0,k,0,0);c.imageSmoothingQuality='high';c.fillStyle='#050409';c.fillRect(0,0,g.W,g.H);c.drawImage(slika,g.x,g.y+A.nagib*clamp((p-.17)/.14,0,1),g.w,g.h);
 function fade(x0,y0,x1,y1,rx,ry,rw,rh){var q=c.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'#050409');q.addColorStop(1,'rgba(5,4,9,0)');c.fillStyle=q;c.fillRect(rx,ry,rw,rh)}
 /* a screen wider than the picture (tablets): a soft, blurred echo of the picture's edge fills the sides and melts into the dark */
 if(g.x>1){var B=A.rub||(A.rub=[document.createElement('canvas'),document.createElement('canvas')]),mm=B[0],tr=B[1],mc=mm.getContext('2d'),tc=tr.getContext('2d'),yy=g.y+A.nagib*clamp((p-.17)/.14,0,1),b=g.w*.15,q;
  if(mm.width!==20){mm.width=20;mm.height=40;tr.width=64;tr.height=40;mc.imageSmoothingQuality='high'}mc.drawImage(slika,0,0,20,40);
  [0,1].forEach(function(d){tc.globalCompositeOperation='copy';tc.drawImage(mm,d?17:.5,0,2.5,40,0,0,64,40);tc.globalCompositeOperation='source-over';tc.fillStyle='rgba(5,4,9,.5)';tc.fillRect(0,0,64,40);tc.globalCompositeOperation='destination-in';q=tc.createLinearGradient(d?64:0,0,d?0:64,0);var r=g.x/(g.x+b);q.addColorStop(r,'#000');q.addColorStop(r+(1-r)*.5,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');tc.fillStyle=q;tc.fillRect(0,0,64,40);c.drawImage(tr,d?g.W-g.x-b:0,yy,g.x+b,g.h)});
  var m=g.x+Math.min(g.w*.10,30+g.x);fade(0,0,m,0,0,0,m,g.H);fade(g.W,0,g.W-m,0,g.W-m,0,m,g.H)}
 if(g.y>1){var n=g.h*.12;fade(0,g.y,0,g.y+n,0,g.y-1,g.W,n+1)}/* the lower edge is already dark on phones, and a gradient there would hold up the scroll */if(g.y+g.h<g.H*(V.por?.86:1)-1){var o=g.h*.12;fade(0,g.y+g.h,0,g.y+g.h-o,0,g.y+g.h-o,g.W,o+1)}
 if(!BM)for(var a=1;a<5;a++){var im=A.img[i+a*(A.dir||1)];if(im&&im.decode&&!im._d){im._d=1;im.decode().catch(function(){})}}};
Act.prototype.text=function(p){var A=this,H=V.h/((A.el.offsetHeight-A.stage.offsetHeight)||1);
 var sen=0;A.beats.forEach(function(b){var f=Math.min(.34*H,(b.b-b.a)/3),i=b.a<=0?1:ss(p,b.a,b.a+f),o=b.b>=1?1:1-ss(p,b.b-f*.7,b.b),k=Math.round((b.a<=0?A.intro:i)*o*100)/100,on=k>.01;if(on!==b.on){b.on=on;b.el.classList.toggle('vidi',on)}if(k!==b.k){b.k=k;b.el.style.setProperty('--k',k)}if(k>sen)sen=k});
 A.tags.forEach(function(t){if(p>t.a&&p<t.b&&!t.el.classList.contains('red'))sen=V.por?1:Math.max(sen,.6)});sen=Math.round(Math.min(1,sen*1.7)*50)/50;if(sen!==A.sen){A.sen=sen;A.stage.style.setProperty('--sen',sen)}
 A.tags.forEach(function(t){var on=p>t.a&&p<t.b;if(on!==t.on){t.on=on;t.el.classList.toggle('vidi',on);if(t.g)t.g.classList.toggle('vidi',on)}});
 if(A.n==='1'){var h=p<.03;if(h!==A.h0){A.h0=h;$('.hint',A.el).style.opacity=h?1:0}}
 var hp={'1':.30,'3':.27,f:.555,v:.4625}[A.n];if(hp){var cut=p>hp;if(A.cut===false&&cut&&A.near&&A.dir>0&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(10);A.cut=cut}};
Act.prototype.idle=function(p){var A=this,v=A.vid;if(!v)return;var on=p<.012&&!A.gap&&A.on&&!d.hidden;if(on&&!A.vsrc){A.vsrc=true;v.src=klip('pocetak')}
 if(on){if(v.paused){var r=v.play();if(r&&r.catch)r.catch(function(){})}}else if(!v.paused&&p>=.012){clearTimeout(A.vt);A.vt=setTimeout(function(){v.pause()},380)}v.classList.toggle('ide',on&&A.vplay===true)};
/* ---- drive loop: rests when nothing moves ---- */
var acts=$$('.cin').map(function(e){return new Act(e)}),raf=0,lt=0,smooth=.15;
var ready=0;function begin(ms){setTimeout(function(){ready=1;kick()},ms)}acts.forEach(function(A){A.intro=A.n==='1'?0:1;if(A.vid)A.vid.addEventListener('playing',function(){A.vplay=true;A.idle(A.p)})});
(function(){var im=new Image(),go=function(ok){AV=ok;if(G&&!G.go)G.load();if(mq.matches)mirne();measure();acts.forEach(function(A){A.layout();if(A.near)A.load()});kick()};im.onload=function(){go(im.width>0)};im.onerror=function(){go(false)};im.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAK21kYXQSAAoIGAA2iAhoNCAyFRxHh4Xd0000wsAAAJA1jjx+lxdNuA=='})();
function target(A){var r=A.el.getBoundingClientRect();return clamp(-r.top/((r.height-A.stage.offsetHeight)||1),0,1)}
function tick(now){var dt=Math.min(100,now-(lt||now-16)),more=false;lt=now;var k=1-Math.pow(1-smooth,dt/16.667);
 acts.forEach(function(A){if(A.n==='1'&&ready&&A.intro<1){A.intro=Math.min(1,A.intro+dt/1100);more=true}if(!A.on&&A.shown>=0)return;var t=target(A);if(A.shown<0)A.shown=t;A.dir=t>=A.shown?1:-1;A.shown+=(t-A.shown)*k;if(Math.abs(t-A.shown)<.0004)A.shown=t;else more=true;A.p=A.shown;A.draw(A.p);A.text(A.p);if(A.tk)A.dani(A.p);A.idle(A.p)});
 if(more)raf=w.requestAnimationFrame(tick);else{raf=0;lt=0}}
function kick(){if(!raf&&!root.classList.contains('mirno'))raf=w.requestAnimationFrame(tick)}
/* ---- drying house: the day counter travels along a thin line beside the leaf ---- */
Act.prototype.tok=function(){var A=this,t=A.tk,g=A.g,m=V.por;if(!t)return;var x=g.x+g.w*(m?.285:.548),y=g.y+g.h*(m?.128:.12),h=g.h*(m?.385:.745);if(m)x=Math.max(x,g.W*.2);/* the number never goes under the header or off the screen */var nh=$('p',t).offsetHeight/2||40,y2=Math.min(y+h,V.s-12-nh);y=Math.max(y,(g.H<500?54:70)+nh);h=y2-y;A.th=h;t.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';t.style.height=Math.round(h)+'px';A.tq=-1};
/* the line stops at day 120 while the big number is on the screen, then runs on through the fermentation and the 18 months */
var DT=[.085,.185,.275,.425,.552,.645,.86],DQ=[0,.167,.305,.556,.556,.68,1];
Act.prototype.dani=function(p){var A=this,t=A.tk,i=0,u=function(a,b){return clamp((p-a)/(b-a),0,1)};while(i<5&&p>DT[i+1])i++;var q=DQ[i]+(DQ[i+1]-DQ[i])*u(DT[i],DT[i+1]),k=ss(p,.085,.108)*(1-ss(p,.868,.89)),r=Math.round(p*4000);if(t._k!==k){t._k=k;t.style.opacity=k.toFixed(2)}if(r===A.tq)return;A.tq=r;
 var n=p<DT[1]?1+39*u(DT[0],DT[1]):p<DT[2]?40+30*u(DT[1],DT[2]):70+50*u(DT[2],DT[3]),z=p>=DT[5],s=z?Math.min(18,1+Math.floor(18*u(DT[5],DT[6]-.012))):Math.round(n),f=z?ss(p,DT[5],DT[5]+.02):1-ss(p,.434,.452),st=p>.42&&p<.556;
 t.style.setProperty('--q',q.toFixed(4));t.style.setProperty('--y',(q*A.th).toFixed(1)+'px');t.style.setProperty('--f',f.toFixed(2));t.style.setProperty('--m',ss(p,.55,.572).toFixed(2));if(A.st!==st){A.st=st;t.classList.toggle('stoji',st)}if(A.ts!==s||A.tz!==z){A.ts=s;A.tz=z;t._n.textContent=s;t._j.textContent=t.getAttribute(z?'data-mesec':'data-dan')}};
/* ---- calm version for people who switched animations off ---- */
function mirne(){if(AV!==null)$$('.slika').forEach(function(i){if(!i.src){var k=i.getAttribute('data-k').replace('*',(V.por?'m':'d')+(AV?'a':''));i.src=B.put+'kadrovi/'+(AV?k.replace('.webp','.avif'):k)}});puna()}
/* footer as a still picture: the open, full box in calm mode or without video, the closed box after the film has ended */
function puna(z){var h=$('.hum img');if(h){$$('source',h.parentNode).forEach(function(s){s.remove()});h.src=B.put+'slike/humidor-'+(z?'kraj':'pun')+(V.por?'-m':'')+'.webp'}}
function calm(){var c=mq.matches;root.classList.toggle('mirno',c);if(c){ziv.forEach(live);mirne()}else{acts.forEach(function(A){A.near=false;A.set='';A.layout()});ziv.forEach(live);kick()}}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var A=e.target._a;A.on=e.isIntersecting;if(!A.on&&A.vid)A.vid.pause();kick()})}),pre=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!mq.matches){var A=e.target._a;if(!A.near){A.near=true;if(!A.set)A.layout();A.load();kick()}}})},{rootMargin:'160% 0px'}),far=new IntersectionObserver(function(es){es.forEach(function(e){var A=e.target._a;if(!e.isIntersecting&&A.near)A.free()})},{rootMargin:'700% 0px'});
/* ---- living photographs ---- */
var ziv=$$('video[data-ziv]'),vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(v._jed)v._bl=e.isIntersecting;else v._on=e.isIntersecting;live(v)})},{rootMargin:'30% 0px'}),
 /* the footer film plays once: it starts when at least half of it is on the screen and stays on its last picture */
 jio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;v._on=e.isIntersecting&&(e.intersectionRatio>.5||e.intersectionRect.height>.55*V.h);live(v)})},{threshold:[0,.25,.5,.51,.75,1]});
function live(v){if(v._kraj){if(v._por!==V.por){v._por=V.por;v.classList.remove('ide');puna(v._kraj===1)}return}var on=v._on&&!mq.matches&&!d.hidden&&!root.classList.contains('zakljucano'),s=V.por?'m':'d';if((on||v._bl&&!mq.matches)&&v._s!==s){v._s=s;v.classList.remove('ide');v.preload='auto';v.src=klip(v.getAttribute('data-ziv'))}if(on){var r=v.play();if(r&&r.catch)r.catch(function(x){if(v._jed&&x&&x.name!=='AbortError'){v._kraj=2;v._por=V.por;puna()}})}else if(!v.paused)v.pause()}
ziv.forEach(function(v){v._jed=v.getAttribute('data-ziv')==='humidor';v.addEventListener('playing',function(){v.classList.add('ide')});if(v._jed){v.addEventListener('ended',function(){v._kraj=1;v._por=V.por});jio.observe(v)}vio.observe(v)});
var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}})},{rootMargin:'0px 0px -14% 0px'});$$('[data-in]').forEach(function(e){rio.observe(e)});
/* ---- start ---- */
if(delay>=0)begin(delay);measure();acts.forEach(function(A){A.el._a=A;A.set='';if(!mq.matches)A.layout();io.observe(A.el);pre.observe(A.el);far.observe(A.el)});calm();
w.addEventListener('scroll',kick,{passive:true});
var ow=V.w,oh=V.s;w.addEventListener('resize',function(){measure();if(V.w===ow&&Math.abs(V.s-oh)<2){kick();return}ow=V.w;oh=V.s;ziv.forEach(live);if(!mq.matches)acts.forEach(function(A){A.layout()});kick()});
d.addEventListener('visibilitychange',function(){ziv.forEach(live);acts.forEach(function(A){if(d.hidden&&A.vid)A.vid.pause()});kick()});
(mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){measure();calm()});
})();
