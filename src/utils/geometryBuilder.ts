import * as THREE from 'three';
import { LibraryItem, ParametricDims, RoomSampleConfig } from '../types/library';

// 1mm = 0.001 Three.js 유닛(미터)으로 통일하여 실제 건축 스케일 유지
const MM = 0.001;

/**
 * 재질 타입에 따른 Three.js StandardMaterial 생성 헬퍼
 */
function createArchMaterial(
  colorHex: string,
  materialType: LibraryItem['materialType'],
  isSecondary = false
): THREE.MeshStandardMaterial {
  if (isSecondary && (materialType === 'glass' || materialType === 'metal')) {
    // 창호/파티션의 유리 재질
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorHex),
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.1,
      reflectivity: 0.9,
      side: THREE.DoubleSide,
    });
  }

  switch (materialType) {
    case 'metal':
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        metalness: 0.65,
        roughness: 0.35,
      });
    case 'wood':
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        metalness: 0.05,
        roughness: 0.72,
      });
    case 'stone':
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        metalness: 0.08,
        roughness: 0.55,
      });
    case 'epoxy':
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        metalness: 0.15,
        roughness: 0.18,
      });
    case 'acoustic':
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        metalness: 0.02,
        roughness: 0.92,
      });
    default:
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        roughness: 0.5,
      });
  }
}

/**
 * 단일 도면 라이브러리 아이템의 파라메트릭 3D 모델(THREE.Group) 생성
 * - 창호(창문/도어), 천장재, 바닥마감재, 벽체를 치수(W/H/D/프레임/분할)에 맞게 실시간 생성
 */
