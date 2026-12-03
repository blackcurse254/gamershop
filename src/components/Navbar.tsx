import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  filterCatalogSuggestions,
  formatJalaliDate,
  formatPersianNumber,
  HeroFocusMode,
  NAV_LINKS,
} from '../hero3d/sceneConfig';

export interface NavbarProps {
  activeFocus: HeroFocusMode;
  onSelectFocus: (mode: HeroFocusMode) => void;
}

type ActivePanel = 'none' | 'search' | 'account' | 'cart' | 'mobile-nav';

export function Navbar({ activeFocus, onSelectFocus }: NavbarProps) {
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = filterCatalogSuggestions(searchQuery);
  const jalaliToday = formatJalaliDate(new Date());

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePanel('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const togglePanel = (panel: ActivePanel) => {
    setActivePanel((prev) => (prev === panel ? 'none' : panel));
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#05070e]/92">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              onSelectFocus('overview');
              setActivePanel('none');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 font-display text-lg font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon
                points="12,2 21,12 12,22 3,12"
                stroke="#22d3ee"
                strokeWidth="2"
                fill="#082f49"
                fillOpacity="0.65"
              />
              <polygon
                points="12,6.5 16.5,12 12,17.5 7.5,12"
                fill="#a78bfa"
              />
            </svg>
            <span>آکسیون</span>
          </a>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="منوی اصلی"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isHighlighted =
                (link.label === 'بازی‌ها' && activeFocus === 'games') ||
                (link.label === 'گیفت کارت' && activeFocus === 'giftcards');

              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (link.focusMode) {
                      onSelectFocus(link.focusMode);
                    }
                  }}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 ${
                    isHighlighted
                      ? 'text-cyan-300'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px bg-cyan-400 transition-opacity duration-150 ${
                      isHighlighted ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Utility Icons (Search, Account, Cart) + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => togglePanel('search')}
              aria-label="جستجو در فروشگاه"
              aria-expanded={activePanel === 'search'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400 cursor-pointer"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => togglePanel('account')}
              aria-label="حساب کاربری"
              aria-expanded={activePanel === 'account'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400 cursor-pointer"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => togglePanel('cart')}
              aria-label={`سبد خرید (${formatPersianNumber(0)} کالا)`}
              aria-expanded={activePanel === 'cart'}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400 cursor-pointer"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">{formatPersianNumber(0)} کالا</span>
            </button>

            <button
              type="button"
              onClick={() => togglePanel('mobile-nav')}
              aria-label="باز کردن منوی ناوبری"
              aria-expanded={activePanel === 'mobile-nav'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 md:hidden cursor-pointer"
            >
              {activePanel === 'mobile-nav' ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      {activePanel === 'search' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="جستجوی محصولات دیجیتال"
          className="fixed inset-x-0 top-16 z-50 border-b border-white/10 bg-[#070b18]/98 px-5 py-6 sm:px-8"
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center gap-3 border-b border-white/15 pb-3">
              <Search className="h-5 w-5 shrink-0 text-cyan-400" aria-hidden="true" />
              <label htmlFor="hero-search-input" className="sr-only">
                جستجوی بازی، گیفت کارت، ارز بازی و اشتراک‌ها
              </label>
              <input
                id="hero-search-input"
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی بازی، گیفت کارت، اشتراک یا کد دیجیتال..."
                className="w-full bg-transparent text-base text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setActivePanel('none')}
                aria-label="بستن جستجو"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="mt-4 divide-y divide-white/[0.06]">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFocus(
                          item.category === 'گیفت کارت' || item.category === 'کد دیجیتال'
                            ? 'giftcards'
                            : 'games',
                        );
                        setActivePanel('none');
                      }}
                      className="flex w-full items-center justify-between gap-4 rounded-md px-2 py-3 text-right transition-colors hover:bg-white/[0.03] cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {item.category} · {item.platform}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-cyan-300">
                        {item.pricingUnit}
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="py-4 text-sm text-slate-400">
                  محصولی با عبارت «{searchQuery}» یافت نشد.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Account Preview Popover (RTL end-aligned on left) */}
      {activePanel === 'account' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="پیش‌نمایش حساب کاربری"
          className="fixed left-5 top-20 z-50 w-[min(350px,calc(100vw-2.5rem))] rounded-xl border border-white/15 bg-[#090e1f] p-5 text-right shadow-2xl sm:left-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                حساب مهمان
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                ورود با شماره موبایل و مدیریت کدهای خریداری‌شده در فاز بعدی فروشگاه اضافه می‌شود.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              aria-label="بستن پنل حساب کاربری"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/10 pt-3 text-xs text-slate-400">
            <span>تاریخ: {jalaliToday}</span>
            <span aria-hidden="true">·</span>
            <span>واحد پول: تومان</span>
          </div>
        </div>
      )}

      {/* Cart & Gateway-Ready Preview Popover (RTL end-aligned on left) */}
      {activePanel === 'cart' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="پیش‌نمایش سبد خرید"
          className="fixed left-5 top-20 z-50 w-[min(370px,calc(100vw-2.5rem))] rounded-xl border border-white/15 bg-[#090e1f] p-5 text-right shadow-2xl sm:left-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                سبد خرید دیجیتال
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                سبد خرید شما در حال حاضر خالی است. برای شروع، بازی‌ها یا گیفت کارت‌ها را بررسی کنید.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              aria-label="بستن پنل سبد خرید"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-slate-400">
            پرداخت ریالی از طریق درگاه‌های معتبر بانکی شتاب در فاز تکمیلی فروشگاه متصل خواهد شد.
          </p>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => {
                onSelectFocus('games');
                setActivePanel('none');
              }}
              className="flex-1 rounded-lg bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-[#050811] transition-colors hover:bg-cyan-300 whitespace-nowrap cursor-pointer"
            >
              مشاهده بازی‌ها
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectFocus('giftcards');
                setActivePanel('none');
              }}
              className="flex-1 rounded-lg border border-white/20 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-violet-400/60 whitespace-nowrap cursor-pointer"
            >
              خرید گیفت کارت
            </button>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {activePanel === 'mobile-nav' && (
        <nav
          aria-label="منوی موبایل"
          className="fixed inset-x-0 top-16 z-50 border-b border-white/10 bg-[#070b18]/98 px-5 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (link.focusMode) {
                      onSelectFocus(link.focusMode);
                    }
                    setActivePanel('none');
                  }}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-200 hover:bg-white/[0.06] hover:text-cyan-300"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
