'use strict';

/**
 * The demo library's models for the documentation screenshots: real, printable STL files made
 * from simple geometry (extruded outlines and turned profiles), so the screenshots show a library
 * of things people print rather than test cubes. Sizes are in millimetres.
 */

const fs = require('fs');
const path = require('path');

const TAU = Math.PI * 2;

/** Binary STL from triangles ([[x,y,z],[x,y,z],[x,y,z]], counter-clockwise from outside). */
function stl(triangles) {
  const buf = Buffer.alloc(84 + triangles.length * 50);
  buf.write('JusttPrint demo model', 0, 'ascii');
  buf.writeUInt32LE(triangles.length, 80);
  let o = 84;
  for (const [a, b, c] of triangles) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...n) || 1;
    for (const x of [...n.map((k) => k / len), ...a, ...b, ...c]) {
      buf.writeFloatLE(x, o);
      o += 4;
    }
    o += 2;
  }
  return buf;
}

const area = (pts) => pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0) / 2;
const ccw = (pts) => (area(pts) < 0 ? [...pts].reverse() : pts);

/** Triangles of a simple polygon (ear clipping), counter-clockwise. */
function triangulate(points) {
  const pts = ccw(points);
  const idx = pts.map((_, i) => i);
  const out = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inside = (p, a, b, c) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
  let guard = 0;
  while (idx.length > 3 && guard++ < 100000) {
    let clipped = false;
    for (let i = 0; i < idx.length; i++) {
      const [ia, ib, ic] = [idx[(i + idx.length - 1) % idx.length], idx[i], idx[(i + 1) % idx.length]];
      const [a, b, c] = [pts[ia], pts[ib], pts[ic]];
      if (cross(a, b, c) <= 0) continue;
      if (idx.some((j) => j !== ia && j !== ib && j !== ic && inside(pts[j], a, b, c))) continue;
      out.push([a, b, c]);
      idx.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (idx.length === 3) out.push(idx.map((i) => pts[i]));
  return out;
}

/** A solid: the outline extruded from z0 to z1. */
function extrude(outline, z0, z1) {
  const pts = ccw(outline);
  const tris = [];
  for (const [a, b, c] of triangulate(pts)) {
    tris.push([
      [...a, z1],
      [...b, z1],
      [...c, z1]
    ]);
    tris.push([
      [...a, z0],
      [...c, z0],
      [...b, z0]
    ]);
  }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    tris.push(
      [
        [...a, z0],
        [...b, z0],
        [...b, z1]
      ],
      [
        [...a, z0],
        [...b, z1],
        [...a, z1]
      ]
    );
  }
  return tris;
}

/** A wall between two outlines with the same number of points (a ring: a gear with its hole, a bin's sides). */
function extrudeRing(outer, inner, z0, z1) {
  const o = ccw(outer);
  const n = ccw(inner);
  const tris = [];
  for (let i = 0; i < o.length; i++) {
    const [a, b] = [o[i], o[(i + 1) % o.length]];
    const [c, d] = [n[i], n[(i + 1) % n.length]];
    tris.push(
      [
        [...a, z0],
        [...b, z0],
        [...b, z1]
      ],
      [
        [...a, z0],
        [...b, z1],
        [...a, z1]
      ]
    );
    tris.push(
      [
        [...c, z0],
        [...d, z1],
        [...d, z0]
      ],
      [
        [...c, z0],
        [...c, z1],
        [...d, z1]
      ]
    );
    tris.push(
      [
        [...a, z1],
        [...b, z1],
        [...d, z1]
      ],
      [
        [...a, z1],
        [...d, z1],
        [...c, z1]
      ]
    );
    tris.push(
      [
        [...a, z0],
        [...d, z0],
        [...b, z0]
      ],
      [
        [...a, z0],
        [...c, z0],
        [...d, z0]
      ]
    );
  }
  return tris;
}

/** A turned solid: a closed profile of [r, z] points (r ≥ 0) spun around the z axis, with an optional twist per mm. */
function lathe(profile, segments = 96, polygon = 0, twist = 0) {
  const tris = [];
  const shape = (ang) =>
    polygon ? Math.cos(Math.PI / polygon) / Math.cos((((ang % (TAU / polygon)) + TAU / polygon) % (TAU / polygon)) - Math.PI / polygon) : 1;
  const at = ([r, z], ang) => {
    const a = ang + twist * z;
    const k = r * shape(ang);
    return [k * Math.cos(a), k * Math.sin(a), z];
  };
  for (let s = 0; s < segments; s++) {
    const a0 = (s / segments) * TAU;
    const a1 = ((s + 1) / segments) * TAU;
    for (let i = 0; i < profile.length; i++) {
      const p = profile[i];
      const q = profile[(i + 1) % profile.length];
      const [p0, p1, q0, q1] = [at(p, a0), at(p, a1), at(q, a0), at(q, a1)];
      if (p[0] > 0) tris.push([p0, q0, p1]);
      if (q[0] > 0) tris.push([p1, q0, q1]);
    }
  }
  return tris;
}

const circle = (r, n, start = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(start + (i / n) * TAU), r * Math.sin(start + (i / n) * TAU)]);
const shift = (tris, dx, dy, dz) => tris.map((t) => t.map(([x, y, z]) => [x + dx, y + dy, z + dz]));

