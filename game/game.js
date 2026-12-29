import * as THREE from 'three';

// ===== رحلة النور — مكة بالجيت باك =====
// Map: north = -Z, east = +X. Directions/relative order true to reality,
// distances compressed non-linearly for play (see PLAN_AR.md).
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe4f5, 900, 5200);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 9000);
addEventListener('resize', ()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

// procedural environment reflections
{ const pm=new THREE.PMREMGenerator(renderer);
  const es=new THREE.Scene(); es.background=new THREE.Color(0x87b5e0);
  const g=new THREE.Mesh(new THREE.SphereGeometry(50,16,12),new THREE.MeshBasicMaterial({side:THREE.BackSide,color:0x9fc6ee}));
  const sunBall=new THREE.Mesh(new THREE.SphereGeometry(6,12,8),new THREE.MeshBasicMaterial({color:0xfff2c0}));
  sunBall.position.set(30,28,10); es.add(g,sunBall);
  scene.environment=pm.fromScene(es,.04).texture; }

const sun=new THREE.DirectionalLight(0xfff1d6,2.6);
sun.position.set(900,1300,500); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-700,right:700,top:700,bottom:-700,near:100,far:3500});
const hemi=new THREE.HemisphereLight(0xbfe0ff,0xcbb27f,.9);scene.add(sun,hemi);
sun.shadow.bias=-0.0004;sun.shadow.normalBias=2.2;sun.shadow.radius=5;
const fillLight=new THREE.DirectionalLight(0xbfd9ff,.35);fillLight.position.set(-800,600,-900);scene.add(fillLight);
const haramGlow=new THREE.PointLight(0xffd98a,0,900); haramGlow.position.set(0,140,0); scene.add(haramGlow);

// ---------- procedural textures ----------
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=16;t.colorSpace=THREE.SRGBColorSpace;return t;}
const marbleTex=tex(512,512,(g,w,h)=>{g.fillStyle='#f4f1e8';g.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){g.strokeStyle=`rgba(170,165,150,${Math.random()*.25})`;g.beginPath();
    let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);
    for(let j=0;j<5;j++){x+=(Math.random()-.5)*90;y+=(Math.random()-.5)*90;g.lineTo(x,y);}g.stroke();}
  g.strokeStyle='rgba(120,115,100,.55)';g.lineWidth=3;
  for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke();}},26,26);
const kiswaTex=tex(512,512,(g,w,h)=>{g.fillStyle='#0a0a0c';g.fillRect(0,0,w,h);
  for(let i=0;i<4000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}
  // gold band: abstract geometric ornament (no fake scripture)
  g.fillStyle='#c9971c';g.fillRect(0,86,w,86);g.fillStyle='#8a6408';g.fillRect(0,86,w,6);g.fillRect(0,166,w,6);
  g.fillStyle='#2a1e02';
  for(let x=16;x<w;x+=64){g.save();g.translate(x+16,129);g.rotate(Math.PI/4);g.fillRect(-15,-15,30,30);g.restore();
    g.beginPath();g.arc(x+48,129,9,0,7);g.fill();}
  g.fillStyle='#c9971c';for(let x=0;x<w;x+=32){g.fillRect(x,196,18,26);}});
const rockTex=tex(512,512,(g,w,h)=>{g.fillStyle='#7d6a55';g.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){const s=6+Math.random()*36;g.fillStyle=`rgba(${110+Math.random()*40|0},${92+Math.random()*30|0},${68+Math.random()*20|0},.28)`;
    g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,s,s*.6,Math.random()*3,0,7);g.fill();}},6,6);
const sandTex=tex(512,512,(g,w,h)=>{g.fillStyle='#d9bd8d';g.fillRect(0,0,w,h);
  for(let i=0;i<7000;i++){g.fillStyle=`rgba(${160+Math.random()*80|0},${125+Math.random()*60|0},70,.35)`;g.fillRect(Math.random()*w,Math.random()*h,3,2);}},90,90);
const glassTex=tex(256,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#7fb2d9');gr.addColorStop(.5,'#cfe8f7');gr.addColorStop(1,'#5d8fb8');
  g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(35,60,90,.38)';
  for(let y=0;y<h;y+=26)for(let x=0;x<w;x+=26)if(Math.random()>.25)g.fillRect(x+3,y+4,20,18);},2,5);
const facadeTex=tex(256,512,(g,w,h)=>{g.fillStyle='#e8dcc4';g.fillRect(0,0,w,h);g.fillStyle='rgba(90,70,40,.8)';
  for(let y=12;y<h-20;y+=34)for(let x=12;x<w-16;x+=34){g.beginPath();g.arc(x+9,y+9,9,Math.PI,0);g.fillRect(x,y+9,18,16);g.fill();}},2,4);
const clockCanvas=document.createElement('canvas');clockCanvas.width=clockCanvas.height=512;
function drawClockFace(){const g=clockCanvas.getContext('2d');
  const now=new Date(Date.now()+3*3600*1000); // Makkah UTC+3
  const hh=now.getUTCHours()%12,mm=now.getUTCMinutes(),ss=now.getUTCSeconds();
  g.fillStyle='#0d3325';g.fillRect(0,0,512,512);
  const gr=g.createRadialGradient(256,256,40,256,256,250);gr.addColorStop(0,'#17573c');gr.addColorStop(1,'#08241a');
  g.fillStyle=gr;g.beginPath();g.arc(256,256,248,0,7);g.fill();
  g.strokeStyle='#ffd77a';g.lineWidth=16;g.beginPath();g.arc(256,256,225,0,7);g.stroke();
  g.fillStyle='#ffd77a';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.save();g.translate(256+Math.cos(a)*185,256+Math.sin(a)*185);g.rotate(a);g.fillRect(-8,-22,16,44);g.restore();}
  const hand=(ang,len,w,col)=>{g.strokeStyle=col;g.lineCap='round';g.lineWidth=w;g.beginPath();g.moveTo(256,256);
    g.lineTo(256+Math.sin(ang)*len,256-Math.cos(ang)*len);g.stroke();};
  hand((hh+mm/60)/12*Math.PI*2,118,28,'#fff3d0');
  hand((mm+ss/60)/60*Math.PI*2,172,18,'#fff3d0');
  hand(ss/60*Math.PI*2,195,7,'#ffd700');
  g.fillStyle='#ffd77a';g.beginPath();g.arc(256,256,24,0,7);g.fill();}
drawClockFace();
const clockTex=new THREE.CanvasTexture(clockCanvas);clockTex.colorSpace=THREE.SRGBColorSpace;
setInterval(()=>{drawClockFace();clockTex.needsUpdate=true;},1000);

const M={
 marble:new THREE.MeshStandardMaterial({map:marbleTex,roughness:.32,metalness:.05}),
 kiswa:new THREE.MeshStandardMaterial({map:kiswaTex,roughness:.85}),
 gold:new THREE.MeshStandardMaterial({color:0xd9a821,roughness:.28,metalness:.9}),
 white:new THREE.MeshStandardMaterial({color:0xf7f4ec,roughness:.6}),
 stone:new THREE.MeshStandardMaterial({color:0xcfc4ae,roughness:.85}),
 rock:new THREE.MeshStandardMaterial({map:rockTex,roughness:1,flatShading:true}),
 sand:new THREE.MeshStandardMaterial({map:sandTex,roughness:1}),
 glass:new THREE.MeshStandardMaterial({map:glassTex,roughness:.12,metalness:.55}),
 facade:new THREE.MeshStandardMaterial({map:facadeTex,roughness:.7}),
 road:new THREE.MeshStandardMaterial({color:0x33373d,roughness:.95}),
 green:new THREE.MeshStandardMaterial({color:0x2e7d46,roughness:.9}),
 trunk:new THREE.MeshStandardMaterial({color:0x7a5a38,roughness:1}),
};
function box(w,h,d,mat,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function cyl(rt,rb,h,mat,x=0,y=0,z=0,seg=18,parent=scene){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}

// sky dome
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
 uniforms:{top:{value:new THREE.Color(0x3d7ac2)},bot:{value:new THREE.Color(0xd9ecf7)}},
 vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top,bot;varying vec3 vP;void main(){float t=clamp(normalize(vP).y*1.6+.25,0.,1.);gl_FragColor=vec4(mix(bot,top,t),1.);}'});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(4200,24,14),skyMat));

// terrain
const ground=new THREE.Mesh(new THREE.CircleGeometry(3400,64),M.sand);
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.position.set(500,0,0);scene.add(ground);
function mountain(x,z,r,h,seed=1){const geo=new THREE.ConeGeometry(r,h,26,7);
  const p=geo.attributes.position;let s=seed*9973;
  const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>-h/2+2){const k=1-(y+h/2)/h;
    p.setX(i,p.getX(i)*(1+(rnd()-.5)*.55*k));p.setZ(i,p.getZ(i)*(1+(rnd()-.5)*.55*k));p.setY(i,y+(rnd()-.5)*h*.09*k);}}
  geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,M.rock);m.position.set(x,h/2-4,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m;}
// ring of Makkah mountains
[[-650,-500,420,210],[150,-760,480,240],[900,-720,520,260],[1500,-520,560,280],[2150,-260,600,300],
 [2450,420,640,320],[1900,1050,600,300],[900,1150,560,280],[60,1250,520,260],[-800,820,520,260],
 [-1150,60,560,300],[-1050,-700,520,260],[2750,-500,700,340],[2900,900,720,360]].forEach((a,i)=>mountain(a[0],a[1],a[2],a[3],i+3));

// roads: ring + east masha'ir road + south/north roads
function road(x,z,w,l,rot=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),M.road);
  m.rotation.x=-Math.PI/2;m.rotation.z=rot;m.position.set(x,.35,z);m.receiveShadow=true;scene.add(m);
  const line=new THREE.Mesh(new THREE.PlaneGeometry(1.6,l),new THREE.MeshBasicMaterial({color:0xf5d76e}));
  line.rotation.x=-Math.PI/2;line.rotation.z=rot;line.position.set(x,.5,z);scene.add(line);}
road(1250,330,46,2600,Math.PI/2-.18);           // to Mina/Muzdalifah/Arafat (east)
road(-60,620,40,1200,.06);                      // south to Thawr
road(-420,-420,40,1250,-Math.PI/4);             // NW to Taneem
road(40,-380,36,800,0);                         // north to Mualla/Nour
{const ring=new THREE.Mesh(new THREE.RingGeometry(430,472,72),M.road);
 ring.rotation.x=-Math.PI/2;ring.position.y=.35;ring.receiveShadow=true;scene.add(ring);}

// palms + lamps
const palmTop=new THREE.ConeGeometry(9,5,8);
function palm(x,z){cyl(.55,.8,15,M.trunk,x,7.5,z,7);
  const t=new THREE.Mesh(palmTop,M.green);t.position.set(x,17,z);t.castShadow=true;scene.add(t);}
for(let i=0;i<130;i++){const a=Math.random()*Math.PI*2,r=330+Math.random()*260;
  palm(Math.cos(a)*r*.9,Math.sin(a)*r*.9);}
for(let i=0;i<60;i++)palm(250+i*36,300+Math.sin(i)*8);
const lampMat=new THREE.MeshStandardMaterial({color:0xfff2c0,emissive:0xffca66,emissiveIntensity:.25});
const lampGeo=new THREE.SphereGeometry(1.7,10,8);
for(let i=0;i<44;i++){const a=i/44*Math.PI*2,x=Math.cos(a)*450,z=Math.sin(a)*450;
  cyl(.3,.3,17,M.stone,x,8.5,z,6);const s=new THREE.Mesh(lampGeo,lampMat);s.position.set(x,18,z);scene.add(s);}

// ---------- landmarks ----------
const LANDMARKS=[];
function landmark(id,name,x,z,r,real,info){const L={id,name,x,z,r,real,info,visited:false};LANDMARKS.push(L);return L;}

// Masjid al-Haram: marble courtyard, colonnades, minarets, Kaaba (exterior view only)
{ const court=cyl(215,225,7,M.marble,0,3.5,0,56); court.receiveShadow=true;
  const mataf=cyl(86,86,8.4,M.white,0,4.2,0,48);
  // Kaaba — exterior only, player cannot enter (collision + info)
  const kaaba=box(46,52,46,M.kiswa,0,34,0); kaaba.rotation.y=.32;
  const door=box(7,13,1.2,M.gold,16.5,20,21.5); door.rotation.y=.32;
  const hijr=new THREE.Mesh(new THREE.TorusGeometry(40,3.2,10,32,Math.PI),M.white);
  hijr.rotation.x=Math.PI/2;hijr.rotation.z=2.2;hijr.position.set(-26,10,-26);hijr.castShadow=true;scene.add(hijr);
  // colonnade ring + arches
  for(let i=0;i<40;i++){const a=i/40*Math.PI*2,x=Math.cos(a)*185,z=Math.sin(a)*185;
    cyl(2.6,3,34,M.white,x,24,z,8);
    if(i%2===0){const arch=box(30,5,5,M.stone,x,43,z);arch.rotation.y=-a+Math.PI/2;}}
  const roof=new THREE.Mesh(new THREE.RingGeometry(150,208,56),M.stone);
  roof.rotation.x=-Math.PI/2;roof.position.y=47;roof.castShadow=roof.receiveShadow=true;scene.add(roof);
  // 9 minarets
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.2,x=Math.cos(a)*200,z=Math.sin(a)*200;
    cyl(4.5,6.5,95,M.white,x,54,z,10);cyl(7,7,4,M.gold,x,88,z,10);
    const spire=new THREE.Mesh(new THREE.ConeGeometry(5.5,26,10),new THREE.MeshStandardMaterial({color:0x1d5c43,roughness:.5}));
    spire.position.set(x,114,z);spire.castShadow=true;scene.add(spire);
    const cres=new THREE.Mesh(new THREE.TorusGeometry(3,.7,8,20,4.2),M.gold);
    cres.position.set(x,130,z);scene.add(cres);}
  // Safa–Marwah corridor east side (Mas'a)
  const masa=box(150,20,34,M.facade,150,17,-95); masa.rotation.y=-.5;
  box(154,4,38,M.stone,150,29,-95).rotation.y=-.5;
}
landmark('haram','الكعبة المشرفة والمسجد الحرام',0,0,300,'المركز',
 'أقدس مكان عند المسلمين وقبلتهم في الصلاة. حول الكعبة يطوف الحجاج والمعتمرون في المطاف، وشرقها المسعى بين الصفا والمروة. نشاهد من الخارج احترامًا لقدسية المكان.');

