import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bc8ed);
scene.fog = new THREE.Fog(0x8bc8ed, 38, 145);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 250);
camera.position.set(0,5.4,10);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf3ff,0x73502e,2.0));
const sun = new THREE.DirectionalLight(0xfff0d0,3.0); sun.position.set(-8,16,8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const sand=mat(0xc99a60), road=mat(0x343c49), gold=mat(0xffc52e,.25,.65), white=mat(0xf5f2e9), black=mat(0x171b23), teal=mat(0x168c9b), red=mat(0xc63c32), palmMat=mat(0x79502c), leafMat=mat(0x1d754b);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,220),sand); ground.rotation.x=-Math.PI/2; ground.position.z=-65; ground.receiveShadow=true; scene.add(ground);
const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(10,220),road); roadMesh.rotation.x=-Math.PI/2; roadMesh.position.set(0,.015,-65); roadMesh.receiveShadow=true; scene.add(roadMesh);
for(let x of [-1.7,1.7]){const line=new THREE.Mesh(new THREE.BoxGeometry(.07,.03,220),mat(0xe9d9a9));line.position.set(x,.04,-65);scene.add(line)}
// skyline, arches, palms and UAE-inspired architecture
function box(w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
for(let i=0;i<17;i++){
 const z=-8-i*8, h=5+(i%5)*2, side=i%2?1:-1, x=side*(8+(i%3)*3);
 box(3,h,3,mat(i%3===0?0xd9c49c:0x9ab5c4),x,h/2,z);
 box(3.2,.25,3.2,gold,x,h+.1,z);
}
function palm(x,z){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,3.5,8),palmMat);trunk.position.set(x,1.75,z);trunk.castShadow=true;scene.add(trunk);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=new THREE.Mesh(new THREE.ConeGeometry(.22,3.4,5),leafMat);leaf.position.set(x+Math.cos(a)*1.1,3.35,z+Math.sin(a)*1.1);leaf.rotation.z=-Math.cos(a)*.7;leaf.rotation.x=Math.sin(a)*.7;scene.add(leaf)}}
for(let z=-5;z>-125;z-=14){palm(-7,z);palm(7,z)}
// distant landmark towers
for(let i=0;i<6;i++){let h=13+i*4;box(1.7,h,1.7,mat(0x7898ac,.35,.4),-19+i*7,h/2,-95);}

const player = new THREE.Group(); scene.add(player);
const body = new THREE.Mesh(new THREE.CapsuleGeometry(.42,.78,5,10),white); body.position.y=1.25; body.castShadow=true;player.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),mat(0xb9784b));head.position.y=2.05;head.castShadow=true;player.add(head);
const cap = new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.12,16),white);cap.position.y=2.36;player.add(cap);
const scarf = new THREE.Mesh(new THREE.BoxGeometry(.68,.2,.65),white);scarf.position.set(0,2.25,0);player.add(scarf);
const backpack = new THREE.Mesh(new THREE.BoxGeometry(.55,.7,.28),mat(0x1e3444));backpack.position.set(0,1.35,.48);player.add(backpack);
const flag = new THREE.Mesh(new THREE.BoxGeometry(.48,.12,.02),red);flag.position.set(0,1.52,.63);player.add(flag);
player.position.set(0,0,3);

