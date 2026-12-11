(function(){
var $=function(i){return document.getElementById(i)};
function el(t,a,x){var e=document.createElement(t);for(var k in a||{})e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e}
var OR=['','1st','2nd','3rd','4th','5th'],WN={left:'Left wing',center:'Center wing',right:'Right wing'},WO={left:0,center:1,right:2};
function defaults(){var r=[],n=0;function a(no,name,f,w){r.push({id:'d'+n,no:no,name:name,floor:f,wing:w,o:n});n++}
  function rm(no){return 'Room '+no}
  /* LEFT WING (back to front): L102/L101 ... L502/L501 */
  for(var f=1;f<=5;f++){if(f<5)a('L'+f+'02',rm('L'+f+'02'),f,'left');a('L'+f+'01',rm('L'+f+'01'),f,'left')}
  /* CENTER WING (left to right) */
  a('C111',rm('C111'),1,'center');a('C112',rm('C112'),1,'center');a('LOUNGE','CW Lounge',1,'center');a('IS','IS Dept',1,'center');a('IT','IT Dept',1,'center');
  a('C211',rm('C211'),2,'center');a('C212',rm('C212'),2,'center');a('C213',rm('C213'),2,'center');a('C214',rm('C214'),2,'center');a('LIB','Library',2,'center');
  a('C311',rm('C311'),3,'center');a('C312',rm('C312'),3,'center');a('C313',rm('C313'),3,'center');a('C314',rm('C314'),3,'center');a('DEAN','Dean’s Office',3,'center');
  a('C411',rm('C411'),4,'center');a('C412',rm('C412'),4,'center');a('C413',rm('C413'),4,'center');a('CSC','CSC Office',4,'center');a('ADM','Admin Office',4,'center');a('AVR','AVR Theatre',5,'center');
  /* RIGHT WING (back to front): R121/R122 ... R421/R422, then 5th floor */
  for(var g=1;g<=4;g++){a('R'+g+'21',rm('R'+g+'21'),g,'right');a('R'+g+'22',rm('R'+g+'22'),g,'right')}
  a('CISCO5','Cisco Room',5,'right');a('UTIL','Utility Staff Room',5,'right');return r}
var DEF=defaults(),rooms=DEF.slice(),db=null,dbEmpty=false,canEdit=false;
function sortR(a){return a.sort(function(x,y){return x.floor-y.floor||WO[x.wing]-WO[y.wing]||(x.o-y.o)||String(x.no).localeCompare(String(y.no),undefined,{numeric:true})})}
sortR(rooms);

/* ripple on all buttons */
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.btn,.ib,.chip');if(!b)return;var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,p=el('span',{class:'rp'});p.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';b.appendChild(p);setTimeout(function(){p.remove()},620)});

/* auth */
var mode='in';
document.querySelectorAll('.tab').forEach(function(t){t.onclick=function(){mode=t.dataset.m;$('tabs').dataset.i=mode==='up'?1:0;document.querySelectorAll('.tab').forEach(function(x){x.classList.toggle('on',x===t)});$('nmw').hidden=mode!=='up';$('at').textContent=mode==='up'?'Create your account':'Welcome back';$('stx').textContent=mode==='up'?'Create account':'Sign in';$('ae').textContent=''}});
$('eye').onclick=function(){var p=$('pw');p.type=p.type==='password'?'text':'password'};
function enter(name){$('auth').hidden=true;$('app').hidden=false;$('hi').textContent='Hi, '+name;initScene();resize()}
$('sub').onclick=function(){var e=$('em').value.trim(),p=$('pw').value,n=$('nm').value.trim(),m=$('ae');m.textContent='';
  if(mode==='up'&&n.length<3){m.textContent='Enter your full name.';return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){m.textContent='Enter a valid email, like name@school.edu.ph.';return}
  if(p.length<(mode==='up'?8:1)){m.textContent=mode==='up'?'Use at least 8 characters.':'Enter your password.';return}
  var b=$('sub');b.classList.add('loading');setTimeout(function(){b.classList.remove('loading');enter(n||e.split('@')[0])},900)};
$('guest').onclick=function(){enter('guest')};
$('out').onclick=function(){$('app').hidden=true;$('auth').hidden=false;$('pw').value=''};
document.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){document.querySelectorAll('[data-v]').forEach(function(x){x.classList.toggle('on',x===b)});var a=b.dataset.v==='admin';$('mapView').hidden=a;$('adminView').hidden=!a;if(!a)resize()}});