// Abraj Al Bait clock tower SE adjacent
{ const g=new THREE.Group();g.position.set(20,0,300);g.rotation.y=-.5;scene.add(g);
  box(120,60,90,M.facade,0,30,0,g);
  box(56,300,56,M.facade,0,210,0,g);
  const clockM=new THREE.MeshStandardMaterial({map:clockTex,emissive:0xffffff,emissiveMap:clockTex,emissiveIntensity:.35,roughness:.4});
  [[0,330,29.5,0],[0,330,-29.5,Math.PI],[29.5,330,0,Math.PI/2],[-29.5,330,0,-Math.PI/2]].forEach(p=>{
    const f=new THREE.Mesh(new THREE.CircleGeometry(27,36),clockM);
    f.position.set(p[0],p[1],p[2]);f.rotation.y=p[3];g.add(f);});
  box(62,14,62,M.gold,0,366,0,g);
  cyl(3,9,80,M.gold,0,412,0,10,g);
  const cres=new THREE.Mesh(new THREE.TorusGeometry(11,2.2,10,28,4.2),M.gold);
  cres.position.set(0,462,0);cres.rotation.z=2.4;g.add(cres);
  [[-85,20],[85,20],[-85,-55],[85,-55],[-150,-10],[150,-10]].forEach((p,i)=>{
    const h=[230,260,200,240,170,185][i];box(44,h,44,M.glass,p[0],h/2,p[1],g);
    box(48,8,48,M.gold,p[0],h+4,p[1],g);});
  // night light beams from crescent
  window.__clockBeams=[];
  [-0.5,0,0.5].forEach(a=>{const beam=new THREE.Mesh(new THREE.ConeGeometry(26,520,16,1,true),
    new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    beam.position.set(Math.sin(a)*130,700,Math.cos(a)*40);beam.rotation.z=a;g.add(beam);window.__clockBeams.push(beam);});
}
landmark('clock','أبراج البيت — برج الساعة',20,300,260,'جنوب الحرم ملاصق ~0.4 كم (اتجاه 177°)',
 'مجمع من سبعة أبراج جنوب المسجد الحرام، أعلاها برج الساعة (601م) بأربع واجهات ساعة مضيئة تعمل بتوقيت مكة الحقيقي في اللعبة، يعلوها هلال ذهبي وأشعة نور ليلًا.');

// Jabal Omar towers west + Ajyad hotels SE + city blocks
function towers(cx,cz,n,spread,hMin,hMax,mat){for(let i=0;i<n;i++){
  const x=cx+(Math.random()-.5)*spread,z=cz+(Math.random()-.5)*spread;
  if(Math.hypot(x,z)<300)continue;
  const h=hMin+Math.random()*(hMax-hMin);
  const t=box(26+Math.random()*22,h,26+Math.random()*22,mat||(Math.random()>.5?M.glass:M.facade),x,h/2,z);
  t.rotation.y=Math.random()*.6;}}
towers(-330,150,16,240,90,210,M.glass);      // Jabal Omar WSW (bearing 247°)
towers(223,324,18,280,60,150);               // Ajyad SE (146°)
towers(-60,-520,60,900,25,85);               // north city
towers(520,-260,46,700,25,80);               // NE city
towers(-560,300,40,650,25,75);               // SW/Kudai side
towers(420,620,36,700,22,70);                // south city
landmark('omar','جبل عمر',-322,140,240,'غرب جنوب غرب الحرم ~0.7 كم (247°)',
 'حي غرب المسجد الحرام تحول إلى أبراج فنادق ضخمة تستقبل ضيوف الرحمن على بعد خطوات من الحرم.');
landmark('ajyad','أجياد',223,324,240,'جنوب شرق الحرم ~0.9 كم (146°)',
 'حي تاريخي جنوب شرق الحرم، فيه فنادق وخدمات للحجاج والمعتمرين وقريب من أبراج البيت.');

// Jabal Abu Qubays east
mountain(320,95,190,120,41);
landmark('qubays','جبل أبي قبيس',320,89,230,'شرق الحرم مائل للجنوب ~0.6 كم (106°)',
 'جبل شرق المسجد الحرام، من أقدم جبال مكة في الروايات، يطل على الكعبة والحرم.');

// Jannat al-Mualla + Masjid al-Jinn north
{ box(150,3,95,M.stone,70,2,-540);
  for(let i=0;i<90;i++)box(3,5+Math.random()*4,1.4,M.white,5+Math.random()*130,5,-578+Math.random()*76);
  box(36,22,36,M.white,190,11,-500); cyl(2.4,3.4,52,M.white,212,26,-522,9);
  const d=new THREE.Mesh(new THREE.SphereGeometry(17,18,12,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0x1d5c43,roughness:.45}));d.position.set(190,22,-500);d.castShadow=true;scene.add(d);}
landmark('mualla','جنة المعلاة',102,-529,230,'شمال الحرم ~1.6 كم (11°)',
 'مقبرة مكة التاريخية شمال الحرم، دُفن فيها كثير من أهل مكة ومنهم السيدة خديجة رضي الله عنها، وبجوارها مسجد الجن.');

// Jabal al-Nour / Ghar Hira NE
mountain(700,-760,300,250,77);
{ const cave=box(16,20,10,new THREE.MeshStandardMaterial({color:0x241a10,roughness:1}),640,150,-690);
  cave.rotation.y=.8;
  const beacon=new THREE.Mesh(new THREE.SphereGeometry(4,12,10),
    new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffdf8a,emissiveIntensity:2.2}));
  beacon.position.set(640,168,-690);scene.add(beacon);}
landmark('nour','جبل النور — غار حراء',660,-717,330,'شمال شرق ~5.4 كم (43°)',
 'في غار حراء بأعلى الجبل نزل الوحي أول مرة. كان النبي ﷺ يتعبد فيه قبل البعثة. الصعود الحقيقي درج طويل، ونحن نشاهد من الجو.');

// Mina: tent city + Jamarat + Masjid al-Khayf east
{ const tentM=new THREE.MeshStandardMaterial({color:0xf6f2e6,roughness:.85});
  const tentGeo=new THREE.ConeGeometry(11,9,4);
  const tents=new THREE.InstancedMesh(tentGeo,tentM,420);
  const mtx=new THREE.Matrix4();let ti=0;
  for(let r=0;r<15&&ti<420;r++)for(let c=0;c<28&&ti<420;c++){
    mtx.makeRotationY(Math.PI/4);mtx.setPosition(650+c*24,4.5,-150+r*24);tents.setMatrixAt(ti++,mtx);}
  tents.castShadow=tents.receiveShadow=true;scene.add(tents);
  // Jamarat bridge
  box(190,10,44,M.stone,760,34,250);
  for(let i=0;i<7;i++)cyl(4,4,34,M.stone,680+i*27,17,250,8);
  [-55,0,55].forEach(dx=>cyl(6,8,30,M.stone,760+dx,58,250,10));
  // Masjid al-Khayf
  box(90,26,60,M.white,1102,13,162);cyl(3,4.5,74,M.white,1054,37,162,9);cyl(3,4.5,74,M.white,1150,37,162,9);}
landmark('mina','منى — مدينة الخيام والجمرات',922,36,420,'شرق الحرم ~4.8 كم (92°)',
 'وادي منى شرق مكة: آلاف الخيام البيضاء، وجسر الجمرات، ومسجد الخيف. يقيم فيها الحجاج أيام التشريق.');

// Muzdalifah open plain + Mash'ar al-Haram
{ const plain=cyl(300,320,3,new THREE.MeshStandardMaterial({color:0xcdb488,roughness:1}),1199,1.5,542,40);
  box(80,24,55,M.white,1199,12,542);cyl(3,4.5,66,M.white,1151,33,542,9);
  for(let i=0;i<40;i++)palm(980+Math.random()*440,340+Math.random()*400);}
landmark('muzdalifah','مزدلفة — المشعر الحرام',1199,542,420,'شرق جنوب شرق ~9.8 كم (114°)',
 'سهل مفتوح بين منى وعرفات يبيت فيه الحجاج ليلة النحر ويجمعون الحصى، وفيه مسجد المشعر الحرام.');

// Arafat plain + Jabal al-Rahmah + Namirah
mountain(1750,650,210,105,99);
{ cyl(2.2,3,34,M.white,1750,122,650,9);
  const plain=cyl(430,460,3,new THREE.MeshStandardMaterial({color:0xd6c096,roughness:1}),1617,1.5,747,44);
  box(110,26,70,M.white,1568,13,770);cyl(3.4,5,84,M.white,1506,42,770,9);cyl(3.4,5,84,M.white,1630,42,770,9);
  for(let i=0;i<70;i++)palm(1300+Math.random()*680,480+Math.random()*520);}
landmark('arafat','عرفات — جبل الرحمة',1617,747,520,'شرق جنوب شرق ~18 كم (115°)',
 'سهل عرفات، قلب الحج: الوقوف بعرفة يوم 9 ذي الحجة. جبل الرحمة بصخرته وعموده الأبيض، ومسجد نمرة في طرفه الغربي.');

// Jabal Thawr south
mountain(480,920,320,270,55);
{ const cave=box(15,18,10,new THREE.MeshStandardMaterial({color:0x241a10,roughness:1}),420,150,820);cave.rotation.y=-.4;}
landmark('thawr','جبل ثور — غار ثور',452,887,360,'جنوب جنوب شرق ~5.6 كم (153°)',
 'في غار ثور جنوب مكة مكث النبي ﷺ وأبو بكر رضي الله عنه ثلاث ليالٍ في بداية الهجرة إلى المدينة.');

// Masjid Aisha / Taneem NW
{ box(85,28,65,M.white,-467,14,-893);cyl(3.4,5,92,M.white,-519,46,-893,9);cyl(3.4,5,92,M.white,-415,46,-893,9);
  const d=new THREE.Mesh(new THREE.SphereGeometry(30,20,12,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0x1d5c43,roughness:.45}));d.position.set(-467,28,-893);d.castShadow=true;scene.add(d);
  towers(-467,-720,20,420,20,60);}
landmark('taneem','مسجد عائشة — التنعيم',-467,-893,300,'شمال شمال غرب ~5.8 كم (332°)',
 'أقرب نقطة خارج حدود الحرم من جهة المدينة، يحرم منها أهل مكة لعمرة جديدة، ويسمى مسجد عائشة رضي الله عنها.');

// Kudai SW
towers(-446,699,22,360,30,90);
landmark('kudai','كدي',-446,699,280,'جنوب غرب ~3.9 كم (213°)',
 'حي جنوب غرب الحرم فيه محطات وخدمات نقل للحجاج والمعتمرين ومواقف حافلات.');


// extra famous shrines at verified bearings
function smallMosque(x,z,s=1){box(54*s,20*s,40*s,M.white,x,10*s,z);
  cyl(2.6*s,3.8*s,58*s,M.white,x-34*s,29*s,z,9);
  const d=new THREE.Mesh(new THREE.SphereGeometry(19*s,18,12,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0x1d5c43,roughness:.45}));
  d.position.set(x,20*s,z);d.castShadow=true;scene.add(d);}
smallMosque(72,-451,.8);
landmark('jinn','مسجد الجن',72,-451,180,'شمال الحرم ~1.2 كم (9°)',
 'مسجد تاريخي شمال الحرم قرب جنة المعلاة، يرتبط في الروايات ببيعة الجن، ومن المزارات المعروفة في مكة.');
landmark('khayf','مسجد الخيف — منى',1102,162,240,'شرق ~7 كم (98°)',
 'مسجد في سفح جبل بمنى، صلى فيه النبي ﷺ، ويقيم الحجاج حوله أيام التشريق.');
landmark('namirah','مسجد نمرة — عرفات',1568,770,260,'شرق جنوب شرق ~17.3 كم (116°)',
 'مسجد في الطرف الغربي لعرفات، تقام فيه خطبة وصلاة يوم عرفة، وجزء منه خارج حدود عرفة.');
{ cyl(26,30,6,M.stone,-408,3,293,24);
  const well=cyl(9,9,10,M.white,-408,8,293,18);
  const water=cyl(7.5,7.5,1.5,new THREE.MeshStandardMaterial({color:0x2e7fb8,roughness:.15,metalness:.3}),-408,13.5,293,18); }
landmark('birtuwa','بئر طوى',-408,293,200,'جنوب غرب ~1.4 كم (234°)',
 'بئر تاريخية في حي جرول غرب مكة، من المواضع المعروفة في سيرة النبي ﷺ عند دخوله مكة.');

// ---------- glowing route + orbs ----------
const routePts=['taneem','mualla','jinn','nour','mina','khayf','muzdalifah','namirah','arafat','thawr','kudai','birtuwa','omar','haram','clock','ajyad','qubays']
  .map(id=>{const L=LANDMARKS.find(l=>l.id===id);return new THREE.Vector3(L.x,95,L.z);});
const curve=new THREE.CatmullRomCurve3(routePts,true,'catmullrom',.35);
{ const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,360,1.5,8,true),
    new THREE.MeshBasicMaterial({color:0xffd77a,transparent:true,opacity:.75}));
  scene.add(tube);
  const tube2=new THREE.Mesh(new THREE.TubeGeometry(curve,360,4.2,8,true),
    new THREE.MeshBasicMaterial({color:0xfff3c0,transparent:true,opacity:.13}));
  scene.add(tube2);}
const orbs=[];
{ const orbGeo=new THREE.SphereGeometry(3.4,14,12);
  const starGeo=new THREE.OctahedronGeometry(4.6);
  for(let i=0;i<150;i++){const t=i/150,p=curve.getPointAt(t);
    p.y+=Math.sin(i*2.7)*13;
    const star=i%7===0;
    const m=new THREE.Mesh(star?starGeo:orbGeo,new THREE.MeshStandardMaterial({
      color:star?0xffd700:0xfff8e0,emissive:star?0xffaa00:0xffdf8a,emissiveIntensity:2.4,roughness:.2}));
    m.position.copy(p);scene.add(m);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffe9a8,transparent:true,opacity:.8,depthWrite:false}));
    halo.scale.set(20,20,1);halo.position.copy(p);scene.add(halo);
    orbs.push({m,halo,taken:false,star,baseY:p.y,phase:i});}}