export function buildParametricModel(
  item: LibraryItem,
  customDims?: ParametricDims,
  customPrimaryColor?: string,
  customSecondaryColor?: string
): THREE.Group {
  const dims = customDims ?? item.dims;
  const primary = customPrimaryColor ?? item.primaryColor;
  const secondary = customSecondaryColor ?? item.secondaryColor;

  const group = new THREE.Group();
  group.name = item.code;

  const w = Math.max(200, dims.width) * MM;
  const h = Math.max(10, dims.height) * MM;
  const d = Math.max(10, dims.depth) * MM;
  const ft = Math.max(10, Math.min(dims.frameThickness, dims.width * 0.2)) * MM;
  const sub = Math.max(1, Math.round(dims.subdivisions));

  const mainMat = createArchMaterial(primary, item.materialType, false);
  const secMat = createArchMaterial(secondary, item.materialType, true);

  if (item.category === 'window' || item.category === 'wall') {
    // 1) 외곽 프레임 (상, 하, 좌, 우)
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, ft, d), mainMat);
    topBar.position.set(0, h / 2 - ft / 2, 0);

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(w, ft, d), mainMat);
    botBar.position.set(0, -h / 2 + ft / 2, 0);

    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(ft, h - ft * 2, d), mainMat);
    leftBar.position.set(-w / 2 + ft / 2, 0, 0);

    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(ft, h - ft * 2, d), mainMat);
    rightBar.position.set(w / 2 - ft / 2, 0, 0);

    group.add(topBar, botBar, leftBar, rightBar);

    // 2) 내부 수직 멀리언(분할 바)
    const innerW = w - ft * 2;
    const innerH = h - ft * 2;
    for (let i = 1; i < sub; i++) {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(ft * 0.7, innerH, d * 0.8),
        mainMat
      );
      mullion.position.set(-innerW / 2 + (innerW / sub) * i, 0, 0);
      group.add(mullion);
    }

    // 3) 유리 패널
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, innerH, Math.max(0.012, d * 0.15)),
      secMat
    );
    group.add(glass);
  } else if (item.category === 'door') {
    // 문틀 (상, 좌, 우) + 문짝 + 손잡이 디테일
    const topFrame = new THREE.Mesh(new THREE.BoxGeometry(w, ft, d), mainMat);
    topFrame.position.set(0, h / 2 - ft / 2, 0);

    const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(ft, h - ft, d), mainMat);
    leftFrame.position.set(-w / 2 + ft / 2, -ft / 2, 0);

    const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(ft, h - ft, d), mainMat);
    rightFrame.position.set(w / 2 - ft / 2, -ft / 2, 0);

    group.add(topFrame, leftFrame, rightFrame);

    const leafW = (w - ft * 2) / sub;
    const leafH = h - ft;
    const leafMat = sub > 1 ? secMat : new THREE.MeshStandardMaterial({ color: primary, roughness: 0.45, metalness: 0.35 });

    for (let i = 0; i < sub; i++) {
      const cx = -(w - ft * 2) / 2 + leafW * (i + 0.5);
      // 폴딩도어/다짝 도어인 경우 프레임+유리, 단일 도어인 경우 도어 패널
      if (sub > 1) {
        const panelGlass = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.04, leafH - 0.08, 0.024), leafMat);
        panelGlass.position.set(cx, -ft / 2, 0);
        const divider = new THREE.Mesh(new THREE.BoxGeometry(0.035, leafH, d * 0.65), mainMat);
        divider.position.set(cx - leafW / 2, -ft / 2, 0);
        group.add(panelGlass, divider);
      } else {
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.008, leafH - 0.01, d * 0.5), leafMat);
        doorLeaf.position.set(cx, -ft / 2, 0);
        // 레버 손잡이
        const handleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85, roughness: 0.2 });
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, d * 0.85), handleMat);
        handle.position.set(cx + leafW * 0.35, -0.05, 0);
        group.add(doorLeaf, handle);
      }
    }
  } else if (item.category === 'ceiling') {
    // 천장재 모듈 (M-Bar 그리드 텍스 또는 루버)
    if (item.materialType === 'wood' || sub >= 8) {
      // 오픈 루버 천장재
      const backing = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, h), new THREE.MeshStandardMaterial({ color: secondary, roughness: 0.8 }));
      backing.position.set(0, d / 2, 0);
      group.add(backing);

      const pitch = w / sub;
      for (let i = 0; i < sub; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(ft * 0.8, d, h), mainMat);
        blade.position.set(-w / 2 + pitch * (i + 0.5), 0, 0);
        group.add(blade);
      }
    } else {
      // 600x600 M-Bar 흡음 천장 모듈
      const tileW = w / sub;
      const tileD = h / sub;
      const gap = Math.min(0.015, ft * 0.4);
      const gridMat = new THREE.MeshStandardMaterial({ color: secondary, metalness: 0.4, roughness: 0.4 });
      const baseGrid = new THREE.Mesh(new THREE.BoxGeometry(w, d * 0.4, h), gridMat);
      baseGrid.position.set(0, d * 0.2, 0);
      group.add(baseGrid);

      for (let ix = 0; ix < sub; ix++) {
        for (let iz = 0; iz < sub; iz++) {
          const panel = new THREE.Mesh(
            new THREE.BoxGeometry(tileW - gap, d * 0.6, tileD - gap),
            mainMat
          );
          panel.position.set(
            -w / 2 + tileW * (ix + 0.5),
            -d * 0.1,
            -h / 2 + tileD * (iz + 0.5)
          );
          group.add(panel);
        }
      }
    }
  } else if (item.category === 'floor') {
    // 바닥마감재 모듈 (타일 격자 또는 강마루 엇갈림 패턴 또는 에폭시 슬래브)
    const slabMat = new THREE.MeshStandardMaterial({ color: secondary, roughness: 0.85 });
    const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(w, d * 0.5, h), slabMat);
    baseSlab.position.set(0, -d * 0.25, 0);
    group.add(baseSlab);

    if (sub <= 1) {
      // 무용제 에폭시 등 이음새 없는 마감재
      const topCoat = new THREE.Mesh(new THREE.BoxGeometry(w, d * 0.5, h), mainMat);
      topCoat.position.set(0, d * 0.25, 0);
      group.add(topCoat);
    } else if (item.materialType === 'wood') {
      // 강마루 플랭크 패턴 (3가지 톤의 Material만 재사용하여 WebGL 셰이더 부하 방지)
      const plankW = w / sub;
      const rows = Math.max(2, Math.round(sub / 2));
      const plankL = h / rows;
      const gap = 0.004;
      const toneMats = [-0.03, 0, 0.03].map((shift) => {
        const m = mainMat.clone();
        m.color.offsetHSL(0, 0, shift);
        return m;
      });
      for (let ix = 0; ix < sub; ix++) {
        for (let iz = 0; iz < rows; iz++) {
          const plank = new THREE.Mesh(
            new THREE.BoxGeometry(plankW - gap, d * 0.6, plankL - gap),
            toneMats[(ix + iz) % 3]
          );
          plank.position.set(
            -w / 2 + plankW * (ix + 0.5),
            d * 0.25,
            -h / 2 + plankL * (iz + 0.5)
          );
          group.add(plank);
        }
      }
    } else {
      // 포세린 타일 정격자 패턴
      const tileW = w / sub;
      const tileL = h / sub;
      const gap = Math.min(0.01, ft * 0.5);
      for (let ix = 0; ix < sub; ix++) {
        for (let iz = 0; iz < sub; iz++) {
          const tile = new THREE.Mesh(
            new THREE.BoxGeometry(tileW - gap, d * 0.6, tileL - gap),
            mainMat
          );
          tile.position.set(
            -w / 2 + tileW * (ix + 0.5),
            d * 0.25,
            -h / 2 + tileL * (iz + 0.5)
          );
          group.add(tile);
        }
      }
    }
  }

  // 모든 메쉬에 그림자 설정 적용
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return group;
}