/** A spur gear: teeth, a bore and a hub. */
function gear(teeth, radius, thickness, bore) {
  const n = teeth * 8;
  const outer = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU;
    const phase = (i % 8) / 8;
    const r =
      phase < 0.25 ? radius : phase < 0.4 ? radius - (2.2 * (phase - 0.25)) / 0.15 : phase < 0.75 ? radius - 2.2 : radius - (2.2 * (0.9 - phase)) / 0.15;
    return [Math.max(radius - 2.2, Math.min(radius, r)) * Math.cos(a), Math.max(radius - 2.2, Math.min(radius, r)) * Math.sin(a)];
  });
  return [...extrudeRing(outer, circle(bore, n), 0, thickness), ...extrudeRing(circle(bore + 4, n), circle(bore, n), thickness, thickness + 4)];
}

/** A rounded hexagonal storage bin with a floor. */
function hexBin(size, height, wall) {
  const hex = (r) => circle(r, 6, Math.PI / 6);
  return [...extrude(hex(size), 0, wall), ...extrudeRing(hex(size), hex(size - wall), wall, height)];
}

/** A cable clip: an open ring with a flat foot. */
function cableClip() {
  const tris = [];
  const n = 60;
  const r1 = 7;
  const r2 = 9.5;
  const start = -1.05;
  const end = Math.PI + 1.05;
  const arc = (r) =>
    Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(start + ((end - start) * i) / n), r * Math.sin(start + ((end - start) * i) / n) + 10]);
  const outline = [...arc(r2), ...arc(r1).reverse()];
  tris.push(...extrude(outline, 0, 8));
  tris.push(
    ...extrude(
      [
        [-14, 0],
        [14, 0],
        [14, 2.5],
        [-14, 2.5]
      ],
      0,
      8
    )
  );
  return tris;
}

/** A phone stand seen from the side: a base, a sloped back and a lip. */
function phoneStand() {
  const side = [
    [0, 0],
    [90, 0],
    [90, 4],
    [30, 4],
    [30, 14],
    [26, 14],
    [26, 6],
    [18, 6],
    [70, 80],
    [64, 84],
    [8, 8],
    [0, 8]
  ];
  return extrude(side, 0, 70).map((t) => t.map(([x, y, z]) => [x, z, y]));
}

/** A twisted hexagonal vase (print in vase mode). */
function spiralVase() {
  const profile = [[0, 0]];
  for (let z = 0; z <= 120; z += 4) profile.push([28 + 10 * Math.sin((z / 120) * Math.PI * 1.2) - z * 0.05, z]);
  profile.push([0, 120]);
  return lathe(profile, 120, 6, 0.012);
}

/** A plant pot with a rim and a drainage dish. */
function plantPot() {
  const pot = [
    [0, 6],
    [34, 6],
    [44, 70],
    [48, 70],
    [48, 76],
    [40, 76],
    [30.5, 9],
    [0, 9]
  ];
  const dish = [
    [0, 0],
    [42, 0],
    [44, 6],
    [41, 6],
    [40, 2],
    [0, 2]
  ];
  return [...lathe(pot, 96), ...lathe(dish, 96)];
}

/** A wall hook. */
function wallHook() {
  const outline = [
    [0, 0],
    [8, 0],
    [8, 50],
    [10, 56],
    [18, 58],
    [26, 54],
    [28, 44],
    [34, 44],
    [32, 58],
    [20, 66],
    [6, 62],
    [0, 52]
  ];
  return extrude(outline, 0, 14).map((t) => t.map(([x, y, z]) => [x, z, y]));
}

/** A coaster with grooves. */
function coaster() {
  const profile = [
    [0, 0],
    [50, 0],
    [50, 5]
  ];
  for (let r = 46; r > 6; r -= 6) profile.push([r, 5], [r - 0.2, 4], [r - 2.8, 4], [r - 3, 5]);
  profile.push([0, 5]);
  return lathe(profile, 120);
}

/** A star cookie cutter: a thin wall following a five-point star. */
function cookieCutter() {
  const star = (r1, r2) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i / 10) * TAU;
      const r = i % 2 ? r2 : r1;
      return [r * Math.cos(a), r * Math.sin(a)];
    });
  return [...extrudeRing(star(40, 17), star(38.8, 15.8), 0, 18), ...extrudeRing(star(43, 20), star(38.8, 15.8), 0, 2)];
}

