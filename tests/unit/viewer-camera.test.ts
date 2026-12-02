import { describe, expect, test } from 'vitest';
import * as THREE from 'three';
import { FOV, partPose, poseCamera, type Pose } from '../../src/viewer/camera';

/*
 * partPose frames a picked part in the middle of the part of the view the page leaves free: to the left of a card
 * over the right side of the model, above a card over its foot (spec 7.3 of the calm board page).
 */
describe('partPose with a cover', () => {
  const box = new THREE.Box3(new THREE.Vector3(-2, 0, -2), new THREE.Vector3(2, 1, 2));
  const from = { target: new THREE.Vector3(), radius: 200, phi: 0.8, theta: 0.3 };
  /** Where the part's middle lands in the view, -1 to 1 across and up. */
  const ndc = (pose: Pose, aspect: number) => {
    const cam = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 5000);
    poseCamera(cam, pose); cam.updateMatrixWorld();
    return box.getCenter(new THREE.Vector3()).project(cam);
  };

  test('with nothing covered the part sits in the middle of the view', () => {
    const p = ndc(partPose(box, from, false, 2, 10, 2000), 2);
    expect(Math.abs(p.x)).toBeLessThan(0.02); expect(Math.abs(p.y)).toBeLessThan(0.02);
  });

  test('a card on the right: the part sits in the middle of what is left, to its left', () => {
    const p = ndc(partPose(box, from, false, 2, 10, 2000, { bottom: 0, right: 0.4 }), 2);
    expect(p.x).toBeCloseTo(-0.4, 1); expect(Math.abs(p.y)).toBeLessThan(0.05);
  });

  test('a card at the foot: the part sits above it, as before', () => {
    const p = ndc(partPose(box, from, false, 2, 10, 2000, { bottom: 0.4, right: 0 }), 2);
    expect(p.y).toBeCloseTo(0.4, 1); expect(Math.abs(p.x)).toBeLessThan(0.05);
  });
});
