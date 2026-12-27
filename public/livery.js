// The Abhist #17 livery. The colours are not image files: they are worked out from each point's position on the car,
// so stripes run unbroken across nose, body and wings and stay sharp at any distance.
// Lettering is drawn on small canvases and projected onto the car from the side and from above.
// Car space: +x is the nose, +y is up, z is across. Units are metres.
const INK = '#f4efe6', RED = '#e10600', BLACK = '#0d0e11';

// where the glint is along the car, in metres (99 = off). The site moves it once after the car has parked.
export const SWEEP = { value: 99 };

// parts that carry the full livery, parts in plain red, and parts left as bare carbon
const PAINT = /^(Govde|Kabin|Çamurluk|Spoiler$|Spoiler_Ana|Ayna$|Dikey_Kanat_001|Cylinder_001|Cylinder_008|Izgaralar)/;
const ACCENT = /^(Kanard|Yatay_Kanat$)/;
const CARBON = /^(Şasi|Omuz_Kemeri|Bel_Kemeri|Bacak_Kemeri)$/;
const TYRE = /^Lastik(_001)?$/, RIM = /^Jant(_001)?$/, HUB = /^İç_Jant(_001)?$/;

function canvas(THREE, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const FONT = '"Saira Condensed","Titillium Web","Arial Narrow",sans-serif';
function word(g, text, x, y, size, color, o = {}) {
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.transform(o.sx || 1, 0, o.skew ?? -0.18, 1, 0, 0);
  g.font = `800 ${size}px ${FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = (o.space || 0) + 'px';
  if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.sw; g.strokeStyle = o.stroke; g.strokeText(text, 0, 0); }
  g.fillStyle = color; g.fillText(text, 0, 0); g.restore();
}

// Side view: x -3..3 m, y 0..1.25 m up. The top half is the side whose nose points right (z > 0), the bottom half the other side.
const S = 384, SH = 1.25 * S;
const sideArt = (THREE) => canvas(THREE, 6 * S, 2 * SH, (g) => {
  for (const [row, dir] of [[0, 1], [1, -1]]) {
    const X = m => (3 + dir * m) * S, Y = m => (row + 1) * SH - m * S;
    word(g, '17', X(-1.16), Y(0.765), 0.33 * S, INK, { sx: 1.2, stroke: BLACK, sw: 0.09 * S, skew: -0.2 });
    word(g, 'ABHIST', X(-0.10), Y(0.435), 0.20 * S, INK, { sx: 1.45, space: 4 });
    word(g, '17', X(-2.47), Y(0.86), 0.30 * S, RED, { sx: 1.1 });          // rear wing endplate
    word(g, 'ABHIST', X(2.44), Y(0.29), 0.075 * S, BLACK, { sx: 1.15, space: 1 });   // front wing endplate
  }
});
// Top view: x -3..3 m along, z -1.1..1.1 m across
const topArt = (THREE) => canvas(THREE, 6 * S, 2.2 * S | 0, (g, w, h) => {
  const X = m => (3 + m) * S, Z = m => h / 2 + m * S;
  word(g, '17', X(1.93), Z(0), 0.27 * S, RED, { rot: -Math.PI / 2, sx: 1.05, skew: 0 });
  word(g, 'ABHIST', X(-2.52), Z(0), 0.21 * S, RED, { rot: -Math.PI / 2, sx: 1.35, space: 4 });
});
// tyre sidewall, seen face on
const tyreArt = (THREE) => canvas(THREE, 1024, 1024, (g, w) => {
  g.translate(w / 2, w / 2);
  const arc = (text, a0, r, size, col) => { g.save(); g.rotate(a0); g.font = `800 ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    const step = size * 0.62 / r; g.rotate(-step * (text.length - 1) / 2);
    for (const ch of text) { g.save(); g.translate(0, -r); g.fillText(ch, 0, 0); g.restore(); g.rotate(step); } g.restore(); };
  for (const a of [0, Math.PI]) arc('ABHIST', a, 440, 84, '#ece7dd');
  for (const a of [Math.PI / 2, -Math.PI / 2]) arc('#17', a, 440, 84, '#ece7dd');
});

const PATTERN = `
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
  float edge(float d){ float w=fwidth(d); return smoothstep(-w,w,d); }
  vec3 livery(vec3 p, vec3 n, float bare){
    vec3 ink=lin(vec3(.957,.937,.902)), red=lin(vec3(.89,.03,.0)), blk=vec3(.0045,.005,.006), carbon=vec3(.012,.0125,.014);
    float s=p.x - p.y*.75 + abs(p.z)*.55;                 // slanted coordinate: chevrons from above, a rake from the side
    vec3 c=mix(red,ink,edge(s-.62));                      // ivory nose, red centre
    // the red breaks into slats that thin out towards the tail
    float t=clamp((-.52-s)/1.35,0.,1.), f=fract(s/.15), wd=1.-t;
    float slat=edge(min(f,wd-f+.0001));
    c=mix(c, mix(blk,red,slat), edge(-.52-s));
    c=mix(c,blk,edge(-1.70-s));
    c=mix(c,blk,edge(s-.62)*edge(.70-s));                 // black keyline between ivory and red
    // rear wing: ivory, with a red leading edge
    float wing=step(p.x,-2.17)*step(.56,p.y); c=mix(c, mix(ink,red,edge(p.x+2.27)), wing);
    // front wing: red outer tips
    float fw=step(2.05,p.x)*edge(abs(p.z)-(.70+(2.9-p.x)*.12))*step(abs(p.z),.955); c=mix(c,red,fw);
    c=mix(c,carbon,bare);
    return c;
  }`;