/* search */
function ord(n){return OR[n]||n+'th'}
function match(q){q=q.trim().toLowerCase();if(!q)return{rooms:[],floor:0};
  var m=q.match(/^(?:floor\s*)?([1-5])(?:st|nd|rd|th)?(?:\s*(?:floor|flr|f))?$/);
  if(m){var f=Number(m[1]);return{floor:f,rooms:rooms.filter(function(r){return r.floor===f})}}
  return{floor:0,rooms:rooms.filter(function(r){return (r.no+' '+r.name+' '+WN[r.wing]).toLowerCase().indexOf(q)>-1}).slice(0,10)}}
function showRes(){var u=$('res');u.textContent='';var m=match($('q').value);if(!$('q').value.trim())return;
  if(m.floor){var li=el('li',{class:'r'});li.appendChild(el('span',{},'Show the whole '+ord(m.floor)+' floor'));li.appendChild(el('small',{},m.rooms.length+' rooms'));li.onclick=function(){locFloor(m.floor)};u.appendChild(li)}
  if(!m.rooms.length){u.appendChild(el('li',{style:'padding:10px;color:var(--muted)'},'No match. Try a room number, office name, or floor.'));return}
  m.rooms.slice(0,m.floor?8:10).forEach(function(r,i){var li=el('li',{class:'r',style:'animation-delay:'+i*30+'ms'});li.appendChild(el('span',{},r.no+' · '+r.name));li.appendChild(el('small',{},ord(r.floor)+' · '+r.wing));li.onclick=function(){locate(r)};u.appendChild(li)})}
$('q').oninput=showRes;
$('q').onkeydown=function(e){if(e.key==='Enter'){var m=match($('q').value);if(m.floor)locFloor(m.floor);else if(m.rooms[0])locate(m.rooms[0])}};
(function(){var f=$('fl');for(var i=1;i<=5;i++)(function(i){var c=el('button',{class:'chip',type:'button'},i+'F');c.onclick=function(){locFloor(i)};f.appendChild(c)})(i)})();
function card(t,sub,tags){var c=$('info');c.hidden=false;c.textContent='';c.appendChild(el('b',{},t));c.appendChild(el('p',{},sub));var g=el('div',{class:'tags'});tags.forEach(function(x){g.appendChild(el('span',{},x))});c.appendChild(g)}
function chips(f){document.querySelectorAll('#fl .chip').forEach(function(c,i){c.classList.toggle('on',i+1===f)})}

/* 3D */
var T={ready:false,hl:null,pin:null,ro:null,focus:false,spin:true,th:.6,tt:.6,ph:1,pt:1,r:17,rt:17,off:{},offT:{},fd:{},tw:null};
var W={left:{x:-4.5,z:1.5,sx:3,sz:5},center:{x:0,z:-2.5,sx:12,sz:3},right:{x:4.5,z:1.5,sx:3,sz:5}};
function roomPos(r){if(r.no==='AVR')return{x:0,z:-2.925,sx:6.8,sz:1.9};var same=rooms.filter(function(x){return x.floor===r.floor&&x.wing===r.wing});var i=same.indexOf(r),n=Math.max(1,same.length);
  if(r.wing==='center'){var s=11.6/n;return{x:-5.8+(i+.5)*s,z:-2.5,sx:s-.14,sz:2.7}}var s2=4.8/n;return{x:W[r.wing].x,z:-.9+(i+.5)*s2,sx:2.7,sz:s2-.14}}
