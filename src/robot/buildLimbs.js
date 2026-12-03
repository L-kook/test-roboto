import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createLinearActuator,
  createQddActuator,
  registerExplodable,
  registerLayerObject,
  tagHierarchy
} from './meshHelpers.js';

export function buildArms(mats, registry) {
  const arms = {};
  const gearCarriers = [];
  const pistons = [];

  for (const side of [-1, 1]) {
    const sideKey = side > 0 ? 'left' : 'right';

    // Attached inside torsoPivot at local (side * 0.232, 0.265, 0)
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.232, 0.265, 0);
    // Natural slight outward A-pose
    shoulderPivot.rotation.z = side * 0.09;

    // 1. Shoulder QDD Planetary Actuator
    const shoulderAct = createQddActuator(mats, {
      radius: 0.050,
      thickness: 0.062,
      axis: 'x'
    });
    if (side < 0) shoulderAct.group.rotation.y = Math.PI;
    gearCarriers.push(shoulderAct.gearCarrier);
    tagHierarchy(shoulderAct.group, { subsystem: 'skeleton', partId: 'shoulder_actuator' });
    registerLayerObject(registry, 'skeleton', shoulderAct.group);
    registerExplodable(registry, shoulderAct.group, [side * 0.08, 0.02, 0]);
    shoulderPivot.add(shoulderAct.group);

    // Shoulder roll secondary ring
    const rollRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.038, 0.044, 20),
      mats.darkAnodized
    );
    rollRing.rotation.x = Math.PI / 2;
    rollRing.position.set(side * 0.022, -0.042, 0);
    tagHierarchy(rollRing, { subsystem: 'skeleton', partId: 'shoulder_actuator' });
    registerLayerObject(registry, 'skeleton', rollRing);
    shoulderPivot.add(rollRing);

    // Sculpted curved shoulder pauldron armor (shell)
    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 22, 16, side > 0 ? 0 : Math.PI, Math.PI, 0.25, Math.PI * 0.62),
      mats.shellWhite
    );
    pauldron.scale.set(0.95, 1.18, 1.05);
    pauldron.position.set(side * 0.015, 0.008, 0);
    pauldron.rotation.z = side * -0.18;
    tagHierarchy(pauldron, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', pauldron);
    registerExplodable(registry, pauldron, [side * 0.24, 0.08, 0]);
    shoulderPivot.add(pauldron);

    // 2. Upper Arm (Humerus) Structural Frame
    const humerusFrame = new THREE.Group();
    for (const sz of [-1, 1]) {
      const spar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.010, 0.255, 12),
        mats.titaniumFrame
      );
      spar.position.set(side * 0.014, -0.168, sz * 0.020);
      humerusFrame.add(spar);
    }

    // Structural carbon core bar
    const humerusCore = new THREE.Mesh(
      new RoundedBoxGeometry(0.028, 0.21, 0.024, 3, 0.006),
      mats.carbonStructural
    );
    humerusCore.position.set(side * 0.014, -0.168, 0);
    humerusFrame.add(humerusCore);

    // Bicep linear ball-screw actuator driving elbow
    const bicepPiston = createLinearActuator(mats, { length: 0.215, barrelRadius: 0.014 });
    bicepPiston.group.position.set(side * 0.014, -0.068, 0.032);
    humerusFrame.add(bicepPiston.group);
    pistons.push(bicepPiston);

    tagHierarchy(humerusFrame, { subsystem: 'skeleton', partId: 'shoulder_actuator' });
    registerLayerObject(registry, 'skeleton', humerusFrame);
    shoulderPivot.add(humerusFrame);

    // Distributed Arm Motor Controller PCB (compute)
    const armPcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.010, 0.088, 0.042),
      mats.pcbBoard
    );
    armPcb.position.set(side * 0.034, -0.165, -0.008);
    tagHierarchy(armPcb, { subsystem: 'compute', partId: 'shoulder_actuator' });
    registerLayerObject(registry, 'compute', armPcb);
    registerExplodable(registry, armPcb, [side * 0.14, 0, -0.05]);
    shoulderPivot.add(armPcb);

    // Upper Arm Tapered Contoured Clamshell Armor (shell)
    const upperArmorOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.054,
        0.044,
        0.192,
        20,
        1,
        true,
        side > 0 ? -Math.PI * 0.08 : Math.PI * 0.92,
        Math.PI * 1.16
      ),
      mats.shellWhite
    );
    upperArmorOuter.position.set(side * 0.014, -0.166, 0);
    tagHierarchy(upperArmorOuter, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', upperArmorOuter);
    registerExplodable(registry, upperArmorOuter, [side * 0.25, 0, 0.04]);
    shoulderPivot.add(upperArmorOuter);

    const upperArmorInner = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.050,
        0.041,
        0.175,
        18,
        1,
        true,
        side > 0 ? Math.PI * 1.10 : Math.PI * 0.10,
        Math.PI * 0.80
      ),
      mats.shellDark
    );
    upperArmorInner.position.set(side * 0.014, -0.166, 0);
    tagHierarchy(upperArmorInner, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', upperArmorInner);
    registerExplodable(registry, upperArmorInner, [side * 0.12, 0, -0.10]);
    shoulderPivot.add(upperArmorInner);

    // 3. Elbow Pivot (local y = -0.295)
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(side * 0.014, -0.295, 0);
    elbowPivot.rotation.x = -0.18; // Slight natural relaxed elbow bend
    shoulderPivot.add(elbowPivot);

    const elbowAct = createQddActuator(mats, {
      radius: 0.038,
      thickness: 0.052,
      axis: 'x'
    });
    if (side < 0) elbowAct.group.rotation.y = Math.PI;
    gearCarriers.push(elbowAct.gearCarrier);
    tagHierarchy(elbowAct.group, { subsystem: 'skeleton', partId: 'shoulder_actuator' });
    registerLayerObject(registry, 'skeleton', elbowAct.group);
    elbowPivot.add(elbowAct.group);

    // 4. Forearm (Radius & Ulna) Frame
    const forearmFrame = new THREE.Group();
    for (const sx of [-1, 1]) {
      const bone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0085, 0.0072, 0.228, 12),
        mats.titaniumFrame
      );
      bone.position.set(sx * 0.015, -0.132, -0.005);
      forearmFrame.add(bone);
    }

    // Forearm twin tendon/wrist linear actuators
    const forearmPiston = createLinearActuator(mats, { length: 0.195, barrelRadius: 0.011 });
    forearmPiston.group.position.set(0, -0.042, 0.022);
    forearmFrame.add(forearmPiston.group);
    pistons.push(forearmPiston);

    tagHierarchy(forearmFrame, { subsystem: 'skeleton', partId: 'dexterous_hand' });
    registerLayerObject(registry, 'skeleton', forearmFrame);
    elbowPivot.add(forearmFrame);

    // Forearm Tapered Contoured Clamshell Armor (shell)
    const forearmFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.032, 0.195, 20, 1, true, -Math.PI * 0.48, Math.PI * 0.96),
      mats.shellWhite
    );
    forearmFront.position.set(0, -0.136, 0.004);
    tagHierarchy(forearmFront, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', forearmFront);
    registerExplodable(registry, forearmFront, [side * 0.14, 0, 0.20]);
    elbowPivot.add(forearmFront);

    const forearmBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.043, 0.030, 0.188, 20, 1, true, Math.PI * 0.54, Math.PI * 0.92),
      mats.shellDark
    );
    forearmBack.position.set(0, -0.136, 0.002);
    tagHierarchy(forearmBack, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', forearmBack);
    registerExplodable(registry, forearmBack, [side * 0.14, 0, -0.18]);
    elbowPivot.add(forearmBack);

    // 5. Wrist & 12-DOF Dexterous Hand (local y = -0.258)
    const handPivot = new THREE.Group();
    handPivot.position.set(0, -0.258, 0);
    elbowPivot.add(handPivot);

    const handFrame = new THREE.Group();

    // Wrist dual-axis gimbal
    const wristCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 0.024, 16),
      mats.actuatorHousing
    );
    handFrame.add(wristCyl);

    // Palm CNC housing (side-facing inward naturally)
    const palm = new THREE.Mesh(
      new RoundedBoxGeometry(0.026, 0.072, 0.068, 3, 0.007),
      mats.titaniumFrame
    );
    palm.position.set(0, -0.048, 0);
    handFrame.add(palm);

    // 4 visible copper micro-servo barrels embedded inside palm
    for (let m = 0; m < 4; m++) {
      const microServo = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0052, 0.0052, 0.044, 10),
        mats.copperWinding
      );
      microServo.position.set(side * -0.005, -0.046, -0.022 + m * 0.0145);
      handFrame.add(microServo);
    }

    // 4 Articulated multi-segment fingers
    const fingerPivots = [];
    const fingerSpecs = [
      { z: 0.024, len1: 0.030, len2: 0.024 },  // index
      { z: 0.008, len1: 0.034, len2: 0.026 },  // middle
      { z: -0.008, len1: 0.031, len2: 0.024 }, // ring
      { z: -0.023, len1: 0.025, len2: 0.019 }  // pinky
    ];

    for (const fs of fingerSpecs) {
      const fBase = new THREE.Group();
      fBase.position.set(0, -0.084, fs.z);
      fBase.rotation.z = side * -0.18;

      const knuckle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.0055, 0.011, 10),
        mats.brassFitting
      );
      knuckle.rotation.x = Math.PI / 2;
      fBase.add(knuckle);

      const seg1 = new THREE.Mesh(
        new RoundedBoxGeometry(0.010, fs.len1, 0.0095, 2, 0.003),
        mats.darkAnodized
      );
      seg1.position.y = -fs.len1 * 0.5;
      fBase.add(seg1);

      const fMid = new THREE.Group();
      fMid.position.y = -fs.len1;
      fMid.rotation.z = side * -0.26;

      const midPin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0045, 0.0045, 0.0095, 8),
        mats.brassFitting
      );
      midPin.rotation.x = Math.PI / 2;
      fMid.add(midPin);

      const seg2 = new THREE.Mesh(
        new RoundedBoxGeometry(0.0085, fs.len2, 0.0085, 2, 0.003),
        mats.titaniumFrame
      );
      seg2.position.y = -fs.len2 * 0.5;
      fMid.add(seg2);

      // Tactile fingertip sensor pad
      const tipPad = new THREE.Mesh(
        new THREE.SphereGeometry(0.0048, 8, 8),
        mats.glowCyan
      );
      tipPad.position.set(side * -0.002, -fs.len2, 0);
      fMid.add(tipPad);

      fBase.add(fMid);
      handFrame.add(fBase);
      fingerPivots.push({ base: fBase, mid: fMid, side });
    }

    // Opposable Thumb
    const thumbBase = new THREE.Group();
    thumbBase.position.set(side * -0.008, -0.044, 0.036);
    thumbBase.rotation.set(0.45, side * -0.35, side * -0.35);

    const tSeg1 = new THREE.Mesh(
      new RoundedBoxGeometry(0.011, 0.028, 0.011, 2, 0.003),
      mats.darkAnodized
    );
    tSeg1.position.y = -0.014;
    thumbBase.add(tSeg1);

    const tSeg2 = new THREE.Mesh(
      new RoundedBoxGeometry(0.0095, 0.022, 0.0095, 2, 0.003),
      mats.titaniumFrame
    );
    tSeg2.position.set(side * -0.003, -0.036, 0);
    tSeg2.rotation.z = side * -0.25;
    thumbBase.add(tSeg2);
    handFrame.add(thumbBase);

    tagHierarchy(handFrame, { subsystem: 'skeleton', partId: 'dexterous_hand' });
    registerLayerObject(registry, 'skeleton', handFrame);
    handPivot.add(handFrame);

    // Back-of-hand white armor cover
    const handShell = new THREE.Mesh(
      new RoundedBoxGeometry(0.014, 0.064, 0.062, 3, 0.005),
      mats.shellWhite
    );
    handShell.position.set(side * 0.016, -0.048, 0);
    tagHierarchy(handShell, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', handShell);
    registerExplodable(registry, handShell, [side * 0.16, 0, 0]);
    handPivot.add(handShell);

    arms[sideKey] = {
      shoulderPivot,
      elbowPivot,
      handPivot,
      fingerPivots
    };
  }

  return { arms, gearCarriers, pistons };
}

