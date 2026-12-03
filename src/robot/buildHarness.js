import * as THREE from 'three';
import { registerLayerObject, tagHierarchy } from './meshHelpers.js';

function createTubeRoute(points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, 36, radius, 8, false);
  const mesh = new THREE.Mesh(geo, material);
  return { curve, mesh };
}

export function buildHarnessAndCooling(mats, registry, { torsoPivot, pelvisRoot }) {
  const flowItems = [];

  // ==================== 1. TORSO-MOUNTED COOLING & NEURAL LOOPS ====================
  // Note: torsoPivot local origin is world (0, 1.15, 0)
  const torsoHarness = new THREE.Group();

  const torsoRoutes = [
    // Coolant Supply: Pump (left-rear) -> AI Compute Core left coldplate
    {
      points: [
        [-0.048, 0.095, -0.092],
        [-0.105, 0.140, -0.068],
        [-0.112, 0.215, -0.012],
        [-0.088, 0.235, 0.028],
        [-0.056, 0.232, 0.036]
      ],
      radius: 0.0055,
      mat: mats.coolantTube,
      pulseMat: mats.glowCyan,
      speed: 0.42,
      count: 3
    },
    // Coolant Return: AI Compute Core right coldplate -> Reservoir & Radiator top
    {
      points: [
        [0.056, 0.232, 0.036],
        [0.095, 0.235, 0.022],
        [0.114, 0.212, -0.022],
        [0.102, 0.145, -0.072],
        [0.052, 0.105, -0.092]
      ],
      radius: 0.0055,
      mat: mats.coolantTube,
      pulseMat: mats.glowCyan,
      speed: 0.42,
      count: 3
    },
    // Coolant Upper Radiator Loop (Pump -> Radiator top header -> Reservoir)
    {
      points: [
        [-0.052, 0.130, -0.102],
        [-0.096, 0.175, -0.106],
        [-0.078, 0.246, -0.102],
        [0.0, 0.256, -0.098],
        [0.082, 0.244, -0.102],
        [0.086, 0.145, -0.104],
        [0.054, 0.125, -0.100]
      ],
      radius: 0.005,
      mat: mats.coolantTube,
      pulseMat: mats.glowEmerald,
      speed: 0.36,
      count: 3
    },
    // Optical Neural Fiber: Neck / Head Sensors -> AI Compute Core
    {
      points: [
        [0.015, 0.355, -0.005],
        [0.022, 0.312, 0.005],
        [0.018, 0.275, 0.026],
        [0.012, 0.246, 0.030]
      ],
      radius: 0.0038,
      mat: mats.fiberCable,
      pulseMat: mats.glowCyan,
      speed: 0.72,
      count: 2
    },
    // Optical Neural Bus: AI Compute Core -> Left Shoulder Actuator
    {
      points: [
        [0.078, 0.236, 0.022],
        [0.132, 0.254, 0.016],
        [0.184, 0.268, 0.006],
        [0.218, 0.266, 0.002]
      ],
      radius: 0.0036,
      mat: mats.fiberCable,
      pulseMat: mats.glowCyan,
      speed: 0.68,
      count: 2
    },
    // Optical Neural Bus: AI Compute Core -> Right Shoulder Actuator
    {
      points: [
        [-0.078, 0.236, 0.022],
        [-0.132, 0.254, 0.016],
        [-0.184, 0.268, 0.006],
        [-0.218, 0.266, 0.002]
      ],
      radius: 0.0036,
      mat: mats.fiberCable,
      pulseMat: mats.glowCyan,
      speed: 0.68,
      count: 2
    },
    // High-Voltage Orange Power Cable: Battery -> Left Shoulder Drive
    {
      points: [
        [0.078, 0.115, 0.015],
        [0.125, 0.165, 0.004],
        [0.165, 0.225, -0.008],
        [0.215, 0.256, -0.010]
      ],
      radius: 0.005,
      mat: mats.hvOrange,
      pulseMat: mats.glowAmber,
      speed: 0.55,
      count: 2
    },
    // High-Voltage Orange Power Cable: Battery -> Right Shoulder Drive
    {
      points: [
        [-0.088, 0.112, 0.012],
        [-0.128, 0.165, 0.004],
        [-0.168, 0.225, -0.008],
        [-0.215, 0.256, -0.010]
      ],
      radius: 0.005,
      mat: mats.hvOrange,
      pulseMat: mats.glowAmber,
      speed: 0.55,
      count: 2
    }
  ];

  const pulseGeo = new THREE.SphereGeometry(0.0072, 10, 10);

  for (const r of torsoRoutes) {
    const { curve, mesh } = createTubeRoute(r.points, r.radius, r.mat);
    torsoHarness.add(mesh);
    for (let i = 0; i < r.count; i++) {
      const pulse = new THREE.Mesh(pulseGeo, r.pulseMat);
      torsoHarness.add(pulse);
      flowItems.push({
        mesh: pulse,
        curve,
        offset: i / r.count,
        speed: r.speed
      });
    }
  }

  tagHierarchy(torsoHarness, { subsystem: 'thermal', partId: 'neural_harness', castShadow: false });
  registerLayerObject(registry, 'thermal', torsoHarness);
  torsoPivot.add(torsoHarness);

  // ==================== 2. SPINAL POWER & DATA TRUNK (Pelvis -> Thorax & Hips) ====================
  // Note: pelvisRoot local origin is world (0, 0.915, 0)
  const pelvisHarness = new THREE.Group();

  const pelvisRoutes = [
    // HV Main Power Trunk: Battery bottom (local y=0.28) -> Pelvic PDU (local y=0.05)
    {
      points: [
        [-0.055, 0.275, 0.025],
        [-0.062, 0.195, 0.015],
        [-0.058, 0.115, 0.028],
        [-0.048, 0.065, 0.052]
      ],
      radius: 0.0062,
      mat: mats.hvOrange,
      pulseMat: mats.glowAmber,
      speed: 0.58,
      count: 3
    },
    // HV Return Trunk: Battery right -> Pelvic PDU
    {
      points: [
        [0.055, 0.275, 0.025],
        [0.062, 0.195, 0.015],
        [0.058, 0.115, 0.028],
        [0.048, 0.065, 0.052]
      ],
      radius: 0.0062,
      mat: mats.hvOrange,
      pulseMat: mats.glowAmber,
      speed: 0.58,
      count: 3
    },
    // Spinal Dual-Ring Fiber Bus: Thorax Compute -> Pelvis & Hips
    {
      points: [
        [0.0, 0.34, -0.028],
        [0.014, 0.21, -0.036],
        [0.028, 0.10, -0.028],
        [0.095, 0.025, -0.012]
      ],
      radius: 0.0042,
      mat: mats.fiberCable,
      pulseMat: mats.glowCyan,
      speed: 0.74,
      count: 3
    },
    {
      points: [
        [0.0, 0.34, -0.028],
        [-0.014, 0.21, -0.036],
        [-0.028, 0.10, -0.028],
        [-0.095, 0.025, -0.012]
      ],
      radius: 0.0042,
      mat: mats.fiberCable,
      pulseMat: mats.glowCyan,
      speed: 0.74,
      count: 3
    },
    // HV Distribution: PDU -> Left & Right Hip QDD Actuators
    {
      points: [
        [0.062, 0.045, 0.052],
        [0.096, 0.032, 0.036],
        [0.112, 0.008, 0.006]
      ],
      radius: 0.0055,
      mat: mats.hvOrange,
      pulseMat: mats.glowAmber,
      speed: 0.65,
      count: 2
    },
    {
      points: [
        [-0.062, 0.045, 0.052],
        [-0.096, 0.032, 0.036],
        [-0.112, 0.008, 0.006]
      ],
      radius: 0.0055,
      mat: mats.hvOrange,
      pulseMat: mats.glowAmber,
      speed: 0.65,
      count: 2
    }
  ];

  for (const r of pelvisRoutes) {
    const { curve, mesh } = createTubeRoute(r.points, r.radius, r.mat);
    pelvisHarness.add(mesh);
    for (let i = 0; i < r.count; i++) {
      const pulse = new THREE.Mesh(pulseGeo, r.pulseMat);
      pelvisHarness.add(pulse);
      flowItems.push({
        mesh: pulse,
        curve,
        offset: i / r.count,
        speed: r.speed
      });
    }
  }

  tagHierarchy(pelvisHarness, { subsystem: 'thermal', partId: 'neural_harness', castShadow: false });
  registerLayerObject(registry, 'thermal', pelvisHarness);
  pelvisRoot.add(pelvisHarness);

  return { flowItems };
}
