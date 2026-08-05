"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, Stars, Html, Sparkles, OrbitControls, Cloud, Billboard } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { useRouter } from "next/navigation";
import { ZODIACS } from "@/lib/zodiac-data";
import { api } from "@/lib/api";
import { StarItem } from "@/types";
import { STAR_COLORS } from "@/lib/star-utils";

interface ZodiacCanvasProps {
  constellationId: string;
  active?: boolean;
}

// --------------------------------------------------------
// Simple Soft Halo Shader (2D Starburst)
// --------------------------------------------------------
const HALO_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAG = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  
  void main() {
    vec2 p = vUv - 0.5;
    float dist = length(p);
    
    // Deep radial falloff
    float radial = pow(smoothstep(0.5, 0.0, dist), 2.0);
    
    // Gentle star rays
    float angle = atan(p.y, p.x);
    // 4 major diffraction spikes
    float spikes = pow(abs(cos(angle * 2.0)), 30.0) * 0.8;
    
    // Subtle slowly rotating rays
    float rays = sin(angle * 10.0 + uTime * 0.5) * 0.5 + 0.5;
    float rays2 = sin(angle * 17.0 - uTime * 0.3) * 0.5 + 0.5;
    float fineRays = (rays * 0.5 + rays2 * 0.5) * 0.3;
    
    float intensity = (radial * 0.4 + radial * spikes + radial * fineRays) * uOpacity;
    
    gl_FragColor = vec4(uColor * intensity, intensity);
  }
