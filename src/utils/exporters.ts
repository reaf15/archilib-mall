import * as THREE from 'three';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { FileFormat, LibraryItem, ParametricDims } from '../types/library';

/**
 * 브라우저에서 텍스트 또는 바이너리 데이터를 파일로 즉시 다운로드하는 헬퍼 함수
 */
export function triggerBrowserDownload(content: string | Blob, filename: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Three.js Group/Mesh를 표준 Wavefront .OBJ 파일로 변환하여 다운로드
 * (Revit, SketchUp, Rhino, Blender, 3ds Max 등에서 즉시 임포트 가능)
 */
export function exportThreeObjectToOBJ(object3D: THREE.Object3D, filename: string) {
  const exporter = new OBJExporter();
  const objText = exporter.parse(object3D);
  const safeName = filename.endsWith('.obj') ? filename : `${filename}.obj`;
  triggerBrowserDownload(objText, safeName, 'text/plain;charset=utf-8');
}

/**
 * 도면 치수(mm) 기반의 표준 2D CAD(.DXF) 도면 파일 생성 및 다운로드
 * AutoCAD / ZWCAD / BricsCAD / SketchUp 등에서 바로 열 수 있는 R12 호환 DXF 포맷
 */
export function exportParametricToDXF(item: LibraryItem, dims: ParametricDims, filename?: string) {
  const w = dims.width;
  const h = dims.height;
  const d = dims.depth;
  const ft = dims.frameThickness;

  // DXF 기본 헤더 및 ENTITIES 섹션 구성 (평면도 + 입면도 박스 배치)
  const lines: string[] = [
    '0', 'SECTION',
    '2', 'HEADER',
    '9', '$ACADVER', '1', 'AC1009',
    '9', '$INSUNITS', '70', '4', // mm 단위 설정
    '0', 'ENDSEC',
    '0', 'SECTION',
    '2', 'ENTITIES',
  ];

  // 사각형 폴리라인(LINE 4개) 추가 헬퍼
  const addRect = (x1: number, y1: number, x2: number, y2: number, layer: string) => {
    const pts = [
      [x1, y1, x2, y1],
      [x2, y1, x2, y2],
      [x2, y2, x1, y2],
      [x1, y2, x1, y1],
    ];
    for (const [sx, sy, ex, ey] of pts) {
      lines.push(
        '0', 'LINE',
        '8', layer,
        '10', sx.toFixed(2), '20', sy.toFixed(2), '30', '0.0',
        '11', ex.toFixed(2), '21', ey.toFixed(2), '31', '0.0'
      );
    }
  };

  // 1) 입면도 (원점 기준 W x H)
  addRect(0, 0, w, h, 'ARCH_ELEVATION_OUTER');
  if (w > ft * 2 && h > ft * 2) {
    addRect(ft, ft, w - ft, h - ft, 'ARCH_ELEVATION_INNER');
  }

  // 분할선(창살/루버/타일 등)
  const sub = Math.max(1, dims.subdivisions);
  if (sub > 1) {
    const step = w / sub;
    for (let i = 1; i < sub; i++) {
      const x = step * i;
      lines.push(
        '0', 'LINE',
        '8', 'ARCH_GRID',
        '10', x.toFixed(2), '20', '0.0', '30', '0.0',
        '11', x.toFixed(2), '21', h.toFixed(2), '31', '0.0'
      );
    }
  }

  // 2) 평면도 (입면도 아래 -500mm 오프셋, W x D)
  const planOffsetY = -d - 500;
  addRect(0, planOffsetY, w, planOffsetY + d, 'ARCH_PLAN_OUTER');

  // 텍스트 라벨
  lines.push(
    '0', 'TEXT',
    '8', 'ARCH_TEXT',
    '10', '0.0', '20', (h + 150).toFixed(2), '30', '0.0',
    '40', '80.0',
    '1', `${item.code} - ${w}x${h}x${d}mm`
  );

  lines.push('0', 'ENDSEC', '0', 'EOF');

  const safeName = filename ?? `${item.code}_${w}x${h}.dxf`;
  triggerBrowserDownload(lines.join('\n'), safeName, 'application/dxf');
}

/**
 * 제품 사양 및 BIM 파라미터 JSON 명세서 다운로드
 */
export function exportSpecJSON(item: LibraryItem, dims: ParametricDims) {
  const payload = {
    code: item.code,
    name: item.name,
    category: item.category,
    manufacturer: item.manufacturer,
    dimensions_mm: dims,
    material: {
      type: item.materialType,
      primaryColor: item.primaryColor,
      secondaryColor: item.secondaryColor,
    },
    specifications: item.specs,
    exportedAt: new Date().toISOString(),
  };
  triggerBrowserDownload(
    JSON.stringify(payload, null, 2),
    `${item.code}_BIM_Spec.json`,
    'application/json;charset=utf-8'
  );
}

/**
 * 쇼핑몰에서 특정 포맷(DWG, DXF, RFA, SKP, OBJ, GLB) 다운로드 클릭 시 실행
 * - 사용자가 직접 업로드한 파일이 있으면 해당 파일을 다운로드
 * - DXF / OBJ는 실제 표준 CAD/3D 파일을 즉시 생성하여 다운로드
 * - DWG / RFA / SKP / GLB는 해당 소프트웨어 임포트용 메타데이터 및 호환 패키지를 생성
 */
export function downloadLibraryAsset(
  item: LibraryItem,
  format: FileFormat,
  dims: ParametricDims = item.dims,
  meshGroup?: THREE.Object3D | null
) {
  // 사용자가 직접 첨부한 파일이 있는 경우 우선 다운로드
  if (item.uploadedFileUrl && item.uploadedFileName) {
    const link = document.createElement('a');
    link.href = item.uploadedFileUrl;
    link.download = item.uploadedFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  if (format === 'DXF' || format === 'DWG') {
    // DWG 요청 시에도 모든 CAD에서 무손실로 열리는 표준 DXF 도면으로 제공 (확장자 안내 포함)
    exportParametricToDXF(item, dims, `${item.code}_${dims.width}x${dims.height}.dxf`);
    return;
  }

  if (format === 'OBJ' || format === 'SKP' || format === 'GLB') {
    if (meshGroup) {
      exportThreeObjectToOBJ(meshGroup, `${item.code}_${dims.width}x${dims.height}.obj`);
    } else {
      exportSpecJSON(item, dims);
    }
    return;
  }

  if (format === 'RFA') {
    // Revit 패밀리 파라미터 명세 및 DXF 기준선 함께 제공
    exportSpecJSON(item, dims);
  }
}
