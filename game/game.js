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
scene.add(sun, new THREE.HemisphereLight(0xbfe0ff,0xcbb27f,.85));
const haramGlow=new THREE.PointLight(0xffd98a,0,900); haramGlow.position.set(0,140,0); scene.add(haramGlow);

// ---------- procedural textures ----------
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t;}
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
const clockTex=tex(512,512,(g,w,h)=>{g.fillStyle='#123a2a';g.fillRect(0,0,w,h);
  g.strokeStyle='#ffd77a';g.lineWidth=16;g.beginPath();g.arc(256,256,225,0,7);g.stroke();
  g.fillStyle='#ffd77a';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.save();g.translate(256+Math.cos(a)*185,256+Math.sin(a)*185);g.rotate(a);g.fillRect(-8,-22,16,44);g.restore();}
  g.strokeStyle='#fff3d0';g.lineCap='round';g.lineWidth=26;g.beginPath();g.moveTo(256,256);g.lineTo(256+95,256-70);g.stroke();
  g.lineWidth=17;g.beginPath();g.moveTo(256,256);g.lineTo(256-30,256-165);g.stroke();
  g.fillStyle='#ffd77a';g.beginPath();g.arc(256,256,26,0,7);g.fill();});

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
{ const g=new THREE.Group();g.position.set(115,0,150);g.rotation.y=-.5;scene.add(g);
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
  [[-85,20],[85,20],[-85,-55],[85,-55]].forEach(p=>box(44,190+Math.random()*70,44,M.glass,p[0],120,p[1],g));
}
landmark('clock','أبراج البيت — برج الساعة',115,150,240,'جنوب شرق الحرم ملاصق ~0.3 كم',
 'من أطول أبراج العالم، تعلوه ساعة ضخمة مضيئة وهلال ذهبي يطل على المسجد الحرام من جهة الجنوب الشرقي.');

// Jabal Omar towers west + Ajyad hotels SE + city blocks
function towers(cx,cz,n,spread,hMin,hMax,mat){for(let i=0;i<n;i++){
  const x=cx+(Math.random()-.5)*spread,z=cz+(Math.random()-.5)*spread;
  if(Math.hypot(x,z)<300)continue;
  const h=hMin+Math.random()*(hMax-hMin);
  const t=box(26+Math.random()*22,h,26+Math.random()*22,mat||(Math.random()>.5?M.glass:M.facade),x,h/2,z);
  t.rotation.y=Math.random()*.6;}}
towers(-300,40,16,240,90,210,M.glass);       // Jabal Omar west
towers(300,330,18,300,60,150);               // Ajyad SE
towers(-60,-520,60,900,25,85);               // north city
towers(520,-260,46,700,25,80);               // NE city
towers(-560,300,40,650,25,75);               // SW/Kudai side
towers(420,620,36,700,22,70);                // south city
landmark('omar','جبل عمر',-300,40,240,'غرب الحرم ~0.5 كم',
 'حي غرب المسجد الحرام تحول إلى أبراج فنادق ضخمة تستقبل ضيوف الرحمن على بعد خطوات من الحرم.');
landmark('ajyad','أجياد',300,330,240,'جنوب شرق الحرم ~0.8 كم',
 'حي تاريخي جنوب شرق الحرم، فيه فنادق وخدمات للحجاج والمعتمرين وقريب من أبراج البيت.');

// Jabal Abu Qubays east
mountain(330,-90,190,120,41);
landmark('qubays','جبل أبي قبيس',330,-90,230,'شرق الحرم ~0.5 كم',
 'جبل شرق المسجد الحرام، من أقدم جبال مكة في الروايات، يطل على الكعبة والحرم.');

// Jannat al-Mualla + Masjid al-Jinn north
{ box(150,3,95,M.stone,40,2,-330);
  for(let i=0;i<90;i++)box(3,5+Math.random()*4,1.4,M.white,-25+Math.random()*130,5,-368+Math.random()*76);
  box(36,22,36,M.white,150,11,-300); cyl(2.4,3.4,52,M.white,172,26,-322,9);
  const d=new THREE.Mesh(new THREE.SphereGeometry(17,18,12,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0x1d5c43,roughness:.45}));d.position.set(150,22,-300);d.castShadow=true;scene.add(d);}