function glowTex(){if(glowTex.t)return glowTex.t;
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const gr=g.createRadialGradient(64,64,2,64,64,64);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,240,200,.55)');gr.addColorStop(1,'rgba(255,240,200,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);return glowTex.t=new THREE.CanvasTexture(c);}

// birds + light particles
const birds=[];
{ const bm=new THREE.MeshBasicMaterial({color:0x2b3444});
  for(let i=0;i<26;i++){const b=new THREE.Group();
    const w1=box(7,.3,2,bm,-3.5,0,0,b),w2=box(7,.3,2,bm,3.5,0,0,b);
    b.position.set((Math.random()-.5)*1600,190+Math.random()*160,(Math.random()-.5)*1600);
    scene.add(b);birds.push({b,w1,w2,a:Math.random()*7,r:200+Math.random()*700,h:b.position.y,cx:b.position.x,cz:b.position.z});}}
{ const n=700,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*3600+600;pos[i*3+1]=20+Math.random()*320;pos[i*3+2]=(Math.random()-.5)*2600;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xfff0bb,size:2.4,transparent:true,opacity:.55})));}

// ---------- player: character + jetpack + halo ----------
const player=new THREE.Group();scene.add(player);
{ const robe=new THREE.MeshStandardMaterial({color:0xf8f6f0,roughness:.75});
  const skin=new THREE.MeshStandardMaterial({color:0xc98d5f,roughness:.65});
  const body=cyl(2.5,3.6,10,robe,0,0,0,14,player);            // white thobe
  const head=new THREE.Mesh(new THREE.SphereGeometry(2.5,18,14),skin);
  head.position.y=7.6;head.castShadow=true;player.add(head);
  cyl(2.7,2.9,1.8,M.white,0,9.6,0,14,player);                  // cap
  const armL=cyl(.85,.75,7.5,robe,-4.4,1.6,0,9,player);armL.rotation.z=.65;
  const armR=cyl(.85,.75,7.5,robe,4.4,1.6,0,9,player);armR.rotation.z=-.65;
  const legL=cyl(1,0.85,6.5,robe,-1.7,-7.6,.6,9,player);legL.rotation.x=.25;
  const legR=cyl(1,0.85,6.5,robe,1.7,-7.6,-.6,9,player);legR.rotation.x=-.25;
  // jetpack: twin tanks + nozzles
  const metal=new THREE.MeshStandardMaterial({color:0xb8c2cc,roughness:.3,metalness:.85});
  const accent=new THREE.MeshStandardMaterial({color:0x1d7a5c,roughness:.4,metalness:.4});
  [-2.1,2.1].forEach(x=>{cyl(1.55,1.55,8.5,metal,x,2.2,-3.6,14,player);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(1.55,14,10),accent);
    cap.position.set(x,6.4,-3.6);player.add(cap);
    cyl(.7,1.25,2.2,metal,x,-3.1,-3.6,12,player);});
  box(5.6,6.5,1.6,accent,0,2.2,-3.1,player);
}
const flames=[];
[-2.1,2.1].forEach(x=>{
  const f=new THREE.Mesh(new THREE.ConeGeometry(1.5,9,14),
    new THREE.MeshBasicMaterial({color:0xffa63d,transparent:true,opacity:.9}));
  f.rotation.x=Math.PI;f.position.set(x,-8.6,-3.6);player.add(f);flames.push(f);
  const core=new THREE.Mesh(new THREE.ConeGeometry(.8,6,12),
    new THREE.MeshBasicMaterial({color:0xfff3c0,transparent:true,opacity:.95}));
  core.rotation.x=Math.PI;core.position.set(x,-7.4,-3.6);player.add(core);flames.push(core);});
const jetLight=new THREE.PointLight(0xffb45e,60,90);jetLight.position.set(0,-9,-4);player.add(jetLight);
// white halo — grows with faith
const haloRing=new THREE.Mesh(new THREE.TorusGeometry(11,.55,12,64),
  new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95}));
haloRing.rotation.x=Math.PI/2.25;haloRing.position.y=13.5;player.add(haloRing);
const haloGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffffff,transparent:true,opacity:.55,depthWrite:false}));
haloGlow.scale.set(46,46,1);player.add(haloGlow);
const haloLight=new THREE.PointLight(0xffffff,40,160);player.add(haloLight);

// ---------- state / controls ----------
const S={started:false,paused:false,mode:'path',faith:5,score:0,combo:1,comboT:0,
  pos:new THREE.Vector3(-150,115,30),vel:new THREE.Vector3(),yaw:-1.35,pitch:-.12,pathT:.66,timeIdx:0,stillT:0};
player.position.copy(S.pos);
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;
  if(e.code==='KeyF')toggleMode();
  if(e.code==='KeyT')cycleTime();
  if(e.code==='KeyP'){S.paused=!S.paused;toast(S.paused?'⏸️ إيقاف مؤقت':'▶️ استئناف');}
  if(e.code==='Space')e.preventDefault();});
addEventListener('keyup',e=>keys[e.code]=false);
let drag=null;
canvas.addEventListener('pointerdown',e=>drag={x:e.clientX,y:e.clientY});
addEventListener('pointerup',()=>drag=null);
addEventListener('pointermove',e=>{if(!drag)return;
  S.yaw-=(e.clientX-drag.x)*.005;S.pitch=THREE.MathUtils.clamp(S.pitch-(e.clientY-drag.y)*.004,-.9,.7);
  drag={x:e.clientX,y:e.clientY};});
document.getElementById('startBtn').onclick=()=>{S.started=true;
  document.getElementById('start').style.display='none';if(window.__SFX)__SFX.init();toast('🕋 ابدأ بجمع كرات النور على المسار');};

const $=id=>document.getElementById(id);
let toastTimer=0;
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.remove('hidden');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.add('hidden'),2600);}
function toggleMode(){S.mode=S.mode==='path'?'free':'path';
  if(S.mode==='path'){ // rejoin nearest point on route
    let best=0,bd=1e12;for(let i=0;i<200;i++){const p=curve.getPointAt(i/200);
      const d=p.distanceToSquared(S.pos);if(d<bd){bd=d;best=i/200;}}S.pathT=best;}
  $('modePill').textContent=S.mode==='path'?'🛤️ وضع المسار':'🕊️ سياحة حرة';
  toast(S.mode==='path'?'🛤️ رجعت للمسار المضيء':'🕊️ وضع حر — لف واعمل سياحة دينية');}
const TIMES=[
 {name:'نهار ☀️',top:0x3d7ac2,bot:0xd9ecf7,fog:0xcfe4f5,sun:2.6,sunC:0xfff1d6,exp:1.12,lamp:.25,glow:0},
 {name:'غروب 🌅',top:0x4a4a8a,bot:0xffb37a,fog:0xf2c49b,sun:1.5,sunC:0xff9a4d,exp:1.05,lamp:1.4,glow:9000},
 {name:'ليل 🌙',top:0x060d26,bot:0x1b2c52,fog:0x101c38,sun:.35,sunC:0xaac4ff,exp:.95,lamp:2.6,glow:26000}];
function cycleTime(){S.timeIdx=(S.timeIdx+1)%3;const T=TIMES[S.timeIdx];
  skyMat.uniforms.top.value.set(T.top);skyMat.uniforms.bot.value.set(T.bot);
  scene.fog.color.set(T.fog);sun.intensity=T.sun;sun.color.set(T.sunC);
  renderer.toneMappingExposure=T.exp;lampMat.emissiveIntensity=T.lamp;
  haramGlow.intensity=T.glow;hemi.intensity=[.9,.55,.28][S.timeIdx];fillLight.intensity=[.35,.22,.5][S.timeIdx];toast(T.name);}
function addFaith(n){S.faith=Math.min(100,S.faith+n);}

// quest HUD
function renderQuest(){$('quest').innerHTML='<b>🗺️ مهام الزيارة</b><br>'+LANDMARKS.map(L=>
  `<span class="${L.visited?'done':''}">${L.visited?'✅':'⬜'} ${L.name.split('—')[0]}</span>`).join('<br>');}
renderQuest();

// minimap
const mm=$('minimap').getContext('2d');
function drawMinimap(){const W=180,cx=W/2,cy=W/2,sc=W/2/2400;
  mm.clearRect(0,0,W,W);
  mm.strokeStyle='rgba(255,215,130,.8)';mm.lineWidth=2;mm.beginPath();
  for(let i=0;i<=80;i++){const p=curve.getPointAt(i/80);
    const x=cx+(p.x-600)*sc,y=cy+p.z*sc;i?mm.lineTo(x,y):mm.moveTo(x,y);}mm.stroke();
  LANDMARKS.forEach(L=>{mm.fillStyle=L.visited?'#7be495':'#ffd77a';
    mm.beginPath();mm.arc(cx+(L.x-600)*sc,cy+L.z*sc,L.id==='haram'?5:3.4,0,7);mm.fill();});
  const px=cx+(S.pos.x-600)*sc,py=cy+S.pos.z*sc;
  mm.fillStyle='#fff';mm.beginPath();mm.arc(px,py,5,0,7);mm.fill();
  mm.strokeStyle='#fff';mm.beginPath();mm.moveTo(px,py);
  mm.lineTo(px-Math.sin(S.yaw)*13,py-Math.cos(S.yaw)*13);mm.stroke();
  mm.fillStyle='#ffd77a';mm.font='bold 13px sans-serif';mm.fillText('ش',cx-5,16);}

let currentInfo=null;
function updateInfo(){let near=null,nd=1e9;
  LANDMARKS.forEach(L=>{const d=Math.hypot(S.pos.x-L.x,S.pos.z-L.z);
    if(d<L.r&&d<nd){nd=d;near=L;}});
  if(near&&near!==currentInfo){currentInfo=near;
    $('infoTitle').textContent=near.name;$('infoBody').textContent=near.info;
    $('infoDist').textContent='📍 '+near.real+' · من الحرم';
    $('infoCard').classList.remove('hidden');
    if(!near.visited){near.visited=true;addFaith(6);S.score+=250;V2.coins+=50;addXP(60);syncV2HUD();renderQuest();
      toast('✅ زرت: '+near.name.split('—')[0]+'  🤍 +6 إيمان');if(window.__V3)__V3.landmark(near);
      if(LANDMARKS.every(l=>l.visited)){addFaith(15);toast('🏆 زرت كل معالم مكة! نورك اكتمل 🤍');}}}
  else if(!near&&currentInfo){currentInfo=null;$('infoCard').classList.add('hidden');}}


// ===== V2: rewards, chests, story, missions, progression (addictive loop) =====
const SAVE_KEY='makkah-nur-v2';
const V2={coins:0,keys:0,level:1,xp:0,chestsOpened:0,collected:0,nearMiss:0,
  magnetT:0,speedT:0,shieldT:0,haloSkin:0,trail:0,chapter:0,missionDone:{},
  unlocked:['هالة بيضاء'],best:0};
try{Object.assign(V2,JSON.parse(localStorage.getItem(SAVE_KEY)||'{}'));}catch(e){}
function saveV2(){V2.best=Math.max(V2.best,S.score);
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(V2));}catch(e){}}
const HALO_SKINS=[0xffffff,0xffd700,0x7be4ff,0xff9de2,0x9dffb0];
function applyHaloSkin(){haloRing.material.color.set(HALO_SKINS[V2.haloSkin%HALO_SKINS.length]);
  haloGlow.material.color.set(HALO_SKINS[V2.haloSkin%HALO_SKINS.length]);
  haloLight.color.set(HALO_SKINS[V2.haloSkin%HALO_SKINS.length]);}
applyHaloSkin();
function addXP(n){V2.xp+=n;const need=V2.level*120;
  if(V2.xp>=need){V2.xp-=need;V2.level++;addFaith(5);
    toast('⬆️ مستوى '+V2.level+'! هالتك تتوهج أكثر 🤍');}
  $('xpFill').style.width=Math.min(100,V2.xp/need*100)+'%';
  $('levelNum').textContent=V2.level;}
function syncV2HUD(){$('coins').textContent=V2.coins;$('keys').textContent=V2.keys;
  $('levelNum').textContent=V2.level;
  $('chapterPill').textContent='📖 الفصل '+(V2.chapter+1)+'/5';}

// treasure chests along route — Subway-style mystery boxes
const chests=[];
{ const chestBody=new THREE.BoxGeometry(13,9,10),lidGeo=new THREE.BoxGeometry(13.6,4,10.6);
  const wood=new THREE.MeshStandardMaterial({color:0x7a4a1e,roughness:.7});
  for(let i=0;i<14;i++){const t=(i+.5)/14,p=curve.getPointAt(t);p.y+=6;
    const g=new THREE.Group();g.position.copy(p);
    const b=new THREE.Mesh(chestBody,wood);b.castShadow=true;g.add(b);
    const lid=new THREE.Mesh(lidGeo,M.gold);lid.position.y=6;lid.castShadow=true;g.add(lid);
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(3),
      new THREE.MeshStandardMaterial({color:0x7be4ff,emissive:0x2299cc,emissiveIntensity:2}));
    gem.position.y=11;g.add(gem);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffd77a,transparent:true,opacity:.85,depthWrite:false}));
    glow.scale.set(44,44,1);g.add(glow);scene.add(g);
    chests.push({g,lid,gem,opened:false,anim:0,phase:i});}}
const PRIZES=[
 {n:'🧲 مغناطيس النور 20 ثانية',f:()=>V2.magnetT=20},
 {n:'⚡ سرعة النور 15 ثانية',f:()=>V2.speedT=15},
 {n:'🛡️ درع الهالة 20 ثانية',f:()=>V2.shieldT=20},
 {n:'🗝️ مفتاح ذهبي',f:()=>V2.keys++},
 {n:'🤍 +10 نور إيمان',f:()=>addFaith(10)},
 {n:'🪙 +150 عملة نور',f:()=>V2.coins+=150},
 {n:'🎨 لون هالة جديد!',f:()=>{V2.haloSkin=(V2.haloSkin+1)%HALO_SKINS.length;applyHaloSkin();
   V2.unlocked.push('هالة ملونة '+V2.haloSkin);}},
 {n:'✨ أثر جيت باك نجمي',f:()=>{V2.trail=1;V2.unlocked.push('أثر نجمي');}},
 {n:'⭐ +500 نقطة',f:()=>S.score+=500}];
