import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { getResponsiveImageAttrs } from '../lib/imageAttrs';
import { usePrefersReducedMotion } from './MotionPrimitives';

const FALLBACK_MONOGRAM_URL = '/images/hero-monogram-880.webp';

interface HeroLogo3DProps {
  logoUrl?: string;
  scrollProgress?: number;
}

function detectLowPowerOrSoftwareGL(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.innerWidth < 768) return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

interface MonogramGroupProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress: number;
  logoTexture: THREE.Texture | null;
}

const StudioMonogramMesh: React.FC<MonogramGroupProps> = ({
  mouseRef,
  scrollProgress,
  logoTexture,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const autoAngleRef = useRef(0);

  // Sculptural beveled "A" primary mark + swoosh ribbon + circular studio seal ring
  const { aGeometry, swooshGeometry, ringGeometry } = useMemo(() => {
    // Architectural "A" silhouette
    const shapeA = new THREE.Shape();
    shapeA.moveTo(-1.05, -1.0);
    shapeA.lineTo(-0.35, 1.08);
    shapeA.lineTo(0.35, 1.08);
    shapeA.lineTo(1.05, -1.0);
    shapeA.lineTo(0.56, -1.0);
    shapeA.lineTo(0.38, -0.44);
    shapeA.lineTo(-0.38, -0.44);
    shapeA.lineTo(-0.56, -1.0);
    shapeA.closePath();

    const holeA = new THREE.Path();
    holeA.moveTo(-0.22, -0.02);
    holeA.lineTo(0, 0.64);
    holeA.lineTo(0.22, -0.02);
    holeA.closePath();
    shapeA.holes.push(holeA);

    const extrudeA = new THREE.ExtrudeGeometry(shapeA, {
      depth: 0.28,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.045,
      curveSegments: 24,
    });
    extrudeA.center();

    // Accent curved ribbon across the monogram
    const swoosh = new THREE.Shape();
    swoosh.moveTo(-1.18, -0.58);
    swoosh.quadraticCurveTo(-0.2, 0.08, 1.15, 0.34);
    swoosh.quadraticCurveTo(0.05, -0.04, -0.92, -0.78);
    swoosh.closePath();

    const extrudeSwoosh = new THREE.ExtrudeGeometry(swoosh, {
      depth: 0.36,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      curveSegments: 24,
    });
    extrudeSwoosh.center();

    // Outer architectural framing ring
    const outerRing = new THREE.Shape();
    outerRing.absarc(0, 0, 1.62, 0, Math.PI * 2, false);
    const innerRing = new THREE.Path();
    innerRing.absarc(0, 0, 1.46, 0, Math.PI * 2, true);
    outerRing.holes.push(innerRing);

    const extrudeRing = new THREE.ExtrudeGeometry(outerRing, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      curveSegments: 48,
    });
    extrudeRing.center();

    return {
      aGeometry: extrudeA,
      swooshGeometry: extrudeSwoosh,
      ringGeometry: extrudeRing,
    };
  }, []);

  useEffect(() => {
    return () => {
      aGeometry.dispose();
      swooshGeometry.dispose();
      ringGeometry.dispose();
    };
  }, [aGeometry, swooshGeometry, ringGeometry]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    autoAngleRef.current += clampedDelta * 0.24;

    const targetRotY = autoAngleRef.current + mouseRef.current.x * 0.32 + scrollProgress * 0.65;
    const targetRotX = -mouseRef.current.y * 0.2 + scrollProgress * 0.15;
    const targetScale = 1 + scrollProgress * 0.08;

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetRotY,
      5,
      clampedDelta,
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetRotX,
      5,
      clampedDelta,
    );
    groupRef.current.scale.setScalar(
      THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5, clampedDelta),
    );
  });

  if (logoTexture) {
    return (
      <group ref={groupRef} position={[0, 0.15, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.55, 1.55, 0.22, 64]} />
          <meshStandardMaterial color="#0F2C52" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]} castShadow>
          <circleGeometry args={[1.38, 64]} />
          <meshStandardMaterial map={logoTexture} metalness={0.1} roughness={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.12]}>
          <circleGeometry args={[1.38, 64]} />
          <meshStandardMaterial map={logoTexture} metalness={0.1} roughness={0.45} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef} position={[0, 0.15, 0]}>
      {/* Framing Ring — brushed pale silver */}
      <mesh geometry={ringGeometry} castShadow receiveShadow>
        <meshStandardMaterial color="#E3E9F2" metalness={0.82} roughness={0.24} />
      </mesh>

      {/* Primary Architectural A — satin white enamel */}
      <mesh geometry={aGeometry} position={[0, 0.04, 0.03]} castShadow receiveShadow>
        <meshStandardMaterial color="#FFFFFF" metalness={0.18} roughness={0.32} />
      </mesh>

      {/* Accent Curve — anodized soft light blue */}
      <mesh geometry={swooshGeometry} position={[0.04, -0.14, 0.08]} castShadow receiveShadow>
        <meshStandardMaterial color="#9CC3E8" metalness={0.55} roughness={0.2} />
      </mesh>

      {/* Subtle rear backing plate */}
      <mesh position={[0, 0, -0.12]} receiveShadow>
        <cylinderGeometry args={[1.36, 1.36, 0.06, 48]} />
        <meshStandardMaterial color="#07152B" metalness={0.4} roughness={0.65} />
      </mesh>
    </group>
  );
};

