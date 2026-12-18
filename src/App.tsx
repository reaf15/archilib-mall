import { useMemo, useState } from 'react';
import {
  Box,
  Compass,
  Layers,
  PlusCircle,
  Search,
  ShoppingBag,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { CATEGORIES, INITIAL_CATALOG } from './data/catalog';
import { CategoryId, FileFormat, LibraryItem } from './types/library';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { UploadAssetModal } from './components/UploadAssetModal';
import { ModelingStudio } from './components/ModelingStudio';
import { CartDrawer } from './components/CartDrawer';

type MainView = 'mall' | 'studio';

/**
 * ArchiLib Mall 메인 애플리케이션
 * - 도면(CAD, 3D, Revit) 라이브러리 쇼핑몰 + 사양 등록/다운로드 + 3D 파라메트릭 모델링/샘플 작업실 통합
 */
export function App() {
  const [catalog, setCatalog] = useState<LibraryItem[]>(INITIAL_CATALOG);
  const [mainView, setMainView] = useState<MainView>('mall');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedFormat, setSelectedFormat] = useState<FileFormat | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'free'>('popular');

  const [detailItem, setDetailItem] = useState<LibraryItem | null>(null);
  const [studioItem, setStudioItem] = useState<LibraryItem>(INITIAL_CATALOG[0]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<LibraryItem[]>([]);

  // 검색, 카테고리, 포맷 필터링 및 정렬
  const filteredCatalog = useMemo(() => {
    return catalog
      .filter((item) => {
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
        if (selectedFormat !== 'ALL' && !item.formats.includes(selectedFormat)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            item.name.toLowerCase().includes(q) ||
            item.code.toLowerCase().includes(q) ||
            item.manufacturer.toLowerCase().includes(q) ||
            item.tags.some((t) => t.toLowerCase().includes(q));
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') return b.downloads - a.downloads;
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        return a.price - b.price;
      });
  }, [catalog, selectedCategory, selectedFormat, searchQuery, sortBy]);

  const handleOpenStudio = (item: LibraryItem) => {
    setStudioItem(item);
    setMainView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCart = (item: LibraryItem) => {
    setCart((prev) =>
      prev.some((c) => c.id === item.id)
        ? prev.filter((c) => c.id !== item.id)
        : [...prev, item]
    );
  };

  const handleAddProduct = (newItem: LibraryItem) => {
    setCatalog((prev) => [newItem, ...prev]);
    setSelectedCategory('all');
  };

  const handleDownloadCountIncrement = (item: LibraryItem) => {
    setCatalog((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, downloads: c.downloads + 1 } : c))
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* 상단 네비게이션 헤더 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* 브랜드 로고 */}
          <div
            onClick={() => setMainView('mall')}
            className="flex cursor-pointer items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900">
                ArchiLib <span className="text-blue-600">Mall</span>
              </div>
              <div className="hidden text-[11px] text-slate-500 sm:block">
                CAD · 3D · Revit BIM 도면 라이브러리 플랫폼
              </div>
            </div>
          </div>

          {/* 중앙 뷰 전환 탭 */}
          <nav className="flex items-center rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setMainView('mall')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                mainView === 'mall'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-4 w-4" />
              도면 쇼핑몰
            </button>
            <button
              onClick={() => setMainView('studio')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                mainView === 'studio'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sliders className="h-4 w-4" />
              3D 모델링 · 샘플 작업실
            </button>
          </nav>

          {/* 우측 액션 버튼 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsUploadOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">사양/도면 등록</span>
              <span className="sm:hidden">등록</span>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4 text-blue-600" />
              <span className="hidden md:inline">보관함</span>
              {cart.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[11px] font-bold text-white">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      {mainView === 'mall' ? (
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {/* 히어로 배너 */}
          <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-6 text-white shadow-xl sm:p-8">
            <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-sky-300 ring-1 ring-sky-400/30">
                  <Sparkles className="h-3.5 w-3.5" />
                  CAD · Revit(.rfa) · SketchUp · 3D 파라메트릭 지원
                </div>
                <h1 className="mb-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  창호 · 천장재 · 바닥마감재 도면을 쇼핑하듯 간편하게
                </h1>
                <p className="text-sm leading-relaxed text-slate-300">
                  제품 사양(열관류율, 규격, 마감재)을 확인하고 DWG/RFA/OBJ로 바로 다운로드하세요.
                  웹에서 직접 치수를 조절해 3D 모델링하거나 샘플 공간에 배치해볼 수 있습니다.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2.5">
                <button
                  onClick={() => setMainView('studio')}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-blue-500"
                >
                  <Box className="h-4 w-4" />
                  3D 모델링 스튜디오 열기
                </button>
                <button
                  onClick={() => setIsUploadOpen(true)}
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/20"
                >
                  <PlusCircle className="h-4 w-4" />
                  내 도면 올리기
                </button>
              </div>
            </div>
          </section>

          {/* 검색 및 필터 바 */}
          <section className="mb-6 space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              {/* 카테고리 칩 */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      selectedCategory === cat.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* 검색창 + 포맷 + 정렬 */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:w-64 sm:flex-none">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="창호, 마루, 마이텍스, 모델코드 검색..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <select
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value as FileFormat | 'ALL')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <option value="ALL">모든 포맷</option>
                  <option value="DWG">.DWG (AutoCAD)</option>
                  <option value="RFA">.RFA (Revit)</option>
                  <option value="SKP">.SKP (SketchUp)</option>
                  <option value="OBJ">.OBJ (3D 범용)</option>
                  <option value="GLB">.GLB (Web 3D)</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest' | 'free')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                >
                  <option value="popular">다운로드 인기순</option>
                  <option value="newest">최신 등록순</option>
                  <option value="free">무료 우선</option>
                </select>
              </div>
            </div>
          </section>

          {/* 카탈로그 결과 카운트 */}
          <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
            <span>
              검색된 도면 라이브러리 <strong className="text-slate-900">{filteredCatalog.length}</strong>건
            </span>
          </div>

          {/* 제품 그리드 */}
          {filteredCatalog.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <Search className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-bold text-slate-700">조건에 맞는 도면 라이브러리가 없습니다.</p>
              <p className="mt-1 text-xs text-slate-500">
                검색어를 변경하거나 우측 상단 '사양/도면 등록' 버튼으로 직접 등록해보세요.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredCatalog.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  inCart={cart.some((c) => c.id === item.id)}
                  onSelectDetail={(selected) => setDetailItem(selected)}
                  onOpenStudio={handleOpenStudio}
                  onToggleCart={handleToggleCart}
                />
              ))}
            </div>
          )}
        </main>
      ) : (
        <ModelingStudio
          catalog={catalog}
          selectedItem={studioItem}
          onSelectItem={(item) => setStudioItem(item)}
          onSaveAsNewVariant={(variant) => {
            setCatalog((prev) => [variant, ...prev]);
          }}
        />
      )}

      {/* 모달 & 드로어 */}
      <ProductDetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onOpenStudio={handleOpenStudio}
        onDownloadSuccess={(item) => handleDownloadCountIncrement(item)}
      />

      <UploadAssetModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddProduct={handleAddProduct}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onRemoveItem={(id) => setCart((prev) => prev.filter((i) => i.id !== id))}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}

export default App;
