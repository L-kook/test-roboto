import * as THREE from 'three';
import { buildHeadAndNeck } from './buildHead.js';
import { buildTorsoAndPelvis } from './buildTorso.js';
import { buildArms, buildLegs } from './buildLimbs.js';
import { buildHarnessAndCooling } from './buildHarness.js';

export class RobotAssembly {
  constructor(materialLib) {
    this.materialLib = materialLib;
    this.mats = materialLib.materials;
    this.root = new THREE.Group();

    this.registry = {
      explodables: [],
      layers: {
        shell: [],
        skeleton: [],
        compute: [],
        power: [],
        thermal: []
      }
    };

    // Build all subsystems
    const torso = buildTorsoAndPelvis(this.mats, this.registry);
    const head = buildHeadAndNeck(this.mats, this.registry);
    const armData = buildArms(this.mats, this.registry);
    const legData = buildLegs(this.mats, this.registry);

    // Mount head solidly on top of clavicle beam (local y = 0.285 => world y = 1.435)
    head.neckRoot.position.set(0, 0.285, 0);
    torso.torsoPivot.add(head.neckRoot);

    // Mount arms on torsoPivot
    torso.torsoPivot.add(armData.arms.left.shoulderPivot);
    torso.torsoPivot.add(armData.arms.right.shoulderPivot);

    // Mount legs on pelvisRoot
    torso.pelvisRoot.add(legData.legs.left.hipPivot);
    torso.pelvisRoot.add(legData.legs.right.hipPivot);

    // Build coolant tubes, HV power bus & optical neural fibers
    const harness = buildHarnessAndCooling(this.mats, this.registry, {
      torsoPivot: torso.torsoPivot,
      pelvisRoot: torso.pelvisRoot
    });

    this.root.add(torso.pelvisRoot);

    this.parts = {
      torso,
      head,
      arms: armData.arms,
      legs: legData.legs,
      gearCarriers: [...armData.gearCarriers, ...legData.gearCarriers],
      pistons: [...torso.waistPistons, ...armData.pistons, ...legData.pistons],
      fans: torso.fans,
      flowItems: harness.flowItems
    };

    // State controls
    this.explodeTarget = 0;
    this.explodeCurrent = 0;
    this.shellMode = 'xray'; // Default to X-Ray so internals are immediately dramatic on load!
    this.motionMode = 'idle'; // 'idle' | 'test' | 'paused'
    this.layerVisibility = {
      shell: true,
      skeleton: true,
      compute: true,
      power: true,
      thermal: true
    };
    this.animTime = 0;

    // 3D CAD Selection Highlight Box
    this.selectedPartId = null;
    this._setupSelectionBracket();

    // Apply initial shell state
    this.setShellMode('xray');
  }

  _setupSelectionBracket() {
    this.selectionHelper = new THREE.Box3Helper(new THREE.Box3(), 0x38bdf8);
    this.selectionHelper.visible = false;
    this.selectionHelper.material.transparent = true;
    this.selectionHelper.material.opacity = 0.85;
    this.root.add(this.selectionHelper);
  }

  setExplode(amount) {
    this.explodeTarget = THREE.MathUtils.clamp(amount, 0, 1);
  }

  setShellMode(mode) {
    this.shellMode = mode;
    if (mode === 'hidden') {
      this.layerVisibility.shell = false;
      this._applyLayerVisibility('shell');
    } else {
      this.layerVisibility.shell = true;
      this.materialLib.setShellRenderMode(mode);
      this._applyLayerVisibility('shell');
    }
  }

  setLayerVisibility(subsystem, visible) {
    this.layerVisibility[subsystem] = visible;
    if (subsystem === 'shell' && visible && this.shellMode === 'hidden') {
      this.shellMode = 'solid';
      this.materialLib.setShellRenderMode('solid');
    }
    this._applyLayerVisibility(subsystem);
  }

  _applyLayerVisibility(subsystem) {
    const visible = this.layerVisibility[subsystem];
    const items = this.registry.layers[subsystem] || [];
    for (const obj of items) {
      obj.visible = visible;
    }
  }