function baseY(f){return f-1+.06}
function ease(u){return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2}
function cvs(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function initScene(){
  if(T.ready)return;if(!window.THREE){$('nogl').hidden=false;return}
  try{T.rd=new THREE.WebGLRenderer({canvas:$('cv'),antialias:true,alpha:true})}catch(e){$('nogl').hidden=false;return}
  var R=T.rd,tm=document.documentElement.dataset.theme,dark=tm==='dark'||(tm!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=dark?.75:1;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  var S=T.s=new THREE.Scene();S.fog=new THREE.Fog(dark?0x2a1f2c:0xe6e8ee,34,78);T.c=new THREE.PerspectiveCamera(38,1,.1,120);T.tg=new THREE.Vector3(0,2,0);T.tgT=new THREE.Vector3(0,2,0);T.fx={};
  var aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
  function tex(c,rep,srgb){var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=aniso;if(rep)t.repeat.set(rep[0],rep[1]);return t}
  function sh(m,c){m.castShadow=c!==false;m.receiveShadow=true;return m}
  function std(o){if(o.roughness==null)o.roughness=.9;return new THREE.MeshStandardMaterial(o)}
  function nz(g,w,h,n,a){for(var i=0;i<n;i++){var v=Math.random()*255|0;g.fillStyle='rgba('+v+','+v+','+v+','+a+')';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}}
  /* sky reflections for glass and metal */
  try{var es=new THREE.Scene(),kc=cvs(16,256),kg=kc.getContext('2d'),gk=kg.createLinearGradient(0,0,0,256);gk.addColorStop(0,'#5d9be0');gk.addColorStop(.5,'#d6e6f6');gk.addColorStop(.52,'#8d8678');gk.addColorStop(1,'#5a564f');kg.fillStyle=gk;kg.fillRect(0,0,16,256);
    es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(kc),side:THREE.BackSide})));S.environment=new THREE.PMREMGenerator(R).fromScene(es).texture}catch(e){}
  S.add(new THREE.HemisphereLight(0xcfe3ff,0xd9c7b8,.42));var dl=new THREE.DirectionalLight(0xfff0dc,1.25);dl.position.set(9,15,10);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);var sc2=dl.shadow.camera;sc2.left=-15;sc2.right=15;sc2.top=15;sc2.bottom=-15;sc2.near=1;sc2.far=50;dl.shadow.bias=-.0004;S.add(dl);
  /* facade tile: concrete wall, glass windows, balcony railing, red panel, dark column */
  var FW=1024,FH=512,fc=cvs(FW,FH),f2=fc.getContext('2d'),bc=cvs(FW,FH),b2=bc.getContext('2d');
  f2.fillStyle='#e9e4dc';f2.fillRect(0,0,FW,FH);nz(f2,FW,FH,9000,.05);
  for(var i=0;i<30;i++){var gs=f2.createLinearGradient(0,0,0,FH);gs.addColorStop(0,'rgba(60,50,40,.10)');gs.addColorStop(1,'rgba(60,50,40,0)');f2.fillStyle=gs;f2.fillRect(Math.random()*FW,0,2+Math.random()*6,FH)}
  b2.fillStyle='#808080';b2.fillRect(0,0,FW,FH);
  f2.fillStyle='#5b4339';f2.fillRect(0,0,30,FH);f2.fillStyle='rgba(255,255,255,.12)';f2.fillRect(2,0,3,FH);b2.fillStyle='#b4b4b4';b2.fillRect(0,0,30,FH);
  f2.fillStyle='#b8242c';f2.fillRect(452,290,84,150);b2.fillStyle='#a0a0a0';b2.fillRect(452,290,84,150);
  [90,560].forEach(function(x){var w=330,y=84,h=316,gg=f2.createLinearGradient(0,y,0,y+h);gg.addColorStop(0,'#86aedb');gg.addColorStop(.55,'#3f5d88');gg.addColorStop(1,'#22344f');f2.fillStyle=gg;f2.fillRect(x,y,w,h);
    var dg=f2.createLinearGradient(x,y,x+w,y+h);dg.addColorStop(0,'rgba(255,255,255,0)');dg.addColorStop(.4,'rgba(255,255,255,.2)');dg.addColorStop(.6,'rgba(255,255,255,0)');f2.fillStyle=dg;f2.fillRect(x,y,w,h);
    f2.strokeStyle='#e8e8e8';f2.lineWidth=8;f2.strokeRect(x,y,w,h);f2.fillStyle='#e8e8e8';f2.fillRect(x+w/2-3,y,6,h);f2.fillRect(x,y+92,w,6);
    f2.fillStyle='#202026';f2.fillRect(x-6,y+190,w+12,7);f2.fillRect(x-6,y+h-18,w+12,6);f2.fillRect(x-6,y+245,w+12,3);for(var q=x;q<x+w;q+=22)f2.fillRect(q,y+190,3,h-190);
    b2.fillStyle='#303030';b2.fillRect(x,y,w,h);b2.fillStyle='#d0d0d0';b2.fillRect(x-6,y+190,w+12,h-190)});
  var sg0=f2.createLinearGradient(0,0,0,70);sg0.addColorStop(0,'rgba(0,0,0,.3)');sg0.addColorStop(1,'rgba(0,0,0,0)');f2.fillStyle=sg0;f2.fillRect(0,0,FW,70);
  function fm(len){var k=Math.max(1,Math.round(len/1.9));if(!T.fx[k])T.fx[k]={m:tex(fc,[k,1],true),b:tex(bc,[k,1],false)};var q=T.fx[k];return std({map:q.m,bumpMap:q.b,bumpScale:2,roughness:.88,emissive:0xc8252e,emissiveIntensity:0})}
  function rm(){return std({color:0xe9e4dc,roughness:.95,emissive:0xc8252e,emissiveIntensity:0})}
  var slabM=std({color:0xf0ece5,roughness:.9}),blk=std({color:0x26262b,roughness:.45,metalness:.6});
  var gc=cvs(64,64),gx=gc.getContext('2d');gx.fillStyle='#2b2b30';[6,22,38,54].forEach(function(x){gx.fillRect(x,0,3,64)});gx.fillRect(0,30,64,3);
  var gb=tex(gc,null,true);
  function gm(len){var t=gb.clone();t.needsUpdate=true;t.repeat.set(Math.max(1,Math.round(len/1.2)),1);return std({map:t,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.5,metalness:.4,emissive:0xc8252e,emissiveIntensity:0})}
  function hall(gp){var all=[],sm=rm(),rf=rm(),pm=rm(),d=W.center;all.push(sm,rf,pm);
    var a0=sh(new THREE.Mesh(new THREE.BoxGeometry(d.sx,.1,d.sz),sm));a0.position.set(d.x,.05,d.z);gp.add(a0);
    [[0,-1.45,12.14,1],[-4.75,-2.95,2.64,2.14],[4.75,-2.95,2.64,2.14]].forEach(function(q){var b0=sh(new THREE.Mesh(new THREE.BoxGeometry(q[2],.07,q[3]),rf));b0.position.set(q[0],.965,q[1]);gp.add(b0)});
    var av=[fm(2.05),fm(2.05),rm(),rm(),fm(7),fm(7)],ab=sh(new THREE.Mesh(new THREE.BoxGeometry(7,.94,2.05),av));ab.position.set(0,.47,-2.925);gp.add(ab);var as=sh(new THREE.Mesh(new THREE.BoxGeometry(7.14,.06,2.19),slabM));as.position.set(0,.97,-2.925);gp.add(as);T.m[5].avr=av;
    [[[-6,-1],[-6,-4]],[[-6,-4],[-3.5,-4]],[[3.5,-4],[6,-4]],[[6,-4],[6,-1]],[[-3,-1],[3,-1]]].forEach(function(sg){var a=sg[0],b=sg[1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ang=Math.atan2(-dz,dx),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
      var gt=gm(L);all.push(gt);var pl=new THREE.Mesh(new THREE.PlaneGeometry(L,.5),gt);pl.position.set(mx,.35,mz);pl.rotation.y=ang;gp.add(pl);
      var rl=sh(new THREE.Mesh(new THREE.BoxGeometry(L,.05,.07),blk));rl.position.set(mx,.62,mz);rl.rotation.y=ang;gp.add(rl);
      var n=Math.ceil(L/1.5);for(var k=0;k<=n;k++){var u=k/n,pi=sh(new THREE.Mesh(new THREE.BoxGeometry(.09,.86,.09),pm));pi.position.set(a[0]+dx*u,.53,a[1]+dz*u);gp.add(pi)}});
    T.m[5].center=all}
  T.m={};T.fl={};
  for(var f=1;f<=5;f++){var gp=new THREE.Group();gp.position.y=f-1;S.add(gp);T.fl[f]=gp;T.off[f]=0;T.offT[f]=0;T.fd[f]=0;T.m[f]={};
    (function(ff,grp){Object.keys(W).forEach(function(w){if(ff===5&&w==='center'){hall(grp);return}var d=W[w],ms=[fm(d.sz),fm(d.sz),rm(),rm(),fm(d.sx),fm(d.sx)];var m=sh(new THREE.Mesh(new THREE.BoxGeometry(d.sx,.94,d.sz),ms));m.position.set(d.x,.47,d.z);grp.add(m);var b=sh(new THREE.Mesh(new THREE.BoxGeometry(d.sx+.14,.06,d.sz+.14),slabM));b.position.set(d.x,.97,d.z);grp.add(b);T.m[ff][w]=ms})})(f,gp)}
  var tk=sh(new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.7,16),std({color:0xc9ccd1,roughness:.4,metalness:.5})));tk.position.set(5.4,1.35,-.6);T.fl[5].add(tk);
  var ac=sh(new THREE.Mesh(new THREE.BoxGeometry(.8,.35,.5),std({color:0xb9bdc2,roughness:.5,metalness:.3})));ac.position.set(-5.3,1.18,-.5);T.fl[5].add(ac);
  /* ground: lawn, sidewalk, road, brick plaza */
  var lc=cvs(256,256),lg=lc.getContext('2d');lg.fillStyle='#6f9a5c';lg.fillRect(0,0,256,256);for(var j=0;j<2600;j++){lg.fillStyle='rgba('+(55+Math.random()*50|0)+','+(105+Math.random()*60|0)+',60,.35)';lg.fillRect(Math.random()*256,Math.random()*256,2,3)}
  var lawn=sh(new THREE.Mesh(new THREE.CircleGeometry(60,48),std({map:tex(lc,[16,16],true),roughness:1})),false);lawn.rotation.x=-Math.PI/2;lawn.position.y=-.03;S.add(lawn);
  function pave(w,d,x,z,col,h){var m=sh(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),std({color:col,roughness:.95})),false);m.position.set(x,h/2-.02,z);S.add(m);return m}
  pave(16,13.5,0,.75,0xcfcac2,.05);pave(4.4,18,0,16.5,0x55555c,.045);
  var bk=cvs(256,256),bx=bk.getContext('2d');bx.fillStyle='#d8cfc6';bx.fillRect(0,0,256,256);for(var r=0;r<16;r++)for(var c=0;c<8;c++){bx.fillStyle='hsl(8,'+(38+Math.random()*10|0)+'%,'+(42+Math.random()*10|0)+'%)';bx.fillRect(c*32+(r%2?16:0)+1,r*16+1,30,14)}
  var pz=sh(new THREE.Mesh(new THREE.BoxGeometry(6,.06,6.8),std({map:tex(bk,[3,3.4],true),roughness:.9})),false);pz.position.set(0,.01,2.4);S.add(pz);
  /* entrance: canopy, posts, CCS sign */
  var sc=cvs(256,80),sg=sc.getContext('2d');sg.fillStyle='#faf6ef';sg.fillRect(0,0,256,80);sg.fillStyle='#c8252e';sg.font='800 64px Arial,sans-serif';sg.textAlign='center';sg.textBaseline='middle';sg.fillText('CCS',128,44);
  var sn=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.62),new THREE.MeshBasicMaterial({map:tex(sc,null,true)}));sn.position.set(4.5,.4,4.03);S.add(sn);
  var cn=sh(new THREE.Mesh(new THREE.BoxGeometry(3,.08,1.1),std({color:0xe8c872,roughness:.7})));cn.position.set(4.5,.78,4.55);S.add(cn);
  var ce=sh(new THREE.Mesh(new THREE.BoxGeometry(3.04,.1,.06),std({color:0xc8252e,roughness:.6})));ce.position.set(4.5,.76,5.1);S.add(ce);
  [[3.1,5],[5.9,5]].forEach(function(p){var po=sh(new THREE.Mesh(new THREE.BoxGeometry(.12,.74,.12),std({color:0x6a4a3e})));po.position.set(p[0],.37,p[1]);S.add(po)});
  /* small stage in the courtyard */
  var cm=std({color:0xd9d2c8,roughness:.85}),rd=std({color:0xc8252e,roughness:.6});
  var s1=sh(new THREE.Mesh(new THREE.BoxGeometry(3.6,.3,1.5),cm));s1.position.set(0,.17,.4);S.add(s1);
  var s2=sh(new THREE.Mesh(new THREE.BoxGeometry(3.66,.06,1.56),rd));s2.position.set(0,.24,.4);S.add(s2);
  var s3=sh(new THREE.Mesh(new THREE.BoxGeometry(1.2,.15,.4),cm));s3.position.set(0,.09,1.35);S.add(s3);
  var bc3=cvs(256,80),bg=bc3.getContext('2d'),gq=bg.createLinearGradient(0,0,0,80);gq.addColorStop(0,'#d4343c');gq.addColorStop(1,'#8f1a21');bg.fillStyle=gq;bg.fillRect(0,0,256,80);bg.fillStyle='#fff';bg.font='700 40px Arial,sans-serif';bg.textAlign='center';bg.textBaseline='middle';bg.fillText('STAGE',128,42);
  var s4=sh(new THREE.Mesh(new THREE.BoxGeometry(3.6,1,.08),std({map:tex(bc3,null,true),roughness:.8})));s4.position.set(0,.82,-.3);S.add(s4);
  /* trees outside the building */
  var tr=std({color:0x6a4a3a}),lf=[std({color:0x4f8a4a,roughness:1}),std({color:0x5f9b55,roughness:1}),std({color:0x447a44,roughness:1})];
  [[-9.5,-3,1],[10,-2.5,1.1],[-9,6,.9],[10.5,6.5,1],[-3,-7.5,1.1],[4.5,-7.8,1]].forEach(function(p){var k=p[2],t=sh(new THREE.Mesh(new THREE.CylinderGeometry(.09*k,.14*k,1.2*k,8),tr));t.position.set(p[0],.6*k,p[1]);S.add(t);
    [[0,1.7,0,.85],[.45,1.45,.2,.6],[-.4,1.5,-.2,.62]].forEach(function(o,i){var l=sh(new THREE.Mesh(new THREE.IcosahedronGeometry(o[3]*k,1),lf[i]));l.position.set(p[0]+o[0]*k,o[1]*k,p[1]+o[2]*k);S.add(l)})});
  var pin=T.pin3=new THREE.Group(),cone=new THREE.Mesh(new THREE.ConeGeometry(.24,.7,18),new THREE.MeshStandardMaterial({color:0xc8252e,emissive:0xc8252e,emissiveIntensity:.35}));cone.rotation.x=Math.PI;cone.position.y=.35;
  var ball=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),new THREE.MeshStandardMaterial({color:0xffffff}));ball.position.y=.8;pin.add(cone);pin.add(ball);pin.visible=false;S.add(pin);
  var rg=T.ring=new THREE.Mesh(new THREE.RingGeometry(.35,.46,40),new THREE.MeshBasicMaterial({color:0xc8252e,transparent:true,opacity:.7,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.visible=false;S.add(rg);
  T.rh=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),new THREE.MeshBasicMaterial({color:0xffffff}));T.rh.visible=false;S.add(T.rh);
  var cv=$('cv'),dn=null;
  cv.onpointerdown=function(e){free();dn={x:e.clientX,y:e.clientY};T.drag=true;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=function(e){if(!dn)return;T.tt-=(e.clientX-dn.x)*.008;T.pt=Math.max(.35,Math.min(1.45,T.pt-(e.clientY-dn.y)*.006));dn={x:e.clientX,y:e.clientY}};
  cv.onpointerup=cv.onpointercancel=function(){dn=null;T.drag=false};
  cv.onwheel=function(e){e.preventDefault();free();T.rt=Math.max(7,Math.min(26,T.rt+e.deltaY*.01))};
  T.clock=new THREE.Clock();T.last=0;T.ready=true;resize();tick()}
function free(){T.tw=null;T.tt=T.th;T.pt=T.ph;T.rt=T.r;T.tgT.copy(T.tg)}
function resize(){if(!T.ready)return;var s=$('stage'),w=s.clientWidth,h=s.clientHeight;if(!w||!h)return;T.rd.setSize(w,h,false);T.c.aspect=w/h;T.c.updateProjectionMatrix()}
window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe($('stage'));
function tick(){requestAnimationFrame(tick);if($('app').hidden)return;
  var t=T.clock.getElapsedTime(),dt=Math.min(.05,t-T.last);T.last=t;
  if(T.tw){var w=T.tw,u=Math.min(1,(t-w.t0)/w.d),e=ease(u);T.th=w.f.th+(w.t.th-w.f.th)*e;T.ph=w.f.ph+(w.t.ph-w.f.ph)*e;T.r=w.f.r+(w.t.r-w.f.r)*e+Math.sin(Math.PI*e)*w.swoop;T.tg.lerpVectors(w.f.tg,w.t.tg,e);
    if(u>=1){T.tw=null;T.tt=T.th;T.pt=T.ph;T.rt=w.t.r;T.tgT.copy(w.t.tg)}}
  else{if(T.focus&&!T.drag)T.tt+=Math.sin(t*.7)*.0016;else if(T.spin&&!T.drag)T.tt+=dt*.22;
    T.th+=(T.tt-T.th)*.07;T.ph+=(T.pt-T.ph)*.07;T.r+=(T.rt-T.r)*.07;T.tg.lerp(T.tgT,.07)}
  var sp=Math.sin(T.ph);T.c.position.set(T.tg.x+T.r*sp*Math.sin(T.th),T.tg.y+T.r*Math.cos(T.ph),T.tg.z+T.r*sp*Math.cos(T.th));T.c.lookAt(T.tg);
  for(var f=1;f<=5;f++){if(t>=T.fd[f])T.off[f]+=(T.offT[f]-T.off[f])*.07;T.fl[f].position.y=f-1+T.off[f];
    for(var k in T.m[f]){var a=0,h=T.hl;if(h&&h.f===f){if(h.w==null)a=.2+.12*Math.sin(t*5);else if(h.w===k||(k==='avr'&&h.w==='center'))a=.32+.22*Math.sin(t*5);else a=.05}
      var go=T.ghost===f&&t>=T.gt,to=go?.2:1;T.m[f][k].forEach(function(m){m.emissiveIntensity+=(a-m.emissiveIntensity)*.15;if(f===5&&k==='center')return;m.opacity+=(to-m.opacity)*.1;m.transparent=m.opacity<.995;m.depthWrite=!m.transparent})}}
  if(T.rb){var bz=Math.max(0,Math.min(1,(t-T.rb.t0)/.7)),be=ease(bz);T.rb.mesh.scale.set(1,Math.max(.001,be),1);T.rb.mesh.material.opacity=.28+.16*Math.sin(t*5)}
  var ro=T.ro;if(ro){var q=Math.max(0,Math.min(1,(t-ro.t0)/ro.d)),e2=ease(q);ro.mesh.visible=q>0;ro.mesh.geometry.setDrawRange(0,Math.floor(e2*ro.seg)*ro.rad*6);
    if(q>0&&q<1){T.rh.visible=true;T.rh.position.copy(ro.path.getPointAt(Math.min(.999,Math.max(.001,e2))))}else T.rh.visible=false}
  var p=T.pin,L=$('lbl');
  if(p){var z=t-p.t0;if(z<0){T.pin3.visible=false;T.ring.visible=false;L.hidden=true}else{var y=p.y+3.2*Math.exp(-3.2*z)*Math.abs(Math.cos(6.5*z));T.pin3.visible=true;T.pin3.position.set(p.x,y,p.z);T.ring.visible=true;T.ring.position.set(p.x,p.y+.05,p.z);var c=(z*.9)%1,s=1+c*2.4;T.ring.scale.set(s,s,s);T.ring.material.opacity=.7*(1-c);
    var v=new THREE.Vector3(p.x,p.y+1.2,p.z).project(T.c),s2=$('stage');L.hidden=false;L.textContent=p.txt;L.style.transform='translate('+((v.x*.5+.5)*s2.clientWidth)+'px,'+((-v.y*.5+.5)*s2.clientHeight)+'px) translate(-50%,-100%)'}}
  else{T.pin3.visible=false;T.ring.visible=false;L.hidden=true}
  T.rd.render(T.s,T.c)}
function lift(f,t){if(!T.ready)return;for(var i=1;i<=5;i++){T.offT[i]=(f&&i>f)?2.2:0;T.fd[i]=f?t+.35+(i-f)*.12:t+(5-i)*.08}}
function clearRoute(){if(!T.ready)return;if(T.ro){T.s.remove(T.ro.mesh);T.ro.mesh.geometry.dispose();T.ro=null}T.rh.visible=false}
function mkRoute(r,p,t0){clearRoute();var by=baseY(r.floor)+.06,sx=p.x<0?-1:1,wx=r.wing==='left'?-1:1,pts;
  if(r.wing==='center'){var ex=sx*2.7;pts=[[0,.06,7],[0,.06,2.4],[ex,.06,2.4],[ex,.06,-.6],[ex,by,-.6],[p.x,by,-.6],[p.x,by,p.z]]}
  else{pts=[[0,.06,7],[0,.06,2.4],[wx*2.7,.06,2.4],[wx*2.7,.06,p.z],[wx*2.7,by,p.z],[p.x,by,p.z]]}
  var cp=new THREE.CurvePath();for(var i=0;i<pts.length-1;i++){var a=pts[i],b=pts[i+1];if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<.02)continue;cp.add(new THREE.LineCurve3(new THREE.Vector3(a[0],a[1],a[2]),new THREE.Vector3(b[0],b[1],b[2])))}
  var seg=160,rad=6,mesh=new THREE.Mesh(new THREE.TubeGeometry(cp,seg,.055,rad,false),new THREE.MeshBasicMaterial({color:0xc8252e}));mesh.visible=false;mesh.geometry.setDrawRange(0,0);T.s.add(mesh);
  T.ro={mesh:mesh,path:cp,seg:seg,rad:rad,t0:t0,d:1.6}}
