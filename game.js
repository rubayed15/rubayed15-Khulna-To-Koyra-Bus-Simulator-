import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// RHD Z7604 official Linear Referencing Points (selected points).
// The official listed road begins at Betgram (chainage 0) and ends at Koyra Bazaar (64.6 km).
// This first playable build models that documented segment; Khulna-city connector is not yet surveyed.
const route = [
[22.8234438,89.2720271],[22.8151667,89.2694993],[22.80925,89.2625],[22.8020278,89.2567778],
[22.7941663,89.2519167],[22.785583,89.2509167],[22.7766938,89.2522222],[22.7679993,89.2534444],
[22.7591389,89.2539722],[22.7523333,89.2551389],[22.7434163,89.2581667],[22.7370274,89.2649444],
[22.7301382,89.2709993],[22.7209993,89.2874163],[22.7080556,89.3007222],[22.7043611,89.3041667],
[22.6932497,89.3091111],[22.6851663,89.3064722],[22.6797493,89.2999997],[22.6716104,89.2964997],
[22.6645556,89.2990274],[22.6556944,89.3005833],[22.6505278,89.3064167],[22.6438052,89.3018889],
[22.6265549,89.3025278],[22.6187216,89.3054167],[22.6075833,89.3075278],[22.5885552,89.3066667],
[22.5725274,89.3068056],[22.5562778,89.3064167],[22.5375552,89.2897774],[22.5200549,89.2886663],
[22.5017778,89.3066944],[22.4804438,89.297333],[22.4614444,89.2841108],[22.4359441,89.2778327],
[22.4105556,89.2796104],[22.3848052,89.2818604],[22.3594444,89.2812771],[22.3487219,89.2886386]
];
// Convert geographic coordinates to a local, exaggerated-but-proportional game plane.
const origin=route[0], scale=115000;
const pts=route.map(([lat,lon])=>new THREE.Vector3((lon-origin[1])*scale,0,-(lat-origin[0])*scale));
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9cc9e6); scene.fog=new THREE.Fog(0x9cc9e6,180,900);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,2000);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.6)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=false; document.querySelector('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x52704a,2)); const sun=new THREE.DirectionalLight(0xffffff,1.7); sun.position.set(-80,150,70); scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(2500,2500),new THREE.MeshLambertMaterial({color:0x6fa65c})); ground.rotation.x=-Math.PI/2; ground.position.y=-.35; scene.add(ground);
const roadCurve=new THREE.CatmullRomCurve3(pts); const roadGeo=new THREE.TubeGeometry(roadCurve,Math.max(300,pts.length*16),5,8,false); const road=new THREE.Mesh(roadGeo,new THREE.MeshLambertMaterial({color:0x41464a})); road.position.y=.15; scene.add(road);
// Road edge strips
for(const side of [-1,1]){const edge=new THREE.Mesh(new THREE.TubeGeometry(roadCurve,Math.max(300,pts.length*16),5.35,8,false),new THREE.MeshBasicMaterial({color:0xd8d3b5,wireframe:true,transparent:true,opacity:.12}));edge.position.y=.15;scene.add(edge)}
// roadside trees and village huts placed along route
const treeGeo=new THREE.ConeGeometry(2.3,8,7), trunkGeo=new THREE.CylinderGeometry(.35,.5,2.5,6);
for(let i=0;i<260;i++){const t=(i*0.61803398875)%1,p=roadCurve.getPointAt(t),tan=roadCurve.getTangentAt(t),side=(i%2?1:-1),off=9+(i%5)*3;const x=p.x+tan.z*off*side,z=p.z-tan.x*off*side;
 const trunk=new THREE.Mesh(trunkGeo,new THREE.MeshLambertMaterial({color:0x76502d}));trunk.position.set(x,1,z);scene.add(trunk);
 const crown=new THREE.Mesh(treeGeo,new THREE.MeshLambertMaterial({color:i%3?0x24733a:0x397f36}));crown.position.set(x,6,z);scene.add(crown);
 if(i%9===0){const hut=new THREE.Mesh(new THREE.BoxGeometry(7,4,6),new THREE.MeshLambertMaterial({color:0xc7a477}));hut.position.set(x+side*7,2,z+8);scene.add(hut);const roof=new THREE.Mesh(new THREE.ConeGeometry(5.5,3,4),new THREE.MeshLambertMaterial({color:0x8c4934}));roof.position.set(x+side*7,5.3,z+8);roof.rotation.y=Math.PI/4;scene.add(roof)}
}
// bus group
const bus=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(3.6,3.2,8.5),new THREE.MeshLambertMaterial({color:0xd8a51e}));body.position.y=2.2;bus.add(body);
const lower=new THREE.Mesh(new THREE.BoxGeometry(3.7,.8,8.6),new THREE.MeshLambertMaterial({color:0x173d56}));lower.position.y=.8;bus.add(lower);
const glass=new THREE.Mesh(new THREE.BoxGeometry(3.35,1.15,3.1),new THREE.MeshLambertMaterial({color:0x8fc7d9,transparent:true,opacity:.75}));glass.position.set(0,3.5,-1.6);bus.add(glass);
const wheels=[];for(const x of [-1.9,1.9])for(const z of [-2.7,2.7]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,.35,12),new THREE.MeshLambertMaterial({color:0x171717}));w.rotation.z=Math.PI/2;w.position.set(x,.65,z);bus.add(w);wheels.push(w)}
scene.add(bus);
let progress=0,speed=0,steer=0,camMode=0;const keys={};let accel=false,brake=false,left=false,right=false;
function bind(id,fn){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();fn(true)});['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();fn(false)}))}
bind('accelerate',v=>accel=v);bind('brake',v=>brake=v);bind('left',v=>left=v);bind('right',v=>right=v);
document.getElementById('camera').onclick=()=>camMode=1-camMode;
document.getElementById('reset').onclick=()=>{progress=0;speed=0};
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(accel||keys.w||keys.arrowup)speed=Math.min(28,speed+10*dt);else speed=Math.max(0,speed-4*dt);if(brake||keys.s||keys.arrowdown)speed=Math.max(0,speed-22*dt);
 steer=(right||keys.arrowright?1:0)-(left||keys.arrowleft?1:0);
 progress=Math.min(.999,progress+speed*dt/Math.max(1,roadCurve.getLength()));
 const p=roadCurve.getPointAt(progress),tan=roadCurve.getTangentAt(progress);bus.position.set(p.x,.2,p.z);bus.rotation.y=Math.atan2(tan.x,tan.z)+steer*.08;
 const follow=new THREE.Vector3(p.x-tan.x*(camMode?12:7),camMode?8:4.3,p.z-tan.z*(camMode?12:7));camera.position.lerp(follow,.09);
 if(camMode===0){camera.position.y=4.2;camera.lookAt(p.x,2,p.z)}else{camera.lookAt(p.x+tan.x*8,1.5,p.z+tan.z*8)}
 document.querySelector('#speed').textContent=Math.round(speed*3.6)+' km/h';
 document.querySelector('#distance').textContent='রুট অগ্রগতি: '+Math.round(progress*64.6)+' / 64.6 km';
 renderer.render(scene,camera)}
const clock=new THREE.Clock();animate();document.getElementById('loading').style.display='none';
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
