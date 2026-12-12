import * as THREE from "three";

// Draw the ropes on the far sides of the ring only. Their vanishing points move
// with the orbit camera, without ever putting a rope across the fighter.
const ringVertex = `
  varying vec2 p;
  varying float depth;
  void main() {
    p = position.xy;
    vec4 view = modelViewMatrix * vec4(position, 1.);
    depth = -view.z;
    gl_Position = projectionMatrix * view;
  }`;
const rails = `
  varying vec2 p;
  varying float depth;
  void main() {
    float farSide = smoothstep(4.1, 6.4, depth);
    float post = smoothstep(2.54, 2.56, abs(p.x));
    float rope = abs(fract(p.y/.29)-.5);
    float edge = fwidth(rope);
    float cord = (1. - smoothstep(.038, .058 + edge, rope)) * step(abs(p.y), .57);
    float alpha = max(post,cord) * farSide;
    if (alpha < .01) discard;
    vec3 ink = (p.y > .29 || p.y < -.29 || post > .5) ? vec3(.58,.037,.041) : vec3(.58,.57,.59);
    float light = mix(1. - rope * 7., (2.69-abs(p.x))*3.5, post);
    gl_FragColor = vec4(ink * (.38 + .62 * light), alpha * .68);
  }`;
const mat = `
  varying vec2 p;
  varying float depth;
  void main(){
    float r = length(p);
    float edge = max(fwidth(r), .002);
    float circle = 1. - smoothstep(.012,.012+edge,abs(r-1.27));
    float stripe = 1. - smoothstep(.005,.005+edge,abs(r-1.35));
    float spot = 1. - smoothstep(.15,2.75,r);
    float rim = exp(-abs(r-1.28) * 6.);
    vec3 color = mix(vec3(.038,.04,.064),vec3(.26,.24,.27),spot);
    color += vec3(.44,.005,.026)*(rim*.42+circle)+stripe*.22;
    gl_FragColor = vec4(color, smoothstep(2.75,3.65,depth) * (1.-smoothstep(5.65,6.75,depth)));
  }`;

export default function SharkRing() {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} renderOrder={-1}>
        <planeGeometry args={[5.4, 5.4]} />
        <shaderMaterial vertexShader={ringVertex} fragmentShader={mat} transparent depthWrite={false} />
      </mesh>
      {[0, 1, 2, 3].map(i => (
        <group rotation-y={i * Math.PI / 2} key={i}>
          <mesh position={[0, .85, -2.7]} renderOrder={-2}>
            <planeGeometry args={[5.4, 1.7]} />
            <shaderMaterial vertexShader={ringVertex} fragmentShader={rails} side={THREE.DoubleSide}
              transparent depthWrite={false} forceSinglePass />
          </mesh>
        </group>
      ))}
    </>
  );
}
