// A diver's watch built in code. Units: case radius is 1. +z comes out of the dial.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const V = THREE.Vector3, TAU = Math.PI * 2;
const std = o => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };
// Turned profile around the z axis, points are [radius, height]
const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 128).rotateX(Math.PI / 2);
const disc = (r, d, seg = 96) => new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2);
const extrude = (shape, depth, bevel = .008) => new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 24 });
const poly = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
const texture = (size, paint) => { const c = document.createElement('canvas'); c.width = c.height = size; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.repaint = (...a) => { const g = c.getContext('2d'); g.clearRect(0, 0, size, size); paint(g, size, ...a); t.needsUpdate = true; }; return t; };
const arcText = (g, text, cx, cy, r, mid, gap, turn = 0) => { const chars = [...text]; chars.forEach((ch, i) => { const a = mid + (i - (chars.length - 1) / 2) * gap; g.save(); g.translate(cx + Math.sin(a) * r, cy - Math.cos(a) * r); g.rotate(a + turn); g.fillText(ch, 0, 0); g.restore(); }); };

export const FONT = 'Archivo';

export function buildWatch() {
  const root = new THREE.Group(), parts = {};
  ['glass', 'bezel', 'hands', 'dial', 'movement', 'case', 'back', 'strap'].forEach(n => { parts[n] = new THREE.Group(); parts[n].name = n; root.add(parts[n]); });

  const steel = std({ color: 0xd9dde0, metalness: 1, roughness: .2 });
  const brushed = std({ color: 0xc4c9cd, metalness: 1, roughness: .42 });
  const gold = std({ color: 0xdcb262, metalness: 1, roughness: .28 });
  const lume = std({ color: 0xeef5ee, emissive: 0x6dffd0, emissiveIntensity: 0, roughness: .5 });
  const gem = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: .9, roughness: .02, flatShading: true, envMapIntensity: 2.2 });

  // Case, lugs and crown
  mesh(lathe([[.86, -.24], [.99, -.22], [1.06, -.1], [1.06, .06], [1, .15], [.92, .17], [.87, .12], [.84, -.02], [.84, -.24]]), steel, parts.case);
  const lug = poly([[-.11, 0], [.11, 0], [.085, .46], [.02, .53], [-.075, .47]]);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const l = mesh(extrude(lug, .15, .035), brushed, parts.case, sx * .56, sy * .76, -.17);
    l.scale.set(sx, sy, 1); l.rotation.x = -sy * .14;
  }
  const crown = new THREE.Group(); crown.position.set(1.14, 0, -.04); parts.case.add(crown);
  mesh(new THREE.CylinderGeometry(.155, .155, .17, 40).rotateZ(Math.PI / 2), steel, crown);
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; mesh(new THREE.BoxGeometry(.15, .022, .022), brushed, crown, 0, Math.cos(a) * .158, Math.sin(a) * .158).rotation.x = a; }
  for (const s of [-1, 1]) mesh(new RoundedBoxGeometry(.2, .1, .16, 3, .04), steel, parts.case, 1.07, s * .22, -.04);

  // Bezel with coin edge and printed insert
  const bezelMetal = steel.clone();
  mesh(lathe([[.87, .15], [1.05, .16], [1.07, .2], [1.04, .275], [1.0, .29], [.99, .27], [.88, .27], [.86, .25], [.87, .15]]), bezelMetal, parts.bezel);
  const teeth = new THREE.InstancedMesh(new RoundedBoxGeometry(.038, .045, .11, 2, .012), bezelMetal, 110), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < 110; i++) { const a = i / 110 * TAU; q.setFromAxisAngle(new V(0, 0, 1), -a); m4.compose(new V(Math.sin(a) * 1.065, Math.cos(a) * 1.065, .215), q, new V(1, 1, 1)); teeth.setMatrixAt(i, m4); }
  parts.bezel.add(teeth);
  const insertTex = texture(1024, (g, s, color) => {
    const c = s / 2; g.fillStyle = color; g.fillRect(0, 0, s, s); g.fillStyle = g.strokeStyle = '#eef3f4';
    for (let i = 1; i < 60; i++) { if (i % 10 === 0) continue; const a = i / 60 * TAU, r1 = i % 5 ? .935 : .905, big = i < 16; g.lineWidth = i % 5 === 0 ? 13 : 5; if (!big && i % 5) continue;
      g.beginPath(); g.moveTo(c + Math.sin(a) * c * r1 / .995, c - Math.cos(a) * c * r1 / .995); g.lineTo(c + Math.sin(a) * c * .968, c - Math.cos(a) * c * .968); g.stroke(); }
    g.font = `600 62px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    [10, 20, 30, 40, 50].forEach(n => { const a = n / 60 * TAU; g.save(); g.translate(c + Math.sin(a) * c * .937, c - Math.cos(a) * c * .937); g.rotate(a); g.fillText(n, 0, 0); g.restore(); });
    g.beginPath(); g.moveTo(c - 34, c * .03); g.lineTo(c + 34, c * .03); g.lineTo(c, c * .115); g.fill();
  });
  const insertMat = new THREE.MeshPhysicalMaterial({ map: insertTex, metalness: .35, roughness: .25, clearcoat: 1, clearcoatRoughness: .05 });
  const insert = mesh(new THREE.RingGeometry(.868, .995, 128), insertMat, parts.bezel, 0, 0, .283);
  // RingGeometry maps the texture across its outer radius, so radius .995 is the texture edge.
  mesh(new THREE.SphereGeometry(.028, 16, 12), lume, parts.bezel, 0, .93, .285);
  const stones = new THREE.Group(); parts.bezel.add(stones);
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, x = Math.sin(a) * .932, y = Math.cos(a) * .932; mesh(new THREE.OctahedronGeometry(.054, 1), gem, stones, x, y, .29); mesh(new THREE.TorusGeometry(.052, .011, 8, 20), bezelMetal, stones, x, y, .288); }

  // Dial: sunburst texture, raised markers with lume
  const dialTex = texture(1024, (g, s, color) => {
    const c = s / 2; g.fillStyle = color; g.fillRect(0, 0, s, s);
    const sun = g.createConicGradient(0, c, c); for (let i = 0; i <= 240; i++) { const t = i / 240, v = Math.sin(t * TAU * 2 + .6) * .24 + (((i * 7919) % 13) / 13 - .5) * .11; sun.addColorStop(t, v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`); }
    g.fillStyle = sun; g.fillRect(0, 0, s, s);
    const fall = g.createRadialGradient(c, c, s * .1, c, c, c); fall.addColorStop(0, 'rgba(255,255,255,.16)'); fall.addColorStop(.6, 'rgba(0,0,0,0)'); fall.addColorStop(1, 'rgba(0,0,0,.62)'); g.fillStyle = fall; g.fillRect(0, 0, s, s);
    const pale = parseInt(color.slice(1, 3), 16) > 200; g.fillStyle = g.strokeStyle = pale ? '#22282c' : '#f4f7f7';
    g.lineWidth = 3; for (let i = 0; i < 240; i++) { const a = i / 240 * TAU, r = i % 4 ? .955 : .935; g.beginPath(); g.moveTo(c + Math.sin(a) * c * r, c - Math.cos(a) * c * r); g.lineTo(c + Math.sin(a) * c * .975, c - Math.cos(a) * c * .975); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 58px ${FONT}`; g.letterSpacing = '10px'; g.fillText('ASTER', c, s * .315); g.letterSpacing = '2px'; g.font = `400 30px ${FONT}`; g.fillText('automatic', c, s * .365); g.fillText('200 m', c, s * .675);
    g.fillStyle = '#eef1f1'; g.fillRect(c - 32, s * .712, 64, 46); g.fillStyle = '#14181a'; g.font = `600 32px ${FONT}`; g.fillText(new Date().getDate(), c, s * .712 + 25);
  });
  const dialMat = new THREE.MeshPhysicalMaterial({ map: dialTex, metalness: .2, roughness: .48, clearcoat: .35, clearcoatRoughness: .12, envMapIntensity: .6 });
  mesh(new THREE.CircleGeometry(.84, 128), dialMat, parts.dial, 0, 0, .075);
  mesh(disc(.84, .03), brushed, parts.dial, 0, 0, .055);
  mesh(new THREE.TorusGeometry(.845, .022, 12, 128), steel, parts.dial, 0, 0, .085);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, g = new THREE.Group(); g.rotation.z = -a; g.position.set(Math.sin(a) * .62, Math.cos(a) * .62, .08); parts.dial.add(g);
    if (i === 0) { const t = poly([[-.09, .09], [.09, .09], [0, -.11]]); mesh(extrude(t, .024, .012), steel, g); const u = mesh(extrude(t, .012, 0), lume, g, 0, .012, .033); u.scale.set(.68, .68, 1); continue; }
    const long = i % 3 === 0 ? .2 : .14, wide = i % 3 === 0 ? .085 : .07;
    if (i === 6) { g.position.y += .02; }
    mesh(new RoundedBoxGeometry(wide, i === 6 ? .1 : long, .04, 3, .016), steel, g);
    mesh(new RoundedBoxGeometry(wide * .62, (i === 6 ? .1 : long) * .8, .02, 3, .008), lume, g, 0, 0, .019);
  }

  // Hands, drawn pointing at 12
  const hands = {};
  const hand = (name, shape, mat, z, inlay) => { const g = new THREE.Group(); g.position.z = z; mesh(extrude(shape, .012), mat, g); if (inlay) mesh(extrude(inlay, .006, 0), lume, g, 0, 0, .019); parts.hands.add(g); hands[name] = g; };
  hand('h', poly([[-.035, -.1], [.035, -.1], [.062, .3], [0, .45], [-.062, .3]]), steel, .125, poly([[-.015, .08], [.015, .08], [.032, .29], [0, .38], [-.032, .29]]));
  hand('m', poly([[-.028, -.12], [.028, -.12], [.045, .58], [0, .74], [-.045, .58]]), steel, .155, poly([[-.01, .14], [.01, .14], [.022, .56], [0, .65], [-.022, .56]]));
  const red = std({ color: 0xff5a2c, metalness: .5, roughness: .3 });
  hand('s', poly([[-.008, -.2], [.008, -.2], [.005, .78], [-.005, .78]]), red, .185);
  mesh(new THREE.TorusGeometry(.04, .012, 10, 24), red, hands.s, 0, .56, .008); mesh(disc(.04, .012), red, hands.s, 0, -.16, .008);
  mesh(disc(.055, .05), red, parts.hands, 0, 0, .19); mesh(disc(.022, .03), steel, parts.hands, 0, 0, .22);

  // Crystal: a shallow dome that is nearly all reflection
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transparent: true, opacity: .035, clearcoat: .6, envMapIntensity: .9, depthWrite: false });
  mesh(lathe([[0, .36], [.3, .355], [.6, .335], [.78, .305], [.86, .26]]), glassMat, parts.glass);
  mesh(new THREE.TorusGeometry(.86, .012, 8, 128), steel, parts.glass, 0, 0, .262);

  // Movement
  const stripes = texture(512, (g, s) => { g.fillStyle = '#b4babf'; g.fillRect(0, 0, s, s); g.translate(s / 2, s / 2); g.rotate(-.7); for (let x = -s; x < s; x += 46) { const l = g.createLinearGradient(x, 0, x + 46, 0); l.addColorStop(0, '#8b9298'); l.addColorStop(.5, '#e8ecef'); l.addColorStop(1, '#8b9298'); g.fillStyle = l; g.fillRect(x, -s, 46, s * 2); } g.setTransform(1, 0, 0, 1, 0, 0); });
  stripes.repaint();
  const mv = parts.movement, plate = std({ map: stripes, metalness: .85, roughness: .34 });
  mesh(disc(.82, .05), brushed, mv, 0, 0, -.09); mesh(new THREE.CircleGeometry(.8, 96), plate, mv, 0, 0, -.062);
  const gearShape = (r, n, spokes = 5) => { const s = new THREE.Shape(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * TAU, k = (i % 4 < 2) ? r : r * .9; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(k, 0); }
    for (let i = 0; i < spokes; i++) { const h = new THREE.Path(), a = i / spokes * TAU, b = a + TAU / spokes - .28; h.absarc(0, 0, r * .72, a, b, false); h.absarc(0, 0, r * .28, b, a, true); s.holes.push(h); } return s; };
  const gears = [[-.3, .26, .27, 36, .4], [.02, .02, .17, 26, -.7], [.3, .34, .2, 30, .9], [.4, -.05, .13, 20, -1.3]].map(([x, y, r, n, speed], i) => {
    const g = mesh(extrude(gearShape(r, n), .022, .004), gold, mv, x, y, -.035 + (i % 2) * .022); g.userData.speed = speed; mesh(disc(r * .14, .06), steel, g); return g; });
  const balance = new THREE.Group(); balance.position.set(.14, -.4, .03); mv.add(balance);
  mesh(new THREE.TorusGeometry(.27, .024, 12, 72), gold, balance); for (let i = 0; i < 3; i++) mesh(new RoundedBoxGeometry(.53, .022, .016, 2, .006), gold, balance).rotation.z = i / 3 * Math.PI;
  const spiral = Array.from({ length: 220 }, (_, i) => { const t = i / 219, a = t * TAU * 6, r = .025 + t * .16; return new V(Math.cos(a) * r, Math.sin(a) * r, .02); });
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 500, .0035, 5), std({ color: 0x8fa6c8, metalness: 1, roughness: .25 }), balance);
  const barrel = mesh(extrude(gearShape(.2, 44, 1), .03), brushed, mv, -.4, -.16, -.04);
  const coil = Array.from({ length: 200 }, (_, i) => { const t = i / 199, a = t * TAU * 5; return new V(Math.cos(a) * (.02 + t * .13), Math.sin(a) * (.02 + t * .13), .05); });
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 400, .006, 5), steel, barrel);
  const ruby = std({ color: 0xd4145a, metalness: .3, roughness: .08, emissive: 0x3a0016 }), blue = std({ color: 0x1d3f9e, metalness: 1, roughness: .2 });
  for (const [x, y] of [[-.3, .26], [.02, .02], [.3, .34], [.4, -.05], [.14, -.4], [-.55, .2], [.55, -.3]]) { mesh(new THREE.TorusGeometry(.043, .013, 10, 24), gold, mv, x, y, .035); mesh(new THREE.SphereGeometry(.034, 20, 14), ruby, mv, x, y, .035).scale.z = .6; }
  for (const [x, y] of [[-.62, -.3], [-.15, .66], [.62, .28], [.42, -.55], [-.38, -.6]]) { mesh(disc(.055, .04), blue, mv, x, y, -.035); mesh(new THREE.BoxGeometry(.085, .013, .012), std({ color: 0x07102e }), mv, x, y, -.012).rotation.z = x * 7; }
  const rotorShape = new THREE.Shape(); rotorShape.absarc(0, 0, .78, Math.PI, TAU, false); rotorShape.absarc(0, 0, .6, TAU, Math.PI, true);
  const rotor = mesh(extrude(rotorShape, .035, .01), gold, mv, 0, 0, -.02);

  // Case back with engraving
  const engraveTex = texture(1024, (g, s, words, color) => {
    const c = s / 2; g.fillStyle = color; g.fillRect(0, 0, s, s); g.fillStyle = '#2b2413'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `600 58px ${FONT}`; arcText(g, words.toUpperCase(), c, c, c * .82, 0, .093);
    g.font = `500 44px ${FONT}`; arcText(g, 'ASTER  200 M  SAMPLE', c, c, c * .82, Math.PI, -.078, Math.PI);
  });
  const backMat = std({ map: engraveTex, metalness: .9, roughness: .34 });
  const ring = mesh(new THREE.RingGeometry(.58, .87, 128), backMat, parts.back, 0, 0, -.268); ring.rotation.y = Math.PI;
  mesh(lathe([[.56, -.26], [.6, -.285], [.64, -.262]]), steel, parts.back); mesh(lathe([[.85, -.262], [.89, -.28], [.92, -.24]]), steel, parts.back);
  mesh(new THREE.CircleGeometry(.58, 96), glassMat, parts.back, 0, 0, -.262).rotation.y = Math.PI;

  // The same calibre seen through the back window
  const rear = mv.clone(); rear.rotation.y = Math.PI; rear.scale.set(.72, .72, 1); rear.position.z = -.2; parts.back.add(rear);

  // Straps: two halves that curve round a wrist
  const curve = new THREE.CatmullRomCurve3([[0, 1.04, -.1], [0, 1.5, -.2], [0, 1.86, -.52], [0, 1.98, -1.05], [0, 1.82, -1.62], [0, 1.35, -2.02]].map(p => new V(...p)));
  const bracelet = new THREE.Group(), band = new THREE.Group(); parts.strap.add(bracelet, band);
  const linkMat = brushed.clone(), midMat = steel.clone(), N = 17, len = curve.getLength() / N;
  const outer = new RoundedBoxGeometry(.27, len * .96, .1, 4, .045), mid = new RoundedBoxGeometry(.3, len * .96, .125, 4, .058);
  const bandMat = std({ color: 0x4a2c1c, roughness: .75 }), stitch = std({ color: 0xe8dcc4, roughness: .8 });
  for (const side of [1, -1]) {
    const half = new THREE.Group(); half.scale.y = side; bracelet.add(half);
    for (let i = 0; i < N; i++) {
      const u = (i + .5) / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), rot = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), t), k = 1 - u * .14;
      for (const [geo, x, m] of [[outer, -.29, linkMat], [mid, 0, midMat], [outer, .29, linkMat]]) { const l = mesh(geo, m, half, x * k, p.y, p.z); l.quaternion.copy(rot); l.scale.x = k; }
    }
    const sweep = (geo, x0 = 0, lift = 0) => { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) {
      const u = THREE.MathUtils.clamp(a.getY(i) + .5, 0, 1), p = curve.getPointAt(u), t = curve.getTangentAt(u), k = 1 - u * .2, d = a.getZ(i) + lift;
      a.setXYZ(i, (a.getX(i) + x0) * k, p.y - t.z * d, p.z + t.y * d); } geo.computeVertexNormals(); return geo; };
    const s = new THREE.Group(); s.scale.y = side; band.add(s);
    const dense = new THREE.BoxGeometry(.84, 1, .1, 6, 80, 1); mesh(sweep(dense), bandMat, s);
    for (const x of [-.34, .34]) for (let i = 0; i < 24; i++) { const g = new THREE.BoxGeometry(.018, .028, .012, 1, 2, 1); g.translate(0, (i + .5) / 24 - .5, 0); mesh(sweep(g, x, .056), stitch, s); }
  }

  const metals = { steel: [0xd9dde0, 0xc4c9cd], gold: [0xe0b45e, 0xcfa24e], rose: [0xdd9c80, 0xc98a70], night: [0x3a3d42, 0x2c2f33] };
  // Halos make the paint read as glowing without a post-processing pass
  const haloTex = texture(128, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(120,255,210,.8)'); r.addColorStop(.35, 'rgba(90,240,200,.25)'); r.addColorStop(1, 'rgba(90,240,200,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  haloTex.repaint();
  const halo = new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  const glow = (parent, x, y, z, size) => { const s = new THREE.Sprite(halo); s.position.set(x, y, z); s.scale.setScalar(size); parent.add(s); };
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; glow(parts.dial, Math.sin(a) * .62, Math.cos(a) * .62, .13, .3); }
  for (const [h, ys] of [[hands.h, [.14, .26]], [hands.m, [.22, .36, .5]]]) ys.forEach(y => glow(h, 0, y, .03, .2));
  glow(parts.bezel, 0, .93, .31, .24);

  let words = 'Aster';
  return {
    root, parts, lume, halo, hands, gears, balance, rotor, barrel,
    set({ dial = '#127c86', metal = 'steel', bezel = 'black', strap = 'steel', text = '' } = {}) {
      const [hi, lo] = metals[metal];
      for (const m of [steel, midMat, bezelMetal]) m.color.setHex(hi);
      for (const m of [brushed, linkMat]) m.color.setHex(lo);
      dialTex.repaint(dial);
      insertTex.repaint(bezel === 'dial' ? dial : bezel === 'metal' ? '#' + new THREE.Color(lo).multiplyScalar(.45).getHexString() : '#14181b');
      stones.visible = bezel === 'stones'; insert.visible = !stones.visible;
      bracelet.visible = strap === 'steel'; band.visible = !bracelet.visible; stitch.visible = strap === 'leather';
      bandMat.color.set(strap === 'leather' ? '#4a2c1c' : '#1b1e22'); bandMat.roughness = strap === 'leather' ? .72 : .5;
      words = text || 'Aster'; engraveTex.repaint(words, '#' + new THREE.Color(hi).getHexString());
    },
  };
}
