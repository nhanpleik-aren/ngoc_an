import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, SphereGeometry, TorusGeometry, LatheGeometry, ExtrudeGeometry, Shape, Path, PlaneGeometry, BoxGeometry, CylinderGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial, DirectionalLight, CanvasTexture, SRGBColorSpace, PMREMGenerator, Color, Vector2, Vector3, Raycaster,
  ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide
} from 'three';
import { STONES, paint } from './stones.js';

const LIGHT = new Vector3(-5, 9, 3.5);
const texCache = {}, geo = new SphereGeometry(.5, 48, 32);
const tex = id => texCache[id] ||= (() => { const t = new CanvasTexture(paint(id)); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; })();

export function createJewel(canvas, { recipe, ground = '#4a0a10', spin = true, onPick, frame = {} } = {}) {
  const R = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.toneMapping = ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 200), root = new Group(); scene.add(root);
  const mats = {}; let env;

  // Phòng chụp: hai hộp đèn, một dải viền, nền theo màu trang
  function studio(col) {
    const s = new Scene(), g = new Color(col);
    const box = (w, h, x, y, z, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new Mesh(new SphereGeometry(30, 24, 16), new MeshBasicMaterial({ color: g.clone().lerp(new Color('#6b625c'), .45).multiplyScalar(.7), side: BackSide })));
    const fl = new Mesh(new PlaneGeometry(60, 60), new MeshBasicMaterial({ color: g.clone().multiplyScalar(1.1) })); fl.rotation.x = -Math.PI / 2; fl.position.y = -4; s.add(fl);
    box(9, 7, -8, 13, 6, '#fff6ea', 11); box(2.2, 14, 14, 6, -3, '#ffffff', 6); box(14, 2, 0, 7, -15, '#ffe9d0', 4); box(5, 5, 9, 9, 12, '#ffffff', 1.6);
    const pm = new PMREMGenerator(R), t = pm.fromScene(s, .012, .1, 100).texture; pm.dispose(); return t;
  }
  function setGround(c) { env = scene.environment = studio(c); }
  setGround(ground);
  const sun = new DirectionalLight('#fff2df', 2.1); sun.position.copy(LIGHT); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  const sc = sun.shadow.camera; sc.left = sc.bottom = -8; sc.right = sc.top = 8; sc.far = 30; scene.add(sun);
  const floor = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: .5, color: '#0a0102' })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  function stoneMat(id) {
    if (mats[id]) return mats[id];
    const S = STONES[id], m = new MeshPhysicalMaterial({ map: tex(id), roughness: S.r + .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uClear: { value: S.clear }, uRough: { value: S.r }, uChat: { value: S.chat || 0 }, uTint: { value: new Color(S.tint) }, uL: { value: LIGHT.clone().normalize() } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAx;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAx=normalize(normalMatrix*vec3(0.,1.,0.));');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAx;uniform float uClear,uRough,uChat;uniform vec3 uTint,uL;')
        .replace('#include <opaque_fragment>', `
        { vec3 V=normalize(vViewPosition),I=-V,t=refract(I,normal,.645);
          vec3 p2=normal-2.*dot(normal,t)*t; vec3 o=refract(t,-normalize(p2),1.55); if(dot(o,o)<.01)o=t;
          vec3 wd=normalize((vec4(o,0.)*viewMatrix).xyz);
          vec3 lv=normalize((viewMatrix*vec4(uL,0.)).xyz);
          #ifdef ENVMAP_TYPE_PMREM
          vec3 seen=textureLod(envMap,wd,roughnessToMip(uRough*2.2)).rgb;
          vec3 soft=textureLod(envMap,wd,roughnessToMip(.65)).rgb;
          float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)); vec3 body=diffuseColor.rgb*(seen*mix(.95,.62,lum)+soft*mix(.55,.22,lum)+.05)*mix(vec3(1.),uTint,.25);
          float rim=pow(1.-clamp(dot(normal,V),0.,1.),2.2); body*=mix(1.,.45,rim*uClear);
          outgoingLight=max(outgoingLight-totalDiffuse*uClear,vec3(0.)) + body*uClear;
          #endif
          float back=pow(clamp(dot(normalize(normal+V*.15),-lv)*.5+.62,0.,1.),5.);
          outgoingLight+=uTint*diffuseColor.rgb*back*(uClear>0.?mix(1.15,.42,dot(diffuseColor.rgb,vec3(.3,.6,.1))):0.)*(.35+uClear);
          vec3 H=normalize(lv+V); float a=dot(H,normalize(vAx)); float nh=dot(normal,normalize(vAx));
          float c=exp(-pow((nh-a)*4.5,2.)); outgoingLight+=uTint*diffuseColor.rgb*c*uChat*2.2*max(dot(normal,V),0.);
        }
        #include <opaque_fragment>`);
    };
    return mats[id] = m;
  }
  const gold = new MeshStandardMaterial({ color: '#e2b159', metalness: 1, roughness: .2 }), brass = new MeshStandardMaterial({ color: '#d8a24c', metalness: .75, roughness: .5 }), cord = new MeshStandardMaterial({ color: '#2a0d0c', roughness: .8 }), wood = new MeshStandardMaterial({ color: '#33160d', roughness: .35 });
  const add = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const rnd = i => { const s = Math.sin(i * 127.1 + 3.3) * 43758.5; return s - Math.floor(s); };

  function gourd(id, parent, h = 2.4) {
    const g = new Group(), pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60; const r = t < .56 ? Math.sqrt(Math.max(0, 1 - ((t - .29) / .29) ** 2)) * .37 : 0, r2 = Math.sqrt(Math.max(0, 1 - ((t - .72) / .21) ** 2)) * .235; const neck = .125 * Math.exp(-(((t - .54) / .07) ** 2)); pts.push(new Vector2(Math.max(r, r2, neck, t > .9 ? .05 : 0, .001), t)); }
    const l = new LatheGeometry(pts, 48); l.scale(h, h, h); l.translate(0, -h / 2, 0); add(l, stoneMat(id), g);
    add(new CylinderGeometry(h * .05, h * .09, h * .09, 24), gold, g, 0, h * .46); const r = add(new TorusGeometry(h * .055, h * .016, 12, 32), gold, g, 0, h * .55); r.rotation.y = .5; parent.add(g); return g;
  }
  function coin(parent, r = 1) { const s = new Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); const h = new Path(), q = r * .24; h.moveTo(-q, -q); h.lineTo(-q, q); h.lineTo(q, q); h.lineTo(q, -q); s.holes.push(h); const g = new Group(); add(new ExtrudeGeometry(s, { depth: .14, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 48 }), brass, g); for (const z of [-.04, .18]) { add(new TorusGeometry(r * .9, .05, 8, 64), gold, g, 0, 0, z); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const b = add(new BoxGeometry(.09, r * .28, .07), gold, g, Math.cos(a) * r * .58, Math.sin(a) * r * .58, z); b.rotation.z = a + .5; const c = add(new BoxGeometry(.09, r * .2, .07), gold, g, Math.cos(a) * r * .58, Math.sin(a) * r * .58, z); c.rotation.z = a - .9; } } parent.add(g); return g; }

  function bracelet(rc, parent) {
    const D = rc.d / 10, S = rc.beads.map(b => b === 'vang' ? D * .5 : D), n = S.length;
    // Tìm bán kính để các hạt chạm nhau vừa khít
    const step = (i, r) => 2 * Math.asin(Math.min(1, (S[i] + S[(i + 1) % n]) / 4 / r)); let lo = D * .6, hi2 = 60;
    for (let k = 0; k < 40; k++) { const r = (lo + hi2) / 2; S.reduce((t, _, i) => t + step(i, r), 0) > 2 * Math.PI ? lo = r : hi2 = r; }
    const rad = hi2 * 1.004; let a = Math.PI / 2;
    rc.beads.forEach((b, i) => {
      const s = S[i];
      const m = add(geo, b === 'vang' ? gold : stoneMat(b), parent, Math.cos(a) * rad, D / 2, Math.sin(a) * rad); m.scale.setScalar(s);
      m.rotation.set(rnd(i) * (STONES[b]?.chat ? .5 : 6), rnd(i + 50) * 6, STONES[b]?.chat ? Math.PI / 2 + rnd(i + 9) * .5 : rnd(i + 9) * 6); m.userData.i = i; a += step(i, rad);
    });
    const c = add(new TorusGeometry(rad, .045, 8, 120), cord, parent, 0, D / 2, 0); c.rotation.x = Math.PI / 2;
    if (rc.charm) { const z = rad + D * .5; const k = add(new TorusGeometry(.17, .05, 10, 28), gold, parent, 0, .3, z + .12); k.rotation.y = Math.PI / 2; if (rc.charm === 'dongtien') { const g = coin(parent, .82); g.position.set(.05, .16, z + 1.12); g.rotation.set(-Math.PI / 2 + .06, 0, .3); } else { const g = gourd(rc.charmStone || rc.beads.find(b => b !== 'vang'), parent, 1.9); g.position.set(.1, .68, z + 1.35); g.rotation.set(-Math.PI / 2 - .06, 0, .12); } }
    return rad;
  }
  let fit = 4, tgt = new Vector3(), rec, tilt = .62, rot = .25, vel = 0;
  function setRecipe(rc) {
    rec = rc; root.clear(); const g = new Group(); root.add(g); tgt.set(0, .3, 0); floor.visible = true;
    if (rc.type === 'bracelet') { fit = bracelet(rc, g) + rc.d / 10 * .6; if (rc.charm) { g.position.z = -.8; fit += .75; } }
    else if (rc.type === 'pair') { const a = new Group(), b = new Group(); g.add(a, b); const r = bracelet(rc.a, a); a.position.set(-r - .3, 0, -.5); const q = bracelet(rc.b, b); b.position.set(q + .3, 0, .5); fit = (r + q) * 1.24; }
    else if (rc.type === 'bead') { const m = add(geo, stoneMat(rc.stone), g, 0, 1); m.scale.setScalar(2); m.rotation.set(.4, 1, 1.2); floor.visible = false; tgt.y = 1; fit = 1.06; }
    else if (rc.type === 'sphere') { add(new SphereGeometry(2, 96, 64), stoneMat(rc.stone), g, 0, 2.75); add(new LatheGeometry([[0, 0], [1.5, 0], [1.6, .12], [1.35, .3], [1.1, .5], [1.25, .85], [1.45, 1.05], [1.25, 1.08], [.9, .85], [0, .8]].map(p => new Vector2(...p)), 64), wood, g); tgt.y = 2.2; fit = 3; }
    else if (rc.type === 'gourd') { const o = gourd(rc.stone, g, 4.2); o.position.y = 2.3; chain(g, 4.62); tgt.y = 2.6; fit = 3.1; floor.visible = true; }
    else if (rc.type === 'donut') { const t = new TorusGeometry(1.35, .78, 48, 96); t.scale(1, 1, .52); const o = add(t, stoneMat(rc.stone), g, 0, 2.2); o.rotation.y = .1; const k = add(new TorusGeometry(.86, .09, 14, 48), gold, g, 0, 3.6); k.rotation.y = Math.PI / 2; k.scale.set(.62, 1, 1); chain(g, 4.45); tgt.y = 2.5; fit = 3.1; }
    if (frame.fit) fit *= frame.fit; size(); dirty = true;
  }
  function chain(g, y) { for (let s = -1; s < 2; s += 2) for (let i = 0; i < 26; i++) { const t = i / 25, o = add(new TorusGeometry(.12, .035, 8, 18), gold, g, s * (t * 2.1 + .03), y + t * t * 1.0 + t * 1.6, 0); o.rotation.set(0, i % 2 ? 1.2 : .2, s * -.65); o.scale.y = 1.35; } }
  function size() {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 600; R.setPixelRatio(frame.dpr || Math.min(devicePixelRatio, innerWidth < 700 ? 1.6 : 2)); R.setSize(w, h, false); cam.aspect = w / h;
    const v = Math.tan(cam.fov * Math.PI / 360), d = fit / (v * (rec?.type === 'pair' ? Math.min(1.6, cam.aspect) : Math.min(1, cam.aspect))) * 1.06, up = rec && ['sphere', 'gourd', 'donut'].includes(rec.type), t = up ? .16 + (tilt - .62) * .4 : tilt;
    cam.position.set(tgt.x, tgt.y + Math.sin(t) * d, tgt.z + Math.cos(t) * d); cam.lookAt(tgt); if (frame.shift) cam.setViewOffset(w, h, -frame.shift[0] * w, -frame.shift[1] * h, w, h); cam.updateProjectionMatrix(); dirty = true;
  }
  let dirty = true, on = false, raf = 0, down = null, last = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = () => { root.rotation.y = rot; R.render(scene, cam); };
  function loop(t) { raf = on ? requestAnimationFrame(loop) : 0; const dt = Math.min(.05, (t - last) / 1000); last = t; if (!down) { if (Math.abs(vel) > .0005) { rot += vel; vel *= .94; dirty = true; } else if (spin && !calm) { rot += dt * .16; dirty = true; } } if (dirty) { dirty = false; draw(); } }
  const play = v => { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const at = e => { const b = canvas.getBoundingClientRect(), rc = new Raycaster(); rc.setFromCamera(new Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return rc.intersectObjects(root.children, true).find(h => h.object.userData.i !== undefined)?.object.userData.i; };
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, m: 0 }; canvas.setPointerCapture(e.pointerId); vel = 0; });
  canvas.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down.m += Math.abs(dx) + Math.abs(dy); vel = dx * .006; rot += vel; if (e.pointerType === 'mouse') { tilt = Math.min(1.35, Math.max(.25, tilt + dy * .004)); size(); } down.x = e.clientX; down.y = e.clientY; dirty = true; });
  const up = e => { if (down && down.m < 6 && onPick && e.type === 'pointerup') { const i = at(e); if (i !== undefined) onPick(i); } down = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (k) { rot += k; dirty = true; e.preventDefault(); } });
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => play(e.isIntersecting && !frame.still)); io.observe(canvas);
  let hi = -1;
  setRecipe(recipe);
  return {
    setRecipe, setGround: c => { setGround(c); dirty = true; }, draw: () => { size(); draw(); }, snapshot: () => { draw(); return canvas.toDataURL('image/png'); },
    mark(i) { hi = i; root.traverse(o => { if (o.userData.i !== undefined) { const b = rec.beads[o.userData.i], s = (b === 'vang' ? .5 : 1) * rec.d / 10; o.scale.setScalar(s * (o.userData.i === hi ? 1.16 : 1)); } }); dirty = true; },
    set rot(v) { rot = v; dirty = true; }, set tilt(v) { tilt = v; size(); }
  };
}
