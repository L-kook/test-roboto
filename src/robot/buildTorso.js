import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createCoolingFan,
  createLinearActuator,
  registerExplodable,
  registerLayerObject,
  tagHierarchy
} from './meshHelpers.js';

export function buildTorsoAndPelvis(mats, registry) {
  const pelvisRoot = new THREE.Group();
  pelvisRoot.position.set(0, 0.915, 0);

  // ==================== 1. PELVIS CHASSIS (skeleton) ====================
  const pelvisFrame = new THREE.Group();

  const pelvisBlock = new THREE.Mesh(
    new RoundedBoxGeometry(0.215, 0.095, 0.135, 4, 0.016),
    mats.titaniumFrame
  );
  pelvisBlock.position.set(0, 0.025, 0);
  pelvisFrame.add(pelvisBlock);

  // Left & right hip clevis yokes (hip joints sit at X = ±0.115, Y = 0 local)
  for (const side of [-1, 1]) {
    const yoke = new THREE.Mesh(
      new RoundedBoxGeometry(0.056, 0.072, 0.11, 3, 0.01),
      mats.darkAnodized
    );
    yoke.position.set(side * 0.108, 0.005, 0);
    pelvisFrame.add(yoke);
  }

  // Lower saddle plate
  const saddle = new THREE.Mesh(
    new RoundedBoxGeometry(0.115, 0.055, 0.11, 4, 0.014),
    mats.darkAnodized
  );
  saddle.position.set(0, -0.032, 0);
  pelvisFrame.add(saddle);

  tagHierarchy(pelvisFrame, { subsystem: 'skeleton', partId: 'pelvis_pdu' });
  registerLayerObject(registry, 'skeleton', pelvisFrame);
  pelvisRoot.add(pelvisFrame);

  // ==================== 2. PELVIC PDU & SUPERCAPACITORS (power) ====================
  const pduGroup = new THREE.Group();
  pduGroup.position.set(0, 0.045, 0.045);

  const pduBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.145, 0.068, 0.058, 3, 0.008),
    mats.actuatorHousing
  );
  pduGroup.add(pduBox);

  // Twin high-current supercapacitors mounted prominently on front-sides of PDU
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.021, 0.021, 0.078, 20),
      mats.capacitorBody
    );
    cap.position.set(side * 0.052, 0.006, 0.022);
    pduGroup.add(cap);

    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.017, 0.019, 0.008, 18),
      mats.chromePiston
    );
    capTop.position.set(side * 0.052, 0.047, 0.022);
    pduGroup.add(capTop);

    const terminal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.012, 12),
      mats.brassFitting
    );
    terminal.position.set(side * 0.052, 0.055, 0.022);
    pduGroup.add(terminal);
  }

  // High-voltage copper busbar + orange safety shroud across front
  const busBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.078, 0.018, 0.014, 2, 0.003),
    mats.hvOrange
  );
  busBar.position.set(0, 0.012, 0.032);
  pduGroup.add(busBar);

  const pduLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.006, 0.006),
    mats.glowAmber
  );
  pduLed.position.set(0, -0.016, 0.031);
  pduGroup.add(pduLed);

  tagHierarchy(pduGroup, { subsystem: 'power', partId: 'pelvis_pdu' });
  registerLayerObject(registry, 'power', pduGroup);
  registerExplodable(registry, pduGroup, [0, -0.04, 0.22]);
  pelvisRoot.add(pduGroup);

  // ==================== 3. PELVIC ARMOR SHELL (shell) ====================
  const pelvisShell = new THREE.Group();

  const frontPelvisPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.185, 0.115, 0.042, 4, 0.014),
    mats.shellWhite
  );
  frontPelvisPlate.position.set(0, 0.012, 0.092);
  frontPelvisPlate.rotation.x = 0.14;
  registerExplodable(registry, frontPelvisPlate, [0, -0.04, 0.34]);
  pelvisShell.add(frontPelvisPlate);

  const rearPelvisPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.205, 0.118, 0.046, 4, 0.016),
    mats.shellWhite
  );
  rearPelvisPlate.position.set(0, 0.015, -0.088);
  rearPelvisPlate.rotation.x = -0.1;
  registerExplodable(registry, rearPelvisPlate, [0, -0.03, -0.28]);
  pelvisShell.add(rearPelvisPlate);

  for (const side of [-1, 1]) {
    const hipWing = new THREE.Mesh(
      new RoundedBoxGeometry(0.036, 0.092, 0.142, 4, 0.012),
      mats.shellDark
    );
    hipWing.position.set(side * 0.132, 0.038, 0.0);
    hipWing.rotation.z = side * -0.14;
    registerExplodable(registry, hipWing, [side * 0.20, 0, 0]);
    pelvisShell.add(hipWing);
  }

  tagHierarchy(pelvisShell, { subsystem: 'shell', partId: 'armor_shell' });
  registerLayerObject(registry, 'shell', pelvisShell);
  pelvisRoot.add(pelvisShell);

  // ==================== 4. ARTICULATED LUMBAR SPINE (skeleton) ====================
  const lumbarGroup = new THREE.Group();
  lumbarGroup.position.set(0, 0.082, 0);

  // 3-segment titanium vertebrae with elastomer damping discs
  for (let i = 0; i < 3; i++) {
    const y = i * 0.048 + 0.022;
    const vertebra = new THREE.Mesh(
      new RoundedBoxGeometry(0.084 - i * 0.004, 0.028, 0.072, 3, 0.008),
      mats.titaniumFrame
    );
    vertebra.position.set(0, y, -0.016);
    lumbarGroup.add(vertebra);

    // Dorsal spinous fin
    const fin = new THREE.Mesh(
      new RoundedBoxGeometry(0.018, 0.024, 0.032, 2, 0.004),
      mats.darkAnodized
    );
    fin.position.set(0, y, -0.056);
    lumbarGroup.add(fin);

    // Damping cushion
    const damper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.016, 18),
      mats.rubberDampener
    );
    damper.position.set(0, y + 0.022, -0.016);
    lumbarGroup.add(damper);
  }

  // Dual front-lateral ball-screw waist actuators
  const waistPistons = [];
  for (const side of [-1, 1]) {
    const act = createLinearActuator(mats, { length: 0.162, barrelRadius: 0.015 });
    act.group.position.set(side * 0.082, 0.165, 0.036);
    act.group.rotation.z = side * -0.10;
    act.group.rotation.x = 0.08;
    lumbarGroup.add(act.group);
    waistPistons.push(act);

    // Rear stabilizing piston
    const rearAct = createLinearActuator(mats, { length: 0.155, barrelRadius: 0.012 });
    rearAct.group.position.set(side * 0.054, 0.16, -0.058);
    rearAct.group.rotation.x = -0.07;
    lumbarGroup.add(rearAct.group);
    waistPistons.push(rearAct);
  }

  tagHierarchy(lumbarGroup, { subsystem: 'skeleton', partId: 'lumbar_spine' });
  registerLayerObject(registry, 'skeleton', lumbarGroup);
  pelvisRoot.add(lumbarGroup);

  // ==================== 5. UPPER TORSO PIVOT (world Y = 1.15) ====================
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.235, 0);
  pelvisRoot.add(torsoPivot);

  // --- 5A. Titanium Thoracic Cage & Clavicle Yoke (skeleton) ---
  const thoraxFrame = new THREE.Group();

  // Lower thoracic bulkhead
  const lowerBulkhead = new THREE.Mesh(
    new RoundedBoxGeometry(0.22, 0.028, 0.155, 3, 0.008),
    mats.titaniumFrame
  );
  lowerBulkhead.position.set(0, 0.015, -0.005);
  thoraxFrame.add(lowerBulkhead);

  // Upper clavicle structural beam spanning between shoulders
  const clavicleBeam = new THREE.Mesh(
    new RoundedBoxGeometry(0.415, 0.044, 0.086, 4, 0.012),
    mats.titaniumFrame
  );
  clavicleBeam.position.set(0, 0.268, -0.004);
  thoraxFrame.add(clavicleBeam);

  // Dual vertical dorsal spine rails
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(
      new RoundedBoxGeometry(0.028, 0.28, 0.038, 3, 0.006),
      mats.darkAnodized
    );
    rail.position.set(side * 0.095, 0.145, -0.056);
    thoraxFrame.add(rail);

    // Diagonal structural truss strut from lower bulkhead to shoulder mount
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.285, 12),
      mats.titaniumFrame
    );
    strut.position.set(side * 0.145, 0.148, 0.0);
    strut.rotation.z = side * -0.26;
    thoraxFrame.add(strut);

    // 3 sculpted curved structural side ribs per side
    for (let r = 0; r < 3; r++) {
      const ry = 0.068 + r * 0.072;
      const rx = 0.118 + r * 0.016;
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(0.078, 0.009, 10, 20, Math.PI * 0.78),
        mats.titaniumFrame
      );
      rib.position.set(side * (rx - 0.045), ry, 0.008);
      rib.rotation.x = Math.PI / 2;
      rib.rotation.z = side > 0 ? -Math.PI * 0.38 : Math.PI * 0.62;
      thoraxFrame.add(rib);
    }
  }

  tagHierarchy(thoraxFrame, { subsystem: 'skeleton', partId: 'lumbar_spine' });
  registerLayerObject(registry, 'skeleton', thoraxFrame);
  torsoPivot.add(thoraxFrame);

  // --- 5B. Central 4680 Solid-State Battery Module (power) ---
  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(0, 0.095, 0.016);

  // Machined open-side CNC battery cradle
  const battTopPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.164, 0.012, 0.098, 2, 0.003),
    mats.darkAnodized
  );
  battTopPlate.position.y = 0.056;
  const battBotPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.164, 0.012, 0.098, 2, 0.003),
    mats.darkAnodized
  );
  battBotPlate.position.y = -0.056;
  batteryGroup.add(battTopPlate, battBotPlate);

  // 4 Vertical titanium tie rods at corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tie = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0045, 0.0045, 0.116, 10),
        mats.chromePiston
      );
      tie.position.set(sx * 0.074, 0, sz * 0.042);
      batteryGroup.add(tie);
    }
  }

  // 12 High-Detail Cylindrical 4680 Solid-State Battery Cells (6 cols x 2 rows visible)
  const cellGeo = new THREE.CylinderGeometry(0.0115, 0.0115, 0.098, 16);
  const capGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.006, 12);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const x = -0.0625 + col * 0.025;
      const z = -0.015 + row * 0.030;
      const cell = new THREE.Mesh(cellGeo, mats.batteryCell);
      cell.position.set(x, 0, z);
      cell.rotation.y = Math.PI * 0.5;
      batteryGroup.add(cell);

      const cap = new THREE.Mesh(capGeo, mats.chromePiston);
      cap.position.set(x, 0.051, z);
      batteryGroup.add(cap);
    }
  }

  // Top BMS (Battery Management System) green-gold PCB strip
  const bmsPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.148, 0.005, 0.078),
    mats.pcbBoard
  );
  bmsPcb.position.y = 0.064;
  batteryGroup.add(bmsPcb);

  // Front nickel collector bar & glowing 5-bar charge telemetry indicator
  const frontRail = new THREE.Mesh(
    new RoundedBoxGeometry(0.152, 0.022, 0.01, 2, 0.003),
    mats.actuatorHousing
  );
  frontRail.position.set(0, -0.036, 0.05);
  batteryGroup.add(frontRail);

  for (let b = 0; b < 5; b++) {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.007, 0.004),
      b < 4 ? mats.glowEmerald : mats.glowCyan
    );
    seg.position.set(-0.048 + b * 0.024, -0.036, 0.056);
    batteryGroup.add(seg);
  }

  // Side high-voltage Anderson orange quick-disconnect plug
  const hvPlug = new THREE.Mesh(
    new RoundedBoxGeometry(0.022, 0.034, 0.026, 2, 0.004),
    mats.hvOrange
  );
  hvPlug.position.set(-0.088, 0.012, 0.01);
  batteryGroup.add(hvPlug);

  tagHierarchy(batteryGroup, { subsystem: 'power', partId: 'battery_pack' });
  registerLayerObject(registry, 'power', batteryGroup);
  registerExplodable(registry, batteryGroup, [0, -0.03, 0.26]);
  torsoPivot.add(batteryGroup);

  // --- 5C. Dual-SoC AI Neural Compute Core (compute) ---
  const computeGroup = new THREE.Group();
  computeGroup.position.set(0, 0.228, 0.024);
  computeGroup.rotation.x = -0.14;

  // Main multi-layer PCB motherboard
  const mainPcb = new THREE.Mesh(
    new RoundedBoxGeometry(0.172, 0.098, 0.008, 2, 0.002),
    mats.pcbBoard
  );
  computeGroup.add(mainPcb);

  // Back EMI aluminum shield frame
  const shieldBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.178, 0.104, 0.006, 2, 0.002),
    mats.darkAnodized
  );
  shieldBack.position.z = -0.007;
  computeGroup.add(shieldBack);

  // Dual Tensor AI SoC processors with gold package frames & finned coldplates
  const computeFans = [];
  for (const side of [-1, 1]) {
    const x = side * 0.044;
    const substrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.048, 0.006),
      mats.brassFitting
    );
    substrate.position.set(x, 0.006, 0.007);
    computeGroup.add(substrate);

    const die = new THREE.Mesh(
      new RoundedBoxGeometry(0.038, 0.038, 0.009, 2, 0.002),
      mats.siliconDie
    );
    die.position.set(x, 0.006, 0.012);
    computeGroup.add(die);

    // Micro-fin heatsink fins mounted above die
    for (let f = -3; f <= 3; f++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.0025, 0.044, 0.016),
        mats.heatsinkAlum
      );
      fin.position.set(x + f * 0.0055, 0.006, 0.022);
      computeGroup.add(fin);
    }

    // Miniature blower fan over each compute die
    const miniFan = createCoolingFan(mats, { radius: 0.019, depth: 0.008 });
    miniFan.group.position.set(x, 0.006, 0.034);
    computeGroup.add(miniFan.group);
    computeFans.push(miniFan.rotor);
  }

  // Central copper vapor-chamber heatpipe bridge
  const heatPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.145, 12),
    mats.copperWinding
  );
  heatPipe.rotation.z = Math.PI / 2;
  heatPipe.position.set(0, -0.028, 0.016);
  computeGroup.add(heatPipe);

  // Pulsing cyan neural heartbeat status bar at center top
  const neuralBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.088, 0.007, 0.008, 2, 0.002),
    mats.glowCyan
  );
  neuralBar.position.set(0, 0.040, 0.012);
  computeGroup.add(neuralBar);

  tagHierarchy(computeGroup, { subsystem: 'compute', partId: 'ai_compute_core' });
  registerLayerObject(registry, 'compute', computeGroup);
  registerExplodable(registry, computeGroup, [0, 0.09, 0.30]);
  torsoPivot.add(computeGroup);

  // --- 5D. Dorsal Micro-Channel Liquid Cooling Radiator, Dual Fans & Reservoir (thermal) ---
  const thermalGroup = new THREE.Group();
  thermalGroup.position.set(0, 0.172, -0.096);

  // Hollow 4-bar CNC Radiator Perimeter Frame (reveals aluminum cooling fins inside!)
  const radTop = new THREE.Mesh(
    new RoundedBoxGeometry(0.192, 0.016, 0.032, 2, 0.003),
    mats.darkAnodized
  );
  radTop.position.set(0, 0.078, 0);
  const radBot = new THREE.Mesh(
    new RoundedBoxGeometry(0.192, 0.016, 0.032, 2, 0.003),
    mats.darkAnodized
  );
  radBot.position.set(0, -0.078, 0);
  const radLeft = new THREE.Mesh(
    new RoundedBoxGeometry(0.014, 0.168, 0.032, 2, 0.003),
    mats.darkAnodized
  );
  radLeft.position.set(-0.089, 0, 0);
  const radRight = new THREE.Mesh(
    new RoundedBoxGeometry(0.014, 0.168, 0.032, 2, 0.003),
    mats.darkAnodized
  );
  radRight.position.set(0.089, 0, 0);
  thermalGroup.add(radTop, radBot, radLeft, radRight);

  // Dark inner backer core (thin, centered) so fins pop with contrast
  const radCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.168, 0.142, 0.006),
    mats.carbonStructural
  );
  radCore.position.z = 0.008;
  thermalGroup.add(radCore);

  // Horizontal aluminum cooling fin array (now completely visible behind fans!)
  for (let i = -7; i <= 7; i++) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.166, 0.0036, 0.024),
      mats.heatsinkAlum
    );
    fin.position.set(0, i * 0.0095, -0.002);
    thermalGroup.add(fin);
  }

  // Dual large exhaust fans mounted on rear face of radiator
  const radiatorFans = [];
  for (const side of [-1, 1]) {
    const fan = createCoolingFan(mats, { radius: 0.039, depth: 0.014 });
    fan.group.position.set(side * 0.044, 0.026, -0.020);
    thermalGroup.add(fan.group);
    radiatorFans.push(fan.rotor);
  }

  // Translucent Coolant Expansion Reservoir Tank (lower right of radiator)
  const reservoirGroup = new THREE.Group();
  reservoirGroup.position.set(0.052, -0.088, -0.004);

  const tankGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.095, 20),
    mats.reservoirGlass
  );
  reservoirGroup.add(tankGlass);

  const liquidCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.019, 0.074, 18),
    mats.coolantLiquid
  );
  liquidCore.position.y = -0.006;
  reservoirGroup.add(liquidCore);

  const tankTopCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.014, 20),
    mats.titaniumFrame
  );
  tankTopCap.position.y = 0.050;
  const tankBotCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.014, 20),
    mats.titaniumFrame
  );
  tankBotCap.position.y = -0.050;
  reservoirGroup.add(tankTopCap, tankBotCap);

  // Micro Centrifugal Coolant Pump (lower left of radiator)
  const pumpBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.036, 20),
    mats.actuatorHousing
  );
  pumpBody.rotation.x = Math.PI / 2;
  pumpBody.position.set(-0.046, -0.088, -0.004);
  thermalGroup.add(pumpBody);

  const pumpCopper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.020, 0.020, 0.040, 18),
    mats.copperWinding
  );
  pumpCopper.rotation.x = Math.PI / 2;
  pumpCopper.position.set(-0.046, -0.088, -0.004);
  thermalGroup.add(pumpCopper);

  thermalGroup.add(reservoirGroup);

  tagHierarchy(thermalGroup, { subsystem: 'thermal', partId: 'radiator_cooling' });
  registerLayerObject(registry, 'thermal', thermalGroup);
  registerExplodable(registry, thermalGroup, [0, 0.04, -0.26]);
  torsoPivot.add(thermalGroup);

  // --- 5E. Outer Sculpted Contoured Torso Armor Panels (shell) ---
  const torsoShell = new THREE.Group();

  // Contoured curved upper chest carapace (split Left & Right sculpted pectoral shells)
  for (const side of [-1, 1]) {
    const pecGroup = new THREE.Group();
    const pec = new THREE.Mesh(
      new RoundedBoxGeometry(0.145, 0.132, 0.034, 5, 0.015),
      mats.shellWhite
    );
    pec.position.set(side * 0.078, 0.214, 0.100);
    pec.rotation.y = side * -0.22;
    pec.rotation.x = -0.14;
    pec.rotation.z = side * -0.04;
    pecGroup.add(pec);

    // Sculpted lower pectoral chamfer accent
    const intake = new THREE.Mesh(
      new RoundedBoxGeometry(0.082, 0.022, 0.018, 3, 0.006),
      mats.shellDark
    );
    intake.position.set(side * 0.088, 0.145, 0.104);
    intake.rotation.y = side * -0.22;
    intake.rotation.x = 0.12;
    pecGroup.add(intake);

    registerExplodable(registry, pecGroup, [side * 0.14, 0.06, 0.42]);
    torsoShell.add(pecGroup);
  }

  // Central sternum sleek smoked glass telemetry viewport (peeks into AI core)
  const sternumGlass = new THREE.Mesh(
    new RoundedBoxGeometry(0.052, 0.098, 0.014, 3, 0.006),
    mats.shellVisor
  );
  sternumGlass.position.set(0, 0.216, 0.114);
  sternumGlass.rotation.x = -0.14;
  registerExplodable(registry, sternumGlass, [0, 0.08, 0.48]);
  torsoShell.add(sternumGlass);

  // Tapered segmented abdominal curved shell plates (2 sleek overlapping shells)
  const abPlateUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.114, 0.098, 0.072, 24, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
    mats.shellWhite
  );
  abPlateUpper.scale.set(1.22, 1.0, 0.94);
  abPlateUpper.position.set(0, 0.102, 0.014);
  registerExplodable(registry, abPlateUpper, [0, -0.01, 0.44]);
  torsoShell.add(abPlateUpper);

  const abPlateLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.096, 0.084, 0.064, 24, 1, true, -Math.PI * 0.32, Math.PI * 0.64),
    mats.shellDark
  );
  abPlateLower.scale.set(1.18, 1.0, 0.92);
  abPlateLower.position.set(0, 0.036, 0.014);
  registerExplodable(registry, abPlateLower, [0, -0.05, 0.42]);
  torsoShell.add(abPlateLower);

  // Upper collar / clavicle shoulder guards & curved side rib shells
  for (const side of [-1, 1]) {
    const collar = new THREE.Mesh(
      new RoundedBoxGeometry(0.146, 0.028, 0.125, 4, 0.012),
      mats.shellWhite
    );
    collar.position.set(side * 0.116, 0.296, 0.0);
    collar.rotation.z = side * -0.14;
    registerExplodable(registry, collar, [side * 0.12, 0.20, 0.0]);
    torsoShell.add(collar);

    // Curved tapered side rib fairing wrapping naturally around ribcage
    const thetaStart = side > 0 ? Math.PI * 0.26 : Math.PI * 1.26;
    const sideFairing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.132, 0.106, 0.195, 20, 1, true, thetaStart, Math.PI * 0.48),
      mats.shellDark
    );
    sideFairing.scale.set(1.24, 1.0, 0.88);
    sideFairing.position.set(0, 0.135, 0.002);
    registerExplodable(registry, sideFairing, [side * 0.28, 0.02, 0.0]);
    torsoShell.add(sideFairing);
  }

  // Rear aerodynamic contoured dorsal backpack cowling
  const backCowling = new THREE.Group();
  const backMain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.138, 0.112, 0.272, 24, 1, true, Math.PI * 0.66, Math.PI * 0.68),
    mats.shellWhite
  );
  backMain.scale.set(1.18, 1.0, 1.24);
  backMain.position.set(0, 0.168, -0.012);
  backCowling.add(backMain);

  // Louvered dark exhaust grille cutouts on backpack
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(
      new RoundedBoxGeometry(0.138, 0.012, 0.012, 2, 0.003),
      mats.shellDark
    );
    vent.position.set(0, 0.238 - i * 0.026, -0.166);
    backCowling.add(vent);
  }
  registerExplodable(registry, backCowling, [0, 0.05, -0.46]);
  torsoShell.add(backCowling);

  tagHierarchy(torsoShell, { subsystem: 'shell', partId: 'armor_shell' });
  registerLayerObject(registry, 'shell', torsoShell);
  torsoPivot.add(torsoShell);

  return {
    pelvisRoot,
    torsoPivot,
    waistPistons,
    fans: [...computeFans, ...radiatorFans],
    liquidCore,
    neuralBar
  };
}
