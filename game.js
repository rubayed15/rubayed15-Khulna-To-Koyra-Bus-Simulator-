import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Simplified playable road based on selected published RHD Z7604 GPS points.
// Betgram to Koyra Bazaar segment; not the full Khulna-city connector.
const route=[[22.8234438,89.2720271],[22.8151667,89.2694993],[22.80925,89.2625],[22.8020278,89.2567778],[22.7941663,89.2519167],[22.785583,89.2509167],[22.7766938,89.2522222],[22.7679993,89.2534444],[22.7591389,89.2539722],[22.7523333,89.2551389],[22.7434163,89.2581667],[22.7370274,89.2649444],[22.7301382,89.2709993],[22.7209993,89.2874163],[22.7080556,89.3007222],[22.7043611,89.3041667],[22.6932497,89.3091111],[22.6851663,89.3064722],[22.6797493,89.2999997],[22.6716104,89.2964997],[22.6645556,89.2990274],[22.6556944,89.3005833],[22.6505278,89.3064167],[22.6438052,89.3018889],[22.6265549,89.3025278],[22.6187216,89.3054167],[22.6075833,89.3075278],[22.5885552,89.3066667],[22.5725274,89.3068056],[22.5562778,89.3064167],[22.5375552,89.2897774],[22.5200549,89.2886663],[22.5017778,89.3066944],[22.4804438,89.297333],[22.4614444,89.2841108],[22.4359441,89.2778327],[22.4105556,89.2796104],[22.3848052,89.2818604],[22.3594444,89.2812771],[22.3487219,89.2886386]];
const origin=route[0], scale=115000;
const pts=route.map(([lat,lon])=>new THREE.Vector3((lon-origin[1])*scale,0,-(lat-origin[0])*scale));
const curve=new THREE.CatmullRomCurve3(pts);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9cc9e6);scene.fog=new THREE.Fog(0x9cc9e6,250,1300);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,3000);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;document.querySelector('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x55734a,2.1));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(-100,160,80);scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),new THREE.MeshLambertMaterial({color:0x6da85c}));ground.rotation.x=-Math.PI/2;ground.position.y=-.5;scene.add(ground);
// broad dark road ribbon
const road=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(400,pts.length*20),5.8,10,false),new THREE.MeshLambertMaterial({color:0x343a40}));road.position.y=.1;scene.add(road);
// center dashed markers
for(let i=0;i<100;i++){const p=curve.getPointAt(i/100);const mark=new THREE.Mesh(new THREE.BoxGeometry(.18,.05,2.2),new THREE.MeshBasicMaterial({color:0xf3e9bd}));mark.position.set(p.x,.22,p.z);mark.lookAt(curve.getPointAt(Math.min(.999,i/100+.002)));scene.add(mark)}
// trees and huts beside road
const treeMat=new THREE.MeshLambertMaterial({color:0x26743a}),trunkMat=new THREE.MeshLambertMaterial({color:0x76502d});
for(let i=0;i<260;i++){const t=(i*.61803398875)%1,p=curve.getPointAt(t),tan=curve.getTangentAt(t),side=i%2?1:-1,off=12+(i%4)*4,x=p.x+tan.z*off*side,z=p.z-tan.x*off*side;
const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.3,.45,2.8,7),trunkMat);trunk.position.set(x,1.2,z);scene.add(trunk);
const crown=new THREE.Mesh(new THREE.SphereGeometry(2.6,8,7),treeMat);crown.position.set(x,4,z);scene.add(crown);
if(i%10===0){const h=new THREE.Mesh(new THREE.BoxGeometry(7,4,6),new THREE.MeshLambertMaterial({color:0xc7a477}));h.position.set(x+side*8,2,z+7);scene.add(h);const roof=new THREE.Mesh(new THREE.ConeGeometry(5.5,3,4),new THREE.MeshLambertMaterial({color:0x914b36}));roof.position.set(x+side*8,5.5,z+7);roof.rotation.y=Math.PI/4;scene.add(roof)}}
// detailed, deliberately oversized visible local bus
const bus=new THREE.Group();
const yellow=new THREE.MeshLambertMaterial({color:0xffc400}),blue=new THREE.MeshLambertMaterial({color:0x123e68}),glassMat=new THREE.MeshPhongMaterial({color:0x79c7e8,transparent:true,opacity:.82}),black=new THREE.MeshLambertMaterial({color:0x171717});
const chassis=new THREE.Mesh(new THREE.BoxGeometry(4.2,1.0,10.5),blue);chassis.position.y=1.05;bus.add(chassis);
const body=new THREE.Mesh(new THREE.BoxGeometry(4.1,3.0,10.2),yellow);body.position.y=2.65;bus.add(body);
const frontGlass=new THREE.Mesh(new THREE.BoxGeometry(3.55,1.15,.12),glassMat);frontGlass.position.set(0,3.55,5.16);bus.add(frontGlass);
const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(3.4,1.0,.12),glassMat);rearGlass.position.set(0,3.5,-5.16);bus.add(rearGlass);
for(const z of [-3.7,-1.8,0,1.8,3.6]){const win=new THREE.Mesh(new THREE.BoxGeometry(.08,1.15,1.45),glassMat);win.position.set(2.08,3.35,z);bus.add(win);const win2=win.clone();win2.position.x=-2.08;bus.add(win2)}
const roof=new THREE.Mesh(new THREE.BoxGeometry(4.15,.18,10.3),new THREE.MeshLambertMaterial({color:0xf2f2e8}));roof.position.y=4.2;bus.add(roof);
for(const x of [-2.15,2.15])for(const z of [-3.5,3.5]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.78,.78,.42,16),black);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.78,z);bus.add(wheel)}
for(const x of [-1.35,1.35]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.55,.32,.12),new THREE.MeshBasicMaterial({color:0xffffff}));lamp.position.set(x,1.65,5.22);bus.add(lamp)}
scene.add(bus);
let progress=0,speed=0,steer=0,camMode=0;const state={accel:false,brake:false,left:false,right:false};
function bind(id,key){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();state[key]=true;el.setPointerCapture?.(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,()=>state[key]=false))}
bind('accelerate','accel');bind('brake','brake');bind('left','left');bind('right','right');
document.getElementById('camera').onclick=()=>{camMode=1-camMode;document.getElementById('camera').textContent=camMode?'বাইরের ভিউ':'ভিতরের ভিউ'};
document.getElementById('reset').onclick=()=>{progress=0;speed=0};
addEventListener('keydown',e=>{if(['w','ArrowUp'].includes(e.key))state.accel=true;if(['s','ArrowDown'].includes(e.key))state.brake=true;if(['a','ArrowLeft'].includes(e.key))state.left=true;if(['d','ArrowRight'].includes(e.key))state.right=true});
addEventListener('keyup',e=>{if(['w','ArrowUp'].includes(e.key))state.accel=false;if(['s','ArrowDown'].includes(e.key))state.brake=false;if(['a','ArrowLeft'].includes(e.key))state.left=false;if(['d','ArrowRight'].includes(e.key))state.right=false});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(state.accel)speed=Math.min(24,speed+9*dt);else speed=Math.max(0,speed-2.5*dt);if(state.brake)speed=Math.max(0,speed-18*dt);steer=(state.right?1:0)-(state.left?1:0);
progress=Math.min(.999,progress+speed*dt/curve.getLength());const p=curve.getPointAt(progress),tan=curve.getTangentAt(progress);bus.position.set(p.x,.15,p.z);bus.rotation.y=Math.atan2(tan.x,tan.z)+steer*.07;
// Camera placed well behind and above bus; aim directly at bus body to guarantee visibility.
const back=camMode?19:12,height=camMode?10:6.5;const desired=new THREE.Vector3(p.x-tan.x*back,height,p.z-tan.z*back);camera.position.lerp(desired,.16);
if(camMode===0){camera.lookAt(p.x,2.5,p.z)}else{camera.lookAt(p.x+tan.x*7,2.2,p.z+tan.z*7)}
document.getElementById('speed').textContent=Math.round(speed*3.6)+' km/h';document.getElementById('distance').textContent='রুট অগ্রগতি: '+(progress*64.6).toFixed(1)+' / 64.6 km';renderer.render(scene,camera)}
// Start camera at a known position behind the first bus location before first render.
const start=curve.getPointAt(0),dir=curve.getTangentAt(0);camera.position.set(start.x-dir.x*14,8,start.z-dir.z*14);camera.lookAt(start.x,2,start.z);animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
