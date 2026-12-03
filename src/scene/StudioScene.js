import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createMetrologyFloorTexture } from '../materials/textures.js';

export class StudioScene {
  constructor(container) {
    this.container = container;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090d14);
    this.scene.fog = new THREE.FogExp2(0x090d14, 0.095);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 40);
    this.camera.position.set(1.55, 1.32, 2.38);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.localClippingEnabled = true;

    container.appendChild(this.renderer.domElement);

    // PBR Environment Map
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmrem.dispose();

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.94, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 0.36;
    this.controls.maxDistance = 5.5;
    this.controls.maxPolarAngle = Math.PI * 0.51;
    this.controls.update();

    // Smooth camera transition state
    this.camAnim = null;
    this.controls.addEventListener('start', () => {
      this.camAnim = null;
    });

    this.autoRotate = false;

    this._setupLights();
    this._setupStudioFloor();
    this._setupSliceIndicator();

    window.addEventListener('resize', () => this.resize());
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x162033, 0.72);
    this.scene.add(hemi);

    // Key light (front-right-top)
    const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.35);
    keyLight.position.set(2.4, 3.8, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 10;
    const d = 1.65;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d + 0.5;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.015;
    this.scene.add(keyLight);

    // Cool rim light (rear-left)
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.55);
    rimLight.position.set(-2.6, 2.5, -2.2);
    this.scene.add(rimLight);

    // Front fill to illuminate recessed chest internals
    const frontFill = new THREE.DirectionalLight(0xe0f2fe, 0.75);
    frontFill.position.set(-1.2, 1.4, 2.4);
    this.scene.add(frontFill);

    // Subtle internal cyan up-glow from platform
    const underLight = new THREE.PointLight(0x38bdf8, 0.65, 2.6, 2);
    underLight.position.set(0, 0.15, 0.35);
    this.scene.add(underLight);
  }

  _setupStudioFloor() {
    const floorGroup = new THREE.Group();

    // Soft dark studio ground plane
    const groundGeo = new THREE.CircleGeometry(9, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0b111b,
      metalness: 0.25,
      roughness: 0.78
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.004;
    ground.receiveShadow = true;
    floorGroup.add(ground);

    // Metrology calibration disc
    const discTex = createMetrologyFloorTexture();
    const discGeo = new THREE.PlaneGeometry(2.6, 2.6);
    const discMat = new THREE.MeshBasicMaterial({
      map: discTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.001;
    floorGroup.add(disc);

    // Machined metallic turntable ring
    const ringGeo = new THREE.RingGeometry(0.76, 0.80, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.85,
      roughness: 0.35,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    floorGroup.add(ring);

    // Shadow catcher overlay right on y=0
    const shadowGeo = new THREE.CircleGeometry(2.2, 48);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.42 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.0025;
    shadowPlane.receiveShadow = true;
    floorGroup.add(shadowPlane);

    this.scene.add(floorGroup);
  }

  _setupSliceIndicator() {
    this.sliceIndicator = new THREE.Group();
    this.sliceIndicator.visible = false;

    const ringGeo = new THREE.RingGeometry(0.52, 0.535, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    this.sliceIndicator.add(ring);

    const discGeo = new THREE.CircleGeometry(0.52, 64);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.rotation.x = -Math.PI / 2;
    this.sliceIndicator.add(disc);

    this.scene.add(this.sliceIndicator);
  }

  updateSliceIndicator(mode, value) {
    if (mode === 'off') {
      this.sliceIndicator.visible = false;
      return;
    }
    this.sliceIndicator.visible = true;
    if (mode === 'y') {
      this.sliceIndicator.rotation.set(0, 0, 0);
      this.sliceIndicator.position.set(0, value, 0);
    } else if (mode === 'z') {
      this.sliceIndicator.rotation.set(Math.PI / 2, 0, 0);
      this.sliceIndicator.position.set(0, 0.92, value);
    }
  }

  flyTo(posArr, targetArr, duration = 0.75) {
    this.camAnim = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      elapsed: 0,
      duration
    };
  }

  setAutoRotate(enabled) {
    this.autoRotate = enabled;
    this.controls.autoRotate = enabled;
    this.controls.autoRotateSpeed = 1.1;
  }

  update(dt) {
    if (this.camAnim) {
      this.camAnim.elapsed += dt;
      const t = Math.min(this.camAnim.elapsed / this.camAnim.duration, 1);
      // Cubic ease out
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, ease);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, ease);
      if (t >= 1) {
        this.camAnim = null;
      }
    }
    this.controls.update();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