function openChest(c){c.opened=true;c.anim=1;V2.chestsOpened++;
  const prize=PRIZES[Math.floor(Math.random()*PRIZES.length)];prize.f();
  addXP(40);toast('🎁 صندوق كنز: '+prize.n);syncV2HUD();saveV2();if(window.__V3)__V3.chest(c);}

// story chapters — respectful narrative
const CHAPTERS=[
 {t:'الفصل ١: بداية النور',body:'أنت مرشد شاب من أهل مكة. انطفأت أنوار المعالم في ليلة غائمة، ومهمتك جمع كرات النور على المسار المضيء لإعادة إضاءتها ومساعدة الزوار.',
  goal:'اجمع 30 كرة نور',check:()=>V2.collected>=30},
 {t:'الفصل ٢: جبل النور',body:'يروي لك شيخ من أهل الحجون قصص المعالم الشمالية. زُر جنة المعلاة ومسجد الجن ثم اصعد نحو جبل النور حيث بدأ الوحي.',
  goal:'زُر المعلاة ومسجد الجن وجبل النور',
  check:()=>['mualla','jinn','nour'].every(id=>LANDMARKS.find(l=>l.id===id).visited)},
 {t:'الفصل ٣: صناديق الكنز',body:'ترك الحجاج القدامى صناديق هدايا على الطريق للمرشدين الصالحين. افتح ثلاثة صناديق واكسب الجوائز والمفاتيح.',
  goal:'افتح 3 صناديق كنز',check:()=>V2.chestsOpened>=3},
 {t:'الفصل ٤: المشاعر المقدسة',body:'سافر شرقًا كما يسافر الحجاج: منى ثم مزدلفة ثم عرفات. أعد النور إلى المشاعر كلها بالترتيب.',
  goal:'زُر منى ومزدلفة وعرفات',
  check:()=>['mina','muzdalifah','arafat'].every(id=>LANDMARKS.find(l=>l.id===id).visited)},
 {t:'الفصل ٥: اكتمال الهالة',body:'بقي أن تزور كل معالم مكة ومزاراتها المشهورة، حتى تكتمل هالتك البيضاء وتصبح مرشد النور الأول.',
  goal:'زُر كل المعالم واجعل إيمانك 80+',
  check:()=>LANDMARKS.every(l=>l.visited)&&S.faith>=80}];
let storyShown=-1;
function showChapter(i){const c=CHAPTERS[i];if(!c)return;
  $('storyTitle').textContent=c.t;$('storyBody').textContent=c.body;
  $('storyGoal').textContent='🎯 '+c.goal;
  $('storyCard').classList.remove('hidden');storyShown=i;}
$('storyBtn').onclick=()=>$('storyCard').classList.add('hidden');
function chapterTick(){if(V2.chapter>=CHAPTERS.length)return;
  if(storyShown<V2.chapter&&S.started)showChapter(V2.chapter);
  if(CHAPTERS[V2.chapter].check()){V2.chapter++;addXP(150);V2.coins+=200;
    if(V2.chapter>=CHAPTERS.length){toast('🏆 أكملت القصة! أنت مرشد النور 🤍🕋');if(window.__V3)__V3.celebrate();}
    else toast('📖 فصل جديد: '+CHAPTERS[V2.chapter].t);
    syncV2HUD();saveV2();}}

// daily missions (seeded by date)
const MISSION_POOL=[
 {id:'collect50',t:'اجمع 50 كرة نور',check:()=>V2.collected>=50,reward:100},
 {id:'chest2',t:'افتح صندوقين',check:()=>V2.chestsOpened>=2,reward:120},
 {id:'visit5',t:'زُر 5 معالم',check:()=>LANDMARKS.filter(l=>l.visited).length>=5,reward:150},
 {id:'combo5',t:'اصنع كومبو x5',check:()=>S.combo>=5,reward:100},
 {id:'faith50',t:'اجعل إيمانك 50+',check:()=>S.faith>=50,reward:130},
 {id:'nearmiss3',t:'3 مرات مرور قريب',check:()=>V2.nearMiss>=3,reward:110}];
const daySeed=Math.floor(Date.now()/86400000);
const MISSIONS=[0,1,2].map(i=>MISSION_POOL[(daySeed+i*2)%MISSION_POOL.length]);
function renderMissions(){$('missions').innerHTML='<b>🎯 مهام اليوم</b><br>'+MISSIONS.map(m=>
  `<span class="${V2.missionDone[m.id+daySeed]?'done':''}">${V2.missionDone[m.id+daySeed]?'✅':'⬜'} ${m.t} (+${m.reward}🪙)</span>`).join('<br>');}
function missionTick(){MISSIONS.forEach(m=>{const k=m.id+daySeed;
  if(!V2.missionDone[k]&&m.check()){V2.missionDone[k]=true;V2.coins+=m.reward;
    toast('🎯 مهمة يومية: '+m.t+' +'+m.reward+'🪙');renderMissions();syncV2HUD();saveV2();}});}

// jetpack star trail
const trailSprites=[];
for(let i=0;i<26;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({
  map:glowTex(),color:0xffe9a8,transparent:true,opacity:0,depthWrite:false}));
  sp.scale.set(9,9,1);scene.add(sp);trailSprites.push({sp,life:0});}
let trailIdx=0,trailT=0;

// flight state (airplane-like)
S.throttle=.45;S.roll=0;S.boost=false;
const joy={x:0,y:0,active:false};

function v2tick(dt){
  // timers
  V2.magnetT=Math.max(0,V2.magnetT-dt);V2.speedT=Math.max(0,V2.speedT-dt);
  V2.shieldT=Math.max(0,V2.shieldT-dt);
  // magnet pulls orbs
  if(V2.magnetT>0)orbs.forEach(o=>{if(o.taken)return;
    const d=o.m.position.distanceTo(S.pos);
    if(d<150&&d>4)o.m.position.lerp(S.pos,dt*3.2);});
  // chests bob/open
  chests.forEach(c=>{if(c.opened){if(c.anim>0){c.anim-=dt*1.4;
      c.lid.rotation.x=-Math.max(0,1-c.anim)*1.9;c.lid.position.y=6+Math.max(0,1-c.anim)*4;
      c.gem.position.y=11+Math.max(0,1-c.anim)*16;c.gem.rotation.y+=dt*6;}return;}
    c.g.position.y+=Math.sin(elapsed*2.6+c.phase)*dt*4;c.g.rotation.y+=dt*.9;
    c.gem.rotation.y+=dt*3;
    if(c.g.position.distanceToSquared(S.pos)<34*34)openChest(c);});
  // near-miss bonus: pass close to orb without collecting
  orbs.forEach(o=>{if(o.taken||o.nearDone)return;
    const d2=o.m.position.distanceToSquared(S.pos);
    if(d2>30*30&&d2<52*52&&S.vel.length()>90){o.nearDone=true;V2.nearMiss++;
      S.score+=25*S.combo;toast('💨 مرور قريب! +'+25*S.combo);if(window.__SFX)__SFX.whoosh();}});
  // star trail
  trailT-=dt;
  if(V2.trail&&trailT<=0&&S.vel.length()>30){trailT=.05;
    const t=trailSprites[trailIdx++%trailSprites.length];
    t.sp.position.copy(S.pos);t.sp.position.y-=9;t.life=1;}
  trailSprites.forEach(t=>{if(t.life>0){t.life-=dt*1.1;
    t.sp.material.opacity=Math.max(0,t.life)*.85;}});
  // clock beams at night
  const beamO=S.timeIdx===2?.34:S.timeIdx===1?.14:0;
  (window.__clockBeams||[]).forEach(b=>b.material.opacity=beamO);
  chapterTick();missionTick();gddTick(dt);
  if(Math.floor(elapsed*2)!==v2tick._s){v2tick._s=Math.floor(elapsed*2);saveV2();}
}
syncV2HUD();renderMissions();addXP(0);



// ===== GDD merge: energy/food, obstacles, crowd, sea, photo, customization =====
V2.energy=V2.energy??80;V2.distance=V2.distance||0;V2.x2T=0;V2.thirstPause=0;V2.charStyle=V2.charStyle||0;
const FOODS=[];
{ const kinds=[
  {id:'dates',emoji:'🌴',color:0x8a4a1e,fn:()=>{V2.energy=Math.min(100,V2.energy+10);return '🌴 تمر +10 طاقة';}},
  {id:'zamzam',emoji:'💧',color:0x2e9fd8,fn:()=>{V2.energy=100;return '💧 ماء زمزم — طاقة كاملة';}},
  {id:'milk',emoji:'🥛',color:0xffffff,fn:()=>{V2.thirstPause=25;V2.energy=Math.min(100,V2.energy+6);return '🥛 لبن — توقف العطش';}},
  {id:'honey',emoji:'🍯',color:0xffb300,fn:()=>{V2.speedT=5;return '🍯 عسل — تيربو 5 ثوانٍ';}},
  {id:'x2',emoji:'✖️',color:0xff5da2,fn:()=>{V2.x2T=20;return '✖️2 مضاعف النقاط';}},
  {id:'umbrella',emoji:'☂️',color:0x7be495,fn:()=>{V2.shieldT=20;return '☂️ مظلة درع النور';}}];
  for(let i=0;i<42;i++){const kind=kinds[i%kinds.length];
    const p=curve.getPointAt((i+.35)/42);p.y+=((i%3)-1)*22;
    const m=new THREE.Mesh(new THREE.SphereGeometry(4.4,14,12),
      new THREE.MeshStandardMaterial({color:kind.color,emissive:kind.color,emissiveIntensity:.55,roughness:.35}));
    m.position.copy(p);scene.add(m);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(7,.7,8,28),
      new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));
    ring.position.copy(p);scene.add(ring);
    FOODS.push({m,ring,kind,taken:false,baseY:p.y});}}
// obstacles: pigeon flocks, cranes, dust devils
const OBSTACLES=[];
{ const birdM=new THREE.MeshStandardMaterial({color:0xdfe6ee,roughness:.8});
  for(let f=0;f<7;f++){const g=new THREE.Group();const p=curve.getPointAt(f/7+.06);
    g.position.copy(p);scene.add(g);
    for(let i=0;i<9;i++){const b=new THREE.Mesh(new THREE.ConeGeometry(2.2,7,8),birdM);
      b.rotation.z=Math.PI/2;b.position.set((Math.random()-.5)*36,(Math.random()-.5)*16,(Math.random()-.5)*36);g.add(b);}
    OBSTACLES.push({g,type:'pigeons',phase:f*1.7,base:p.clone()});}
  const craneM=new THREE.MeshStandardMaterial({color:0xf5b921,roughness:.6,metalness:.4});
  [[-420,260],[360,470],[-180,-430]].forEach(p=>{const g=new THREE.Group();g.position.set(p[0],0,p[1]);scene.add(g);
    box(4,190,4,craneM,0,95,0,g);box(120,4,4,craneM,40,188,0,g);box(4,60,4,craneM,92,158,0,g);
    OBSTACLES.push({g,type:'crane',phase:Math.random()*7,base:g.position.clone()});});
  for(let i=0;i<5;i++){const p=curve.getPointAt(i/5+.13);
    const dust=new THREE.Mesh(new THREE.ConeGeometry(20,90,14,1,true),
      new THREE.MeshBasicMaterial({color:0xd9bd8d,transparent:true,opacity:.32,depthWrite:false}));
    dust.position.set(p.x+50,60,p.z+40);scene.add(dust);
    OBSTACLES.push({g:dust,type:'dust',phase:i*2.1,base:dust.position.clone()});}}
// crowd: tawaf ring counterclockwise (outside player route) + plaza figures
const crowd=new THREE.Group();scene.add(crowd);
{ const bodyGeo=new THREE.CapsuleGeometry(1.7,4.6,4,8);
  const cols=[0xf8f6f0,0x2b3444,0x7a4a6e,0x1d7a5c,0xc98d5f,0x4a6ea8];
  for(let ring=0;ring<3;ring++){const n=90-ring*18,r=104+ring*17;
    const inst=new THREE.InstancedMesh(bodyGeo,new THREE.MeshStandardMaterial({roughness:.85}),n);
    const mtx=new THREE.Matrix4(),col=new THREE.Color();
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+ring;
      mtx.makeTranslation(Math.cos(a)*r,11,Math.sin(a)*r);inst.setMatrixAt(i,mtx);
      inst.setColorAt(i,col.set(cols[(i+ring)%cols.length]));}
    inst.userData={r,speed:.028+ring*.006};crowd.add(inst);}
  // volunteers/cleaners/water distributors around plaza (static, varied)
  for(let i=0;i<70;i++){const a=Math.random()*Math.PI*2,r=250+Math.random()*120;
    const m=new THREE.Mesh(bodyGeo,new THREE.MeshStandardMaterial({color:cols[i%cols.length],roughness:.85}));
    m.position.set(Math.cos(a)*r,11,Math.sin(a)*r);
    if(i%11===0)m.scale.set(1,.62,1); // child
    crowd.add(m);}}
// Red Sea + Corniche west (GDD map end)
{ const sea=new THREE.Mesh(new THREE.PlaneGeometry(1500,4200),
    new THREE.MeshStandardMaterial({color:0x1466a8,roughness:.15,metalness:.35}));
  sea.rotation.x=-Math.PI/2;sea.position.set(-2050,1.2,0);scene.add(sea);
  const corniche=new THREE.Mesh(new THREE.PlaneGeometry(90,4200),M.marble);
  corniche.rotation.x=-Math.PI/2;corniche.position.set(-1280,2,0);corniche.receiveShadow=true;scene.add(corniche);
  for(let i=0;i<46;i++)palm(-1240,-1900+i*84);}
landmark('sea','البحر الأحمر — الكورنيش',-1500,0,520,'غرب مكة ~70 كم (مضغوطة للعب)',
 'نهاية رحلة النور غربًا: ساحل البحر الأحمر وكورنيش جدة، بوابة الحجاج البحرية عبر التاريخ.');
