import { Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const blooms = [
  { position: [0.02, 1.12, 0.12], scale: 0.98, outer: '#9f213c', inner: '#d95867', rotation: [0.08, -0.13, 0.06] },
  { position: [-0.82, 0.58, -0.28], scale: 0.68, outer: '#d39a85', inner: '#f1c9ad', rotation: [-0.18, 0.2, -0.24] },
  { position: [0.82, 0.62, -0.24], scale: 0.72, outer: '#e8d8c1', inner: '#c67d64', rotation: [0.12, -0.24, 0.2] },
  { position: [-0.42, 0.02, 0.18], scale: 0.62, outer: '#7d1d36', inner: '#c44759', rotation: [0.16, 0.16, 0.18] },
  { position: [0.47, 0.07, 0.24], scale: 0.64, outer: '#bc704f', inner: '#ecc58b', rotation: [-0.1, -0.18, -0.17] },
];

const leaves = [
  { position: [-0.47, 0.16, 0.12], rotation: [0.08, 0, -0.82], scale: [0.13, 0.39, 0.045] },
  { position: [-0.96, -0.06, -0.12], rotation: [-0.12, 0, 0.9], scale: [0.12, 0.37, 0.04] },
  { position: [0.42, 0.19, 0.12], rotation: [-0.08, 0, 0.75], scale: [0.13, 0.38, 0.045] },
  { position: [0.96, 0.03, -0.08], rotation: [0.12, 0, -0.84], scale: [0.12, 0.36, 0.04] },
  { position: [-0.57, -0.42, 0.05], rotation: [0.04, 0, -0.95], scale: [0.1, 0.32, 0.035] },
  { position: [0.58, -0.38, 0.08], rotation: [-0.04, 0, 0.96], scale: [0.1, 0.32, 0.035] },
];

function PetalRing({ count, radius, depth, width, length, color, offset = 0 }) {
  const mesh = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.52);
    shape.bezierCurveTo(-0.13, -0.32, -0.24, -0.05, -0.21, 0.2);
    shape.bezierCurveTo(-0.18, 0.42, -0.09, 0.52, 0, 0.53);
    shape.bezierCurveTo(0.09, 0.52, 0.18, 0.42, 0.21, 0.2);
    shape.bezierCurveTo(0.24, -0.05, 0.13, -0.32, 0, -0.52);
    const petal = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      curveSegments: 14,
    });
    petal.center();
    petal.computeVertexNormals();
    return petal;
  }, []);
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.38,
    metalness: 0.025,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
  }), [color]);

  useLayoutEffect(() => {
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + offset;
      dummy.position.set(Math.sin(angle) * radius, Math.cos(angle) * radius, depth);
      dummy.rotation.set(0, 0, -angle);
      dummy.scale.set(width, length, 0.23);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(index, dummy.matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [count, depth, dummy, length, offset, radius, width]);

  return <instancedMesh ref={mesh} args={[geometry, material, count]} />;
}

function FlowerBloom({ position, scale, outer, inner, rotation }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <PetalRing count={11} radius={0.31} depth={0} width={0.54} length={0.62} color={outer} />
      <PetalRing count={9} radius={0.22} depth={0.08} width={0.44} length={0.48} color={inner} offset={Math.PI / 9} />
      <mesh position={[0, 0, 0.16]}>
        <sphereGeometry args={[0.12, 20, 14]} />
        <meshPhysicalMaterial color="#d9ab5e" roughness={0.38} metalness={0.22} clearcoat={0.35} />
      </mesh>
    </group>
  );
}

function Leaf({ position, rotation, scale }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <sphereGeometry args={[1, 16, 10]} />
      <meshStandardMaterial color="#52624a" roughness={0.7} metalness={0.02} />
    </mesh>
  );
}

function Bouquet({ motionEnabled }) {
  const arrangement = useRef(null);

  useFrame(({ clock, pointer }, delta) => {
    if (!arrangement.current || !motionEnabled) return;
    const time = clock.getElapsedTime();
    arrangement.current.rotation.y = THREE.MathUtils.damp(arrangement.current.rotation.y, pointer.x * 0.16 + Math.sin(time * 0.22) * 0.035, 4, delta);
    arrangement.current.rotation.x = THREE.MathUtils.damp(arrangement.current.rotation.x, -pointer.y * 0.055, 4, delta);
    arrangement.current.position.y = Math.sin(time * 0.48) * 0.045;
  });

  return (
    <group ref={arrangement}>
      <mesh position={[0, 0.03, -1.05]} rotation={[0.18, 0.12, -0.08]}>
        <torusGeometry args={[1.78, 0.008, 8, 112]} />
        <meshBasicMaterial color="#d7b468" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.02, -1.1]} rotation={[-0.1, -0.15, 0.2]}>
        <torusGeometry args={[1.98, 0.004, 6, 112]} />
        <meshBasicMaterial color="#f0dcb7" transparent opacity={0.24} />
      </mesh>

      {blooms.map((bloom) => <FlowerBloom key={bloom.position.join(',')} {...bloom} />)}

      {blooms.map(({ position: [x, y, z] }) => {
        const stemLength = y + 1.35;
        return (
          <mesh key={`stem-${x}`} position={[x * 0.75, (y - 1.35) / 2, z - 0.23]}>
            <cylinderGeometry args={[0.017, 0.026, stemLength, 7]} />
            <meshStandardMaterial color="#52624a" roughness={0.74} />
          </mesh>
        );
      })}

      {leaves.map((leaf) => <Leaf key={leaf.position.join(',')} {...leaf} />)}

      <mesh position={[0, -0.74, -0.19]}>
        <cylinderGeometry args={[0.79, 0.16, 1.42, 9, 1, true]} />
        <meshPhysicalMaterial color="#d8c3a1" roughness={0.43} metalness={0.09} transparent opacity={0.86} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.025, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.78, 0.018, 8, 48]} />
        <meshStandardMaterial color="#d5ad62" metalness={0.62} roughness={0.3} />
      </mesh>

      <mesh position={[-0.2, -0.48, 0.53]} rotation={[0, 0, -0.55]} scale={[0.24, 0.11, 0.055]}>
        <sphereGeometry args={[1, 18, 12]} />
        <meshPhysicalMaterial color="#9d3548" roughness={0.34} clearcoat={0.3} />
      </mesh>
      <mesh position={[0.2, -0.48, 0.53]} rotation={[0, 0, 0.55]} scale={[0.24, 0.11, 0.055]}>
        <sphereGeometry args={[1, 18, 12]} />
        <meshPhysicalMaterial color="#9d3548" roughness={0.34} clearcoat={0.3} />
      </mesh>
      <mesh position={[0, -0.48, 0.6]} scale={[0.09, 0.09, 0.07]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshPhysicalMaterial color="#d6b05f" metalness={0.42} roughness={0.28} />
      </mesh>
    </group>
  );
}

export default function FlowerThreeScene({ motionEnabled }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.15], fov: 37 }}
      dpr={[1, 1.5]}
      performance={{ min: 0.7 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.7} color="#fff3e2" />
        <directionalLight position={[3.5, 4.5, 5]} intensity={2.1} color="#fff0d9" />
        <pointLight position={[-3.8, 1.5, 2]} intensity={1.15} color="#bd4960" />
        <pointLight position={[3.5, -1.6, -1]} intensity={0.75} color="#d7a75e" />
        <Bouquet motionEnabled={motionEnabled} />
      </Suspense>
    </Canvas>
  );
}