function tweenTo(th,ph,r,x,y,z,d,t,sw){var dth=((th-T.th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
  T.tw={t0:t,d:d,swoop:sw,f:{th:T.th,ph:T.ph,r:T.r,tg:T.tg.clone()},t:{th:T.th+dth,ph:ph,r:r,tg:new THREE.Vector3(x,y,z)}}}
function clearBox(){if(T.rb){if(T.rb.mesh.parent)T.rb.mesh.parent.remove(T.rb.mesh);T.rb.mesh.geometry.dispose();T.rb=null}}
function mkBox(r,p,t0){clearBox();var g=new THREE.BoxGeometry(p.sx,.8,p.sz);g.translate(0,.4,0);var m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xc8252e,transparent:true,opacity:.3,depthWrite:false}));m.position.set(p.x,.06,p.z);m.scale.set(1,.001,1);m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:0xffffff})));T.fl[r.floor].add(m);T.rb={mesh:m,t0:t0}}
function locate(r){
  $('res').textContent='';chips(r.floor);
  card(r.no+' · '+r.name,'Go to the '+ord(r.floor)+' floor, then head to the '+r.wing+' wing.',[ord(r.floor)+' floor',WN[r.wing]]);
  if(!T.ready)return;var p=roomPos(r),t=T.clock.getElapsedTime(),by=baseY(r.floor);
  lift(r.floor,t);T.hl={f:r.floor,w:r.wing};T.focus=true;T.ghost=r.floor;T.gt=t+1.1;mkBox(r,p,t+1.5);
  mkRoute(r,p,t+1);T.pin={x:p.x,z:p.z,y:by,t0:t+2.4,txt:r.no+' · '+r.name};
  tweenTo(r.wing==='left'?-.8:r.wing==='right'?.8:.12,.95,10.5,p.x*.6,by+.4,p.z*.5,2.1,t,2.4)}
