import { onDeviceChoice } from './device.js';
// Use the same terrain mesh and water plane as the vehicle physics.
export function shorelineSegments(geometry, seaLevel) {
  const vertices = geometry.attributes.position;
  const indices = geometry.index;
  const segments = [];
  for (let face = 0; face < indices.count; face += 3) {
    const crossings = [];
    for (let edge = 0; edge < 3; edge++) {
      const a = indices.getX(face + edge);
      const b = indices.getX(face + (edge + 1) % 3);
      const ya = vertices.getY(a), yb = vertices.getY(b);
      if ((ya >= seaLevel) === (yb >= seaLevel)) continue;
      const t = (seaLevel - ya) / (yb - ya);
      crossings.push({
        x: vertices.getX(a) + t * (vertices.getX(b) - vertices.getX(a)),
        z: vertices.getZ(a) + t * (vertices.getZ(b) - vertices.getZ(a))
      });
    }
    if (crossings.length === 2) segments.push(crossings);
  }
  return segments;
}

export function closestCoast(segments, position) {
  let minSquared = Infinity, x = 0, z = 0, onLand = false;
  for (const [a,b] of segments) {
    const dx = b.x - a.x, dz = b.z - a.z;
    if ((a.z > position.z) !== (b.z > position.z) &&
        position.x < a.x + dx * (position.z - a.z) / dz) onLand = !onLand;
    const length = dx * dx + dz * dz;
    const t = length ? Math.max(0, Math.min(1, ((position.x-a.x)*dx + (position.z-a.z)*dz) / length)) : 0;
    const offsetX = a.x + t * dx - position.x;
    const offsetZ = a.z + t * dz - position.z;
    const squared = offsetX * offsetX + offsetZ * offsetZ;
    if (squared < minSquared) { minSquared = squared; x = offsetX; z = offsetZ; }
  }
  return {x, z, distance: onLand ? 0 : Math.sqrt(minSquared)};
}

// Clockwise from forward, in the horizontal XZ plane (Three.js uses +Y up).
export function bearing(target, forwardX, forwardZ) {
  return Math.atan2(-target.x * forwardZ + target.z * forwardX,
    target.x * forwardX + target.z * forwardZ) * 180 / Math.PI;
}

export function turnHint(angle) {
  if (Math.abs(angle) < 20) return 'To‘g‘ri yuring';
  if (Math.abs(angle) > 150) return 'Orqaga buriling';
  return angle < 0 ? 'Chapga buriling' : 'O‘ngga buriling';
}

export function setupDriving(game) {
  const hud = document.querySelector('.drive-hud');
  const speed = hud.querySelector('.drive-speed strong');
  const compass = hud.querySelector('.drive-compass');
  const needle = compass.querySelector('.drive-needle');
  const hint = compass.querySelector('strong');
  const distance = compass.querySelector('small');
  const segments = shorelineSegments(game.resources.terrainModel.scene.children[0].geometry, game.water.surfaceElevation);
  let device = null;
  const canDrive = () => device !== null && game.reveal.step === 2 && game.player.state === 1 &&
    game.inputs.checkCategory(game.inputs.actions.get('forward')) &&
    game.menu.state === game.menu.constructor.CLOSED && game.modals.state === game.modals.constructor.CLOSED;
  onDeviceChoice(value => {
    device = value;
    const modes = game.inputs.constructor;
    game.inputs.updateMode(value === 'phone' ? modes.MODE_TOUCH : modes.MODE_MOUSEKEYBOARD);
  });
  let entered = false;
  game.ticker.events.on('tick', () => {
    if (!entered && device && game.reveal.step === 0 && game.inputs.actions.has('introStart')) {
      entered = true;
      game.inputs.events.trigger('introStart');
    }
  }, 11);
  let nextSample = 0, coast;
  game.ticker.events.on('tick', () => {
    hud.hidden = !canDrive();
    if (hud.hidden) { nextSample = 0; return; }
    const kmh = String(Math.round((game.physicalVehicle.xzSpeed || 0) * 3.6));
    if (speed.textContent !== kmh) speed.textContent = kmh;
    if (performance.now() >= nextSample) {
      coast = closestCoast(segments, game.player.position);
      nextSample = performance.now() + 120;
      compass.hidden = !Number.isFinite(coast.distance) || coast.distance < (compass.hidden ? 120 : 100);
    }
    if (!compass.hidden && coast) {
      const matrix = game.view.camera.matrixWorld.elements;
      const angle = bearing(coast, -matrix[8], -matrix[10]);
      needle.style.transform = 'rotate(' + angle + 'deg)';
      const forward = game.physicalVehicle.forward;
      const turn = turnHint(bearing(coast, forward.x, forward.z));
      const range = 'Qirg‘oqqacha ' + Math.round(coast.distance) + ' m';
      if (hint.textContent !== turn) hint.textContent = turn;
      if (distance.textContent !== range) distance.textContent = range;
    }
  }, 11);
}
