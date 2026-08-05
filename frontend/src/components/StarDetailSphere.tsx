"use client";

import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { Maximize2, Minimize2 } from "lucide-react";

const EffectComposerPass = EffectComposer as any;
const BloomPass = Bloom as any;
const VignettePass = Vignette as any;

interface StarDetailSphereProps {
  colorHex: string;
  warpIn?: boolean;
  active?: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GLSL – 3D Simplex Noise (Ashima Arts) + FBM
// Only ONE definition of each function. Shared by all shaders via ${NOISE}.
// ═══════════════════════════════════════════════════════════════════════════════
const NOISE = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
               i.z + vec4(0.0, i1.z, i2.z, 1.0))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0))
             + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x2_ = x_ * ns.x + ns.yyyy;
    vec4 y2_ = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x2_) - abs(y2_);
    vec4 b0 = vec4(x2_.xy, y2_.xy);
    vec4 b1 = vec4(x2_.zw, y2_.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  float fbm(vec3 p) {
    float f = 0.0;
    float w = 0.5;
    for (int i = 0; i < 5; i++) {
      f += w * snoise(p);
      p *= 2.0;
      w *= 0.5;
    }
    return f;
  }
`;

// ═══════════════════════════════════════════════════════════════════════════════
// Plasma Surface Shader – vertex displacement + FBM coloring
// ═══════════════════════════════════════════════════════════════════════════════
const STAR_VERT = /* glsl */ `
  ${NOISE}

  uniform float uTime;
  uniform float uDisplacement;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;

  void main() {
    // Animate noise sample position over time for "boiling" effect
    vec3 noiseCoord = position * 1.2 + vec3(uTime * 0.15, 0.0, uTime * 0.08);
    float n = snoise(noiseCoord) + 0.5 * snoise(noiseCoord * 2.5);
    vDisp = n;

    // Push vertices outward along normal
    vec3 displaced = position + normal * (n * uDisplacement);

    // World-space normal & position for fragment shader lighting
    vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const STAR_FRAG = /* glsl */ `
  ${NOISE}

  uniform vec3 uColorBase;
  uniform vec3 uColorHot;
  uniform vec3 uColorDark;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;

  void main() {
    vec3 sp = normalize(vWorldPos);

    // Create a swirling, fluid domain distortion (Domain Warping)
    vec3 p = sp * 2.5;
    float q = fbm(p - vec3(0.0, uTime * 0.1, uTime * 0.05));
    float r = fbm(p + q * 2.5 + vec3(uTime * 0.15, -uTime * 0.05, 0.0));
    
    // Cellular granulation (Voronoi/ridge-like)
    float gran = snoise(sp * 8.0 + vec3(0.0, uTime * 0.2, 0.0));
    gran = 1.0 - abs(gran);
    gran = pow(gran, 4.0);

    // Ethereal flow bands
    float flow = fbm(p + r * 3.5);
    flow = smoothstep(0.1, 0.9, flow);
    
    // Sharp high-energy plasma threads
    float threads = abs(sin(r * 12.0 + uTime * 1.5));
    threads = pow(1.0 - threads, 8.0); // creates sharp, glowing peaks
    
    // Darker mysterious patches
    float darkPatches = snoise(sp * 1.5 + vec3(uTime * 0.05));
    darkPatches = smoothstep(0.0, 1.0, darkPatches);

    // Combine into heat mapping — sharpened so mid-tones don't wash into one flat glow
    // We add granulation into the mix!
    float heat = clamp(flow * 0.7 + threads * 0.4 + vDisp * 0.4 + gran * 0.5, 0.0, 1.0);
    heat = smoothstep(0.15, 0.95, heat);

    // Color mixing logic
    vec3 color = mix(uColorBase, uColorDark, darkPatches * 0.15); // Base mixed with dark nebulous regions
    color = mix(color, uColorHot, heat); // Add heat (flow + displacement)
    color += uColorHot * threads * 0.55; // glowing threads — toned down so they read as filaments, not a white haze

    // Limb darkening (edges darker, center brighter) to give it a 3D volume feel
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float NdotV = clamp(dot(vNormal, viewDir), 0.0, 1.0);
    float limb = pow(NdotV, 0.85);

    // Fade edges more aggressively — deeper shadow at the rim reads as sphere, not disc
    color *= mix(0.22, 1.15, limb);

    // Fake directional "sun" term — breaks the perfect radial symmetry of pure limb-darkening
    // so the sphere reads as lit from one side, not just glowing uniformly from the center out.
    vec3 fakeLightDir = normalize(vec3(0.6, 0.5, 0.4));
    float NdotL = dot(vNormal, fakeLightDir) * 0.5 + 0.5; // remapped to 0..1, never fully dark
    color *= mix(0.6, 1.1, NdotL);

    // Extra glow at the very center for the Bloom pass to catch (reduced so it doesn't blow out)
    color += uColorHot * pow(NdotV, 4.0) * 0.35;

    gl_FragColor = vec4(color, 1.0);
  }
`;

// ═══════════════════════════════════════════════════════════════════════════════
// Fresnel Atmosphere / Corona Shell
// ═══════════════════════════════════════════════════════════════════════════════
const CORONA_VERT = /* glsl */ `
  ${NOISE}

  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    // Subtle wobble on corona surface
    vec3 nc = position * 2.0 + vec3(uTime * 0.1, uTime * 0.08, 0.0);
    float disp = snoise(nc) * 0.08;
    vec3 newPos = position + normal * disp;

    vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vec4 worldPos = modelMatrix * vec4(newPos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CORONA_FRAG = /* glsl */ `
  ${NOISE}

  uniform vec3 uColor;
  uniform float uPower;
  uniform float uOpacity;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    // Use abs() to ensure it works beautifully for both FrontSide and BackSide rendering
    float NdotV = clamp(abs(dot(vNormal, viewDir)), 0.0, 1.0);
    
    // Instead of highest at the edge (which causes the bubble look),
    // make it highest at the center and smoothly fade to 0 at the geometric edge.
    float baseGlow = pow(NdotV, uPower);

    // Add ethereal magical noise rays radiating through the halo
    vec3 p = normalize(vWorldPos) * 4.0;
    float noiseGlow = fbm(p - vec3(uTime * 0.05, uTime * 0.1, 0.0));
    noiseGlow = smoothstep(0.2, 0.8, noiseGlow);

    // Combine smooth gradient with ethereal noise rays — noise rays now modulate rather than add on top,
    // so the halo has visible structure instead of a uniform soft blob
    float intensity = baseGlow * mix(0.55, 1.0, noiseGlow) * uOpacity;
    
    // Multiply color to ensure pure black is 0 intensity for additive blending
    gl_FragColor = vec4(uColor * intensity, intensity);
  }
`;

// ═══════════════════════════════════════════════════════════════════════════════
// Orbiting Spark Particles
// ═══════════════════════════════════════════════════════════════════════════════
function SolarSparks({ color }: { color: THREE.Color }) {
  const ref = useRef<THREE.Points>(null!);
  const count = 800;

  const [positions, phases, sizes] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 2.5 + Math.pow(Math.random(), 2) * 5.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      ph[i] = Math.random() * Math.PI * 2;
      sz[i] = Math.random() * 0.035 + 0.008;
    }
    return [pos, ph, sz];
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: color },
  }), [color]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.025;
    ref.current.rotation.z = clock.elapsedTime * 0.012;
    (ref.current.material as THREE.ShaderMaterial).uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aPhase" count={count} array={phases} itemSize={1} />
        <bufferAttribute attach="attributes-aSize" count={count} array={sizes} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          uniform float uTime;
          attribute float aPhase;
          attribute float aSize;
          varying float vAlpha;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float pulse = sin(uTime * 1.5 + aPhase) * 0.5 + 0.5;
            gl_PointSize = aSize * (280.0 / -mv.z) * (0.4 + pulse * 1.2);
            gl_Position = projectionMatrix * mv;
            vAlpha = pulse * 0.7;
          }
        `}
        fragmentShader={`
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float falloff = smoothstep(0.5, 0.05, d);
            gl_FragColor = vec4(uColor, vAlpha * falloff);
          }
        `}
      />
    </points>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Accretion Disk / Dust Ring
