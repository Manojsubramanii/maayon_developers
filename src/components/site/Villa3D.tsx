import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function Villa3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState(true);
  const [night, setNight] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const nightRef = useRef(true);

  // Keep the latest mode available to the animation loop.
  nightRef.current = night;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;

    /* ---------- SAFE WEBGL INITIALIZATION ---------- */

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: false,
      });
    } catch (error) {
      console.error("Villa3D WebGL initialization failed:", error);
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.outline = "none";

    mount.appendChild(renderer.domElement);

    /* ---------- SCENE / CAMERA ---------- */

    const scene = new THREE.Scene();

    // A larger near plane gives the depth buffer more precision (less flicker).
    const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 160);

    camera.position.set(14, 8, 26);

    /* ---------- ORBIT CONTROLS ---------- */

    const controls = new OrbitControls(camera, renderer.domElement);

    // Vertical swipes scroll the page on phones; sideways drags rotate the model.
    // (Set after OrbitControls, which would otherwise switch it to "none".)
    renderer.domElement.style.touchAction = "pan-y";

    controls.target.set(0, 2.2, -2);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;

    controls.enablePan = false;
    // Zoom is off: the mouse wheel keeps scrolling the page and the camera
    // can never be pushed into the walls.
    controls.enableZoom = false;

    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.minPolarAngle = 0.35;

    controls.rotateSpeed = 0.65;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 0.7;

    let resumeTimer: number | undefined;

    const onControlStart = () => {
      controls.autoRotate = false;

      window.clearTimeout(resumeTimer);
      setHint(false);
    };

    const onControlEnd = () => {
      if (reduceMotion) return;

      window.clearTimeout(resumeTimer);

      resumeTimer = window.setTimeout(() => {
        controls.autoRotate = true;
      }, 3500);
    };

    controls.addEventListener("start", onControlStart);
    controls.addEventListener("end", onControlEnd);

    /* ---------- LIGHTING ---------- */

    const hemi = new THREE.HemisphereLight(0xfff4e0, 0xb9a98c, 0.9);

    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe2b8, 2.4);

    sun.position.set(16, 22, 18);
    sun.castShadow = true;

    sun.shadow.mapSize.set(2048, 2048);

    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;

    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 70;

    // Stronger bias removes the striped "shadow acne" pattern.
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.05;

    scene.add(sun);

    /* ---------- MATERIALS ---------- */

    const std = (
      color: number,
      roughness = 0.92,
      extra: Partial<THREE.MeshStandardMaterialParameters> = {},
    ) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness: 0,
        ...extra,
      });

    const M = {
      cream: std(0xe6d8bf),
      creamLight: std(0xece1cc),

      taupe: std(0x8f877d),
      groove: std(0x6e675f),
      slate: std(0x6b6e76),

      slab: std(0x8c8b87),
      underside: std(0x3f3f43),

      wallBlue: std(0xa9b6c4),
      coping: std(0xf4f1ea, 0.7),

      gateDark: std(0x4c5564, 0.6, {
        metalness: 0.25,
      }),

      gateLight: std(0x8b9097, 0.6, {
        metalness: 0.25,
      }),

      white: std(0xf4f1ea, 0.6),

      glass: std(0x353b42, 0.15, {
        metalness: 0.4,
      }),

      door: std(0x5b2f29, 0.7),

      doorBar: std(0x2d2220, 0.6, {
        metalness: 0.3,
      }),

      floor: std(0x9b9288),
      yard: std(0xbfb4a2),
      road: std(0x6f6a64),
      roadLine: std(0xf1ece0, 0.8),
      sidewalk: std(0xbdb3a3),
      ground: std(0x9aa97a),
      step: std(0xa8a8a4),

      box: std(0xf0efe9, 0.5),

      /* Garden */
      trunk: std(0x6b4a33),
      palmTrunk: std(0x8a6a4a),
      leaf: std(0x4f7a3a, 0.95, { flatShading: true }),
      leafLight: std(0x6f9a45, 0.95, { flatShading: true }),
      palmLeaf: std(0x5d8a3c, 0.9, {
        flatShading: true,
        side: THREE.DoubleSide,
      }),
      coconut: std(0x6b5a2a),
      bush: std(0x3f6b34, 0.95, { flatShading: true }),
      flower: std(0xffffff, 0.7),
      soil: std(0x5a4231),
      pot: std(0xb5643c, 0.85),

      /* Street lights */
      pole: std(0x3a3d42, 0.5, { metalness: 0.5 }),

      light: new THREE.MeshStandardMaterial({
        color: 0xfff1c9,
        emissive: 0xffe9b0,
        emissiveIntensity: 1.6,
      }),

      lamp: new THREE.MeshStandardMaterial({
        color: 0xfff6e0,
        emissive: 0xffd9a0,
        emissiveIntensity: 0.2,
      }),
    };

    /* ---------- HOUSE GROUP ---------- */

    const villa = new THREE.Group();
    scene.add(villa);

    const box = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      material: THREE.Material,
      cast = true,
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;

      villa.add(mesh);

      return mesh;
    };

    const add = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      x: number,
      y: number,
      z: number,
      cast = true,
    ) => {
      const mesh = new THREE.Mesh(geometry, material);

      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;

      villa.add(mesh);

      return mesh;
    };

    const downlight = (x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20), M.light);

      mesh.position.set(x, y, z);
      villa.add(mesh);
    };

    /* ---------- GROUND, ROAD, SIDEWALKS ---------- */

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 0.2, 64), M.ground);

    disc.position.y = -0.1;
    disc.receiveShadow = true;

    scene.add(disc);

    // Road (z 4.9 → 12.9) with a dashed centre line
    box(40, 0.04, 8, 0, 0.01, 8.9, M.road, false);

    for (let x = -19; x <= 19; x += 2.2) {
      box(1.1, 0.01, 0.12, x, 0.035, 8.9, M.roadLine, false);
    }

    // Sidewalk in front of the compound wall, and one across the road
    box(40, 0.1, 1.15, 0, 0.05, 4.32, M.sidewalk, false);

    box(40, 0.1, 1.15, 0, 0.05, 13.48, M.sidewalk, false);

    // Paved front yard, inside the walls only
    box(15.1, 0.08, 3.45, 0.15, 0.04, 1.75, M.yard, false);

    /* ---------- LEFT BLOCK ---------- */

    const LX = -2.85;

    box(4.7, 4.0, 8.5, LX, 2.0, -4.25, M.taupe);

    // Grooves stand clear of the wall face (no flicker)
    [1.0, 1.65, 2.3, 2.95].forEach((y) => {
      box(4.68, 0.035, 0.03, LX, y, 0.015, M.groove, false);
    });

    box(4.72, 0.75, 0.04, LX, 0.375, 0.02, M.slate, false);

    box(4.72, 0.32, 0.04, LX, 3.84, 0.02, M.underside, false);

    /* Window */

    box(0.95, 1.35, 0.14, -1.95, 1.65, 0.07, M.white);

    box(0.72, 1.12, 0.05, -1.95, 1.65, 0.14, M.glass, false);

    box(2.3, 0.28, 0.8, -1.8, 2.55, 0.4, M.slab);

    /* Cantilever slab */

    // Overhangs 0.1 at the back so its back face never lines up with the walls
    box(5.8, 0.4, 9.5, -2.3, 4.2, -3.85, M.slab);

    // Dark soffit strip sits just below the slab, slightly narrower
    box(5.76, 0.03, 0.9, -2.3, 3.98, 0.45, M.underside, false);

    [-4.3, -2.3, -0.8].forEach((x) => {
      downlight(x, 3.95, 0.5);
    });

    /* Raised block */

    // Bottom at 4.36 so it sits flush on the parapet (no gap line)
    box(6.1, 0.99, 6.0, -0.25, 4.855, -5.2, M.cream);

    /* ---------- RIGHT BLOCK / CAR PORCH ---------- */

    box(5.8, 3.1, 5.3, 2.4, 1.55, -5.85, M.cream);

    box(0.6, 3.1, 3.2, 5.0, 1.55, -1.6, M.cream);

    box(5.5, 0.7, 0.4, 2.25, 2.75, -0.2, M.cream);

    box(5.2, 0.12, 3.2, 2.1, 0.06, -1.6, M.floor, false);

    /* Porch slab */

    box(6.5, 0.4, 9.5, 2.65, 3.3, -3.85, M.slab);

    box(6.46, 0.03, 0.9, 2.65, 3.08, 0.45, M.underside, false);

    [0.1, 1.7, 3.3, 4.9].forEach((x) => {
      downlight(x, 3.05, 0.5);
    });

    /* Parapet – kept just below the slab top so the two tops never overlap */

    box(5.8, 0.86, 8.2, 2.4, 3.93, -4.4, M.creamLight);

    box(1.9, 0.5, 0.06, 3.7, 4.0, -0.27, M.underside, false);

    /* ---------- DOOR ---------- */

    box(1.05, 2.1, 0.06, 0.4, 1.12, -3.17, M.door, false);

    for (let i = 0; i < 6; i++) {
      box(0.035, 1.9, 0.05, 0.02 + i * 0.15 + 0.12, 1.12, -3.13, M.doorBar, false);
    }

    box(1.05, 0.035, 0.05, 0.4, 1.55, -3.13, M.doorBar, false);

    /* Meter box and window */

    box(0.55, 0.75, 0.1, 2.1, 1.55, -3.15, M.box, false);

    box(0.9, 1.25, 0.08, 3.7, 1.35, -3.16, M.glass, false);

    /* ---------- COMPOUND WALL – ALL FOUR SIDES ---------- */

    const WZ = 3.6; // front wall line
    const BZ = -9.325; // back wall line
    const LW = -7.525; // left wall line
    const RW = 7.825; // right wall line
    const WH = 1.7; // wall height
    const WT = 0.25; // wall thickness

    const SIDE_LEN = WZ - BZ;
    const SIDE_Z = (WZ + BZ) / 2;

    // Wall with a white coping on top
    const wall = (w: number, d: number, x: number, z: number, material: THREE.Material) => {
      box(w, WH, d, x, WH / 2, z, material);

      box(w + (w > d ? 0 : 0.08), 0.08, d + (d > w ? 0 : 0.08), x, WH + 0.04, z, M.coping);
    };

    // Front: left panel (blue feature wall) and right panel
    wall(7.15, WT, -4.075, WZ, M.wallBlue);
    wall(1.65, WT, 7.125, WZ, M.creamLight);

    // Sides and back
    wall(WT, SIDE_LEN, LW, SIDE_Z, M.creamLight);
    wall(WT, SIDE_LEN, RW, SIDE_Z, M.creamLight);
    wall(RW - LW, WT, (LW + RW) / 2, BZ, M.creamLight);

    // Pillars at the four corners and both sides of the gate
    const pillar = (x: number, z: number, s = 0.46) => {
      box(s, WH + 0.3, s, x, (WH + 0.3) / 2, z, M.cream);
      box(s + 0.1, 0.1, s + 0.1, x, WH + 0.35, z, M.coping);
    };

    pillar(LW, WZ);
    pillar(RW, WZ);
    pillar(LW, BZ);
    pillar(RW, BZ);
    pillar(-0.45, WZ, 0.4);
    pillar(6.25, WZ, 0.4);
    pillar(LW, SIDE_Z, 0.36);
    pillar(RW, SIDE_Z, 0.36);
    pillar((LW + RW) / 2, BZ, 0.36);

    /* Gate slats (no shadows: thin slats cause shimmering) */

    const slats = (x0: number, x1: number, material: THREE.Material, gap: number) => {
      for (let x = x0 + 0.06; x < x1 - 0.03; x += gap) {
        box(0.06, WH - 0.2, 0.06, x, WH / 2, WZ, material, false);
      }

      box(x1 - x0, 0.1, 0.1, (x0 + x1) / 2, 0.1, WZ, material, false);

      box(x1 - x0, 0.1, 0.1, (x0 + x1) / 2, WH - 0.05, WZ, material, false);
    };

    slats(-0.25, 1.3, M.gateDark, 0.16);
    slats(1.35, 6.05, M.gateLight, 0.14);

    /* Steps */

    box(2.9, 0.45, 0.5, 0.75, 0.225, WZ + 0.65, M.step);

    box(2.9, 0.3, 0.5, 0.75, 0.15, WZ + 1.15, M.step);

    box(2.9, 0.15, 0.5, 0.75, 0.075, WZ + 1.65, M.step);

    /* ---------- TREES ---------- */

    const roundTree = (x: number, z: number, s = 1) => {
      add(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 1.7 * s, 7), M.trunk, x, 0.85 * s, z);

      add(new THREE.IcosahedronGeometry(1.15 * s, 1), M.leaf, x, 2.35 * s, z);

      add(
        new THREE.IcosahedronGeometry(0.8 * s, 1),
        M.leafLight,
        x + 0.5 * s,
        2.95 * s,
        z + 0.25 * s,
      );

      add(new THREE.IcosahedronGeometry(0.7 * s, 1), M.leaf, x - 0.55 * s, 2.7 * s, z - 0.3 * s);
    };

    const coneTree = (x: number, z: number, s = 1) => {
      add(new THREE.CylinderGeometry(0.1 * s, 0.14 * s, 1.0 * s, 6), M.trunk, x, 0.5 * s, z);

      add(new THREE.ConeGeometry(0.9 * s, 1.8 * s, 8), M.leaf, x, 1.75 * s, z);

      add(new THREE.ConeGeometry(0.65 * s, 1.4 * s, 8), M.leafLight, x, 2.6 * s, z);
    };

    const leafGeo = new THREE.BoxGeometry(1.9, 0.03, 0.34);
    leafGeo.translate(0.95, 0, 0);

    const palm = (x: number, z: number, s = 1, lean = 0.25) => {
      // Slightly leaning trunk made of short segments
      const segs = 6;
      const segH = 0.85 * s;
      let px = x;
      let py = 0;

      for (let i = 0; i < segs; i++) {
        const seg = add(
          new THREE.CylinderGeometry(0.11 * s, 0.14 * s, segH, 7),
          M.palmTrunk,
          px,
          py + segH / 2,
          z,
        );

        seg.rotation.z = -lean * (i / segs) * 0.3;
        px += Math.sin(lean * (i / segs) * 0.3) * segH;
        py += segH * 0.98;
      }

      // Crown of drooping leaves
      for (let i = 0; i < 8; i++) {
        const leaf = new THREE.Mesh(leafGeo, M.palmLeaf);

        leaf.position.set(px, py, z);
        leaf.rotation.set(0, (i / 8) * Math.PI * 2, -0.5 - (i % 2) * 0.2);
        leaf.scale.setScalar(s);
        leaf.castShadow = true;

        villa.add(leaf);
      }

      // Coconuts
      [0, 2.1, 4.2].forEach((a) => {
        add(
          new THREE.SphereGeometry(0.12 * s, 8, 6),
          M.coconut,
          px + Math.cos(a) * 0.16 * s,
          py - 0.12 * s,
          z + Math.sin(a) * 0.16 * s,
        );
      });
    };

    // Outside the compound
    palm(-9.4, 2.2, 1, 0.5);
    palm(10.0, 2.6, 1.05, -0.5);
    palm(-1.5, -11.6, 0.95, 0.3);

    roundTree(-10.6, -2.2, 1.1);
    roundTree(-11.2, -7.6, 1.25);
    roundTree(11.0, -1.8, 1.15);
    roundTree(11.6, -7.2, 1.3);
    roundTree(-5.5, -12.4, 1.15);
    roundTree(5.2, -12.6, 1.2);

    coneTree(-13.2, 1.0, 1.1);
    coneTree(13.4, 0.8, 1.15);
    coneTree(9.4, -11.6, 1.0);
    coneTree(-9.6, -11.4, 1.05);

    // Small trees in the side gardens inside the wall
    coneTree(-6.4, -6.6, 0.75);
    coneTree(6.85, -6.8, 0.75);

    /* ---------- FLOWER BEDS & POTS (instanced = light on phones) ---------- */

    const bushMats: THREE.Matrix4[] = [];
    const flowerMats: THREE.Matrix4[] = [];
    const flowerCols: THREE.Color[] = [];

    const petals = [
      0xe2557a, // pink
      0xd8343a, // red
      0xf2c230, // yellow
      0xfaf6ee, // white
      0xf08a3c, // marigold
      0xb05bc6, // violet
    ].map((h) => new THREE.Color(h));

    const tmp = new THREE.Object3D();

    // Fixed seed so the garden looks the same every time
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const bush = (x: number, y: number, z: number, r: number) => {
      tmp.position.set(x, y, z);
      tmp.rotation.set(rnd() * 3, rnd() * 3, 0);
      tmp.scale.set(r, r * 0.8, r);
      tmp.updateMatrix();
      bushMats.push(tmp.matrix.clone());

      const col = petals[Math.floor(rnd() * petals.length)]!;
      const n = 4 + Math.floor(rnd() * 3);

      for (let i = 0; i < n; i++) {
        const a = rnd() * Math.PI * 2;
        const up = 0.35 + rnd() * 0.6;
        const side = Math.sqrt(1 - up * up);

        tmp.position.set(x + Math.cos(a) * side * r, y + up * r * 0.8, z + Math.sin(a) * side * r);
        tmp.rotation.set(0, 0, 0);
        tmp.scale.setScalar(0.8 + rnd() * 0.5);
        tmp.updateMatrix();

        flowerMats.push(tmp.matrix.clone());
        flowerCols.push(rnd() < 0.8 ? col : petals[Math.floor(rnd() * petals.length)]!);
      }
    };

    const bed = (x0: number, x1: number, z0: number, z1: number, base: number) => {
      const w = x1 - x0;
      const d = z1 - z0;

      box(w, 0.12, d, (x0 + x1) / 2, base + 0.06, (z0 + z1) / 2, M.soil, false);

      for (let x = x0 + 0.25; x < x1 - 0.1; x += 0.42) {
        bush(
          x + (rnd() - 0.5) * 0.1,
          base + 0.22,
          (z0 + z1) / 2 + (rnd() - 0.5) * d * 0.3,
          0.2 + rnd() * 0.08,
        );
      }
    };

    // Inside the front wall
    bed(-7.25, -0.8, 3.02, 3.42, 0.08);
    bed(6.5, 7.6, 3.02, 3.42, 0.08);

    // Outside the front wall, on the sidewalk
    bed(-7.3, -1.1, 3.76, 4.12, 0.1);
    bed(6.55, 7.7, 3.76, 4.12, 0.1);

    // Along the side gardens
    bed(-7.3, -5.35, -2.6, -2.25, 0);
    bed(6.0, 7.6, -2.6, -2.25, 0);

    // Pots in the front yard
    [
      [-4.7, 0.55],
      [-0.95, 0.55],
      [5.75, 0.6],
    ].forEach(([x, z]) => {
      add(new THREE.CylinderGeometry(0.26, 0.18, 0.45, 12), M.pot, x!, 0.08 + 0.225, z!);

      bush(x!, 0.08 + 0.62, z!, 0.28);
    });

    const bushMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 1),
      M.bush,
      bushMats.length,
    );

    bushMats.forEach((m, i) => bushMesh.setMatrixAt(i, m));
    bushMesh.frustumCulled = false;
    bushMesh.castShadow = true;
    bushMesh.receiveShadow = true;
    villa.add(bushMesh);

    const flowerMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.06, 0),
      M.flower,
      flowerMats.length,
    );

    flowerMats.forEach((m, i) => {
      flowerMesh.setMatrixAt(i, m);
      flowerMesh.setColorAt(i, flowerCols[i]!);
    });

    flowerMesh.frustumCulled = false;
    villa.add(flowerMesh);

    /* ---------- STREET LIGHTS ---------- */

    const lampLights: THREE.PointLight[] = [];

    const streetLight = (x: number, z: number, dir: 1 | -1, withLight: boolean) => {
      add(new THREE.CylinderGeometry(0.12, 0.16, 0.3, 10), M.pole, x, 0.25, z);

      add(new THREE.CylinderGeometry(0.05, 0.07, 4.1, 10), M.pole, x, 2.15, z);

      box(0.06, 0.06, 1.1, x, 4.15, z + dir * 0.55, M.pole);
      box(0.28, 0.12, 0.55, x, 4.12, z + dir * 1.1, M.pole);
      box(0.22, 0.03, 0.44, x, 4.045, z + dir * 1.1, M.lamp, false);

      if (withLight) {
        const light = new THREE.PointLight(0xffd29a, 0, 13, 2);

        light.position.set(x, 3.8, z + dir * 1.1);
        scene.add(light);
        lampLights.push(light);
      }
    };

    // House side of the road (with real light), far side (glow only)
    streetLight(-12.5, 4.55, 1, true);
    streetLight(-3.6, 4.55, 1, true);
    streetLight(9.2, 4.55, 1, true);
    streetLight(17.5, 4.55, 1, false);

    streetLight(-8.0, 13.25, -1, false);
    streetLight(4.0, 13.25, -1, false);
    streetLight(14.5, 13.25, -1, false);

    /* ---------- DECORATIVE STRING LIGHTS ---------- */

    const bulbPos: number[] = [];
    const bulbCol: number[] = [];
    const bulbPhase: number[] = [];
    const bulbSize: number[] = [];

    const palette = [0xfff1c9, 0xffc766, 0xfff1c9, 0xffa94d].map((h) => new THREE.Color(h));

    let k = 0;

    const string = (
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
      step: number,
      sag = 0,
    ) => {
      const len = Math.hypot(bx - ax, by - ay, bz - az);

      const n = Math.max(2, Math.round(len / step));

      for (let i = 0; i <= n; i++) {
        const t = i / n;

        const c = palette[k++ % palette.length]!;

        bulbPos.push(
          ax + (bx - ax) * t,
          ay + (by - ay) * t - Math.sin(t * Math.PI) * sag,
          az + (bz - az) * t,
        );

        bulbCol.push(c.r, c.g, c.b);
        bulbPhase.push(Math.random());
        bulbSize.push(0.75 + Math.random() * 0.45);
      }
    };

    /* Roof edges */

    string(-5.15, 4.05, 0.93, 0.5, 4.05, 0.93, 0.34);

    string(-5.25, 4.05, 0.9, -5.25, 4.05, -8.4, 0.5);

    string(-0.5, 3.15, 0.93, 5.85, 3.15, 0.93, 0.34);

    string(5.95, 3.15, 0.9, 5.95, 3.15, -8.4, 0.5);

    /* Raised block and parapet */

    string(-3.25, 5.38, -2.17, 2.75, 5.38, -2.17, 0.4);

    string(-0.45, 4.43, -0.27, 5.25, 4.43, -0.27, 0.36);

    /* Porch fascia */

    string(-0.3, 2.35, 0.02, 4.7, 2.35, 0.02, 0.3, 0.35);

    string(4.68, 2.35, 0.03, 4.68, 0.25, 0.03, 0.3);

    /* Compound walls (all four sides) and gate – just above the coping */

    const CY = WH + 0.16;

    string(-0.2, WH + 0.06, WZ + 0.12, 6.0, WH + 0.06, WZ + 0.12, 0.3);

    string(-7.2, CY, WZ + 0.2, -0.75, CY, WZ + 0.2, 0.34, 0.1);

    string(6.55, CY, WZ + 0.2, 7.55, CY, WZ + 0.2, 0.34);

    string(LW, CY, WZ - 0.35, LW, CY, BZ + 0.35, 0.6);

    string(RW, CY, WZ - 0.35, RW, CY, BZ + 0.35, 0.6);

    string(LW + 0.35, CY, BZ, RW - 0.35, CY, BZ, 0.6);

    /* Steps and window */

    string(-2.5, 0.35, 0.12, -1.4, 0.35, 0.12, 0.3);

    string(-2.45, 2.35, 0.16, -1.45, 2.35, 0.16, 0.25);

    /* ---------- BULB GEOMETRY ---------- */

    const bulbGeo = new THREE.BufferGeometry();

    bulbGeo.setAttribute("position", new THREE.Float32BufferAttribute(bulbPos, 3));

    bulbGeo.setAttribute("aColor", new THREE.Float32BufferAttribute(bulbCol, 3));

    bulbGeo.setAttribute("aPhase", new THREE.Float32BufferAttribute(bulbPhase, 1));

    bulbGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(bulbSize, 1));

    const bulbMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,

      uniforms: {
        uTime: { value: 0 },

        uSpeed: {
          value: reduceMotion ? 0 : 1,
        },

        uPx: {
          value: renderer.getPixelRatio(),
        },

        uStrength: {
          value: 1,
        },
      },

      vertexShader: `
        attribute vec3 aColor;
        attribute float aPhase;
        attribute float aSize;

        uniform float uTime;
        uniform float uSpeed;
        uniform float uPx;

        varying vec3 vColor;
        varying float vTw;

        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);

          float rate = 1.4 + fract(aPhase * 13.0) * 2.8;

          float tw = 0.5 + 0.5 *
            sin(uTime * uSpeed * rate + aPhase * 6.2831);

          vTw = 0.2 + 0.8 * tw * tw;
          vColor = aColor;

          // Capped so bulbs never turn into big blobs up close
          gl_PointSize = min(
            aSize * uPx *
            (0.65 + 0.75 * vTw) *
            (330.0 / max(1.0, -mv.z)),
            22.0 * uPx
          );

          gl_Position = projectionMatrix * mv;
        }
      `,

      fragmentShader: `
        uniform float uStrength;

        varying vec3 vColor;
        varying float vTw;

        void main() {
          float d = length(gl_PointCoord - 0.5);

          float glow = pow(
            1.0 - smoothstep(0.0, 0.5, d),
            2.2
          );

          float core =
            1.0 - smoothstep(0.0, 0.12, d);

          gl_FragColor = vec4(
            vColor * (0.9 + 0.8 * core),
            (glow + core) * vTw * uStrength
          );
        }
      `,
    });

    const bulbs = new THREE.Points(bulbGeo, bulbMat);

    bulbs.frustumCulled = false;
    scene.add(bulbs);

    /* ---------- NIGHT LIGHT POOLS ---------- */

    const pointLights = [
      { p: [2.2, 2.3, -1.2], i: 34, d: 11 },
      { p: [0.8, 1.6, 5.0], i: 26, d: 10 },
      { p: [-2.0, 2.2, 1.6], i: 22, d: 9 },
      { p: [-3.5, 4.8, 1.8], i: 16, d: 9 },
    ].map(({ p, i, d }) => {
      const light = new THREE.PointLight(0xffb870, 0, d, 2);

      light.position.set(p[0]!, p[1]!, p[2]!);

      scene.add(light);

      return {
        light,
        intensity: i,
      };
    });

    /* ---------- DAY / NIGHT SETTINGS ---------- */

    const dayHemiSky = new THREE.Color(0xfff4e0);
    const nightHemiSky = new THREE.Color(0x5a6590);

    const daySun = new THREE.Color(0xffe2b8);
    const nightSun = new THREE.Color(0xff9d5c);

    const clock = new THREE.Clock();

    let f = nightRef.current ? 1 : 0;

    const applyMode = () => {
      hemi.intensity = THREE.MathUtils.lerp(0.9, 0.42, f);

      hemi.color.lerpColors(dayHemiSky, nightHemiSky, f);

      sun.intensity = THREE.MathUtils.lerp(2.4, 0.7, f);

      sun.color.lerpColors(daySun, nightSun, f);

      renderer.toneMappingExposure = THREE.MathUtils.lerp(1.05, 1.25, f);

      pointLights.forEach(({ light, intensity }) => {
        light.intensity = intensity * f;
      });

      lampLights.forEach((light) => {
        light.intensity = 22 * f;
      });

      M.light.emissiveIntensity = THREE.MathUtils.lerp(1.6, 3.4, f);

      M.lamp.emissiveIntensity = THREE.MathUtils.lerp(0.2, 4.0, f);

      M.glass.emissive.set(0xffbf66);
      M.glass.emissiveIntensity = 1.5 * f;

      bulbMat.uniforms["uStrength"]!.value = THREE.MathUtils.lerp(0.75, 1.25, f);
    };

    applyMode();

    /* ---------- RESPONSIVE CAMERA ---------- */

    // The camera is only re-placed when the screen shape really changes
    // (phone / tablet / desktop), not on every small resize such as the
    // phone address bar hiding while scrolling – that caused the jumps.
    let layout = -1;

    const resize = () => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);

      const aspect = w / h;

      renderer.setSize(w, h, false);

      camera.aspect = aspect;

      const next = aspect < 0.65 ? 0 : aspect < 1 ? 1 : 2;

      if (next !== layout && w > 1 && h > 1) {
        layout = next;

        if (next === 0) {
          camera.fov = 58;
          camera.position.set(17, 10, 32);
        } else if (next === 1) {
          camera.fov = 50;
          camera.position.set(16, 9, 29);
        } else {
          camera.fov = 36;
          camera.position.set(14, 8, 26);
        }

        // Lock the distance so it stays the same while rotating
        const dist = camera.position.distanceTo(controls.target);
        controls.minDistance = dist;
        controls.maxDistance = dist;
        controls.update();
      }

      camera.updateProjectionMatrix();

      const uPx = bulbMat.uniforms["uPx"];
      if (uPx) {
        uPx.value = renderer.getPixelRatio();
      }
    };

    resize();

    /* ---------- RESIZE OBSERVER WITH FALLBACK ---------- */

    let ro: ResizeObserver | undefined;

    if (typeof window.ResizeObserver === "function") {
      ro = new window.ResizeObserver(resize);
      ro.observe(mount);
    } else {
      window.addEventListener("resize", resize);
    }

    /* ---------- VISIBILITY OBSERVER ---------- */

    let visible = true;

    let io: IntersectionObserver | undefined;

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          visible = !!entry?.isIntersecting;
        },
        { threshold: 0 },
      );

      io.observe(mount);
    }

    /* ---------- WEBGL CONTEXT RECOVERY ---------- */

    let contextLost = false;

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
    };

    const onContextRestored = () => {
      contextLost = false;
      resize();
    };

    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    /* ---------- ANIMATION LOOP ---------- */

    let raf = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;

      raf = requestAnimationFrame(tick);

      if (!visible || contextLost) return;

      const delta = Math.min(clock.getDelta(), 0.05);

      bulbMat.uniforms["uTime"]!.value = clock.elapsedTime;

      const target = nightRef.current ? 1 : 0;

      if (Math.abs(target - f) > 0.001) {
        // Frame-rate independent smooth transition.
        const blend = 1 - Math.exp(-4.2 * delta);

        f += (target - f) * blend;

        if (Math.abs(target - f) < 0.001) {
          f = target;
        }

        applyMode();
      }

      controls.update();

      renderer.render(scene, camera);
    };

    tick();

    /* ---------- CLEANUP ---------- */

    return () => {
      disposed = true;

      cancelAnimationFrame(raf);

      window.clearTimeout(resumeTimer);

      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener("resize", resize);
      }

      io?.disconnect();

      controls.removeEventListener("start", onControlStart);

      controls.removeEventListener("end", onControlEnd);

      controls.dispose();

      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
        }
      });

      bushMesh.dispose();
      flowerMesh.dispose();

      bulbGeo.dispose();
      bulbMat.dispose();

      Object.values(M).forEach((material) => {
        material.dispose();
      });

      renderer.dispose();

      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  /* ---------- WEBGL FALLBACK ---------- */

  if (webglError) {
    return (
      <div className="flex h-full min-h-[300px] w-full items-center justify-center bg-[#eee9df] p-6 text-center text-[#56312f]">
        <p className="text-sm">
          3D preview is unavailable on this device or browser. Please try an updated browser with
          WebGL support.
        </p>
      </div>
    );
  }

  /* ---------- UI ---------- */

  return (
    <div ref={mountRef} className="relative h-full min-h-[300px] w-full overflow-hidden">
      {/* DAY / NIGHT SWITCH */}

      <div className="absolute right-3 top-3 z-10 flex overflow-hidden shadow-lg">
        {(
          [
            ["Day", false],
            ["Night", true],
          ] as const
        ).map(([label, value]) => (
          <button
            key={label}
            type="button"
            onClick={() => setNight(value)}
            aria-pressed={night === value}
            className={`px-4 py-2 text-[0.65rem] uppercase tracking-[0.25em] transition-colors duration-300 ${
              night === value ? "bg-maroon text-ivory" : "bg-ivory/85 text-maroon hover:bg-ivory"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ROTATION HINT */}

      {hint && (
        <span className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap bg-ivory/85 px-4 py-2 text-[0.65rem] uppercase tracking-[0.25em] text-maroon shadow-lg">
          Drag to rotate
        </span>
      )}
    </div>
  );
}
