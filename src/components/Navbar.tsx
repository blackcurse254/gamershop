import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  filterCatalogSuggestions,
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
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-[0.14em] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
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
            <span>AXION</span>
          </a>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isHighlighted =
                (link.label === 'Games' && activeFocus === 'games') ||
                (link.label === 'Gift Cards' && activeFocus === 'giftcards');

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
              aria-label="Search catalog"
              aria-expanded={activePanel === 'search'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => togglePanel('account')}
              aria-label="Account menu"
              aria-expanded={activePanel === 'account'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => togglePanel('cart')}
              aria-label="Shopping cart (0 items)"
              aria-expanded={activePanel === 'cart'}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">0 items</span>
            </button>

            <button
              type="button"
              onClick={() => togglePanel('mobile-nav')}
              aria-label="Toggle navigation menu"
              aria-expanded={activePanel === 'mobile-nav'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 md:hidden"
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
          aria-label="Search digital catalog"
          className="fixed inset-x-0 top-16 z-50 border-b border-white/10 bg-[#070b18]/98 px-5 py-6 sm:px-8"
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center gap-3 border-b border-white/15 pb-3">
              <Search className="h-5 w-5 shrink-0 text-cyan-400" aria-hidden="true" />
              <label htmlFor="hero-search-input" className="sr-only">
                Search games, gift cards, and expansions
              </label>
              <input
                id="hero-search-input"
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search games, gift cards, or expansions..."
                className="w-full bg-transparent text-base text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setActivePanel('none')}
                aria-label="Close search"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.06] hover:text-white"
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
                        onSelectFocus(item.category === 'Gift Card' ? 'giftcards' : 'games');
                        setActivePanel('none');
                      }}
                      className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-white/[0.03] px-2 rounded-md"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{item.title}</p>
                        <p className="text-xs text-slate-400">
                          {item.category} · {item.platform}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-cyan-300">
                        {item.price}
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="py-4 text-sm text-slate-400">
                  No matching digital titles found for &ldquo;{searchQuery}&rdquo;.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Account Preview Popover */}
      {activePanel === 'account' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Account preview"
          className="fixed right-5 top-20 z-50 w-[min(340px,calc(100vw-2.5rem))] rounded-xl border border-white/15 bg-[#090e1f] p-5 shadow-2xl sm:right-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Guest Session
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Sign-in and key library management arrive in the store catalog phase.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              aria-label="Close account panel"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-400">
            Region: Global · Currency: USD
          </div>
        </div>
      )}

      {/* Cart Preview Popover */}
      {activePanel === 'cart' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart preview"
          className="fixed right-5 top-20 z-50 w-[min(360px,calc(100vw-2.5rem))] rounded-xl border border-white/15 bg-[#090e1f] p-5 shadow-2xl sm:right-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Digital Bag
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Your bag is currently empty. Browse games or gift cards to begin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              aria-label="Close cart panel"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={() => {
                onSelectFocus('games');
                setActivePanel('none');
              }}
              className="flex-1 rounded-lg bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-[#050811] transition-colors hover:bg-cyan-300 whitespace-nowrap"
            >
              Explore Games
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectFocus('giftcards');
                setActivePanel('none');
              }}
              className="flex-1 rounded-lg border border-white/20 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-violet-400/60 whitespace-nowrap"
            >
              Gift Cards
            </button>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {activePanel === 'mobile-nav' && (
        <nav
          aria-label="Mobile navigation"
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
