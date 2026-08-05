"use client";

import React, { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls, Stars, Html } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import useSWR from "swr";
import { api } from "@/lib/api";
import { SkyMapItem } from "@/types";
import { useRouter } from "next/navigation";

// Utility to approximate star color from B-V color index
function getColorFromIndex(bv: number | null): THREE.Color {
  const color = new THREE.Color();
  if (bv === null) return color.setHex(0xffffff); // Default white
  
  if (bv < -0.1) return color.setHex(0x99ccff); // Blue
  if (bv < 0.2) return color.setHex(0xdceeff); // Light blue/white
  if (bv < 0.5) return color.setHex(0xffffff); // White
  if (bv < 0.8) return color.setHex(0xffffcc); // Yellow-white
  if (bv < 1.2) return color.setHex(0xffcc99); // Orange
  return color.setHex(0xff9966); // Red
}

export default function SkyMapCanvas({ 
  filterMode = "ALL", 
  searchQuery = "" 
}: { 
  filterMode?: "ALL" | "NAMED" | "AVAILABLE"; 
  searchQuery?: string; 
}) {
  const router = useRouter();
  const { data: stars, error, isLoading } = useSWR<SkyMapItem[]>(
    "skymap_data", 
    api.stars.getSkyMapData
  );

  if (isLoading) {
    return (
      <div className="w-full h-full flex justify-center items-center bg-[#020205]">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !stars) {
    return (
      <div className="w-full h-full flex justify-center items-center bg-[#020205] text-red-500">
        Error loading galaxy map.
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-[#020205] overflow-hidden">
      <Canvas camera={{ position: [0, 0, 150], fov: 60, near: 0.1, far: 1000 }}>
        <color attach="background" args={["#020205"]} />
        <ambientLight intensity={0.2} />
        
        <RotatingUniverse>
          {/* Background stars */}
          <Stars radius={200} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          
          <GalaxyMesh stars={stars} router={router} filterMode={filterMode} searchQuery={searchQuery} />
        </RotatingUniverse>

        <BoundedCameraControls />

        <EffectComposer>
          <Bloom 
            luminanceThreshold={0.2} 
            mipmapBlur
            intensity={1.5} 
            radius={0.8}
          />
        </EffectComposer>
      </Canvas>
      <div className="absolute bottom-8 left-0 w-full z-10 pointer-events-none hidden lg:flex justify-center">
        <div className="bg-space-950/80 backdrop-blur-md border border-white/10 text-gray-400 text-[10px] uppercase tracking-widest px-6 py-3 rounded-full flex gap-6 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
          <span><strong className="text-white">Left Click</strong> Rotate</span>
          <span><strong className="text-white">Right Click</strong> Pan</span>
          <span><strong className="text-white">Scroll</strong> Zoom</span>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Camera Controls with Target Boundary
// ═══════════════════════════════════════════════════════════════════════════════
function BoundedCameraControls() {
  const controlsRef = useRef<any>(null);
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (controlsRef.current) {
      // Clamp the camera target to stay within 50 units of the galaxy core.
      // This allows wide zooming (up to maxDistance 250) but prevents panning away into the void.
      controlsRef.current.getTarget(targetVec);
      if (targetVec.length() > 50) {
        targetVec.clampLength(0, 50);
        controlsRef.current.setTarget(targetVec.x, targetVec.y, targetVec.z, false);
      }
    }
  });

  return (
    <CameraControls 
      ref={controlsRef}
      makeDefault 
      minDistance={10} 
      maxDistance={250}
      dollyToCursor={true}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Rotating Universe Wrapper
// ═══════════════════════════════════════════════════════════════════════════════
function RotatingUniverse({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      // Extremely slow rotation (approx 1 rotation every 10 minutes)
      ref.current.rotation.y += 0.01 * delta;
    }
  });
  return <group ref={ref}>{children}</group>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Instanced Mesh for Stars
// ═══════════════════════════════════════════════════════════════════════════════
interface GalaxyMeshProps {
  stars: SkyMapItem[];
  router: any;
  filterMode: "ALL" | "NAMED" | "AVAILABLE";
  searchQuery: string;
}

function GalaxyMesh({ stars, router, filterMode, searchQuery }: GalaxyMeshProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { controls } = useThree();

  // Compute matrices, colors, and seeds once
  const { positions, colors, scales, seeds } = useMemo(() => {
    const tempObj = new THREE.Object3D();
    
    const pos = new Float32Array(stars.length * 3);
    const col = new Float32Array(stars.length * 3);
    const scl = new Float32Array(stars.length);
    const sds = new Float32Array(stars.length);

    stars.forEach((star, i) => {
      // RA is in hours (0-24), so multiply by 15 to get degrees (0-360)
      // Dec is in degrees (-90 to +90)
      // Convert to spherical coords. 
      // Phi (azimuthal) = RA * 15
      // Theta (polar) = 90 - Dec (because three.js Y is up, theta is angle from Y axis)
      const phi = THREE.MathUtils.degToRad(star.ra * 15);
      const theta = THREE.MathUtils.degToRad(90 - star.dec);
      
      // Randomize radius so stars are scattered in a 3D volume (e.g., 50 to 300)
      const randomRadius = 50 + Math.random() * 250;
      
      tempObj.position.setFromSphericalCoords(randomRadius, theta, phi);
      tempObj.updateMatrix();
      
      pos[i*3] = tempObj.position.x;
      pos[i*3+1] = tempObj.position.y;
      pos[i*3+2] = tempObj.position.z;

      // Color and size
      let c;
      if (star.status === "SOLD") {
        c = new THREE.Color(0xffd700); // Gold for sold stars
        scl[i] = 2.0; // Make them bigger
      } else {
        c = getColorFromIndex(star.color_index);
        // Dim available stars slightly, and size based on magnitude (smaller magnitude = brighter/bigger)
        const mag = star.magnitude ?? 5;
        const size = Math.max(0.5, Math.min(3.0, 2.0 - (mag / 5))); // clamp between 0.5 and 3.0
        c.multiplyScalar(0.7); 
        scl[i] = size;
      }
      
      col[i*3] = c.r;
      col[i*3+1] = c.g;
      col[i*3+2] = c.b;
      
      // Random seed for shimmer
      sds[i] = Math.random();
    });
      
    return { positions: pos, colors: col, scales: scl, seeds: sds };
  }, [stars]);

  useEffect(() => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const tempObj = new THREE.Object3D();
    
    for (let i = 0; i < stars.length; i++) {
      tempObj.position.set(positions[i*3], positions[i*3+1], positions[i*3+2]);
      
      let scale = scales[i];
      let isVisible = true;
      const star = stars[i];

      // Filtering logic
      if (filterMode === "NAMED" && star.status !== "SOLD") isVisible = false;
      if (filterMode === "AVAILABLE" && star.status === "SOLD") isVisible = false;

      // Search logic
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchId = String(star.id).includes(q);
        const matchName = star.custom_name?.toLowerCase().includes(q);
        if (!matchId && !matchName) isVisible = false;
      }

      if (!isVisible) {
        scale = 0;
      } else if (hoveredIdx !== null) {
        if (i === hoveredIdx) {
          scale *= 2.0; // Enlarge hovered star
        } else {
          scale *= 0.4; // Dim other stars (Focus Mode)
        }
      }

      tempObj.scale.set(scale, scale, scale);
      tempObj.updateMatrix();
      mesh.setMatrixAt(i, tempObj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [stars, positions, scales, hoveredIdx, filterMode, searchQuery]);

  useEffect(() => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const tempColor = new THREE.Color();
    for (let i = 0; i < stars.length; i++) {
      tempColor.setRGB(colors[i*3], colors[i*3+1], colors[i*3+2]);
      if (i === hoveredIdx) {
        tempColor.addScalar(0.5); // Brighten on hover
      }
      mesh.setColorAt(i, tempColor);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [colors, stars.length, hoveredIdx]);

  // Update time for the shader
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <group>
      <instancedMesh 
        ref={meshRef} 
        args={[undefined as any, undefined as any, stars.length]}
        onPointerMove={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined && e.instanceId !== hoveredIdx) {
            setHoveredIdx(e.instanceId);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHoveredIdx(null);
          document.body.style.cursor = 'auto';
        }}
        onClick={async (e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) {
            const star = stars[e.instanceId];
            
            // Cinematic Camera Fly
            if (controls) {
              const target = new THREE.Vector3(
                positions[e.instanceId*3], 
                positions[e.instanceId*3+1], 
                positions[e.instanceId*3+2]
              );
              
              // Transform to world space because the parent group might be rotating
              if (meshRef.current) {
                meshRef.current.localToWorld(target);
              }

              // Calculate a point 20 units away from the star, looking at the star
              const dir = target.clone().normalize();
              const camPos = target.clone().add(dir.multiplyScalar(20));
              
              // @ts-ignore
              await controls.setLookAt(camPos.x, camPos.y, camPos.z, target.x, target.y, target.z, true);
            }
            
            router.push(`/star/${star.id}`);
          }
        }}
      >
        <sphereGeometry args={[0.5, 16, 16]}>
          <instancedBufferAttribute attach="attributes-instanceSeed" args={[seeds, 1]} />
        </sphereGeometry>
        
        <shaderMaterial
          ref={materialRef}
          transparent={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 }
          }}
          vertexShader={`
            attribute float instanceSeed;
            varying vec3 vColor;
            varying float vSeed;
            varying vec3 vNormal;
            varying vec3 vViewPosition;

            void main() {
              #ifdef USE_INSTANCING_COLOR
                vColor = instanceColor;
              #else
                vColor = vec3(1.0);
              #endif
              
              vSeed = instanceSeed;
              
              // Standard instancing normal calculation in VIEW space
              mat3 m = mat3(viewMatrix * modelMatrix * instanceMatrix);
              vNormal = normalize(m * normal);
              
              vec4 mvPosition = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
              vViewPosition = -mvPosition.xyz;
              
              gl_Position = projectionMatrix * mvPosition;
            }
          `}
          fragmentShader={`
            uniform float uTime;
            varying vec3 vColor;
            varying float vSeed;
            varying vec3 vNormal;
            varying vec3 vViewPosition;

            void main() {
              float pulse = sin(uTime * 2.0 + vSeed * 6.28) * 0.3 + 0.7;
              
              vec3 normal = normalize(vNormal);
              vec3 viewDir = normalize(vViewPosition);
              
              // Fresnel rim
              float NdotV = max(dot(normal, viewDir), 0.0);
              float fresnel = pow(1.0 - NdotV, 2.5);
              
              vec3 core = vColor * pulse;
              vec3 halo = vColor * fresnel * 1.5;
              
              vec3 finalColor = core + halo;
              
              // Soft edge fade for atmospheric look (anti-aliasing the edge)
              float alpha = smoothstep(0.0, 0.2, NdotV);

              // Additive blending uses alpha to multiply color, so the bright edge needs alpha
              gl_FragColor = vec4(finalColor, alpha);
            }
          `}
        />
      </instancedMesh>

      {/* Cinematic Tooltip */}
      {hoveredIdx !== null && (
        <Html 
          position={[positions[hoveredIdx*3], positions[hoveredIdx*3+1], positions[hoveredIdx*3+2]]} 
          center 
          distanceFactor={150}
          className="pointer-events-none z-50"
        >
          <div className="relative flex items-center justify-center font-mono">
            {/* Data Panel */}
            
            {/* Data Panel */}
            <div className="absolute left-8 top-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-xl border border-white/10 p-4 w-48 shadow-[0_0_20px_rgba(0,0,0,0.8)] rounded-md border-l-2 border-l-gold-500">
              {stars[hoveredIdx].status === "SOLD" ? (
                <>
                  <div className="text-white font-bold text-sm tracking-wide truncate mt-1">{stars[hoveredIdx].custom_name}</div>
                  <div className="text-[10px] text-gray-400 font-mono mt-1">HIP {stars[hoveredIdx].id}</div>
                </>
              ) : (
                <>
                  <div className="text-white font-bold text-sm tracking-wide mt-1">HIP {stars[hoveredIdx].id}</div>
                  <div className="text-[9px] tracking-widest text-blue-400 font-mono mt-1.5 border border-blue-400/30 bg-blue-400/10 px-1.5 py-0.5 inline-block rounded-sm">
                    [ AVAILABLE ]
                  </div>
                </>
              )}
              
              <div className="mt-3 pt-2 border-t border-white/10 grid grid-cols-2 gap-2 text-[10px] text-gray-500 font-mono">
                <div>
                  <span className="block text-gray-600 mb-0.5">RA</span>
                  <span className="text-gray-300">{stars[hoveredIdx].ra.toFixed(4)}°</span>
                </div>
                <div>
                  <span className="block text-gray-600 mb-0.5">DEC</span>
                  <span className="text-gray-300">{stars[hoveredIdx].dec.toFixed(4)}°</span>
                </div>
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