landmark('mualla','جنة المعلاة ومسجد الجن',70,-320,220,'شمال الحرم ~1–2 كم',
 'مقبرة مكة التاريخية شمال الحرم، دُفن فيها كثير من أهل مكة ومنهم السيدة خديجة رضي الله عنها، وبجوارها مسجد الجن.');

// Jabal al-Nour / Ghar Hira NE
mountain(760,-680,300,250,77);
{ const cave=box(16,20,10,new THREE.MeshStandardMaterial({color:0x241a10,roughness:1}),655,150,-590);
  cave.rotation.y=.8;
  const beacon=new THREE.Mesh(new THREE.SphereGeometry(4,12,10),
    new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffdf8a,emissiveIntensity:2.2}));
  beacon.position.set(655,168,-590);scene.add(beacon);}
landmark('nour','جبل النور — غار حراء',720,-640,330,'شمال شرق ~4–5.4 كم',
 'في غار حراء بأعلى الجبل نزل الوحي أول مرة. كان النبي ﷺ يتعبد فيه قبل البعثة. الصعود الحقيقي درج طويل، ونحن نشاهد من الجو.');

// Mina: tent city + Jamarat + Masjid al-Khayf east
{ const tentM=new THREE.MeshStandardMaterial({color:0xf6f2e6,roughness:.85});
  const tentGeo=new THREE.ConeGeometry(11,9,4);
  const tents=new THREE.InstancedMesh(tentGeo,tentM,420);
  const mtx=new THREE.Matrix4();let ti=0;
  for(let r=0;r<15&&ti<420;r++)for(let c=0;c<28&&ti<420;c++){
    mtx.makeRotationY(Math.PI/4);mtx.setPosition(880+c*24,4.5,40+r*24);tents.setMatrixAt(ti++,mtx);}
  tents.castShadow=tents.receiveShadow=true;scene.add(tents);
  // Jamarat bridge
  box(190,10,44,M.stone,1010,34,430);
  for(let i=0;i<7;i++)cyl(4,4,34,M.stone,930+i*27,17,430,8);
  [-55,0,55].forEach(dx=>cyl(6,8,30,M.stone,1010+dx,58,430,10));
  // Masjid al-Khayf
  box(90,26,60,M.white,900,13,470);cyl(3,4.5,74,M.white,852,37,470,9);cyl(3,4.5,74,M.white,948,37,470,9);}
landmark('mina','منى — مدينة الخيام والجمرات',1010,300,420,'شرق ~4.8–7 كم',
 'وادي منى شرق مكة: آلاف الخيام البيضاء، وجسر الجمرات، ومسجد الخيف. يقيم فيها الحجاج أيام التشريق.');

// Muzdalifah open plain + Mash'ar al-Haram
{ const plain=cyl(300,320,3,new THREE.MeshStandardMaterial({color:0xcdb488,roughness:1}),1520,1.5,380,40);
  box(80,24,55,M.white,1520,12,380);cyl(3,4.5,66,M.white,1472,33,380,9);
  for(let i=0;i<40;i++)palm(1300+Math.random()*440,180+Math.random()*400);}
landmark('muzdalifah','مزدلفة — المشعر الحرام',1520,380,420,'شرق جنوب شرق ~9.8–12 كم',
 'سهل مفتوح بين منى وعرفات يبيت فيه الحجاج ليلة النحر ويجمعون الحصى، وفيه مسجد المشعر الحرام.');

// Arafat plain + Jabal al-Rahmah + Namirah
mountain(2180,560,210,105,99);
{ cyl(2.2,3,34,M.white,2180,122,560,9);
  const plain=cyl(430,460,3,new THREE.MeshStandardMaterial({color:0xd6c096,roughness:1}),2050,1.5,660,44);
  box(110,26,70,M.white,1880,13,760);cyl(3.4,5,84,M.white,1818,42,760,9);cyl(3.4,5,84,M.white,1942,42,760,9);
  for(let i=0;i<70;i++)palm(1720+Math.random()*680,420+Math.random()*480);}