function locFloor(f){
  $('res').textContent='';chips(f);card(ord(f)+' floor',f===5?'On the 5th floor, the center wing is an open hallway with a grill railing and the AVR Theatre. The left and right wings have rooms.':'Showing all rooms on this floor. Search a room number to see its exact spot.',[ord(f)+' floor','Left, center and right wings']);
  if(!T.ready)return;var t=T.clock.getElapsedTime();lift(f,t);T.hl={f:f,w:null};T.pin=null;clearRoute();T.ghost=0;clearBox();T.focus=true;tweenTo(.5,.95,15,0,f-.2,.5,1.9,t,1.8)}
function reset(){chips(0);$('info').hidden=true;if(!T.ready)return;var t=T.clock.getElapsedTime();lift(0,t);T.hl=null;T.pin=null;clearRoute();T.ghost=0;clearBox();T.focus=false;tweenTo(T.th,1,17,0,2,0,1.8,t,1.5)}
$('zi').onclick=function(){if(!T.ready)return;free();T.rt=Math.max(7,T.rt-2.5)};$('zo').onclick=function(){if(!T.ready)return;free();T.rt=Math.min(26,T.rt+2.5)};
$('spin').onclick=function(){T.spin=!T.spin;this.classList.toggle('on',T.spin)};$('rst').onclick=reset;

