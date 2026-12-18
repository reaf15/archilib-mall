import React, { useState } from 'react';
import { Plus, Trash2, UploadCloud, X } from 'lucide-react';
import { FileFormat, LibraryItem, SpecItem } from '../types/library';

interface UploadAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (newItem: LibraryItem) => void;
}

const ALL_FORMATS: FileFormat[] = ['DWG', 'DXF', 'RFA', 'SKP', 'OBJ', 'GLB'];

/**
 * 사용자가 직접 도면 라이브러리(창호/천장재/바닥재 등)와 제품 사양을 등록하는 모달
 */
export const UploadAssetModal: React.FC<UploadAssetModalProps> = ({
  isOpen,
  onClose,
  onAddProduct,
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('CUSTOM-001');
  const [category, setCategory] = useState<LibraryItem['category']>('window');
  const [manufacturer, setManufacturer] = useState('자체 설계팀');
  const [materialType, setMaterialType] = useState<LibraryItem['materialType']>('metal');
  const [primaryColor, setPrimaryColor] = useState('#334155');
  const [secondaryColor, setSecondaryColor] = useState('#93c5fd');
  const [width, setWidth] = useState(2000);
  const [height, setHeight] = useState(1500);
  const [depth, setDepth] = useState(150);
  const [frameThickness, setFrameThickness] = useState(50);
  const [subdivisions, setSubdivisions] = useState(2);
  const [description, setDescription] = useState('');
  const [formats, setFormats] = useState<FileFormat[]>(['DWG', 'RFA', 'OBJ']);
  const [specs, setSpecs] = useState<SpecItem[]>([
    { label: '열관류율 / 성능', value: '1.05 W/m²K' },
    { label: '마감 재질', value: '알루미늄 분체도장' },
  ]);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; url: string } | null>(null);

  if (!isOpen) return null;

  const toggleFormat = (fmt: FileFormat) => {
    setFormats((prev) =>
      prev.includes(fmt) ? (prev.length > 1 ? prev.filter((f) => f !== fmt) : prev) : [...prev, fmt]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedFile({ name: file.name, url });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: LibraryItem = {
      id: `custom-${Date.now()}`,
      code: code.trim() || `USR-${Math.floor(Math.random() * 900 + 100)}`,
      name: name.trim(),
      category,
      manufacturer: manufacturer.trim() || '사용자 등록',
      price: 0,
      rating: 5.0,
      downloads: 0,
      formats,
      dims: {
        width: Number(width) || 1200,
        height: Number(height) || 1200,
        depth: Number(depth) || 100,
        frameThickness: Number(frameThickness) || 40,
        subdivisions: Number(subdivisions) || 1,
      },
      primaryColor,
      secondaryColor,
      materialType,
      description:
        description.trim() || '사용자가 직접 사양과 규격을 입력하여 등록한 건축 도면 라이브러리입니다.',
      specs: specs.filter((s) => s.label.trim() && s.value.trim()),
      tags: ['사용자등록', category, materialType],
      createdAt: new Date().toISOString().slice(0, 10),
      isCustom: true,
      uploadedFileName: uploadedFile?.name,
      uploadedFileUrl: uploadedFile?.url,
    };

    onAddProduct(newItem);
    onClose();
    setName('');
    setDescription('');
    setUploadedFile(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <UploadCloud className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">신규 도면 라이브러리 및 사양 등록</h2>
            <p className="text-xs text-slate-500">
              제품 사양, 규격(mm), 도면 파일을 등록하면 즉시 쇼핑몰과 3D 모델링 스튜디오에서 사용할 수 있습니다.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 기본 정보 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">제품명 *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 고단열 알루미늄 미서기 창호"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">모델 코드</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">카테고리</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as LibraryItem['category'])}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="window">창호 (창문)</option>
                <option value="door">창호 (도어/폴딩)</option>
                <option value="ceiling">천장재</option>
                <option value="floor">바닥마감재</option>
                <option value="wall">벽체/파티션</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">제조사 / 출처</label>
              <input
                type="text"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 치수 입력 (mm) */}
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="mb-2 text-xs font-bold text-slate-700">기본 규격 및 3D 파라미터 (mm)</div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div>
                <label className="text-[11px] text-slate-500">가로 (W)</label>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">세로/높이 (H)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">두께 (D)</label>
                <input
                  type="number"
                  value={depth}
                  onChange={(e) => setDepth(Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">프레임/줄눈</label>
                <input
                  type="number"
                  value={frameThickness}
                  onChange={(e) => setFrameThickness(Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">분할 수</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={subdivisions}
                  onChange={(e) => setSubdivisions(Number(e.target.value))}
                  className="mt-0.5 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          {/* 재질 및 색상 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">재질 특성</label>
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value as LibraryItem['materialType'])}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="metal">금속/알루미늄</option>
                <option value="wood">목재/우드</option>
                <option value="stone">석재/타일</option>
                <option value="glass">유리/글라스</option>
                <option value="acoustic">흡음/텍스</option>
                <option value="epoxy">에폭시/수지</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">주 색상</label>
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-300 p-0.5"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">보조 색상 (유리/줄눈)</label>
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-300 p-0.5"
              />
            </div>
          </div>

          {/* 지원 포맷 및 파일 첨부 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">지원 도면 포맷</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_FORMATS.map((fmt) => (
                  <button
                    type="button"
                    key={fmt}
                    onClick={() => toggleFormat(fmt)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      formats.includes(fmt)
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                도면 원본 파일 첨부 (선택)
              </label>
              <input
                type="file"
                accept=".dwg,.dxf,.rfa,.skp,.obj,.glb,.pdf"
                onChange={handleFileChange}
                className="block w-full text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
              />
              {uploadedFile && (
                <p className="mt-1 text-[11px] font-medium text-emerald-600">
                  첨부됨: {uploadedFile.name}
                </p>
              )}
            </div>
          </div>

          {/* 상세 기술 사양 Key-Value */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">제품 상세 사양</label>
              <button
                type="button"
                onClick={() => setSpecs((prev) => [...prev, { label: '', value: '' }])}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <Plus className="h-3.5 w-3.5" /> 항목 추가
              </button>
            </div>
            <div className="space-y-2">
              {specs.map((spec, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="항목명 (예: 방화등급)"
                    value={spec.label}
                    onChange={(e) => {
                      const next = [...specs];
                      next[idx].label = e.target.value;
                      setSpecs(next);
                    }}
                    className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="사양값 (예: 갑종 60분)"
                    value={spec.value}
                    onChange={(e) => {
                      const next = [...specs];
                      next[idx].value = e.target.value;
                      setSpecs(next);
                    }}
                    className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">제품 설명</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="시공 특징, 호환 Revit/CAD 버전 등을 입력하세요."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white shadow-md hover:bg-blue-700"
            >
              라이브러리 등록하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