  setMotionMode(mode) {
    this.motionMode = mode;
  }

  setSelectedPart(partId) {
    this.selectedPartId = partId;
    if (!partId) {
      this.selectionHelper.visible = false;
      return;
    }
    this._updateSelectionBounds();
  }

  _updateSelectionBounds() {
    if (!this.selectedPartId) {
      this.selectionHelper.visible = false;
      return;
    }
    const box = new THREE.Box3();
    let found = false;
    this.root.updateWorldMatrix(true, true);
    this.root.traverse((node) => {
      if (node.isMesh && node.visible && node.userData.partId === this.selectedPartId) {
        // Also ensure all ancestors are visible
        let p = node.parent;
        let vis = true;
        while (p) {
          if (!p.visible) {
            vis = false;
            break;
          }
          p = p.parent;
        }
        if (vis) {
          box.expandByObject(node);
          found = true;
        }
      }
    });
    if (found && !box.isEmpty()) {
      box.expandByScalar(0.015);
      this.selectionHelper.box.copy(box);
      this.selectionHelper.visible = true;
    } else {
      this.selectionHelper.visible = false;
    }
  }

  getPickableMeshes() {
    const meshes = [];
    this.root.traverse((node) => {
      if (!node.isMesh || !node.userData.partId) return;
      // In X-ray mode, ignore shell clicks so user can click directly onto internal organs!
      if (this.shellMode === 'xray' && node.userData.subsystem === 'shell') return;
      // Check visibility up hierarchy
      let curr = node;
      while (curr) {
        if (!curr.visible) return;
        curr = curr.parent;
      }
      meshes.push(node);
    });
    return meshes;
  }