/**
 * 샘플 공간 작업실(Room Sandbox) 전체 3D 씬 생성
 * 바닥마감재, 천장재, 벽체, 창호(창문), 도어를 하나의 건축 공간으로 조립
 */
export function buildSampleRoomScene(
  config: RoomSampleConfig,
  catalog: LibraryItem[]
): THREE.Group {
  const roomGroup = new THREE.Group();
  roomGroup.name = 'Sample_Arch_Room';

  const rw = config.roomWidth * MM;
  const rd = config.roomDepth * MM;
  const rh = config.roomHeight * MM;
  const wallT = 0.15; // 벽 두께 150mm

  const floorItem = catalog.find((i) => i.id === config.floorItemId);
  const ceilingItem = catalog.find((i) => i.id === config.ceilingItemId);
  const windowItem = catalog.find((i) => i.id === config.windowItemId);
  const doorItem = catalog.find((i) => i.id === config.doorItemId);

  // 1) 바닥마감재 배치
  if (floorItem) {
    const floorModel = buildParametricModel(floorItem, {
      ...floorItem.dims,
      width: config.roomWidth,
      height: config.roomDepth,
      depth: 30,
    });
    floorModel.position.set(0, 0, 0);
    roomGroup.add(floorModel);
  }

  // 2) 천장재 배치 (전면 뷰를 위해 반투명 처리하지 않고 살짝 위로 오픈 가능하도록 배치)
  if (ceilingItem) {
    const ceilingModel = buildParametricModel(ceilingItem, {
      ...ceilingItem.dims,
      width: config.roomWidth,
      height: config.roomDepth,
    });
    ceilingModel.position.set(0, rh, 0);
    roomGroup.add(ceilingModel);
  }

  // 3) 뒷벽 & 좌측벽 (내부가 잘 보이도록 2면 코너 오픈형 컷어웨이)
  const wallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.wallColor),
    roughness: 0.85,
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, wallT), wallMat);
  backWall.position.set(0, rh / 2, -rd / 2 - wallT / 2);
  backWall.receiveShadow = true;
  roomGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, rh, rd + wallT), wallMat);
  leftWall.position.set(-rw / 2 - wallT / 2, rh / 2, -wallT / 2);
  leftWall.receiveShadow = true;
  roomGroup.add(leftWall);

  // 4) 창호(창문) 뒷벽에 배치
  if (windowItem) {
    const winW = Math.min(windowItem.dims.width, config.roomWidth - 600);
    const winH = Math.min(windowItem.dims.height, config.roomHeight - 500);
    const winModel = buildParametricModel(windowItem, {
      ...windowItem.dims,
      width: winW,
      height: winH,
    });
    winModel.position.set(rw * 0.12, rh * 0.52, -rd / 2 + 0.02);
    roomGroup.add(winModel);
  }

  // 5) 도어 좌측벽에 배치
  if (doorItem) {
    const drW = Math.min(doorItem.dims.width, config.roomDepth - 600);
    const drH = Math.min(doorItem.dims.height, config.roomHeight - 200);
    const drModel = buildParametricModel(doorItem, {
      ...doorItem.dims,
      width: drW,
      height: drH,
    });
    drModel.rotation.y = Math.PI / 2;
    drModel.position.set(-rw / 2 + 0.02, (drH * MM) / 2, rd * 0.15);
    roomGroup.add(drModel);
  }

  return roomGroup;
}
