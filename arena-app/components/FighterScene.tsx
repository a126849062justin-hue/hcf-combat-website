"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Trail } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useArena } from "../lib/store";
import { loadShark, makeSharkFigure } from "../lib/shark/sharkFigure";
import { lerpPose, sampleClip, place, solve } from "../lib/shark/rig";
import clips from "../lib/shark/clips.json";

type Model = Awaited<ReturnType<typeof loadShark>>;
type SceneProps = {
  active: boolean;
  low: boolean;
  ready: () => void;
  failed: () => void;
};

function Shark({ model, active, low, ready, failed }: SceneProps & { model: Model }) {
  const { gl, invalidate, camera, size } = useThree();
  const figure = useMemo(() => makeSharkFigure("A", model), [model]);
  const index = useArena(s => s.technique);
  const trail = useRef<THREE.Group>(null);
  const state = useRef({
    last: -1, elapsed: 0, shown: false,
    previous: null as ReturnType<typeof sampleClip> | null,
    pose: null as ReturnType<typeof sampleClip> | null,
  });
  useEffect(() => () => figure.dispose(), [figure]);
  useEffect(() => {
    gl.domElement.addEventListener("webglcontextlost", failed);
    return () => gl.domElement.removeEventListener("webglcontextlost", failed);
  }, [gl, failed]);
  useLayoutEffect(() => {
    // Allow room for the outstretched foot even on a narrow phone.
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = Math.max(32, 2 * Math.atan(0.25 * size.height / size.width) * 180 / Math.PI);
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [camera, size.width, size.height, index, invalidate]);

  useFrame((_, dt) => {
    const s = state.current, clip = clips[index];
    if (s.last !== index) {
      s.previous = active ? s.pose : null;
      s.elapsed = active ? 0 : clip.impact * clip.dur;
      s.last = index;
    }
    if (active) s.elapsed += Math.min(dt, 0.05) * useArena.getState().speed;
    const goal = sampleClip(clip, (s.elapsed / clip.dur) % 1);
    const mix = Math.min(s.elapsed / 0.24, 1);
    s.pose = s.previous && mix < 1
      ? lerpPose(s.previous, goal, mix * mix * (3 - 2 * mix))
      : goal;
    const joints = place(solve(s.pose));
    figure.update(joints);
    trail.current?.position.fromArray(joints[clip.striker]);
    if (!s.shown) {
      s.shown = true;
      ready();
    }
  });
  return (
    <>
      <primitive object={figure.group} dispose={null} />
      {active && !low && (
        <Trail key={index} width={1.45} length={2.3} color="#ff283c" attenuation={(t) => t * t} decay={2}>
          <group ref={trail} />
        </Trail>
      )}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <circleGeometry args={[1.36, 80]} />
          <meshStandardMaterial color="#242429" metalness={0.28} roughness={0.68} />
        </mesh>
        {[0.91, 1.25, 1.3].map((r, i) => (
          <mesh key={r} position={[0, 0, 0.002]}>
            <ringGeometry args={[r, r + (i === 1 ? 0.018 : 0.004), 96]} />
            <meshBasicMaterial color={i === 1 ? "#e11b25" : "#60606a"} />
          </mesh>
        ))}
      </group>
    </>
  );
}

export default function FighterScene(props: SceneProps) {
  const { active, low, failed } = props;
  const [model, setModel] = useState<Model | null>(null);
  useEffect(() => {
    let live = true;
    loadShark().then(m => { if (live) setModel(m); }).catch(() => { if (live) failed(); });
    return () => { live = false; };
  }, [failed]);
  if (!model) return null;
  return (
    <Canvas
      className="fighter-canvas"
      camera={{ position: [-2.1, 1.48, 3.35], fov: 32, near: 0.1, far: 20 }}
      dpr={low ? 1 : [1, 1.5]}
      frameloop={active ? "always" : "demand"}
      gl={{ antialias: !low, alpha: true }}
    >
      <hemisphereLight args={["#ffffff", "#aaaccf", 1.45]} />
      <directionalLight position={[-2, 5, 4]} intensity={3.1} />
      <directionalLight position={[3, 2, 2]} color="#cee8ff" intensity={1.5} />
      <directionalLight position={[1, 2, -3]} color="#ff3048" intensity={3.8} />
      <Shark model={model} {...props} />
      <OrbitControls enableZoom={false} enablePan={false}
        minPolarAngle={1.12} maxPolarAngle={1.58} target={[0, 0.9, 0.1]} />
    </Canvas>
  );
}
