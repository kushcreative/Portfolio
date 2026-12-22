// Shared by the dedicated worker and the main-thread fallback.
function createScene(canvas) {
  /* ── renderer / scene / camera — transparent, sized to the screen cutout only ── */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 300 / 250, 0.1, 20);

  /* ── soft studio lighting for the sculpture ── */
  const hemi = new THREE.HemisphereLight(0xdcead0, 0x0b140a, 0.8);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xeaffe2, 1.05);
  key.position.set(3, 4, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x4e9e49, 0.32);
  fill.position.set(-3, -1, 2.5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.4);
  rim.position.set(-2.5, 2, -3);
  scene.add(rim);

  const sculptureSpin = new THREE.Group();
  scene.add(sculptureSpin);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.64, 0.68, 0.11, 28),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(0x344f30).convertSRGBToLinear(), roughness: 0.55, metalness: 0.05 })
  );
  plinth.position.y = -0.64;
  sculptureSpin.add(plinth);

  const sculptureGeo = new THREE.TorusKnotGeometry(0.46, 0.145, 180, 22, 2, 5);
  const SculptMat = THREE.MeshPhysicalMaterial ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const sculptureMat = new SculptMat({
    color: new THREE.Color(0x79aa73).convertSRGBToLinear(),
    roughness: 0.4,
    metalness: 0.06,
    emissive: new THREE.Color(0x234e29).convertSRGBToLinear(),
    emissiveIntensity: 0.35
  });
  if (sculptureMat.clearcoat !== undefined) { sculptureMat.clearcoat = 0.25; sculptureMat.clearcoatRoughness = 0.4; }
  const sculpture = new THREE.Mesh(sculptureGeo, sculptureMat);
  sculpture.rotation.x = 0.35;
  sculptureSpin.add(sculpture);

  // Center the complete object while retaining the original mesh offsets.
  const bounds = new THREE.Box3().setFromObject(sculptureSpin);
  // Flatten the embedded bottom of the knot onto the closed pedestal top.
  // Bake its existing tilt first so the cut remains in the object's upright plane.
  sculptureGeo.rotateX(sculpture.rotation.x);
  sculpture.rotation.x = 0;
  const contactY = plinth.position.y + 0.055;
  const positions = sculptureGeo.attributes.position;
  for (let i = 0; i < positions.count; i++)
    positions.setY(i, Math.max(positions.getY(i), contactY));
  positions.needsUpdate = true;
  sculptureGeo.computeVertexNormals();
  sculptureGeo.computeBoundingSphere();
  const center = bounds.getCenter(new THREE.Vector3());
  for (const mesh of sculptureSpin.children) mesh.position.sub(center);
  const radius = bounds.getSize(new THREE.Vector3()).length() / 2;
  const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
  const limitingAngle = Math.min(halfFov, Math.atan(Math.tan(halfFov) * camera.aspect));
  camera.position.set(0, 0, radius / Math.sin(limitingAngle) * 1.12);
  sculptureSpin.scale.setScalar(1.1475);
  camera.near = camera.position.z - radius * 1.1475 - 0.2;
  camera.far = camera.position.z + radius * 1.1475 + 0.2;
  camera.updateProjectionMatrix();
  sculptureSpin.rotation.y = -0.45;

  // Gentle barrel distortion in display space, shared by both object materials.
  for (const material of [sculptureMat, plinth.material]) {
    material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nvec2 glassUV = gl_Position.xy / gl_Position.w;\ngl_Position.xy *= 0.997 + 0.003 * dot(glassUV, glassUV);');
    };
  }


  return ({width, height, quaternion}) => {
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    sculptureSpin.quaternion.fromArray(quaternion);
    renderer.render(scene, camera);
  };
}

if (typeof document === 'undefined') {
  importScripts('/studio/vendor/three.r128.min.js');
  let render;
  self.onmessage = ({data}) => {
    if (data.canvas) render = createScene(data.canvas);
    else render(data);
    self.postMessage('ready');
  };
  self.postMessage('loaded');
}
