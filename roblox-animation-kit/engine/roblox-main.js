import * as THREE from './lib/three.module.js';
import { makeBlockAvatar, applyBlockGait, LIGHT_PRESETS } from './roblox-style.js';
import { FPS, TOTAL, STORY, beatAt } from './roblox-story.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x78c9ff);
const camera = new THREE.PerspectiveCamera(38, 1080/1920, .1, 100); camera.position.set(0,3.8,10);
const hemi = new THREE.HemisphereLight(0xffffff, 0x54734c, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d5, 2.2); sun.position.set(-5,10,7); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const fill = new THREE.PointLight(0x58dfff, 0, 12); fill.position.set(0,3,2); scene.add(fill);
const floor = new THREE.Mesh(new THREE.BoxGeometry(30,.5,20), new THREE.MeshStandardMaterial({color:0x65c95a,roughness:1})); floor.position.y=-.28; floor.receiveShadow=true; scene.add(floor);
// Floating block platforms and a simple, original glowing mystery door.
for (let i=0;i<9;i++) { const b=new THREE.Mesh(new THREE.BoxGeometry(1.1,.18,1.1),new THREE.MeshStandardMaterial({color:i%2?0x48a84c:0x79d65c})); b.position.set(-4.2+i*1.05,-.02,-1.8-(i%2)*.4); b.receiveShadow=true; scene.add(b); }
const door = new THREE.Group(); door.position.set(0,1.35,-2.2); scene.add(door);
const frameMat = new THREE.MeshStandardMaterial({color:0x29324f,roughness:.7});
const doorMat = new THREE.MeshStandardMaterial({color:0x6842a8,emissive:0x1b073d,emissiveIntensity:.4});
const frame = new THREE.Mesh(new THREE.BoxGeometry(2.25,3.0,.35),frameMat); door.add(frame);
const slab = new THREE.Mesh(new THREE.BoxGeometry(1.75,2.55,.22),doorMat); slab.position.z=.22; door.add(slab);
const knob = new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),new THREE.MeshStandardMaterial({color:0xffd15c,metalness:.4})); knob.position.set(.62,0,.38); door.add(knob);
const rune = new THREE.Mesh(new THREE.TorusGeometry(.38,.055,8,36),new THREE.MeshBasicMaterial({color:0x45f4ff})); rune.position.set(0,.3,.38); door.add(rune);
const hero = makeBlockAvatar(THREE,{shirt:0x1689ff,pants:0x26334c,skin:0xffc89b,hair:0x392b25,accessory:'backpack'}); hero.position.set(-1.45,0,1.2); scene.add(hero);
const friend = makeBlockAvatar(THREE,{shirt:0xff4d61,pants:0x273047,skin:0xe8a77c,hair:0x20202a,accessory:'cap'}); friend.position.set(2.3,0,1.4); scene.add(friend);
const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(.72,24),new THREE.MeshBasicMaterial({color:0x18351e,transparent:true,opacity:.22})); shadowDisc.rotation.x=-Math.PI/2; shadowDisc.position.set(-1.45,-.015,1.2); scene.add(shadowDisc);
const stars = new THREE.Group(); scene.add(stars);
for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.035,6,6),new THREE.MeshBasicMaterial({color:0x8dfaff}));m.position.set(Math.sin(i*8.1)*3,1+(i%6)*.55,-1.3);stars.add(m);}
const smooth = t => {t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const mix = (a,b,t)=>a+(b-a)*t;
function setLight(name, t) { const p=LIGHT_PRESETS[name]; hemi.intensity=mix(hemi.intensity,p.ambient,t); sun.intensity=mix(sun.intensity,p.key,t); sun.color.setHex(p.color); scene.background.setHex(p.fog); fill.intensity=name==='spooky'||name==='danger'?2.0:0; }
function renderFrame(frame) {
  const f=Math.max(0,Math.min(TOTAL-1,Number(frame)||0)), s=f/FPS, beat=beatAt(s), local=(s-beat.start)/(beat.end-beat.start);
  const beatIndex=STORY.indexOf(beat);
  // Stable lighting values per frame (no accumulation/drift).
  const lp=LIGHT_PRESETS[beat.light]; hemi.intensity=lp.ambient; sun.intensity=lp.key; sun.color.setHex(lp.color); scene.background.setHex(lp.fog); fill.intensity=beat.light==='spooky'||beat.light==='danger'?1.8:0;
  const hookWalk=smooth((s-.15)/1.2)*(1-smooth((s-2.3)/.8));
  hero.position.x=mix(-1.45,.15,smooth(s/3.2)); hero.position.z=1.2+Math.sin(s*4)*.06*hookWalk;
  applyBlockGait(hero,s,5.5,hookWalk);
  friend.visible=s>=6.2; friend.position.x=2.3-smooth((s-6.2)/1.0)*.75; applyBlockGait(friend,s,4.5,s>=6.2&&s<7.7?1:0);
  friend.rotation.y=s>7.5?-.25:0;
  const open=smooth((s-9.7)/1.5); slab.rotation.y=-open*1.35; rune.material.opacity=1; rune.scale.setScalar(1+Math.sin(s*7)*.08);
  door.position.y=1.35+Math.sin(s*2)*.035; door.visible=s>2.2;
  stars.visible=s>9.5; stars.children.forEach((o,i)=>{o.material.opacity=.4+.6*Math.abs(Math.sin(s*3+i));o.position.y=1+(i%6)*.55+Math.sin(s*2+i)*.12;});
  let cam=beat.camera, tar=beat.target, zoom=beat.zoom;
  // Ease between shot setups rather than snapping the camera at every beat boundary.
  if(beatIndex>0){const prev=STORY[beatIndex-1],blend=smooth((s-beat.start)/.38);cam=cam.map((v,i)=>mix(prev.camera[i],v,blend));tar=tar.map((v,i)=>mix(prev.target[i],v,blend));zoom=mix(prev.zoom,zoom,blend);}
  camera.position.set(cam[0]+Math.sin(s*.55)*.12,cam[1]+Math.sin(s*.7)*.07,cam[2]/zoom);
  camera.lookAt(tar[0],tar[1],tar[2]);
  renderer.render(scene,camera);
}
window.renderFrame=renderFrame;
window.ready=true;
renderFrame(0);
