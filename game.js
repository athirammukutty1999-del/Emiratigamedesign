import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#app'),scene=new THREE.Scene();scene.background=new THREE.Color(0x91c8e4);scene.fog=new THREE.Fog(0x91c8e4,55,230);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,500);camera.position.set(0,5,10);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;root.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdaf1ff,0x66503b,2.1));const sun=new THREE.DirectionalLight(0xffe6bd,3.2);sun.position.set(-30,55,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const asphalt=mat(0x30363d),sand=mat(0xc6a274),concrete=mat(0xd5c5a8),glass=mat(0x557e95,.22,.45),gold=mat(0xffc32e,.2,.75),white=mat(0xf4f0e7),green=mat(0x196b45),red=mat(0xb82d2d),dark=mat(0x20252c);
const group=(p,x=0,y=0,z=0)=>{let g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const box=(p,w,h,d,m,x,y,z)=>{let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
let world=[],coins=[],hazards=[],level=1,levelCoins=0,total=0,goal=[10,20,30],running=false,paused=false,player,visual,animMixer=null,clock=new THREE.Clock(),walkPhase=0,vel=new THREE.Vector3(),move={forward:false,left:false,right:false},jumpV=0,onGround=true,sprinting=false;
const $=id=>document.getElementById(id);
function addWorld(o){world.push(o);return o}
function clearWorld(){for(let o of [...world,...coins.map(c=>c.obj),...hazards.map(h=>h.obj)])scene.remove(o);world=[];coins=[];hazards=[]}
function palm(x,z){let g=group(scene,x,0,z);let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.3,4.4,10),mat(0x79512f));trunk.position.y=2;g.add(trunk);for(let i=0;i<8;i++){let a=i*Math.PI/4,l=new THREE.Mesh(new THREE.ConeGeometry(.25,4.2,7),mat(0x24764b));l.position.set(Math.cos(a)*1.3,4.2,Math.sin(a)*1.3);l.rotation.z=-Math.cos(a)*.7;l.rotation.x=Math.sin(a)*.7;g.add(l)}addWorld(g)}
function tower(x,z,h,w=5){let g=group(scene,x,h/2,z);box(g,w,h,w,concrete,0,0,0);for(let y=-h/2+1.4;y<h/2-1;y+=2.1)for(let s of [-1,1])box(g,w*.62,.95,.06,glass,s*w*.17,y,w/2+.04);box(g,w+.3,.25,w+.3,mat(0xbda16d),0,h/2,0);addWorld(g)}
function buildCity(){
 clearWorld();let sky=[0x91c8e4,0xe7b47d,0x637f9c][level-1];scene.background.setHex(sky);scene.fog.color.setHex(sky);
 let floor=new THREE.Mesh(new THREE.PlaneGeometry(600,600),sand);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);addWorld(floor);
 let road=new THREE.Mesh(new THREE.PlaneGeometry(18,500),asphalt);road.rotation.x=-Math.PI/2;road.position.set(0,-.04,-170);road.receiveShadow=true;scene.add(road);addWorld(road);
 // sidewalks, curbs, road markings
 for(let x of [-10,10]){let curb=new THREE.Mesh(new THREE.BoxGeometry(1,.35,500),concrete);curb.position.set(x,.12,-170);scene.add(curb);addWorld(curb)}
 for(let z=10;z>-420;z-=18){let mark=new THREE.Mesh(new THREE.BoxGeometry(.18,.025,7),mat(0xf4e8c9));mark.position.set(0,.02,z);scene.add(mark);addWorld(mark)}
 for(let z=4;z>-390;z-=24){palm(-15,z);palm(15,z);tower(-25,z-6,level===1?10+Math.random()*8:20+Math.random()*28,6);tower(25,z-6,level===3?35+Math.random()*25:12+Math.random()*20,6)}
 // street lamps
 for(let z=0;z>-350;z-=32)for(let side of [-1,1]){let g=group(scene,side*11,0,z);let pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,5,8),dark);pole.position.y=2.5;g.add(pole);let arm=box(g,1.5,.1,.1,dark,side*-.6,4.8,0);let lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),mat(0xffe4a0,.3));lamp.position.set(side*-.9,4.65,0);g.add(lamp);addWorld(g)}
 // landmark silhouette / decorative arch
 let arch=group(scene,0,0,-65);box(arch,24,1,1,concrete,0,9,0);box(arch,1,9,1,concrete,-11.5,4.5,0);box(arch,1,9,1,concrete,11.5,4.5,0);addWorld(arch);
}
function makePlayerFallback(){
 let g=group(scene);let torso=box(g,.72,1.05,.42,white,0,1.25,0);let head=new THREE.Mesh(new THREE.SphereGeometry(.31,20,16),mat(0x98613f));head.position.set(0,2.05,0);g.add(head);
 let gh=new THREE.Mesh(new THREE.SphereGeometry(.37,20,12,0,Math.PI*2,0,Math.PI*.52),white);gh.position.set(0,2.18,0);g.add(gh);
 let agal=new THREE.Mesh(new THREE.TorusGeometry(.29,.045,8,24),dark);agal.position.set(0,2.27,0);agal.rotation.x=Math.PI/2;g.add(agal);
 box(g,.55,.65,.25,dark,0,1.3,.34);box(g,.34,.1,.03,green,0,1.48,.49);box(g,.34,.1,.03,white,0,1.38,.49);box(g,.34,.1,.03,dark,0,1.28,.49);box(g,.08,.3,.03,red,-.13,1.38,.5);
 let limbs=[];for(let x of [-.22,.22]){let leg=box(g,.22,.78,.24,white,x,.48,0);let arm=box(g,.2,.78,.2,white,x*.0+x*2,1.25,0);limbs.push(leg,arm)}g.userData.limbs=limbs;return g;
}
player=group(scene,0,0,4);visual=makePlayerFallback();player.add(visual);
function addCoin(z,lane){let g=group(scene,lane*3,0,z);let c=new THREE.Mesh(new THREE.TorusGeometry(.42,.13,12,28),gold);c.position.y=1.35;c.rotation.y=Math.PI/2;g.add(c);let inner=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.06,20),mat(0xffe58a,.2,.7));inner.position.y=1.35;inner.rotation.x=Math.PI/2;g.add(inner);coins.push({obj:g,got:false})}
function addHazard(z,lane){let g=group(scene,lane*3,0,z);box(g,1.7,1.3,1.2,mat(0xc56a35),0,.65,0);box(g,1.76,.12,1.26,mat(0xe7b46e),0,.65,0);hazards.push({obj:g,hit:false})}
function populate(){let count=goal[level-1]+14;for(let i=0;i<count;i++){let z=-22-i*8;addCoin(z,(i%3)-1);if(i%4===2)addHazard(z-4,((i+1)%3)-1)}for(let i=0;i<8;i++)addHazard(-50-i*38,Math.floor(Math.random()*3)-1)}
function hud(){ $('mission').textContent=['DESERT DISTRICT','OLD DUBAI','DOWNTOWN UAE'][level-1];$('coins').textContent=levelCoins;$('goal').textContent=goal[level-1];$('total').textContent=total;$('objective').textContent=`Collect ${goal[level-1]} coins to complete this mission`}
function start(){level=1;levelCoins=0;total=0;buildCity();populate();player.position.set(0,0,4);hud();$('overlay').style.display='none';running=true;paused=false}
function show(title,desc,btn){$('title').innerHTML=title;$('desc').textContent=desc;$('start').textContent=btn;$('overlay').style.display='flex'}
function next(){if(level===3){running=false;show('MISSION<br><em>ACCOMPLISHED</em>',`You completed all three city missions and collected ${total} coins. UAE City Champion!`,'PLAY AGAIN');return}level++;levelCoins=0;buildCity();populate();player.position.set(0,0,4);hud()}
function lose(){running=false;show('MISSION<br><em>FAILED</em>',`You collected ${total} coins. Avoid the city obstacles and try again.`,'RETRY MISSION')}
function press(k,on){if(k==='left')move.left=on;if(k==='right')move.right=on;if(k==='forward')move.forward=on;if(k==='jump'&&on&&onGround){jumpV=8.8;onGround=false}}
const keymap={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'forward',w:'forward', ' ':'jump',ArrowDown:'back',s:'back',Shift:'sprint'};
addEventListener('keydown',e=>{let k=keymap[e.key];if(k){e.preventDefault();if(k==='jump')press(k,true);else if(k==='sprint')sprinting=true;else press(k,true)}});addEventListener('keyup',e=>{let k=keymap[e.key];if(k==='sprint')sprinting=false;else if(k)press(k,false)});
document.querySelectorAll('#mobile button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();press(b.dataset.k,true)});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>press(b.dataset.k,false)))});
$('start').onclick=start;$('pause').onclick=()=>{if(running)paused=!paused};
const v=new THREE.Vector3(),camTarget=new THREE.Vector3();
function loop(){requestAnimationFrame(loop);let dt=Math.min(clock.getDelta(),.04),time=clock.elapsedTime;
 if(running&&!paused){
  let forward=move.forward?1:0,side=(move.right?1:0)-(move.left?1:0);let sp=sprinting?20:14;
  player.position.z-=forward*sp*dt;player.position.x+=side*8*dt;player.position.x=THREE.MathUtils.clamp(player.position.x,-7.5,7.5);
  if(onGround){player.position.y=Math.max(0,player.position.y-.01)}else{player.position.y+=jumpV*dt;jumpV-=22*dt;if(player.position.y<=0){player.position.y=0;onGround=true;jumpV=0}}
  // gentle auto-forward movement keeps the mission moving like a runner while allowing steering
  player.position.z-= (forward?0:7)*dt;
  if(animMixer)animMixer.update(dt);else if(visual?.userData.limbs){let a=Math.sin(time*13)*.42;visual.userData.limbs[0].rotation.x=a;visual.userData.limbs[1].rotation.x=-a;visual.userData.limbs[2].rotation.x=-a;visual.userData.limbs[3].rotation.x=a}
  for(let c of coins){c.obj.position.z+=sp*dt;if(!c.got&&Math.abs(c.obj.position.z-player.position.z)<1.15&&Math.abs(c.obj.position.x-player.position.x)<1.35&&player.position.y<2.4){c.got=true;c.obj.visible=false;levelCoins++;total++;hud();if(levelCoins>=goal[level-1]){next();break}}}
  for(let h of hazards){h.obj.position.z+=sp*dt;if(!h.hit&&Math.abs(h.obj.position.z-player.position.z)<1.05&&Math.abs(h.obj.position.x-player.position.x)<1.35&&player.position.y<1.1){h.hit=true;lose();break}}
  coins=coins.filter(c=>c.obj.position.z<12);hazards=hazards.filter(h=>h.obj.position.z<12);
 }
 camTarget.set(player.position.x*.45,player.position.y+3.8,player.position.z+8.5);camera.position.lerp(camTarget,1-Math.exp(-3.5*dt));camera.lookAt(player.position.x,player.position.y+1.2,player.position.z-7);
 renderer.render(scene,camera)}
loop();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
