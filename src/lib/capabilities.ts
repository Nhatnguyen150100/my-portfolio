export type DeviceSignals = {
  reducedMotion: boolean;
  saveData: boolean;
  webgl: boolean;
  viewportWidth: number;
  /** GB, from navigator.deviceMemory (Chromium only). */
  deviceMemory?: number;
  /** navigator.hardwareConcurrency. */
  hardwareConcurrency?: number;
};

const MIN_VIEWPORT = 768;
const MIN_MEMORY_GB = 4;
const MIN_CORES = 4;

/** Whether the decorative WebGL hero orb should be mounted at all. */
export function shouldRender3D(signals: DeviceSignals): boolean {
  if (signals.reducedMotion || signals.saveData || !signals.webgl) {
    return false;
  }
  if (signals.viewportWidth < MIN_VIEWPORT) return false;
  if (
    signals.deviceMemory !== undefined &&
    signals.deviceMemory < MIN_MEMORY_GB
  ) {
    return false;
  }
  if (
    signals.hardwareConcurrency !== undefined &&
    signals.hardwareConcurrency < MIN_CORES
  ) {
    return false;
  }
  return true;
}
