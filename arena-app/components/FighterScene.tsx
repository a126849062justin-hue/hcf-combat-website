"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Trail } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useArena } from "../lib/store";
import { loadShark, makeSharkFigure } from "../lib/shark/sharkFigure";
import { lerpPose, sampleClip, place, solve } from "../lib/shark/rig";
import SharkRing from "./SharkRing";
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
  const stacked = useMemo(() => window.matchMedia(
    "(max-aspect-ratio: 6/5), (max-width: 800px) and (min-height: 541px)"
  ), []);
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
    invalidate();
  }, [size.width, size.height, index, invalidate]);

  useFrame((_, dt) => {
    // Size the camera to the six clips, not to a fixed desktop rectangle.
    // A side-on orbit needs more space for the gloves than the front view.
    if (camera instanceof THREE.PerspectiveCamera) {
      const side = Math.abs(camera.position.x) / 3.9;
      const span = 0.213 + 0.08 * THREE.MathUtils.smoothstep(side, 0.39, 0.94);
      const safeWidth = size.width * (stacked.matches ? 1 : .51);
      const fov = 2 * Math.atan(Math.max(.282, span * size.height / safeWidth)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > .001) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }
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
      <SharkRing />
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
      camera={{ position: [-1.72, 1.45, 3.55], fov: 32, near: 0.1, far: 20 }}
      dpr={low ? 1.2 : [1, 1.35]}
      frameloop={active ? "always" : "demand"}
      gl={{ antialias: !low, alpha: true }}
    >
      <hemisphereLight args={["#ffffff", "#aaaccf", 1.45]} />
      <directionalLight position={[-2, 5, 4]} intensity={3.1} />
      <directionalLight position={[3, 2, 2]} color="#cee8ff" intensity={1.5} />
      <directionalLight position={[1, 2, -3]} color="#ff3048" intensity={3.8} />
      <Shark model={model} {...props} />
      <OrbitControls enableZoom={false} enablePan={false}
        minPolarAngle={1.22} maxPolarAngle={1.55} target={[0, 0.9, 0.1]} />
    </Canvas>
  );
}
