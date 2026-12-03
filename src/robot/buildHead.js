import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createLinearActuator,
  registerExplodable,
  registerLayerObject,
  tagHierarchy
} from './meshHelpers.js';

export function buildHeadAndNeck(mats, registry) {
  // Root sits snugly on clavicle beam (local y = 0.285 in torsoPivot => world y = 1.435)
  const neckRoot = new THREE.Group();
  neckRoot.position.set(0, 1.435, 0);

  // ==================== 1. NECK GIMBAL (skeleton) ====================
  const neckAssembly = new THREE.Group();

  // Seated thoracic cervical flange collar
  const seatCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.074, 0.022, 24),
    mats.titaniumFrame
  );
  seatCollar.position.y = 0.008;
  neckAssembly.add(seatCollar);

  // Yaw harmonic rotary ring base
  const yawBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.062, 0.024, 24),
    mats.actuatorHousing
  );
  yawBase.position.y = 0.028;
  neckAssembly.add(yawBase);

  const yawCopper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.015, 24),
    mats.copperWinding
  );
  yawCopper.position.y = 0.045;
  neckAssembly.add(yawCopper);

  // Central hollow spine stalk
  const neckSpine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.032, 0.095, 18),
    mats.titaniumFrame
  );
  neckSpine.position.set(0, 0.088, -0.008);
  neckAssembly.add(neckSpine);

  // Two hydraulic/servo pitch-roll struts at front-left & front-right of neck
  const neckStrutL = createLinearActuator(mats, { length: 0.092, barrelRadius: 0.0085 });
  neckStrutL.group.position.set(0.036, 0.125, 0.022);
  neckStrutL.group.rotation.z = -0.14;
  neckStrutL.group.rotation.x = 0.12;
  neckAssembly.add(neckStrutL.group);

  const neckStrutR = createLinearActuator(mats, { length: 0.092, barrelRadius: 0.0085 });
  neckStrutR.group.position.set(-0.036, 0.125, 0.022);
  neckStrutR.group.rotation.z = 0.14;
  neckStrutR.group.rotation.x = 0.12;
  neckAssembly.add(neckStrutR.group);

  // Rear neck tension damper rod
  const neckRear = createLinearActuator(mats, { length: 0.088, barrelRadius: 0.008 });
  neckRear.group.position.set(0, 0.122, -0.034);
  neckRear.group.rotation.x = -0.16;
  neckAssembly.add(neckRear.group);

  tagHierarchy(neckAssembly, { subsystem: 'skeleton', partId: 'neck_gimbal' });
  registerLayerObject(registry, 'skeleton', neckAssembly);
  neckRoot.add(neckAssembly);

  // ==================== 2. HEAD PIVOT (at y = 0.125 -> world y = 1.56) ====================
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.125, 0.004);
  neckRoot.add(headPivot);

  // --- 2A. Inner Cranial Titanium Frame (skeleton) ---
  const skullFrame = new THREE.Group();

  const craniumCore = new THREE.Mesh(
    new RoundedBoxGeometry(0.114, 0.116, 0.118, 4, 0.022),
    mats.darkAnodized
  );
  craniumCore.position.set(0, 0.072, -0.012);
  skullFrame.add(craniumCore);

  // Machined structural brow arch & jaw bridge
  const browBridge = new THREE.Mesh(
    new RoundedBoxGeometry(0.124, 0.020, 0.078, 3, 0.006),
    mats.titaniumFrame
  );
  browBridge.position.set(0, 0.120, 0.020);
  skullFrame.add(browBridge);

  const jawFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.088, 0.026, 0.076, 3, 0.008),
    mats.titaniumFrame
  );
  jawFrame.position.set(0, 0.006, 0.018);
  skullFrame.add(jawFrame);

  // Acoustic ear sensor hubs (left & right)
  for (const side of [-1, 1]) {
    const earHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.025, 0.016, 20),
      mats.actuatorHousing
    );
    earHub.rotation.z = Math.PI / 2;
    earHub.position.set(side * 0.068, 0.066, -0.008);
    skullFrame.add(earHub);

    const earRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.016, 0.0022, 8, 20),
      mats.glowCyan
    );
    earRing.rotation.y = Math.PI / 2;
    earRing.position.set(side * 0.077, 0.066, -0.008);
    skullFrame.add(earRing);
  }

  tagHierarchy(skullFrame, { subsystem: 'skeleton', partId: 'neck_gimbal' });
  registerLayerObject(registry, 'skeleton', skullFrame);
  headPivot.add(skullFrame);

  // --- 2B. Stereo RGB-D Optical Cameras & Fusion PCB (compute) ---
  const stereoGroup = new THREE.Group();

  // Horizontal precision stereo optical bar
  const optBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.106, 0.030, 0.024, 3, 0.006),
    mats.titaniumFrame
  );
  optBar.position.set(0, 0.068, 0.048);
  stereoGroup.add(optBar);

  // Dual multi-element optical camera barrels (tucked cleanly behind curved glass visor)
  for (const side of [-1, 1]) {
    const camUnit = new THREE.Group();
    camUnit.position.set(side * 0.034, 0.068, 0.064);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.018, 0.028, 24),
      mats.darkAnodized
    );
    barrel.rotation.x = Math.PI / 2;
    camUnit.add(barrel);

    const bezel = new THREE.Mesh(
      new THREE.TorusGeometry(0.0145, 0.0022, 8, 24),
      mats.titaniumFrame
    );
    bezel.position.z = 0.014;
    camUnit.add(bezel);

    const irisGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.010, 0.0016, 8, 24),
      mats.glowCyan
    );
    irisGlow.position.z = 0.0145;
    camUnit.add(irisGlow);

    const lens = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      mats.cameraLens
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.008;
    camUnit.add(lens);

    stereoGroup.add(camUnit);
  }

  // Center structured-light IR dot projector
  const irDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.0065, 0.016, 14),
    mats.brassFitting
  );
  irDot.rotation.x = Math.PI / 2;
  irDot.position.set(0, 0.068, 0.060);
  stereoGroup.add(irDot);

  // Internal Cranial Sensor Fusion PCB & IMU
  const headPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.092, 0.066, 0.006),
    mats.pcbBoard
  );
  headPcb.position.set(0, 0.060, 0.022);
  stereoGroup.add(headPcb);

  const imuChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.022, 0.01),
    mats.siliconDie
  );
  imuChip.position.set(0, 0.038, 0.028);
  stereoGroup.add(imuChip);

  tagHierarchy(stereoGroup, { subsystem: 'compute', partId: 'stereo_vision' });
  registerLayerObject(registry, 'compute', stereoGroup);
  registerExplodable(registry, stereoGroup, [0, 0.01, 0.14]);
  headPivot.add(stereoGroup);

  // --- 2C. Forehead 3D Solid-State LiDAR Scanner (compute) ---
  const lidarGroup = new THREE.Group();
  lidarGroup.position.set(0, 0.110, 0.056);

  const lidarHousing = new THREE.Mesh(
    new RoundedBoxGeometry(0.068, 0.026, 0.038, 3, 0.006),
    mats.actuatorHousing
  );
  lidarGroup.add(lidarHousing);

  // Spinning internal MEMS mirror drum
  const lidarRotor = new THREE.Group();
  lidarRotor.position.set(0, 0, 0.011);
  const mirrorDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.015, 6),
    mats.chromePiston
  );
  lidarRotor.add(mirrorDrum);

  const laserEmitter = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.005, 0.005),
    mats.glowCyan
  );
  lidarRotor.add(laserEmitter);
  lidarGroup.add(lidarRotor);

  // LiDAR smoked aperture glass
  const lidarWindow = new THREE.Mesh(
    new RoundedBoxGeometry(0.054, 0.015, 0.007, 2, 0.003),
    mats.lidarGlass
  );
  lidarWindow.position.z = 0.019;
  lidarGroup.add(lidarWindow);

  // Subtle volumetric scanning beam fan (uses shared material so clipping planes slice it cleanly)
  const scanBeamGeo = new THREE.ConeGeometry(0.08, 0.22, 4, 1, true);
  const scanBeam = new THREE.Mesh(scanBeamGeo, mats.lidarScanBeam);
  scanBeam.rotation.x = -Math.PI / 2;
  scanBeam.scale.set(1.45, 1.0, 0.25);
  scanBeam.position.z = 0.13;
  lidarGroup.add(scanBeam);

  tagHierarchy(lidarGroup, { subsystem: 'compute', partId: 'lidar_unit' });
  registerLayerObject(registry, 'compute', lidarGroup);
  registerExplodable(registry, lidarGroup, [0, 0.14, 0.12]);
  headPivot.add(lidarGroup);

  // --- 2D. Sleek Contoured Aerodynamic Helmet Shell (shell) ---
  // Note: Three.js SphereGeometry phi=0 is -X, phi=PI/2 is +Z (Front), phi=PI is +X, phi=1.5*PI is -Z (Rear)
  const helmetGroup = new THREE.Group();

  // Seamless upper cranial crown dome
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.098, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.34),
    mats.shellWhite
  );
  crown.scale.set(0.92, 1.08, 1.12);
  crown.position.set(0, 0.074, -0.004);
  registerExplodable(registry, crown, [0, 0.22, -0.02]);
  helmetGroup.add(crown);

  // Seamless rear occipital shell centered at -Z (phi = 1.5 * PI)
  const occiput = new THREE.Mesh(
    new THREE.SphereGeometry(0.097, 28, 20, Math.PI * 1.14, Math.PI * 0.72, Math.PI * 0.26, Math.PI * 0.62),
    mats.shellWhite
  );
  occiput.scale.set(0.92, 1.08, 1.14);
  occiput.position.set(0, 0.074, -0.006);
  registerExplodable(registry, occiput, [0, 0.03, -0.22]);
  helmetGroup.add(occiput);

  // Curved Left (+X, phi=PI) & Right (-X, phi=0) contoured temple shells
  for (const side of [-1, 1]) {
    const phiStart = side > 0 ? Math.PI * 0.80 : -Math.PI * 0.20;
    const temple = new THREE.Mesh(
      new THREE.SphereGeometry(0.098, 20, 18, phiStart, Math.PI * 0.40, Math.PI * 0.30, Math.PI * 0.56),
      mats.shellWhite
    );
    temple.scale.set(0.92, 1.08, 1.12);
    temple.position.set(0, 0.074, -0.004);
    registerExplodable(registry, temple, [side * 0.19, 0.02, 0]);
    helmetGroup.add(temple);
  }

  // Sculpted tapered lower chin fairing centered at +Z (phi = 0.5 * PI)
  const chinGuard = new THREE.Mesh(
    new THREE.SphereGeometry(0.096, 24, 14, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.72, Math.PI * 0.20),
    mats.shellWhite
  );
  chinGuard.scale.set(0.90, 1.08, 1.12);
  chinGuard.position.set(0, 0.074, -0.002);
  registerExplodable(registry, chinGuard, [0, -0.10, 0.18]);
  helmetGroup.add(chinGuard);

  // Seamless full-face curved smoked glass visor centered at +Z (phi = 0.5 * PI) in front of optics!
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.099, 32, 22, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.28, Math.PI * 0.45),
    mats.shellVisor
  );
  visor.scale.set(0.93, 1.08, 1.14);
  visor.position.set(0, 0.074, 0.002);
  registerExplodable(registry, visor, [0, 0.03, 0.26]);
  helmetGroup.add(visor);

  tagHierarchy(helmetGroup, { subsystem: 'shell', partId: 'armor_shell' });
  registerLayerObject(registry, 'shell', helmetGroup);
  headPivot.add(helmetGroup);

  return {
    neckRoot,
    headPivot,
    lidarRotor,
    scanBeam,
    neckStruts: [neckStrutL, neckStrutR, neckRear]
  };
}
