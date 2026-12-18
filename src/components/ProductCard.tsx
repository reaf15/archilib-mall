import React from 'react';
import { Box, Download, Layers, ShoppingBag, Sliders, Star } from 'lucide-react';
import { LibraryItem } from '../types/library';

interface ProductCardProps {
  item: LibraryItem;
  inCart: boolean;
  onSelectDetail: (item: LibraryItem) => void;
  onOpenStudio: (item: LibraryItem) => void;
  onToggleCart: (item: LibraryItem) => void;
}

const CATEGORY_LABEL: Record<LibraryItem['category'], string> = {
  window: '창호 (창문)',
  door: '창호 (도어)',
  ceiling: '천장재',
  floor: '바닥마감재',
  wall: '벽체/파티션',
};

/**
 * 도면 라이브러리 쇼핑몰 카드 컴포넌트
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  inCart,
  onSelectDetail,
  onOpenStudio,
  onToggleCart,
}) => {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg">
      {/* 상단 비주얼 프리뷰 영역 (색상/재질/치수 아이콘 그래픽) */}
      <div
        onClick={() => onSelectDetail(item)}
        className="relative flex h-44 cursor-pointer items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4"
      >
        {/* 건축 도면 그리드 배경 패턴 */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #64748b 1px, transparent 1px), linear-gradient(to bottom, #64748b 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* 카테고리별 도식화 프리뷰 */}
        <div className="relative z-10 flex flex-col items-center gap-2">
          <div
            className="flex h-20 w-28 items-center justify-center rounded-lg border-2 shadow-inner transition-transform duration-300 group-hover:scale-105"
            style={{
              borderColor: item.primaryColor,
              backgroundColor: item.secondaryColor + '44',
            }}
          >
            <Box className="h-9 w-9 text-white/90" />
          </div>
          <span className="rounded-full bg-slate-950/75 px-2.5 py-0.5 font-mono text-[11px] text-sky-300">
            {item.dims.width} × {item.dims.height} × {item.dims.depth} mm
          </span>
        </div>

        {/* 좌상단 카테고리 뱃지 */}
        <span className="absolute left-3 top-3 rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-800 shadow-sm">
          {CATEGORY_LABEL[item.category]}
        </span>

        {/* 우상단 무료/유료 또는 사용자 등록 뱃지 */}
        <span
          className={`absolute right-3 top-3 rounded-md px-2 py-0.5 text-[11px] font-bold shadow-sm ${
            item.isCustom
              ? 'bg-violet-600 text-white'
              : item.price === 0
              ? 'bg-emerald-500 text-white'
              : 'bg-amber-400 text-slate-950'
          }`}
        >
          {item.isCustom ? '내 등록' : item.price === 0 ? '무료 BIM' : `₩${item.price.toLocaleString()}`}
        </span>
      </div>

      {/* 본문 정보 */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-blue-600">{item.manufacturer}</span>
          <span className="font-mono text-[11px] text-slate-400">{item.code}</span>
        </div>

        <h3
          onClick={() => onSelectDetail(item)}
          className="mb-2 line-clamp-2 cursor-pointer text-sm font-bold text-slate-900 transition-colors hover:text-blue-600"
        >
          {item.name}
        </h3>

        {/* 지원 도면 포맷 칩 */}
        <div className="mb-3 flex flex-wrap gap-1">
          {item.formats.map((fmt) => (
            <span
              key={fmt}
              className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600"
            >
              .{fmt.toLowerCase()}
            </span>
          ))}
        </div>

        {/* 평점 & 다운로드 통계 */}
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-0.5 font-semibold text-amber-500">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {item.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1">
              <Download className="h-3.5 w-3.5 text-slate-400" />
              {item.downloads.toLocaleString()}
            </span>
          </div>
          <span className="flex items-center gap-1 text-[11px] text-slate-400">
            <Layers className="h-3 w-3" /> 사양 {item.specs.length}건
          </span>
        </div>

        {/* 액션 버튼 3종 */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <button
            onClick={() => onSelectDetail(item)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            사양/다운
          </button>
          <button
            onClick={() => onOpenStudio(item)}
            className="flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            <Sliders className="h-3.5 w-3.5" />
            모델링
          </button>
          <button
            onClick={() => onToggleCart(item)}
            className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
              inCart
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {inCart ? '담김' : '담기'}
          </button>
        </div>
      </div>
    </div>
  );
};
