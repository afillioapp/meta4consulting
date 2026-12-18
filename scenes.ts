import * as G from "three";
const cyan = 0xafed25,
  dark = 0x012a23,
  white = 0xf9efdb,
  highlight = 0xffffff;
export function model(i: number) {
  const group = new G.Group();
  function add(geometry, x, y, z, tint = cyan) {
    const mesh = new G.Mesh(
      geometry,
      new G.MeshStandardMaterial({ color: tint, roughness: 0.5 }),
    );
    mesh.position.set(x, y, z);
    mesh.add(
      new G.LineSegments(
        new G.EdgesGeometry(geometry, 25),
        new G.LineBasicMaterial({
          color: 0xafed25,
          transparent: true,
          opacity: 0.45,
        }),
      ),
    );
    group.add(mesh);
    return mesh;
  }
  const block = (x, y, z, w, h, d, c) =>
    add(new G.BoxGeometry(w, h, d), x, y, z, c);
  const disk = (x, y, z, r, h, c) =>
    add(new G.CylinderGeometry(r, r, h, 48), x, y, z, c);
  function link(a, b, c = white, r = 0.032) {
    const start = new G.Vector3(...a),
      end = new G.Vector3(...b),
      v = end.clone().sub(start);
    const m = add(
      new G.CylinderGeometry(r, r, v.length(), 10),
      ...start.lerp(end, 0.5).toArray(),
      c,
    );
    m.quaternion.setFromUnitVectors(new G.Vector3(0, 1, 0), v.normalize());
  }
  if (i === 6) {
    // Digital strategy: three connected planes, each with its own route.
    for (const x of [-1.6, 1.6])
      for (const z of [-1.6, 1.6]) {
        link([x, -1.28, z], [x, 1.34, z], cyan, 0.022);
        disk(x, 1.36, z, 0.085, 0.09, white);
      }
    for (let level = -1; level <= 1; level++) {
      const y = level * 1.25;
      block(0, y, 0, 4.14, 0.15, 4.14, level === 0 ? cyan : dark);
      for (let k = -3; k <= 3; k++) {
        block(k * 0.5, y + 0.08, 0, 0.012, 0.008, 4, level === 0 ? dark : cyan);
        block(0, y + 0.08, k * 0.5, 4, 0.008, 0.012, level === 0 ? dark : cyan);
      }
      const route = [
        [-1.5, 1],
        [0, 1],
        [0, -1],
        [1.5, -1],
      ];
      route.forEach(([x, z], n) => {
        disk(x, y + 0.14, z, 0.16, 0.11, white);
        if (n)
          link(
            [route[n - 1][0], y + 0.12, route[n - 1][1]],
            [x, y + 0.12, z],
            white,
          );
      });
    }
    block(0, 1.77, 0, 0.84, 0.84, 0.84, cyan);
  } else if (i === 7) {
    // Three incoming process lanes converge into one.
    for (let k = -1; k <= 1; k++) {
      const z = k * 1.75;
      link([-3, 0, z], [-1.4, 0, z], cyan, 0.06);
      link([-1.4, 0, z], [0, 0, 0], cyan, 0.06);
      for (const x of [-3, -1.4]) {
        disk(x, 0, z, 0.5, 0.2, dark);
        block(x, 0.4, z, 0.6, 0.6, 0.6, white);
      }
    }
    link([0, 0, 0], [3.1, 0, 0], white, 0.055);
    for (let k = 0; k < 3; k++)
      disk(0, k * 0.28, 0, 0.8 - k * 0.1, 0.22, k === 1 ? white : cyan);
    for (let x of [1.65, 3.1]) block(x, 0.28, 0, 0.86, 0.86, 0.86, cyan);
  } else if (i === 8) {
    // System selection: a chosen module lifts out of a comparison grid.
    for (let x = -1; x <= 1; x++)
      for (let z = -1; z <= 1; z++) {
        const picked = x === 0 && z === 0;
        block(x * 1.75, 0, z * 1.75, 1.58, 0.22, 1.58, picked ? cyan : dark);
        block(
          x * 1.75,
          picked ? 2.2 : 0.49,
          z * 1.75,
          1.26,
          picked ? 1.26 : 0.72,
          1.26,
          picked ? cyan : white,
        );
        if (picked)
          for (let a of [-0.61, 0.61])
            for (let b of [-0.61, 0.61])
              link([a, 0, b], [a, 1.6, b], cyan, 0.018);
      }
  } else if (i === 0) {
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3,
        x = 3 * Math.cos(a),
        z = 2.45 * Math.sin(a);
      link([0, 0, 0], [x, 0, z]);
      disk(x, 0, z, 0.53, 0.24, dark);
      block(x, 0.39, z, 0.61, 0.56, 0.61, n % 2 ? cyan : white);
    }
    for (let n = 0; n < 3; n++)
      block(0, n * 0.4, 0, 1.65, 0.26, 1.65, n === 2 ? white : dark);
  } else if (i === 1) {
    for (let n = -3; n <= 3; n++) {
      if (n === 0) continue;
      block(
        n * 1.12,
        0,
        0,
        1,
        0.32,
        1.55,
        Math.abs(n) === 1 ? highlight : cyan,
      );
      block(n * 1.12, -0.62, 0, 0.56, 0.92, 1, dark);
    }
    for (let k = 0; k < 6; k++)
      block(0, 1.55, k * 0.26 - 0.65, 0.92, 0.055, 0.1, highlight);
    for (let x of [-0.44, 0.44])
      link([x, 0.15, 0], [x, 1.54, 0], highlight, 0.018);
  } else if (i === 2) {
    for (let n = -1; n <= 1; n++) {
      block(n * 2, 0, 0, 1.78, 0.2, 3.6, n === 0 ? cyan : dark);
      for (let k = 0; k < 3; k++) {
        let h = [
          [1.6, 0.5, 0.9],
          [1.6, 1.9, 1.5],
          [0.55, 1.3, 0.7],
        ][n + 1][k];
        block(
          n * 2 - 0.49,
          h / 2 + 0.1,
          k - 1,
          0.29,
          h,
          0.45,
          n === 0 ? white : cyan,
        );
        block(n * 2 + 0.25, 0.13, k - 1, 0.68, 0.04, 0.1, white);
      }
    }
  } else if (i === 3) {
    for (let n = -1; n <= 1; n++) {
      const x = n * 2.35;
      disk(x, 0, 0, 1, 0.28, dark);
      const ring = add(
        new G.TorusGeometry(0.81, 0.105, 12, 64),
        x,
        1.28,
        0,
        n === 1 ? highlight : cyan,
      );
      ring.rotation.y = 0.42;
      if (n === 1) {
        block(x, 1.42, 0, 0.11, 0.53, 0.11, highlight);
        disk(x, 0.91, 0, 0.09, 0.14, highlight);
      } else {
        link([x - 0.36, 1.3, 0], [x - 0.09, 1, 0], white, 0.07);
        link([x - 0.09, 1, 0], [x + 0.42, 1.59, 0], white, 0.07);
      }
    }
  } else if (i === 4) {
    let last;
    for (let n = 0; n < 6; n++) {
      let x = n * 1.08 - 2.7,
        h = [0.4, 0.65, 1.23, 1.49, 2.5, 3.1][n],
        pt = [x, h + 0.54, 0];
      block(x, h / 2, 0, 0.78, h, 1, n < 3 ? dark : cyan);
      add(new G.SphereGeometry(0.104), ...pt, highlight);
      if (last) link(last, pt, highlight);
      last = pt;
    }
    link([-3.34, 1.7, 0.6], [3.34, 1.7, 0.6], white, 0.018);
  } else {
    for (let n = 0; n < 5; n++) {
      const x = n * 1.28 - 2.56,
        z = 1.6 - n * 0.8,
        h = 0.24 + n * 0.42;
      block(x, h / 2, z, 1.23, h, 1.86, n === 4 ? cyan : dark);
      disk(x, h + 0.035, z, 0.22, 0.07, white);
      if (n) link([x - 1.28, h - 0.36, z + 0.8], [x, h + 0.06, z]);
    }
    link([2.56, 2, -1.6], [2.56, 3.6, -1.6]);
    block(3.04, 3.24, -1.6, 0.96, 0.64, 0.05, highlight);
  }
  return group;
}
export async function mount(el: HTMLElement) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  const renderer = gl
    ? new G.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
    : new (await import("three/addons/renderers/SVGRenderer.js")).SVGRenderer();
  if (!gl) renderer.setClearColor(0x012a23, 1);
  else renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new G.Scene(),
    camera = new G.OrthographicCamera(-5, 5, 3, -3, 0.1, 100);
  const sun = new G.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-4, 8, 5);
  scene.add(sun, new G.HemisphereLight(0xffffff, 0xafed25, 1.85));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let obj,
    frame = 0,
    turn = 0,
    scale = 1;
  const draw = () => {
    if (!obj) return;
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    const ratio = w / h;
    camera.left = -ratio * 3;
    camera.right = ratio * 3;
    camera.zoom = Math.min(1, ratio / 1.65);
    camera.updateProjectionMatrix();
    camera.position.set(5 + turn, 6, 11);
    camera.lookAt(0, 0, 0);
    obj.scale.setScalar(scale);
    renderer.render(scene, camera);
  };
  const size = new ResizeObserver(() => {
    renderer.setSize(el.clientWidth, el.clientHeight);
    draw();
  });
  size.observe(el);
  renderer.setSize(el.clientWidth, el.clientHeight);
  el.replaceChildren(renderer.domElement);
  function clear() {
    cancelAnimationFrame(frame);
    if (obj) {
      scene.remove(obj);
      obj.traverse((m) => {
        m.geometry?.dispose();
        m.material?.dispose();
      });
    }
  }
  function move(e) {
    if (!reduce && gl) {
      turn =
        ((e.clientX - el.getBoundingClientRect().left) / el.clientWidth - 0.5) *
        4;
      draw();
    }
  }
  el.addEventListener("pointermove", move);
  return {
    show(i) {
      clear();
      obj = model(i);
      const center = new G.Box3().setFromObject(obj).getCenter(new G.Vector3());
      obj.children.forEach((m) => m.position.sub(center));
      scene.add(obj);
      const home = obj.children.map((m) => m.position.clone());
      const start = performance.now();
      function animate() {
        const t =
          reduce || !gl
            ? 1
            : Math.min(1, (performance.now() - start) / (i >= 6 ? 1250 : 550));
        if (i >= 6)
          obj.children.forEach((m, j) => {
            const p = home[j];
            m.position.copy(p);
            const delay = Math.min(0.55, Math.max(0, (p.x + 4) * 0.07));
            if (i === 6) m.position.y *= 1 - 0.78 * (1 - t) ** 3;
            if (i === 7)
              m.position.y +=
                1.6 * (1 - Math.max(0, (t - delay) / (1 - delay))) ** 3;
            if (i === 8 && p.y > 0.5) m.position.y -= 1.45 * (1 - t) ** 3;
          });
        scale = 1 - 0.13 * (1 - t) ** 3;
        obj.rotation.y = -0.44 * (1 - t) ** 3;
        draw();
        if (t < 1) frame = requestAnimationFrame(animate);
      }
      animate();
    },
    dispose() {
      clear();
      size.disconnect();
      el.removeEventListener("pointermove", move);
      renderer.dispose?.();
      el.replaceChildren();
    },
  };
}