renderQuest();
// floating score numbers (juice)
function floatNum(txt){const d=document.createElement('div');d.className='floatNum';d.textContent=txt;
  d.style.left=(44+Math.random()*12)+'%';d.style.top='42%';$('hud').appendChild(d);
  setTimeout(()=>d.remove(),1300);}
// gentle rest ending (no violent game over)
let resting=false;
function restCard(){$('restCard').classList.remove('hidden');resting=true;}
$('restBtn').onclick=()=>{V2.energy=80;resting=false;$('restCard').classList.add('hidden');
  toast('💧 تزودت بالتمر وزمزم — أكمل الرحلة');};
// double-tap / double-click light shield
let lastTap=0;
canvas.addEventListener('pointerdown',()=>{const now=performance.now();
  if(now-lastTap<320&&V2.keys>0){V2.keys--;V2.shieldT=15;toast('🛡️ درع النور!');syncV2HUD();}
  lastTap=now;});
// photo mode + customization + language
$('btnPhoto').onclick=()=>{renderer.render(scene,camera);
  const a=document.createElement('a');a.download='makkah-nur-photo.png';
  a.href=renderer.domElement.toDataURL('image/png');a.click();toast('📸 صورة للذكرى');};
const CHAR_STYLES=[{n:'رجل',scale:1,robe:0xf8f6f0},{n:'امرأة',scale:.96,robe:0x3a2b4a},{n:'طفل',scale:.68,robe:0x2e9fd8}];
function applyCharStyle(){const c=CHAR_STYLES[V2.charStyle%3];player.scale.setScalar(c.scale);
  player.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.geometry.type==='CylinderGeometry'&&o.position.y===0)o.material=o.material.clone(),o.material.color.set(c.robe);});}
$('btnChar').onclick=()=>{V2.charStyle=(V2.charStyle+1)%3;applyCharStyle();
  toast('👤 الشخصية: '+CHAR_STYLES[V2.charStyle].n);saveV2();};
applyCharStyle();
let langAr=true;
$('btnLang').onclick=()=>{langAr=!langAr;document.documentElement.lang=langAr?'ar':'en';
  document.documentElement.dir=langAr?'rtl':'ltr';
  $('help').textContent=langAr?'✈️ W/S خانق السرعة · A/D ميلان وانعطاف · Space بوست · Shift فرامل · F حر/مسار'
    :'✈️ W/S throttle · A/D bank & turn · Space boost · Shift brake · F free/path';
  toast(langAr?'🇸🇦 العربية':'🇬🇧 English');};
addEventListener('keydown',e=>{if(e.code==='KeyC')$('btnChar').click();
  if(e.code==='KeyV')$('btnPhoto').click();});

function gddTick(dt){
  if(resting)return;
  // energy drain + distance + speed ramp
  if(S.mode==='path'&&V2.thirstPause<=0)V2.energy-=dt*1.15;
  V2.thirstPause=Math.max(0,V2.thirstPause-dt);
  V2.x2T=Math.max(0,V2.x2T-dt);
  V2.distance+=S.vel.length()*dt/50;
  if(V2.energy<=0){V2.energy=0;restCard();}
  $('energyFill').style.width=V2.energy+'%';
  $('energyNum').textContent=Math.round(V2.energy);
  $('distNum').textContent=(V2.distance/10).toFixed(1);
  // food pickup
  FOODS.forEach(f=>{if(f.taken)return;f.m.rotation.y+=dt*3;
    f.m.position.y=f.baseY+Math.sin(elapsed*2.8+f.baseY)*3;f.ring.position.copy(f.m.position);
    f.ring.rotation.x=elapsed*1.6;
    if(f.m.position.distanceToSquared(S.pos)<30*30){f.taken=true;
      f.m.visible=f.ring.visible=false;const msg=f.kind.fn();
      toast(msg);floatNum(f.kind.emoji);addXP(8);syncV2HUD();if(window.__V3)__V3.food(f);}});
  // obstacles move + gentle collision (slow + combo reset, shield protects)
  OBSTACLES.forEach(o=>{
    if(o.type==='pigeons'){o.g.position.x=o.base.x+Math.sin(elapsed*.5+o.phase)*70;
      o.g.position.y=o.base.y+Math.sin(elapsed*2+o.phase)*10;}
    if(o.type==='dust'){o.g.rotation.y+=dt*3;
      o.g.position.x=o.base.x+Math.sin(elapsed*.3+o.phase)*46;}
    if(o.g.position.distanceToSquared(S.pos)<30*30&&V2.shieldT<=0&&!o.hitT){
      o.hitT=3;S.combo=1;S.vel.multiplyScalar(.35);V2.energy=Math.max(1,V2.energy-4);
      toast(o.type==='pigeons'?'🕊️ سرب حمام! تمهل':'⚠️ عائق! تمهل بحذر');if(window.__SFX)__SFX.thud();if(window.__V3)__V3.shake=.7;
      if(navigator.vibrate)navigator.vibrate(60);}
    if(o.hitT)o.hitT-=dt;});
  // tawaf crowd rotates counterclockwise
  crowd.children.forEach(c=>{if(c.isInstancedMesh)c.rotation.y-=dt*c.userData.speed;});
}


