import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Eye, FileCode2, Sliders, X } from 'lucide-react';
import { FileFormat, LibraryItem } from '../types/library';
import { buildParametricModel } from '../utils/geometryBuilder';
import { downloadLibraryAsset, exportSpecJSON } from '../utils/exporters';
import { ThreeViewport } from './ThreeViewport';

interface ProductDetailModalProps {
  item: LibraryItem | null;
  onClose: () => void;
  onOpenStudio: (item: LibraryItem) => void;
  onDownloadSuccess: (item: LibraryItem, format: FileFormat) => void;
}

/**
 * 제품 상세 사양 확인, 3D 미리보기 및 포맷별 도면 파일 다운로드 모달
 */
export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  onClose,
  onOpenStudio,
  onDownloadSuccess,
}) => {
  const [wireframe, setWireframe] = useState(false);
  const [downloadedFmt, setDownloadedFmt] = useState<string | null>(null);

  const modelGroup = useMemo(() => {
    if (!item) return null;
    return buildParametricModel(item);
  }, [item]);

  if (!item) return null;

  const handleDownload = (fmt: FileFormat) => {
    downloadLibraryAsset(item, fmt, item.dims, modelGroup);
    onDownloadSuccess(item, fmt);
    setDownloadedFmt(fmt);
    setTimeout(() => setDownloadedFmt(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl md:flex-row">
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-20 rounded-full bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
          aria-label="닫기"
        >
          <X className="h-5 w-5" />
        </button>

        {/* 좌측: 3D 뷰어 */}
        <div className="flex w-full flex-col bg-slate-900 p-5 md:w-1/2">
          <div className="mb-3 flex items-center justify-between text-white">
            <div>
              <span className="font-mono text-xs text-sky-400">{item.code}</span>
              <h4 className="text-sm font-semibold text-slate-200">실시간 3D BIM / CAD 프리뷰</h4>
            </div>
            <button
              onClick={() => setWireframe((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                wireframe ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {wireframe ? '솔리드 보기' : 'CAD 와이어프레임'}
            </button>
          </div>

          <ThreeViewport modelGroup={modelGroup} wireframe={wireframe} className="h-[340px] w-full md:flex-1" />

          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-800/80 px-4 py-2.5 text-xs text-slate-300">
            <span>기본 규격 (W×H×D)</span>
            <span className="font-mono font-bold text-white">
              {item.dims.width} × {item.dims.height} × {item.dims.depth} mm
            </span>
          </div>
        </div>

        {/* 우측: 사양 및 다운로드 */}
        <div className="flex w-full flex-col overflow-y-auto p-6 md:w-1/2">
          <div className="mb-1 text-xs font-semibold text-blue-600">{item.manufacturer}</div>
          <h2 className="mb-2 pr-8 text-xl font-bold text-slate-900">{item.name}</h2>
          <p className="mb-4 text-sm leading-relaxed text-slate-600">{item.description}</p>

          {/* 상세 기술 사양표 */}
          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              제품 사양 및 BIM 속성
            </h3>
            <dl className="divide-y divide-slate-200 text-sm">
              {item.specs.map((spec, idx) => (
                <div key={idx} className="flex justify-between py-2">
                  <dt className="font-medium text-slate-500">{spec.label}</dt>
                  <dd className="font-semibold text-slate-900">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* 포맷별 다운로드 영역 */}
          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                도면 / 3D 라이브러리 다운로드
              </h3>
              {downloadedFmt && (
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> .{downloadedFmt.toLowerCase()} 다운로드됨
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {item.formats.map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => handleDownload(fmt)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 shadow-sm transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  {fmt} 받기
                </button>
              ))}
              <button
                onClick={() => exportSpecJSON(item, item.dims)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                사양 JSON
              </button>
            </div>
          </div>

          {/* 하단 스튜디오 연동 버튼 */}
          <div className="mt-auto flex gap-2 border-t border-slate-100 pt-4">
            <button
              onClick={() => {
                onClose();
                onOpenStudio(item);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
            >
              <Sliders className="h-4 w-4" />
              3D 파라메트릭 모델링 & 샘플 작업하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
