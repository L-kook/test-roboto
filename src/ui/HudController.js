import * as THREE from 'three';
import { CAMERA_PRESETS, PARTS_CATALOG, SUBSYSTEMS } from '../data/partsData.js';

const PIN_PART_IDS = [
  'lidar_unit',
  'ai_compute_core',
  'battery_pack',
  'shoulder_actuator',
  'radiator_cooling',
  'pelvis_pdu',
  'knee_actuator',
  'ankle_foot'
];

const SHORT_PIN_LABELS = {
  lidar_unit: '3D激光雷达',
  ai_compute_core: 'AI算力主控',
  battery_pack: '4680固态电池',
  shoulder_actuator: 'QDD肩关节',
  radiator_cooling: '液冷散热排',
  pelvis_pdu: '骨盆电容PDU',
  knee_actuator: '谐波膝关节',
  ankle_foot: '并联踝足底'
};

export class HudController {
  constructor({ studio, robot, materialLib }) {
    this.studio = studio;
    this.robot = robot;
    this.materialLib = materialLib;

    this.selectedPartId = null;
    this.sliceMode = 'off';
    this.slicePlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.8);
    this.showPins = true;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this._cacheElements();
    this._buildLayerList();
    this._buildDirectory();
    this._buildCameraBar();
    this._buildCalloutPins();
    this._bindEvents();
    this._bindCanvasPicking();
    this._bindKeyboard();
  }

  _cacheElements() {
    this.elLeftDock = document.getElementById('left-dock');
    this.elCollapseLeft = document.getElementById('btn-collapse-left');
    this.elShellGroup = document.getElementById('shell-mode-group');
    this.elExplodeSlider = document.getElementById('explode-slider');
    this.elExplodeVal = document.getElementById('explode-val');
    this.elToggleExplode = document.getElementById('btn-toggle-explode');
    this.elSliceGroup = document.getElementById('slice-mode-group');
    this.elSliceVal = document.getElementById('slice-val');
    this.elSliceWrap = document.getElementById('slice-slider-wrap');
    this.elSliceSlider = document.getElementById('slice-slider');
    this.elLayerList = document.getElementById('layer-list');
    this.elAllLayers = document.getElementById('btn-all-layers');
    this.elMotionGroup = document.getElementById('motion-mode-group');
    this.elChkPins = document.getElementById('chk-pins');
    this.elChkAutoRotate = document.getElementById('chk-autorotate');

    this.elInspectorTitle = document.getElementById('inspector-header-title');
    this.elCloseInspector = document.getElementById('btn-close-inspector');
    this.elDirectoryView = document.getElementById('directory-view');
    this.elPartsDirectory = document.getElementById('parts-directory');
    this.elDetailView = document.getElementById('detail-view');
    this.elDetailCode = document.getElementById('detail-code');
    this.elDetailSubsys = document.getElementById('detail-subsys');
    this.elDetailName = document.getElementById('detail-name');
    this.elDetailEn = document.getElementById('detail-en');
    this.elDetailSummary = document.getElementById('detail-summary');
    this.elDetailSpecs = document.getElementById('detail-specs');
    this.elDetailPrinciple = document.getElementById('detail-principle');
    this.elBtnRefocus = document.getElementById('btn-refocus');
    this.elBtnBackList = document.getElementById('btn-back-list');

    this.elCameraBar = document.getElementById('camera-bar');
    this.elPinsLayer = document.getElementById('pins-layer');
    this.elTooltip = document.getElementById('hover-tooltip');
    this.elTooltipCode = document.getElementById('tooltip-code');
    this.elTooltipName = document.getElementById('tooltip-name');
  }

  _buildLayerList() {
    this.layerRows = {};
    this.elLayerList.innerHTML = '';

    for (const sub of Object.values(SUBSYSTEMS)) {
      const row = document.createElement('div');
      row.className = 'layer-row active';
      row.dataset.subsystem = sub.id;
      row.innerHTML = `
        <div class="layer-left">
          <span class="layer-dot" style="background:${sub.color}; box-shadow:0 0 8px ${sub.color}88"></span>
          <span class="layer-name">${sub.name}</span>
        </div>
        <div class="layer-toggle-pill"></div>
      `;
      row.addEventListener('click', () => {
        const next = !this.robot.layerVisibility[sub.id];
        this.robot.setLayerVisibility(sub.id, next);
        this._syncLayerUI();
        if (sub.id === 'shell') {
          this._syncShellButtons(next ? this.robot.shellMode : 'hidden');
        }
      });
      this.elLayerList.appendChild(row);
      this.layerRows[sub.id] = row;
    }
  }

  _syncLayerUI() {
    for (const [id, row] of Object.entries(this.layerRows)) {
      const vis = this.robot.layerVisibility[id];
      row.classList.toggle('active', vis);
      row.classList.toggle('muted', !vis);
    }
  }

  _syncShellButtons(mode) {
    this.elShellGroup.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.shell === mode);
    });
  }

  _buildDirectory() {
    this.elPartsDirectory.innerHTML = '';
    for (const part of Object.values(PARTS_CATALOG)) {
      const sub = SUBSYSTEMS[part.subsystem];
      const btn = document.createElement('button');
      btn.className = 'part-item';
      btn.innerHTML = `
        <span class="part-item-code">${part.code}</span>
        <div class="part-item-info">
          <div class="part-item-name">${part.name}</div>
          <div class="part-item-sub">${sub.name}</div>
        </div>
      `;
      btn.addEventListener('click', () => this.selectPart(part.id, true));
      this.elPartsDirectory.appendChild(btn);
    }
  }

  _buildCameraBar() {
    this.elCameraBar.innerHTML = '';
    this.camButtons = {};

    for (const preset of CAMERA_PRESETS) {
      const btn = document.createElement('button');
      btn.textContent = preset.label;
      if (preset.id === 'overview') btn.classList.add('active');
      btn.addEventListener('click', () => {
        this._activateCameraPreset(preset.id);
      });
      this.elCameraBar.appendChild(btn);
      this.camButtons[preset.id] = btn;
    }
  }

  _activateCameraPreset(presetId) {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    this.studio.flyTo(preset.pos, preset.target);
    for (const [id, btn] of Object.entries(this.camButtons)) {
      btn.classList.toggle('active', id === presetId);
    }
  }

  _buildCalloutPins() {
    this.elPinsLayer.innerHTML = '';
    this.pinElements = [];

    for (const partId of PIN_PART_IDS) {
      const part = PARTS_CATALOG[partId];
      if (!part) continue;

      const el = document.createElement('div');
      el.className = 'callout-pin';
      el.dataset.partId = partId;
      el.innerHTML = `
        <span class="callout-dot"></span>
        <span class="callout-label">
          <span class="callout-code">${part.code}</span>
          <span>${SHORT_PIN_LABELS[partId] || part.name}</span>
        </span>
      `;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectPart(partId, true);
      });
      this.elPinsLayer.appendChild(el);
      this.pinElements.push({
        partId,
        el,
        anchor: new THREE.Vector3(...part.pinAnchor)
      });
    }
  }

  _bindEvents() {
    // Collapse left panel
    this.elCollapseLeft.addEventListener('click', () => {
      const collapsed = this.elLeftDock.classList.toggle('collapsed');
      this.elCollapseLeft.textContent = collapsed ? '+' : '−';
    });

    // Shell Mode switch
    this.elShellGroup.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.shell;
        this.setShellMode(mode);
      });
    });

    // Explode Slider
    this.elExplodeSlider.addEventListener('input', () => {
      const val = Number(this.elExplodeSlider.value);
      this.setExplodePercent(val);
    });

    this.elToggleExplode.addEventListener('click', () => {
      const current = Number(this.elExplodeSlider.value);
      this.setExplodePercent(current < 40 ? 78 : 0);
    });

    // Cross-section Slicer
    this.elSliceGroup.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setSliceMode(btn.dataset.slice);
      });
    });

    this.elSliceSlider.addEventListener('input', () => {
      this._applySlicePlane();
    });

    // Show All Layers
    this.elAllLayers.addEventListener('click', () => {
      for (const id of Object.keys(SUBSYSTEMS)) {
        this.robot.setLayerVisibility(id, true);
      }
      this._syncLayerUI();
      this._syncShellButtons(this.robot.shellMode === 'hidden' ? 'solid' : this.robot.shellMode);
    });

    // Motion Mode
    this.elMotionGroup.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMotionMode(btn.dataset.motion);
      });
    });

    // Pins toggle
    this.elChkPins.addEventListener('change', () => {
      this.showPins = this.elChkPins.checked;
      this.elPinsLayer.classList.toggle('hidden', !this.showPins);
    });

    // Auto-rotate toggle
    this.elChkAutoRotate.addEventListener('change', () => {
      this.studio.setAutoRotate(this.elChkAutoRotate.checked);
    });

    // Inspector actions
    this.elCloseInspector.addEventListener('click', () => this.clearSelection());
    this.elBtnBackList.addEventListener('click', () => this.clearSelection());
    this.elBtnRefocus.addEventListener('click', () => {
      if (this.selectedPartId) {
        const part = PARTS_CATALOG[this.selectedPartId];
        if (part) this.studio.flyTo(part.cameraPos, part.cameraTarget);
      }
    });
  }

  _bindCanvasPicking() {
    const dom = this.studio.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
    });

    dom.addEventListener('pointermove', (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const hit = this._pickPart();
      if (hit) {
        const part = PARTS_CATALOG[hit];
        if (part) {
          dom.style.cursor = 'pointer';
          this.elTooltipCode.textContent = part.code;
          this.elTooltipName.textContent = part.name;
          this.elTooltip.classList.remove('hidden');
          const tx = Math.min(e.clientX + 16, window.innerWidth - 270);
          const ty = Math.max(e.clientY - 14, 12);
          this.elTooltip.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
          return;
        }
      }
      dom.style.cursor = 'grab';
      this.elTooltip.classList.add('hidden');
    });

    dom.addEventListener('pointerleave', () => {
      this.elTooltip.classList.add('hidden');
    });

    dom.addEventListener('pointerup', (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) > 5) return; // Was orbit drag, not click

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const hitPartId = this._pickPart();
      if (hitPartId) {
        this.selectPart(hitPartId, true);
      }
    });
  }

  _pickPart() {
    this.raycaster.setFromCamera(this.pointer, this.studio.camera);
    const meshes = this.robot.getPickableMeshes();
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;
    for (const h of hits) {
      // Respect active clipping plane so clipped-away geometry isn't picked
      if (this.sliceMode !== 'off' && this.slicePlane.distanceToPoint(h.point) < 0) {
        continue;
      }
      if (h.object.userData.partId) {
        return h.object.userData.partId;
      }
    }
    return null;
  }

  _bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (key === 'x') {
        const order = ['solid', 'xray', 'hidden'];
        const next = order[(order.indexOf(this.robot.shellMode) + 1) % order.length];
        this.setShellMode(next);
      } else if (key === 'e') {
        const current = Number(this.elExplodeSlider.value);
        this.setExplodePercent(current < 40 ? 78 : 0);
      } else if (key === 'r') {
        this.clearSelection();
        this._activateCameraPreset('overview');
      } else if (e.code === 'Space') {
        e.preventDefault();
        const next = this.robot.motionMode === 'test' ? 'idle' : 'test';
        this.setMotionMode(next);
      }
    });
  }

  setShellMode(mode) {
    this.robot.setShellMode(mode);
    this._syncShellButtons(mode);
    this._syncLayerUI();
  }

  setExplodePercent(pct) {
    this.elExplodeSlider.value = String(pct);
    this.elExplodeVal.textContent = `${pct}%`;
    this.elToggleExplode.textContent = pct >= 40 ? '合拢' : '展开';
    this.robot.setExplode(pct / 100);
  }

  setMotionMode(mode) {
    this.robot.setMotionMode(mode);
    this.elMotionGroup.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.motion === mode);
    });
  }

  setSliceMode(mode) {
    this.sliceMode = mode;
    this.elSliceGroup.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.slice === mode);
    });

    if (mode === 'off') {
      this.elSliceWrap.classList.add('hidden');
      this.elSliceVal.textContent = '关闭';
      this.materialLib.setClippingPlanes([]);
      this.studio.updateSliceIndicator('off', 0);
      return;
    }

    this.elSliceWrap.classList.remove('hidden');
    if (mode === 'y') {
      this.elSliceSlider.value = '74';
    } else if (mode === 'z') {
      this.elSliceSlider.value = '56';
    }
    this._applySlicePlane();
  }

  _applySlicePlane() {
    const ratio = Number(this.elSliceSlider.value) / 100;
    if (this.sliceMode === 'y') {
      const y = THREE.MathUtils.lerp(0.06, 1.76, ratio);
      this.slicePlane.set(new THREE.Vector3(0, -1, 0), y);
      this.elSliceVal.textContent = `Y = ${y.toFixed(2)} m`;
      this.studio.updateSliceIndicator('y', y);
    } else if (this.sliceMode === 'z') {
      const z = THREE.MathUtils.lerp(-0.20, 0.24, ratio);
      this.slicePlane.set(new THREE.Vector3(0, 0, -1), z);
      this.elSliceVal.textContent = `Z = ${z >= 0 ? '+' : ''}${z.toFixed(2)} m`;
      this.studio.updateSliceIndicator('z', z);
    }
    this.materialLib.setClippingPlanes([this.slicePlane]);
  }

  selectPart(partId, focusCamera = false) {
    const part = PARTS_CATALOG[partId];
    if (!part) return;

    this.selectedPartId = partId;
    this.robot.setSelectedPart(partId);

    const sub = SUBSYSTEMS[part.subsystem];
    this.elInspectorTitle.textContent = '组件解剖详情';
    this.elCloseInspector.classList.remove('hidden');
    this.elDirectoryView.classList.add('hidden');
    this.elDetailView.classList.remove('hidden');

    this.elDetailCode.textContent = part.code;
    this.elDetailSubsys.textContent = sub.name;
    this.elDetailSubsys.style.borderColor = `${sub.color}66`;
    this.elDetailName.textContent = part.name;
    this.elDetailEn.textContent = part.en;
    this.elDetailSummary.textContent = part.summary;
    this.elDetailPrinciple.textContent = part.principle;

    this.elDetailSpecs.innerHTML = part.specs
      .map(
        (s) => `
        <div class="spec-card">
          <div class="spec-label">${s.label}</div>
          <div class="spec-value">${s.value}</div>
        </div>
      `
      )
      .join('');

    // Ensure selected part's subsystem layer is visible
    if (!this.robot.layerVisibility[part.subsystem]) {
      this.robot.setLayerVisibility(part.subsystem, true);
      this._syncLayerUI();
    }

    // If selecting an internal part while shell is solid, switch to X-ray automatically so user sees it!
    if (part.subsystem !== 'shell' && this.robot.shellMode === 'solid') {
      this.setShellMode('xray');
    }

    // Highlight active pin
    for (const p of this.pinElements) {
      p.el.classList.toggle('active', p.partId === partId);
    }

    // Clear camera preset highlight
    Object.values(this.camButtons).forEach((b) => b.classList.remove('active'));

    if (focusCamera) {
      this.studio.flyTo(part.cameraPos, part.cameraTarget);
    }
  }

  clearSelection() {
    this.selectedPartId = null;
    this.robot.setSelectedPart(null);
    this.elInspectorTitle.textContent = '内部构造目录';
    this.elCloseInspector.classList.add('hidden');
    this.elDetailView.classList.add('hidden');
    this.elDirectoryView.classList.remove('hidden');
    for (const p of this.pinElements) {
      p.el.classList.remove('active');
    }
  }

  updatePins() {
    if (!this.showPins) return;

    const width = this.studio.container.clientWidth || window.innerWidth;
    const height = this.studio.container.clientHeight || window.innerHeight;
    const cam = this.studio.camera;
    const proj = new THREE.Vector3();

    // Slightly offset pin anchor vertically with pelvis motion during squat test
    const pelvisDeltaY = this.robot.parts.torso.pelvisRoot.position.y - 0.915;

    for (const pin of this.pinElements) {
      const part = PARTS_CATALOG[pin.partId];
      // Hide pin if its subsystem is hidden
      if (!this.robot.layerVisibility[part.subsystem]) {
        pin.el.style.display = 'none';
        continue;
      }

      // Avoid front-view clutter from rear dorsal radiator pin unless orbiting to back or selected
      if (
        pin.partId === 'radiator_cooling' &&
        cam.position.z > 0.35 &&
        this.selectedPartId !== 'radiator_cooling'
      ) {
        pin.el.style.display = 'none';
        continue;
      }

      proj.copy(pin.anchor);
      if (pin.partId !== 'ankle_foot') {
        proj.y += pelvisDeltaY;
      }

      // Check clipping plane visibility
      if (this.sliceMode !== 'off' && this.slicePlane.distanceToPoint(proj) < -0.02) {
        pin.el.style.display = 'none';
        continue;
      }

      proj.project(cam);

      // Hide if behind camera
      if (proj.z > 1) {
        pin.el.style.display = 'none';
        continue;
      }

      const sx = (proj.x * 0.5 + 0.5) * width;
      const sy = (-proj.y * 0.5 + 0.5) * height;

      // Hide if outside screen bounds or deep behind left/right HUD panels
      if (sx < 260 || sx > width - 300 || sy < 30 || sy > height - 60) {
        pin.el.style.opacity = '0.28';
      } else {
        pin.el.style.opacity = '1';
      }

      pin.el.style.display = 'flex';
      pin.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-6px, -50%)`;
    }
  }
}