// ===== V3: textures, lighting, character detail, sound, shiny FX, sky life =====
(function(){
  // ---- richer procedural textures (swap maps on shared materials) ----
  const marble2=tex(1024,1024,(g,w,h)=>{g.fillStyle='#f6f2e7';g.fillRect(0,0,w,h);
    for(let i=0;i<90;i++){const gr=g.createRadialGradient(Math.random()*w,Math.random()*h,4,Math.random()*w,Math.random()*h,190);
      gr.addColorStop(0,'rgba(214,205,182,.20)');gr.addColorStop(1,'rgba(214,205,182,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}
    for(let i=0;i<340;i++){g.strokeStyle=`rgba(${140+Math.random()*50|0},${132+Math.random()*40|0},112,${.08+Math.random()*.3})`;
      g.lineWidth=.6+Math.random()*2.2;g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);
      for(let j=0;j<7;j++){x+=(Math.random()-.5)*150;y+=(Math.random()-.5)*150;g.lineTo(x,y);}g.stroke();}
    g.strokeStyle='rgba(105,98,82,.65)';g.lineWidth=4;
    for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,h);g.stroke();
      g.beginPath();g.moveTo(0,i*256);g.lineTo(w,i*256);g.stroke();}
    g.strokeStyle='rgba(190,160,90,.5)';g.lineWidth=2;
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.strokeRect(i*256+16,j*256+16,224,224);},26,26);
  const kiswa2=tex(1024,1024,(g,w,h)=>{g.fillStyle='#08080a';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=4){g.fillStyle=`rgba(255,255,255,${.015+((y/4)%2)*.02})`;g.fillRect(0,y,w,2);}
    for(let i=0;i<9000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}
    const gold=g.createLinearGradient(0,150,0,340);gold.addColorStop(0,'#8a6408');gold.addColorStop(.45,'#f0c44e');gold.addColorStop(1,'#9a700e');
    g.fillStyle=gold;g.fillRect(0,150,w,190);
    g.fillStyle='#5e4404';g.fillRect(0,150,w,10);g.fillRect(0,330,w,10);
    for(let x=0;x<w;x+=128){g.save();g.translate(x+64,245);g.rotate(Math.PI/4);
      g.fillStyle='#2a1e02';g.fillRect(-34,-34,68,68);
      g.fillStyle='#f0c44e';g.fillRect(-22,-22,44,44);
      g.fillStyle='#2a1e02';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.restore();
      g.fillStyle='#2a1e02';g.beginPath();g.arc(x+128,245,12,0,7);g.fill();}
    g.fillStyle=gold;for(let x=0;x<w;x+=64){g.fillRect(x,386,36,54);g.beginPath();g.arc(x+18,470,15,0,7);g.fill();}});
  const glass2=tex(512,1024,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);
    gr.addColorStop(0,'#8fb0c2');gr.addColorStop(.35,'#c3d5dd');gr.addColorStop(.62,'#6d8fa5');gr.addColorStop(1,'#49687e');
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=42)for(let x=0;x<w;x+=42){
      const lit=Math.random();g.fillStyle=lit>.86?'rgba(255,214,130,.85)':`rgba(24,46,68,${.16+Math.random()*.26})`;
      g.fillRect(x+4,y+5,34,32);
      g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+4,y+5,34,7);}
    g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,0,w,10);},1,3);
  const facade2=tex(512,1024,(g,w,h)=>{g.fillStyle='#ead9b8';g.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){g.fillStyle=`rgba(150,120,75,${Math.random()*.16})`;g.fillRect(Math.random()*w,Math.random()*h,5,3);}
    for(let y=18;y<h-44;y+=64){g.fillStyle='rgba(120,92,50,.55)';g.fillRect(0,y+46,w,5);
      for(let x=16;x<w-30;x+=64){
        g.fillStyle='rgba(70,52,28,.92)';g.beginPath();g.arc(x+17,y+17,17,Math.PI,0);g.fillRect(x,y+17,34,30);g.fill();
        g.fillStyle=Math.random()>.75?'rgba(255,214,130,.95)':'rgba(150,195,225,.85)';
        g.beginPath();g.arc(x+17,y+17,13,Math.PI,0);g.fillRect(x+4,y+17,26,25);g.fill();
        g.strokeStyle='rgba(90,66,34,.8)';g.lineWidth=3;g.strokeRect(x-3,y-3,40,52);}}
    // abstract hotel signage band (no fake brand text)
    g.fillStyle='#14503a';g.fillRect(0,0,w,44);
    g.fillStyle='#ffd77a';for(let x=24;x<w;x+=56){g.save();g.translate(x,22);g.rotate(Math.PI/4);g.fillRect(-10,-10,20,20);g.restore();}},1,2);
  const rock2=tex(1024,1024,(g,w,h)=>{g.fillStyle='#7a6750';g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=26){g.fillStyle=`rgba(${96+Math.random()*34|0},${78+Math.random()*26|0},${56+Math.random()*18|0},.42)`;
      g.beginPath();g.moveTo(0,y);
      for(let x=0;x<=w;x+=64)g.lineTo(x,y+Math.sin(x*.02+y)*9+(Math.random()-.5)*8);
      g.lineTo(w,y+30);g.lineTo(0,y+30);g.fill();}
    for(let i=0;i<2400;i++){g.fillStyle=`rgba(${40+Math.random()*90|0},${32+Math.random()*66|0},24,${Math.random()*.35})`;
      g.fillRect(Math.random()*w,Math.random()*h,3+Math.random()*16,2+Math.random()*5);}},6,6);
  const road2=tex(256,512,(g,w,h)=>{g.fillStyle='#2e3238';g.fillRect(0,0,w,h);
    for(let i=0;i<5200;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.09})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}
    g.fillStyle='#f5f5f5';g.fillRect(10,0,7,h);g.fillRect(w-17,0,7,h);
    g.fillStyle='#ffd94d';for(let y=0;y<h;y+=96)g.fillRect(w/2-4,y,8,54);},1,14);
  const tent2=tex(256,256,(g,w,h)=>{g.fillStyle='#f7f3e8';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=32){g.fillStyle='rgba(180,168,140,.5)';g.fillRect(x,0,3,h);}
    for(let i=0;i<900;i++){g.fillStyle=`rgba(190,178,150,${Math.random()*.2})`;g.fillRect(Math.random()*w,Math.random()*h,3,2);}},3,2);
  const thobe2=tex(256,256,(g,w,h)=>{g.fillStyle='#faf7ef';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=18){const gr=g.createLinearGradient(x,0,x+18,0);
      gr.addColorStop(0,'rgba(190,180,158,.34)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(190,180,158,.28)');
      g.fillStyle=gr;g.fillRect(x,0,18,h);}
    g.fillStyle='rgba(160,140,100,.65)';g.fillRect(w/2-2,0,4,h);},2,2);
  const swap=(mat,map,bump)=>{mat.map=map;if(bump){mat.bumpMap=map;mat.bumpScale=bump;}mat.needsUpdate=true;};
  swap(M.marble,marble2,.6);swap(M.kiswa,kiswa2,.8);swap(M.glass,glass2,.15);
  swap(M.facade,facade2,.5);swap(M.rock,rock2,2.2);swap(M.road,road2,.3);
  M.glass.envMapIntensity=1.5;M.marble.envMapIntensity=.9;M.gold.envMapIntensity=1.6;
  scene.traverse(o=>{if(o.isInstancedMesh&&o.count===420){o.material.map=tent2;o.material.needsUpdate=true;}});

  // ---- lighting extras: lamp glows, light shafts, landmark beacons ----
  const glowSprite=(color,scale,opacity)=>new THREE.Sprite(new THREE.SpriteMaterial({
    map:glowTex(),color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending}));
  for(let i=0;i<44;i++){const a=i/44*Math.PI*2;
    const sp=glowSprite(0xffca66,30,.5);sp.position.set(Math.cos(a)*450,18,Math.sin(a)*450);scene.add(sp);}
  const shafts=[];
  [[-170,-170],[170,-170],[-170,170],[170,170],[0,-210],[0,210]].forEach(p=>{
    const sh=new THREE.Mesh(new THREE.ConeGeometry(34,430,18,1,true),
      new THREE.MeshBasicMaterial({color:0xfff0bb,transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    sh.position.set(p[0],215,p[1]);scene.add(sh);shafts.push(sh);});
  const beacons=LANDMARKS.filter(L=>L.id!=='haram').map(L=>{
    const b=new THREE.Mesh(new THREE.CylinderGeometry(3.2,6.5,360,12,1,true),
      new THREE.MeshBasicMaterial({color:0xffd77a,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    b.position.set(L.x,180,L.z);scene.add(b);
    const cap=glowSprite(0xffd77a,38,.7);cap.position.set(L.x,368,L.z);scene.add(cap);
    return {b,cap,L};});
  // detailed palms near Haram + corniche (frond planes)
  const frondM=new THREE.MeshStandardMaterial({color:0x2e8b4a,roughness:.85,side:THREE.DoubleSide});
  function detailPalm(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);
    const trunk=cyl(.5,.85,17,M.trunk,0,8.5,0,8,g);trunk.rotation.z=.06;
    for(let i=0;i<9;i++){const f=new THREE.Mesh(new THREE.PlaneGeometry(17,3.4,6,1),frondM);
      const pos=f.geometry.attributes.position;
      for(let j=0;j<pos.count;j++){const px=pos.getX(j);pos.setY(j,pos.getY(j)-Math.pow(Math.max(0,px+8.5)/17,2)*4.4);}
      f.geometry.computeVertexNormals();
      f.position.set(1,17.6,0);f.rotation.y=i/9*Math.PI*2;f.rotation.z=.5;f.castShadow=true;
      const holder=new THREE.Group();holder.rotation.y=i/9*Math.PI*2;holder.add(f);g.add(holder);}
    const dates=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,8),
      new THREE.MeshStandardMaterial({color:0xc97b1e,roughness:.7}));
    dates.position.set(1.6,15.6,0);g.add(dates);}
  for(let i=0;i<26;i++){const a=i/26*Math.PI*2;detailPalm(Math.cos(a)*492,Math.sin(a)*492,1+Math.random()*.35);}
  for(let i=0;i<18;i++)detailPalm(-1215,-1500+i*170,1.15);

  // ---- character + jetpack detail ----
  const skinM=new THREE.MeshStandardMaterial({color:0xc98d5f,roughness:.6});
  const robeM=new THREE.MeshStandardMaterial({map:thobe2,roughness:.72});
  const darkM=new THREE.MeshStandardMaterial({color:0x241a12,roughness:.8});
  const limbs={};
  player.children.slice().forEach(o=>{if(!o.isMesh)return;
    if(Math.abs(o.position.x)===4.4&&o.position.y===1.6)limbs[o.position.x<0?'armL':'armR']=o;
    if(Math.abs(o.position.x)===1.7&&o.position.y===-7.6)limbs[o.position.x<0?'legL':'legR']=o;
    if(o.position.y===0&&o.geometry.type==='CylinderGeometry'){o.material=robeM;}});
  // face: eyes, brows, smile, cheeks (front = +Z local)
  [-0.92,0.92].forEach(x=>{
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),darkM);
    eye.position.set(x,7.95,2.28);player.add(eye);
    const glint=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),
      new THREE.MeshBasicMaterial({color:0xffffff}));
    glint.position.set(x+.12,8.08,2.56);player.add(glint);
    const brow=box(.85,.16,.16,darkM,x,8.55,2.34,player);brow.rotation.z=x<0?-.14:.14;
    const cheek=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),
      new THREE.MeshStandardMaterial({color:0xe8a184,roughness:.8}));
    cheek.scale.set(1,.65,.4);cheek.position.set(x*1.55,7.15,2.05);player.add(cheek);});
  const smile=new THREE.Mesh(new THREE.TorusGeometry(.78,.13,8,20,Math.PI),darkM);
  smile.position.set(0,7.05,2.34);smile.rotation.z=Math.PI;player.add(smile);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),skinM);
  nose.position.set(0,7.55,2.5);player.add(nose);
  // scarf + belt + buttons
  const scarf=new THREE.Mesh(new THREE.TorusGeometry(2.35,.72,10,26),
    new THREE.MeshStandardMaterial({color:0x1d7a5c,roughness:.65}));
  scarf.rotation.x=Math.PI/2;scarf.position.y=5.15;player.add(scarf);
  const belt=cyl(3.05,3.25,1.15,new THREE.MeshStandardMaterial({color:0x8a5a1e,roughness:.5,metalness:.35}),0,-1.7,0,18,player);
  box(1.5,1.05,.4,M.gold,0,-1.7,3.25,player);
  for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),M.gold);
    b.position.set(0,3.6-i*1.55,2.86-i*.14);player.add(b);}
  // hands + shoes ride the limbs
  [['armL',.72],['armR',.72]].forEach(([k,r])=>{if(!limbs[k])return;
    const hand=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),skinM);
    hand.position.set(0,-4.15,0);hand.castShadow=true;limbs[k].add(hand);
    const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,1.1,12),robeM);
    cuff.position.set(0,-3.35,0);limbs[k].add(cuff);});
  [['legL'],['legR']].forEach(([k])=>{if(!limbs[k])return;
    const shoe=box(1.7,1,3.4,new THREE.MeshStandardMaterial({color:0x5a3a1a,roughness:.55}),0,-3.55,.75,limbs[k]);});
  // jetpack: straps, pipes, gauges, fins, nozzle glow
  const metalM=new THREE.MeshStandardMaterial({color:0xc7d2dc,roughness:.24,metalness:.92});
  const accentM=new THREE.MeshStandardMaterial({color:0x1d7a5c,roughness:.35,metalness:.5});
  [-1,1].forEach(sd=>{
    const strap=new THREE.Mesh(new THREE.TorusGeometry(3.05,.34,8,24),darkM);
    strap.rotation.x=Math.PI/2.35;strap.rotation.y=sd*.5;strap.position.set(0,2.4,0);player.add(strap);
    const pipe=new THREE.Mesh(new THREE.TorusGeometry(1.9,.3,8,20,Math.PI*1.15),metalM);
    pipe.position.set(sd*2.1,6.9,-3.6);pipe.rotation.z=sd*.5;player.add(pipe);
    const gauge=new THREE.Mesh(new THREE.CylinderGeometry(.82,.82,.34,18),
      new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffdf8a,emissiveIntensity:.7,roughness:.3}));
    gauge.rotation.x=Math.PI/2;gauge.position.set(sd*2.1,4.7,-5.35);player.add(gauge);
    const needle=box(.13,.62,.1,new THREE.MeshBasicMaterial({color:0xd23b2e}),sd*2.1,4.85,-5.56,player);
    needle.rotation.z=sd*-.7;
    const stripe=cyl(1.62,1.62,1.15,accentM,sd*2.1,.4,-3.6,16,player);
    const fin=box(.28,4.6,2.6,accentM,sd*4.15,1.2,-3.6,player);fin.rotation.z=sd*-.22;
    const ng=glowSprite(0xffa63d,11,.85);ng.position.set(sd*2.1,-4.7,-3.6);player.add(ng);});
  const tankLight=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),
    new THREE.MeshStandardMaterial({color:0x7be495,emissive:0x2fae62,emissiveIntensity:2.4}));
  tankLight.position.set(0,5.6,-4.25);player.add(tankLight);
  // second halo ring + orbiting sparkles
  const halo2=new THREE.Mesh(new THREE.TorusGeometry(9.2,.34,10,56),
    new THREE.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.8}));
  halo2.rotation.x=Math.PI/2.7;halo2.position.y=13.5;player.add(halo2);
  const sparkGeo=new THREE.BufferGeometry();const sparkN=90,sparkPos=new Float32Array(sparkN*3);
  sparkGeo.setAttribute('position',new THREE.BufferAttribute(sparkPos,3));
  const sparkles=new THREE.Points(sparkGeo,new THREE.PointsMaterial({
    color:0xfff3c0,size:2.2,map:glowTex(),transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending}));
  player.add(sparkles);

  // ---- particle bursts / smoke / fireworks ----
  const MAXP=900,pPos=new Float32Array(MAXP*3),pVel=new Float32Array(MAXP*3),pLife=new Float32Array(MAXP);
  const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  const points=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xffdf8a,size:2.6,transparent:true,
    opacity:.95,map:glowTex(),depthWrite:false,blending:THREE.AdditiveBlending}));
  points.frustumCulled=false;scene.add(points);let pIdx=0;
  function burst(at,n=34,speed=42,up=26){for(let i=0;i<n;i++){const k=pIdx++%MAXP;
    pPos.set([at.x,at.y,at.z],k*3);
    const a=Math.random()*Math.PI*2,e=(Math.random()-.35)*Math.PI;
    pVel.set([Math.cos(a)*Math.cos(e)*speed*(0.4+Math.random()),
      Math.sin(e)*speed*.7+up*Math.random(),
      Math.sin(a)*Math.cos(e)*speed*(0.4+Math.random())],k*3);
    pLife[k]=.9+Math.random()*.8;}}
  const smoke=[];for(let i=0;i<40;i++){const sp=glowSprite(0xe8e2d4,10,0);
    sp.material.blending=THREE.NormalBlending;scene.add(sp);smoke.push({sp,life:0});}
  let smokeIdx=0,smokeT=0;

  // ---- airship + modern airplanes + contrails ----
  const bannerTex=tex(1024,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,'#fdfbf4');gr.addColorStop(.5,'#f3e5bd');gr.addColorStop(1,'#e8d29a');
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='#1d7a5c';g.fillRect(0,0,w,34);g.fillRect(0,h-34,w,34);
    g.fillStyle='#14503a';g.font='bold 118px Tahoma, Arial';g.textAlign='center';
    g.fillText('رحلة النور ✦',w/2,h/2+42);
    g.fillStyle='#c9971c';for(let x=40;x<w;x+=90){g.save();g.translate(x,17);g.rotate(Math.PI/4);g.fillRect(-9,-9,18,18);g.restore();}});
  bannerTex.wrapS=bannerTex.wrapT=THREE.ClampToEdgeWrapping;
  const airship=new THREE.Group();scene.add(airship);
  { const env=new THREE.Mesh(new THREE.SphereGeometry(46,36,24),
      new THREE.MeshStandardMaterial({map:bannerTex,roughness:.42,metalness:.08}));
    env.scale.set(2.5,1,1);env.castShadow=true;airship.add(env);
    const stripe=new THREE.Mesh(new THREE.TorusGeometry(46.4,2.4,10,44),accentM);
    stripe.rotation.y=Math.PI/2;airship.add(stripe);
    const gondola=box(58,13,19,new THREE.MeshStandardMaterial({color:0x2b4a66,roughness:.35,metalness:.5}),0,-52,0,airship);
    for(let i=0;i<9;i++)box(4.6,5.5,.6,new THREE.MeshStandardMaterial({color:0xbfe6ff,emissive:0x88ccee,emissiveIntensity:.8}),
      -24+i*6,-50,9.8,airship);
    [-1,1].forEach(sd=>{const fin=box(30,26,1.6,accentM,-102,sd*20,0,airship);fin.rotation.z=sd*.5;
      const fin2=box(30,1.6,26,accentM,-102,0,sd*20,airship);fin2.rotation.y=sd*.5;});
    const prop=new THREE.Group();prop.position.set(-66,-52,0);airship.add(prop);
    for(let i=0;i<3;i++){const bl=box(.8,17,3.2,darkM,0,8,0,prop);
      const holder=new THREE.Group();holder.rotation.x=i/3*Math.PI*2;holder.add(bl);prop.add(holder);}
    airship.userData.prop=prop;
    const beaconL=glowSprite(0xff5544,26,.95);beaconL.position.set(0,49,0);airship.add(beaconL);
    airship.userData.beacon=beaconL;
    [-70,70].forEach(x=>{const sp=glowSprite(0xfff2b0,40,.55);sp.position.set(x,-30,34);airship.add(sp);});}
  const liveryTex=tex(512,128,(g,w,h)=>{g.fillStyle='#f4f8fc';g.fillRect(0,0,w,h);
    g.fillStyle='#14503a';g.fillRect(0,h-30,w,30);
    g.fillStyle='#c9971c';g.fillRect(0,h-38,w,8);
    g.fillStyle='#24425e';for(let x=36;x<w-30;x+=26)g.fillRect(x,44,15,13);});
  function makePlane(scale=1){const g=new THREE.Group();scene.add(g);
    const bodyM=new THREE.MeshStandardMaterial({map:liveryTex,roughness:.28,metalness:.35});
    const fus=new THREE.Mesh(new THREE.CylinderGeometry(7,7,92,22),bodyM);
    fus.rotation.z=Math.PI/2;fus.castShadow=true;g.add(fus);
    const nose=new THREE.Mesh(new THREE.SphereGeometry(7,22,16),bodyM);
    nose.scale.set(1.9,1,1);nose.position.x=46;g.add(nose);
    const cockpit=new THREE.Mesh(new THREE.SphereGeometry(5.6,18,12),
      new THREE.MeshStandardMaterial({color:0x18344e,roughness:.12,metalness:.6}));
    cockpit.scale.set(1.5,.72,.92);cockpit.position.set(50,2.6,0);g.add(cockpit);
    const tailCone=new THREE.Mesh(new THREE.CylinderGeometry(2.2,7,26,18),bodyM);
    tailCone.rotation.z=Math.PI/2;tailCone.position.set(-58,1.5,0);g.add(tailCone);
    const wingM=new THREE.MeshStandardMaterial({color:0xe8eef4,roughness:.32,metalness:.45});
    [-1,1].forEach(sd=>{
      const wing=box(24,1.5,58,wingM,-2,-2.4,sd*31,g);wing.rotation.y=sd*-.34;wing.rotation.x=sd*.06;
      const winglet=box(7,8,1.2,accentM,-12,1.5,sd*58,g);winglet.rotation.y=sd*-.34;
      const eng=new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.1,15,18),metalM);
      eng.rotation.z=Math.PI/2;eng.position.set(7,-6.4,sd*23);eng.castShadow=true;g.add(eng);
      const intake=new THREE.Mesh(new THREE.CircleGeometry(3.5,18),
        new THREE.MeshBasicMaterial({color:0x10161e}));
      intake.position.set(14.6,-6.4,sd*23);intake.rotation.y=Math.PI/2;g.add(intake);
      const stab=box(13,1.1,24,wingM,-64,4.5,sd*13,g);stab.rotation.y=sd*-.3;
      const nav=glowSprite(sd<0?0xff4444:0x44ff88,15,.95);nav.position.set(-13,2,sd*59);g.add(nav);});
    const fin=box(19,21,1.6,accentM,-63,12,0,g);fin.rotation.z=-.42;
    const cres=new THREE.Mesh(new THREE.TorusGeometry(4.4,1,8,22,4.2),M.gold);
    cres.position.set(-66,15,1.1);g.add(cres);
    const strobe=glowSprite(0xffffff,20,.95);strobe.position.set(-71,5,0);g.add(strobe);
    g.scale.setScalar(scale);g.userData.strobe=strobe;return g;}
  const planes=[
    {g:makePlane(1),cx:700,cz:100,rx:1900,rz:1250,h:470,speed:.021,ph:0,trail:[]},
    {g:makePlane(.78),cx:500,cz:-200,rx:1550,rz:1050,h:545,speed:-.027,ph:2.4,trail:[]},
    {g:makePlane(.62),cx:900,cz:500,rx:2250,rz:1400,h:410,speed:.017,ph:4.4,trail:[]}];
  planes.forEach(pl=>{for(let i=0;i<34;i++){const sp=glowSprite(0xffffff,16,0);
    sp.material.blending=THREE.NormalBlending;scene.add(sp);pl.trail.push({sp,life:0});}pl.ti=0;pl.tt=0;});
  let skyA=.6;

  // ---- professional synthesized sound (no Qur'an/adhan mixed in) ----
  const SFX={ctx:null,master:null,muted:false,vol:.8,jetGain:null,jetFilter:null,started:false,
    init(){if(this.ctx){this.ctx.resume&&this.ctx.resume();return;}
      try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      this.ctx=new AC();this.master=this.ctx.createGain();
      this.master.gain.value=this.muted?0:this.vol;this.master.connect(this.ctx.destination);
      // jetpack: filtered noise loop, pitch/gain follow throttle
      const len=this.ctx.sampleRate*2,buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate);
      const d=buf.getChannelData(0);let last=0;
      for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.035*w)/1.035;d[i]=last*3.2;}
      const src=this.ctx.createBufferSource();src.buffer=buf;src.loop=true;
      this.jetFilter=this.ctx.createBiquadFilter();this.jetFilter.type='bandpass';
      this.jetFilter.frequency.value=520;this.jetFilter.Q.value=.75;
      this.jetGain=this.ctx.createGain();this.jetGain.gain.value=0;
      src.connect(this.jetFilter).connect(this.jetGain).connect(this.master);src.start();
      // gentle wind ambience
      const wsrc=this.ctx.createBufferSource();wsrc.buffer=buf;wsrc.loop=true;wsrc.playbackRate.value=.32;
      const wf=this.ctx.createBiquadFilter();wf.type='lowpass';wf.frequency.value=340;
      const wg=this.ctx.createGain();wg.gain.value=.035;
      wsrc.connect(wf).connect(wg).connect(this.master);wsrc.start();
      this.started=true;this.birdLoop();}catch(e){}},
    tone(f,t0,dur,type='sine',gain=.16,slideTo=null){if(!this.ctx||this.muted)return;
      const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime+t0;
      o.type=type;o.frequency.setValueAtTime(f,t);
      if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.015);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g).connect(this.master);o.start(t);o.stop(t+dur+.05);},
    noiseBurst(dur=.28,freq=1400,gain=.14){if(!this.ctx||this.muted)return;
      const len=this.ctx.sampleRate*dur,buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate);
      const d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
      const src=this.ctx.createBufferSource();src.buffer=buf;
      const f=this.ctx.createBiquadFilter();f.type='bandpass';f.Q.value=.8;
      f.frequency.setValueAtTime(freq*.55,this.ctx.currentTime);
      f.frequency.exponentialRampToValueAtTime(freq*1.9,this.ctx.currentTime+dur);
      const g=this.ctx.createGain();g.gain.value=gain;
      src.connect(f).connect(g).connect(this.master);src.start();},
    collect(combo=1,star=false){const base=660*Math.pow(1.059,Math.min(combo,9));
      this.tone(base,0,.22,'sine',.15);this.tone(base*1.5,.055,.3,'sine',.12);
      if(star){this.tone(base*2,.11,.45,'triangle',.16);this.tone(base*3,.18,.5,'sine',.08);}},
    chest(){[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,i*.09,.55,'triangle',.17));
      this.noiseBurst(.5,2600,.08);},
    bell(){this.tone(880,0,1.5,'sine',.16);this.tone(1320,.02,1.1,'sine',.07);
      this.tone(1760,.05,.8,'sine',.045);},
    power(){this.tone(440,0,.4,'triangle',.15,990);},
    food(){this.tone(587,0,.22,'triangle',.14);this.tone(880,.09,.32,'triangle',.13);},
    whoosh(){this.noiseBurst(.34,1700,.16);},
    thud(){this.tone(92,0,.3,'sine',.24,48);this.noiseBurst(.18,320,.1);},
    fanfare(){[392,523,659,784,1047].forEach((f,i)=>this.tone(f,i*.13,.8,'triangle',.17));
      this.tone(1319,.72,1.2,'sine',.14);},
    birdLoop(){if(!this.ctx)return;
      const chirp=()=>{if(!this.muted&&S.started&&S.timeIdx!==2){
          const f=2400+Math.random()*1400;
          this.tone(f,0,.12,'sine',.028,f*1.25);this.tone(f*1.12,.16,.1,'sine',.022,f*.9);}
        setTimeout(chirp,2600+Math.random()*5200);};
      setTimeout(chirp,1800);},
    jet(level,throttle){if(!this.ctx||!this.jetGain)return;
      const t=this.ctx.currentTime;
      this.jetGain.gain.setTargetAtTime(this.muted?0:level*.14,t,.09);
      this.jetFilter.frequency.setTargetAtTime(430+throttle*760+level*260,t,.12);},
    planeFlyby(){this.noiseBurst(1.6,760,.05);},
    setMuted(m){this.muted=m;if(this.master)this.master.gain.value=m?0:this.vol;},
    setVol(v){this.vol=v;if(this.master&&!this.muted)this.master.gain.value=v;}};
  window.__SFX=SFX;
  // sound UI
  const sndBtn=document.createElement('button');sndBtn.id='sndBtn';sndBtn.className='pill sndPill';
  sndBtn.textContent='🔊 الصوت';sndBtn.title='M';
  const vol=document.createElement('input');vol.id='volSlider';vol.type='range';
  vol.min=0;vol.max=100;vol.value=80;vol.title='مستوى الصوت';
  const sndWrap=document.createElement('div');sndWrap.className='pill sndPill';
  sndWrap.appendChild(sndBtn);sndWrap.appendChild(vol);
  document.getElementById('topbar').appendChild(sndWrap);
  sndBtn.onclick=e=>{e.stopPropagation();SFX.init();SFX.setMuted(!SFX.muted);
    sndBtn.textContent=SFX.muted?'🔇 صامت':'🔊 الصوت';};
  vol.oninput=()=>{SFX.init();SFX.setVol(vol.value/100);};
  addEventListener('keydown',e=>{if(e.code==='KeyM')sndBtn.click();});
  // speed lines overlay
  const sl=document.createElement('div');sl.id='speedLines';document.getElementById('hud').appendChild(sl);

  const V3={airship,planes,beacons,shake:0,haloPulse:0,limbs,
    collect(o){burst(o.m.position,o.star?52:30,o.star?58:40,30);
      SFX.collect(S.combo,o.star);this.haloPulse=1;
      floatNum((o.star?'⭐ +':'✨ +')+(o.star?120:40)*S.combo);
      if(S.combo>=4)floatNum('🔥 كومبو x'+S.combo);},
    chest(c){burst(c.g.position,90,66,52);SFX.chest();this.shake=1;this.haloPulse=1.4;
      for(let i=0;i<3;i++)setTimeout(()=>burst(
        new THREE.Vector3(c.g.position.x+(Math.random()-.5)*90,c.g.position.y+60+Math.random()*50,c.g.position.z+(Math.random()-.5)*90),
        56,60,8),i*180);},
    landmark(L){SFX.bell();this.haloPulse=1.3;
      burst(new THREE.Vector3(L.x,190,L.z),70,54,20);},
    food(f){burst(f.m.position,36,44,34);SFX.food();},
    celebrate(){SFX.fanfare();
      for(let i=0;i<7;i++)setTimeout(()=>burst(
        new THREE.Vector3(S.pos.x+(Math.random()-.5)*420,S.pos.y+110+Math.random()*130,S.pos.z+(Math.random()-.5)*420),
        80,72,6),i*240);},
    poseSky(){this.freezeSky=true;airship.position.set(210,478,-320);airship.rotation.set(0,.55,.02);planes[0].g.position.set(-160,535,-560);planes[0].g.rotation.set(0,.5,.12);planes[1].g.position.set(560,575,-60);planes[1].g.rotation.set(0,2.7,-.12);planes[2].g.position.set(-720,505,-420);planes[2].g.rotation.set(0,.9,.1);}};
  window.__V3=V3;

  let fovCur=62,planeSndT=8;
  window.__v3tick=function(dt){
    const speed=S.vel.length(),thrust=S.started?.45+Math.min(1,speed/190):.22;
    // limbs swim/fly animation synced to speed
    const sw=Math.sin(elapsed*(3.2+speed*.045));
    if(limbs.armL){limbs.armL.rotation.z=.65+sw*.38;limbs.armL.rotation.x=sw*.3;}
    if(limbs.armR){limbs.armR.rotation.z=-.65-sw*.38;limbs.armR.rotation.x=-sw*.3;}
    if(limbs.legL)limbs.legL.rotation.x=.25+Math.sin(elapsed*(3.2+speed*.045)+2.2)*.42;
    if(limbs.legR)limbs.legR.rotation.x=-.25-Math.sin(elapsed*(3.2+speed*.045)+2.2)*.42;
    halo2.rotation.z=-elapsed*.95;
    V3.haloPulse=Math.max(0,V3.haloPulse-dt*2.1);
    const pulse=1+V3.haloPulse*.34;
    haloRing.scale.multiplyScalar(pulse);halo2.scale.setScalar((.22+S.faith/100*.58)*pulse);
    haloGlow.material.opacity=Math.min(1,haloGlow.material.opacity+V3.haloPulse*.3);
    for(let i=0;i<sparkN;i++){const a=elapsed*1.5+i/sparkN*Math.PI*2;
      const r=12.5+Math.sin(i*3.7)*2.6;
      sparkPos.set([Math.cos(a)*r,10.5+Math.sin(elapsed*2.3+i)*3.4,Math.sin(a)*r],i*3);}
    sparkGeo.attributes.position.needsUpdate=true;
    // jet smoke
    smokeT-=dt;
    if(S.started&&smokeT<=0){smokeT=.045;
      [-2.1,2.1].forEach(x=>{const s=smoke[smokeIdx++%smoke.length];
        const wp=new THREE.Vector3(x,-6,-3.6);player.localToWorld(wp);
        s.sp.position.copy(wp);s.life=1;s.sp.scale.set(7,7,1);});}
    smoke.forEach(s=>{if(s.life>0){s.life-=dt*.85;
      s.sp.position.y-=dt*13;s.sp.scale.multiplyScalar(1+dt*1.7);
      s.sp.material.opacity=Math.max(0,s.life)*.3;}});
    // bursts physics
    for(let k=0;k<MAXP;k++){if(pLife[k]<=0)continue;pLife[k]-=dt;
      pVel[k*3+1]-=dt*46;
      pPos[k*3]+=pVel[k*3]*dt;pPos[k*3+1]+=pVel[k*3+1]*dt;pPos[k*3+2]+=pVel[k*3+2]*dt;
      if(pLife[k]<=0)pPos[k*3+1]=-9999;}
    pGeo.attributes.position.needsUpdate=true;
    // beacons + shafts glow by time of day
    const nightK=S.timeIdx===2?1:S.timeIdx===1?.55:.22;
    beacons.forEach((bc,i)=>{const base=bc.L.visited?.03:.095;
      bc.b.material.opacity=(base+Math.sin(elapsed*2+i)*.035)*nightK+.02;
      bc.cap.material.opacity=(bc.L.visited?.22:.8)*nightK;});
    shafts.forEach((sh,i)=>sh.material.opacity=(.02+Math.sin(elapsed*.8+i*1.3)*.009)*nightK+.006);
    // airship circular route (offset from Haram, respectful altitude)
    if(!V3.freezeSky){skyA+=dt*.016;
    const ax=650+Math.cos(skyA)*1650,az=150+Math.sin(skyA)*1180;
    airship.position.set(ax,452+Math.sin(elapsed*.5)*13,az);
    airship.rotation.y=-skyA-Math.PI/2+Math.atan2(Math.cos(skyA)*1180,-Math.sin(skyA)*1650)+Math.PI/2;
    airship.rotation.z=Math.sin(elapsed*.45)*.035;
    }airship.userData.prop.rotation.x+=dt*22;
    airship.userData.beacon.material.opacity=(Math.sin(elapsed*4.4)>0?.95:.08);
    // airplanes on elliptical routes + contrails + strobes
    planes.forEach(pl=>{if(V3.freezeSky){pl.g.userData.strobe.material.opacity=(Math.sin(elapsed*7)>.6?.98:.1);return;}pl.ph+=dt*pl.speed;
      const x=pl.cx+Math.cos(pl.ph)*pl.rx,z=pl.cz+Math.sin(pl.ph)*pl.rz;
      const dx=-Math.sin(pl.ph)*pl.rx*Math.sign(pl.speed),dz=Math.cos(pl.ph)*pl.rz*Math.sign(pl.speed);
      pl.g.position.set(x,pl.h+Math.sin(elapsed*.6+pl.ph*3)*9,z);
      pl.g.rotation.y=Math.atan2(-dz,dx);
      pl.g.rotation.x=Math.sign(pl.speed)*.14;
      pl.g.userData.strobe.material.opacity=(Math.sin(elapsed*7+pl.ph*9)>.82?.98:.05);
      pl.tt-=dt;
      if(pl.tt<=0){pl.tt=.09;[-23,23].forEach(off=>{
        const t=pl.trail[pl.ti++%pl.trail.length];
        const back=new THREE.Vector3(-52,-6.4,off);pl.g.localToWorld(back);
        t.sp.position.copy(back);t.life=1;t.sp.scale.set(15,15,1);});}
      pl.trail.forEach(t=>{if(t.life>0){t.life-=dt*.32;
        t.sp.scale.multiplyScalar(1+dt*.85);
        t.sp.material.opacity=Math.max(0,t.life)*.34;}});});
    planeSndT-=dt;
    if(planeSndT<=0){planeSndT=17+Math.random()*16;
      if(planes.some(pl=>pl.g.position.distanceTo(S.pos)<950))SFX.planeFlyby();}
    // camera FOV kick + speed lines + jet sound sync
    const boostK=(keys.Space||V2.speedT>0)&&S.started?1:0;
    const fovT=62+Math.min(13,speed*.045)+boostK*7;
    fovCur+=(fovT-fovCur)*Math.min(1,dt*4.5);
    if(Math.abs(camera.fov-fovCur)>.05){camera.fov=fovCur;camera.updateProjectionMatrix();}
    sl.style.opacity=S.started?Math.max(0,Math.min(.75,(speed-105)/190))*(boostK?1:.55):0;
    V3.shake=Math.max(0,V3.shake-dt*2.6);
    SFX.jet(S.started?thrust:0,S.throttle||.45);
  };
})();

