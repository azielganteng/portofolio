/* ==========================================================================
   AZIEL.DEV — FULL 3D NIGHT DISTRICT SCROLLYTELLING ENGINE (world3d.js v5.1)
   Inspired by @santriman.id continuous scroll-synced 3D camera journey.
   Primary: Three.js WebGL (with safe fallback config).
   Fallback: Real-time 3D-Projected Canvas Diorama Engine (zero blank screens
   even on devices/browsers without WebGL hardware acceleration).
========================================================================== */
(() => {
  "use strict";

  const canvas = document.getElementById("world3dCanvas");
  if (!canvas) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hudTextEl = document.getElementById("chapterHudText");

  const chapterMeta = [
    { t: 0.0, label: "01 · STUDIO AZIEL" },
    { t: 0.2, label: "02 · HUMMA TEKNOLOGI HQ" },
    { t: 0.4, label: "03 · SPORTFIELD 3D ARENA" },
    { t: 0.6, label: "04 · TODO REST API GATEWAY" },
    { t: 0.8, label: "05 · TECH STACK & AWARDS" },
    { t: 1.0, label: "06 · PLAZA KONTAK" },
  ];

  const getScrollProgress = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
    return Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  };

  let targetT = getScrollProgress();
  let currentT = targetT;
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let lastHudLabel = "";

  const updateHud = (t) => {
    if (!hudTextEl) return;
    let closest = chapterMeta[0];
    let best = 99;
    for (const item of chapterMeta) {
      const dist = Math.abs(t - item.t);
      if (dist < best) {
        best = dist;
        closest = item;
      }
    }
    if (closest.label !== lastHudLabel) {
      lastHudLabel = closest.label;
      hudTextEl.textContent = closest.label;
    }
  };

  window.addEventListener("scroll", () => {
    targetT = getScrollProgress();
    updateHud(targetT);
  }, { passive: true });

  window.addEventListener("mousemove", (e) => {
    targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    targetMouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  }, { passive: true });

  updateHud(targetT);

  // =========================================================================
  // TRY THREE.JS WEBGL (Progressive fallback options)
  // =========================================================================
  const createSafeRenderer = () => {
    if (typeof window.THREE === "undefined") return null;
    const attempts = [
      { canvas, antialias: true, alpha: false, powerPreference: "default" },
      { canvas, antialias: false, alpha: false, failIfMajorPerformanceCaveat: false },
    ];
    for (const opts of attempts) {
      try {
        const r = new window.THREE.WebGLRenderer(opts);
        return { renderer: r, shadows: opts.antialias };
      } catch (_err) {
        // try next fallback
      }
    }
    return null;
  };

  const webglSetup = createSafeRenderer();

  if (webglSetup) {
    initThreeWebGL(webglSetup.renderer, webglSetup.shadows);
  } else {
    initProjectedCanvas3D();
  }

  // =========================================================================
  // MODE A: THREE.JS FULL WEBGL 3D NIGHT DISTRICT
  // =========================================================================
  function initThreeWebGL(renderer, enableShadows) {
    const THREE = window.THREE;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (enableShadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1017);
    scene.fog = new THREE.FogExp2(0x0b1017, 0.0108);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 240);

    const hemiLight = new THREE.HemisphereLight(0x5271a0, 0x1a130c, 0.85);
    scene.add(hemiLight);

    const moonLight = new THREE.DirectionalLight(0xaad0ff, 0.7);
    moonLight.position.set(-22, 42, 26);
    if (enableShadows) {
      moonLight.castShadow = true;
      moonLight.shadow.mapSize.width = 1024;
      moonLight.shadow.mapSize.height = 1024;
    }
    scene.add(moonLight);

    const addWarmLight = (x, y, z, color = 0xffb340, intensity = 2.6, distance = 28) => {
      const light = new THREE.PointLight(color, intensity, distance, 1.5);
      light.position.set(x, y, z);
      scene.add(light);
      return light;
    };

    const matDarkSlate = new THREE.MeshStandardMaterial({ color: 0x161f2b, roughness: 0.72, metalness: 0.18 });
    const matMidSlate = new THREE.MeshStandardMaterial({ color: 0x222e3e, roughness: 0.64, metalness: 0.22 });
    const matDeepWall = new THREE.MeshStandardMaterial({ color: 0x0f1620, roughness: 0.85, metalness: 0.12 });
    const matWood = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.8 });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x3b495e, roughness: 0.35, metalness: 0.78 });
    const matYellow = new THREE.MeshStandardMaterial({
      color: 0xf5b800,
      emissive: 0xd99b00,
      emissiveIntensity: 0.42,
      roughness: 0.3,
    });
    const matYellowGlow = new THREE.MeshBasicMaterial({ color: 0xffc928 });
    const matWarmBulb = new THREE.MeshBasicMaterial({ color: 0xffe29c });
    const matWarmWindow = new THREE.MeshStandardMaterial({
      color: 0xffcf75,
      emissive: 0xffa62b,
      emissiveIntensity: 1.0,
    });
    const matCyanWindow = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.6,
    });
    const matGlass = new THREE.MeshStandardMaterial({
      color: 0x8fb5d9,
      transparent: true,
      opacity: 0.24,
    });

    const textureLoader = new THREE.TextureLoader();
    const makeCanvasTexture = (drawFn, w = 512, h = 512) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      drawFn(ctx, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    };

    const makeSignBoard = (text, sub, w = 4.2, h = 1.05, accent = "#f5b800") => {
      const tex = makeCanvasTexture((ctx, cw, ch) => {
        ctx.fillStyle = "#0b1118";
        ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 8;
        ctx.strokeRect(8, 8, cw - 16, ch - 16);
        ctx.fillStyle = accent;
        ctx.font = "800 54px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, cw / 2, sub ? ch * 0.42 : ch * 0.52);
        if (sub) {
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "600 24px 'IBM Plex Mono', monospace";
          ctx.fillText(sub, cw / 2, ch * 0.74);
        }
      }, 640, 160);
      const group = new THREE.Group();
      group.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.18), matMetal));
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.z = 0.095;
      group.add(face);
      const back = face.clone();
      back.position.z = -0.095;
      back.rotation.y = Math.PI;
      group.add(back);
      return group;
    };

    const makeFloatingPhone = (screenTex, scale = 1) => {
      const phone = new THREE.Group();
      phone.add(new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.4, 0.18), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25, metalness: 0.85 })));
      const rim = new THREE.Mesh(new THREE.BoxGeometry(2.36, 4.46, 0.12), matYellow);
      rim.position.z = -0.02;
      phone.add(rim);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 4.14), new THREE.MeshBasicMaterial({ map: screenTex }));
      screen.position.z = 0.095;
      phone.add(screen);
      phone.scale.setScalar(scale);
      return phone;
    };

    const makePortraitCard = (imgPath, line1, line2) => {
      const group = new THREE.Group();
      group.add(new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.28, 0.14), matMidSlate));
      const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(2.65, 3.38, 0.08), matYellow);
      goldBorder.position.z = -0.02;
      group.add(goldBorder);
      const imgTex = textureLoader.load(imgPath);
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 2.42), new THREE.MeshBasicMaterial({ map: imgTex }));
      photo.position.set(0, 0.27, 0.075);
      group.add(photo);
      const capTex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#0b1118";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(245, 184, 0, 0.45)";
        ctx.lineWidth = 3;
        ctx.strokeRect(2, 2, w - 4, h - 4);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#f5b800";
        const f1 = line1.length > 18 ? 27 : 34;
        ctx.font = `800 ${f1}px 'IBM Plex Mono', monospace`;
        ctx.fillText(line1, w / 2, line2 ? h * 0.34 : h * 0.52);
        if (line2) {
          ctx.fillStyle = "#f8fafc";
          ctx.font = "700 24px 'IBM Plex Mono', monospace";
          ctx.fillText(line2, w / 2, h * 0.7);
        }
      }, 512, 108);
      const cap = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 0.5), new THREE.MeshBasicMaterial({ map: capTex }));
      cap.position.set(0, -1.22, 0.075);
      group.add(cap);
      return group;
    };

    const makeTree = (x, z, s = 1) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 1.5 * s, 7), matWood);
      trunk.position.y = 0.75 * s;
      tree.add(trunk);
      const f1 = new THREE.MeshStandardMaterial({ color: 0x16382d, roughness: 0.88 });
      const f2 = new THREE.MeshStandardMaterial({ color: 0x205240, roughness: 0.86 });
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * s, 0), f1);
      c1.position.y = 2.0 * s;
      tree.add(c1);
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7 * s, 0), f2);
      c2.position.set(0.32 * s, 2.55 * s, 0.15 * s);
      tree.add(c2);
      tree.position.set(x, 0, z);
      scene.add(tree);
    };

    const makeStreetLamp = (x, z, dir = 1) => {
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8), matMetal);
      pole.position.y = 2.6;
      lamp.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.1), matMetal);
      arm.position.set(dir * 0.55, 5.15, 0);
      lamp.add(arm);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.24), matWarmBulb);
      head.position.set(dir * 1.05, 5.05, 0);
      lamp.add(head);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(2.6, 20), new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.1, depthWrite: false }));
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(dir * 1.05, 0.03, 0);
      lamp.add(pool);
      lamp.position.set(x, 0, z);
      scene.add(lamp);
    };

    // Environment base
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 240), new THREE.MeshStandardMaterial({ color: 0x0c121b, roughness: 0.96 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -55);
    scene.add(ground);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 165), new THREE.MeshStandardMaterial({ color: 0x161d28, roughness: 0.88 }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, -55);
    scene.add(road);

    [-5.1, 5.1].forEach((sx) => {
      const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 165), new THREE.MeshStandardMaterial({ color: 0x202938, roughness: 0.85 }));
      sidewalk.position.set(sx, 0.06, -55);
      scene.add(sidewalk);
    });

    for (let z = 14; z >= -112; z -= 4.5) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2.1), new THREE.MeshBasicMaterial({ color: 0xf5b800 }));
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.025, z);
      scene.add(dash);
    }

    for (let z = 8; z >= -108; z -= 14) {
      makeStreetLamp(-4.1, z, 1);
      makeStreetLamp(4.1, z - 7, -1);
      if (z === 8 || z === -20 || z === -48 || z === -76 || z === -104) {
        addWarmLight(0, 4.9, z - 2, 0xffb347, 1.0, 20);
      }
    }

    [[-12, 6, 1.15], [13.5, 8, 1.0], [-14.5, -8, 0.95], [15, -12, 1.1], [-15.5, -34, 1.0], [14.5, -32, 1.15], [-13, -55, 1.05], [15.5, -58, 0.9], [-14.5, -84, 1.1], [15, -80, 1.05], [-12, -106, 1.2], [12, -106, 1.2]].forEach(([tx, tz, ts]) => makeTree(tx, tz, ts));

    // Distant skyline
    [[-26, -15, 7, 16, 8], [27, -20, 8, 22, 9], [-28, -50, 9, 25, 10], [29, -62, 8, 19, 8], [-27, -92, 8, 20, 9], [26, -105, 9, 24, 9], [0, -144, 12, 28, 10]].forEach(([bx, bz, bw, bh, bd]) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), matDeepWall);
      tower.position.set(bx, bh / 2, bz);
      scene.add(tower);
      for (let r = 1; r < Math.floor(bh / 2.6); r++) {
        for (let c = -1; c <= 1; c++) {
          if ((r * 7 + c * 3 + Math.abs(bx)) % 3 === 0) continue;
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.55), (r + c) % 4 === 0 ? matCyanWindow : matWarmWindow);
          win.position.set(bx + c * 2.1, r * 2.4 + 0.8, bz + bd / 2 + 0.04);
          scene.add(win);
        }
      }
    });

    // Stars
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 90;
      starPos[i * 3 + 1] = Math.random() * 26 + 2;
      starPos[i * 3 + 2] = Math.random() * 140 - 125;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfcd34d, size: 0.24, transparent: true, opacity: 0.72 }));
    scene.add(stars);

    // Realistic stylized 3D cars with spinning wheels, windows, headlights & taillights
    const matTire = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.92, metalness: 0.08 });
    const matRim = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.24, metalness: 0.85 });
    const matCarGlass = new THREE.MeshStandardMaterial({ color: 0x0f1b2d, roughness: 0.12, metalness: 0.65 });
    const matBumper = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.62 });
    const matHeadlight = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    const matTaillight = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const matHeadBeam = new THREE.MeshBasicMaterial({
      color: 0xffe8a3,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const makeCar = (bodyHex) => {
      const grp = new THREE.Group();
      const matBody = new THREE.MeshStandardMaterial({
        color: bodyHex,
        roughness: 0.28,
        metalness: 0.45,
      });

      // Lower chassis body
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 3.05), matBody);
      chassis.position.y = 0.46;
      grp.add(chassis);

      // Front & rear bumpers
      const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.18, 0.22), matBumper);
      frontBumper.position.set(0, 0.34, 1.52);
      grp.add(frontBumper);
      const rearBumper = frontBumper.clone();
      rearBumper.position.z = -1.52;
      grp.add(rearBumper);

      // Upper cabin / roof
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.42, 1.48), matBody);
      cabin.position.set(0, 0.86, -0.14);
      grp.add(cabin);

      // Side tinted window wrap band
      const sideWindows = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.28, 1.3), matCarGlass);
      sideWindows.position.set(0, 0.85, -0.14);
      grp.add(sideWindows);

      // Angled front windshield & rear glass
      const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.38), matCarGlass);
      frontGlass.position.set(0, 0.85, 0.62);
      frontGlass.rotation.x = -0.24;
      grp.add(frontGlass);

      const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.36), matCarGlass);
      rearGlass.position.set(0, 0.85, -0.9);
      rearGlass.rotation.x = 0.24;
      rearGlass.rotation.y = Math.PI;
      grp.add(rearGlass);

      // Side mirrors
      [-0.76, 0.76].forEach((mx) => {
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.14), matBody);
        mirror.position.set(mx, 0.72, 0.52);
        grp.add(mirror);
      });

      // 4 Rotating wheels with rubber tires, alloy rims & visible spokes
      const wheels = [];
      [[-0.72, 0.92], [0.72, 0.92], [-0.72, -0.92], [0.72, -0.92]].forEach(([wx, wz]) => {
        const wheel = new THREE.Group();
        wheel.position.set(wx, 0.28, wz);
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14), matTire);
        tire.rotation.z = Math.PI / 2;
        wheel.add(tire);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 10), matRim);
        rim.rotation.z = Math.PI / 2;
        wheel.add(rim);
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 0.05), matBumper);
        wheel.add(spoke);
        grp.add(wheel);
        wheels.push(wheel);
      });

      // Dual headlights + ground headlight beam pools
      [-0.46, 0.46].forEach((lx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.08), matHeadlight);
        hl.position.set(lx, 0.49, 1.54);
        grp.add(hl);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), matTaillight);
        tl.position.set(lx, 0.49, -1.54);
        grp.add(tl);
      });

      const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.7), matHeadBeam);
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(0, 0.04, 2.9);
      grp.add(beam);

      // Subtle red rear glow strip
      const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.06), matTaillight);
      tailBar.position.set(0, 0.49, -1.55);
      grp.add(tailBar);

      return { grp, wheels };
    };

    const carPalette = [0xf5b800, 0xe2e8f0, 0xdc2626, 0x38bdf8, 0x94a3b8, 0xf97316, 0x10b981, 0xf8fafc];
    const cars = [];
    for (let i = 0; i < 8; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      const laneX = dir === -1 ? -1.72 : 1.72;
      const { grp, wheels } = makeCar(carPalette[i % carPalette.length]);
      grp.rotation.y = dir === -1 ? Math.PI : 0;
      grp.position.set(laneX, 0, -108 + i * 15.5);
      scene.add(grp);
      cars.push({ grp, wheels, dir, speed: 6.4 + (i % 4) * 0.85 });
    }

    // Articulated 3D walking pedestrians along both sidewalks
    const makePedestrian = (shirtHex, pantsHex, skinHex, hairHex, hasBag) => {
      const grp = new THREE.Group();
      const matShirt = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.78 });
      const matPants = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.85 });
      const matSkin = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.7 });
      const matHair = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.9 });
      const matShoe = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });

      // Head + hair cap
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), matSkin);
      head.position.y = 1.48;
      grp.add(head);

      const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
        matHair
      );
      hair.position.y = 1.52;
      grp.add(hair);

      // Torso / jacket
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), matShirt);
      torso.position.y = 1.02;
      grp.add(torso);

      if (hasBag) {
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.14), matBumper);
        bag.position.set(0, 1.02, -0.18);
        grp.add(bag);
      }

      // Articulated arms (shoulder pivots)
      const makeArm = (x) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, 1.24, 0);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.13), matShirt);
        arm.position.y = -0.22;
        pivot.add(arm);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), matSkin);
        hand.position.y = -0.46;
        pivot.add(hand);
        grp.add(pivot);
        return pivot;
      };
      const leftArm = makeArm(-0.28);
      const rightArm = makeArm(0.28);

      // Articulated legs (hip pivots)
      const makeLeg = (x) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, 0.72, 0);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.16), matPants);
        leg.position.y = -0.31;
        pivot.add(leg);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.25), matShoe);
        shoe.position.set(0, -0.63, 0.045);
        pivot.add(shoe);
        grp.add(pivot);
        return pivot;
      };
      const leftLeg = makeLeg(-0.11);
      const rightLeg = makeLeg(0.11);

      return { grp, leftArm, rightArm, leftLeg, rightLeg };
    };

    const pedOutfits = [
      [0xf5b800, 0x1e293b, 0xf1c27d, 0x1c1917],
      [0x38bdf8, 0x0f172a, 0xe0ac69, 0x292524],
      [0xf43f5e, 0x334155, 0xffdbac, 0x3f2a1d],
      [0xe2e8f0, 0x1e3a8a, 0xc68642, 0x09090b],
      [0x10b981, 0x1f2937, 0xf1c27d, 0x18181b],
      [0xa78bfa, 0x1e293b, 0xe0ac69, 0x27272a],
    ];
    const pedestrians = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dir = (i % 4 < 2) ? 1 : -1;
      const [shirt, pants, skin, hair] = pedOutfits[i % pedOutfits.length];
      const ped = makePedestrian(shirt, pants, skin, hair, i % 3 === 0);
      ped.grp.rotation.y = dir === -1 ? Math.PI : 0;
      const walkX = side * 4.95 + (dir === 1 ? 0.22 : -0.22);
      ped.grp.position.set(walkX, 0.14, -104 + i * 10);
      scene.add(ped.grp);
      pedestrians.push({
        ...ped,
        dir,
        speed: 1.35 + (i % 4) * 0.22,
        phase: i * 1.15,
      });
    }

    // Station 1: Aziel Studio (RIGHT)
    const station1 = new THREE.Group();
    station1.position.set(7.6, 0, 0);
    const s1Base = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.32, 7.6), matMidSlate);
    s1Base.position.y = 0.16;
    station1.add(s1Base);
    const s1Body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 5.4, 5.6), matDarkSlate);
    s1Body.position.set(0.3, 3.0, -0.2);
    station1.add(s1Body);
    const s1RoomGlow = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.3, 0.12), new THREE.MeshBasicMaterial({ color: 0xffb84d }));
    s1RoomGlow.position.set(0.1, 1.55, 2.58);
    station1.add(s1RoomGlow);
    const s1Glass = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 2.35), matGlass);
    s1Glass.position.set(0.1, 1.55, 2.66);
    station1.add(s1Glass);
    const s1Win2 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.45), matWarmWindow);
    s1Win2.position.set(0.2, 4.25, 2.62);
    station1.add(s1Win2);
    const s1Awning = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.28, 1.2), matYellow);
    s1Awning.position.set(0.2, 2.95, 2.85);
    s1Awning.rotation.x = 0.18;
    station1.add(s1Awning);
    const s1Sign = makeSignBoard("AZIEL.DEV", "BACKEND STUDIO · 2026", 4.6, 1.15);
    s1Sign.position.set(0.2, 6.45, 2.35);
    station1.add(s1Sign);
    const s1Portrait = makePortraitCard("assets/images/foto1.jpeg", "MUHAMMAD AZIEL", "AKBAR SANTOSO");
    s1Portrait.position.set(-2.7, 3.35, 3.7);
    s1Portrait.rotation.y = -0.22;
    station1.add(s1Portrait);
    station1.rotation.y = -0.26;
    scene.add(station1);
    station1.updateMatrixWorld(true);
    addWarmLight(5.8, 3.8, 2.2, 0xffad33, 3.4, 24);

    // VIP Red Carpet + 3D Celebrity Paparazzi / Fan Crowd taking flash photos
    const p1World = new THREE.Vector3();
    s1Portrait.getWorldPosition(p1World);

    const carpetGrp = new THREE.Group();
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.88 });
    const carpetBody = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 3.1), carpetMat);
    carpetGrp.add(carpetBody);
    [-1.82, 1.82].forEach((bx) => {
      const border = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 3.12), matYellow);
      border.position.x = bx;
      carpetGrp.add(border);
    });
    carpetGrp.position.set(p1World.x + 1.15, 0.15, p1World.z + 2.45);
    carpetGrp.rotation.y = -0.35;
    scene.add(carpetGrp);

    const matPhoneScreen = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
    const matFlashCore = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    const matFlashHalo = () => new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0, depthWrite: false });

    const makeFanPhotographer = (shirtHex, pantsHex, skinHex, hairHex, isDslr) => {
      const grp = new THREE.Group();
      const matShirt = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.78 });
      const matPants = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.85 });
      const matSkin = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.7 });
      const matHair = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.9 });
      const matShoe = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });

      // Head + hair
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), matSkin);
      head.position.y = 1.48;
      grp.add(head);
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), matHair);
      hair.position.y = 1.52;
      grp.add(hair);

      // Torso
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), matShirt);
      torso.position.y = 1.02;
      grp.add(torso);

      // Standing legs
      [-0.11, 0.11].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.64, 0.16), matPants);
        leg.position.set(lx, 0.4, 0);
        grp.add(leg);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.24), matShoe);
        shoe.position.set(lx, 0.05, 0.04);
        grp.add(shoe);
      });

      // Raised photographer arms pivot (holding camera/phone aimed at +Z portrait)
      const armsPivot = new THREE.Group();
      armsPivot.position.set(0, 1.26, 0.08);
      [-0.24, 0.24].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.46), matShirt);
        arm.position.set(ax, 0.06, 0.22);
        arm.rotation.x = -0.22;
        armsPivot.add(arm);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), matSkin);
        hand.position.set(ax * 0.65, 0.13, 0.44);
        armsPivot.add(hand);
      });

      if (isDslr) {
        const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.19, 0.18), matBumper);
        camBody.position.set(0, 0.18, 0.48);
        armsPivot.add(camBody);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.18, 12), matTire);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(0, 0.18, 0.62);
        armsPivot.add(lens);
      } else {
        const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.3, 0.035), matBumper);
        phoneBody.position.set(0, 0.2, 0.47);
        phoneBody.rotation.x = -0.22;
        armsPivot.add(phoneBody);
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.25), matPhoneScreen);
        screen.position.set(0, 0.2, 0.45);
        screen.rotation.set(0.22, Math.PI, 0);
        armsPivot.add(screen);
      }

      // Flash starburst meshes right at lens front
      const flashCore = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), matFlashCore());
      flashCore.position.set(0, 0.22, isDslr ? 0.72 : 0.56);
      armsPivot.add(flashCore);

      const flashHalo = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), matFlashHalo());
      flashHalo.position.set(0, 0.22, isDslr ? 0.72 : 0.56);
      armsPivot.add(flashHalo);

      armsPivot.rotation.x = -0.35;
      grp.add(armsPivot);

      return { grp, armsPivot, flashCore, flashHalo };
    };

    const paparazzi = [];
    const s1FanSpecs = [
      [3.75, 5.15, 0xf5b800, 0x1e293b, 0xf1c27d, 0x1c1917, true],
      [4.55, 5.95, 0xe2e8f0, 0x0f172a, 0xe0ac69, 0x292524, false],
      [5.45, 6.25, 0xf43f5e, 0x334155, 0xffdbac, 0x3f2a1d, true],
      [6.35, 5.75, 0x38bdf8, 0x1e3a8a, 0xc68642, 0x09090b, false],
      [6.95, 4.9, 0x10b981, 0x1f2937, 0xf1c27d, 0x18181b, true],
    ];
    s1FanSpecs.forEach(([fx, fz, sh, pa, sk, ha, dslr], idx) => {
      const fan = makeFanPhotographer(sh, pa, sk, ha, dslr);
      fan.grp.position.set(fx, 0.14, fz);
      fan.grp.lookAt(p1World.x, 1.3, p1World.z);
      scene.add(fan.grp);
      paparazzi.push({
        ...fan,
        group: 1,
        phase: idx * 0.37,
        freq: 0.42 + (idx % 3) * 0.11,
      });
    });

    const s1FlashLight = new THREE.PointLight(0xffffff, 0, 14, 1.6);
    s1FlashLight.position.set(p1World.x + 0.4, 2.7, p1World.z + 1.8);
    scene.add(s1FlashLight);

    // Station 2: Humma HQ + Concentric Zone Rings A-D (LEFT)
    const station2 = new THREE.Group();
    station2.position.set(-8.2, 0, -22);
    const s2Base = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.3, 7.2), matMidSlate);
    s2Base.position.y = 0.15;
    station2.add(s2Base);
    const s2Tower = new THREE.Mesh(new THREE.BoxGeometry(5.6, 8.2, 4.8), matDarkSlate);
    s2Tower.position.set(-0.3, 4.25, -0.3);
    station2.add(s2Tower);
    for (let row = 0; row < 4; row++) {
      for (let col = -1; col <= 1; col++) {
        const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.9), (row + col) % 2 === 0 ? matWarmWindow : matCyanWindow);
        wMesh.position.set(-0.3 + col * 1.55, 2.1 + row * 1.65, 2.12);
        station2.add(wMesh);
      }
    }
    const s2Crown = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.28, 5.1), matYellow);
    s2Crown.position.set(-0.3, 8.4, -0.3);
    station2.add(s2Crown);
    const s2Sign = makeSignBoard("HUMMA HQ", "BACKEND INTERN · PKL", 4.4, 1.05);
    s2Sign.position.set(-0.2, 9.35, 1.9);
    station2.add(s2Sign);
    const s2Portrait = makePortraitCard("assets/images/foto2.jpeg", "MUHAMMAD AZIEL AKBAR SANTOSO", "BACKEND INTERN · HUMMA");
    s2Portrait.position.set(2.95, 3.6, 2.35);
    s2Portrait.rotation.y = 0.35;
    station2.add(s2Portrait);
    const zoneRings = [];
    ["A", "B", "C", "D"].forEach((lbl, idx) => {
      const radius = 3.4 + idx * 1.8;
      const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.12, radius, 48), new THREE.MeshBasicMaterial({ color: 0xf5b800, transparent: true, opacity: 0.78 - idx * 0.14, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(1.2, 0.18 + idx * 0.01, 1.8);
      station2.add(ring);
      zoneRings.push({ mesh: ring, baseOpacity: 0.78 - idx * 0.14, phase: idx * 0.85 });
      const bTex = makeCanvasTexture((ctx, cw, ch) => {
        ctx.fillStyle = "#f5b800";
        ctx.beginPath();
        ctx.arc(cw / 2, ch / 2, cw * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0b1017";
        ctx.font = "800 64px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(lbl, cw / 2, ch / 2 + 3);
      }, 128, 128);
      const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: bTex, transparent: true }));
      const angle = 0.25 + idx * 0.24;
      badge.position.set(1.2 + Math.cos(angle) * radius, 0.7, 1.8 + Math.sin(angle) * radius);
      station2.add(badge);
    });
    station2.rotation.y = 0.28;
    scene.add(station2);
    station2.updateMatrixWorld(true);
    addWarmLight(-6.0, 5.2, -19.5, 0xffb340, 3.0, 26);

    // 3 Fan photographers snapping Station 2 portrait (cleanly on left sidewalk)
    const p2World = new THREE.Vector3();
    s2Portrait.getWorldPosition(p2World);
    const s2FanSpecs = [
      [Math.min(-3.85, p2World.x + 0.9), p2World.z + 2.5, 0xa78bfa, 0x1e293b, 0xf1c27d, 0x18181b, false],
      [Math.min(-4.55, p2World.x - 0.1), p2World.z + 3.0, 0xf5b800, 0x0f172a, 0xe0ac69, 0x292524, true],
      [Math.min(-5.35, p2World.x - 1.0), p2World.z + 2.6, 0xf8fafc, 0x334155, 0xc68642, 0x09090b, false],
    ];
    s2FanSpecs.forEach(([fx, fz, sh, pa, sk, ha, dslr], idx) => {
      const fan = makeFanPhotographer(sh, pa, sk, ha, dslr);
      fan.grp.position.set(fx, 0.14, fz);
      fan.grp.lookAt(p2World.x, 1.3, p2World.z);
      scene.add(fan.grp);
      paparazzi.push({
        ...fan,
        group: 2,
        phase: idx * 0.43 + 0.15,
        freq: 0.45 + (idx % 2) * 0.14,
      });
    });

    const s2FlashLight = new THREE.PointLight(0xffffff, 0, 14, 1.6);
    s2FlashLight.position.set(p2World.x - 0.2, 2.8, p2World.z + 1.8);
    scene.add(s2FlashLight);

    // Station 3: SportField 3D Arena + Phone (RIGHT)
    const station3 = new THREE.Group();
    station3.position.set(8.2, 0, -46);
    const courtBase = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.35, 6.2), matMidSlate);
    courtBase.position.y = 0.175;
    station3.add(courtBase);
    const turf = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 5.2), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 }));
    turf.rotation.x = -Math.PI / 2;
    turf.position.y = 0.36;
    station3.add(turf);
    const wl = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const mid = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 4.68), wl);
    mid.rotation.x = -Math.PI / 2;
    mid.position.y = 0.37;
    station3.add(mid);
    const cc = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.76, 32), wl);
    cc.rotation.x = -Math.PI / 2;
    cc.position.y = 0.37;
    station3.add(cc);
    [[-4.0, -2.7], [4.0, -2.7], [-4.0, 2.7], [4.0, 2.7]].forEach(([fx, fz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.6, 8), matMetal);
      pole.position.set(fx, 2.5, fz);
      station3.add(pole);
      const flood = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.22), matWarmBulb);
      flood.position.set(fx, 4.85, fz);
      station3.add(flood);
    });
    const s3Sign = makeSignBoard("SPORTFIELD", "LIVE BOOKING · ANTI-BENTROK", 4.6, 1.05, "#22c55e");
    s3Sign.position.set(0, 5.4, -2.75);
    station3.add(s3Sign);
    const sportTex = makeCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = "#0b1411";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(0, 0, w, 92);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 34px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("SportField", 34, 58);
      ctx.fillStyle = "#dcfce7";
      ctx.font = "600 18px 'IBM Plex Mono', monospace";
      ctx.fillText("● LIVE", w - 110, 57);
      [["08:00 - 10:00", "AVAILABLE", "#16a34a"], ["10:00 - 12:00", "BOOKED", "#475569"], ["14:00 - 16:00", "AVAILABLE", "#16a34a"], ["19:00 - 21:00", "BOOKED", "#475569"]].forEach(([tm, st, col], i) => {
        const sy = 150 + i * 110;
        ctx.fillStyle = "#111c17";
        ctx.fillRect(28, sy, w - 56, 86);
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "600 22px 'IBM Plex Mono', monospace";
        ctx.fillText(tm, 46, sy + 52);
        ctx.fillStyle = col;
        ctx.fillRect(w - 172, sy + 24, 126, 40);
        ctx.fillStyle = "#fff";
        ctx.font = "700 16px 'IBM Plex Mono', monospace";
        ctx.fillText(st, w - 154, sy + 49);
      });
      ctx.fillStyle = "#f5b800";
      ctx.fillRect(28, h - 102, w - 56, 68);
      ctx.fillStyle = "#0b1017";
      ctx.font = "800 24px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BOOK SLOT · 200 OK", w / 2, h - 60);
    }, 512, 768);
    const sportPhone = makeFloatingPhone(sportTex, 1.05);
    sportPhone.position.set(1.6, 3.6, 1.8);
    sportPhone.rotation.set(-0.08, -0.32, 0.04);
    station3.add(sportPhone);
    station3.rotation.y = -0.25;
    scene.add(station3);
    addWarmLight(7.2, 5.5, -45, 0x4ade80, 2.4, 24);

    // Station 4: Todo REST API (LEFT)
    const station4 = new THREE.Group();
    station4.position.set(-8.2, 0, -70);
    const s4Base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.36, 6), matMidSlate);
    s4Base.position.y = 0.18;
    station4.add(s4Base);
    [-1.9, 0, 1.9].forEach((rx, idx) => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.35, 4.4 + (idx === 1 ? 0.9 : 0), 1.35), matDarkSlate);
      rack.position.set(rx, 2.2 + (idx === 1 ? 0.45 : 0), -0.8);
      station4.add(rack);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.8 + (idx === 1 ? 0.8 : 0), 0.08), matYellowGlow);
      led.position.set(rx - 0.42, 2.2 + (idx === 1 ? 0.45 : 0), -0.1);
      station4.add(led);
      const led2 = led.clone();
      led2.position.x = rx + 0.42;
      station4.add(led2);
    });
    const s4Sign = makeSignBoard("TODO REST API", "LARAVEL 11 · SANCTUM AUTH", 4.6, 1.05);
    s4Sign.position.set(0, 6.2, -0.6);
    station4.add(s4Sign);
    const jsonTex = makeCanvasTexture((ctx, w, h) => {
      ctx.fillStyle = "#0b1017";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#162030";
      ctx.fillRect(0, 0, w, 82);
      ctx.fillStyle = "#f5b800";
      ctx.font = "800 26px 'IBM Plex Mono', monospace";
      ctx.fillText("GET /api/todos", 26, 50);
      ctx.fillStyle = "#22c55e";
      ctx.fillText("200 OK", w - 126, 50);
      [["{", "#94a3b8"], ['  "success": true,', "#4ade80"], ['  "auth": "Sanctum",', "#f5b800"], ['  "total": 4,', "#7dd3fc"], ['  "data": [', "#94a3b8"], ['    "REST API",', "#f8fafc"], ['    "MySQL Index"', "#f8fafc"], ["  ]", "#94a3b8"], ["}", "#94a3b8"]].forEach(([txt, col], idx) => {
        ctx.fillStyle = col;
        ctx.font = "500 26px 'IBM Plex Mono', monospace";
        ctx.fillText(txt, 28, 150 + idx * 54);
      });
    }, 512, 768);
    const apiPhone1 = makeFloatingPhone(jsonTex, 0.96);
    apiPhone1.position.set(1.65, 3.35, 2.05);
    apiPhone1.rotation.set(-0.06, 0.34, -0.04);
    station4.add(apiPhone1);
    const apiOrbs = [];
    for (let i = 0; i < 6; i++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), i % 2 === 0 ? matYellowGlow : matCyanWindow);
      station4.add(orb);
      apiOrbs.push({ mesh: orb, angle: (i / 6) * Math.PI * 2, radius: 3.1, height: 1.8 + (i % 3) * 1.1 });
    }
    station4.rotation.y = 0.25;
    scene.add(station4);
    addWarmLight(-6.8, 4.8, -68, 0xf5b800, 3.0, 24);

    // Station 5: Tech Stack Plaza (RIGHT)
    const station5 = new THREE.Group();
    station5.position.set(8.0, 0, -94);
    const pStep1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.1, 0.26, 32), matMidSlate);
    pStep1.position.y = 0.13;
    station5.add(pStep1);
    const obelisk = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), matYellow);
    obelisk.position.y = 3.2;
    obelisk.scale.set(0.85, 1.55, 0.85);
    station5.add(obelisk);
    const s5Sign = makeSignBoard("TECH & AWARDS", "8 CORE STACK · VERIFIED", 4.5, 1.0);
    s5Sign.position.set(0, 6.2, -2.2);
    station5.add(s5Sign);
    const stackCubes = [];
    ["LARAVEL", "PHP 8", "MYSQL", "POSTMAN", "GIT", "WEB", "SANCTUM", "ARCH"].forEach((name, idx) => {
      const tex = makeCanvasTexture((ctx, w, h) => {
        ctx.fillStyle = "#101824";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#f5b800";
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = "#f5b800";
        ctx.font = "800 40px 'IBM Plex Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(name, w / 2, h / 2);
      }, 256, 256);
      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.02, 1.02), new THREE.MeshBasicMaterial({ map: tex }));
      station5.add(cube);
      stackCubes.push({ mesh: cube, angle: (idx / 8) * Math.PI * 2, radius: 3.45, yOff: idx % 2 === 0 ? 2.1 : 3.55 });
    });
    station5.rotation.y = -0.22;
    scene.add(station5);
    addWarmLight(7.5, 4.5, -93, 0xf5b800, 3.2, 26);

    // Station 6: Terminal Plaza (CENTER)
    const station6 = new THREE.Group();
    station6.position.set(0, 0, -116);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.4, 0.28, 40), matMidSlate);
    plaza.position.y = 0.14;
    station6.add(plaza);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.22, 12, 48, Math.PI), matYellow);
    arch.position.set(0, 0.3, -4.5);
    station6.add(arch);
    const s6Sign = makeSignBoard("MARI TERHUBUNG", "AZIELAKBAR22@GMAIL.COM", 6.0, 1.15);
    s6Sign.position.set(0, 5.6, -4.4);
    station6.add(s6Sign);
    scene.add(station6);
    addWarmLight(0, 5.5, -116, 0xffb84d, 3.6, 36);

    const desktopCamPos = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.2, 4.1, 13.8),
      new THREE.Vector3(1.8, 5.4, -7.8),
      new THREE.Vector3(-1.6, 5.5, -31.8),
      new THREE.Vector3(1.8, 4.8, -56.2),
      new THREE.Vector3(-1.4, 5.2, -80.5),
      new THREE.Vector3(0.0, 6.2, -101.5),
    ]);
    const desktopCamLook = new THREE.CatmullRomCurve3([
      new THREE.Vector3(5.8, 2.8, -0.5),
      new THREE.Vector3(-6.2, 3.3, -22.2),
      new THREE.Vector3(6.4, 2.5, -46.0),
      new THREE.Vector3(-6.4, 2.9, -70.0),
      new THREE.Vector3(6.0, 2.8, -94.0),
      new THREE.Vector3(0.0, 3.0, -118.0),
    ]);
    const mobileCamPos = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.2, 5.4, 15.2),
      new THREE.Vector3(-3.8, 6.8, -6.2),
      new THREE.Vector3(3.8, 7.2, -30.5),
      new THREE.Vector3(-4.0, 6.2, -55.0),
      new THREE.Vector3(3.8, 6.8, -79.2),
      new THREE.Vector3(0.0, 7.4, -99.5),
    ]);
    const mobileCamLook = new THREE.CatmullRomCurve3([
      new THREE.Vector3(7.6, 1.5, 0.0),
      new THREE.Vector3(-8.2, 1.6, -22.0),
      new THREE.Vector3(8.2, 1.4, -46.0),
      new THREE.Vector3(-8.2, 1.5, -70.0),
      new THREE.Vector3(8.0, 1.5, -94.0),
      new THREE.Vector3(0.0, 2.2, -116.0),
    ]);

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const clock = new THREE.Clock();

    const loop = () => {
      requestAnimationFrame(loop);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      currentT += (targetT - currentT) * (reduceMotion ? 1 : 0.075);
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const isMobile = window.innerWidth <= 1024;
      (isMobile ? mobileCamPos : desktopCamPos).getPointAt(currentT, tmpPos);
      (isMobile ? mobileCamLook : desktopCamLook).getPointAt(currentT, tmpLook);
      if (!reduceMotion) {
        tmpPos.x += mouseX * 0.5;
        tmpPos.y += -mouseY * 0.28;
      }
      camera.position.copy(tmpPos);
      camera.lookAt(tmpLook);

      if (!reduceMotion) {
        s1Portrait.position.y = 3.25 + Math.sin(t * 1.4) * 0.16;
        s2Portrait.position.y = 3.6 + Math.sin(t * 1.3 + 1) * 0.15;
        zoneRings.forEach((zr) => {
          const p = Math.sin(t * 2.1 - zr.phase) * 0.5 + 0.5;
          zr.mesh.material.opacity = zr.baseOpacity * (0.45 + p * 0.65);
          zr.mesh.scale.set(0.96 + p * 0.06, 0.96 + p * 0.06, 1);
        });
        sportPhone.position.y = 3.65 + Math.sin(t * 1.6) * 0.2;
        sportPhone.rotation.y = -0.32 + Math.sin(t * 0.8) * 0.12;
        apiPhone1.position.y = 3.35 + Math.sin(t * 1.5) * 0.18;
        apiOrbs.forEach((o) => {
          o.angle += dt * 0.85;
          o.mesh.position.set(Math.cos(o.angle) * o.radius, o.height + Math.sin(t * 2 + o.angle) * 0.25, Math.sin(o.angle) * o.radius - 0.3);
        });
        obelisk.rotation.y = t * 0.55;
        stackCubes.forEach((sc) => {
          sc.angle += dt * 0.32;
          sc.mesh.position.set(Math.cos(sc.angle) * sc.radius, sc.yOff + Math.sin(t * 1.4 + sc.angle) * 0.18, Math.sin(sc.angle) * sc.radius);
          sc.mesh.rotation.y = -sc.angle;
        });
        cars.forEach((car) => {
          car.grp.position.z += car.dir * car.speed * dt;
          if (car.dir < 0 && car.grp.position.z < -116) car.grp.position.z = 16;
          if (car.dir > 0 && car.grp.position.z > 16) car.grp.position.z = -116;
          car.wheels.forEach((w) => {
            w.rotation.x += car.speed * dt * 2.6;
          });
        });
        pedestrians.forEach((ped) => {
          ped.grp.position.z += ped.dir * ped.speed * dt;
          if (ped.dir < 0 && ped.grp.position.z < -112) ped.grp.position.z = 12;
          if (ped.dir > 0 && ped.grp.position.z > 12) ped.grp.position.z = -112;
          const stride = t * (ped.speed * 3.8) + ped.phase;
          const swing = Math.sin(stride);
          ped.leftLeg.rotation.x = swing * 0.55;
          ped.rightLeg.rotation.x = -swing * 0.55;
          ped.leftArm.rotation.x = -swing * 0.42;
          ped.rightArm.rotation.x = swing * 0.42;
          ped.grp.position.y = 0.14 + Math.abs(swing) * 0.04;
        });
        // Paparazzi crowd excitement + camera flash bursts lighting up Aziel's portraits
        let maxFlash1 = 0;
        let maxFlash2 = 0;
        paparazzi.forEach((fan) => {
          fan.grp.position.y = 0.14 + Math.abs(Math.sin(t * 2.4 + fan.phase * 10)) * 0.035;
          fan.armsPivot.rotation.x = -0.35 + Math.sin(t * 1.6 + fan.phase * 6) * 0.06;
          const cycle = (t * fan.freq + fan.phase) % 1;
          let burst = 0;
          if (cycle < 0.06) {
            burst = Math.sin((cycle / 0.06) * Math.PI);
          } else if (cycle > 0.11 && cycle < 0.155) {
            burst = Math.sin(((cycle - 0.11) / 0.045) * Math.PI) * 0.72;
          }
          fan.flashCore.material.opacity = burst;
          fan.flashHalo.material.opacity = burst * 0.58;
          const sc = 0.65 + burst * 1.5;
          fan.flashHalo.scale.setScalar(sc);
          if (fan.group === 1 && burst > maxFlash1) maxFlash1 = burst;
          if (fan.group === 2 && burst > maxFlash2) maxFlash2 = burst;
        });
        s1FlashLight.intensity = maxFlash1 * 4.8;
        s2FlashLight.intensity = maxFlash2 * 4.2;

        stars.rotation.y = Math.sin(t * 0.05) * 0.04;
      }

      renderer.render(scene, camera);
    };
    loop();
  }

  // =========================================================================
  // MODE B: REAL-TIME 3D-PROJECTED DIORAMA ENGINE (Canvas 2D Fallback)
  // Ensures 100% of users see the vivid night avenue, glowing 3D buildings,
  // concentric A-D rings, SportField arena, and floating phones even without WebGL.
  // =========================================================================
  function initProjectedCanvas3D() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const img1 = new Image();
    img1.src = "assets/images/foto1.jpeg";
    const img2 = new Image();
    img2.src = "assets/images/foto2.jpeg";

    // Pre-generate night stars
    const skyStars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.56,
      r: Math.random() * 1.5 + 0.4,
      a: Math.random() * 0.65 + 0.2,
    }));

    const drawIsoBox = (cx, cy, w, h, d, topCol, leftCol, rightCol, glow) => {
      ctx.save();
      if (glow) {
        ctx.shadowColor = glow;
        ctx.shadowBlur = 24;
      }
      // Left face
      ctx.fillStyle = leftCol;
      ctx.beginPath();
      ctx.moveTo(cx - w, cy);
      ctx.lineTo(cx, cy + d * 0.55);
      ctx.lineTo(cx, cy + d * 0.55 - h);
      ctx.lineTo(cx - w, cy - h);
      ctx.closePath();
      ctx.fill();

      // Right face
      ctx.fillStyle = rightCol;
      ctx.beginPath();
      ctx.moveTo(cx + w, cy);
      ctx.lineTo(cx, cy + d * 0.55);
      ctx.lineTo(cx, cy + d * 0.55 - h);
      ctx.lineTo(cx + w, cy - h);
      ctx.closePath();
      ctx.fill();

      // Top face
      ctx.fillStyle = topCol;
      ctx.beginPath();
      ctx.moveTo(cx, cy - h - d * 0.55);
      ctx.lineTo(cx + w, cy - h);
      ctx.lineTo(cx, cy + d * 0.55 - h);
      ctx.lineTo(cx - w, cy - h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawSign = (x, y, text, sub, accent = "#f5b800") => {
      ctx.save();
      const bw = Math.max(150, text.length * 14);
      const bh = sub ? 48 : 34;
      ctx.fillStyle = "rgba(9, 14, 22, 0.94)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 10);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = accent;
      ctx.font = "800 14px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(text, x, y - (sub ? 3 : -5));
      if (sub) {
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "600 9px 'IBM Plex Mono', monospace";
        ctx.fillText(sub, x, y + 13);
      }
      ctx.restore();
    };

    const drawPhoneCard = (x, y, w, h, title, accent, rows, cta) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.07);
      ctx.fillStyle = "#0b121b";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 20);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Header bar
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, 36, 12);
      ctx.fill();
      ctx.fillStyle = "#0b1017";
      ctx.font = "800 12px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(title, 0, -h / 2 + 30);

      // Rows
      ctx.textAlign = "left";
      rows.forEach(([lbl, val, col], i) => {
        const ry = -h / 2 + 64 + i * 32;
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.beginPath();
        ctx.roundRect(-w / 2 + 12, ry - 14, w - 24, 24, 6);
        ctx.fill();
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "600 9.5px 'IBM Plex Mono', monospace";
        ctx.fillText(lbl, -w / 2 + 18, ry + 2);
        if (val) {
          ctx.fillStyle = col || accent;
          ctx.textAlign = "right";
          ctx.fillText(val, w / 2 - 18, ry + 2);
          ctx.textAlign = "left";
        }
      });

      if (cta) {
        ctx.fillStyle = "#f5b800";
        ctx.beginPath();
        ctx.roundRect(-w / 2 + 12, h / 2 - 38, w - 24, 26, 999);
        ctx.fill();
        ctx.fillStyle = "#0b1017";
        ctx.font = "800 10px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(cta, 0, h / 2 - 21);
      }
      ctx.restore();
    };

    const drawPortrait = (x, y, img, caption) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#131c29";
      ctx.strokeStyle = "#f5b800";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "rgba(245, 184, 0, 0.35)";
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.roundRect(-64, -84, 128, 168, 14);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-56, -76, 112, 124, 10);
        ctx.clip();
        ctx.drawImage(img, -56, -76, 112, 124);
        ctx.restore();
      }
      ctx.fillStyle = "#f5b800";
      ctx.font = "700 9.5px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(caption, 0, 66);
      ctx.restore();
    };

    const draw = (now) => {
      requestAnimationFrame(draw);
      if (document.hidden) return;
      const t = now * 0.001;
      currentT += (targetT - currentT) * (reduceMotion ? 1 : 0.08);
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const isMobile = W <= 1024;
      const px = mouseX * 16;
      const py = mouseY * 10;

      // Deep night sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, "#080c14");
      skyGrad.addColorStop(0.5, "#0e1522");
      skyGrad.addColorStop(1, "#0b1017");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Stars
      skyStars.forEach((s) => {
        const twinkle = 0.55 + Math.sin(t * 1.8 + s.x * 20) * 0.45;
        ctx.fillStyle = `rgba(252, 211, 77, ${s.a * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * W - px * 0.25, s.y * H - py * 0.2, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Distant city skyline silhouettes
      const horizonY = H * 0.58;
      ctx.fillStyle = "#0b111b";
      for (let i = 0; i < 16; i++) {
        const bx = i * (W / 14) - (currentT * 120) % (W / 7);
        const bh = 90 + ((i * 53) % 120);
        ctx.fillRect(bx, horizonY - bh, W / 16, bh + 40);
        for (let wy = horizonY - bh + 14; wy < horizonY - 12; wy += 18) {
          for (let wx = bx + 10; wx < bx + W / 16 - 14; wx += 18) {
            if ((Math.floor(wx + wy) % 3) === 0) continue;
            ctx.fillStyle = (Math.floor(wx) % 4 === 0) ? "rgba(125,211,252,0.28)" : "rgba(255,190,70,0.34)";
            ctx.fillRect(wx, wy, 7, 5);
          }
        }
        ctx.fillStyle = "#0b111b";
      }

      // Perspective night avenue road stretching to horizon
      const vpX = W * 0.5 - px * 0.35;
      const vpY = H * 0.54 - py * 0.2;
      ctx.fillStyle = "#121a26";
      ctx.beginPath();
      ctx.moveTo(vpX - 24, vpY);
      ctx.lineTo(vpX + 24, vpY);
      ctx.lineTo(W * 0.92, H);
      ctx.lineTo(W * 0.08, H);
      ctx.closePath();
      ctx.fill();

      // Golden animated road dashes moving toward camera as you scroll
      const dashOffset = (currentT * 16 + t * 0.4) % 1;
      for (let i = 0; i < 10; i++) {
        const z = ((i + dashOffset) / 10);
        const p = z * z;
        const dy = vpY + p * (H - vpY);
        const dw = 2 + p * 8;
        const dh = 6 + p * 38;
        ctx.fillStyle = `rgba(245, 184, 0, ${0.25 + p * 0.7})`;
        ctx.fillRect(vpX - dw / 2, dy, dw, dh);
      }

      // Repeating glowing warm streetlamps along both sides
      for (let side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const z = ((i + ((currentT * 6) % 1)) / 5);
          const p = z * z;
          const lx = vpX + side * (28 + p * W * 0.34);
          const ly = vpY + p * (H - vpY);
          const lh = 16 + p * 110;
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.5 + p * 3;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx, ly - lh);
          ctx.stroke();

          // Warm amber glow halo
          const glow = ctx.createRadialGradient(lx, ly - lh, 1, lx, ly - lh, 12 + p * 44);
          glow.addColorStop(0, "rgba(255, 224, 130, 0.9)");
          glow.addColorStop(0.3, "rgba(245, 184, 0, 0.25)");
          glow.addColorStop(1, "rgba(245, 184, 0, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lx, ly - lh, 12 + p * 44, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Render active diorama station smoothly scaled & faded by scroll progress
      const drawStationAt = (stationIdx, side, drawFn) => {
        const center = stationIdx * 0.2;
        const dist = Math.abs(currentT - center);
        if (dist > 0.26) return;
        const alpha = Math.max(0, 1 - dist / 0.24);
        const scale = 0.72 + alpha * 0.32;
        const driftY = (currentT - center) * -190;
        const sx = isMobile ? W * 0.5 : (side === "right" ? W * 0.7 : W * 0.3);
        const sy = isMobile ? H * 0.3 : H * 0.6;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sx - px * 0.5, sy + driftY - py * 0.4);
        ctx.scale(scale, scale);
        drawFn();
        ctx.restore();
      };

      // Station 1: Aziel Developer Studio (RIGHT)
      drawStationAt(0, "right", () => {
        const glow = ctx.createRadialGradient(0, -80, 10, 0, -80, 220);
        glow.addColorStop(0, "rgba(255, 180, 50, 0.28)");
        glow.addColorStop(1, "rgba(255, 180, 50, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -80, 220, 0, Math.PI * 2);
        ctx.fill();

        drawIsoBox(0, 40, 130, 185, 85, "#253347", "#141d29", "#1d293a", "rgba(245,184,0,0.18)");
        // Warm glowing studio windows
        ctx.fillStyle = "#ffb84d";
        ctx.fillRect(-102, -45, 78, 56);
        ctx.fillRect(18, -110, 82, 46);
        // Yellow awning
        ctx.fillStyle = "#f5b800";
        ctx.beginPath();
        ctx.moveTo(-136, -64);
        ctx.lineTo(136, -64);
        ctx.lineTo(124, -48);
        ctx.lineTo(-124, -48);
        ctx.closePath();
        ctx.fill();
        drawSign(0, -210, "AZIEL.DEV", "BACKEND STUDIO · 2026");
        drawPortrait(-165, -45 + Math.sin(t * 1.6) * 8, img1, "MUHAMMAD AZIEL AKBAR SANTOSO");
      });

      // Station 2: Humma HQ + Pulsing Concentric Zone Rings A-D (LEFT)
      drawStationAt(1, "left", () => {
        ["A", "B", "C", "D"].forEach((lbl, i) => {
          const r = 82 + i * 42;
          const pulse = Math.sin(t * 2.2 - i * 0.7) * 0.5 + 0.5;
          ctx.strokeStyle = `rgba(245, 184, 0, ${0.28 + pulse * 0.5})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(0, 52, r, r * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
          // Zone pill marker
          const ang = -0.35 + i * 0.34;
          const bx = Math.cos(ang) * r;
          const by = 52 + Math.sin(ang) * r * 0.42;
          ctx.fillStyle = "#f5b800";
          ctx.beginPath();
          ctx.arc(bx, by, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0b1017";
          ctx.font = "800 12px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(lbl, bx, by + 4);
        });

        drawIsoBox(0, 40, 108, 250, 72, "#29384d", "#151f2d", "#1d2a3d");
        for (let r = 0; r < 4; r++) {
          for (let c = -1; c <= 1; c++) {
            ctx.fillStyle = (r + c) % 2 === 0 ? "#ffb84d" : "#38bdf8";
            ctx.fillRect(c * 30 - 10, -18 - r * 48, 20, 22);
          }
        }
        drawSign(0, -252, "HUMMA HQ", "BACKEND INTERN · PKL");
        drawPortrait(155, -55 + Math.sin(t * 1.5 + 1) * 8, img2, "BACKEND INTERN");
      });

      // Station 3: SportField 3D Futsal Arena + Floating Phone (RIGHT)
      drawStationAt(2, "right", () => {
        // Stadium green turf isometric platform
        const glow = ctx.createRadialGradient(0, -40, 10, 0, -40, 240);
        glow.addColorStop(0, "rgba(34, 197, 94, 0.25)");
        glow.addColorStop(1, "rgba(34, 197, 94, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -40, 240, 0, Math.PI * 2);
        ctx.fill();

        drawIsoBox(0, 62, 190, 20, 120, "#15803d", "#1e293b", "#0f172a");
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 42, 34, 14, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Stadium floodlight poles
        [-170, 170].forEach((fx) => {
          ctx.strokeStyle = "#475569";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(fx, 40);
          ctx.lineTo(fx, -130);
          ctx.stroke();
          ctx.fillStyle = "#ffe59c";
          ctx.fillRect(fx - 14, -142, 28, 12);
        });

        drawSign(0, -210, "SPORTFIELD", "LIVE BOOKING · ANTI-BENTROK", "#22c55e");
        drawPhoneCard(
          -10,
          -65 + Math.sin(t * 1.6) * 9,
          172,
          236,
          "SportField · LIVE",
          "#22c55e",
          [
            ["08:00-10:00", "AVAIL", "#4ade80"],
            ["10:00-12:00", "BOOKED", "#94a3b8"],
            ["14:00-16:00", "AVAIL", "#4ade80"],
            ["19:00-21:00", "BOOKED", "#94a3b8"],
          ],
          "BOOK SLOT · 200 OK"
        );
      });

      // Station 4: Todo REST API Server Pavilion + Floating JSON/Auth Phones (LEFT)
      drawStationAt(3, "left", () => {
        [-84, 0, 84].forEach((rx, idx) => {
          drawIsoBox(rx, 46, 32, 165 + (idx === 1 ? 30 : 0), 34, "#2b3b52", "#111824", "#182233");
          ctx.fillStyle = "#f5b800";
          ctx.fillRect(rx - 18, -110 - (idx === 1 ? 26 : 0), 4, 130);
          ctx.fillRect(rx + 14, -110 - (idx === 1 ? 26 : 0), 4, 130);
        });
        drawSign(0, -225, "TODO REST API", "LARAVEL 11 · SANCTUM AUTH");
        drawPhoneCard(
          74,
          -50 + Math.sin(t * 1.5) * 9,
          168,
          224,
          "GET /api/todos",
          "#f5b800",
          [
            ["success", "true", "#4ade80"],
            ["auth", "Sanctum", "#f5b800"],
            ["guard", "Policy IDOR", "#7dd3fc"],
            ["status", "200 OK", "#4ade80"],
          ],
          "TOKEN VERIFIED"
        );
      });

      // Station 5: Tech Stack Orbiting Cubes Monument (RIGHT)
      drawStationAt(4, "right", () => {
        ctx.strokeStyle = "rgba(245, 184, 0, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 40, 175, 62, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Central golden obelisk
        drawIsoBox(0, 35, 36, 130, 30, "#ffe082", "#d99b00", "#f5b800", "rgba(245,184,0,0.4)");

        ["LARAVEL", "PHP 8", "MYSQL", "POSTMAN", "GIT", "SANCTUM", "WEB", "ARCH"].forEach((name, idx) => {
          const ang = (idx / 8) * Math.PI * 2 + t * 0.45;
          const ox = Math.cos(ang) * 165;
          const oy = -38 + Math.sin(ang) * 58 + Math.sin(t * 2 + idx) * 6;
          ctx.fillStyle = "rgba(13, 20, 30, 0.94)";
          ctx.strokeStyle = "#f5b800";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(ox - 40, oy - 18, 80, 36, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f5b800";
          ctx.font = "700 10px 'IBM Plex Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText(name, ox, oy + 4);
        });
        drawSign(0, -195, "TECH & AWARDS", "8 CORE STACK · VERIFIED");
      });

      // Station 6: Terminal Contact Plaza (CENTER)
      drawStationAt(5, "center", () => {
        [120, 210, 300].forEach((r, i) => {
          ctx.strokeStyle = `rgba(245, 184, 0, ${0.5 - i * 0.14})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 20, r, r * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.strokeStyle = "#f5b800";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, -40, 140, Math.PI, 0);
        ctx.stroke();
        drawSign(0, -185, "MARI TERHUBUNG", "AZIELAKBAR22@GMAIL.COM");
      });
    };

    requestAnimationFrame(draw);
  }
})();
