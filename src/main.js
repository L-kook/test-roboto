import { createMaterialLibrary } from './materials/materialLibrary.js';
import { StudioScene } from './scene/StudioScene.js';
import { RobotAssembly } from './robot/RobotAssembly.js';
import { HudController } from './ui/HudController.js';

function init() {
  const container = document.getElementById('canvas-container');
  const materialLib = createMaterialLibrary();
  const studio = new StudioScene(container);
  const robot = new RobotAssembly(materialLib);

  studio.scene.add(robot.root);

  const hud = new HudController({ studio, robot, materialLib });

  // Expose lightweight API for inspection & testing
  window.__AETHER_APP = { studio, robot, hud, materialLib };

  let lastTime = null;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = lastTime === null ? 0.016 : Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
    lastTime = now;

    robot.update(dt);
    studio.update(dt);
    studio.render();
    hud.updatePins();
  }

  // Render an immediate initial frame so there is zero blank delay
  robot.update(0.016);
  studio.update(0.016);
  studio.render();
  hud.updatePins();

  requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
