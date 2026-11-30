import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x87c9ec);
scene.fog=new THREE.Fog(0x87c9ec,42,150);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,260);
camera.position.set(0,5.2,10.8);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
root.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf1ff,0x72502e,2.1));
const sun=new THREE.DirectionalLight(0xffedce,3.1);sun.position.set(-9,18,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=25;sun.shadow.camera.bottom=-25;scene.add(sun);

const M=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const mats={sand:M(0xc9a06d),road:M(0x343b43),lane:M(0xe9d6ad),gold:M(0xffc52e,.22,.7),white:M(0xf4f0e7),skin:M(0x9a5f3d),black:M(0x20232b),red:M(0xc83a34),green:M(0x176b48),teal:M(0x148b98),blue:M(0x426e91),stone:M(0xd6bd96),glass:M(0x648fa6,.25,.45)};
let ground,road,decor=[],objects=[],player,limbs={},level=1,levelCoins=0,totalCoins=0,lane=0,vy=0,isJumping=false,slideTime=0,speed=18,travel=0,running=false,paused=false,spawnCursor=-24,toastTime=0,invuln=0;
const targets=[10,20,30];
const $=id=>document.getElementById(id);
const ui={level:$('level'),coins:$('coins'),target:$('target'),total:$('total'),progress:$('progressFill'),overlay:$('overlay'),title:$('overlayTitle'),text:$('overlayText'),start:$('start'),center:$('centerMessage')};

function mesh(geo,mat,parent,x=0,y=0,z=0){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function clearWorld(){for(const o of [...decor,...objects])scene.remove(o);decor=[];objects=[]}
function addBox(parent,w,h,d,mat,x,y,z){return mesh(new THREE.BoxGeometry(w,h,d),mat,parent,x,y,z)}
function makePalm(x,z){const g=group(scene,x,0,z);mesh(new THREE.CylinderGeometry(.17,.27,3.5,10),M(0x78502e),g,0,1.75,0);for(let i=0;i<8;i++){let a=i*Math.PI/4;let f=mesh(new THREE.ConeGeometry(.22,3.3,6),M(0x24764b),g,Math.cos(a)*1.05,3.35,Math.sin(a)*1.05);f.rotation.z=-Math.cos(a)*.8;f.rotation.x=Math.sin(a)*.8}decor.push(g)}
function makeTower(x,z,h,w=2.5){const g=group(scene,x,h/2,z);addBox(g,w,h,w,M(0xd5c7ae),0,0,0);addBox(g,w+.12,.18,w+.12,M(0xe7c77f),0,h/2,0);for(let y=-h/2+1;y<h/2-1;y+=2.2)for(let side of [-1,1])addBox(g,.35,.8,.08,M(0x668a9a),side*w*.25,y, w/2+.045);decor.push(g)}
function buildWorld(){
 clearWorld();
 const levelColors=[0x87c9ec,0xe6a967,0x5e9ebd];scene.background=new THREE.Color(levelColors[level-1]);scene.fog.color.set(levelColors[level-1]);
 ground=mesh(new THREE.PlaneGeometry(220,240),mats.sand,scene,0,-.08,-72);ground.rotation.x=-Math.PI/2;decor.push(ground);
 road=mesh(new THREE.PlaneGeometry(10,240),mats.road,scene,0,-.02,-72);road.rotation.x=-Math.PI/2;decor.push(road);
 for(let x of [-1.72,1.72]){let stripe=mesh(new THREE.BoxGeometry(.055,.025,240),mats.lane,scene,x,.02,-72);decor.push(stripe)}
 for(let z=3;z>-155;z-=15){makePalm(-7.2,z);makePalm(7.2,z);makeTower(-12,z-4,7+(Math.abs(z)%5),2.8);makeTower(12,z-4,8+(Math.abs(z)%6),2.8)}
 if(level===1){for(let z=-15;z>-140;z-=28){const g=group(scene,0,0,z);addBox(g,19,4,.7,mats.stone,0,2,-10);for(let x=-8;x<=8;x+=4)addBox(g,.35,3,.5,M(0xb69b72),x,1.5,-9.5);decor.push(g)}}
 if(level===2){for(let z=-20;z>-145;z-=25){makeTower(-16,z,18,3);makeTower(16,z,15,3)}}
 if(level===3){for(let z=-20;z>-145;z-=23){makeTower(-15,z,25,2.5);makeTower(15,z,22,2.5)}}
}
function createStudent(){
 const g=group(scene,0,0,3);
 const kandura=M(0xf4f1e9,.92), skin=M(0x986344), dark=M(0x20252d), ghutra=M(0xfaf8ef), shoe=M(0x252b31), goldTrim=M(0xb99145);
 // torso, neck, head
 limbs.torso=mesh(new THREE.CapsuleGeometry(.38,.72,6,12),kandura,g,0,1.25,0);
 mesh(new THREE.CylinderGeometry(.12,.14,.18,12),skin,g,0,1.83,0);
 limbs.head=group(g,0,2.12,0);
 mesh(new THREE.SphereGeometry(.34,24,18),skin,limbs.head,0,0,0);
 // facial details facing forward (-Z)
 mesh(new THREE.SphereGeometry(.045,10,8),M(0x171717),limbs.head,-.12,.04,-.294);
 mesh(new THREE.SphereGeometry(.045,10,8),M(0x171717),limbs.head,.12,.04,-.294);
 mesh(new THREE.BoxGeometry(.11,.025,.025),M(0x5b3326),limbs.head,0,-.11,-.31);
 // ghutra and agal
 mesh(new THREE.SphereGeometry(.39,20,12,0,Math.PI*2,0,Math.PI*.48),ghutra,limbs.head,0,.18,.015);
 mesh(new THREE.TorusGeometry(.31,.045,8,24),dark,limbs.head,0,.2,0).rotation.x=Math.PI/2;
 const tail=mesh(new THREE.BoxGeometry(.26,.65,.12),ghutra,g,.28,1.86,.18);tail.rotation.x=-.18;
 // kandura placket
 addBox(g,.055,.48,.025,goldTrim,0,1.36,-.37);
 // backpack and UAE flag patch
 addBox(g,.58,.67,.25,dark,0,1.34,.39);
 addBox(g,.38,.11,.025,M(0x16864b),0,1.52,.53);
 addBox(g,.38,.11,.025,M(0xffffff),0,1.41,.53);
 addBox(g,.38,.11,.025,M(0x161616),0,1.30,.53);
 addBox(g,.09,.33,.025,M(0xc83232),-.145,1.41,.55);
 // articulated limbs pivot at shoulders/hips
 function limb(parent,upperLen,lowerLen,width,material,x,y,z,isArm=false){
   const pivot=group(parent,x,y,z);
   mesh(new THREE.CapsuleGeometry(width,upperLen-width*2,5,10),material,pivot,0,-upperLen/2,0);
   const knee=group(pivot,0,-upperLen,0);
   mesh(new THREE.CapsuleGeometry(width*.82,lowerLen-width*1.5,5,10),material,knee,0,-lowerLen/2,0);
   const foot=mesh(new THREE.BoxGeometry(isArm?.22:.3,.14,isArm?.22:.42),isArm?skin:shoe,knee,0,-lowerLen-.02,isArm?0:-.1);
   return {pivot,knee};
 }
 limbs.leftArm=limb(g,.55,.48,.12,kandura,-.47,1.68,0,true);
 limbs.rightArm=limb(g,.55,.48,.12,kandura,.47,1.68,0,true);
 limbs.leftLeg=limb(g,.58,.56,.15,kandura,-.19,.85,0,false);
 limbs.rightLeg=limb(g,.58,.56,.15,kandura,.19,.85,0,false);
 return g;
}
player=createStudent();

function spawn(kind,z,laneIdx){
 const x=laneIdx*2.7;let g=group(scene,x,0,z);
 if(kind==='coin'){mesh(new THREE.CylinderGeometry(.42,.42,.12,32),mats.gold,g,0,1.35,0).rotation.x=Math.PI/2;mesh(new THREE.TorusGeometry(.28,.045,8,24),M(0xffef9c,.2,.7),g,0,1.35,-.07)}
 else if(kind==='crate'){addBox(g,1.3,1.35,1.05,M(0x9c5430),0,.68,0);addBox(g,1.36,.12,1.1,M(0xe0a15d),0,.68,-.02)}
 else if(kind==='barrier'){addBox(g,2.1,.28,.55,M(0xe9e2d0),0,1.35,0);for(let x2 of [-.65,0,.65])addBox(g,.12,.8,.12,M(0xd34b36),x2,.75,0)}
 else {addBox(g,2.1,.25,.8,mats.teal,0,.16,0);addBox(g,2.1,.08,.8,M(0x6fe4e0),0,.31,0)}
 scene.add(g);objects.push({group:g,kind,lane:laneIdx,hit:false});
}
function fillCourse(){
 objects.forEach(o=>scene.remove(o.group));objects=[];spawnCursor=-22;
 // Dense coin trails with gaps around obstacles; level targets are exact and finite.
 let total=targets[level-1]+12;
 for(let i=0;i<total;i++){
   let z=-22-i*7.2, li=(i%3)-1;
   spawn('coin',z,li);
   if(i%4===2)spawn(i%8===2?'crate':'barrier',z-3.5,((li+1)%3)-1);
 }
 for(let i=0;i<9;i++){spawn(i%2?'barrier':'crate',-38-i*27,Math.floor(Math.random()*3)-1)}
}
function updateHud(){ui.level.textContent=`${level} / 3`;ui.coins.textContent=levelCoins;ui.target.textContent=targets[level-1];ui.total.textContent=totalCoins;ui.progress.style.width=(levelCoins/targets[level-1]*100)+'%'}
function say(text){ui.center.textContent=text;toastTime=2.1}
function overlay(title,desc,button='PLAY AGAIN'){ui.title.innerHTML=title;ui.text.textContent=desc;ui.start.textContent=button;ui.overlay.style.display='flex'}
function startGame(){level=1;levelCoins=0;totalCoins=0;travel=0;speed=18;lane=0;vy=0;isJumping=false;slideTime=0;player.position.set(0,0,3);buildWorld();fillCourse();updateHud();ui.overlay.style.display='none';running=true;paused=false;say('LEVEL 1 — DESERT GATE');}
function nextLevel(){
 if(level===3){running=false;overlay('YOU DID IT!<br><em>UAE CHAMPION</em>',`You completed all 3 levels and collected ${totalCoins} coins. You are the Emirati Coin Quest champion!`,'PLAY AGAIN');return}
 level++;levelCoins=0;travel=0;speed+=2.2;player.position.set(0,0,3);lane=0;buildWorld();fillCourse();updateHud();say(level===2?'LEVEL 2 — OLD DUBAI':'LEVEL 3 — FUTURE CITY');
}
function lose(){running=false;overlay('RUN OVER',`You collected ${totalCoins} coins in total. Try again and complete all three coin challenges.`,'TRY AGAIN')}
function action(a){if(!running||paused)return;if(a==='left')lane=Math.max(-1,lane-1);if(a==='right')lane=Math.min(1,lane+1);if(a==='jump'&&!isJumping){vy=10.5;isJumping=true}if(a==='slide'&&!isJumping)slideTime=.75}
addEventListener('keydown',e=>{const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'jump',w:'jump',' ':'jump',ArrowDown:'slide',s:'slide'};if(map[e.key]){e.preventDefault();action(map[e.key])}});
document.querySelectorAll('#touchControls button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();action(b.dataset.action)}));
ui.start.onclick=startGame;
$('pause').onclick=()=>{if(!running)return;paused=!paused;say(paused?'PAUSED':'KEEP RUNNING')};

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 if(running&&!paused){
  travel+=speed*dt;
  player.position.x=THREE.MathUtils.damp(player.position.x,lane*2.7,13,dt);
  if(isJumping){player.position.y+=vy*dt;vy-=25*dt;if(player.position.y<=0){player.position.y=0;vy=0;isJumping=false}}
  if(slideTime>0)slideTime-=dt;
  const run=Math.sin(t*speed*.72), armSwing=run*.62, legSwing=run*.72;
  limbs.leftArm.pivot.rotation.x=armSwing;limbs.rightArm.pivot.rotation.x=-armSwing;
  limbs.leftLeg.pivot.rotation.x=-legSwing;limbs.rightLeg.pivot.rotation.x=legSwing;
  limbs.leftLeg.knee.rotation.x=Math.max(0,run)*.8;limbs.rightLeg.knee.rotation.x=Math.max(0,-run)*.8;
  limbs.leftArm.knee.rotation.x=-.2;limbs.rightArm.knee.rotation.x=-.2;
  limbs.torso.position.y=1.25+Math.sin(t*speed*1.45)*.025;
  player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-lane*.045,8,dt);
  if(slideTime>0){limbs.torso.rotation.x=.45;player.position.y=Math.max(0,player.position.y-.05)}else limbs.torso.rotation.x=0;
  for(const o of objects){
   o.group.position.z+=speed*dt;
   if(o.kind==='coin')o.group.rotation.y+=dt*3.6;
   if(!o.hit&&Math.abs(o.group.position.z-player.position.z)<.85&&Math.abs(o.group.position.x-player.position.x)<1.15){
    if(o.kind==='coin'){o.hit=true;o.group.visible=false;levelCoins++;totalCoins++;updateHud();if(levelCoins>=targets[level-1]){nextLevel();break}}
    else if((o.kind==='crate'&&player.position.y<.85)||(o.kind==='barrier'&&slideTime<=0&&player.position.y<1.15)||(o.kind==='ramp'&&player.position.y<.4)){lose();break}
   }
  }
  if(running){objects=objects.filter(o=>{if(o.group.position.z>12){scene.remove(o.group);return false}return true})}
  if(toastTime>0){toastTime-=dt;if(toastTime<=0)ui.center.textContent=''}
 }
 camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.24,3,dt);
 camera.lookAt(player.position.x*.2,1.2,-5);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
