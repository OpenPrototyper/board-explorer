/*
 * What a page may ask before it loads the viewer. Nothing here imports three.js, so the board page's own script can
 * ask without pulling it in (src/scripts/stage3d.ts loads the viewer later, on its own).
 */

/** Whether this browser can draw the viewer (three.js needs WebGL 2). */
export function webglAvailable(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}
