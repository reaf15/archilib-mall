import React, { useMemo, useState } from 'react';
import {
  Box,
  Download,
  Eye,
  FileCode2,
  Home,
  Palette,
  RotateCcw,
  Save,
  Sliders,
} from 'lucide-react';
import { LibraryItem, ParametricDims, RoomSampleConfig } from '../types/library';
import { buildParametricModel, buildSampleRoomScene } from '../utils/geometryBuilder';
import {
  exportParametricToDXF,
  exportSpecJSON,
  exportThreeObjectToOBJ,
  triggerBrowserDownload,
} from '../utils/exporters';
import { ThreeViewport } from './ThreeViewport';

interface ModelingStudioProps {
  catalog: LibraryItem[];
  selectedItem: LibraryItem;
  onSelectItem: (item: LibraryItem) => void;
  onSaveAsNewVariant: (newItem: LibraryItem) => void;
}

type StudioTab = 'parametric' | 'sandbox';

/**
 * 3D 파라메트릭 모델링 및 샘플 공간 배치 작업실 컴포넌트
 */
export const ModelingStudio: React.FC<ModelingStudioProps> = ({
  catalog,
  selectedItem,
  onSelectItem,
  onSaveAsNewVariant,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('parametric');
  const [wireframe, setWireframe] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // 1) 단품 파라메트릭 편집 상태
  const [dims, setDims] = useState<ParametricDims>(selectedItem.dims);
  const [primaryColor, setPrimaryColor] = useState(selectedItem.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(selectedItem.secondaryColor);

  // 선택 아이템이 바뀌면 초기 치수/색상 동기화
  React.useEffect(() => {
    setDims(selectedItem.dims);
    setPrimaryColor(selectedItem.primaryColor);
    setSecondaryColor(selectedItem.secondaryColor);
  }, [selectedItem]);

  // 2) 샘플 공간(Room Sandbox) 조합 상태
  const floors = useMemo(() => catalog.filter((i) => i.category === 'floor'), [catalog]);
  const ceilings = useMemo(() => catalog.filter((i) => i.category === 'ceiling'), [catalog]);
  const windows = useMemo(() => catalog.filter((i) => i.category === 'window'), [catalog]);
  const doors = useMemo(() => catalog.filter((i) => i.category === 'door'), [catalog]);

  const [roomConfig, setRoomConfig] = useState<RoomSampleConfig>(() => ({
    roomWidth: 4200,
    roomDepth: 3600,
    roomHeight: 2700,
    floorItemId: floors[0]?.id ?? '',
    ceilingItemId: ceilings[0]?.id ?? '',
    windowItemId: windows[0]?.id ?? '',
    doorItemId: doors[0]?.id ?? '',
    wallColor: '#f8fafc',
  }));

  // 3D 지오메트리 실시간 생성
  const parametricGroup = useMemo(
    () => buildParametricModel(selectedItem, dims, primaryColor, secondaryColor),
    [selectedItem, dims, primaryColor, secondaryColor]
  );

  const sampleRoomGroup = useMemo(
    () => buildSampleRoomScene(roomConfig, catalog),
    [roomConfig, catalog]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  const handleResetParametric = () => {
    setDims(selectedItem.dims);
    setPrimaryColor(selectedItem.primaryColor);
    setSecondaryColor(selectedItem.secondaryColor);
    showToast('기본 제품 규격으로 초기화되었습니다.');
  };

  const handleSaveVariant = () => {
    const variant: LibraryItem = {
      ...selectedItem,
      id: `variant-${Date.now()}`,
      code: `${selectedItem.code}-MOD`,
      name: `${selectedItem.name} (커스텀 ${dims.width}×${dims.height})`,
      dims: { ...dims },
      primaryColor,
      secondaryColor,
      downloads: 0,
      isCustom: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onSaveAsNewVariant(variant);
    showToast('커스텀 모델이 쇼핑몰 라이브러리에 저장되었습니다!');
  };

  const handleExportRoomBOM = () => {
    const bom = {
      project: 'ArchiLib_Sample_Room',
      roomDimensions_mm: {
        width: roomConfig.roomWidth,
        depth: roomConfig.roomDepth,
        height: roomConfig.roomHeight,
      },
      wallColor: roomConfig.wallColor,
      materials: {
        floor: catalog.find((i) => i.id === roomConfig.floorItemId)?.name,
        ceiling: catalog.find((i) => i.id === roomConfig.ceilingItemId)?.name,
        window: catalog.find((i) => i.id === roomConfig.windowItemId)?.name,
        door: catalog.find((i) => i.id === roomConfig.doorItemId)?.name,
      },
      exportedAt: new Date().toISOString(),
    };
    triggerBrowserDownload(
      JSON.stringify(bom, null, 2),
      'Sample_Room_BOM_Spec.json',
      'application/json;charset=utf-8'
    );
    showToast('샘플 공간 자재 내역서(BOM JSON)가 다운로드되었습니다.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* 상단 모드 전환 바 */}
      <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('parametric')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'parametric'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Sliders className="h-4 w-4" />
            단품 파라메트릭 모델링
          </button>
          <button
            onClick={() => setActiveTab('sandbox')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === 'sandbox'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Home className="h-4 w-4" />
            샘플 공간 배치 작업실
          </button>
        </div>

        <div className="flex items-center gap-2">
          {toastMsg && (
            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              {toastMsg}
            </span>
          )}
          <button
            onClick={() => setWireframe((w) => !w)}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              wireframe
                ? 'bg-sky-500 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Eye className="h-4 w-4" />
            {wireframe ? '솔리드 렌더' : 'CAD 와이어프레임'}
          </button>
        </div>
      </div>

      {/* 메인 2단 레이아웃: 좌측 3D 뷰포트 / 우측 컨트롤 패널 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 3D 뷰포트 영역 */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-900 p-4 shadow-lg lg:col-span-8">
          <div className="mb-3 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <Box className="h-4 w-4 text-sky-400" />
              <span className="text-sm font-bold">
                {activeTab === 'parametric'
                  ? `${selectedItem.name} (${dims.width} × ${dims.height} × ${dims.depth} mm)`
                  : `샘플 건축 공간 (${roomConfig.roomWidth} × ${roomConfig.roomDepth} × H${roomConfig.roomHeight} mm)`}
              </span>
            </div>
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              마우스 드래그: 회전 · 휠: 줌 · 우클릭: 이동
            </span>
          </div>

          <ThreeViewport
            key={activeTab}
            modelGroup={activeTab === 'parametric' ? parametricGroup : sampleRoomGroup}
            wireframe={wireframe}
            cameraDistance={activeTab === 'parametric' ? 3.8 : 6.2}
            className="h-[460px] w-full lg:h-[540px]"
          />

          {/* 하단 빠른 내보내기 바 */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-800/90 px-4 py-3">
            <span className="text-xs font-medium text-slate-300">
              작업한 3D/2D 결과를 도면 파일로 즉시 추출하세요
            </span>
            <div className="flex flex-wrap gap-2">
              {activeTab === 'parametric' ? (
                <>
                  <button
                    onClick={() => {
                      exportThreeObjectToOBJ(
                        parametricGroup,
                        `${selectedItem.code}_${dims.width}x${dims.height}.obj`
                      );
                      showToast('3D 모델(.obj) 파일이 내보내기 되었습니다.');
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    3D 모델 (.OBJ)
                  </button>
                  <button
                    onClick={() => {
                      exportParametricToDXF(selectedItem, dims);
                      showToast('2D CAD 도면(.dxf) 파일이 내보내기 되었습니다.');
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    CAD 도면 (.DXF)
                  </button>
                  <button
                    onClick={() => {
                      exportSpecJSON(selectedItem, dims);
                      showToast('BIM 사양서(.json)가 다운로드되었습니다.');
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-600"
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    BIM 사양 (.JSON)
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      exportThreeObjectToOBJ(sampleRoomGroup, 'Sample_Arch_Room.obj');
                      showToast('샘플 공간 전체 3D(.obj) 모델이 다운로드되었습니다.');
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    샘플 공간 3D (.OBJ)
                  </button>
                  <button
                    onClick={handleExportRoomBOM}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    공간 자재표 (.JSON)
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 우측 컨트롤 패널 */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
          {activeTab === 'parametric' ? (
            <div className="flex flex-1 flex-col space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  편집할 라이브러리 선택
                </label>
                <select
                  value={selectedItem.id}
                  onChange={(e) => {
                    const found = catalog.find((i) => i.id === e.target.value);
                    if (found) onSelectItem(found);
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {catalog.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.code}] {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 치수 슬라이더 */}
              <div className="space-y-3.5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">파라메트릭 치수 조절 (mm)</span>
                  <button
                    onClick={handleResetParametric}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600"
                  >
                    <RotateCcw className="h-3 w-3" /> 초기화
                  </button>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-600">가로 (Width)</span>
                    <span className="font-mono font-bold text-blue-600">{dims.width} mm</span>
                  </div>
                  <input
                    type="range"
                    min={400}
                    max={5000}
                    step={50}
                    value={dims.width}
                    onChange={(e) => setDims({ ...dims, width: Number(e.target.value) })}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-600">세로 / 높이 (Height)</span>
                    <span className="font-mono font-bold text-blue-600">{dims.height} mm</span>
                  </div>
                  <input
                    type="range"
                    min={400}
                    max={4000}
                    step={50}
                    value={dims.height}
                    onChange={(e) => setDims({ ...dims, height: Number(e.target.value) })}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-600">두께 (Depth)</span>
                    <span className="font-mono font-bold text-blue-600">{dims.depth} mm</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={400}
                    step={5}
                    value={dims.depth}
                    onChange={(e) => setDims({ ...dims, depth: Number(e.target.value) })}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-600">프레임 / 줄눈 폭</span>
                    <span className="font-mono font-bold text-blue-600">{dims.frameThickness} mm</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={150}
                    step={5}
                    value={dims.frameThickness}
                    onChange={(e) => setDims({ ...dims, frameThickness: Number(e.target.value) })}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-600">분할 수 (창살/루버/타일)</span>
                    <span className="font-mono font-bold text-blue-600">{dims.subdivisions} 개</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={16}
                    step={1}
                    value={dims.subdivisions}
                    onChange={(e) => setDims({ ...dims, subdivisions: Number(e.target.value) })}
                    className="w-full accent-blue-600"
                  />
                </div>
              </div>

              {/* 재질 색상 커스텀 */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Palette className="h-3.5 w-3.5 text-blue-600" />
                  마감 색상 변경
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">주 마감재 색상</label>
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-9 w-full cursor-pointer rounded-lg border border-slate-300 p-0.5"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">유리 / 줄눈 색상</label>
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="h-9 w-full cursor-pointer rounded-lg border border-slate-300 p-0.5"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleSaveVariant}
                className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                <Save className="h-4 w-4" />
                커스텀 사양을 내 라이브러리에 저장
              </button>
            </div>
          ) : (
            /* 샘플 공간 작업실(Room Sandbox) 패널 */
            <div className="flex flex-1 flex-col space-y-4">
              <div className="rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">
                쇼핑몰에 등록된 <strong>바닥재, 천장재, 창호, 도어</strong>를 조합하여 실제 공간 배치 샘플을 테스트해보세요.
              </div>

              {/* 공간 크기 설정 */}
              <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div className="text-xs font-bold text-slate-700">샘플 공간 치수 (mm)</div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>방 가로 (W)</span>
                    <span className="font-mono font-bold">{roomConfig.roomWidth} mm</span>
                  </div>
                  <input
                    type="range"
                    min={2400}
                    max={8000}
                    step={200}
                    value={roomConfig.roomWidth}
                    onChange={(e) =>
                      setRoomConfig({ ...roomConfig, roomWidth: Number(e.target.value) })
                    }
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>방 세로 (D)</span>
                    <span className="font-mono font-bold">{roomConfig.roomDepth} mm</span>
                  </div>
                  <input
                    type="range"
                    min={2400}
                    max={8000}
                    step={200}
                    value={roomConfig.roomDepth}
                    onChange={(e) =>
                      setRoomConfig({ ...roomConfig, roomDepth: Number(e.target.value) })
                    }
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>층고 (H)</span>
                    <span className="font-mono font-bold">{roomConfig.roomHeight} mm</span>
                  </div>
                  <input
                    type="range"
                    min={2200}
                    max={4200}
                    step={100}
                    value={roomConfig.roomHeight}
                    onChange={(e) =>
                      setRoomConfig({ ...roomConfig, roomHeight: Number(e.target.value) })
                    }
                    className="w-full accent-blue-600"
                  />
                </div>
              </div>

              {/* 자재별 선택 드롭다운 */}
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">바닥마감재</label>
                  <select
                    value={roomConfig.floorItemId}
                    onChange={(e) => setRoomConfig({ ...roomConfig, floorItemId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                  >
                    {floors.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">천장재</label>
                  <select
                    value={roomConfig.ceilingItemId}
                    onChange={(e) => setRoomConfig({ ...roomConfig, ceilingItemId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                  >
                    {ceilings.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">창호 (창문)</label>
                  <select
                    value={roomConfig.windowItemId}
                    onChange={(e) => setRoomConfig({ ...roomConfig, windowItemId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                  >
                    {windows.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">창호 (도어)</label>
                  <select
                    value={roomConfig.doorItemId}
                    onChange={(e) => setRoomConfig({ ...roomConfig, doorItemId: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                  >
                    {doors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">벽체 도장 색상</label>
                  <input
                    type="color"
                    value={roomConfig.wallColor}
                    onChange={(e) => setRoomConfig({ ...roomConfig, wallColor: e.target.value })}
                    className="h-8 w-full cursor-pointer rounded-lg border border-slate-300 p-0.5"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