landmark('arafat','عرفات — جبل الرحمة ومسجد نمرة',2050,640,520,'شرق جنوب شرق ~18–21 كم',
 'سهل عرفات، قلب الحج: الوقوف بعرفة يوم 9 ذي الحجة. جبل الرحمة بصخرته وعموده الأبيض، ومسجد نمرة في طرفه الغربي.');

// Jabal Thawr south
mountain(-90,830,320,270,55);
{ const cave=box(15,18,10,new THREE.MeshStandardMaterial({color:0x241a10,roughness:1}),-30,150,720);cave.rotation.y=-.4;}
landmark('thawr','جبل ثور — غار ثور',-70,790,360,'جنوب ~4–5.9 كم',
 'في غار ثور جنوب مكة مكث النبي ﷺ وأبو بكر رضي الله عنه ثلاث ليالٍ في بداية الهجرة إلى المدينة.');

// Masjid Aisha / Taneem NW
{ box(85,28,65,M.white,-760,14,-720);cyl(3.4,5,92,M.white,-812,46,-720,9);cyl(3.4,5,92,M.white,-708,46,-720,9);
  const d=new THREE.Mesh(new THREE.SphereGeometry(30,20,12,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0x1d5c43,roughness:.45}));d.position.set(-760,28,-720);d.castShadow=true;scene.add(d);
  towers(-760,-560,20,420,20,60);}
landmark('taneem','مسجد عائشة — التنعيم',-760,-720,300,'شمال غرب ~7–8 كم',
 'أقرب نقطة خارج حدود الحرم من جهة المدينة، يحرم منها أهل مكة لعمرة جديدة، ويسمى مسجد عائشة رضي الله عنها.');

// Kudai SW
towers(-460,470,22,360,30,90);
landmark('kudai','كدي',-460,470,280,'جنوب غرب ~3 كم',
 'حي جنوب غرب الحرم فيه محطات وخدمات نقل للحجاج والمعتمرين ومواقف حافلات.');

// ---------- glowing route + orbs ----------
const routePts=['taneem','mualla','nour','mina','muzdalifah','arafat','thawr','kudai','omar','haram','clock','ajyad','qubays']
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
document.querySelectorAll('#touch button[data-k]').forEach(b=>{
  const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});
  b.addEventListener('pointerup',()=>keys[k]=false);
  b.addEventListener('pointerleave',()=>keys[k]=false);});
document.getElementById('tMode').onclick=toggleMode;
document.getElementById('tTime').onclick=cycleTime;
document.getElementById('startBtn').onclick=()=>{S.started=true;
  document.getElementById('start').style.display='none';toast('🕋 ابدأ بجمع كرات النور على المسار');};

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
  haramGlow.intensity=T.glow;toast(T.name);}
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
    if(!near.visited){near.visited=true;addFaith(6);S.score+=250;renderQuest();
      toast('✅ زرت: '+near.name.split('—')[0]+'  🤍 +6 إيمان');
      if(LANDMARKS.every(l=>l.visited)){addFaith(15);toast('🏆 زرت كل معالم مكة! نورك اكتمل 🤍');}}}
  else if(!near&&currentInfo){currentInfo=null;$('infoCard').classList.add('hidden');}}

