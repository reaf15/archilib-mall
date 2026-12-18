import React from 'react';
import { Download, ShoppingBag, Trash2, X } from 'lucide-react';
import { LibraryItem } from '../types/library';
import { buildParametricModel } from '../utils/geometryBuilder';
import { downloadLibraryAsset, exportParametricToDXF } from '../utils/exporters';

interface CartDrawerProps {
  isOpen: boolean;
  items: LibraryItem[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

/**
 * 선택한 도면 라이브러리를 모아 일괄 다운로드할 수 있는 보관함(장바구니) 드로어
 */
export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onRemoveItem,
  onClearCart,
}) => {
  if (!isOpen) return null;

  const totalPrice = items.reduce((sum, i) => sum + i.price, 0);

  const handleBatchDownloadDXF = () => {
    items.forEach((item, idx) => {
      setTimeout(() => {
        exportParametricToDXF(item, item.dims);
      }, idx * 250);
    });
  };

  const handleBatchDownloadOBJ = () => {
    items.forEach((item, idx) => {
      setTimeout(() => {
        const mesh = buildParametricModel(item);
        downloadLibraryAsset(item, 'OBJ', item.dims, mesh);
      }, idx * 250);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              도면 보관함 ({items.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center text-slate-400">
              <ShoppingBag className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">보관함이 비어 있습니다.</p>
              <p className="mt-1 text-xs">필요한 창호, 천장재, 바닥재 도면을 담아보세요.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                >
                  <div className="min-w-0 pr-3">
                    <div className="font-mono text-[11px] text-blue-600">{item.code}</div>
                    <div className="truncate text-sm font-bold text-slate-900">{item.name}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {item.dims.width}×{item.dims.height}mm ·{' '}
                      {item.price === 0 ? '무료' : `₩${item.price.toLocaleString()}`}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
                    title="삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">총 합계</span>
              <span className="text-lg font-extrabold text-slate-900">
                {totalPrice === 0 ? '무료 배포' : `₩${totalPrice.toLocaleString()}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleBatchDownloadDXF}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                전체 CAD (.DXF)
              </button>
              <button
                onClick={handleBatchDownloadOBJ}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Download className="h-4 w-4" />
                전체 3D (.OBJ)
              </button>
            </div>
            <button
              onClick={onClearCart}
              className="mt-2 w-full rounded-xl py-2 text-xs font-semibold text-slate-500 hover:bg-slate-200"
            >
              보관함 비우기
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
