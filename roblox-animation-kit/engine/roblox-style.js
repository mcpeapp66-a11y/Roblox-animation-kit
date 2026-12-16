/** Original block-avatar rig helpers. No Roblox-owned meshes or textures are used. */
export const PALETTE = {
  sky: 0x78c9ff, grass: 0x65c95a, grassDark: 0x318b50,
  warmSun: 0xffe29a, nightBlue: 0x172b57, violet: 0x7658c9,
  dangerRed: 0xff425d, neonCyan: 0x36e5e8, gold: 0xffc247,
  skin: 0xffc89b, outline: 0x172033
};
export const LIGHT_PRESETS = {
  bright: { ambient: 1.35, key: 2.0, color: 0xfff1d5, fog: 0x9cddff },
  sunset: { ambient: 0.9, key: 1.8, color: 0xff9b59, fog: 0xf2a16c },
  spooky: { ambient: 0.55, key: 1.35, color: 0x8aa7ff, fog: 0x17233f, rim: 0x8b55ff },
  danger: { ambient: 0.65, key: 1.8, color: 0xff5268, fog: 0x381d42 }
};
const mat = (THREE, color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
function cube(THREE, parent, w, h, d, color, x, y, z, material = null) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material || mat(THREE, color));
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
export function makeBlockAvatar(THREE, opts = {}) {
  const { shirt = 0x2878df, pants = 0x30384d, skin = PALETTE.skin, hair = 0x392b25,
    scale = 1, accessory = null, face = 'smile' } = opts;
  const root = new THREE.Group(); root.name = 'BlockAvatar';
  const rig = new THREE.Group(); root.add(rig);
  const torso = cube(THREE, rig, .86, .92, .46, shirt, 0, 1.38, 0);
  const head = cube(THREE, rig, .72, .72, .68, skin, 0, 2.23, 0);
  cube(THREE, rig, .74, .18, .70, hair, 0, 2.67, 0);
  const arm = (x) => { const p = new THREE.Group(); p.position.set(x, 1.77, 0); rig.add(p); cube(THREE, p, .28, .82, .32, skin, 0, -.41, 0); return p; };
  const leg = (x) => { const p = new THREE.Group(); p.position.set(x, .94, 0); rig.add(p); cube(THREE, p, .34, .86, .38, pants, 0, -.43, 0); return p; };
  const leftArm = arm(-.59), rightArm = arm(.59), leftLeg = leg(-.23), rightLeg = leg(.23);
  // Face points toward +Z, the default camera-facing side.
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x172033 });
  for (const x of [-.17, .17]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.075,.085,.025), eyeMat); e.position.set(x,2.28,.354); rig.add(e); }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.18,.035,.025), new THREE.MeshBasicMaterial({ color: face === 'surprised' ? 0x713d39 : 0x713d39 }));
  mouth.position.set(0,2.06,.356); rig.add(mouth);
  if (face === 'surprised') mouth.scale.set(1, 2.2, 1);
  if (accessory === 'backpack') cube(THREE, rig, .55,.58,.22,0xf4b942,0,1.42,-.32);
  if (accessory === 'cap') cube(THREE, rig, .82,.13,.78,0x263b69,0,2.72,0);
  root.scale.setScalar(scale);
  root.userData.rig = { rig, torso, head, leftArm, rightArm, leftLeg, rightLeg };
  return root;
}
export function applyBlockGait(avatar, seconds, speed = 5.5, amount = 1) {
  const r = avatar?.userData?.rig; if (!r) return;
  const p = seconds * speed, a = Math.max(0, Math.min(1, amount));
  r.leftLeg.rotation.x = Math.sin(p) * .62 * a;
  r.rightLeg.rotation.x = Math.sin(p + Math.PI) * .62 * a;
  r.leftArm.rotation.x = Math.sin(p + Math.PI) * .48 * a;
  r.rightArm.rotation.x = Math.sin(p) * .48 * a;
  r.torso.position.y = 1.38 + Math.abs(Math.sin(p)) * .055 * a;
}
