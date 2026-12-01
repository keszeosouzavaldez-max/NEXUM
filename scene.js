/* NEXUM portal: procedural WebGL scene. The rest of the page works without WebGL. */
(() => {
  'use strict';
  const canvas = document.getElementById('portal-canvas');
  const art = document.querySelector('.hero-art');
  const toggle = document.querySelector('.motion-toggle');
  if (!canvas || !art || !toggle || !window.THREE) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'});
  } catch (_) { return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0.65, 8.3);
  camera.lookAt(0, 0.15, 0);
  scene.add(new THREE.AmbientLight(0xbcc4ff, 1.2));
  const cyanLight = new THREE.PointLight(0x77fff0, 30, 12);
  cyanLight.position.set(-2.8, 2.5, 3.4);
  scene.add(cyanLight);
  const purpleLight = new THREE.PointLight(0x9e4dff, 38, 12);
  purpleLight.position.set(2.8, 1.1, 1);
  scene.add(purpleLight);
  const whiteLight = new THREE.PointLight(0xffffff, 12, 10);
  whiteLight.position.set(0, 3, 4);
  scene.add(whiteLight);

  const root = new THREE.Group();
  scene.add(root);
  const darkMetal = new THREE.MeshStandardMaterial({color:0x181522, metalness:0.72, roughness:0.32});
  const darkPurple = new THREE.MeshStandardMaterial({color:0x302348, metalness:0.72, roughness:0.29});
  const cyan = new THREE.MeshStandardMaterial({color:0x91fff0, emissive:0x38e7d4, emissiveIntensity:1.6, metalness:0.35, roughness:0.25});
  const pink = new THREE.MeshStandardMaterial({color:0xff75c8, emissive:0xa9338a, emissiveIntensity:1.3, metalness:0.25, roughness:0.3});
  const gold = new THREE.MeshStandardMaterial({color:0xe7c6a4, metalness:0.8, roughness:0.3});
  const box = (w,h,d,material,x,y,z,parent=root) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  };
  const torus = (radius,tube,material,rotationX=0,parent=root) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,96),material);
    mesh.rotation.x = rotationX; parent.add(mesh); return mesh;
  };
  const pedestal = new THREE.Group();
  pedestal.position.y = -1.75;
  root.add(pedestal);
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9,2.0,0.22,72),darkMetal);
  pedestal.add(disk);
  const diskTop = new THREE.Mesh(new THREE.CylinderGeometry(1.72,1.72,0.06,72),darkPurple);
  diskTop.position.y = 0.14; pedestal.add(diskTop);
  for (const r of [1.32,1.73]) {const ring = torus(r,0.014,cyan,Math.PI/2,pedestal);ring.position.y=0.18;}
  const lowerRing = torus(1.93,0.018,pink,Math.PI/2,pedestal); lowerRing.position.y=0.01;

  // A stylized torii gate with a shaped curved roof and luminous inset bars.
  const gate = new THREE.Group();
  gate.position.z = -0.65; gate.position.y = -0.1; root.add(gate);
  for (const side of [-1,1]) {
    box(0.22,2.9,0.26,darkMetal,side*1.21,-0.05,0,gate);
    box(0.055,2.35,0.035,cyan,side*1.21,0.0,0.15,gate);
    box(0.31,0.15,0.34,gold,side*1.21,-1.43,0,gate);
    box(0.31,0.13,0.32,darkPurple,side*1.21,1.31,0,gate);
  }
  box(2.68,0.20,0.27,darkMetal,0,0.82,0,gate);
  box(2.48,0.035,0.29,pink,0,0.82,0.01,gate);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-1.68,1.35); roofShape.lineTo(1.68,1.35);
  roofShape.lineTo(1.72,1.56); roofShape.quadraticCurveTo(1.38,1.43,1.18,1.46);
  roofShape.lineTo(-1.18,1.46); roofShape.quadraticCurveTo(-1.38,1.43,-1.72,1.56);
  roofShape.lineTo(-1.68,1.35);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape,{depth:0.34,bevelEnabled:false}),darkMetal);
  roof.position.z=-0.18; gate.add(roof);
  box(2.75,0.035,0.36,cyan,0,1.37,0,gate);
  box(0.30,0.28,0.12,gold,0,1.06,0.17,gate);
  // Crystal, orbiting rings and small floating geometric satellites.
  const core = new THREE.Group();
  core.position.set(0,0.1,0.15); root.add(core);
  const crystalMaterial = new THREE.MeshStandardMaterial({color:0xb6fff7,emissive:0x63cfcf,emissiveIntensity:0.9,metalness:0.52,roughness:0.18,flatShading:true});
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.56,0),crystalMaterial);
  crystal.scale.set(0.82,1.4,0.82); core.add(crystal);
  const crystalWire = new THREE.LineSegments(new THREE.EdgesGeometry(crystal.geometry),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.8}));
  crystalWire.scale.copy(crystal.scale); core.add(crystalWire);
  const orbitA = torus(0.98,0.012,cyan,0,core); orbitA.rotation.set(0.95,0.35,0.2);
  const orbitB = torus(1.16,0.009,pink,0,core); orbitB.rotation.set(-0.8,0.4,-0.4);
  const ringNode = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09,0),cyan);
  ringNode.position.set(0.95,0,0); orbitA.add(ringNode);
  const satelliteGeometry = new THREE.OctahedronGeometry(0.12,0);
  const satellites = [];
  for (let i=0;i<6;i++) {
    const mesh = new THREE.Mesh(satelliteGeometry,i%2 ? pink : cyan);
    mesh.position.set((i%2 ? 1 : -1)*(1.65+(i%3)*0.12),-0.7+i*0.31,0.35);
    root.add(mesh); satellites.push({mesh,y:mesh.position.y,phase:i*1.1});
  }
  const particleGeometry = new THREE.BufferGeometry();
  const points = [];
  // Fixed seed keeps the scene consistent on every load.
  let seed=731; const random=()=>{seed=(seed*16807)%2147483647; return (seed-1)/2147483646;};
  for(let i=0;i<90;i++){points.push((random()-0.5)*5.8,(random()-0.5)*4.6,(random()-0.5)*2.8);}
  particleGeometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  const particles = new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:0xc3fff6,size:0.025,transparent:true,opacity:0.7,sizeAttenuation:true}));
  root.add(particles);

  let active = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, frame = 0, elapsed = 0, lastTime = 0;
  let pointerX=0, pointerY=0, currentX=0, currentY=0;
  function resize() {
    const width=art.clientWidth, height=art.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    // Keep the entire portal in view on narrow and wide panels.
    camera.position.z = camera.aspect < 0.95 ? 9.5 : 8.3;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function animate(time) {
    frame=0;
    if (!active || !visible || document.hidden) {lastTime=0;return;}
    if (lastTime) elapsed+=Math.min((time-lastTime)/1000,0.05);
    lastTime=time;
    currentX+=(pointerX-currentX)*0.035; currentY+=(pointerY-currentY)*0.035;
    root.rotation.y=currentX*0.18 + Math.sin(elapsed*0.25)*0.08;
    root.rotation.x=currentY*0.09;
    core.position.y=0.1+Math.sin(elapsed*1.1)*0.10;
    crystal.rotation.y=elapsed*0.45; crystalWire.rotation.y=crystal.rotation.y;
    orbitA.rotation.z=elapsed*0.30; orbitB.rotation.z=-elapsed*0.22;
    satellites.forEach(({mesh,y,phase})=>{mesh.position.y=y+Math.sin(elapsed*1.1+phase)*0.11;mesh.rotation.y=elapsed*0.5+phase;});
    particles.rotation.y=elapsed*0.025;
    renderer.render(scene,camera);
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    toggle.setAttribute('aria-pressed',String(active));
    toggle.innerHTML=active ? 'Pausar movimento 3D <span aria-hidden="true">Ⅱ</span>' : 'Ativar movimento 3D <span aria-hidden="true">▶</span>';
    if (active && visible && !document.hidden && !frame) frame=requestAnimationFrame(animate);
    else if ((!active || !visible || document.hidden) && frame) {cancelAnimationFrame(frame);frame=0;lastTime=0;}
  }
  toggle.addEventListener('click',()=>{active=!active;sync();});
  art.addEventListener('pointermove',event=>{
    if (!active) return;
    const rect=art.getBoundingClientRect();
    pointerX=((event.clientX-rect.left)/rect.width-0.5)*2;
    pointerY=((event.clientY-rect.top)/rect.height-0.5)*2;
  });
  art.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:0.01}).observe(art);
  }
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();active=false;art.classList.remove('webgl-ready');toggle.hidden=true;sync();});
  resize();
  art.classList.add('webgl-ready');
  toggle.hidden=false;
  sync();
})();
