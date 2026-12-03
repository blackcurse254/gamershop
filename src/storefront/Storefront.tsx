import { useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, ChevronDown, ChevronLeft, CircleHelp, Gamepad2, Headphones, Heart, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, Star, UserRound, X, Zap } from 'lucide-react';
import './storefront.css';

type Page = 'home' | 'catalog' | 'product' | 'cart' | 'checkout' | 'account';
type Category = 'همه' | 'بازی‌ها' | 'گیفت کارت' | 'اشتراک‌ها' | 'ارز و آیتم' | 'کد دیجیتال';
type Product = { id: number; title: string; subtitle: string; category: Category; platform: string; price: number; oldPrice?: number; tag?: string; tone: string; symbol: string };

const products: Product[] = [
  { id: 1, title: 'Elden Ring', subtitle: 'Shadow of the Erdtree Edition', category: 'بازی‌ها', platform: 'Steam', price: 2450000, oldPrice: 2890000, tag: 'پرفروش', tone: 'art-violet', symbol: 'ER' },
  { id: 2, title: 'Cyberpunk 2077', subtitle: 'Ultimate Edition', category: 'بازی‌ها', platform: 'Steam', price: 1980000, tag: 'ویژه', tone: 'art-amber', symbol: '2077' },
  { id: 3, title: 'PlayStation Gift Card', subtitle: 'اعتبار ۵۰ دلاری', category: 'گیفت کارت', platform: 'PlayStation', price: 3750000, tone: 'art-blue', symbol: 'PS' },
  { id: 4, title: 'Xbox Game Pass', subtitle: 'Ultimate · یک ماهه', category: 'اشتراک‌ها', platform: 'Xbox', price: 890000, oldPrice: 1050000, tag: 'پیشنهاد', tone: 'art-green', symbol: 'X' },
  { id: 5, title: 'Minecraft', subtitle: 'Java & Bedrock Edition', category: 'بازی‌ها', platform: 'PC', price: 1320000, tone: 'art-earth', symbol: 'MC' },
  { id: 6, title: 'Apple Gift Card', subtitle: 'اعتبار ۲۵ دلاری', category: 'گیفت کارت', platform: 'Apple', price: 1920000, tone: 'art-rose', symbol: 'A' },
  { id: 7, title: 'Valorant Points', subtitle: 'بسته ۱۷۷۵ پوینت', category: 'ارز و آیتم', platform: 'Riot Games', price: 760000, tone: 'art-red', symbol: 'VP' },
  { id: 8, title: 'Google Play', subtitle: 'اعتبار ۱۵ دلاری', category: 'کد دیجیتال', platform: 'Google Play', price: 1180000, tone: 'art-cyan', symbol: 'GP' },
];
const categories: { title: Category; detail: string; tone: string; mark: string }[] = [
  { title: 'بازی‌ها', detail: 'نسخه‌های دیجیتال محبوب', tone: 'cat-lime', mark: '01' },
  { title: 'گیفت کارت', detail: 'اعتبار پلتفرم‌های جهانی', tone: 'cat-lilac', mark: '02' },
  { title: 'اشتراک‌ها', detail: 'سرویس‌های بازی و سرگرمی', tone: 'cat-orange', mark: '03' },
  { title: 'ارز و آیتم', detail: 'محتوای درون بازی', tone: 'cat-blue', mark: '04' },
];
const toman = (n: number) => new Intl.NumberFormat('fa-IR').format(n) + ' تومان';