// ═══════════════════════════════════════════════════════════════════════════════
const DISK_VERT = /* glsl */ \`
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
\`;

const DISK_FRAG = /* glsl */ \`
  \${NOISE}
  uniform vec3 uColor;
  uniform float uTime;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz; 
    float r = length(p);
    float angle = atan(p.y, p.x);
    
    float innerR = 2.5;
    float outerR = 6.5;
    float normR = clamp((r - innerR) / (outerR - innerR), 0.0, 1.0);

    // Fade edges radially
    float fade = smoothstep(0.0, 0.3, normR) * smoothstep(1.0, 0.4, normR);
    
    // Add swirling noise along angle and radius
    float swirl = fbm(vec3(r * 1.5, angle * 3.0 - uTime * 0.4, uTime * 0.15));
    float detail = fbm(vec3(r * 4.0, angle * 8.0 + uTime * 0.2, 0.0));
    
    float dust = mix(swirl, detail, 0.4);
    dust = smoothstep(0.35, 0.75, dust);
    
    // Add thin luminous rings
    float rings = abs(sin(r * 24.0 - uTime * 1.5));
    rings = pow(1.0 - rings, 12.0);

    float alpha = (dust * 0.5 + rings * 0.6) * fade;
    
    // Inner glow closer to star
    float innerGlow = pow(1.0 - normR, 3.0) * 0.6;
    alpha += innerGlow * fade;

    // Apply color and multiply by alpha for additive blending
    gl_FragColor = vec4(uColor * alpha * 1.5, alpha);
  }
\`;

function AccretionDisk({ color }: { color: THREE.Color }) {
  const ref = useRef<THREE.Mesh>(null!);
  const uniforms = useMemo(() => ({
    uColor: { value: color },
    uTime: { value: 0 },
  }), [color]);

  useFrame(({ clock }) => {
    if (ref.current) {
      (ref.current.material as THREE.ShaderMaterial).uniforms.uTime.value = clock.elapsedTime;
      // Slight tilt/wobble for dynamism
      ref.current.rotation.x = -Math.PI / 2 + Math.sin(clock.elapsedTime * 0.3) * 0.04;
      ref.current.rotation.y = Math.cos(clock.elapsedTime * 0.2) * 0.04;
    }
  });

  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[2.5, 6.5, 128]} />
      <shaderMaterial 
        vertexShader={DISK_VERT}
        fragmentShader={DISK_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main Cinematic Star
// ═══════════════════════════════════════════════════════════════════════════════
function CinematicStar({ colorHex }: { colorHex: string }) {
  const baseColor = useMemo(() => new THREE.Color(colorHex), [colorHex]);
  // Less extreme lerp toward white — keeps hot regions saturated instead of blowing to near-white
  const hotColor = useMemo(() => baseColor.clone().lerp(new THREE.Color(1.0, 0.95, 0.8), 0.45), [baseColor]);
  // Dark regions lerp toward a deep tinted shade rather than pure black, so shadows still read as "star"
  const darkColor = useMemo(() => baseColor.clone().lerp(new THREE.Color(0.02, 0.0, 0.05), 0.5).multiplyScalar(0.8), [baseColor]);

  // Core plasma uniforms
  const coreUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uDisplacement: { value: 0.05 }, // reduced wrinkle amplitude
    uColorBase: { value: baseColor },
    uColorHot: { value: hotColor },
    uColorDark: { value: darkColor },
  }), [baseColor, hotColor, darkColor]);

  // Inner corona — narrower, punchier rim instead of a soft glowing egg
  const coronaUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: baseColor.clone().lerp(hotColor, 0.4) },
    uPower: { value: 2.4 }, // sharper falloff so it hugs the surface
    uOpacity: { value: 0.75 },
  }), [baseColor, hotColor]);

  // Outer soft halo — pulled back further so it reads as atmosphere, not a second sphere
  const haloUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: baseColor.clone().lerp(new THREE.Color(1, 0.95, 0.85), 0.15) },
    uPower: { value: 3.4 },
    uOpacity: { value: 0.35 },
  }), [baseColor]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    coreUniforms.uTime.value = t;
    coronaUniforms.uTime.value = t;
    haloUniforms.uTime.value = t;
  });

  return (
    <group>
      {/* Core light (mostly cosmetic here since the plasma shader is self-lit, but keeps the scene from being fully unlit) */}
      <pointLight color={baseColor} intensity={3.5} distance={35} decay={2} />

      {/* ── Plasma body ── */}
      <mesh>
        <sphereGeometry args={[2, 128, 128]} />
        <shaderMaterial
          vertexShader={STAR_VERT}
          fragmentShader={STAR_FRAG}
          uniforms={coreUniforms}
        />
      </mesh>

      {/* ── Inner corona (Fresnel rim) ── */}
      <mesh>
        <sphereGeometry args={[2.25, 64, 64]} />
        <shaderMaterial
          vertexShader={CORONA_VERT}
          fragmentShader={CORONA_FRAG}
          uniforms={coronaUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* ── Outer halo ── */}
      <mesh>
        <sphereGeometry args={[4.0, 48, 48]} />
        <shaderMaterial
          vertexShader={CORONA_VERT}
          fragmentShader={CORONA_FRAG}
          uniforms={haloUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* ── Sparks ── */}
      <SolarSparks color={hotColor} />

      {/* ── Ethereal Dust Ring ── */}
      <AccretionDisk color={hotColor} />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Camera Warp Animator
// ═══════════════════════════════════════════════════════════════════════════════
function CameraWarp({ active }: { active: boolean }) {
  useFrame((state) => {
    if (active) {
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, 8, 0.02);
    }
  });
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Public component
// ═══════════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════════
export default function StarDetailSphere({ colorHex, warpIn = false, active = true }: StarDetailSphereProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.error("Error attempting to enable full-screen mode:", err.message);
      });
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`w-full ${isFullscreen ? 'h-screen' : 'h-full'} relative cursor-grab active:cursor-grabbing ${isFullscreen ? '' : 'rounded-2xl'} overflow-hidden bg-[#020205]`}
    >
      {/* HTML ambient glow behind the canvas — radial instead of flat fill so it fades into the black background at the edges */}
      <div
        className="absolute inset-0 opacity-30 blur-[110px] pointer-events-none mix-blend-screen"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${colorHex} 0%, transparent 65%)`,
        }}
      />

      <Canvas
        frameloop={active ? "always" : "demand"}
        camera={{ position: [0, 0, warpIn ? 150 : 8], fov: 40 }}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        dpr={[1, 1.5]}
      >
        <CameraWarp active={warpIn} />

        <Stars radius={100} depth={50} count={3000} factor={2.5} saturation={0.5} fade speed={0.4} />

        <CinematicStar colorHex={colorHex} />

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={4.5}
          maxDistance={18}
          autoRotate={true}
          autoRotateSpeed={0.35}
          enableDamping={true}
          dampingFactor={0.05}
        />

        <EffectComposerPass>
          {/* Wide soft bloom — toned down so surface detail survives instead of washing to white */}
          <BloomPass
            luminanceThreshold={0.55}
            luminanceSmoothing={0.85}
            intensity={1.3}
            mipmapBlur
            radius={0.7}
          />
          {/* Tight hot-core bloom for the brightest filaments only */}
          <BloomPass
            luminanceThreshold={0.9}
            luminanceSmoothing={0.75}
            intensity={0.8}
            mipmapBlur
            radius={0.25}
          />
          {/* Subtle vignette pulls the eye to the star and adds depth against the star field */}
          <VignettePass eskil={false} offset={0.15} darkness={0.65} />
        </EffectComposerPass>
      </Canvas>

      {/* Fullscreen Toggle Button */}
      <button 
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/40 text-white/70 hover:text-white hover:bg-black/60 backdrop-blur-md border border-white/10 transition-all"
        title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
      >
        {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
      </button>

      <div className="absolute bottom-5 left-0 w-full flex justify-center pointer-events-none">
        <span className="text-[9px] uppercase tracking-[0.25em] text-white/40 bg-black/30 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/5">
          Drag to explore · Scroll to zoom
        </span>
      </div>
    </div>
  );
}
