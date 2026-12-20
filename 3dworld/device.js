// Pick the control mode automatically: touch screens get the built-in touch controls, everything else keyboard/gamepad.
const coarse = window.matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0;
const device = coarse ? 'phone' : 'computer';
document.documentElement.dataset.driveDevice = device;
document.documentElement.classList.toggle('drive-touch', device === 'phone');

export function onDeviceChoice(listener) {
  listener(device);
}