export function buildLegs(mats, registry) {
  const legs = {};
  const gearCarriers = [];
  const pistons = [];

  for (const side of [-1, 1]) {
    const sideKey = side > 0 ? 'left' : 'right';

    // Attached inside pelvisRoot at local (side * 0.115, 0, 0) -> world Y = 0.915
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.115, 0, 0);

    // 1. Hip High-Torque QDD Actuator
    const hipAct = createQddActuator(mats, {
      radius: 0.056,
      thickness: 0.068,
      axis: 'x'
    });
    if (side < 0) hipAct.group.rotation.y = Math.PI;
    gearCarriers.push(hipAct.gearCarrier);
    tagHierarchy(hipAct.group, { subsystem: 'skeleton', partId: 'knee_actuator' });
    registerLayerObject(registry, 'skeleton', hipAct.group);
    registerExplodable(registry, hipAct.group, [side * 0.10, 0, 0]);
    hipPivot.add(hipAct.group);

    // 2. Thigh (Femur) Structural Frame (spans 0 -> -0.42)
    const femurFrame = new THREE.Group();

    // Dual heavy CNC titanium femur beams
    for (const sx of [-1, 1]) {
      const beam = new THREE.Mesh(
        new RoundedBoxGeometry(0.018, 0.385, 0.034, 3, 0.005),
        mats.titaniumFrame
      );
      beam.position.set(sx * 0.028, -0.21, -0.008);
      femurFrame.add(beam);
    }

    // Central structural carbon box truss
    const femurCore = new THREE.Mesh(
      new RoundedBoxGeometry(0.044, 0.28, 0.052, 3, 0.008),
      mats.carbonStructural
    );
    femurCore.position.set(0, -0.20, -0.012);
    femurFrame.add(femurCore);

    // Heavy thigh linear ball-screw actuator driving knee extension
    const thighPiston = createLinearActuator(mats, { length: 0.335, barrelRadius: 0.020 });
    thighPiston.group.position.set(0, -0.058, 0.044);
    thighPiston.group.rotation.x = -0.04;
    femurFrame.add(thighPiston.group);
    pistons.push(thighPiston);

    tagHierarchy(femurFrame, { subsystem: 'skeleton', partId: 'knee_actuator' });
    registerLayerObject(registry, 'skeleton', femurFrame);
    hipPivot.add(femurFrame);

    // Thigh Motor Drive Controller PCB (compute)
    const thighPcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.125, 0.054),
      mats.pcbBoard
    );
    thighPcb.position.set(side * 0.046, -0.19, 0.002);
    tagHierarchy(thighPcb, { subsystem: 'compute', partId: 'knee_actuator' });
    registerLayerObject(registry, 'compute', thighPcb);
    registerExplodable(registry, thighPcb, [side * 0.15, 0, 0.04]);
    hipPivot.add(thighPcb);

    // Thigh Tapered Contoured Aerodynamic Clamshell Armor (shell)
    const thighFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.062, 0.315, 24, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
      mats.shellWhite
    );
    thighFront.scale.set(0.95, 1.0, 1.12);
    thighFront.position.set(side * 0.004, -0.205, 0.008);
    tagHierarchy(thighFront, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', thighFront);
    registerExplodable(registry, thighFront, [side * 0.14, 0.02, 0.26]);
    hipPivot.add(thighFront);

    const thighBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.078, 0.058, 0.300, 24, 1, true, Math.PI * 0.56, Math.PI * 0.88),
      mats.shellDark
    );
    thighBack.scale.set(0.94, 1.0, 1.06);
    thighBack.position.set(side * 0.004, -0.205, 0.0);
    tagHierarchy(thighBack, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', thighBack);
    registerExplodable(registry, thighBack, [side * 0.14, 0.02, -0.24]);
    hipPivot.add(thighBack);

    const thighOuterWing = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.084,
        0.064,
        0.265,
        16,
        1,
        true,
        side > 0 ? Math.PI * 0.30 : Math.PI * 1.30,
        Math.PI * 0.40
      ),
      mats.shellWhite
    );
    thighOuterWing.scale.set(0.98, 1.0, 1.06);
    thighOuterWing.position.set(side * 0.006, -0.195, 0);
    tagHierarchy(thighOuterWing, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', thighOuterWing);
    registerExplodable(registry, thighOuterWing, [side * 0.28, 0, 0]);
    hipPivot.add(thighOuterWing);

    // 3. Knee Pivot (local y = -0.42 -> world Y = 0.495)
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.42, 0.004);
    hipPivot.add(kneePivot);

    const kneeAct = createQddActuator(mats, {
      radius: 0.052,
      thickness: 0.072,
      axis: 'x'
    });
    if (side < 0) kneeAct.group.rotation.y = Math.PI;
    gearCarriers.push(kneeAct.gearCarrier);
    tagHierarchy(kneeAct.group, { subsystem: 'skeleton', partId: 'knee_actuator' });
    registerLayerObject(registry, 'skeleton', kneeAct.group);
    kneePivot.add(kneeAct.group);

    // Sculpted curved floating kneecap armor guard
    const patellaGuard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.060, 0.054, 0.076, 18, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
      mats.shellWhite
    );
    patellaGuard.scale.set(1.0, 1.0, 1.24);
    patellaGuard.position.set(0, 0.004, 0.008);
    tagHierarchy(patellaGuard, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', patellaGuard);
    registerExplodable(registry, patellaGuard, [side * 0.06, 0, 0.24]);
    kneePivot.add(patellaGuard);

    // 4. Lower Leg (Shin / Tibia) Structural Frame (spans 0 -> -0.41)
    const tibiaFrame = new THREE.Group();

    // Central tapered CNC titanium tibia spine
    const tibiaSpine = new THREE.Mesh(
      new RoundedBoxGeometry(0.038, 0.385, 0.044, 3, 0.008),
      mats.titaniumFrame
    );
    tibiaSpine.position.set(0, -0.205, 0.012);
    tibiaFrame.add(tibiaSpine);

    // Side reinforcement gusset plates
    for (const sx of [-1, 1]) {
      const gusset = new THREE.Mesh(
        new THREE.CylinderGeometry(0.009, 0.007, 0.365, 10),
        mats.darkAnodized
      );
      gusset.position.set(sx * 0.026, -0.205, 0.018);
      tibiaFrame.add(gusset);
    }

    // Twin Rear Parallel Ball-Screw Ankle Actuators (signature modern humanoid engineering!)
    for (const sx of [-1, 1]) {
      const calfAct = createLinearActuator(mats, { length: 0.34, barrelRadius: 0.0145 });
      calfAct.group.position.set(sx * 0.025, -0.055, -0.038);
      calfAct.group.rotation.x = 0.06;
      tibiaFrame.add(calfAct.group);
      pistons.push(calfAct);
    }

    tagHierarchy(tibiaFrame, { subsystem: 'skeleton', partId: 'ankle_foot' });
    registerLayerObject(registry, 'skeleton', tibiaFrame);
    kneePivot.add(tibiaFrame);

    // Shin & Calf Tapered Contoured Clamshell Armor (shell)
    const shinGuard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.044, 0.320, 22, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
      mats.shellWhite
    );
    shinGuard.scale.set(0.95, 1.0, 1.15);
    shinGuard.position.set(0, -0.205, 0.008);
    tagHierarchy(shinGuard, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', shinGuard);
    registerExplodable(registry, shinGuard, [side * 0.10, -0.02, 0.25]);
    kneePivot.add(shinGuard);

    const calfCowling = new THREE.Mesh(
      new THREE.CylinderGeometry(0.066, 0.042, 0.295, 22, 1, true, Math.PI * 0.56, Math.PI * 0.88),
      mats.shellDark
    );
    calfCowling.scale.set(0.96, 1.0, 1.18);
    calfCowling.position.set(0, -0.185, -0.005);
    tagHierarchy(calfCowling, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', calfCowling);
    registerExplodable(registry, calfCowling, [side * 0.10, -0.02, -0.24]);
    kneePivot.add(calfCowling);

    // 5. Ankle & Force-Sensing Foot (local y = -0.41 -> world Y = 0.085)
    const anklePivot = new THREE.Group();
    anklePivot.position.set(0, -0.41, -0.004);
    kneePivot.add(anklePivot);

    const footFrame = new THREE.Group();

    // Universal 2-DOF ankle cross-joint
    const ankleJoint = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.066, 18),
      mats.actuatorHousing
    );
    ankleJoint.rotation.z = Math.PI / 2;
    footFrame.add(ankleJoint);

    const ankleBrass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.074, 14),
      mats.brassFitting
    );
    ankleBrass.rotation.z = Math.PI / 2;
    footFrame.add(ankleBrass);

    // Rear dual-clevis heel horn connecting parallel calf pistons
    const heelHorn = new THREE.Mesh(
      new RoundedBoxGeometry(0.068, 0.026, 0.056, 3, 0.006),
      mats.titaniumFrame
    );
    heelHorn.position.set(0, -0.036, -0.038);
    footFrame.add(heelHorn);

    // Main Foot Bridge Chassis (bottom at y = -0.069)
    const footChassis = new THREE.Mesh(
      new RoundedBoxGeometry(0.092, 0.036, 0.185, 4, 0.009),
      mats.titaniumFrame
    );
    footChassis.position.set(0, -0.051, 0.030);
    footFrame.add(footChassis);

    // Articulated front toe blade
    const toeBlade = new THREE.Mesh(
      new RoundedBoxGeometry(0.086, 0.024, 0.064, 3, 0.007),
      mats.darkAnodized
    );
    toeBlade.position.set(0, -0.057, 0.142);
    footFrame.add(toeBlade);

    // 4 Force/Torque Load Cell Sensors embedded in foot arch
    for (const sx of [-1, 1]) {
      for (const sz of [-0.025, 0.095]) {
        const sensor = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12),
          mats.glowEmerald
        );
        sensor.position.set(sx * 0.030, -0.066, sz);
        footFrame.add(sensor);
      }
    }

    // Rubber High-Grip Shock-Absorbing Sole (bottom sits cleanly at local y = -0.085 => world Y = 0.000!)
    const mainSole = new THREE.Mesh(
      new RoundedBoxGeometry(0.098, 0.016, 0.242, 3, 0.005),
      mats.rubberDampener
    );
    mainSole.position.set(0, -0.077, 0.048);
    footFrame.add(mainSole);

    tagHierarchy(footFrame, { subsystem: 'skeleton', partId: 'ankle_foot' });
    registerLayerObject(registry, 'skeleton', footFrame);
    anklePivot.add(footFrame);

    // Foot Top Instep Armor Shell
    const instepShell = new THREE.Mesh(
      new RoundedBoxGeometry(0.096, 0.032, 0.135, 4, 0.012),
      mats.shellWhite
    );
    instepShell.position.set(0, -0.032, 0.058);
    instepShell.rotation.x = 0.18;
    tagHierarchy(instepShell, { subsystem: 'shell', partId: 'armor_shell' });
    registerLayerObject(registry, 'shell', instepShell);
    registerExplodable(registry, instepShell, [side * 0.06, 0.06, 0.18]);
    anklePivot.add(instepShell);

    legs[sideKey] = {
      hipPivot,
      kneePivot,
      anklePivot
    };
  }

  return { legs, gearCarriers, pistons };
}
