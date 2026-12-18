// 도면 라이브러리 쇼핑몰의 핵심 데이터 타입 정의

/** 건축 요소 카테고리 */
export type CategoryId = 'all' | 'window' | 'door' | 'ceiling' | 'floor' | 'wall';

/** 지원하는 도면 및 3D 모델 파일 포맷 */
export type FileFormat = 'DWG' | 'DXF' | 'RFA' | 'SKP' | 'OBJ' | 'GLB';

/** 파라메트릭 치수 정보 (단위: mm) */
export interface ParametricDims {
  width: number;          // 가로 (W)
  height: number;         // 세로 / 높이 (H)
  depth: number;          // 두께 / 깊이 (D)
  frameThickness: number; // 프레임 또는 줄눈 두께
  subdivisions: number;   // 분할 수 (창살, 루버, 타일 분할 등)
}

/** 제품 상세 사양 항목 */
export interface SpecItem {
  label: string;
  value: string;
}

/** 도면 라이브러리 개별 상품/에셋 모델 */
export interface LibraryItem {
  id: string;
  code: string;                  // 제품 모델 코드 (예: WIN-SYS-2400)
  name: string;                  // 제품명
  category: Exclude<CategoryId, 'all'>;
  manufacturer: string;          // 제조사 / 브랜드
  price: number;                 // 가격 (0이면 무료 배포)
  rating: number;                // 평점 (1~5)
  downloads: number;             // 누적 다운로드 수
  formats: FileFormat[];         // 지원 파일 포맷 목록
  dims: ParametricDims;          // 기본 규격 (mm)
  primaryColor: string;          // 주 색상 (Hex)
  secondaryColor: string;        // 보조 색상 (유리, 줄눈, 프레임 등)
  materialType: 'metal' | 'wood' | 'glass' | 'stone' | 'acoustic' | 'epoxy';
  description: string;           // 제품 설명
  specs: SpecItem[];             // 상세 기술 사양 (열관류율, 차음성능, 방화등급 등)
  tags: string[];                // 검색용 태그
  createdAt: string;             // 등록일
  isCustom?: boolean;            // 사용자가 직접 등록한 라이브러리 여부
  uploadedFileName?: string;     // 사용자가 첨부한 원본 파일명
  uploadedFileUrl?: string;      // 사용자가 첨부한 파일의 Blob URL
}

/** 3D 샘플 공간(Room Sandbox)에 배치된 자재 구성 상태 */
export interface RoomSampleConfig {
  roomWidth: number;   // 방 가로 (mm)
  roomDepth: number;   // 방 세로 (mm)
  roomHeight: number;  // 층고 (mm)
  floorItemId: string;
  ceilingItemId: string;
  windowItemId: string;
  doorItemId: string;
  wallColor: string;
}