// Paints the car in place and returns the new materials. opts.paint / opts.tyre are extra material settings, opts.tyreAO an extra tyre shader step.
export function paintCar(THREE, root, { paint: base = {}, tyre = {}, tyreAO } = {}) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3(), n = new THREE.Vector3();
  const U = { sideT: { value: sideArt(THREE) }, topT: { value: topArt(THREE) }, sweep: SWEEP }, tyreT = { value: tyreArt(THREE) };
  const made = new Map();
  const nameOf = m => (m.name || '').normalize('NFC');

  // every painted mesh remembers where each of its points sits on the car
  function addCarSpace(o, center) {
    const g = o.geometry; if (g.attributes.aCar) return;
    m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
    const P = g.attributes.position, N = g.attributes.normal, a = new Float32Array(P.count * 3), b = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m4); if (center) v.sub(center); v.toArray(a, i * 3);
      n.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); n.toArray(b, i * 3);
    }
    g.setAttribute('aCar', new THREE.BufferAttribute(a, 3)); g.setAttribute('aCarN', new THREE.BufferAttribute(b, 3));
  }
  function shade(mat, code, uniforms, key) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => { prev && prev.call(mat, sh, r); Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCar, aCarN; varying vec3 vCar, vCarN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCar=aCar; vCarN=aCarN;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar, vCarN; uniform sampler2D sideT, topT, tyreT; uniform float sweep;' + PATTERN).replace('#include <map_fragment>', code);
      if (uniforms.sweep) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float gl=(vCar.x-vCar.y*.6-sweep)*5.; totalEmissiveRadiance+=vec3(1.,.93,.82)*(.32*exp(-gl*gl)); }'); };
    mat.customProgramCacheKey = () => 'livery-' + key;
    return mat;
  }
  const PAINTED = `
    { vec3 p=vCar, n=normalize(vCarN);
      #ifdef USE_MAP
        float bare=texture2D(map,vMapUv).r;
      #else
        float bare=0.;
      #endif
      vec3 c=livery(p,n,bare);
      vec2 su=vec2((3.+(n.z>0.?p.x:-p.x))/6., (n.z>0.?.5:0.)+clamp(p.y/1.25,.01,.99)*.5), tu=vec2((3.+p.x)/6., .5-p.z/2.2);
      vec4 a=texture2D(sideT,su), b=texture2D(topT,tu);
      if(p.x>2.05) a.a*=step(.8,abs(p.z)); else if(p.y<.6&&p.x>-1.) a.a*=step(.36,abs(p.z));   // no lettering on the nose sides or behind the sidepod
      c=mix(c,a.rgb,a.a*smoothstep(.35,.55,abs(n.z))*(1.-bare));
      c=mix(c,b.rgb,b.a*smoothstep(.45,.65,n.y)*(1.-bare));
      diffuseColor.rgb=c; }`;

  root.traverse(o => { if (!o.isMesh) return;
    const old = o.material, k = nameOf(old); let mat = made.get(old);
    if (PAINT.test(k)) {
      if (!mat) { mat = new THREE.MeshPhysicalMaterial({ normalMap: old.normalMap, map: k === 'Govde' ? old.map : null, metalness: 0.1, roughness: 0.36, clearcoat: 0.45, clearcoatRoughness: 0.14, ...base });
        shade(mat, PAINTED, U, 'paint'); }
      addCarSpace(o);
    } else if (TYRE.test(k)) {
      const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).applyMatrix4(inv);
      if (!mat) { mat = new THREE.MeshPhysicalMaterial({ normalMap: old.normalMap, color: '#141416', roughness: 0.85, metalness: 0, sheen: 0.15, sheenRoughness: 0.8, sheenColor: new THREE.Color('#2a2a2a'), ...tyre });
        if (tyreAO) mat.onBeforeCompile = tyreAO;
        shade(mat, `{ vec3 p=vCar; float r=length(p.xy)/.38; float sd=p.z>0.?1.:-1.; vec4 a=texture2D(tyreT,vec2(.5+sd*p.x/.76*.985,.5+p.y/.76*.985));
          diffuseColor.rgb=mix(vec3(.0085),a.rgb*.8,a.a*step(.5,abs(normalize(vCarN).z))); }`, { tyreT }, 'tyre'); }
      addCarSpace(o, c);
    } else if (ACCENT.test(k)) mat ||= new THREE.MeshPhysicalMaterial({ color: RED, roughness: 0.35, clearcoat: 0.45, clearcoatRoughness: 0.14, ...base });
    else if (CARBON.test(k)) mat ||= new THREE.MeshPhysicalMaterial({ color: '#1a1b1e', normalMap: old.normalMap, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.2, ...base });
    else if (RIM.test(k)) mat ||= new THREE.MeshPhysicalMaterial({ color: '#1b1c20', metalness: 0.7, roughness: 0.35, clearcoat: 0.3, ...base });
    else if (HUB.test(k)) mat ||= new THREE.MeshPhysicalMaterial({ color: RED, metalness: 0.3, roughness: 0.35, ...base });
    if (mat) { mat.name = k; made.set(old, mat); o.material = mat; }
  });
  return [...new Set(made.values())];
}