function ProductArtwork({ product, large = false }: { product: Product; large?: boolean }) {
  return <div className={'product-art ' + product.tone + (large ? ' product-art-large' : '')}>
    <div className="art-grain" /><span className="art-orbit art-orbit-one" /><span className="art-orbit art-orbit-two" />
    <span className="art-symbol">{product.symbol}</span><span className="art-platform">{product.platform}</span>
    <span className="art-corner">AX / {String(product.id).padStart(2, '0')}</span>
  </div>;
}
function ProductCard({ product, onOpen, onAdd }: { product: Product; onOpen: (p: Product) => void; onAdd: (p: Product) => void }) {
  return <article className="product-card">
    <button className="art-button" onClick={() => onOpen(product)} aria-label={'مشاهده ' + product.title}>
      <ProductArtwork product={product} />{product.tag && <span className="product-tag">{product.tag}</span>}<span className="art-open"><ArrowLeft size={17} /></span>
    </button>
    <div className="product-card-copy"><div className="product-meta"><span>{product.platform}</span><i /> <span>{product.category}</span></div>
      <button className="product-title" onClick={() => onOpen(product)}>{product.title}</button><p className="product-subtitle">{product.subtitle}</p>
      <div className="product-card-bottom"><div className="price-stack">{product.oldPrice && <del>{toman(product.oldPrice)}</del>}<strong>{toman(product.price)}</strong></div>
        <button className="add-icon" onClick={() => onAdd(product)} aria-label="افزودن به سبد خرید"><Plus size={18} /></button></div>
    </div>
  </article>;
}