  update(dt) {
    const safeDt = Math.max(0, Math.min(dt, 0.05));

    // 1. Smooth Exploded View Interpolation
    this.explodeCurrent = THREE.MathUtils.lerp(
      this.explodeCurrent,
      this.explodeTarget,
      Math.min(1, safeDt * 7.5)
    );
    for (const item of this.registry.explodables) {
      item.object.position.copy(item.basePos).addScaledVector(item.offset, this.explodeCurrent);
    }

    // 2. Internal subsystems (fans, LiDAR, coolant & neural flow)
    const internalSpeed = this.motionMode === 'paused' ? 0.15 : 1.0;
    if (this.motionMode !== 'paused') {
      this.animTime += safeDt;
    }
    const t = this.animTime;

    // Spin cooling fans
    for (const rotor of this.parts.fans) {
      rotor.rotation.z += safeDt * 12.0 * internalSpeed;
    }

    // Spin LiDAR optical mirror & gentle beam sweep
    this.parts.head.lidarRotor.rotation.y += safeDt * 8.5 * internalSpeed;
    this.parts.head.scanBeam.rotation.z = Math.sin(t * 2.4) * 0.28;

    // Pulse emissive neural core & coolant glow
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    this.mats.glowCyan.emissiveIntensity = 1.45 + pulse * 0.75;
    this.mats.coolantLiquid.emissiveIntensity = 0.75 + pulse * 0.45;

    // Move energy / coolant / neural data packets along splines
    for (const flow of this.parts.flowItems) {
      flow.offset = ((flow.offset + safeDt * flow.speed * internalSpeed) % 1 + 1) % 1;
      flow.curve.getPointAt(flow.offset, flow.mesh.position);
    }

    // 3. Articulated Kinematics
    const { torso, head, arms, legs, gearCarriers, pistons } = this.parts;

    if (this.motionMode === 'idle') {
      // Smooth return of pelvis & legs to standing height
      torso.pelvisRoot.position.y = THREE.MathUtils.lerp(torso.pelvisRoot.position.y, 0.915, safeDt * 5);
      torso.torsoPivot.rotation.x = THREE.MathUtils.lerp(
        torso.torsoPivot.rotation.x,
        Math.sin(t * 1.4) * 0.025,
        safeDt * 5
      );
      torso.torsoPivot.rotation.y = THREE.MathUtils.lerp(
        torso.torsoPivot.rotation.y,
        Math.sin(t * 0.6) * 0.04,
        safeDt * 4
      );
      torso.torsoPivot.position.y = 0.235 + Math.sin(t * 1.4) * 0.004;

      // Subtle curious head scanning
      head.headPivot.rotation.y = Math.sin(t * 0.75) * 0.22;
      head.headPivot.rotation.x = Math.sin(t * 1.1) * 0.07;

      // Relaxed arm breathing & slight wrist/finger articulation
      arms.left.shoulderPivot.rotation.x = THREE.MathUtils.lerp(
        arms.left.shoulderPivot.rotation.x,
        Math.sin(t * 1.4) * 0.04,
        safeDt * 5
      );
      arms.right.shoulderPivot.rotation.x = THREE.MathUtils.lerp(
        arms.right.shoulderPivot.rotation.x,
        -Math.sin(t * 1.4) * 0.04,
        safeDt * 5
      );
      arms.left.shoulderPivot.rotation.z = THREE.MathUtils.lerp(arms.left.shoulderPivot.rotation.z, 0.09, safeDt * 5);
      arms.right.shoulderPivot.rotation.z = THREE.MathUtils.lerp(arms.right.shoulderPivot.rotation.z, -0.09, safeDt * 5);
      arms.left.elbowPivot.rotation.x = THREE.MathUtils.lerp(
        arms.left.elbowPivot.rotation.x,
        -0.18 - Math.sin(t * 1.4) * 0.04,
        safeDt * 5
      );
      arms.right.elbowPivot.rotation.x = THREE.MathUtils.lerp(
        arms.right.elbowPivot.rotation.x,
        -0.18 + Math.sin(t * 1.4) * 0.04,
        safeDt * 5
      );

      // Stand legs cleanly straight
      for (const side of ['left', 'right']) {
        legs[side].hipPivot.rotation.x = THREE.MathUtils.lerp(legs[side].hipPivot.rotation.x, 0, safeDt * 6);
        legs[side].kneePivot.rotation.x = THREE.MathUtils.lerp(legs[side].kneePivot.rotation.x, 0, safeDt * 6);
        legs[side].anklePivot.rotation.x = THREE.MathUtils.lerp(legs[side].anklePivot.rotation.x, 0, safeDt * 6);
      }

      // Gentle finger breathing curl
      const fWave = Math.sin(t * 1.6) * 0.10;
      for (const side of ['left', 'right']) {
        arms[side].fingerPivots.forEach((fp, idx) => {
          fp.base.rotation.z = fp.side * -(0.18 + fWave + idx * 0.03);
          fp.mid.rotation.z = fp.side * -(0.26 + fWave * 1.2);
        });
      }

      // Subtle slow planetary gear micro-adjustments
      gearCarriers.forEach((g, idx) => {
        g.rotation.y += safeDt * 0.4 * (idx % 2 === 0 ? 1 : -1);
      });
      pistons.forEach((p, idx) => {
        p.setStroke(Math.sin(t * 1.4 + idx) * 0.004);
      });
    } else if (this.motionMode === 'test') {
      // Dynamic Actuator Diagnostic Cycle!
      const squatPhase = 0.5 - 0.5 * Math.cos(t * 1.6); // 0 -> 1 -> 0 smoothly
      const alpha = squatPhase * 0.34; // Hip flexion angle

      // Exact kinematic squat keeping soles flat at Y = 0
      const legDrop = (0.42 + 0.41) * (1 - Math.cos(alpha));
      torso.pelvisRoot.position.y = 0.915 - legDrop;
      for (const side of ['left', 'right']) {
        legs[side].hipPivot.rotation.x = -alpha;
        legs[side].kneePivot.rotation.x = alpha * 2.0;
        legs[side].anklePivot.rotation.x = -alpha;
      }

      // Counter-lean torso + lumbar twist
      torso.torsoPivot.rotation.x = alpha * 0.38;
      torso.torsoPivot.rotation.y = Math.sin(t * 1.1) * 0.16;

      // Head tracks target smoothly
      head.headPivot.rotation.y = -Math.sin(t * 1.1) * 0.32;
      head.headPivot.rotation.x = -alpha * 0.25 + Math.sin(t * 2.2) * 0.08;

      // Coordinated arm actuator flexion & abduction
      const armWave = Math.sin(t * 1.8);
      arms.left.shoulderPivot.rotation.x = -0.35 - armWave * 0.42;
      arms.right.shoulderPivot.rotation.x = -0.35 + armWave * 0.42;
      arms.left.shoulderPivot.rotation.z = 0.22 + squatPhase * 0.18;
      arms.right.shoulderPivot.rotation.z = -(0.22 + squatPhase * 0.18);

      arms.left.elbowPivot.rotation.x = -0.58 - armWave * 0.45;
      arms.right.elbowPivot.rotation.x = -0.58 + armWave * 0.45;

      // Active dexterous hand gripping test
      const grip = 0.5 + 0.5 * Math.sin(t * 2.8);
      for (const side of ['left', 'right']) {
        arms[side].fingerPivots.forEach((fp, idx) => {
          fp.base.rotation.z = fp.side * -(0.15 + grip * 0.65 + idx * 0.04);
          fp.mid.rotation.z = fp.side * -(0.2 + grip * 0.72);
        });
      }

      // Rapid planetary gear rotation & visible piston stroking
      gearCarriers.forEach((g, idx) => {
        g.rotation.y += safeDt * 3.2 * (idx % 2 === 0 ? 1 : -1);
      });
      pistons.forEach((p, idx) => {
        p.setStroke(Math.sin(t * 1.8 + idx * 0.6) * 0.016);
      });
    } else if (this.motionMode === 'paused') {
      // Gently align to crisp neutral inspection pose
      torso.pelvisRoot.position.y = THREE.MathUtils.lerp(torso.pelvisRoot.position.y, 0.915, safeDt * 6);
      torso.torsoPivot.rotation.x = THREE.MathUtils.lerp(torso.torsoPivot.rotation.x, 0, safeDt * 6);
      torso.torsoPivot.rotation.y = THREE.MathUtils.lerp(torso.torsoPivot.rotation.y, 0, safeDt * 6);
      head.headPivot.rotation.x = THREE.MathUtils.lerp(head.headPivot.rotation.x, 0, safeDt * 6);
      head.headPivot.rotation.y = THREE.MathUtils.lerp(head.headPivot.rotation.y, 0, safeDt * 6);
      arms.left.shoulderPivot.rotation.x = THREE.MathUtils.lerp(arms.left.shoulderPivot.rotation.x, 0, safeDt * 6);
      arms.right.shoulderPivot.rotation.x = THREE.MathUtils.lerp(arms.right.shoulderPivot.rotation.x, 0, safeDt * 6);
      arms.left.shoulderPivot.rotation.z = THREE.MathUtils.lerp(arms.left.shoulderPivot.rotation.z, 0.09, safeDt * 6);
      arms.right.shoulderPivot.rotation.z = THREE.MathUtils.lerp(arms.right.shoulderPivot.rotation.z, -0.09, safeDt * 6);
      arms.left.elbowPivot.rotation.x = THREE.MathUtils.lerp(arms.left.elbowPivot.rotation.x, -0.18, safeDt * 6);
      arms.right.elbowPivot.rotation.x = THREE.MathUtils.lerp(arms.right.elbowPivot.rotation.x, -0.18, safeDt * 6);
      for (const side of ['left', 'right']) {
        legs[side].hipPivot.rotation.x = THREE.MathUtils.lerp(legs[side].hipPivot.rotation.x, 0, safeDt * 6);
        legs[side].kneePivot.rotation.x = THREE.MathUtils.lerp(legs[side].kneePivot.rotation.x, 0, safeDt * 6);
        legs[side].anklePivot.rotation.x = THREE.MathUtils.lerp(legs[side].anklePivot.rotation.x, 0, safeDt * 6);
      }
    }

    if (this.selectedPartId) {
      this._updateSelectionBounds();
    }
  }
}
