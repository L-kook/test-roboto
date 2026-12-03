import * as THREE from 'three';
import {
  createBatteryCellTexture,
  createBrushedMetalTexture,
  createCarbonFiberTexture,
  createPcbTexture
} from './textures.js';

export function createMaterialLibrary() {
  const pcbTex = createPcbTexture();
  const carbonTex = createCarbonFiberTexture();
  const brushedTex = createBrushedMetalTexture();
  const batteryTex = createBatteryCellTexture();

  // Outer Shell Materials (switchable between solid & x-ray)
  const shellWhite = new THREE.MeshPhysicalMaterial({
    color: 0xe4eaf2,
    metalness: 0.14,
    roughness: 0.28,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.15
  });

  const shellDark = new THREE.MeshPhysicalMaterial({
    color: 0x263142,
    map: carbonTex,
    metalness: 0.35,
    roughness: 0.38,
    clearcoat: 0.35,
    envMapIntensity: 1.05
  });

  const shellVisor = new THREE.MeshPhysicalMaterial({
    color: 0x09131e,
    metalness: 0.15,
    roughness: 0.08,
    transmission: 0.42,
    transparent: true,
    opacity: 0.72,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.5
  });

  // Structural Endoskeleton Materials
  const titaniumFrame = new THREE.MeshStandardMaterial({
    color: 0x9aa5b5,
    roughnessMap: brushedTex,
    metalness: 0.86,
    roughness: 0.32,
    envMapIntensity: 1.25
  });

  const darkAnodized = new THREE.MeshStandardMaterial({
    color: 0x2a3342,
    metalness: 0.78,
    roughness: 0.36,
    envMapIntensity: 1.1
  });

  const carbonStructural = new THREE.MeshStandardMaterial({
    color: 0x2a303b,
    map: carbonTex,
    metalness: 0.32,
    roughness: 0.44,
    envMapIntensity: 0.9
  });

  const chromePiston = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.96,
    roughness: 0.12,
    envMapIntensity: 1.45
  });

  const actuatorHousing = new THREE.MeshStandardMaterial({
    color: 0x3b475a,
    roughnessMap: brushedTex,
    metalness: 0.84,
    roughness: 0.28,
    envMapIntensity: 1.2
  });

  const gearSteel = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.24,
    envMapIntensity: 1.3
  });

  const copperWinding = new THREE.MeshStandardMaterial({
    color: 0xd97336,
    metalness: 0.92,
    roughness: 0.26,
    envMapIntensity: 1.35
  });

  const brassFitting = new THREE.MeshStandardMaterial({
    color: 0xd9a84e,
    metalness: 0.88,
    roughness: 0.28,
    envMapIntensity: 1.25
  });

  const rubberDampener = new THREE.MeshStandardMaterial({
    color: 0x161b24,
    metalness: 0.05,
    roughness: 0.86
  });

  // Compute & Optics Materials
  const pcbBoard = new THREE.MeshStandardMaterial({
    map: pcbTex,
    metalness: 0.28,
    roughness: 0.42,
    envMapIntensity: 0.9
  });

  const siliconDie = new THREE.MeshPhysicalMaterial({
    color: 0x141d2e,
    metalness: 0.85,
    roughness: 0.14,
    clearcoat: 0.8,
    envMapIntensity: 1.4
  });

  const heatsinkAlum = new THREE.MeshStandardMaterial({
    color: 0xb8c5d6,
    metalness: 0.9,
    roughness: 0.26,
    envMapIntensity: 1.25
  });

  const cameraLens = new THREE.MeshPhysicalMaterial({
    color: 0x1d4ed8,
    metalness: 0.1,
    roughness: 0.04,
    clearcoat: 1.0,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.42,
    envMapIntensity: 1.8
  });

  const lidarGlass = new THREE.MeshPhysicalMaterial({
    color: 0x111827,
    metalness: 0.3,
    roughness: 0.06,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
    clearcoat: 1.0
  });

  // Power & Energy Materials
  const batteryCell = new THREE.MeshStandardMaterial({
    map: batteryTex,
    metalness: 0.45,
    roughness: 0.34,
    envMapIntensity: 1.0
  });

  const hvOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    metalness: 0.12,
    roughness: 0.42,
    emissive: 0x7c2d12,
    emissiveIntensity: 0.18
  });

  const capacitorBody = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    metalness: 0.55,
    roughness: 0.3,
    envMapIntensity: 1.1
  });

  // Thermal & Harness Materials
  const coolantTube = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    metalness: 0.1,
    roughness: 0.18,
    transparent: true,
    opacity: 0.82,
    emissive: 0x0284c7,
    emissiveIntensity: 0.42,
    clearcoat: 0.9
  });

  const coolantLiquid = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.95,
    roughness: 0.15,
    transparent: true,
    opacity: 0.88
  });

  const reservoirGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1.0,
    depthWrite: false
  });

  const fiberCable = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.2,
    roughness: 0.35,
    emissive: 0x0284c7,
    emissiveIntensity: 0.48
  });

  // Emissive Accent / Status Indicators
  const glowCyan = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.85,
    roughness: 0.2
  });

  const glowAmber = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.7,
    roughness: 0.2
  });

  const glowEmerald = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7,
    emissive: 0x10b981,
    emissiveIntensity: 1.65,
    roughness: 0.2
  });

  const lidarScanBeam = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.075,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const materials = {
    shellWhite,
    shellDark,
    shellVisor,
    titaniumFrame,
    darkAnodized,
    carbonStructural,
    chromePiston,
    actuatorHousing,
    gearSteel,
    copperWinding,
    brassFitting,
    rubberDampener,
    pcbBoard,
    siliconDie,
    heatsinkAlum,
    cameraLens,
    lidarGlass,
    batteryCell,
    hvOrange,
    capacitorBody,
    coolantTube,
    coolantLiquid,
    reservoirGlass,
    fiberCable,
    glowCyan,
    glowAmber,
    glowEmerald,
    lidarScanBeam
  };

  // Store original shell properties for seamless solid <-> x-ray toggle
  const shellMaterialState = {
    solid: {
      shellWhite: {
        color: 0xe4eaf2,
        opacity: 1.0,
        transparent: false,
        depthWrite: true,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.28,
        metalness: 0.14
      },
      shellDark: {
        color: 0x263142,
        opacity: 1.0,
        transparent: false,
        depthWrite: true,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.38,
        metalness: 0.35
      },
      shellVisor: {
        color: 0x09131e,
        opacity: 0.76,
        transparent: true,
        depthWrite: false,
        emissive: 0x000000,
        emissiveIntensity: 0
      }
    },
    xray: {
      shellWhite: {
        color: 0xbae6fd,
        opacity: 0.22,
        transparent: true,
        depthWrite: false,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.28,
        roughness: 0.14,
        metalness: 0.1
      },
      shellDark: {
        color: 0x38bdf8,
        opacity: 0.15,
        transparent: true,
        depthWrite: false,
        emissive: 0x0284c7,
        emissiveIntensity: 0.18,
        roughness: 0.18,
        metalness: 0.12
      },
      shellVisor: {
        color: 0x7dd3fc,
        opacity: 0.20,
        transparent: true,
        depthWrite: false,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.30
      }
    }
  };

  function setShellRenderMode(mode) {
    const preset = mode === 'xray' ? shellMaterialState.xray : shellMaterialState.solid;
    for (const key of ['shellWhite', 'shellDark', 'shellVisor']) {
      const mat = materials[key];
      const cfg = preset[key];
      mat.color.setHex(cfg.color);
      mat.opacity = cfg.opacity;
      mat.transparent = cfg.transparent;
      mat.depthWrite = cfg.depthWrite;
      mat.emissive.setHex(cfg.emissive);
      mat.emissiveIntensity = cfg.emissiveIntensity;
      if (cfg.roughness !== undefined) mat.roughness = cfg.roughness;
      if (cfg.metalness !== undefined) mat.metalness = cfg.metalness;
      mat.side = mode === 'xray' ? THREE.FrontSide : THREE.DoubleSide;
      mat.needsUpdate = true;
    }
  }

  function setClippingPlanes(planes) {
    Object.values(materials).forEach((mat) => {
      mat.clippingPlanes = planes;
      mat.clipShadows = true;
      mat.needsUpdate = true;
    });
  }

  return {
    materials,
    setShellRenderMode,
    setClippingPlanes
  };
}