/* admin + database */
function lists(){var l=$('rl');l.textContent='';rooms.forEach(function(r){var li=el('li',{class:'r'});li.appendChild(el('span',{},r.no+' · '+r.name+' · '+ord(r.floor)+' · '+r.wing));var d=el('button',{class:'btn sm',type:'button'},'Delete');d.onclick=function(e){e.stopPropagation();if(db&&!dbEmpty)db.collection('crooms').doc(r.id).delete().catch(function(){$('re').textContent='Could not delete. You may not have edit access.'})};li.appendChild(d);l.appendChild(li)});$('seed').hidden=!(canEdit&&db&&dbEmpty)}
$('add').onclick=function(){var no=$('rno').value.trim(),nm=$('rnm').value.trim()||('Room '+$('rno').value.trim()),e=$('re');e.textContent='';
  if(!no){e.textContent='Enter a room number first.';return}if(!db){e.textContent='Database is not available in this view.';return}if(dbEmpty){e.textContent='Load the starter rooms first.';return}
  db.collection('crooms').doc('u'+Date.now()).set({no:no,name:nm,floor:Number($('rf').value),wing:$('rw').value}).then(function(){$('rno').value='';$('rnm').value=''}).catch(function(){e.textContent='Could not save. You may not have edit access.'})};
