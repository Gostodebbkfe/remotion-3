import * as THREE from "three";
import { MATTE } from "../theme";

const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _d = new THREE.Vector3();
const _m = new THREE.Vector3();

/** Cilindro entre dois pontos (cordas, varais, troncos, cipós). */
export const Bar: React.FC<{ a: [number, number, number]; b: [number, number, number]; r: number; color: string; opacity?: number; segments?: number }> = ({ a, b, r, color, opacity = 1, segments = 5 }) => {
  _a.set(...a);
  _b.set(...b);
  _d.subVectors(_b, _a);
  const len = _d.length();
  _m.addVectors(_a, _b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, _d.normalize());
  return (
    <mesh position={[_m.x, _m.y, _m.z]} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, segments]} />
      <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} {...MATTE} />
    </mesh>
  );
};
