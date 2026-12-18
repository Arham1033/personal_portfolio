"use client";

import { useEffect, useRef } from "react";

// Premium interactive Three.js scene in the site palette
// (ivory / sand / ink / oxblood / rosewood). Transparent background so it
// sits inside the sand hero panel. Drag to rotate with inertia, mouse-move
// parallax, gentle idle motion. Pauses off-screen, respects reduced motion.
export default function Premium3D({ className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed || !mountRef.current) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0.4, 9.2);

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.cursor = "grab";
      renderer.domElement.style.touchAction = "pan-y";
      mount.appendChild(renderer.domElement);

      const disposables = [];
      const track = (obj) => {
        disposables.push(obj);
        return obj;
      };

      // ---- Lights: warm key, oxblood rim, soft fill ----
      scene.add(new THREE.AmbientLight(0xf5f1e8, 0.55));
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(4, 6, 6);
      scene.add(key);
      const rim = new THREE.PointLight(0xa14754, 60, 30);
      rim.position.set(-6, -2, -4);
      scene.add(rim);
      const glow = new THREE.PointLight(0xc2828c, 25, 25);
      glow.position.set(5, -4, 3);
      scene.add(glow);

      const root = new THREE.Group();
      scene.add(root);

      // ---- Core: globe skeleton with neural-network nodes ----
      const core = new THREE.Group();
      const R = 1.72;
      // Latitude / longitude wireframe sphere
      const globeGeo = track(new THREE.SphereGeometry(R, 24, 16));
      const globeMat = track(new THREE.MeshBasicMaterial({
        color: 0x7a1f2b, wireframe: true, transparent: true, opacity: 0.5,
      }));
      core.add(new THREE.Mesh(globeGeo, globeMat));
      // Faint inner sphere for depth
      const innerGeo = track(new THREE.SphereGeometry(R * 0.985, 48, 32));
      const innerMat = track(new THREE.MeshPhysicalMaterial({
        color: 0x4f131b, metalness: 0.35, roughness: 0.35,
        transparent: true, opacity: 0.16, clearcoat: 0.6,
      }));
      core.add(new THREE.Mesh(innerGeo, innerMat));
      // Meridian + parallel rings (crisp lat/long lines)
      const lineMat = track(new THREE.LineBasicMaterial({ color: 0x16140f, transparent: true, opacity: 0.55 }));
      const ringLine = (points) => {
        const g = track(new THREE.BufferGeometry().setFromPoints(points));
        core.add(new THREE.LineLoop(g, lineMat));
      };
      for (let i = 0; i < 6; i++) { // meridians
        const a = (i / 6) * Math.PI, pts = [];
        for (let j = 0; j <= 72; j++) {
          const t = (j / 72) * Math.PI * 2;
          pts.push(new THREE.Vector3(R * Math.sin(t) * Math.cos(a), R * Math.cos(t), R * Math.sin(t) * Math.sin(a)));
        }
        ringLine(pts);
      }
      for (let i = -3; i <= 3; i++) { // parallels
        const lat = (i / 4) * (Math.PI / 2), r = R * Math.cos(lat), y = R * Math.sin(lat), pts = [];
        for (let j = 0; j <= 72; j++) {
          const t = (j / 72) * Math.PI * 2;
          pts.push(new THREE.Vector3(r * Math.cos(t), y, r * Math.sin(t)));
        }
        ringLine(pts);
      }
      // Glowing neural nodes on the globe surface + connecting arcs feel
      const nodeCount = 90, nodePos = new Float32Array(nodeCount * 3), nodes = [];
      for (let i = 0; i < nodeCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const v = new THREE.Vector3(
          R * Math.sin(phi) * Math.cos(theta), R * Math.cos(phi), R * Math.sin(phi) * Math.sin(theta));
        nodes.push(v);
        nodePos.set([v.x, v.y, v.z], i * 3);
      }
      const nodeGeo = track(new THREE.BufferGeometry());
      nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
      const nodeMat = track(new THREE.PointsMaterial({
        color: 0xc2828c, size: 0.075, transparent: true, opacity: 0.95, depthWrite: false,
      }));
      core.add(new THREE.Points(nodeGeo, nodeMat));
      // Connect nearby nodes (neural network web)
      const linkPts = [];
      for (let i = 0; i < nodeCount; i++)
        for (let j = i + 1; j < nodeCount; j++)
          if (nodes[i].distanceTo(nodes[j]) < 0.85) linkPts.push(nodes[i], nodes[j]);
      const linkGeo = track(new THREE.BufferGeometry().setFromPoints(linkPts));
      const linkMat = track(new THREE.LineBasicMaterial({ color: 0xa14754, transparent: true, opacity: 0.35 }));
      core.add(new THREE.LineSegments(linkGeo, linkMat));
      core.rotation.z = 0.28; // earth-like tilt
      root.add(core);

      // ---- Outer wireframe icosahedron shell (kept) ----
      const shellGeo = track(new THREE.IcosahedronGeometry(2.35, 1));
      const shellMat = track(
        new THREE.MeshBasicMaterial({
          color: 0x16140f,
          wireframe: true,
          transparent: true,
          opacity: 0.22,
        })
      );
      const shell = new THREE.Mesh(shellGeo, shellMat);
      root.add(shell);

      // ---- Orbiting rings ----
      const rings = [];
      const ringDefs = [
        { radius: 2.9, tube: 0.022, color: 0x8c2a38, tilt: [1.15, 0.2, 0], speed: 0.35 },
        { radius: 3.25, tube: 0.016, color: 0x16140f, tilt: [1.45, -0.5, 0.4], speed: -0.24 },
        { radius: 2.6, tube: 0.03, color: 0xc2828c, tilt: [0.7, 0.9, -0.3], speed: 0.5 },
      ];
      for (const def of ringDefs) {
        const geo = track(new THREE.TorusGeometry(def.radius, def.tube, 12, 180));
        const mat = track(
          new THREE.MeshStandardMaterial({
            color: def.color,
            metalness: 0.7,
            roughness: 0.3,
          })
        );
        const ring = new THREE.Mesh(geo, mat);
        ring.rotation.set(...def.tilt);
        ring.userData = def;
        root.add(ring);
        rings.push(ring);

        // Satellite bead riding each ring
        const beadGeo = track(new THREE.SphereGeometry(0.11, 24, 24));
        const beadMat = track(
          new THREE.MeshPhysicalMaterial({
            color: 0xf5f1e8,
            metalness: 0.4,
            roughness: 0.15,
            clearcoat: 1,
          })
        );
        const bead = new THREE.Mesh(beadGeo, beadMat);
        bead.position.set(def.radius, 0, 0);
        ring.add(bead);
      }

      // ---- Particle sphere (ink + oxblood dust) ----
      const makeParticles = (count, radius, color, size, opacity) => {
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const r = radius * (0.82 + Math.random() * 0.36);
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.cos(phi);
          positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        }
        const geo = track(new THREE.BufferGeometry());
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const mat = track(
          new THREE.PointsMaterial({
            color,
            size,
            transparent: true,
            opacity,
            depthWrite: false,
          })
        );
        const points = new THREE.Points(geo, mat);
        root.add(points);
        return points;
      };
      const dustInk = makeParticles(650, 3.7, 0x16140f, 0.035, 0.55);
      const dustOx = makeParticles(380, 3.35, 0xa14754, 0.05, 0.8);

      // ---- Floating geometric shards ----
      const shards = [];
      const shardColors = [0x7a1f2b, 0x8c2a38, 0xc2828c, 0x16140f, 0xe2daca];
      for (let i = 0; i < 16; i++) {
        const geo = track(
          i % 3 === 0
            ? new THREE.OctahedronGeometry(0.13 + Math.random() * 0.12)
            : i % 3 === 1
              ? new THREE.TetrahedronGeometry(0.15 + Math.random() * 0.13)
              : new THREE.IcosahedronGeometry(0.11 + Math.random() * 0.1, 0)
        );
        const mat = track(
          new THREE.MeshStandardMaterial({
            color: shardColors[i % shardColors.length],
            metalness: 0.65,
            roughness: 0.28,
            flatShading: true,
          })
        );
        const shard = new THREE.Mesh(geo, mat);
        const angle = (i / 16) * Math.PI * 2;
        const radius = 3.15 + Math.random() * 0.7;
        shard.position.set(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 3.4,
          Math.sin(angle) * radius * 0.55
        );
        shard.userData = {
          baseY: shard.position.y,
          phase: Math.random() * Math.PI * 2,
          spin: 0.4 + Math.random() * 0.9,
        };
        root.add(shard);
        shards.push(shard);
      }

      // ---- Interaction: drag rotate w/ inertia + mouse parallax ----
      let targetRotY = 0.4;
      let targetRotX = 0.12;
      let velY = 0;
      let velX = 0;
      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let parallaxX = 0;
      let parallaxY = 0;
      let smoothParX = 0;
      let smoothParY = 0;

      const el = renderer.domElement;
      const onPointerDown = (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = 0;
        velX = 0;
        el.style.cursor = "grabbing";
        el.setPointerCapture?.(e.pointerId);
      };
      const onPointerMove = (e) => {
        const rect = mount.getBoundingClientRect();
        parallaxX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        parallaxY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.008;
        velX = dy * 0.005;
        targetRotY += velY;
        targetRotX = THREE.MathUtils.clamp(targetRotX + velX, -0.9, 0.9);
      };
      const onPointerUp = () => {
        dragging = false;
        el.style.cursor = "grab";
      };
      el.addEventListener("pointerdown", onPointerDown);
      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerUp);
      el.addEventListener("pointerleave", onPointerUp);

      // ---- Resize ----
      const resize = () => {
        const w = mount.clientWidth || 1;
        const h = mount.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(mount);

      // ---- Visibility: pause off-screen ----
      let visible = true;
      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0.05 }
      );
      io.observe(mount);

      // ---- Animation loop ----
      const clock = new THREE.Clock();
      let raf = 0;
      const idleSpeed = reduceMotion ? 0.02 : 0.22;

      const animate = () => {
        raf = requestAnimationFrame(animate);
        if (!visible) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        if (!dragging) {
          targetRotY += velY + idleSpeed * dt;
          targetRotX = THREE.MathUtils.clamp(targetRotX + velX, -0.9, 0.9);
          velY *= 0.94;
          velX *= 0.94;
          // ease tilt back toward rest
          targetRotX += (0.12 - targetRotX) * 0.004;
        }

        smoothParX += (parallaxX - smoothParX) * 0.045;
        smoothParY += (parallaxY - smoothParY) * 0.045;

        root.rotation.y += (targetRotY - root.rotation.y) * 0.08;
        root.rotation.x += (targetRotX - root.rotation.x) * 0.08;
        root.position.y = reduceMotion ? 0 : Math.sin(t * 0.9) * 0.14;
        root.position.x = smoothParX * 0.35;

        core.rotation.y = t * (reduceMotion ? 0.02 : 0.22);
        core.rotation.z = 0.28 + Math.sin(t * 0.35) * 0.05;
        core.rotation.x = Math.sin(t * 0.28) * 0.08;
        shell.rotation.y = -t * (reduceMotion ? 0.01 : 0.07);
        shell.rotation.x = t * (reduceMotion ? 0.005 : 0.045);

        for (const ring of rings) {
          ring.rotation.z += ring.userData.speed * dt * (reduceMotion ? 0.15 : 1);
        }

        dustInk.rotation.y = t * (reduceMotion ? 0.004 : 0.03);
        dustOx.rotation.y = -t * (reduceMotion ? 0.003 : 0.045);
        dustOx.rotation.x = Math.sin(t * 0.12) * 0.12;

        for (const shard of shards) {
          shard.rotation.x += shard.userData.spin * dt;
          shard.rotation.y += shard.userData.spin * 0.8 * dt;
          shard.position.y =
            shard.userData.baseY +
            (reduceMotion ? 0 : Math.sin(t * 1.1 + shard.userData.phase) * 0.16);
        }

        camera.position.x = smoothParX * 0.7;
        camera.position.y = 0.4 - smoothParY * 0.5;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      animate();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerUp);
        el.removeEventListener("pointerleave", onPointerUp);
        for (const d of disposables) d.dispose?.();
        renderer.dispose();
        if (el.parentElement === mount) mount.removeChild(el);
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Interactive 3D sculpture — drag to rotate"
      className={`relative mx-auto select-none ${className}`}
    >
      <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap border-2 border-ink bg-ivory px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-ink">
        Drag to rotate
      </span>
    </div>
  );
}