`;

// --------------------------------------------------------
// StarNode Component: Handles individual star rendering & animation
// --------------------------------------------------------
function StarNode({ pos, star, isHovered, onHover, onClick, isHighlighted, highlightCustomName }: { pos: THREE.Vector3, star?: StarItem, isHovered: boolean, onHover: (hovered: boolean) => void, onClick: () => void, isHighlighted?: boolean, highlightCustomName?: string }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const starColorHex = star && STAR_COLORS[star.color] ? STAR_COLORS[star.color].hex : "#c9a84c";
  
  // Map light pastel colors to deep rich colors specifically for the additive rays
  const haloUniforms = useMemo(() => ({
    uColor: { value: new THREE.Color(starColorHex) },
    uOpacity: { value: 1.0 },
    uTime: { value: 0 },
  }), []); // stable reference
  
  // Random offset to desynchronize the breathing animation between stars
  const randomOffset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (!isHovered && !isHighlighted && coreRef.current && haloRef.current) {
      // Subtle pulsing (breathing) effect
      const t = state.clock.elapsedTime * 0.5 + randomOffset;
      const pulse = Math.sin(t) * 0.5 + 0.5; // 0 to 1
      
      // Update color just in case data loaded late
      haloUniforms.uColor.value.set(starColorHex);
      
      // Core pulses
      coreRef.current.scale.setScalar(1 + pulse * 0.4);
      
      // Halo pulses in size and opacity
      haloRef.current.scale.setScalar(1 + pulse * 0.2);
      haloUniforms.uOpacity.value = 0.6 + pulse * 0.4;
      haloUniforms.uTime.value = state.clock.elapsedTime;
      
    } else if ((isHovered || isHighlighted) && coreRef.current && haloRef.current) {
      // Expanded state when hovered OR if it's the user's highlighted star
      haloUniforms.uColor.value.set(starColorHex);
      coreRef.current.scale.setScalar(isHighlighted ? 2.5 : 1.8);
      haloRef.current.scale.setScalar(isHighlighted ? 2.0 : 1.5);
      haloUniforms.uOpacity.value = isHighlighted ? 2.0 : 1.5;
      haloUniforms.uTime.value = state.clock.elapsedTime * (isHighlighted ? 1.5 : 1.0); // Spin faster if highlighted
    }
  });

  return (
    <group position={pos}>
      {/* Delicate floating stardust around the node */}
      <Sparkles count={isHighlighted ? 20 : 8} scale={isHighlighted ? 2.5 : 1.5} size={1.5} speed={0.2} opacity={0.6} color={starColorHex} noise={1} />
      
      {/* Core Star */}
      <mesh 
        ref={coreRef}
        onPointerOver={(e) => { 
          e.stopPropagation(); 
          if (star && star.status !== "AVAILABLE" && !isHighlighted) {
             document.body.style.cursor = 'not-allowed';
          } else {
             document.body.style.cursor = 'pointer'; 
          }
          onHover(true); 
        }}
        onPointerOut={(e) => { document.body.style.cursor = 'auto'; onHover(false); }}
        onClick={() => {
          if (star) {
            if (star.status !== "AVAILABLE" && !isHighlighted) return;
            document.body.style.cursor = 'auto';
            onClick();
          }
        }}
      >
        <sphereGeometry args={[0.15, 32, 32]} />
        <meshBasicMaterial 
          color={starColorHex} 
          toneMapped={false} 
        />
      </mesh>

      {/* Soft Ethereal Rays (Billboard always faces camera) */}
      <Billboard>
        <mesh ref={haloRef}>
          <planeGeometry args={[1.5, 1.5]} />
          <shaderMaterial 
            vertexShader={HALO_VERT}
            fragmentShader={HALO_FRAG}
            uniforms={haloUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </Billboard>

      {/* Tooltip for hover OR Permanent label for Highlighted Star */}
      {(isHovered || isHighlighted) && star && (
        <Html center position={[0, -1.2, 0]} className={`pointer-events-none z-50 ${isHighlighted ? 'scale-110' : ''}`}>
          <div className={`backdrop-blur-md px-3 py-2 rounded-xl whitespace-nowrap shadow-[0_0_30px_rgba(0,0,0,0.8)] ${
            isHighlighted 
              ? 'bg-gradient-to-b from-space-900/90 to-space-950/90 border-2 border-gold-400 text-center animate-pulse shadow-[0_0_20px_rgba(201,168,76,0.3)]' 
              : 'bg-space-950/90 border border-white/10 text-white'
          }`}>
            {isHighlighted ? (
              <>
                <p className="font-heading font-bold text-lg text-white mb-0.5 drop-shadow-md">{highlightCustomName}</p>
                <p className="text-gold-500/80 font-mono text-[9px]">HIP {star.id}</p>
              </>
            ) : star.status === "SOLD" ? (
              <>
                <p className="font-heading tracking-widest text-red-400 mb-1 uppercase text-[10px]">Star Unavailable</p>
                <p className="font-medium text-sm text-gray-400 mb-1">Already Sold</p>
                <p className="text-gray-500 font-mono text-[10px]">HIP {star.id}</p>
              </>
            ) : (
              <>
                <p className="font-heading tracking-widest text-gold-400 mb-1 uppercase text-[10px]">Buy this star</p>
                <p className="font-medium text-sm mb-1">{star.constellation} Constellation</p>
                <p className="text-gray-400 font-mono text-[10px]">RA: {star.ra.toFixed(2)} | DEC: {star.dec.toFixed(2)}</p>
              </>
            )}
          </div>
        </Html>
      )}
      
      {isHovered && !star && !isHighlighted && (
        <Html center position={[0, -0.8, 0]} className="pointer-events-none z-50">
          <div className="bg-space-950/90 backdrop-blur-md border border-white/5 text-gray-500 text-[10px] px-3 py-2 rounded-xl whitespace-nowrap">
            <p>Nebula Node</p>
          </div>
        </Html>
      )}
    </group>
  );
}


// --------------------------------------------------------
// ZodiacConstellation Component
// --------------------------------------------------------
function ZodiacConstellation({ constellationId, onSelectStar, highlightStarId, highlightCustomName, highlightStarColor, ownedStars }: { constellationId: string, onSelectStar: (id: number) => void, highlightStarId?: number, highlightCustomName?: string, highlightStarColor?: string, ownedStars?: { star_id: number; custom_name: string }[] }) {
  const shape = useMemo(() => ZODIACS.find(z => z.id === constellationId), [constellationId]);
  const [dbStars, setDbStars] = useState<StarItem[]>([]);
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);
  const groupRef = useRef<THREE.Group>(null);

  // Load stars from DB
  useEffect(() => {
    if (!shape) {
      setDbStars([]);
      return;
    }
    
    let isMounted = true;
    
    // Reset stars when switching constellation
    setDbStars([]);
    
    api.stars.explore({ constellation: constellationId, limit: shape.nodes.length, include_sold: true })
      .then(res => {
        if (isMounted) setDbStars(res);
      })
      .catch(console.error);
      
    return () => { isMounted = false; };
  }, [shape, constellationId]);

  // Extremely slow, cinematic floating animation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.3;
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.05;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.03) * 0.02;
    }
  });

  const SCALE = 2.5; // Slightly larger for majestic presence
  const nodePositions = shape ? shape.nodes.map(n => new THREE.Vector3(n.x * SCALE, n.y * SCALE, 0)) : [];

  const lines: THREE.Vector3[][] = shape ? shape.edges.map(([startIdx, endIdx]) => [
    nodePositions[startIdx],
    nodePositions[endIdx]
  ]) : [];

  const isHighlightedFound = dbStars.some(s => s && s.id === highlightStarId);

  return (
    <group ref={groupRef}>
      {/* Ethereal connecting lines */}
      {lines.map((points, i) => (
        <Line 
          key={i} 
          points={points} 
          color="#ffffff" 
          lineWidth={2} 
          transparent 
          opacity={0.15}
        />
      ))}

      {/* Structural nodes of the constellation */}
      {nodePositions.map((pos, i) => {
        const star = dbStars[i];
        const isPrimaryHighlighted = star ? star.id === highlightStarId : false;
        
        // Check if this star is owned by the user
        const ownedStarMatch = ownedStars?.find(o => star && o.star_id === star.id);
        const isHighlighted = isPrimaryHighlighted || !!ownedStarMatch;
        
        // Determine the display name
        const displayName = isPrimaryHighlighted 
          ? highlightCustomName 
          : (ownedStarMatch?.custom_name || undefined);
        
        return (
          <StarNode 
            key={`node-${i}`}
            pos={pos}
            star={star}
            isHovered={hoveredNode === i}
            onHover={(hovered) => setHoveredNode(hovered ? i : null)}
            onClick={() => {
              if (star) onSelectStar(star.id);
            }}
            isHighlighted={isHighlighted}
            highlightCustomName={displayName}
          />
        );
      })}

      {/* Standalone highlighted star (if it's not part of the structural nodes, or if the star has no constellation) */}
      {!isHighlightedFound && highlightStarId && (
        <StarNode
          key="standalone-highlighted-star"
          pos={new THREE.Vector3(0, 0, 0)} // Render right in the center
          star={{
            id: highlightStarId,
            constellation: constellationId || "Unknown",
            ra: 0,
            dec: 0,
            magnitude: 1,
            color: highlightStarColor || "blue",
            brightness: "very_bright",
            status: "SOLD",
            base_price: 100,
          } as any}
          isHovered={false}
          onHover={() => {}}
          onClick={() => onSelectStar(highlightStarId)}
          isHighlighted={true}
          highlightCustomName={highlightCustomName}
        />
      )}
    </group>
  );
}

interface ZodiacCanvasProps {
  constellationId: string;
  highlightStarId?: number;
  highlightCustomName?: string;
  highlightStarColor?: string;
  ownedStars?: { star_id: number; custom_name: string }[];
  unboxingMode?: boolean;
  hideBackground?: boolean;
}

import Galaxy from "@/components/Galaxy";

// --------------------------------------------------------
// Main Canvas Component
// --------------------------------------------------------
function ClampedOrbitControls(props: any) {
  const { controls } = useThree();
  useFrame(() => {
    if (controls) {
      // @ts-ignore
      controls.target.clampLength(0, 10);
    }
  });
  return <OrbitControls {...props} />;
}
export default function ZodiacCanvas({ constellationId, highlightStarId, highlightCustomName, highlightStarColor, ownedStars, unboxingMode = false, hideBackground = false, active = true }: ZodiacCanvasProps) {
  const router = useRouter();

  return (
    <div className="w-full h-full relative">
      {/* 2D Nebula Background */}
      {!hideBackground && (
        <div className="absolute inset-0 z-0">
          <Galaxy 
            mouseInteraction={true}
            mouseRepulsion={true}
            density={1.2}
            glowIntensity={0.4}
            saturation={0.5}
            hueShift={220}
          />
        </div>
      )}

      <Canvas 
        frameloop={active ? "always" : "demand"}
        camera={{ position: [0, 0, unboxingMode ? 20 : 16], fov: 40 }} 
        className="relative z-10" 
        gl={{ antialias: false, powerPreference: "high-performance", alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#FFD700" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4F46E5" />

        {/* Keep some 3D stars for parallax depth during rotation */}
        <Stars radius={100} depth={50} count={1500} factor={3} saturation={0} fade speed={0.5} />
      
      {/* Subtle nebula clouds in the far background for depth */}
      <Cloud opacity={0.05} speed={0.1} segments={10} color="#3b2d63" position={[0, 0, -10]} />
      <Cloud opacity={0.03} speed={0.15} segments={10} color="#2d4263" position={[5, 5, -15]} />

      <ZodiacConstellation 
        constellationId={constellationId} 
        onSelectStar={(id) => { if (!unboxingMode) router.push(`/star/${id}`); }} 
        highlightStarId={highlightStarId}
        highlightCustomName={highlightCustomName}
        highlightStarColor={highlightStarColor}
        ownedStars={ownedStars}
      />

      <ClampedOrbitControls 
        enableZoom={!unboxingMode} 
        enablePan={!unboxingMode} 
        enableRotate={!unboxingMode}
        autoRotate={unboxingMode}
        autoRotateSpeed={0.8}
        enableDamping={true}
        dampingFactor={0.03}
        minDistance={8}
        maxDistance={30}
        maxPolarAngle={Math.PI / 1.5} // Restrict rotation so users don't see it completely edge-on
        minPolarAngle={Math.PI / 3}
        maxAzimuthAngle={Math.PI / 4}
        minAzimuthAngle={-Math.PI / 4}
      />

      {/* Premium Cinematic Post-Processing Pipeline */}
      <EffectComposer>
        <Bloom 
          luminanceThreshold={0.2} 
          mipmapBlur 
          intensity={2.0} 
          radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
    </div>
  );
}
