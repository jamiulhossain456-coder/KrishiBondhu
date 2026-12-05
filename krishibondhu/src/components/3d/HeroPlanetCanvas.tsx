import { Component, Suspense, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { AmbientLight, Box3, DirectionalLight, Group, IcosahedronGeometry, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const MODEL_PATH = `${import.meta.env.BASE_URL}models/planet.glb`;

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.error('Unable to render the hero planet scene.', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function createProceduralPlanet() {
  const planet = new Group();
  const oceanMaterial = new MeshStandardMaterial({ color: '#087e9d', roughness: 0.78, flatShading: true });
  const landMaterial = new MeshStandardMaterial({ color: '#62b84b', roughness: 0.9, flatShading: true });
  const ocean = new Mesh(new IcosahedronGeometry(1.25, 2), oceanMaterial);
  planet.add(ocean);

  const patches: { position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number]; radius: number }[] = [
    { position: [-0.42, 0.48, 0.98], rotation: [0.2, -0.3, -0.25], scale: [0.62, 0.34, 0.12], radius: 0.55 },
    { position: [0.26, -0.32, 1.12], rotation: [0.12, 0.2, 0.4], scale: [0.3, 0.62, 0.12], radius: 0.48 },
    { position: [0.83, 0.55, 0.72], rotation: [0.3, 0.7, -0.2], scale: [0.5, 0.28, 0.1], radius: 0.4 },
  ];
  patches.forEach(({ position, rotation, scale, radius }) => {
    const land = new Mesh(new IcosahedronGeometry(radius, 1), landMaterial);
    land.position.set(...position);
    land.rotation.set(...rotation);
    land.scale.set(...scale);
    planet.add(land);
  });
  return planet;
}

function PlanetCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (error) {
      console.error('WebGL is unavailable for the hero planet.', error);
      setWebglUnavailable(true);
      return;
    }

    const scene = new Scene();
    const camera = new PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 4);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    scene.add(new AmbientLight(0xffffff, 1.35));
    const keyLight = new DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);
    const fillLight = new DirectionalLight('#7dd3fc', 0.55);
    fillLight.position.set(-4, -2, -3);
    scene.add(fillLight);

    const earth = new Group();
    const proceduralPlanet = createProceduralPlanet();
    earth.add(proceduralPlanet);
    scene.add(earth);

    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.65;

    let disposed = false;
    let previousTime = performance.now();
    let animationFrame = 0;
    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const renderFrame = (time: number) => {
      if (disposed) return;
      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;
      earth.rotation.y += delta * 0.18;
      controls.update();
      renderer.render(scene, camera);
      animationFrame = requestAnimationFrame(renderFrame);
    };
    animationFrame = requestAnimationFrame(renderFrame);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnavailable(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    new GLTFLoader().load(
      MODEL_PATH,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        const bounds = new Box3().setFromObject(model);
        const center = bounds.getCenter(new Vector3());
        const size = bounds.getSize(new Vector3());
        const largestDimension = Math.max(size.x, size.y, size.z);
        if (largestDimension > 0) {
          const scale = 2.3 / largestDimension;
          model.scale.multiplyScalar(scale);
          model.position.copy(center).multiplyScalar(-scale);
        }
        earth.remove(proceduralPlanet);
        earth.add(model);
      },
      undefined,
      (error) => console.error('Unable to load /models/planet.glb; using the procedural planet.', error),
    );

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
    };
  }, []);

  if (webglUnavailable) return <StaticPlanetFallback />;
  return <canvas ref={canvasRef} aria-label="Interactive rotating planet" className="block h-full w-full" style={{ background: 'transparent', touchAction: 'pan-y' }} />;
}

function StaticPlanetFallback() {
  return <div className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-full bg-[radial-gradient(circle_at_34%_28%,#38bdf8_0%,#087e9d_46%,#064e70_78%,#052f46_100%)] shadow-[inset_-18px_-12px_30px_rgba(2,20,36,.48),0_0_50px_rgba(52,211,153,.22)]">
    <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full opacity-90" aria-hidden="true">
      <path d="M37 69 51 51 77 44 91 53 89 68 101 76 94 87 81 89 73 105 60 100 53 87 42 84Zm49 43 14 2 9 10-2 17-8 12-4 23-10 12-8-19 4-18-8-17 4-14Zm37-68 16-9 24 2 14 10 23 3 8 12-12 8-17-4-10 11-15-3-7 12-13-8-13 1-7-13 10-9Zm17 55 15-6 14 4 4 14-9 12-3 21-10 18-13-4-5-15-10-12 2-17Zm40 70 17-6 16 7-4 15-18 7-13-8Z" fill="#75c957" />
      <circle cx="120" cy="120" r="118" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="2" />
      <ellipse cx="120" cy="120" rx="50" ry="118" fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="1.5" />
      <path d="M13 120h214M26 76h188M26 164h188" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1.5" />
    </svg>
    <span className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-slate-950/35 to-transparent" />
  </div>;
}

export default function HeroPlanetCanvas() {
  return <SceneErrorBoundary fallback={<StaticPlanetFallback />}>
    <Suspense fallback={<StaticPlanetFallback />}>
      <PlanetCanvas />
    </Suspense>
  </SceneErrorBoundary>;
}