// ---------- main loop ----------
const clock=new THREE.Clock();let elapsed=0;
const fwd=new THREE.Vector3(),right=new THREE.Vector3(),wish=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;
  if(S.started&&!S.paused){
    const boost=keys.ShiftLeft&&keys.Space?1.9:1;
    if(S.mode==='path'){
      S.pathT=(S.pathT+dt*.0075*(keys.KeyW?1.7:keys.KeyS?.45:1)*(V2.speedT>0?1.55:1)*(0.55+S.throttle)*(1+Math.min(.8,V2.distance/4000)))%1;
      const p=curve.getPointAt(S.pathT),ahead=curve.getPointAt((S.pathT+.012)%1);
      const lat=(keys.KeyA?34:0)+(keys.KeyD?-34:0)-joy.x*44;
      right.subVectors(ahead,p).cross(new THREE.Vector3(0,1,0)).normalize();
      wish.copy(p).addScaledVector(right,lat);
      wish.y=p.y+(keys.Space?46:0)-(keys.ShiftLeft?40:0)-joy.y*52+Math.sin(elapsed*2.2)*3;
      S.vel.lerp(wish.clone().sub(S.pos).multiplyScalar(2.4),1-Math.pow(.0018,dt));
      S.pos.addScaledVector(S.vel,dt);
      const targetYaw=Math.atan2(-(ahead.x-p.x),-(ahead.z-p.z));
      let dy=targetYaw-S.yaw;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;
      if(!drag)S.yaw+=dy*Math.min(1,dt*2.2);
    }else{
      // airplane-like: W/S throttle, A/D bank+turn, arrows/mouse pitch, Space boost, Shift brake/hover
      if(keys.KeyW)S.throttle=Math.min(1,S.throttle+dt*.55);
      if(keys.KeyS)S.throttle=Math.max(0,S.throttle-dt*.7);
      const bankIn=(keys.KeyA?1:0)-(keys.KeyD?1:0)-joy.x;
      S.roll=THREE.MathUtils.lerp(S.roll,THREE.MathUtils.clamp(bankIn,-1,1)*.95,1-Math.pow(.005,dt));
      S.yaw+=S.roll*dt*1.15*(0.4+S.throttle);
      if(keys.ArrowUp)S.pitch=THREE.MathUtils.clamp(S.pitch+dt*.9,-.85,.75);
      if(keys.ArrowDown)S.pitch=THREE.MathUtils.clamp(S.pitch-dt*.9,-.85,.75);
      if(joy.active)S.pitch=THREE.MathUtils.clamp(S.pitch-joy.y*dt*1.1,-.85,.75);
      S.boost=!!keys.Space;
      const speed=(26+S.throttle*210)*(S.boost?1.75:1)*(V2.speedT>0?1.4:1)*(keys.ShiftLeft?.22:1);
      fwd.set(-Math.sin(S.yaw)*Math.cos(S.pitch),Math.sin(S.pitch),-Math.cos(S.yaw)*Math.cos(S.pitch));
      wish.copy(fwd).multiplyScalar(speed);
      if(keys.ShiftLeft)wish.y+=14; // hover lift while braking
      S.vel.lerp(wish,1-Math.pow(.012,dt));
      S.pos.addScaledVector(S.vel,dt);
      const thr=$('throttle');if(thr&&document.activeElement!==thr)thr.value=Math.round(S.throttle*100);
    }
    // bounds + respectful exclusion: cannot enter Kaaba/Haram interior low
    S.pos.y=THREE.MathUtils.clamp(S.pos.y,26,620);
    const dc=Math.hypot(S.pos.x,S.pos.z);
    if(dc<150&&S.pos.y<95){S.pos.y=95;}              // stay above/outside sacred interior
    S.pos.x=THREE.MathUtils.clamp(S.pos.x,-1500,2900);
    S.pos.z=THREE.MathUtils.clamp(S.pos.z,-1600,1600);
    // collect orbs
    orbs.forEach(o=>{if(o.taken)return;
      if(o.m.position.distanceToSquared(S.pos)<26*26){o.taken=true;
        o.m.visible=o.halo.visible=false;
        S.combo=Math.min(9,S.combo+ (S.comboT>0?1:0));S.comboT=4;
        S.score+=(o.star?120:40)*S.combo*(V2.x2T>0?2:1);addFaith(o.star?1.6:.7);
        V2.collected++;V2.coins+=o.star?10:3;addXP(o.star?12:5);syncV2HUD();
        if(o.star)toast('⭐ نجمة نور! +'+120*S.combo);if(window.__V3)__V3.collect(o);}});
    if(S.comboT>0){S.comboT-=dt;if(S.comboT<=0)S.combo=1;}
    // quiet pause near landmark = reflection faith
    if(S.vel.length()<14&&currentInfo){S.stillT+=dt;
      if(S.stillT>3){S.stillT=0;addFaith(1);toast('🤍 لحظة تأمل… +1 إيمان');}}
    else S.stillT=0;
    updateInfo();v2tick(dt);
  }
  if(window.__v3tick)__v3tick(dt);
  // player visuals: tilt, flames, halo growth
  player.position.copy(S.pos);
  player.rotation.y=S.yaw+Math.PI;
  player.rotation.x=THREE.MathUtils.clamp(S.vel.length()*.0016,0,.42);
  player.rotation.z=S.mode==='free'?-S.roll:THREE.MathUtils.clamp(-S.vel.dot(right.set(Math.cos(S.yaw),0,-Math.sin(S.yaw)))*.0022,-.5,.5);
  const thrust=S.started? .75+Math.min(1,S.vel.length()/160)*.9+Math.sin(elapsed*31)*.16 : .35;
  flames.forEach((f,i)=>{f.scale.set(1,thrust*(i%2?.8:1),1);});
  jetLight.intensity=40*thrust;
  const haloK=.22+S.faith/100*.58;                    // halo grows with faith
  haloRing.scale.setScalar(haloK);
  haloRing.material.opacity=.55+S.faith/100*.45;
  haloRing.rotation.z=elapsed*.7;
  haloGlow.scale.set(30+haloK*36,30+haloK*36,1);
  haloGlow.material.opacity=.3+S.faith/100*.55;
  haloLight.intensity=18+S.faith*1.5;haloLight.distance=90+S.faith*2.4;
  orbs.forEach(o=>{if(o.taken)return;o.m.rotation.y+=dt*2.4;
    o.m.position.y=o.baseY+Math.sin(elapsed*2.4+o.phase)*3.2;
    o.halo.position.copy(o.m.position);});
  birds.forEach(b=>{b.a+=dt*.07;
    b.b.position.set(b.cx+Math.cos(b.a)*b.r,b.h+Math.sin(elapsed+b.r)*6,b.cz+Math.sin(b.a)*b.r);
    b.b.rotation.y=-b.a;const flap=Math.sin(elapsed*9+b.r)*.65;
    b.w1.rotation.z=flap;b.w2.rotation.z=-flap;});
  // camera chase
  const camBack=new THREE.Vector3(Math.sin(S.yaw)*Math.cos(S.pitch),-Math.sin(S.pitch)+.34,Math.cos(S.yaw)*Math.cos(S.pitch));
  const camPos=S.pos.clone().addScaledVector(camBack,S.camDist||122);
  camPos.y=Math.max(camPos.y,18);
  camera.position.lerp(camPos,S.started?1-Math.pow(.001,dt):1);
  if(window.__V3&&__V3.shake>0){camera.position.x+=(Math.random()-.5)*__V3.shake*7;camera.position.y+=(Math.random()-.5)*__V3.shake*7;}
  camera.lookAt(S.pos.x,S.pos.y+8,S.pos.z);
  sun.position.set(S.pos.x+900,1300,S.pos.z+500);
  sun.target.position.copy(S.pos);sun.target.updateMatrixWorld();
  // HUD
  $('faithFill').style.width=S.faith+'%';$('faithNum').textContent=Math.round(S.faith);
  $('score').textContent=S.score;$('combo').textContent='x'+S.combo;
  $('speed').textContent=Math.round(S.vel.length()*1.6);
  $('alt').textContent=Math.round(S.pos.y);
  const dirs=['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'];
  let hd=Math.atan2(-Math.sin(S.yaw),Math.cos(S.yaw)); // heading
  $('compass').textContent=dirs[Math.round(((hd+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8];
  drawMinimap();
  renderer.render(scene,camera);
}
animate();

// mobile virtual joystick + throttle
{ const base=$('joyBase'),knob=$('joyKnob'),thr=$('throttle');
  let joyId=null;
  function joyMove(e){const r=base.getBoundingClientRect();
    let dx=(e.clientX-(r.left+r.width/2))/(r.width/2);
    let dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
    const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m;}
    joy.x=dx;joy.y=dy;joy.active=true;
    knob.style.transform=`translate(${dx*34}px,${dy*34}px)`;}
  base.addEventListener('pointerdown',e=>{e.preventDefault();joyId=e.pointerId;
    base.setPointerCapture(joyId);joyMove(e);});
  base.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
  const joyEnd=e=>{if(e.pointerId!==joyId)return;joyId=null;joy.x=joy.y=0;joy.active=false;
    knob.style.transform='translate(0,0)';};
  base.addEventListener('pointerup',joyEnd);base.addEventListener('pointercancel',joyEnd);
  thr.addEventListener('input',()=>S.throttle=thr.value/100);
  const hold=(id,code)=>{const el=$(id);
    el.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;});
    ['pointerup','pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>keys[code]=false));};
  hold('btnBoost','Space');hold('btnBrake','ShiftLeft');
  $('btnMode').onclick=toggleMode;$('btnTime').onclick=cycleTime;
  $('btnStory').onclick=()=>showChapter(Math.min(V2.chapter,CHAPTERS.length-1));
}

// test hooks (verification)
window.__game={S,LANDMARKS,orbs,chests,V2,CHAPTERS,MISSIONS,toggleMode,cycleTime,addFaith,openChest,showChapter,V3:window.__V3,SFX:window.__SFX,
  start:()=>document.getElementById('startBtn').click(),
  collectNear:()=>{const o=orbs.find(o=>!o.taken);S.pos.copy(o.m.position);return true;}};
// screenshot/demo params: ?auto=1&faith=70&time=2&view=mina
{const q=new URLSearchParams(location.search);
 if(q.has('auto')){document.getElementById('startBtn').click();
   if(q.has('faith'))S.faith=+q.get('faith');
   const t=+(q.get('time')||0);for(let i=0;i<t;i++)cycleTime();
   const v=q.get('view');
   if(v==='haram'){S.mode='free';S.pos.set(-320,210,560);S.yaw=-.5;S.pitch=-.18;}
   if(v==='clock'){S.mode='free';S.pos.set(-260,300,760);S.yaw=-.35;S.pitch=-.05;}
   if(v==='mina'){S.mode='free';S.pos.set(620,160,330);S.yaw=2.2;}
   if(v==='arafat'){S.mode='free';S.pos.set(1320,180,1050);S.yaw=2.6;}
   if(v==='nour'){S.mode='free';S.pos.set(380,200,-430);S.yaw=-2.3;}
   if(v==='sky'){S.mode='free';S.pos.set(-520,300,900);S.yaw=-.75;S.pitch=.08;if(window.__V3)__V3.poseSky();}
   if(v==='hero'){S.mode='free';S.pos.set(-320,150,430);S.yaw=-.5;S.pitch=-.05;S.faith=85;S.camDist=40;}
   S.vel.set(0,0,0);S.throttle=0;if(v)S.paused=true;
   camera.position.set(S.pos.x+Math.sin(S.yaw)*(S.camDist||122),S.pos.y+(S.camDist?10:42),S.pos.z+Math.cos(S.yaw)*(S.camDist||122));document.getElementById('storyCard').classList.add('hidden');storyShown=V2.chapter;}}

// automated verification: ?test=1 writes results into DOM
if(new URLSearchParams(location.search).has('test')){
  const out=[];const T=(n,c)=>out.push(n+':'+(c?'PASS':'FAIL'));
  try{
    window.__game.start();
    T('landmarks18',LANDMARKS.length===18);
    const bearing=L=>((Math.atan2(L.x,-L.z)*180/Math.PI)+360)%360;
    const byId=id=>LANDMARKS.find(l=>l.id===id);
    T('clock-south',Math.abs(bearing(byId('clock'))-177)<8);
    T('thawr-sse',Math.abs(bearing(byId('thawr'))-153)<8);
    T('nour-ne',Math.abs(bearing(byId('nour'))-43)<8);
    T('mina-east',Math.abs(bearing(byId('mina'))-92)<8);
    T('taneem-nnw',Math.abs(bearing(byId('taneem'))-332)<8);
    T('chests14',chests.length===14);
    const before=V2.chestsOpened;openChest(chests[0]);T('chest-open',V2.chestsOpened===before+1);
    T('story5',CHAPTERS.length===5);T('missions3',MISSIONS.length===3);
    S.mode='free';S.throttle=.8;keys.KeyA=true;
    T('flight-state',typeof S.throttle==='number'&&'roll' in S);
    T('joystick-dom',!!document.getElementById('joyBase')&&!!document.getElementById('throttle'));
    T('save',!!localStorage.getItem(SAVE_KEY));T('airship',!!(window.__V3&&__V3.airship));T('planes3',!!(window.__V3&&__V3.planes.length===3));T('sfx',!!window.__SFX);T('beacons',!!(window.__V3&&__V3.beacons.length>=17));T('foods42',FOODS.length===42);T('obstacles',OBSTACLES.length>=15);T('energy',typeof V2.energy==='number');
  }catch(e){out.push('ERROR:'+e.message);}
  const d=document.createElement('div');d.id='testResults';d.textContent=out.join(' ');
  document.body.appendChild(d);document.title='TEST '+out.join(' ');
}