$('seed').onclick=function(){var e=$('re');e.textContent='';Promise.all(DEF.map(function(r){return db.collection('crooms').doc(r.id).set({no:r.no,name:r.name,floor:r.floor,wing:r.wing,o:r.o})})).catch(function(){e.textContent='Could not load. You may not have edit access.'})};
/* QR code */
var PU='https://claude.ai/artifact/4eqgezF7WixjrHutZU3H1T',qd=false;
function openQR(){$('md').hidden=false;$('qu').value=PU;$('qm').textContent='';if(qd)return;var b=$('qrb');try{var q=qrcode(0,'M');q.addData(PU);q.make();b.innerHTML=q.createSvgTag({cellSize:6,margin:0,scalable:true});qd=true}catch(e){b.textContent='The QR code could not load. Use the link below instead.'}}
function closeQR(){$('md').hidden=true}
$('qrH').onclick=$('qrA').onclick=openQR;$('qx').onclick=closeQR;
$('md').onclick=function(e){if(e.target===this)closeQR()};
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeQR()});
$('qc').onclick=function(){var m=$('qm');function f(){$('qu').select();m.textContent='Link selected. Copy it from your keyboard menu.'}try{navigator.clipboard.writeText(PU).then(function(){m.textContent='Link copied!'},f)}catch(e){f()}};
lists();
if(window.claude&&claude.use){
  claude.use('user').then(function(u){return u?u.canEdit():false}).then(function(v){canEdit=!!v;$('admTab').hidden=!canEdit;lists()}).catch(function(){});
  claude.use('db').then(function(d){if(!d)return;db=d;d.collection('crooms').onSnapshot(function(s){dbEmpty=s.empty;if(!s.empty){rooms=sortR(s.docs.map(function(x){var v=x.data();return{id:x.id,no:String(v.no||''),name:String(v.name||''),floor:Math.min(5,Math.max(1,Number(v.floor)||1)),wing:WO[v.wing]!=null?v.wing:'center',o:v.o!=null?Number(v.o):1e6}}))}else rooms=sortR(DEF.slice());lists();showRes()},function(){})}).catch(function(){})}
})();