/** A drawer knob with a screw hole. */
function drawerKnob() {
  const profile = [
    [2, 0],
    [9, 0],
    [8, 12],
    [16, 18],
    [17, 24],
    [12, 28],
    [0, 28],
    [0, 8],
    [2, 8]
  ];
  return lathe(profile, 96);
}

/** An L bracket with two screw slots. */
function bracket() {
  const l = [
    [0, 0],
    [40, 0],
    [40, 5],
    [5, 5],
    [5, 40],
    [0, 40]
  ];
  return extrude(l, 0, 20);
}

/** A spool holder: a turned hub with a flange. */
function spoolHolder() {
  const profile = [
    [11, 0],
    [36, 0],
    [36, 4],
    [28, 6],
    [27, 60],
    [24, 62],
    [11, 62]
  ];
  return lathe(profile, 120);
}

/** The demo library: folder → [file name, mesh, title, designer]. */
const MODELS = {
  Workshop: [
    ['gear-20t.stl', () => gear(20, 24, 8, 4), 'Spur gear 20T', 'Studio Bench'],
    ['l-bracket.stl', bracket, 'L bracket', 'Studio Bench'],
    ['spool-holder.stl', spoolHolder, 'Spool holder hub', 'Studio Bench'],
    ['wall-hook.stl', wallHook, 'Wall hook', 'Hookworks']
  ],
  Desk: [
    ['phone-stand.stl', phoneStand, 'Phone stand', 'Hookworks'],
    ['cable-clip.stl', cableClip, 'Cable clip', 'Hookworks'],
    ['hex-bin.stl', () => hexBin(40, 50, 2), 'Hex desk bin', 'Tidy Things']
  ],
  Home: [
    ['spiral-vase.stl', spiralVase, 'Spiral vase', 'Tidy Things'],
    ['plant-pot.stl', plantPot, 'Plant pot with dish', 'Green Shelf'],
    ['coaster.stl', coaster, 'Ripple coaster', 'Green Shelf'],
    ['drawer-knob.stl', drawerKnob, 'Drawer knob', 'Tidy Things'],
    ['cookie-cutter-star.stl', cookieCutter, 'Star cookie cutter', 'Green Shelf']
  ]
};

/**
 * A sliced two-color project of the hex bin, as OrcaSlicer saves one: the mesh, and in
 * Metadata/slice_info.config the filaments its plate uses (slot, material, color, grams), which
 * JusttPrint reads for Ready to print and the plugin's This project.
 */
function slicedProject() {
  const { zipSync, strToU8 } = require('fflate');
  const tris = hexBin(40, 50, 2);
  const vertices = [];
  const triangles = [];
  for (const t of tris) {
    const base = vertices.length;
    for (const [x, y, z] of t) vertices.push(`<vertex x="${x.toFixed(3)}" y="${y.toFixed(3)}" z="${z.toFixed(3)}"/>`);
    triangles.push(`<triangle v1="${base}" v2="${base + 1}" v3="${base + 2}"/>`);
  }
  const model = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
 <resources><object id="1" type="model"><mesh><vertices>${vertices.join('')}</vertices><triangles>${triangles.join('')}</triangles></mesh></object></resources>
 <build><item objectid="1"/></build>
</model>`;
  const sliceInfo = `<?xml version="1.0" encoding="UTF-8"?>
<config>
  <header><header_item key="X-BBL-Client-Type" value="slicer"/></header>
  <plate>
    <metadata key="index" value="1"/>
    <metadata key="prediction" value="5520"/>
    <metadata key="weight" value="46.80"/>
    <filament id="1" type="PLA" color="#00AE42" used_m="13.21" used_g="39.40"/>
    <filament id="2" type="PLA" color="#1B1B1D" used_m="2.48" used_g="7.40"/>
  </plate>
</config>`;
  return Buffer.from(
    zipSync({
      '[Content_Types].xml': strToU8(
        '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'
      ),
      '_rels/.rels': strToU8(
        '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'
      ),
      '3D/3dmodel.model': strToU8(model),
      'Metadata/slice_info.config': strToU8(sliceInfo)
    })
  );
}

/** Write the models into `library/<folder>/`; answers [{ filePath, title, designer, folder }]. */
function writeLibrary(library) {
  const out = [];
  for (const [folder, models] of Object.entries(MODELS)) {
    fs.mkdirSync(path.join(library, folder), { recursive: true });
    for (const [file, make, title, designer] of models) {
      const filePath = path.join(library, folder, file);
      fs.writeFileSync(filePath, stl(make()));
      out.push({ filePath, title, designer, folder });
    }
  }
  const project = path.join(library, 'Desk', 'hex-bin-two-color.3mf');
  fs.writeFileSync(project, slicedProject());
  out.push({ filePath: project, title: 'Hex desk bin, two colors', designer: 'Tidy Things', folder: 'Desk' });
  return out;
}

module.exports = { writeLibrary, MODELS, _internal: { stl, triangulate, extrude, lathe, shift } };
