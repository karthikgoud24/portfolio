import * as T from 'three';
import { flight } from '@/lib/experience';
const angles = [43, 40, 46, 56, 42, 46, 40, 43];
const points = [
  [0, 0, 8],
  [1.2, -0.3, 1],
  [-1.7, 0.3, -9],
  [0, 0, -20],
  [0.7, 0.1, -31],
  [-1.6, 1.2, -38],
  [0.2, -1, -45],
  [0, 0, -53],
];
export function cameraPath() {
  const route = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const views = points.map(([x, y]) =>
    new T.Quaternion().setFromEuler(new T.Euler(-y * 0.06, x * 0.06, 0)),
  );
  const target = new T.Quaternion(),
    offset = new T.Euler();
  let x = 0,
    y = 0;
  return (camera: T.PerspectiveCamera, dt: number, portrait: boolean) => {
    const p = flight.progress,
      i = Math.min(6, Math.floor(p)),
      u = p - i;
    x = T.MathUtils.damp(x, flight.x, 5, dt);
    y = T.MathUtils.damp(y, flight.y, 5, dt);
    route.getPoint(p / 7, camera.position);
    camera.position.x += x * 0.16;
    camera.position.y += y * 0.12;
    camera.quaternion.slerpQuaternions(views[i], views[i + 1], u);
    target.setFromEuler(offset.set(-y * 0.023, x * 0.026, 0));
    camera.quaternion.multiply(target);
    camera.fov = T.MathUtils.lerp(angles[i], angles[i + 1], u) + (portrait ? 8 : 0) - flight.zoom * 8;
    camera.updateProjectionMatrix();
  };
}
