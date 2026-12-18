import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface ThreeViewportProps {
  /** 렌더링할 Three.js Group 객체 */
  modelGroup: THREE.Group | null;
  /** 와이어프레임(CAD 선형) 모드 여부 */
  wireframe?: boolean;
  /** 배경색 */
  bgColor?: string;
  /** 바닥 그리드 표시 여부 */
  showGrid?: boolean;
  /** 카메라 초기 거리 배율 */
  cameraDistance?: number;
  /** 컨테이너 높이 클래스 */
  className?: string;
}

/**
 * 마우스 회전/줌/팬(OrbitControls)을 지원하는 범용 3D 건축 뷰포트 컴포넌트
 */
export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  modelGroup,
  wireframe = false,
  bgColor = '#0f172a',
  showGrid = true,
  cameraDistance = 4.2,
  className = 'h-[420px] w-full',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const activeGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // 1) 씬, 렌더러, 조명, 컨트롤 초기화
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgColor);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(cameraDistance * 0.85, cameraDistance * 0.65, cameraDistance);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.6, 0);
    controls.update();
    controlsRef.current = controls;

    // 스튜디오 3점 조명
    const ambient = new THREE.AmbientLight('#ffffff', 0.85);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight('#fffbeb', 1.35);
    dirLight.position.set(6, 10, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight('#bae6fd', 0.6);
    fillLight.position.set(-5, 4, -5);
    scene.add(fillLight);

    if (showGrid) {
      const grid = new THREE.GridHelper(14, 28, '#475569', '#1e293b');
      grid.position.y = -0.01;
      scene.add(grid);
    }

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 반응형 리사이즈 대응
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      sceneRef.current = null;
      cameraRef.current = null;
      rendererRef.current = null;
      controlsRef.current = null;
    };
  }, [bgColor, showGrid]);

  // 2) 모델 그룹, 와이어프레임, 카메라 거리 통합 동기화
  useEffect(() => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const renderer = rendererRef.current;
    if (!scene || !camera || !controls || !renderer) return;

    if (activeGroupRef.current) {
      scene.remove(activeGroupRef.current);
      activeGroupRef.current = null;
    }

    let targetY = 0.6;

    if (modelGroup) {
      const cloned = modelGroup.clone();
      const box = new THREE.Box3().setFromObject(cloned);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();

      if (!box.isEmpty()) {
        box.getCenter(center);
        box.getSize(size);
        if (Number.isFinite(center.x) && Number.isFinite(center.z) && Number.isFinite(box.min.y)) {
          cloned.position.x -= center.x;
          cloned.position.z -= center.z;
          cloned.position.y -= box.min.y;
        }
        if (Number.isFinite(size.y)) {
          targetY = Math.max(0.2, size.y * 0.45);
        }
      }

      cloned.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => ((m as THREE.MeshStandardMaterial).wireframe = wireframe));
          } else if (mesh.material) {
            (mesh.material as THREE.MeshStandardMaterial).wireframe = wireframe;
          }
        }
      });

      scene.add(cloned);
      activeGroupRef.current = cloned;
    }

    camera.position.set(cameraDistance * 0.85, cameraDistance * 0.65, cameraDistance);
    controls.target.set(0, targetY, 0);
    camera.lookAt(controls.target);
    controls.update();
    renderer.render(scene, camera);
  }, [modelGroup, wireframe, cameraDistance]);

  return (
    <div
      ref={containerRef}
      className={`canvas-container relative overflow-hidden rounded-xl border border-slate-700/60 ${className}`}
      title="마우스 드래그: 회전 | 휠: 확대/축소 | 우클릭: 이동"
    />
  );
};
