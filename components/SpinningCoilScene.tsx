import { useState, useEffect } from "react"
import { Canvas } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { SpinningCoil } from "./SpinningCoil"
import { CentralObject } from "./CentralObject"
import { Modal } from "@/components/Modal"
import { StarField } from './StarField'
import { dotInfo, dotKeys, type DotInfoKey } from "@/data/portfolio"

const dotKeyToPath: Partial<Record<DotInfoKey, string>> = {
  writing: '/writing',
  experience: '/experience',
  sideQuests: '/side-quests',
  contact: '/contact',
  growthJams: '/growth-playbooks',
}

const pathToDotKey: Record<string, DotInfoKey> = Object.fromEntries(
  Object.entries(dotKeyToPath).map(([k, v]) => [v, k as DotInfoKey])
)

export default function SpinningCoilScene() {
  const [selectedDot, setSelectedDot] = useState<DotInfoKey | null>(null);
  const [showAboutMe, setShowAboutMe] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/about') {
      setShowAboutMe(true);
    } else if (pathToDotKey[path]) {
      setSelectedDot(pathToDotKey[path]);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const setVH = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setVH();
    window.addEventListener('resize', setVH);
    return () => window.removeEventListener('resize', setVH);
  }, []);

  // The scene lives at /universe; closing a modal returns the URL there,
  // while an open modal still deep-links to its own crawlable page.
  const SCENE_PATH = '/universe';

  const handleDotClick = (index: number) => {
    const key = dotKeys[index];
    setSelectedDot(key);
    const path = dotKeyToPath[key];
    if (path) window.history.pushState(null, '', path);
  };

  const handleDotClose = () => {
    setSelectedDot(null);
    window.history.pushState(null, '', SCENE_PATH);
  };

  const handleAboutOpen = () => {
    setShowAboutMe(true);
    window.history.pushState(null, '', '/about');
  };

  const handleAboutClose = () => {
    setShowAboutMe(false);
    window.history.pushState(null, '', SCENE_PATH);
  };

  const cameraPosition: [number, number, number] = isMobile ? [0, 10, 15] : [0, 8, 12];
  const cameraFov = isMobile ? 50 : 35;

  const orbitControlProps = {
    enableRotate: true,
    enableZoom: true,
    enablePan: false,
    minPolarAngle: Math.PI / 4,
    maxPolarAngle: Math.PI / 2.5,
    minAzimuthAngle: isMobile ? -Math.PI / 2 : -Math.PI / 4,
    maxAzimuthAngle: isMobile ? Math.PI / 2 : Math.PI / 4,
    minDistance: isMobile ? 8 : 10,
    maxDistance: isMobile ? 25 : 20,
  };

  return (
    <div
        className="canvas-container fixed top-0 left-0 w-screen h-screen z-0"
        style={{
          height: '100dvh',
          overflow: 'hidden',
          WebkitOverflowScrolling: 'touch',
        }}>
       <Canvas
        key={isMobile.toString()}
        camera={{
          position: cameraPosition,
          fov: cameraFov,
          near: 0.1,
          far: 1000
        }}
        style={{
          background: "#121210",
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100dvh"
        }}
        dpr={[1, 2]}
        performance={{ min: 0.5 }}
        resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <spotLight position={[0, 5, 0]} intensity={0.5} penumbra={1} />
        <group rotation={[-Math.PI / 2.5, -0.5, 0]}>
          <StarField />
          <SpinningCoil onDotClick={handleDotClick} />
          <CentralObject onClick={handleAboutOpen} />
        </group>
        <OrbitControls {...orbitControlProps} />
      </Canvas>

      <Modal
        isOpen={selectedDot !== null}
        onClose={handleDotClose}
        title={selectedDot ? dotInfo[selectedDot].title : ""}
        content={selectedDot ? dotInfo[selectedDot].content : ""}
        type={selectedDot ? dotInfo[selectedDot].type : "default"}
      />

      {showAboutMe && (
        <Modal
          isOpen={showAboutMe}
          onClose={handleAboutClose}
          title={dotInfo.aboutMe.title}
          type="about"
          content={dotInfo.aboutMe.content}
        />
      )}
    </div>
  )
}
