import * as THREE from 'three';

/**
 * Recursively tag meshes with subsystem & partId and shadow flags.
 */
export function tagHierarchy(object, { subsystem, partId, castShadow = true, receiveShadow = true }) {
  object.traverse((node) => {
    if (subsystem && !node.userData.subsystem) {
      node.userData.subsystem = subsystem;
    }
    if (partId && !node.userData.partId) {
      node.userData.partId = partId;
    }
    if (node.isMesh) {
      node.castShadow = castShadow;
      node.receiveShadow = receiveShadow;
    }
  });
  return object;
}

/**
 * Register an object for smooth exploded-view displacement in its local space.
 */
export function registerExplodable(registry, object, offsetVec3) {
  registry.explodables.push({
    object,
    basePos: object.position.clone(),
    offset: new THREE.Vector3(...offsetVec3)
  });
}

/**
 * Register an object into a subsystem layer list for visibility toggles.
 */
export function registerLayerObject(registry, subsystem, object) {
  if (!registry.layers[subsystem]) {
    registry.layers[subsystem] = [];
  }
  registry.layers[subsystem].push(object);
}

/**
 * Build a highly detailed Quasi-Direct-Drive (QDD) planetary joint actuator
 * with exposed copper stator coils, meshing planetary gears, bolt ring, and encoder cap.
 * Oriented along the local X-axis by default (cylinder axis = X).
 */
export function createQddActuator(mats, { radius = 0.052, thickness = 0.056, axis = 'x' } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();

  // Default geometry built around Y axis, then oriented to requested axis
  if (axis === 'x') body.rotation.z = Math.PI / 2;
  else if (axis === 'z') body.rotation.x = Math.PI / 2;

  // Main outer CNC housing barrel
  const housing = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, thickness * 0.72, 28),
    mats.actuatorHousing
  );
  body.add(housing);

  // Two chamfered end flange rings
  const flangeGeo = new THREE.CylinderGeometry(radius * 1.07, radius * 1.07, thickness * 0.14, 28);
  const topFlange = new THREE.Mesh(flangeGeo, mats.titaniumFrame);
  topFlange.position.y = thickness * 0.36;
  const botFlange = new THREE.Mesh(flangeGeo, mats.titaniumFrame);
  botFlange.position.y = -thickness * 0.36;
  body.add(topFlange, botFlange);

  // Recessed internal stator cavity ring
  const innerDark = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.84, radius * 0.84, thickness * 0.88, 24),
    mats.darkAnodized
  );
  body.add(innerDark);

  // Visible copper stator coils arranged radially around perimeter (visible from ends and cutaway slots)
  const coilCount = 12;
  const coilGeo = new THREE.BoxGeometry(radius * 0.18, thickness * 0.46, radius * 0.24);
  for (let i = 0; i < coilCount; i++) {
    const angle = (i / coilCount) * Math.PI * 2;
    const coil = new THREE.Mesh(coilGeo, mats.copperWinding);
    const r = radius * 0.68;
    coil.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
    coil.rotation.y = -angle;
    body.add(coil);
  }

  // Exposed planetary gear assembly on +Y face (rotatable!)
  const gearCarrier = new THREE.Group();
  gearCarrier.position.y = thickness * 0.45;

  // Sun gear
  const sunGear = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, thickness * 0.12, 12),
    mats.gearSteel
  );
  gearCarrier.add(sunGear);

  // 3 Planet gears with pins
  const planetGeo = new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, thickness * 0.11, 10);
  const pinGeo = new THREE.CylinderGeometry(radius * 0.06, radius * 0.06, thickness * 0.17, 10);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const pr = radius * 0.44;
    const planet = new THREE.Mesh(planetGeo, mats.gearSteel);
    planet.position.set(Math.cos(a) * pr, 0, Math.sin(a) * pr);
    const pin = new THREE.Mesh(pinGeo, mats.brassFitting);
    pin.position.set(Math.cos(a) * pr, 0.001, Math.sin(a) * pr);
    gearCarrier.add(planet, pin);
  }

  // Central magnetic encoder hub + glowing diagnostic ring
  const hubCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.34, radius * 0.38, thickness * 0.1, 20),
    mats.darkAnodized
  );
  hubCap.position.y = thickness * 0.08;
  gearCarrier.add(hubCap);

  const ledRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.31, radius * 0.032, 8, 24),
    mats.glowCyan
  );
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.y = thickness * 0.135;
  gearCarrier.add(ledRing);

  body.add(gearCarrier);

  // Opposite end encoder cap
  const backCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.52, radius * 0.58, thickness * 0.12, 20),
    mats.darkAnodized
  );
  backCap.position.y = -thickness * 0.45;
  body.add(backCap);

  // 8 Hex mounting bolts on both flanges
  const boltGeo = new THREE.CylinderGeometry(radius * 0.055, radius * 0.055, thickness * 0.08, 6);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const br = radius * 0.92;
    const b1 = new THREE.Mesh(boltGeo, mats.chromePiston);
    b1.position.set(Math.cos(a) * br, thickness * 0.45, Math.sin(a) * br);
    const b2 = new THREE.Mesh(boltGeo, mats.chromePiston);
    b2.position.set(Math.cos(a) * br, -thickness * 0.45, Math.sin(a) * br);
    body.add(b1, b2);
  }

  root.add(body);
  return { group: root, gearCarrier };
}