export const HeroLogo3D: React.FC<HeroLogo3DProps> = ({ logoUrl, scrollProgress = 0 }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const reducedMotion = usePrefersReducedMotion();

  const [useStaticFallback, setUseStaticFallback] = useState<boolean>(() =>
    detectLowPowerOrSoftwareGL(),
  );
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [logoTexture, setLogoTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const checkViewport = () => {
      if (window.innerWidth < 768) {
        setUseStaticFallback(true);
      }
    };
    window.addEventListener('resize', checkViewport, { passive: true });
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 },
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!logoUrl || useStaticFallback || reducedMotion) {
      setLogoTexture(null);
      return;
    }
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    let active = true;
    loader.load(
      logoUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setLogoTexture(tex);
      },
      undefined,
      () => {
        if (active) setLogoTexture(null);
      },
    );
    return () => {
      active = false;
    };
  }, [logoUrl, useStaticFallback, reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  const handleMouseLeave = () => {
    mouseRef.current.x = 0;
    mouseRef.current.y = 0;
  };

  if (useStaticFallback || reducedMotion) {
    const imgAttrs = getResponsiveImageAttrs(logoUrl || FALLBACK_MONOGRAM_URL, 880, 880);
    return (
      <div
        ref={containerRef}
        className="relative w-full aspect-square max-w-[440px] mx-auto rounded-[12px] overflow-hidden border border-white/10 bg-[#07152B]"
      >
        <img
          src={imgAttrs.src}
          srcSet={imgAttrs.srcSet}
          sizes={imgAttrs.sizes}
          width={imgAttrs.width}
          height={imgAttrs.height}
          alt="Awais Digital Studio monogram mark"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const shouldRender = isInView && isTabVisible;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Interactive 3D Awais Digital Studio emblem"
      className="relative w-full aspect-square max-w-[460px] mx-auto select-none"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        frameloop={shouldRender ? 'always' : 'demand'}
        camera={{ position: [0, 0.2, 5.2], fov: 36 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
      >
        <ambientLight intensity={0.4} color="#E8F0FA" />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.6}
          color="#FFFBF5"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-4, -2, 3]} intensity={0.6} color="#9CC3E8" />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer
              form="rect"
              intensity={2.4}
              position={[0, 5, -5]}
              scale={[8, 4, 1]}
              color="#FFFFFF"
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              position={[-6, 1, 2]}
              scale={[4, 6, 1]}
              color="#9CC3E8"
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              position={[6, -1, 3]}
              scale={[4, 4, 1]}
              color="#E3E9F2"
            />
          </group>
        </Environment>

        <StudioMonogramMesh
          mouseRef={mouseRef}
          scrollProgress={scrollProgress}
          logoTexture={logoTexture}
        />

        <ContactShadows
          position={[0, -1.75, 0]}
          opacity={0.42}
          scale={5.5}
          blur={2.4}
          far={3.5}
          color="#020814"
        />
      </Canvas>
    </div>
  );
};
