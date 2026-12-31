/* Beluga: scroll drives the continuous shots, drawn frame by frame on a canvas. No libraries. */
(function(){'use strict';
var d=document,w=window,root=d.documentElement,B=w.BELUGA,mq=w.matchMedia('(prefers-reduced-motion: reduce)');
var $=function(s,e){return(e||d).querySelector(s)},$$=function(s,e){return[].slice.call((e||d).querySelectorAll(s))};
var clamp=function(v,a,b){return v<a?a:v>b?b:v},ss=function(p,a,b){var t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t)};
/* newer browsers get AVIF and AV1, which keep dark gradients clean; older ones get WebP and H.264 */
var BM=!!(w.createImageBitmap&&w.fetch&&location.protocol!=='file:'),AV=null,AV1=!!d.createElement('video').canPlayType('video/mp4; codecs="av01.0.12M.10"'),spor=!!(navigator.connection&&(navigator.connection.saveData||/2g|3g/.test(navigator.connection.effectiveType||''))),dpr=function(){return w.devicePixelRatio||1};
var kad=function(m,f){return B.put+'kadrovi/'+m+'/'+f+(B.v&&B.v[m]?'?v='+B.v[m]:'')};
var klip=function(n){return B.put+'video/'+n+(V.por?'-m':'-d')+(AV1?'-av1':'')+'.mp4'+(B.v&&B.v.video?'?v='+B.v.video:'')};
/* ---- age gate ---- */
var gate=$('.kapija'),main=$('#sadrzaj'),head=$('.glava'),foot=$('.podnozje');
function lock(on){[main,head,foot].forEach(function(e){if(e)e.inert=on});root.classList.toggle('zakljucano',on)}
function seen(v){try{if(v)sessionStorage.setItem('beluga18','da');return sessionStorage.getItem('beluga18')==='da'}catch(e){return false}}
var delay=150,G=null;if(seen()){gate.hidden=true}else{delay=-1;lock(true);G={cv:$('canvas',gate),img:[],bm:{},got:0,n:$('.vrata',gate).getAttribute('data-n').split(',').map(Number)};G.ctx=G.cv.getContext('2d');
 /* the crest sits on the seam of the picture; picture and question are placed together, centred as one group */
 var sred=function(){if(gate.hidden)return;var W=w.innerWidth,H=w.innerHeight,p=W<=H,fw=p?900:1600,fh=p?1600:1000,cy=p?516:316,cr=p?90:83,s=Math.max(W/fw,H/fh),q=$('.pitanje',gate).offsetHeight,g=clamp(H*.022,8,26),top=(H-(2*cr*s+g+q))/2,y=clamp(top-(cy-cr)*s,H-fh*s,0),x=(W-fw*s)/2,v=$('.vrata',gate).style;
  v.setProperty('--vx',x+'px');v.setProperty('--vy',y+'px');v.setProperty('--vw',fw*s+'px');v.setProperty('--vh',fh*s+'px');gate.style.setProperty('--pt',Math.round(Math.max(6,Math.min(y+(cy+cr)*s+g,H-q-8)))+'px');G.p=p;G.r=[x,y,fw*s,fh*s];G.k=Math.min(dpr(),2,Math.max(1,Math.sqrt(8.4e6/(W*H))));G.W=W;G.H=H};
 sred();w.addEventListener('resize',function(){if(!G.t0)sred()});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(sred);
 G.url=function(i){return kad('g'+(G.p?'m':AV&&!spor&&G.r[2]*dpr()>1750?'x':'d')+(AV?'a':''),('00'+i).slice(-3)+(AV?'.avif':'.webp'))};
 G.load=function(){if(mq.matches||gate.hidden)return;G.N=G.n[G.p?1:0];var q=[],had={};[8,4,2].concat(AV&&!spor?[1]:[]).forEach(function(z){for(var i=0;i<G.N;i+=z)if(!had[i]){had[i]=1;q.push(i)}});
  function next(){if(!q.length||gate.hidden)return;var i=q.shift(),ok=function(x){G.img[i]=x;G.got++;if(!G.dosta&&G.got>=G.N*.5)G.pusti();next()};if(BM)fetch(G.url(i)).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(ok,next);else{var m=new Image();m.onload=function(){ok(m)};m.onerror=next;m.src=G.url(i)}}for(var c=0;c<8;c++)next()};
 /* the doors come first, the scenes start loading when half of the doors are here or on the click */
 G.pusti=function(){G.dosta=1;acts.forEach(function(A){if(A.near)A.load()})};
 G.uzmi=function(i){var x=G.img[i];if(!x||G.bm[i])return;if(!BM){G.bm[i]=x;return}G.bm[i]=1;createImageBitmap(x).then(function(b){if(gate.hidden){b.close();return}G.bm[i]=b},function(){delete G.bm[i]})};
 G.blizu=function(i){for(var k=0;k<6;k++){if(G.img[i-k])return i-k;if(k&&k<3&&G.img[i+k])return i+k}return-1};
 G.kraj=function(){gate.hidden=true;bezVrata();for(var k in G.bm)if(G.bm[k].close)G.bm[k].close();G.bm={};G.img=[];G.cv.width=G.cv.height=1;main.focus({preventScroll:true});setTimeout(function(){root.classList.remove('ulaz')},1500)};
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
var V={};function measure(){V.w=root.clientWidth;V.h=w.innerHeight;V.s=probe.offsetHeight||V.h;V.por=V.w<=V.s;root.classList.toggle('n76',V.s<=760);root.classList.toggle('n60',V.s<=600);root.style.setProperty('--dpr',dpr())}
/* ---- iPhone and iPad: Safari paints the area under its lower bar with the colour of the element fixed to the edge ---- */
var iv=null,Z=null,TON={'1':[[0,[7,22,42]],[.36,[36,21,14]]],polje:[[0,[11,8,9]]],z:[[0,[36,24,18]]],m:[[0,[33,23,14]]],ruke:[[0,[11,8,9]]],'2':[[0,[38,24,16]]],f:[[0,[28,20,14]]],k:[[0,[9,20,40]],[.45,[27,18,12]]],'3':[[0,[7,24,46]]],podnozje:[[0,[5,10,20]]]};
if(w.CSS&&CSS.supports&&CSS.supports('-webkit-touch-callout','none')){iv=d.createElement('div');iv.className='ivica';iv.setAttribute('aria-hidden','true');d.body.appendChild(iv)}
/* every change of colour along the page: from where, over what distance, to which colour */
function zone(){Z=[];$$('.cin,.odeljak,.podnozje').forEach(function(e){var A=e._a;if(A)(TON[A.n]||TON.ruke).forEach(function(q,i){Z.push(i?{y:A.na(q[0]),d:.1*A.len,c:q[1]}:A.ul?{y:A.y0,d:A.ul,c:q[1]}:{y:A.y0-V.s,d:V.s*.1,c:q[1]})});else{var k=e.className.split(' ').pop();Z.push({y:e.getBoundingClientRect().top+w.scrollY-V.s-.2*V.s,d:.2*V.s,c:(TON[k]||TON.ruke)[0][1],kraj:k==='podnozje'})}})}
function boja(){if(!iv||!V.por)return;if(!Z)zone();var c=null,kr=false;Z.forEach(function(z){var t=Math.round(clamp((Y-z.y)/z.d,0,1)*6)/6;c=c?c.map(function(v,i){return v+(z.c[i]-v)*t}):z.c;if(z.kraj)kr=t===1});c='rgb('+c.map(Math.round).join()+')';if(c!==iv._c){iv._c=c;iv.style.backgroundColor=c}kr=kr||w.innerHeight>V.s+20;if(kr!==iv._t){iv._t=kr;iv.classList.toggle('tanka',kr)}}
/* ---- phone film: every scene is one dense film which the video chip of the phone unpacks, picture by picture, exactly where the finger is.
   Unpacking separate pictures took the processor too long, so the scene stuttered under a slow finger. Phones without this ability keep the pictures ---- */
var VD=!!(w.VideoDecoder&&w.EncodedVideoChunk&&w.fetch&&w.ReadableStream&&w.isSecureContext&&location.protocol!=='file:')&&!spor&&!/[?&]slike\b/.test(location.search),filmovi={},platna=[],red=[],cita=null;
function Film(n){var F=this;F.n=n;F.c={};F.k=0;F.u={};F.br=0;F.pos=-1;F.cilj=-1;F.smer=1;F.brz=0;F.ima=0;F.gr=0;F.ts=0;F.m={};F.P=0}
Film.prototype.ucitaj=function(hitno){var F=this;if(F.tece||F.gotov)return;if(cita&&!hitno){if(red.indexOf(F)<0)red.push(F);return}F.tece=1;cita=F;
 var kraj=function(){F.tece=0;if(cita===F)cita=null;while(red.length&&!cita){var q=red.shift();if(!q.gotov&&!q.tece)q.ucitaj()}};
 fetch(kad('film',F.n+'.bin')).then(function(r){if(!r.ok||!r.body)throw 0;var R=r.body.getReader(),b=new Uint8Array(+r.headers.get('content-length')||4e6),n=0;
  function dalje(){return R.read().then(function(x){if(x.value){if(n+x.value.length>b.length){var v=new Uint8Array(Math.max(b.length*1.5,n+x.value.length)|0);v.set(b.subarray(0,n));b=v}b.set(x.value,n);n+=x.value.length;F.b=b;
   if(!F.H&&n>4){var l=new DataView(b.buffer).getUint32(0,true);if(n>=l+4){var H=JSON.parse(new TextDecoder().decode(b.subarray(4,4+l))),o=l+4,s=atob(H.d),d_=new Uint8Array(s.length);for(var i=0;i<s.length;i++)d_[i]=s.charCodeAt(i);F.o=[o];H.s.forEach(function(z){F.o.push(o+=z)});F.N=H.s.length;F.P=H.p;F.g=H.g;F.v=H.v;F.x={};H.x.forEach(function(i){F.x[i]=1});F.w=H.w;F.h=H.h;F.cfg={codec:H.c,codedWidth:H.w,codedHeight:H.h,description:d_,optimizeForLatency:true};F.H=H;
     VideoDecoder.isConfigSupported(F.cfg).then(function(q){if(!q.supported)throw 0;F.ok=1;F.hrani();kick()}).catch(odustani)}}
   if(F.H){var pre=F.ima;while(F.ima<F.N&&F.o[F.ima+1]<=n)F.ima++;if(pre!==F.ima&&F.ceka)F.hrani()}}
   if(x.done){if(!F.H||F.ima<F.N)throw 0;F.gotov=1;kraj();return}return dalje()})}return dalje()}).catch(function(){F.H=null;F.ok=0;F.ima=0;kraj();if(++F.gr<4)setTimeout(function(){if(VD)F.ucitaj(1)},700*F.gr);else odustani()})};
/* anything unexpected: back to the separate pictures, the scene is never left empty */
function odustani(){if(!VD)return;VD=false;red=[];for(var n in filmovi)filmovi[n].spavaj();acts.forEach(function(a){var q=a.near;a.free();a.film=null;a.near=q;a.layout()});kick()}
Film.prototype.otvori=function(){var F=this,D;F.pos=-1;F.u={};F.br=0;F.m={};D=F.D=new VideoDecoder({output:function(f){if(F.D===D)F.izlaz(f);else f.close()},error:function(){if(F.D!==D)return;F.D=null;F.br=0;F.u={};F.cilj=-1;if(++F.gr>4)odustani();else setTimeout(kick,60)}});D.configure(F.cfg)};
Film.prototype.spavaj=function(){var F=this,D=F.D;F.D=null;F.radi=false;clearTimeout(F.st);for(var k in F.c)platna.push(F.c[k]);F.c={};F.k=0;F.u={};F.br=0;F.pos=-1;F.cilj=-1;while(platna.length>14){var c=platna.pop();c.width=c.height=0}if(D)try{D.close()}catch(e){}};
/* how far a picture is from the wanted one; the opening strip runs in a circle */
Film.prototype.dalj=function(i){var F=this,z=(i-F.cilj)*F.smer;if(F.petlja){if(i>=F.P)return 99;z=(z+F.P)%F.P;return z>F.P/2?(F.P-z)*2:z}if(i<F.P)return 99;return z<0?-z*2:z};
Film.prototype.izlaz=function(f){var F=this,i=F.m[f.timestamp],c;delete F.m[f.timestamp];F.br=Math.max(0,F.br-1);delete F.u[i];F.zad=performance.now();F.gr=0;
 if(i!==undefined&&!F.c[i]&&F.dalj(i)<24){if(F.k>=12){var j=-1,m=-1;for(var k in F.c){var z=F.dalj(+k);if(z>m){m=z;j=k}}if(m>F.dalj(i)){c=F.c[j];delete F.c[j];F.k--}}else c=platna.pop()||d.createElement('canvas');
  if(c){if(c.width!==F.w||c.height!==F.h){c.width=F.w;c.height=F.h}try{(c._x||(c._x=c.getContext('2d',{alpha:false}))).drawImage(f,0,0,F.w,F.h);F.c[i]=c;F.k++;F.bilo=1;if(MR)MR.d++}catch(e){platna.push(c)}}}
 f.close();F.hrani();kick()};
Film.prototype.hrani=function(){var F=this,g=F.g,t=F.cilj,e,j,q=[];if(!F.ok||!F.radi||t<0)return;if(!F.D){try{F.otvori()}catch(x){odustani();return}}
 var a=F.petlja?0:F.P,b=F.petlja?F.P:F.N,put=function(j){if(F.petlja)j=((j%b)+b)%b;if(j>=a&&j<b)q.push(j)};
 if(F.brz>4){j=t+Math.round(F.smer*Math.min(F.brz,g));put(clamp(j-j%g,a-a%g,b-1));put(t-t%g)}else for(e=0;e<6;e++)put(t+e*F.smer);
 F.ceka=false;for(e=0;e<q.length&&F.br<9;e++){j=q[e];if(F.c[j]||F.u[j])continue;if(j>=F.ima){F.ceka=true;continue}var k=j-j%g,x=F.pos>=k&&F.pos<j?F.pos+1:k;
  for(;x<=j;x++){var s=F.ts+=1000;F.m[s]=x;F.u[x]=1;F.br++;try{F.D.decode(new EncodedVideoChunk({type:x%g?'delta':'key',timestamp:s,data:F.b.subarray(F.o[x],F.o[x+1])}))}catch(z){F.D=null;F.br=0;F.u={};F.cilj=-1;if(++F.gr>4)odustani();else setTimeout(kick,60);return}}F.pos=j}
 /* a decoder that holds its last pictures back is asked for them; one that never answers is given up */
 if(F.br&&!F.st){var od=performance.now();F.st=setTimeout(function(){F.st=0;if(!F.br||!F.D)return;if((F.zad||0)<od&&F.D.flush){if(!F.bilo&&!d.hidden&&(F.nem=(F.nem||0)+1)>12){odustani();return}var D=F.D;F.pos=-1;D.flush().then(function(){if(F.D===D){F.u={};F.br=0;F.hrani()}},function(){})}else F.hrani()},180)}};
Film.prototype.postavi=function(i,petlja,brz,smer){var F=this;if(F.cilj===i&&F.petlja===petlja&&F.radi){return}F.radi=true;F.petlja=petlja;F.brz=brz;F.smer=smer;F.cilj=i;F.hrani()};
/* which picture belongs to this moment, and the next one while the finger is slow */
Act.prototype.kadar=function(p){var A=this,F=A.film,m=A.map,i=1,dt=A.dt||16;while(i<m.length-1&&p>m[i][0])i++;var a=m[i-1],b=m[i],q=(a[1]+(b[1]-a[1])*clamp((p-a[0])/((b[0]-a[0])||1),0,1))*(A.T-1),P=F.P,j=-1,j2=-1,u=0,k;
 if(F.v){var w_=F.v,y_=1,r_=clamp(q/(A.T-1),0,1);A.lt=r_;while(y_<w_.length-1&&r_>w_[y_][0])y_++;q=w_[y_-1][1]+(w_[y_][1]-w_[y_-1][1])*(r_-w_[y_-1][0])/(w_[y_][0]-w_[y_-1][0])}
 A.want=Math.round(q);if(!F.ok)return null;
 if(P){/* the opening strip runs until the first scroll, then it hurries to the start of a label and the scene takes over */
  if(p<.004&&(A.fa||A.ff===undefined||A.ff<.6)){A.iz_=0;A.vp=Math.min(1,(A.vp||0)+dt/800);A.fa=(A.fa||.01)+dt*.03*A.vp;if(A.fa>=P)A.fa-=P;A.ff=0;A.jos=true}
  else if(A.fa){if(!A.iz_)A.iz_=A.fa<P*.3?-A.fa/170:(P-A.fa)/250;A.fa+=dt*A.iz_;A.jos=true;if(A.fa<=0||A.fa>=P){A.fa=0;A.vp=0;A.iz_=0;A.ff=0;A.hv=1}}
  if(A.fa){i=Math.min(P-1,Math.floor(A.fa));F.postavi(i,true,Math.abs(A.iz_||.03)*16,A.iz_<0?-1:1);if(F.c[i])j=i;else{k=99;for(var z in F.c)if(+z<P&&F.dalj(+z)<k){k=F.dalj(+z);j=+z}}return j<0?null:[j,-1,0]}}
 var c=A.miran?Math.round(q):q,pre=A.ff===undefined?c:A.ff;if(A.hv){A.ff=pre+(c-pre)*(1-Math.pow(.66,dt/16.7));if(Math.abs(c-A.ff)<1)A.hv=0;A.jos=true}else if(A.miran&&Math.abs(c-pre)<1){A.ff=Math.abs(c-pre)<.03?c:pre+(c-pre)*.25;if(A.ff!==c)A.jos=true}else A.ff=c;
 var f=A.ff,v=Math.abs(f-pre)*16.7/dt;F.postavi(P+Math.round(f),false,v,f>pre?1:f<pre?-1:F.smer);var dn=P+Math.floor(f);if(F.c[dn]&&F.c[dn+1]&&v<1.6&&!F.x[Math.floor(f)]){j=dn;j2=dn+1;u=Math.round((f-Math.floor(f))*20)/20;if(u===0)j2=-1;if(u===1){j=j2;j2=-1;u=0}}
 else{k=1e9;for(z in F.c){z=+z;if(z>=P&&Math.abs(z-P-f)<k){k=Math.abs(z-P-f);j=z}}if(A.last>=P&&!F.c[A.last]&&Math.abs(A.last-P-f)<=k)return null}
 return j<0?null:[j,j2,u]};
/* ?mera on the address shows how the phone keeps up */
var MR=/[?&]mera\b/.test(location.search)?{d:0,n:0,s:0,t:0,x:0}:null;if(MR){MR.e=d.createElement('div');MR.e.style.cssText='position:fixed;left:8px;top:92px;z-index:99;font:12px/1.4 monospace;background:#000c;color:#fff;padding:6px 8px;white-space:pre;pointer-events:none';d.body.appendChild(MR.e)}
/* ---- one act ---- */
function Act(el){var A=this;A.el=el;A.n=el.getAttribute('data-cin');A.N=+el.getAttribute('data-kadrova');A.stage=$('.bina',el);A.cv=$('canvas',el);A.ctx=A.cv.getContext('2d',{alpha:false});A.vid=$('video',el);
 A.mape=['data-mapa','data-mapam'].map(function(q){return(el.getAttribute(q)||el.getAttribute('data-mapa')).split(',').map(function(x){return x.split(':').map(Number)})});A.map=A.mape[0];
 A.beats=$$('.takt',el).map(function(b){return{el:b,k:-1,on:null}});
 A.tags=$$('.sloj',el).map(function(b){return{el:b,on:null}});
 if($('.vod',el)){var sv=d.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','vode');sv.setAttribute('aria-hidden','true');A.tags.forEach(function(t){if(!t.el.hasAttribute('data-t'))return;var g=d.createElementNS(sv.namespaceURI,'g');if(t.el.classList.contains('da'))g.setAttribute('class','da');g.innerHTML='<path pathLength="1"/><circle class="o" r="9"/><circle r="3.5"/>';sv.appendChild(g);t.g=g;t.tr=['data-t','data-tm'].map(function(a){return t.el.getAttribute(a).split(';').map(function(x){return x.split(',').map(function(v){return v/1000})})})});A.stage.insertBefore(sv,$('.takt',el))}
 A.tk=$('.tok',el);if(A.tk){A.tk._n=$('.broj',A.tk);A.tk._j=$('p>span',A.tk);
  /* the line takes the colours of the leaf from 40 plain pieces: a real gradient makes the graphics card stop for a moment */
  var C=[[0,140,198,63],[.28,111,168,47],[.46,224,176,48],[.62,196,133,58],[1,141,90,53]],h='';for(var i=0;i<40;i++){var y=i/39,j=0;while(j<3&&y>C[j+1][0])j++;var a=C[j],b=C[j+1],u=(y-a[0])/(b[0]-a[0]);h+='<em style="background:rgb('+[1,2,3].map(function(z){return Math.round(a[z]+(b[z]-a[z])*u)}).join()+')"></em>'}$('s',A.tk).innerHTML=h}
 A.p=0;A.shown=-1;A.last=-1;A.img=[];A.near=false;A.set=''}
Act.prototype.windows=function(){this.beats.concat(this.tags).forEach(function(b){var e=b.el,m=V.por&&e.getAttribute('data-odm');if(m){m=m.split(',').map(Number);b.a=m[0];b.b=m[1]}else{var q=e.getAttribute('data-od').split(',').map(Number);b.a=q[0];b.b=q.length>1?q[1]:+e.getAttribute('data-do')}b.on=null;b.k=-1})};
Act.prototype.frame=function(p){var m=this.map,i=1;while(i<m.length-1&&p>m[i][0])i++;var a=m[i-1],b=m[i],t=clamp((p-a[0])/((b[0]-a[0])||1),0,1);return Math.round((a[1]+(b[1]-a[1])*t)*(this.T-1))};
/* where the act stands on the page. iz = the zone in which the next section slides over the standing scene (only after the first act); the other scenes follow one below another */
Act.prototype.mera=function(){Z=null;var A=this,e=A.el,st=A.stage.offsetHeight,r=e.getBoundingClientRect(),p=e.previousElementSibling,n=e.nextElementSibling||foot,m=function(q){return q?Math.max(0,-parseFloat(getComputedStyle(q).marginTop)||0):0},cin=function(q){return!!q&&q.classList.contains('cin')};
 A.y0=r.top+w.scrollY;A.ul=cin(p)?Math.max(0,m(e)-st):0;A.st=st;A.iz=m(n)>.5*st?(cin(n)?Math.max(0,m(n)-st):m(n)):0;A.pokriva=false;A.tece=V.por&&A.n!=='1'&&A.n!=='v';A.len=Math.max(1,r.height-st-A.ul-A.iz)};
/* phone: the next scene reaches up to the end of the last text, so no empty dark stretch is left between them */
Act.prototype.spoj=function(){var A=this,n=A.el.nextElementSibling||foot,b=A.beats[A.beats.length-1],k,i,z=0,H=A.stage.offsetHeight;if(!n||A.n==='1'||A.n==='v')return;if(!V.por||mq.matches){n.style.marginTop='';return}
 k=b?b.el.children:[];for(i=0;i<k.length;i++)if(k[i].offsetHeight)z=Math.max(z,k[i].offsetTop+k[i].offsetHeight);n.style.marginTop=-Math.round(clamp(H-z-.055*H,.07*H,.27*H))+'px'};
Act.prototype.na=function(p){return this.y0+this.ul+p*this.len};
Act.prototype.layout=function(){var A=this,W=A.stage.clientWidth,H=A.stage.clientHeight,S=V.s,s,fw,fh,x,y,d0;A.map=A.mape[V.por?1:0];
 if(V.por){fw=720;fh=1440;var c=W/fw,tx=0;if(W<700)A.beats.forEach(function(b){var k=b.el.children,a=0,z=0;for(var i=0;i<k.length;i++)if(k[i].offsetHeight){if(!z)a=k[i].offsetTop;z=Math.max(z,k[i].offsetTop+k[i].offsetHeight)}tx=Math.max(tx,z-a)});
  /* the picture gets all the room that the longest text of this act leaves */
  s=clamp((S-(W<700?clamp(tx+(A.n==='1'?66:A.n==='f'?62:46),150,262):380))/(.572*fh),.78*c,(A.n==='k'||A.n==='f'?1.05:1.18)*c);d0=.592*fh*s;y=(+A.el.getAttribute('data-dy')||0)*fh*s;if(s<c&&(A.n==='v'||s>(A.n==='f'?.95:.9)*c)){if(A.n==='v')y=.592*fh*(s-c);s=c}x=(W-fw*s)/2}
 else{fw=1600;fh=900;s=Math.min(Math.max(W/fw,H/fh),H/(.87*fh),W/(.86*fw));x=(W-fw*s)*(W<fw*s?.62:.5);y=(H-fh*s)/2}
 /* the film: tilt the view so that the health warning never covers the hands */
 A.nagib=!V.por&&A.n==='v'?-Math.max(0,y+fh*s-.9*S):0;
 A.g={s:s,x:x,y:y,w:fw*s,h:fh*s,W:W,H:H};A.stage.classList.toggle('kratka',V.por&&y+fh*s<H-1);A.stage.style.setProperty('--pd',Math.floor(y+fh*s)+'px');A.stage.style.setProperty('--dno',Math.round(V.por?(A.n==='v'?Math.min(d0-.024*S,.87*S-(W<700?152:210)):d0):y+.592*fh*s)+'px');var k=V.por?Math.min(dpr(),Math.max(1,1/s),2):Math.min(dpr(),2,Math.max(1,Math.sqrt(8.4e6/(W*H))));A.k=k;var kw=Math.round(W*k),kh=Math.round(H*k);if(A.cv.width!==kw||A.cv.height!==kh){A.cv.width=kw;A.cv.height=kh}A.last=A.lj=-1;A.film=V.por&&VD?(filmovi[A.n]||(filmovi[A.n]=new Film(A.n))):null;A.M=A.film?3:V.por&&AV&&!spor?2:1;A.T=(A.N-1)*A.M+1;A.tp=parseFloat(getComputedStyle(A.tags.length?A.tags[0].el.firstElementChild:A.el).paddingLeft)||24;
 if(A.vid){A.vid.style.width=A.g.w+'px';A.vid.style.height=A.g.h+'px';A.vid.style.transform='translate('+x+'px,'+y+'px)';A.gap=A.g.w<W-1||A.g.h<H-1}
 A.spoj();A.mera();A.windows();A.lin=-1;A.tok();
 A.tags.forEach(function(t){var f=t.el.getAttribute(V.por?'data-m':'data-d').split(',').map(Number);if(f[2]>1||(!V.por&&t.el.classList.contains('red'))){t.el.style.transform='translate('+(f[2]===2?0:x+f[0]*fw*s)+'px,'+(y+f[1]*fh*s)+'px)';t.x=x+f[0]*fw*s;t.y=y+f[1]*fh*s;return}t.el.classList.toggle('levo',f[2]===1);var tx=V.por?(f[2]===1?x+.42*fw*s-Math.max(20,W*.05):x+.58*fw*s+Math.max(20,W*.05)):x+f[0]*fw*s;t.x=tx;t.y=Math.max(V.por?0:H<500?76:98,y+f[1]*fh*s);t.el.style.transform='translate('+tx+'px,'+t.y+'px)'});
 /* the plant labels keep their distance from each other and from the edge of the screen */
 if(!V.por&&A.n==='z'){var pr=0;A.tags.slice().sort(function(a,b){return a.y-b.y}).forEach(function(t){t.x=Math.min(t.x,W-t.el.offsetWidth-10);t.y=Math.max(t.y,pr);pr=t.y+t.el.offsetHeight+(H<500?9:16);t.el.style.transform='translate('+t.x+'px,'+t.y+'px)'})}
 if(AV===null)return;
 /* 2560 px pictures only where the screen can show them */
 var set=A.film?'film':(V.por?'m':AV&&!spor&&fw*s*dpr()>1750?'x':'d')+(AV?'a':'');if(set!==A.set){A.set=set;A.img=[];A.queue=null;A.last=-1;A.brisi();if(A.vid){A.vid.removeAttribute('src');A.vid.classList.remove('ide');A.vsrc=false}if(A.near)A.load()}};
Act.prototype.url=function(i){var h=this.M===2&&i%2;return kad(this.n+this.set+(h?'i':''),('00'+(this.M===2?i>>1:i)).slice(-3)+(AV?'.avif':'.webp'))};
/* coarse first: every 16th frame, then 8th ... so the scroll works long before everything has arrived */
Act.prototype.load=function(){var A=this;if(G&&!G.dosta&&!mq.matches&&!gate.hidden)return;if(A.film){A.film.ucitaj(A.on);return}if(A.queue||!A.set)return;var q=[],had={},st=[16,8,4,2,1],lim=spor?3:AV?5:4,M=A.M;for(var z=0;z<lim;z++)for(var i=0;i<A.T;i+=st[z]*M)if(!had[i]){had[i]=1;q.push(i)}if(M===2)for(i=1;i<A.T;i+=2)q.push(i);if(!had[A.T-1])q.splice(8,0,A.T-1);A.queue=q;var set=A.set;
 var tries={};function next(c){if(!q.length||A.set!==set||A.queue!==q)return;/* the act on the screen has the right of way */if(c>1&&!A.on&&acts.some(function(o){return o!==A&&o.on&&o.queue&&o.queue.length})){setTimeout(function(){next(c)},220);return}var i=q.shift(),ok=function(x){if(A.set!==set||A.queue!==q)return;A.img[i]=x;if(Math.abs(i-A.want)<=Math.abs(A.last-A.want)||A.last<0){A.last=-1;kick()}next(c)},ne=function(){if((tries[i]=(tries[i]||0)+1)<3)q.push(i);setTimeout(function(){next(c)},400)};
  if(BM)fetch(A.url(i)).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(ok,ne);else{var im=new Image();im.decoding='async';im.onload=function(){ok(im)};im.onerror=ne;im.src=A.url(i)}}
 for(var c=0;c<6;c++)next(c)};
Act.prototype.free=function(){if(this.film)this.film.spavaj();this.queue=null;this.img=[];this.brisi();this.last=-1;this.near=false;this.set='';this.shown=-1};
Act.prototype.pick=function(i){if(this.img[i])return i;for(var k=1;k<this.T;k++){if(this.img[i-k])return i-k;if(this.img[i+k])return i+k}return-1};
/* ready pictures around the current frame; the page never waits for a picture to be unpacked */
Act.prototype.brisi=function(i,n){var b=this.bm||{};for(var k in b)if(i===undefined||(this.M===2?((k-i)*(this.dir||1)>12||(k-i)*(this.dir||1)<-4)&&+k!==n:Math.abs(k-i)>9&&+k!==n)){if(b[k]&&b[k].close)b[k].close();delete b[k]}this.bm=b};
Act.prototype.trazi=function(i){var A=this,x=A.img[i],bm=A.bm;if(!x||bm[i]||A.ceka>5)return;bm[i]=1;A.ceka=(A.ceka||0)+1;createImageBitmap(x).then(function(b){A.ceka--;if(A.img[i]!==x||bm[i]!==1){b.close();if(A.img[i]===x)kick();return}bm[i]=b;if(V.por||A.last!==A.want)kick()},function(){A.ceka--;delete bm[i];if(BM){BM=false;acts.forEach(function(a){var q=a.near;a.free();a.near=q;a.layout()});kick()}})};
Act.prototype.spremna=function(i){var r=-1;for(var k in this.bm)if(this.bm[k]!==1&&(r<0||Math.abs(k-i)<Math.abs(r-i)))r=+k;return r};
/* the pointer starts on the leaf and follows it, the label stays still */
Act.prototype.vodi=function(i){var A=this,g=A.g,m=V.por?1:0;A.tags.forEach(function(t){if(!t.g||(m&&!t.on))return;var T=t.tr[m],f=clamp(i/3,0,T.length-1),a=Math.min(T.length-2,Math.floor(f)),u=f-a,x=g.x+(T[a][0]+(T[a+1][0]-T[a][0])*u)*g.w,y=g.y+(T[a][1]+(T[a+1][1]-T[a][1])*u)*g.h,q;x=Math.round(x*10)/10;y=Math.round(y*10)/10;
 if(m){var X=A.tp,Y=t.y-12,z=g.W-X*.62;q='M'+(x+9)+' '+y+'H'+z+'V'+Y+'H'+X}else{var lx=t.x-12,k=Math.min(46,(lx-x)*.4);q='M'+(x+8)+' '+(y+(t.y-y)*8/Math.max(20,lx-k-x))+'L'+(lx-k)+' '+t.y+'H'+lx}
 if(q!==t.q){t.q=q;t.g.childNodes[0].setAttribute('d',q);for(var c=1;c<3;c++){t.g.childNodes[c].setAttribute('cx',x);t.g.childNodes[c].setAttribute('cy',y)}}})};
Act.prototype.crtaj=function(slika,p,al){var c=this.ctx,g=this.g;c.globalAlpha=al;c.drawImage(slika,g.x,g.y+this.nagib*clamp((p-.17)/.14,0,1),g.w,g.h);c.globalAlpha=1};
/* phone: the film runs between two neighbouring pictures, so it also moves under a slow finger; when the finger stops it settles on a clean picture */
Act.prototype.izmedju=function(){var A=this,m=A.map,p=A.p,i=1;while(i<m.length-1&&p>m[i][0])i++;var a=m[i-1],b=m[i],q=(a[1]+(b[1]-a[1])*clamp((p-a[0])/((b[0]-a[0])||1),0,1))*(A.T-1),c=q;if(A.miran){c=A.pick(Math.round(q/A.M)*A.M);if(c<0)c=q}
 if(A.fd===undefined||Math.abs(c-A.fd)>24)A.fd=c;A.br=c-A.fd;A.fd+=A.br*(A.miran?.2:.5);if(Math.abs(c-A.fd)<.02)A.fd=c;return A.fd!==c};
Act.prototype.draw=function(p){var A=this,i,j,j2=-1,u=0,mek=V.por&&BM,K=null;
 if(A.film){K=A.kadar(p);if(A.tags.length&&A.tags[0].g){var fv=clamp(A.ff===undefined?A.want:A.ff,0,A.T-1)/3;if(A.lin!==fv){A.lin=fv;A.vodi(fv)}}if(!K)return;j=K[0];j2=K[1];u=K[2];if(j===A.last&&j2===A.lj&&u===A.lu)return;A.lj=j2;A.lu=u;K=A.film.c;if(MR)MR.n++}else
 if(mek){var jos=A.izmedju(),f=A.fd,dn=Math.floor(f),D=A.dir||1,ko=clamp(Math.round(Math.abs(A.br||0)*.7),1,8);i=clamp(Math.round(f),0,A.T-1);A.want=i;if(jos)A.jos=true;
  if(A.tags.length&&A.tags[0].g&&A.lin!==f){A.lin=f;A.vodi(f/A.M)}
  var n1=A.pick(i);A.brisi(i,n1);if(n1>=0){A.trazi(n1);if(A.img[dn])A.trazi(dn);if(A.img[dn+1])A.trazi(dn+1);for(var e=1;e<9;e++){var v=i+e*D*ko;if(A.img[v]&&e*ko<12)A.trazi(v);else if(ko>1&&A.img[v+1]&&e*ko<11)A.trazi(v+1)}}
  /* the nearest ready picture before and after this moment */
  var lo=-1,hi=-1;for(var k in A.bm)if(A.bm[k]!==1){k=+k;if(k<=f&&k>lo)lo=k;if(k>=f&&(hi<0||k<hi))hi=k}
  if(lo<0&&hi<0)return;if(lo<0)j=hi;else if(hi<0||hi===lo)j=lo;else if(hi-lo<=(A.M===2?8:2)){j=lo;j2=hi;u=(f-lo)/(hi-lo);u=u*u*(3-2*u)}else j=f-lo<hi-f?lo:hi;
  u=Math.round(u*50)/50;if(u===0)j2=-1;if(u===1){j=j2;j2=-1;u=0}
  if(j===A.last&&j2===A.lj&&u===A.lu)return;A.lj=j2;A.lu=u}
 else{i=A.frame(p);A.want=i;if(A.tags.length&&A.tags[0].g&&A.lin!==i){A.lin=i;A.vodi(i/A.M)}
  if(BM){var n0=A.pick(i);A.brisi(i,n0);if(n0>=0){A.trazi(n0);for(e=1;e<6;e++){v=i+e*(A.dir||1);if(A.img[v])A.trazi(v)}}j=A.spremna(i)}else j=A.pick(i);
  if(j<0||j===A.last)return}
 A.last=j;var slika=K?K[j]:BM?A.bm[j]:A.img[j];var c=A.ctx,g=A.g,k_=A.k;c.setTransform(k_,0,0,k_,0,0);c.imageSmoothingQuality=mek?'medium':'high';c.fillStyle='#050409';c.fillRect(0,0,g.W,g.H);A.crtaj(slika,p,1);if(j2>=0){A.crtaj((K||A.bm)[j2],p,u);if(u>.5)slika=(K||A.bm)[j2]}
 function fade(x0,y0,x1,y1,rx,ry,rw,rh){var q=c.createLinearGradient(x0,y0,x1,y1);q.addColorStop(0,'#050409');q.addColorStop(1,'rgba(5,4,9,0)');c.fillStyle=q;c.fillRect(rx,ry,rw,rh)}
 /* a screen wider than the picture (tablets): a soft, blurred echo of the picture's edge fills the sides and melts into the dark */
 if(g.x>1){var B=A.rub||(A.rub=[document.createElement('canvas'),document.createElement('canvas')]),mm=B[0],tr=B[1],mc=mm.getContext('2d'),tc=tr.getContext('2d'),yy=g.y+A.nagib*clamp((p-.17)/.14,0,1),b=g.w*.15,q;
  if(mm.width!==20){mm.width=20;mm.height=40;tr.width=64;tr.height=40;mc.imageSmoothingQuality='high'}mc.drawImage(slika,0,0,20,40);
  [0,1].forEach(function(d){tc.globalCompositeOperation='copy';tc.drawImage(mm,d?17:.5,0,2.5,40,0,0,64,40);tc.globalCompositeOperation='source-over';tc.fillStyle='rgba(5,4,9,.5)';tc.fillRect(0,0,64,40);tc.globalCompositeOperation='destination-in';q=tc.createLinearGradient(d?64:0,0,d?0:64,0);var r=g.x/(g.x+b);q.addColorStop(r,'#000');q.addColorStop(r+(1-r)*.5,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');tc.fillStyle=q;tc.fillRect(0,0,64,40);c.drawImage(tr,d?g.W-g.x-b:0,yy,g.x+b,g.h)});
  var m=g.x+Math.min(g.w*.10,30+g.x);fade(0,0,m,0,0,0,m,g.H);fade(g.W,0,g.W-m,0,g.W-m,0,m,g.H)}
 if(g.y>1){var n=g.h*.12;fade(0,g.y,0,g.y+n,0,g.y-1,g.W,n+1)}/* on phones the lower edge melts in the styles (--pd), a gradient here would hold up the scroll */if(!V.por&&g.y+g.h<g.H-1){var o=g.h*.12;fade(0,g.y+g.h,0,g.y+g.h-o,0,g.y+g.h-o,g.W,o+1)}
 if(!BM&&!K)for(var a=1;a<5;a++){var im=A.img[i+a*(A.dir||1)];if(im&&im.decode&&!im._d){im._d=1;im.decode().catch(function(){})}}};
Act.prototype.text=function(p){var A=this,H=V.h/A.len,mk=V.por?A.tin:1;
 var sen=0;A.beats.forEach(function(b){var f=V.por?Math.min(.11*H,(b.b-b.a)/4):Math.min(.34*H,(b.b-b.a)/3),i=b.a<=0?1:ss(p,b.a,b.a+f),o=b.b>=1?1:1-ss(p,b.b-f*.7,b.b),k=Math.round((b.a<=0?A.intro:i)*o*mk*100)/100,on=k>.01;if(on!==b.on){b.on=on;b.el.classList.toggle('vidi',on)}if(k!==b.k){b.k=k;b.el.style.setProperty('--k',k)}if(k>sen)sen=k});
 A.tags.forEach(function(t){if(p>t.a&&p<t.b&&!t.el.classList.contains('red'))sen=V.por?1:Math.max(sen,.6)});sen=Math.round(Math.min(1,sen*1.7)*50)/50;if(sen!==A.sen){A.sen=sen;A.stage.style.setProperty('--sen',sen)}
 A.tags.forEach(function(t){var on=p>t.a&&p<t.b&&mk>.3;if(on!==t.on){t.on=on;t.el.classList.toggle('vidi',on);if(t.g){t.g.classList.toggle('vidi',on);/* the pointer is drawn anew the moment its label appears or moves */if(on&&A.lin>=0)A.vodi(A.film?A.lin:A.lin/A.M)}}});
 if(A.n==='1'){var h=p<.03;if(h!==A.h0){A.h0=h;$('.hint',A.el).style.opacity=h?1:0}}
 var hp={'1':.30,'3':.27,f:.555,v:.4625}[A.n];if(hp){var cut=p>hp;if(A.cut===false&&cut&&A.near&&A.dir>0&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(10);A.cut=cut}};
Act.prototype.idle=function(p){var A=this,v=A.vid;if(!v)return;var on=p<.012&&!A.film&&!A.gap&&A.on&&!d.hidden;/* phones have the running strip in the film itself */if(on&&!A.vsrc){A.vsrc=true;v.src=klip('pocetak')}
 if(on){if(v.paused){var r=v.play();if(r&&r.catch)r.catch(function(){})}}else if(!v.paused&&p>=.012){clearTimeout(A.vt);A.vt=setTimeout(function(){v.pause()},380)}v.classList.toggle('ide',on&&A.vplay===true)};
/* ---- drive loop: rests when nothing moves ---- */
var acts=$$('.cin').map(function(e){return new Act(e)}),raf=0,lt=0;
var ready=0;function begin(ms){setTimeout(function(){ready=1;kick()},ms)}acts.forEach(function(A){A.intro=A.n==='1'?0:1;if(A.vid)A.vid.addEventListener('playing',function(){A.vplay=true;A.idle(A.p)})});
(function(){var im=new Image(),go=function(ok){AV=ok;if(G&&!G.go)G.load();if(mq.matches)mirne();measure();acts.forEach(function(A){A.layout();if(A.near)A.load()});kick()};im.onload=function(){go(im.width>0)};im.onerror=function(){go(false)};im.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAK21kYXQSAAoIGAA2iAhoNCAyFRxHh4Xd0000wsAAAJA1jjx+lxdNuA=='})();
/* the header gets a firm ground while running text passes under it */
var hm=false,hs=false;function zaglavlje(){head.classList.toggle('cvrsta',hm||hs)}
var Y=-1;
function tick(now){var dt=Math.min(100,now-(lt||now-16)),more=false,cilj=w.scrollY,pre=Y;lt=now;/* the phone already glides by itself, a long tail behind the finger would only feel late */var k=1-Math.pow(1-(V.por?.38:.15),dt/16.667),ide=false;if(MR){MR.s++;MR.x=Math.max(MR.x,dt);if(now-MR.t>500){MR.e.textContent=(VD?'film':'slike')+'\nekran '+Math.round(MR.s*1e3/(now-MR.t))+'/s\nslika '+Math.round(MR.n*1e3/(now-MR.t))+'/s\nraspakovano '+Math.round(MR.d*1e3/(now-MR.t))+'/s\nnajduza pauza '+Math.round(MR.x)+' ms';MR.s=MR.n=MR.d=MR.x=0;MR.t=now}}
 if(Y<0||Math.abs(cilj-Y)>3.2*V.h)Y=cilj;else Y+=(cilj-Y)*k;if(Math.abs(cilj-Y)<.4)Y=cilj;else more=true;
 acts.forEach(function(A){if(A.n==='1'&&ready&&A.intro<1){A.intro=Math.min(1,A.intro+dt/1100);more=true}if(!A.on&&A.shown>=0)return;
  var z=Y-A.y0-A.ul,p=clamp(z/A.len,0,1);A.dir=Y>=pre?1:-1;A.miran=Y===cilj;A.shown=A.p=p;
  /* phone: the film already runs while the scene is coming in and still runs while it is leaving, nothing stands frozen at the seam */
  if(A.tece){var za=.35*A.st,zb=Math.min(za,.3*A.len);if(z<zb)A.p=clamp((z+za)/(za+zb),0,1)*zb/A.len;else if(z>A.len-zb)A.p=1-clamp((A.len+za-z)/(za+zb),0,1)*zb/A.len;if(z>A.len+.25*A.st&&z<A.len+.84*A.st)ide=true}
  /* in place change of scenes: the old text goes first, then the pictures melt, then the new text comes */
  var cu=A.ul?clamp((z+A.ul)/A.ul,0,1):1,ci=A.iz?clamp((z-A.len)/A.iz,0,1):0,op=A.ul?Math.round(ss(cu,.18,.86)*200)/200:1,skr=(A.ul&&cu<=0)||(A.pokriva&&ci>=.9);A.tin=(A.ul?ss(cu,.66,1):1)*(A.pokriva?1-ss(ci,0,.34):A.iz?1-ss((z-A.len)/V.h,-.15,.04):1);
  if(op!==A.op){A.op=op;A.stage.style.opacity=op}if(skr!==A.skr){A.skr=skr;A.stage.style.visibility=skr?'hidden':''}
  if(A.n==='1'||A.n==='k'){var to=p>(A.n==='k'?.5:.4);if(to!==A.to){A.to=to;A.stage.classList.toggle('topla',to)}}
  A.jos=false;A.dt=dt;if(!skr||A.last<0)A.draw(A.p);if(A.jos)more=true;A.text(p);if(A.tk)A.dani(p);A.idle(p)});
 if(ide!==hm){hm=ide;zaglavlje()}boja();if(more)raf=w.requestAnimationFrame(tick);else{raf=0;lt=0}}
function kick(){if(!raf&&!root.classList.contains('mirno'))raf=w.requestAnimationFrame(tick)}
/* ---- drying house: the day counter travels along a thin line beside the leaf ---- */
Act.prototype.tok=function(){var A=this,t=A.tk,g=A.g,m=V.por;if(!t)return;var x=g.x+g.w*(m?.285:.548),y=g.y+g.h*(m?.128:.12),h=g.h*(m?.385:.745);if(m)x=Math.max(x,g.W*.2);/* the number never goes under the header or off the screen */var nh=$('p',t).offsetHeight/2||40,y2=Math.min(y+h,V.s-12-nh);y=Math.max(y,(g.H<500?54:70)+nh);h=y2-y;A.th=h;t.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';t.style.height=Math.round(h)+'px';A.tq=-1};
/* the line stops at day 120 while the big number is on the screen, then runs on through the fermentation and the 18 months */
var DT=[.085,.185,.275,.425,.552,.645,.86],DQ=[0,.167,.305,.556,.556,.68,1];
Act.prototype.dani=function(p){var A=this,t=A.tk,i=0,u=function(a,b){return clamp((p-a)/(b-a),0,1)};while(i<5&&p>DT[i+1])i++;var q=DQ[i]+(DQ[i+1]-DQ[i])*u(DT[i],DT[i+1]),k=ss(p,.085,.108)*(1-ss(p,.868,.89)),r=Math.round(p*4000);if(t._k!==k){t._k=k;t.style.opacity=k.toFixed(2)}if(r===A.tq)return;A.tq=r;
 var n=p<DT[1]?1+39*u(DT[0],DT[1]):p<DT[2]?40+30*u(DT[1],DT[2]):70+50*u(DT[2],DT[3]),z=p>=DT[5],s=z?Math.min(18,1+Math.floor(18*u(DT[5],DT[6]-.012))):Math.round(n),f=z?ss(p,DT[5],DT[5]+.02):1-ss(p,.434,.452),st=p>.42&&p<.556;
 t.style.setProperty('--q',q.toFixed(4));t.style.setProperty('--y',(q*A.th).toFixed(1)+'px');t.style.setProperty('--f',f.toFixed(2));t.style.setProperty('--m',ss(p,.55,.572).toFixed(2));if(A.st!==st){A.st=st;t.classList.toggle('stoji',st)}if(A.ts!==s||A.tz!==z){A.ts=s;A.tz=z;t._n.textContent=s;t._j.textContent=t.getAttribute(z?'data-mesec':'data-dan')}};
/* ---- calm version for people who switched animations off ---- */
function mirne(){if(AV!==null)$$('.slika').forEach(function(i){if(!i.src){var k=i.getAttribute('data-k').replace('*',(V.por?'m':'d')+(AV?'a':''));k=(AV?k.replace('.webp','.avif'):k).split('/');i.src=kad(k[0],k[1])}});puna()}
/* footer as a still picture: the open, full box in calm mode or without video, the closed box after the film has ended */
function puna(z){var h=$('.hum img');if(h){$$('source',h.parentNode).forEach(function(s){s.remove()});h.src=B.put+'slike/humidor-'+(z?'kraj':'pun')+(V.por?'-m':'')+'.webp'}}
function calm(){var c=mq.matches;acts.forEach(function(A){A.spoj()});root.classList.toggle('mirno',c);acts.forEach(function(A){A.stage.style.opacity=A.stage.style.visibility='';A.op=A.skr=undefined});if(c){ziv.forEach(live);mirne()}else{acts.forEach(function(A){A.near=false;A.set='';A.layout()});ziv.forEach(live);kick()}}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var A=e.target._a;A.on=e.isIntersecting;if(!A.on){if(A.vid)A.vid.pause();if(A.film)A.film.spavaj();if(V.por){if(A.bm)A.brisi();A.last=-1}}else if(A.film&&A.near)A.film.ucitaj(1);kick()})},{rootMargin:'40% 0px'}),pre=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!mq.matches){var A=e.target._a;if(!A.near){A.near=true;if(!A.set)A.layout();A.load();kick()}}})},{rootMargin:'260% 0px'}),far=new IntersectionObserver(function(es){es.forEach(function(e){var A=e.target._a;if(!e.isIntersecting&&A.near)A.free()})},{rootMargin:'700% 0px'});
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
if(w.ResizeObserver)new ResizeObserver(function(){if(!mq.matches){acts.forEach(function(A){A.mera()});kick()}}).observe(main);
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){if(!mq.matches){acts.forEach(function(A){A.layout()});kick()}});
/* photographs of the sections are unpacked before the finger gets to them; the moving strip rests while it is not seen */
if(w.matchMedia('(hover: none)').matches)w.addEventListener('load',function(){setTimeout(function(){$$('.pod img[loading=lazy]').forEach(function(i){i.loading='eager';if(i.decode)i.decode().catch(function(){})})},2600)});
var tio=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('stoj',!e.isIntersecting)})});$$('.trk').forEach(function(e){tio.observe(e)});
var gl=$$('.odeljak,.podnozje'),hio=new IntersectionObserver(function(es){es.forEach(function(e){e.target._g=e.isIntersecting});hs=gl.some(function(e){return e._g});zaglavlje()},{rootMargin:'0px 0px -90% 0px'});gl.forEach(function(e){hio.observe(e)});
var ow=V.w,oh=V.s;w.addEventListener('resize',function(){measure();if(V.w===ow&&Math.abs(V.s-oh)<2){acts.forEach(function(A){A.mera()});kick();return}ow=V.w;oh=V.s;ziv.forEach(live);if(!mq.matches)acts.forEach(function(A){A.layout()});kick()});
/* ---- another language without loading the page again: the picture, the place on the page and the film stay, only the words change ---- */
var zast=$$('.jez a'),jDoc={},jBr=0,cist=function(u){return u.split(/[?#]/)[0].replace(/index\.html$/,'')};
/* addresses are fixed at the start, because the address of the page changes with the language */
if(location.protocol!=='file:'){B.put=new URL(B.put,location.href).href;zast.concat($$('link[rel~=icon],link[rel=apple-touch-icon]')).forEach(function(a){a.href=a.href});$$('.pod source').forEach(function(s){s.srcset=new URL(s.getAttribute('srcset'),location.href).href});$$('.pod img').forEach(function(i){i.src=i.src})}
function strana(u){return jDoc[u]||(jDoc[u]=fetch(u).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){return new DOMParser().parseFromString(t,'text/html')}).catch(function(x){delete jDoc[u];throw x}))}
/* walks through both pages side by side and writes down every word that is different; pages that are not built alike are opened the ordinary way */
function razlike(o,n,P){if(o.tagName!==n.tagName)throw 0;['aria-label','alt','title','data-dan','data-mesec'].forEach(function(a){var q=n.getAttribute(a);if(q!==null&&q!==o.getAttribute(a))P.push([o,q,a])});if(o.tagName==='svg')return;
 if(o.classList.contains('note2')&&n.getAttribute('style')!==o.getAttribute('style'))P.push([o,n.getAttribute('style'),'style']);
 if(o.classList.contains('tok')){razlike($('small',o),$('small',n),P);return}if(o.tagName==='PICTURE'){razlike($('img',o),$('img',n),P);return}
 var a=[].filter.call(o.children,function(c){return!/\b(vode|kop)\b/.test(c.getAttribute('class'))}),b=n.children,i,t=[].some.call(n.childNodes,function(c){return c.nodeType===3&&c.data.trim()});
 if(t||a.length!==b.length){if(!t&&/^(MAIN|SECTION|DIV|DL|HEADER|NAV|FOOTER)$/.test(o.tagName))throw 0;if(o.innerHTML!==n.innerHTML)P.push([o,n.innerHTML]);return}for(i=0;i<a.length;i++)razlike(a[i],b[i],P)}
function vidiSe(e){var r=e.getBoundingClientRect();return r.height>0&&r.bottom>0&&r.top<w.innerHeight}
/* the place on the page: the same moment of a scene, or the same spot of a section */
function mesto(){var s=$$('main>section').concat(foot),e=s[0],H=w.innerHeight;s.forEach(function(q){if(q.getBoundingClientRect().top<=H*.5)e=q});var A=mq.matches?null:e._a,r=e.getBoundingClientRect(),y=w.scrollY;
 if(A){var z=y-A.y0-A.ul;if(z>=0&&z<=A.len){var p=z/A.len;return function(){return A.na(p)}}}
 var g=r.top>-1,v=g?r.top:r.bottom;return function(){var q=e.getBoundingClientRect();return w.scrollY+(g?q.top:q.bottom)-v}}
/* the picture of the entry doors is not needed any more once they are open */
function bezVrata(){var v=$('.vrata picture');if(v&&gate.hidden)v.remove()}
function prevedi(P,N,a){$$('.kop').forEach(function(c){c.remove()});var mir=mq.matches,gde=mesto(),st=[],sl=[],nov=P.map(function(q){return q[0]});
 if(!mir){acts.forEach(function(A){if(!A.on||!A.g||!vidiSe(A.stage))return;var c=A.cv.cloneNode(),x=c.getContext('2d'),g=A.g;x.drawImage(A.cv,0,0);if(A.vid&&A.vid.classList.contains('ide')){x.setTransform(A.k,0,0,A.k,0,0);x.drawImage(A.vid,g.x,g.y,g.w,g.h)}sl.push([A,c,g])});
  $$('.takt.vidi>*,.takt.vidi h1>*,.sloj.vidi>*').forEach(function(e){if(nov.indexOf(e)<0&&vidiSe(e))st.push([e,e.getBoundingClientRect().top])})}
 P.forEach(function(q){if(q[2])q[0].setAttribute(q[2],q[1]);else q[0].innerHTML=q[1]});
 root.lang=N.documentElement.lang;d.title=N.title;['meta[name=description]','meta[property="og:title"]','meta[property="og:description"]'].forEach(function(s){$(s).content=$(s,N).content});
bezVrata();if(cist(location.href)!==cist(a.href))history.replaceState(null,'',cist(a.href));
 if(!mir)acts.forEach(function(A){A.ts=undefined;A.layout()});
 w.scrollTo(0,Math.round(gde()));Y=-1;
 /* where the longer text of a language needs more room, the old picture melts into the new one and the words that stay glide to their place */
 sl.forEach(function(q){var A=q[0],c=q[1],g=q[2],h=A.g;if(Math.abs(g.s-h.s)<.001&&Math.abs(g.y-h.y)<1||!c.animate)return;c.className='kop';c.setAttribute('aria-hidden','true');A.stage.insertBefore(c,(A.vid||A.cv).nextSibling);c.animate({opacity:[1,0]},{duration:320,easing:'ease-out'}).onfinish=function(){c.remove()};var l=$('.vode',A.el);if(l)l.animate({opacity:[0,1]},{duration:320})});
 st.forEach(function(q){var y=q[1]-q[0].getBoundingClientRect().top;if(Math.abs(y)>1&&q[0].animate)q[0].animate({translate:['0 '+y+'px','0 0']},{duration:320,easing:'cubic-bezier(.22,.8,.3,1)'})});
 $$('.jz').forEach(function(e){e.classList.remove('jz');e.classList.add('ju')});clearTimeout(jDoc.t);jDoc.t=setTimeout(function(){$$('.ju').forEach(function(e){e.classList.remove('ju')})},420);kick()}
function jezik(a){var br=++jBr,idi=function(){location.href=a.href},rok=setTimeout(idi,4000);zast.forEach(function(z){if(z===a)z.setAttribute('aria-current','page');else z.removeAttribute('aria-current')});
 strana(a.href).then(function(N){clearTimeout(rok);if(br!==jBr)return;var P=[];['.preskoci','.glava','main','.podnozje'].forEach(function(s){razlike($(s),$(s,N),P)});P.forEach(function(q){if(!q[2]&&vidiSe(q[0]))q[0].classList.add('jz')});
  setTimeout(function(){if(br===jBr)try{prevedi(P,N,a)}catch(x){idi()}},mq.matches?0:120)}).catch(function(){clearTimeout(rok);if(br===jBr)idi()})}
if(location.protocol!=='file:'&&w.fetch&&w.DOMParser&&history.replaceState){zast.forEach(function(a){['pointerenter','touchstart','focus'].forEach(function(s){a.addEventListener(s,function(){if(!a.hasAttribute('aria-current'))strana(a.href).catch(function(){})},{passive:true})});
  a.addEventListener('click',function(e){if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(!a.hasAttribute('aria-current'))jezik(a)})});
 w.addEventListener('popstate',function(){zast.forEach(function(a){if(cist(a.href)===cist(location.href)&&!a.hasAttribute('aria-current'))jezik(a)})});
 /* the other two languages are small (about 10 KB each), they are ready before the finger gets to the flag */
 if(!spor)w.addEventListener('load',function(){setTimeout(function(){zast.forEach(function(a){if(!a.hasAttribute('aria-current'))strana(a.href).catch(function(){})})},2200)})}
d.addEventListener('visibilitychange',function(){ziv.forEach(live);acts.forEach(function(A){if(d.hidden&&A.vid)A.vid.pause()});kick()});
(mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){measure();calm()});
})();