let level=1, coins=0, distance=0, speed=17, running=false, paused=false, lane=0, vy=0, jumping=false, sliding=0, spawnZ=-35, objects=[], levelLength=450, lastToast=0;
const ui={message:document.querySelector('#message'),coins:document.querySelector('#coins'),level:document.querySelector('#level'),distance:document.querySelector('#distance'),toast:document.querySelector('#levelToast')};
function toast(t){ui.toast.textContent=t;lastToast=2.2}
function clearObjects(){for(const o of objects)scene.remove(o.mesh);objects=[]}
function spawn(kind,z,laneIndex=Math.floor(Math.random()*3)-1){
 const x=laneIndex*2.7;let mesh;
 if(kind==='coin'){mesh=new THREE.Mesh(new THREE.TorusGeometry(.42,.14,10,20),gold);mesh.position.set(x,1.45,z);mesh.rotation.y=Math.PI/2;mesh.castShadow=true}
 else if(kind==='block'){mesh=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.6,1),mat(0xd65a38));mesh.position.set(x,.8,z);mesh.castShadow=true}
 else if(kind==='barrier'){mesh=new THREE.Mesh(new THREE.BoxGeometry(2.2,.35,.5),mat(0xe8d8b5));mesh.position.set(x,1.45,z);mesh.castShadow=true}
 else {mesh=new THREE.Mesh(new THREE.BoxGeometry(2.1,.3,.8),teal);mesh.position.set(x,.15,z);mesh.castShadow=true}
 scene.add(mesh);objects.push({mesh,kind,lane:laneIndex,hit:false});
}
function buildLevel(){clearObjects();spawnZ=-32;let n=0;for(let z=-25;z>-levelLength;z-=7){const laneI=Math.floor(Math.random()*3)-1;spawn('coin',z,laneI);if(n%3===1)spawn(n%2?'block':'barrier',z-5,Math.floor(Math.random()*3)-1);if(level===3&&n%5===0)spawn('ramp',z-3,laneI);n++}}
function reset(){level=1;coins=0;distance=0;speed=17;lane=0;vy=0;jumping=false;sliding=0;player.position.set(0,0,3);buildLevel();ui.coins.textContent=coins;ui.level.textContent=level;ui.distance.textContent='0 m';}
function finishLevel(){if(level<3){level++;speed+=2;distance=0;buildLevel();ui.level.textContent=level;toast(['','LEVEL 2 — OLD DUBAI','LEVEL 3 — FUTURE CITY'][level]);}else{running=false;ui.message.style.display='flex';ui.message.querySelector('h1').textContent='YOU WIN!';ui.message.querySelector('p').textContent=`Amazing run! You collected ${coins} coins.`;ui.message.querySelector('#start').textContent='PLAY AGAIN';}}
function move(a){if(!running||paused)return;if(a==='left')lane=Math.max(-1,lane-1);if(a==='right')lane=Math.min(1,lane+1);if(a==='jump'&&!jumping){vy=10.5;jumping=true}if(a==='slide'&&!jumping)sliding=.7}
addEventListener('keydown',e=>{if(['ArrowLeft','a','ArrowRight','d','ArrowUp','w',' ','ArrowDown','s'].includes(e.key)){e.preventDefault();move(({ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'jump',w:'jump',' ':'jump',ArrowDown:'slide',s:'slide'})[e.key])}});
document.querySelectorAll('#touchControls button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();move(b.dataset.action)})});
document.querySelector('#start').onclick=()=>{reset();running=true;paused=false;ui.message.style.display='none';toast('LEVEL 1 — THE DESERT GATE')};
document.querySelector('#pause').onclick=()=>{if(!running)return;paused=!paused;toast(paused?'PAUSED':'RUN!')};

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(running&&!paused){
  distance+=speed*dt;ui.distance.textContent=Math.floor(distance)+' m';
  player.position.x=THREE.MathUtils.damp(player.position.x,lane*2.7,12,dt);
  if(jumping){player.position.y+=vy*dt;vy-=25*dt;if(player.position.y<=0){player.position.y=0;jumping=false;vy=0}}
  if(sliding>0){sliding-=dt;body.scale.y=.55}else body.scale.y=1;
  player.rotation.z=THREE.MathUtils.damp(player.rotation.z,(lane*-.08),8,dt);
  for(const o of objects){o.mesh.position.z+=speed*dt;if(o.kind==='coin')o.mesh.rotation.z+=dt*4;
   if(!o.hit&&Math.abs(o.mesh.position.z-player.position.z)<.85&&Math.abs(o.mesh.position.x-player.position.x)<1.15){
    if(o.kind==='coin'){o.hit=true;coins++;ui.coins.textContent=coins;o.mesh.visible=false}
    else if(o.kind==='block'&&player.position.y<.9||o.kind==='barrier'&&sliding<=0&&player.position.y<1.2||o.kind==='ramp'&&player.position.y<.5){running=false;ui.message.style.display='flex';ui.message.querySelector('h1').textContent='TRY AGAIN';ui.message.querySelector('p').textContent=`You collected ${coins} coins. Distance: ${Math.floor(distance)} m`;ui.message.querySelector('#start').textContent='RESTART'}
   }
  }
  objects=objects.filter(o=>{if(o.mesh.position.z>12){scene.remove(o.mesh);return false}return true});
  if(objects.length<32){spawnZ-=7;const li=Math.floor(Math.random()*3)-1;spawn('coin',spawnZ,li);if(Math.random()>.38)spawn(Math.random()>.5?'block':'barrier',spawnZ-5,Math.floor(Math.random()*3)-1)}
  if(distance>levelLength)finishLevel();
  if(lastToast>0){lastToast-=dt;if(lastToast<=0)ui.toast.textContent=''}
 }
 camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.28,3,dt);camera.lookAt(player.position.x*.25,1.2,-5);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
