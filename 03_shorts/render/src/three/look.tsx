// The finish over every studio picture: soft dark creases where things touch or fold (ambient occlusion), in a warm dark tone laid over the normal picture.
// `look` comes from the input props: 1 = as until 23 December 2026, 2 = with the finish (default). See STUDIO.md.
import React, { useMemo } from "react";
import { getInputProps } from "remotion";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";

export const LOOK: number = Number((getInputProps() as { look?: number }).look ?? 2);

const clear = (m: THREE.Material | THREE.Material[]) => (Array.isArray(m) ? m : [m]).every((x) => (x.transparent && x.type !== "ShadowMaterial") || (x as THREE.MeshBasicMaterial).isMeshBasicMaterial);
export const Creases: React.FC<{ k?: number; radius?: number }> = ({ k = 1, radius = 0.26 }) => {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { ao, quad, mat } = useMemo(() => {
    const v = gl.getDrawingBufferSize(new THREE.Vector2()), a = new GTAOPass(scene, camera, v.x, v.y);
    a.output = GTAOPass.OUTPUT.Off;
    a.updateGtaoMaterial({ radius, distanceExponent: 1.4, thickness: 0.7, scale: 1.15, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
    a.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1.4, rings: 2, samples: 16 });
    // glass, smoke, beams, painted text, the sky and glowing lines neither get nor give creases
    const p = a as unknown as { _overrideVisibility: () => void; _restoreVisibility: () => void };
    let off: THREE.Object3D[] = [];
    p._overrideVisibility = () => { off = []; scene.traverse((o) => { const m = o as THREE.Mesh; if (o.visible && ((o as THREE.Points).isPoints || (o as THREE.Line).isLine || (m.isMesh && clear(m.material)))) { o.visible = false; off.push(o); } }); };
    p._restoreVisibility = () => { for (const o of off) o.visible = true; };
    const q = new THREE.ShaderMaterial({
      uniforms: { tAO: { value: null }, uK: { value: 1 }, uTint: { value: new THREE.Vector3(0.2, 0.09, 0.15) } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: "uniform sampler2D tAO; uniform float uK; uniform vec3 uTint; varying vec2 vUv; void main(){ float a = clamp(texture2D(tAO, vUv).r, 0.0, 1.0); float d = (1.0 - a) * 0.62 * uK; gl_FragColor = vec4(uTint * d, d); }",
    });
    return { ao: a, quad: new FullScreenQuad(q), mat: q };
  }, [gl, scene, camera, radius]);
  useFrame(() => {
    const v = gl.getDrawingBufferSize(new THREE.Vector2());
    if (ao.width !== v.x || ao.height !== v.y) ao.setSize(v.x, v.y);
    gl.setRenderTarget(null);
    gl.render(scene, camera);
    ao.camera = camera;
    ao.render(gl, null as unknown as THREE.WebGLRenderTarget, null as unknown as THREE.WebGLRenderTarget, 0, false);
    mat.uniforms.tAO.value = ao.pdRenderTarget.texture; mat.uniforms.uK.value = k;
    const auto = gl.autoClear; gl.autoClear = false; gl.setRenderTarget(null); quad.render(gl); gl.autoClear = auto;
  }, 1);
  return null;
};