/**
 * Build a linear ball-screw / hydraulic piston actuator along local Y axis
 * spanning from y = 0 (base/top mount) to y = -length (rod tip).
 */
export function createLinearActuator(mats, { length = 0.22, barrelRadius = 0.018 } = {}) {
  const group = new THREE.Group();

  // Top clevis eye
  const topEye = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelRadius * 0.85, barrelRadius * 0.85, barrelRadius * 1.4, 14),
    mats.titaniumFrame
  );
  topEye.rotation.z = Math.PI / 2;
  group.add(topEye);

  // Main cylinder barrel (upper 56% of length)
  const barrelLen = length * 0.56;
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelRadius, barrelRadius * 0.96, barrelLen, 18),
    mats.actuatorHousing
  );
  barrel.position.y = -barrelLen * 0.5 - barrelRadius * 0.4;
  group.add(barrel);

  // Copper motor drive collar near top of barrel
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelRadius * 1.12, barrelRadius * 1.12, barrelLen * 0.24, 18),
    mats.copperWinding
  );
  collar.position.y = -barrelLen * 0.22 - barrelRadius * 0.4;
  group.add(collar);

  // Brass seal gland at bottom of barrel
  const gland = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelRadius * 1.06, barrelRadius * 0.88, 0.012, 16),
    mats.brassFitting
  );
  gland.position.y = -barrelLen - barrelRadius * 0.4;
  group.add(gland);

  // Chrome sliding piston rod
  const rodGroup = new THREE.Group();
  const rodLen = length * 0.52;
  const rodMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelRadius * 0.48, barrelRadius * 0.48, rodLen, 14),
    mats.chromePiston
  );
  rodMesh.position.y = -barrelLen - rodLen * 0.38;
  rodGroup.add(rodMesh);

  // Bottom clevis eye
  const botEye = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelRadius * 0.72, barrelRadius * 0.72, barrelRadius * 1.3, 14),
    mats.titaniumFrame
  );
  botEye.rotation.z = Math.PI / 2;
  botEye.position.y = -length;
  rodGroup.add(botEye);

  group.add(rodGroup);

  return {
    group,
    rodGroup,
    setStroke(delta) {
      rodGroup.position.y = delta;
    }
  };
}

/**
 * Build a compact multi-blade industrial cooling fan (axis = Z).
 */
export function createCoolingFan(mats, { radius = 0.036, depth = 0.014 } = {}) {
  const group = new THREE.Group();

  // Outer shroud ring
  const shroud = new THREE.Mesh(
    new THREE.TorusGeometry(radius, depth * 0.36, 10, 24),
    mats.darkAnodized
  );
  group.add(shroud);

  // Spinning rotor assembly
  const rotor = new THREE.Group();
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.3, radius * 0.3, depth * 0.9, 14),
    mats.titaniumFrame
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeCount = 7;
  const bladeGeo = new THREE.BoxGeometry(radius * 0.62, radius * 0.22, depth * 0.14);
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;
    const blade = new THREE.Mesh(bladeGeo, mats.heatsinkAlum);
    blade.position.x = radius * 0.55;
    blade.rotation.x = 0.42;
    pivot.add(blade);
    rotor.add(pivot);
  }

  group.add(rotor);
  return { group, rotor };
}