export default function Storefront() {
  const [page, setPage] = useState<Page>('home');
  const [category, setCategory] = useState<Category>('همه');
  const [selected, setSelected] = useState<Product>(products[0]);
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');
  const [sort, setSort] = useState('پیشنهادی');
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const visibleProducts = useMemo(() => {
    let list = products.filter(p => (category === 'همه' || p.category === category) && (p.title + p.subtitle + p.platform).toLowerCase().includes(query.toLowerCase()));
    if (sort === 'ارزان‌ترین') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'گران‌ترین') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [category, query, sort]);
  const go = (next: Page) => { setPage(next); setSearchOpen(false); setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openProduct = (p: Product) => { setSelected(p); go('product'); };
  const addToCart = (p: Product) => {
    setCart(current => { const found = current.find(item => item.product.id === p.id); return found ? current.map(item => item.product.id === p.id ? { ...item, qty: item.qty + 1 } : item) : [...current, { product: p, qty: 1 }]; });
    setNotice(p.title + ' به سبد خرید اضافه شد');
    window.setTimeout(() => setNotice(''), 2600);
  };
  const changeQty = (id: number, delta: number) => setCart(current => current.map(item => item.product.id === id ? { ...item, qty: item.qty + delta } : item).filter(item => item.qty > 0));
  const nav = <>
    <button className={page === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => go('home')}>خانه</button>
    <button className={page === 'catalog' ? 'nav-link active' : 'nav-link'} onClick={() => { setCategory('همه'); go('catalog'); }}>فروشگاه</button>
    <button className="nav-link" onClick={() => { setCategory('بازی‌ها'); go('catalog'); }}>بازی‌ها</button>
    <button className="nav-link" onClick={() => { setCategory('گیفت کارت'); go('catalog'); }}>گیفت کارت</button>
    <button className="nav-link" onClick={() => { setCategory('اشتراک‌ها'); go('catalog'); }}>اشتراک‌ها</button>
  </>;

  return <div className="axion-shell" dir="rtl">
    <div className="announcement"><span className="announcement-mark"><Zap size={13} /></span><span>فروشگاه دیجیتال AXION</span><i /><span>تجربه‌ای تازه برای دنیای بازی</span><button onClick={() => go('catalog')}>مشاهده محصولات <ArrowLeft size={13} /></button></div>
    <header className="site-header"><div className="header-inner">
      <button className="brand-lockup" onClick={() => go('home')} aria-label="صفحه اصلی آکسیون"><span className="brand-symbol"><span /><span /><span /></span><span className="brand-type"><b>AXION</b><small>DIGITAL PLAYGROUND</small></span></button>
      <nav className="desktop-nav">{nav}</nav>
      <div className="header-actions">
        <button className="header-icon" onClick={() => setSearchOpen(!searchOpen)} aria-label="جستجو"><Search size={19} /></button>
        <button className="header-icon" onClick={() => go('account')} aria-label="حساب کاربری"><UserRound size={19} /></button>
        <button className="cart-trigger" onClick={() => go('cart')}><ShoppingBag size={17} /><span>سبد خرید</span><b>{count.toLocaleString('fa-IR')}</b></button>
        <button className="mobile-menu-trigger" onClick={() => setMobileMenu(!mobileMenu)} aria-label="منو">{mobileMenu ? <X /> : <Menu />}</button>
      </div>
    </div>
    {searchOpen && <div className="search-panel"><Search size={18} /><input autoFocus value={query} onChange={e => { setQuery(e.target.value); setPage('catalog'); }} placeholder="نام بازی، پلتفرم یا محصول را جستجو کن..." /><button onClick={() => { setCategory('همه'); go('catalog'); }}>جستجو <ArrowLeft size={15} /></button><button className="search-close" onClick={() => setSearchOpen(false)} aria-label="بستن"><X size={17} /></button></div>}
    {mobileMenu && <div className="mobile-nav">{nav}<button className="nav-link" onClick={() => go('account')}>حساب کاربری</button></div>}
    </header>

    {page === 'home' && <>
      <main>
        <section className="hero-section"><div className="hero-backdrop"><div className="hero-grid" /><div className="hero-disc disc-a" /><div className="hero-disc disc-b" /><div className="hero-disc disc-c" /></div>
          <div className="hero-inner"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> بازی، فراتر از انتظار <span className="eyebrow-index">01 / 04</span></div>
            <h1>دنیای بازی،<br /><em>بدون مرز.</em></h1><p>از بازی‌های محبوب تا گیفت‌کارت و اشتراک‌های دیجیتال؛ انتخابت را پیدا کن و دنیای تازه‌ای را شروع کن.</p>
            <div className="hero-actions"><button className="btn-primary" onClick={() => go('catalog')}>ورود به فروشگاه <ArrowLeft size={18} /></button><button className="btn-quiet" onClick={() => { setCategory('بازی‌ها'); go('catalog'); }}>کشف بازی‌ها <span>↙</span></button></div>
            <div className="hero-proof"><span><ShieldCheck size={16} /> خرید با اطمینان</span><span><Headphones size={16} /> همراهی و پشتیبانی</span></div>
          </div>
          <div className="hero-visual"><div className="hero-visual-top"><span>AXION / 2026</span><span>PLAY DIFFERENT</span></div><div className="hero-visual-main"><div className="hero-ring ring-one" /><div className="hero-ring ring-two" /><div className="hero-core"><Gamepad2 strokeWidth={1.1} /></div><div className="hero-float float-one">LEVEL<br /><b>UP</b></div><div className="hero-float float-two">GAME<br /><b>ON</b></div><span className="hero-cross cross-one">✳</span><span className="hero-cross cross-two">✳</span></div><div className="hero-visual-bottom"><span>YOUR NEXT<br />ADVENTURE</span><b>AX<span>•</span>001</b></div></div></div>
          <div className="hero-bottomline"><span>SCROLL TO EXPLORE</span><span className="scroll-track"><i /></span><span>01 — 06</span></div>
        </section>
        <section className="trust-strip"><div><ShieldCheck /><span><b>انتخاب مطمئن</b><small>اطلاعات شفاف محصول</small></span></div><div><Zap /><span><b>تجربه ساده</b><small>فرآیند خرید روان</small></span></div><div><Headphones /><span><b>پشتیبانی همراه</b><small>در کنار کاربران</small></span></div><div><BadgeCheck /><span><b>تنوع دیجیتال</b><small>همه‌چیز در یک مقصد</small></span></div></section>
        <section className="section-block category-section"><div className="section-heading"><div><span className="section-kicker">01 — BROWSE BY TYPE</span><h2>از کجا شروع می‌کنی؟</h2><p>مسیرت را انتخاب کن؛ بقیه‌اش با تو.</p></div><button className="text-link" onClick={() => go('catalog')}>همه دسته‌بندی‌ها <ArrowLeft size={16} /></button></div>
          <div className="category-grid">{categories.map((c, i) => <button key={c.title} className={'category-tile ' + c.tone} onClick={() => { setCategory(c.title); go('catalog'); }}><span className="category-number">{c.mark}</span><span className="category-art"><span>{['✳','◈','⌁','✦'][i]}</span></span><span className="category-info"><b>{c.title}</b><small>{c.detail}</small></span><span className="category-arrow"><ArrowLeft size={18} /></span></button>)}</div>
        </section>
        <section className="featured-section"><div className="section-block"><div className="section-heading"><div><span className="section-kicker">02 — THE SHORTLIST</span><h2>انتخاب‌های این هفته</h2><p>محصولاتی برای شروع یک تجربه تازه.</p></div><button className="text-link" onClick={() => go('catalog')}>مشاهده همه محصولات <ArrowLeft size={16} /></button></div><div className="product-grid">{products.slice(0, 4).map(p => <ProductCard key={p.id} product={p} onOpen={openProduct} onAdd={addToCart} />)}</div></div></section>
        <section className="editorial-banner"><div className="editorial-art"><span className="editorial-star">✳</span><span className="editorial-code">AX / SELECTED</span><div className="editorial-ring" /></div><div className="editorial-copy"><span className="section-kicker">03 — MADE FOR PLAYERS</span><h2>انتخاب خوب،<br /><em>شروع یک ماجرای خوب.</em></h2><p>در AXION قرار است محصولات دیجیتال را با اطلاعات روشن، دسته‌بندی دقیق و تجربه‌ای راحت پیدا کنی.</p><button className="btn-dark" onClick={() => go('catalog')}>گشت‌وگذار در فروشگاه <ArrowLeft size={17} /></button></div></section>
      </main><Footer go={go} />
    </>}

    {page === 'catalog' && <><main className="inner-page"><div className="page-intro"><div><span className="section-kicker">AXION / CATALOG</span><h1>فروشگاه <em>دیجیتال</em></h1><p>محصول موردنظرت را از میان دسته‌بندی‌ها پیدا کن.</p></div><div className="catalog-count"><b>{visibleProducts.length.toLocaleString('fa-IR')}</b><span>محصول نمایشی</span></div></div>
      <div className="catalog-toolbar"><div className="filter-pills">{(['همه','بازی‌ها','گیفت کارت','اشتراک‌ها','ارز و آیتم','کد دیجیتال'] as Category[]).map(c => <button key={c} className={category === c ? 'filter-pill selected' : 'filter-pill'} onClick={() => setCategory(c)}>{c}</button>)}</div><label className="sort-select">مرتب‌سازی <select value={sort} onChange={e => setSort(e.target.value)}><option>پیشنهادی</option><option>ارزان‌ترین</option><option>گران‌ترین</option></select><ChevronDown size={15} /></label></div>
      <div className="catalog-search"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="جستجو در محصولات..." />{query && <button onClick={() => setQuery('')}><X size={15} /></button>}</div>
      {visibleProducts.length ? <div className="product-grid catalog-grid">{visibleProducts.map(p => <ProductCard key={p.id} product={p} onOpen={openProduct} onAdd={addToCart} />)}</div> : <div className="empty-state"><Search size={30} /><h3>محصولی پیدا نشد</h3><p>عبارت جستجو یا فیلتر دسته‌بندی را تغییر بده.</p><button className="btn-primary" onClick={() => { setQuery(''); setCategory('همه'); }}>پاک‌کردن فیلترها</button></div>}
    </main><Footer go={go} /></>}

    {page === 'product' && <><main className="inner-page"><div className="breadcrumbs"><button onClick={() => go('home')}>خانه</button><ChevronLeft size={14} /><button onClick={() => go('catalog')}>فروشگاه</button><ChevronLeft size={14} /><span>{selected.title}</span></div>
      <div className="product-detail"><div className="detail-art-wrap"><ProductArtwork product={selected} large /><span className="detail-art-caption">AXION / DIGITAL GOODS</span></div><div className="detail-copy"><span className="section-kicker">{selected.platform} / {selected.category}</span><h1>{selected.title}</h1><p className="detail-subtitle">{selected.subtitle}</p><div className="detail-rating"><span><Star size={15} fill="currentColor" /> انتخاب کاربران</span><i /><span>اطلاعات محصول</span></div><p className="detail-description">این صفحه برای نمایش مشخصات، شرایط استفاده و جزئیات محصول طراحی شده است. اطلاعات نهایی هر محصول پس از تکمیل کاتالوگ توسط مدیر فروشگاه ثبت خواهد شد.</p>
        <div className="detail-specs"><div><small>پلتفرم</small><b>{selected.platform}</b></div><div><small>دسته‌بندی</small><b>{selected.category}</b></div><div><small>نوع محصول</small><b>دیجیتال</b></div></div>
        <div className="detail-buy"><div className="price-stack">{selected.oldPrice && <del>{toman(selected.oldPrice)}</del>}<strong>{toman(selected.price)}</strong></div><button className="btn-primary" onClick={() => addToCart(selected)}>افزودن به سبد خرید <ShoppingBag size={17} /></button></div><div className="detail-note"><ShieldCheck size={17} /><span>جزئیات تحویل و شرایط استفاده پیش از فعال‌سازی نهایی تکمیل می‌شود.</span></div></div></div>
      <section className="related-section"><div className="section-heading"><div><span className="section-kicker">YOU MAY ALSO LIKE</span><h2>شاید این‌ها را هم بپسندی</h2></div><button className="text-link" onClick={() => go('catalog')}>همه محصولات <ArrowLeft size={16} /></button></div><div className="product-grid">{products.filter(p => p.id !== selected.id).slice(0, 4).map(p => <ProductCard key={p.id} product={p} onOpen={openProduct} onAdd={addToCart} />)}</div></section>
    </main><Footer go={go} /></>}

    {page === 'cart' && <><main className="inner-page"><div className="page-intro"><div><span className="section-kicker">AXION / YOUR BAG</span><h1>سبد <em>خرید</em></h1><p>انتخاب‌هایت را مرور کن.</p></div><div className="catalog-count"><b>{count.toLocaleString('fa-IR')}</b><span>قلم در سبد</span></div></div>
      {cart.length ? <div className="cart-layout"><div className="cart-items">{cart.map(item => <div className="cart-item" key={item.product.id}><div className="cart-thumb"><ProductArtwork product={item.product} /></div><div className="cart-item-info"><span>{item.product.platform} · {item.product.category}</span><b>{item.product.title}</b><small>{item.product.subtitle}</small><button onClick={() => changeQty(item.product.id, -item.qty)}>حذف از سبد</button></div><div className="qty-control"><button onClick={() => changeQty(item.product.id, -1)} aria-label="کم کردن"><Minus size={14} /></button><b>{item.qty.toLocaleString('fa-IR')}</b><button onClick={() => changeQty(item.product.id, 1)} aria-label="زیاد کردن"><Plus size={14} /></button></div><strong className="cart-line-price">{toman(item.product.price * item.qty)}</strong></div>)}</div>
        <aside className="order-summary"><span className="section-kicker">ORDER SUMMARY</span><h3>خلاصه سفارش</h3><div><span>جمع محصولات</span><b>{toman(total)}</b></div><div><span>هزینه خدمات</span><b>محاسبه در مرحله بعد</b></div><div className="summary-total"><span>مبلغ کل</span><strong>{toman(total)}</strong></div><button className="btn-primary full-btn" onClick={() => go('checkout')}>ادامه و ثبت اطلاعات <ArrowLeft size={17} /></button><button className="back-link" onClick={() => go('catalog')}>بازگشت به فروشگاه</button><p className="summary-disclaimer">این نسخه نمایشی است؛ پرداخت واقعی در این مرحله انجام نمی‌شود.</p></aside>
      </div> : <div className="empty-state"><div className="empty-bag"><ShoppingBag size={32} /></div><h3>سبدت هنوز خالی است</h3><p>چند محصول جذاب پیدا کن و به سبدت اضافه کن.</p><button className="btn-primary" onClick={() => go('catalog')}>رفتن به فروشگاه <ArrowLeft size={17} /></button></div>}
    </main><Footer go={go} /></>}

    {page === 'checkout' && <><main className="inner-page"><div className="page-intro"><div><span className="section-kicker">AXION / CHECKOUT</span><h1>تکمیل <em>سفارش</em></h1><p>اطلاعات نمایشی سفارش را وارد کن.</p></div></div><div className="checkout-layout"><form className="checkout-form" onSubmit={e => { e.preventDefault(); setNotice('این فرم نمایشی است و هنوز سفارش یا پرداخت واقعی ثبت نمی‌کند.'); }}><span className="section-kicker">01 — CUSTOMER DETAILS</span><h2>اطلاعات خریدار</h2><div className="form-grid"><label>نام و نام خانوادگی<input required placeholder="نام شما" /></label><label>شماره موبایل<input required inputMode="tel" placeholder="09xxxxxxxxx" /></label><label className="wide-field">ایمیل (اختیاری)<input type="email" placeholder="name@example.com" /></label></div><div className="checkout-info"><CircleHelp size={18} /><p>این بخش صرفاً قالب ظاهری تسویه‌حساب است. اتصال پرداخت و ثبت سفارش را بعداً اضافه کن.</p></div><button className="btn-primary" type="submit">بررسی اطلاعات <ArrowLeft size={17} /></button></form>
      <aside className="order-summary"><span className="section-kicker">YOUR ORDER</span><h3>سفارش تو</h3>{cart.map(item => <div className="summary-product" key={item.product.id}><span>{item.product.title} × {item.qty.toLocaleString('fa-IR')}</span><b>{toman(item.product.price * item.qty)}</b></div>)}<div className="summary-total"><span>مبلغ کل</span><strong>{toman(total)}</strong></div><p className="summary-disclaimer">پرداخت آنلاین هنوز متصل نشده است.</p></aside></div></main><Footer go={go} /></>}

    {page === 'account' && <><main className="inner-page account-page"><div className="account-card"><div className="account-emblem"><UserRound size={28} /></div><span className="section-kicker">AXION / PLAYER ACCOUNT</span><h1>خوش برگشتی،<br /><em>بازیکن.</em></h1><p>برای دسترسی به سفارش‌ها و اطلاعات حساب، وارد شو.</p><form onSubmit={e => { e.preventDefault(); setNotice('ورود کاربری در نسخه نمایشی فعال نیست.'); }}><label>شماره موبایل<input required inputMode="tel" placeholder="09xxxxxxxxx" /></label><button className="btn-primary full-btn" type="submit">ادامه <ArrowLeft size={17} /></button></form><div className="account-foot"><ShieldCheck size={16} /> ورود امن در نسخه نهایی پیاده‌سازی خواهد شد.</div></div></main><Footer go={go} /></>}

    {notice && <div className="toast"><span className="toast-mark"><BadgeCheck size={17} /></span>{notice}<button onClick={() => setNotice('')} aria-label="بستن"><X size={15} /></button></div>}
  </div>;
}

function Footer({ go }: { go: (page: Page) => void }) {
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><div className="brand-lockup"><span className="brand-symbol"><span /><span /><span /></span><span className="brand-type"><b>AXION</b><small>DIGITAL PLAYGROUND</small></span></div><p>یک مقصد برای کشف بازی‌ها و محصولات دیجیتال؛ با تجربه‌ای ساده، روشن و متفاوت.</p><span className="footer-motto">PLAY YOUR WAY. <i>— AXION</i></span></div>
    <div className="footer-col"><b>دسترسی سریع</b><button onClick={() => go('home')}>صفحه اصلی</button><button onClick={() => go('catalog')}>فروشگاه</button><button onClick={() => go('cart')}>سبد خرید</button></div>
    <div className="footer-col"><b>دسته‌بندی‌ها</b><button onClick={() => go('catalog')}>بازی‌های دیجیتال</button><button onClick={() => go('catalog')}>گیفت کارت</button><button onClick={() => go('catalog')}>اشتراک‌ها</button></div>
    <div className="footer-col footer-help"><b>راهنمای خرید</b><span>اطلاعات شرایط خرید، تحویل و پشتیبانی در نسخه نهایی تکمیل می‌شود.</span><button onClick={() => go('account')}>حساب کاربری <ArrowLeft size={14} /></button></div>
  </div><div className="footer-bottom"><span>© 2026 AXION. ALL RIGHTS RESERVED.</span><span>طراحی‌شده برای تجربه‌ای بهتر در دنیای دیجیتال</span><span>FA / IR</span></div></footer>;
}