// ---------- main loop ----------
const clock=new THREE.Clock();let elapsed=0;
const fwd=new THREE.Vector3(),right=new THREE.Vector3(),wish=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;
  if(S.started&&!S.paused){
    const boost=keys.ShiftLeft&&keys.Space?1.9:1;
    if(S.mode==='path'){
      S.pathT=(S.pathT+dt*.0075*(keys.KeyW?1.7:keys.KeyS?.45:1))%1;
      const p=curve.getPointAt(S.pathT),ahead=curve.getPointAt((S.pathT+.012)%1);
      const lat=(keys.KeyA?34:0)+(keys.KeyD?-34:0);
      right.subVectors(ahead,p).cross(new THREE.Vector3(0,1,0)).normalize();
      wish.copy(p).addScaledVector(right,lat);
      wish.y=p.y+(keys.Space?46:0)-(keys.ShiftLeft?40:0)+Math.sin(elapsed*2.2)*3;
      S.vel.lerp(wish.clone().sub(S.pos).multiplyScalar(2.4),1-Math.pow(.0018,dt));
      S.pos.addScaledVector(S.vel,dt);
      const targetYaw=Math.atan2(-(ahead.x-p.x),-(ahead.z-p.z));
      let dy=targetYaw-S.yaw;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;
      if(!drag)S.yaw+=dy*Math.min(1,dt*2.2);
    }else{
      fwd.set(-Math.sin(S.yaw)*Math.cos(S.pitch),Math.sin(S.pitch),-Math.cos(S.yaw)*Math.cos(S.pitch));
      right.set(Math.cos(S.yaw),0,-Math.sin(S.yaw));
      wish.set(0,0,0);
      if(keys.KeyW)wish.add(fwd);if(keys.KeyS)wish.sub(fwd);
      if(keys.KeyA)wish.add(right);if(keys.KeyD)wish.sub(right);
      if(keys.Space)wish.y+=1;if(keys.ShiftLeft)wish.y-=.85;
      if(wish.lengthSq()>0)wish.normalize().multiplyScalar(150*boost);
      S.vel.lerp(wish,1-Math.pow(.02,dt));
      S.pos.addScaledVector(S.vel,dt);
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
        S.score+=(o.star?120:40)*S.combo;addFaith(o.star?1.6:.7);
        if(o.star)toast('⭐ نجمة نور! +'+120*S.combo);}});
    if(S.comboT>0){S.comboT-=dt;if(S.comboT<=0)S.combo=1;}
    // quiet pause near landmark = reflection faith
    if(S.vel.length()<14&&currentInfo){S.stillT+=dt;
      if(S.stillT>3){S.stillT=0;addFaith(1);toast('🤍 لحظة تأمل… +1 إيمان');}}
    else S.stillT=0;
    updateInfo();
  }
  // player visuals: tilt, flames, halo growth
  player.position.copy(S.pos);
  player.rotation.y=S.yaw+Math.PI;
  player.rotation.x=THREE.MathUtils.clamp(S.vel.length()*.0016,0,.42);
  player.rotation.z=THREE.MathUtils.clamp(-S.vel.dot(right.set(Math.cos(S.yaw),0,-Math.sin(S.yaw)))*.0022,-.5,.5);
  const thrust=S.started? .75+Math.min(1,S.vel.length()/160)*.9+Math.sin(elapsed*31)*.16 : .35;
  flames.forEach((f,i)=>{f.scale.set(1,thrust*(i%2?.8:1),1);});
  jetLight.intensity=40*thrust;
  const haloK=.45+S.faith/100*1.5;                    // halo grows with faith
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
  const camPos=S.pos.clone().addScaledVector(camBack,86);
  camPos.y=Math.max(camPos.y,18);
  camera.position.lerp(camPos,S.started?1-Math.pow(.001,dt):1);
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
// test hooks (verification)
window.__game={S,LANDMARKS,orbs,toggleMode,cycleTime,addFaith,
  start:()=>document.getElementById('startBtn').click(),
  collectNear:()=>{const o=orbs.find(o=>!o.taken);S.pos.copy(o.m.position);return true;}};
// screenshot/demo params: ?auto=1&faith=70&time=2&view=mina
{const q=new URLSearchParams(location.search);
 if(q.has('auto')){document.getElementById('startBtn').click();
   if(q.has('faith'))S.faith=+q.get('faith');
   const t=+(q.get('time')||0);for(let i=0;i<t;i++)cycleTime();
   const v=q.get('view');
   if(v==='haram'){S.mode='free';S.pos.set(-40,175,430);S.yaw=.06;S.pitch=-.18;}
   if(v==='mina'){S.mode='free';S.pos.set(760,150,560);S.yaw=2.2;}
   if(v==='arafat'){S.mode='free';S.pos.set(1750,170,980);S.yaw=2.6;}
   if(v==='nour'){S.mode='free';S.pos.set(470,190,-380);S.yaw=-2.3;}
   camera.position.set(S.pos.x+Math.sin(S.yaw)*86,S.pos.y+30,S.pos.z+Math.cos(S.yaw)*86);}}
