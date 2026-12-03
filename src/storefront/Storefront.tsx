import { ReactNode, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Headphones,
  KeyRound,
  Layers3,
  LogOut,
  Menu,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
  Zap,
} from 'lucide-react';
import './storefront.css';
import { HeroSection } from '../components/HeroSection';
import { CardFinish, Product3DViewer } from '../hero3d/Product3DViewer';
import { HeroFocusMode, PersianCategory } from '../hero3d/sceneConfig';

type Page = 'home' | 'catalog' | 'product' | 'cart' | 'checkout' | 'account';
type Category = 'همه' | PersianCategory;

interface ProductVariant {
  id: string;
  label: string;
  price: number;
  oldPrice?: number;
  delivery: string;
}

interface Product {
  id: number;
  title: string;
  subtitle: string;
  category: PersianCategory;
  platform: string;
  symbol: string;
  serialCode: string;
  warranty: string;
  description: string;
  highlights: string[];
  badge?: string;
  variants: ProductVariant[];
}

interface CartItem {
  product: Product;
  variant: ProductVariant;
  qty: number;
}

interface OrderRecord {
  id: string;
  date: string;
  customerName: string;
  phone: string;
  gameAccountNote: string;
  total: number;
  items: { title: string; variantLabel: string; qty: number; price: number }[];
}

const PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'PlayStation Plus Extra',
    subtitle: 'دسترسی به صدها بازی PS4 و PS5 با اکانت قانونی',
    category: 'اشتراک گیمینگ',
    platform: 'PlayStation',
    symbol: 'PS+',
    serialCode: 'AX-9402-PLUS',
    warranty: 'گارانتی مادام‌العمر قانونی',
    badge: 'پرفروش',
    description:
      'اشتراک رسمی PlayStation Plus Extra با قابلیت دانلود مستقیم از استور سونی، بازی آنلاین و دسترسی به کاتالوگ بازی‌های منتخب با فاکتور خرید معتبر.',
    highlights: [
      'فعال‌سازی روی اکانت شخصی یا تحویل اکانت اختصاصی',
      'پشتیبانی کامل از تروفی‌ها و ذخیره ابری',
      'ضمانت بازگشت وجه در تمام طول دوره اشتراک',
    ],
    variants: [
      { id: '3m', label: 'اشتراک ۳ ماهه قانونی', price: 1850000, oldPrice: 2150000, delivery: 'تحویل ۱۵ دقیقه‌ای' },
      { id: '12m-c2', label: 'اشتراک ۱۲ ماهه · ظرفیت ۲', price: 4650000, oldPrice: 5200000, delivery: 'تحویل ۱۵ دقیقه‌ای' },
      { id: '12m-c3', label: 'اشتراک ۱۲ ماهه · ظرفیت ۳', price: 3250000, delivery: 'تحویل ۱۵ دقیقه‌ای' },
    ],
  },
  {
    id: 2,
    title: 'Xbox Game Pass Ultimate',
    subtitle: 'فعال‌سازی رسمی روی اکانت شخصی Xbox و PC',
    category: 'اشتراک گیمینگ',
    platform: 'Xbox & PC',
    symbol: 'GP',
    serialCode: 'AX-7740-XGPU',
    warranty: 'گارانتی کامل دوره اشتراک',
    badge: 'پیشنهاد ویژه',
    description:
      'دسترسی نامحدود به کتابخانه بازی‌های Xbox، EA Play و عرضه‌های روز اول مایکروسافت روی کنسول و ویندوز بدون محدودیت.',
    highlights: [
      'فعال‌سازی امن مستقیماً روی اکانت شخصی شما',
      'شامل اشتراک EA Play و قابلیت بازی آنلاین',
      'امکان تمدید مداوم روی همان پروفایل قبلی',
    ],
    variants: [
      { id: '1m', label: 'اشتراک ۱ ماهه روی اکانت شخصی', price: 790000, oldPrice: 920000, delivery: 'تحویل ۲۰ دقیقه‌ای' },
      { id: '3m', label: 'اشتراک ۳ ماهه روی اکانت شخصی', price: 2190000, oldPrice: 2490000, delivery: 'تحویل ۲۰ دقیقه‌ای' },
      { id: '12m', label: 'اشتراک ۱۲ ماهه قانونی', price: 6950000, delivery: 'تحویل ۳۰ دقیقه‌ای' },
    ],
  },
  {
    id: 3,
    title: 'اکانت قانونی EA Sports FC 25',
    subtitle: 'نسخه کامل PS4 و PS5 با قابلیت فروش مجدد',
    category: 'اکانت قانونی',
    platform: 'PS4 / PS5',
    symbol: 'FC25',
    serialCode: 'AX-3180-FC25',
    warranty: 'گارانتی دائمی و فاکتور سونی',
    badge: 'محبوب',
    description:
      'اکانت قانونی خریداری‌شده با کارت بانکی معتبر بین‌المللی و بدون ریسک بن شدن کنسول، همراه با امکان تغییر رمز و انتقال ظرفیت.',
    highlights: [
      'خریداری‌شده با گیفت‌کارت رسمی استور پلی‌استیشن',
      'قابل استفاده روی اکانت شخصی در ظرفیت ۲',
      'امکان فروش مجدد یا تعویض از طریق پنل آکسیون',
    ],
    variants: [
      { id: 'cap2', label: 'ظرفیت ۲ (آنلاین و آفلاین روی اکانت شخصی)', price: 2890000, oldPrice: 3250000, delivery: 'تحویل آنی' },
      { id: 'cap3', label: 'ظرفیت ۳ (آنلاین روی اکانت بازی)', price: 1790000, delivery: 'تحویل آنی' },
      { id: 'full', label: 'اکانت کامل با ایمیل اختصاصی', price: 4350000, delivery: 'تحویل ۱۵ دقیقه‌ای' },
    ],
  },
  {
    id: 4,
    title: 'تغییر ریجن امن اکانت Steam',
    subtitle: 'تغییر به ریجن اوکراین یا قزاقستان با کارت بانکی واقعی',
    category: 'خدمات بازی',
    platform: 'Steam',
    symbol: 'STM',
    serialCode: 'AX-5021-REGN',
    warranty: 'تضمین عدم برگشت ریجن',
    badge: 'تضمین امنیت',
    description:
      'تغییر ریجن اکانت شخصی استیم توسط تیم فنی با استفاده از آی‌پی اختصاصی و پرداخت واقعی بانکی جهت کاهش چشمگیر هزینه خرید بازی‌ها.',
    highlights: [
      'استفاده از کارت بانکی معتبر هر کشور (بدون روش‌های پرخطر)',
      'حفظ کامل لیست بازی‌ها، آیتم‌ها و لول اکانت',
      'مشاوره رایگان برای حفظ امنیت ریجن پس از تغییر',
    ],
    variants: [
      { id: 'ua', label: 'تغییر ریجن اوکراین (UAH)', price: 490000, oldPrice: 590000, delivery: 'انجام در ۳۰ دقیقه' },
      { id: 'kz', label: 'تغییر ریجن قزاقستان (KZT)', price: 540000, delivery: 'انجام در ۳۰ دقیقه' },
      { id: 'tr', label: 'ساخت اکانت خام ریجن دلخواه + وریفای', price: 290000, delivery: 'انجام در ۱۵ دقیقه' },
    ],
  },
  {
    id: 5,
    title: 'اکانت قانونی GTA V & Online',
    subtitle: 'نسخه نسل نهمی و PC همراه با دسترسی آنلاین',
    category: 'اکانت قانونی',
    platform: 'PS5 / PC',
    symbol: 'GTA',
    serialCode: 'AX-6412-GTAV',
    warranty: 'گارانتی دائمی اصالت',
    description:
      'نسخه رسمی Grand Theft Auto V همراه با بخش آنلاین و آپدیت‌های نسل نهم با ضمانت کامل عدم قفل شدن ظرفیت.',
    highlights: [
      'شامل بخش داستانی و GTA Online بدون محدودیت',
      'ارسال راهنمای گام‌به‌گام فعال‌سازی ایمن روی کنسول',
      'پشتیبانی فنی در تمام روزهای هفته',
    ],
    variants: [
      { id: 'ps5-c2', label: 'ظرفیت ۲ پلی‌استیشن ۵', price: 1180000, oldPrice: 1380000, delivery: 'تحویل آنی' },
      { id: 'ps5-c3', label: 'ظرفیت ۳ پلی‌استیشن ۵', price: 790000, delivery: 'تحویل آنی' },
      { id: 'steam-full', label: 'اکانت کامل Steam با ایمیل اول', price: 1490000, delivery: 'تحویل ۱۵ دقیقه‌ای' },
    ],
  },
  {
    id: 6,
    title: 'شارژ مستقیم Valorant Points',
    subtitle: 'واریز آنی VP روی ریجن اروپا و ترکیه با آیدی رایت',
    category: 'خدمات بازی',
    platform: 'Riot Games',
    symbol: 'VP',
    serialCode: 'AX-8820-VALO',
    warranty: 'رسید رسمی Riot Games',
    description:
      'شارژ قانونی ولورانت پوینت بدون نیاز به لاگین یا با ورود امن جهت خرید اسکین‌های بتل‌پس و باندل‌های روز.',
    highlights: [
      'عدم نیاز به تغییر رمز پس از تحویل',
      'پشتیبانی از اکانت‌های ریجن اروپا و ترکیه',
      'انجام سریع هم‌زمان با تایید سفارش',
    ],
    variants: [
      { id: 'vp-1775', label: 'بسته ۱۷۷۵ پوینت (VP)', price: 960000, delivery: 'انجام در ۱۰ دقیقه' },
      { id: 'vp-3650', label: 'بسته ۳۶۵۰ پوینت (VP)', price: 1890000, oldPrice: 2050000, delivery: 'انجام در ۱۰ دقیقه' },
    ],
  },
  {
    id: 7,
    title: 'اشتراک Discord Nitro Boost',
    subtitle: 'فعال‌سازی قانونی با ۲ بوست سرور و آپلود ۵۰۰ مگابایت',
    category: 'اشتراک گیمینگ',
    platform: 'Discord',
    symbol: 'NTR',
    serialCode: 'AX-4119-NITRO',
    warranty: 'گارانتی کامل مدت اشتراک',
    description:
      'ارتقای رسمی حساب دیسکورد به Nitro Boost شامل استریم 4K، ایموجی‌های متحرک سراسری و ۲ بوست سرور بدون ریسک ریووک.',
    highlights: [
      'پرداخت مستقیم با ویزاکارت شخصی (بدون گیفت‌لینک نامعتبر)',
      'امکان تمدید روی اکانت‌های دارای سابقه نیترو',
      'شامل ۲ عدد Server Boost فعال',
    ],
    variants: [
      { id: '1m-boost', label: 'نیترو بوست ۱ ماهه قانونی', price: 480000, delivery: 'انجام در ۱۵ دقیقه' },
      { id: '12m-boost', label: 'نیترو بوست ۱۲ ماهه قانونی', price: 4350000, oldPrice: 4850000, delivery: 'انجام در ۲۰ دقیقه' },
    ],
  },
  {
    id: 8,
    title: 'شارژ کیف پول و گیفت کارت Steam',
    subtitle: 'کد دیجیتال رسمی با تحویل آنی برای خرید بازی و آیتم',
    category: 'گیفت کارت و شارژ',
    platform: 'Steam / Apple / PSN',
    symbol: 'CARD',
    serialCode: 'AX-2055-WALLET',
    warranty: 'کد اورجینال و تست‌نشده',
    description:
      'کدهای اورجینال شارژ والت استیم و پلتفرم‌های بین‌المللی، آماده فعال‌سازی فوری روی حساب کاربری بدون نیاز به اطلاعات ورود.',
    highlights: [
      'نمایش آنی کد دیجیتال بلافاصله پس از ثبت سفارش',
      'مناسب برای باز کردن محدودیت مارکت استیم',
      'تضمین اصالت و یکتا بودن کد ارسالی',
    ],
    variants: [
      { id: 'usd-20', label: 'گیفت کارت ۲۰ دلاری آمریکا', price: 1580000, delivery: 'تحویل آنی' },
      { id: 'usd-50', label: 'گیفت کارت ۵۰ دلاری آمریکا', price: 3890000, delivery: 'تحویل آنی' },
    ],
  },
];

const CATEGORIES: {
  title: PersianCategory;
  detail: string;
  caption: string;
  focus: HeroFocusMode;
}[] = [
  {
    title: 'اکانت قانونی',
    detail: 'ظرفیت ۲ و ۳ با فاکتور خرید معتبر و گارانتی دائمی',
    caption: 'PS4 · PS5 · Steam',
    focus: 'accounts',
  },
  {
    title: 'اشتراک گیمینگ',
    detail: 'پلی‌استیشن پلاس، گیم‌پس آلتیمیت و دیسکورد نیترو',
    caption: 'Plus · Game Pass · Nitro',
    focus: 'subscriptions',
  },
  {
    title: 'خدمات بازی',
    detail: 'تغییر ریجن امن، شارژ مستقیم پوینت و وریفای اکانت',
    caption: 'Region · Top-Up · Boost',
    focus: 'services',
  },
  {
    title: 'گیفت کارت و شارژ',
    detail: 'شارژ آنی کیف پول استیم، پلی‌استیشن، اپل و گوگل‌پلی',
    caption: 'Global · Instant Code',
    focus: 'overview',
  },
];

const formatToman = (n: number) => `${new Intl.NumberFormat('fa-IR').format(Math.round(n))} تومان`;

function Tilt3DCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 11;
    const rotateX = (0.5 - py) * 11;
    el.style.setProperty('--rx', `${rotateX.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${rotateY.toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-3d-wrap ${className}`}
    >
      <div className="tilt-3d-inner">
        <div className="tilt-3d-sheen" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

function PassCardArtwork({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  return (
    <div className={`pass-art ${compact ? 'pass-art-compact' : ''}`}>
      <div className="pass-art-grid" aria-hidden="true" />
      <div className="pass-art-ring" aria-hidden="true" />
      <div className="pass-art-top">
        <span className="pass-art-brand">AXION</span>
        <span className="pass-art-chip" aria-hidden="true" />
      </div>
      <div className="pass-art-center">
        <span className="pass-art-symbol">{product.symbol}</span>
      </div>
      <div className="pass-art-bottom">
        <span className="pass-art-platform">{product.platform}</span>
        <span className="pass-art-serial">{product.serialCode}</span>
      </div>
    </div>
  );
}

function ProductCard({
  product,
  onOpen,
  onAdd,
}: {
  product: Product;
  onOpen: (p: Product) => void;
  onAdd: (p: Product, v: ProductVariant) => void;
}) {
  const defaultVariant = product.variants[0];
  return (
    <Tilt3DCard className="product-card-shell">
      <article className="product-card">
        <button
          type="button"
          className="art-button"
          onClick={() => onOpen(product)}
          aria-label={`مشاهده ${product.title}`}
        >
          <PassCardArtwork product={product} />
          {product.badge && <span className="product-tag">{product.badge}</span>}
          <span className="art-open" aria-hidden="true">
            <ArrowLeft size={16} />
          </span>
        </button>

        <div className="product-card-copy">
          <div className="product-meta">
            <span>{product.platform}</span>
            <span aria-hidden="true">·</span>
            <span>{product.category}</span>
          </div>

          <button type="button" className="product-title" onClick={() => onOpen(product)}>
            {product.title}
          </button>
          <p className="product-subtitle">{product.subtitle}</p>

          <div className="product-card-bottom">
            <div className="price-stack">
              {defaultVariant.oldPrice && (
                <del className="tabular-nums">{formatToman(defaultVariant.oldPrice)}</del>
              )}
              <strong className="tabular-nums">{formatToman(defaultVariant.price)}</strong>
            </div>

            <button
              type="button"
              className="add-icon"
              onClick={() => onAdd(product, defaultVariant)}
              aria-label={`افزودن ${product.title} به سبد خرید`}
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
      </article>
    </Tilt3DCard>
  );
}

export default function Storefront() {
  const [page, setPage] = useState<Page>('home');
  const [heroFocus, setHeroFocus] = useState<HeroFocusMode>('overview');
  const [category, setCategory] = useState<Category>('همه');
  const [selected, setSelected] = useState<Product>(PRODUCTS[0]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(PRODUCTS[0].variants[0].id);
  const [cardFinish, setCardFinish] = useState<CardFinish>('obsidian');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');
  const [sort, setSort] = useState('پیشنهادی');

  // Interactive Account & Order History state
  const [customerPhone, setCustomerPhone] = useState('');
  const [signedInPhone, setSignedInPhone] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  // Checkout form state
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [checkoutGameId, setCheckoutGameId] = useState('');

  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.variant.price * item.qty, 0);

  const selectedVariant = useMemo(
    () => selected.variants.find((v) => v.id === selectedVariantId) ?? selected.variants[0],
    [selected, selectedVariantId],
  );

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter(
      (p) =>
        (category === 'همه' || p.category === category) &&
        (!q ||
          `${p.title} ${p.subtitle} ${p.platform} ${p.category}`
            .toLowerCase()
            .includes(q)),
    );
    if (sort === 'ارزان‌ترین') {
      list = [...list].sort((a, b) => a.variants[0].price - b.variants[0].price);
    }
    if (sort === 'گران‌ترین') {
      list = [...list].sort((a, b) => b.variants[0].price - a.variants[0].price);
    }
    return list;
  }, [category, query, sort]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? '' : curr));
    }, 3000);
  };

  const go = (next: Page) => {
    setPage(next);
    setSearchOpen(false);
    setMobileMenu(false);
    if (next !== 'checkout') {
      setLatestOrder(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProduct = (p: Product) => {
    setSelected(p);
    setSelectedVariantId(p.variants[0].id);
    go('product');
  };

  const addToCart = (p: Product, variant: ProductVariant) => {
    setCart((current) => {
      const found = current.find(
        (item) => item.product.id === p.id && item.variant.id === variant.id,
      );
      if (found) {
        return current.map((item) =>
          item.product.id === p.id && item.variant.id === variant.id
            ? { ...item, qty: item.qty + 1 }
            : item,
        );
      }
      return [...current, { product: p, variant, qty: 1 }];
    });
    showToast(`${p.title} (${variant.label}) به سبد خرید اضافه شد.`);
  };

  const changeQty = (productId: number, variantId: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.product.id === productId && item.variant.id === variantId
            ? { ...item, qty: item.qty + delta }
            : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length) return;
    const orderNum = `AX-${Math.floor(1000 + Math.random() * 8999)}`;
    const today = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date());

    const newOrder: OrderRecord = {
      id: orderNum,
      date: today,
      customerName: checkoutName.trim(),
      phone: checkoutPhone.trim(),
      gameAccountNote: checkoutGameId.trim() || 'تحویل روی پنل کاربری',
      total,
      items: cart.map((item) => ({
        title: item.product.title,
        variantLabel: item.variant.label,
        qty: item.qty,
        price: item.variant.price * item.qty,
      })),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setLatestOrder(newOrder);
    setSignedInPhone(checkoutPhone.trim());
    setCart([]);
    setCheckoutName('');
    setCheckoutPhone('');
    setCheckoutGameId('');
    showToast(`سفارش ${orderNum} با موفقیت ثبت شد.`);
  };

  const navLinks = (
    <>
      <button
        type="button"
        className={page === 'home' ? 'nav-link active' : 'nav-link'}
        onClick={() => go('home')}
      >
        خانه
      </button>
      <button
        type="button"
        className={page === 'catalog' && category === 'همه' ? 'nav-link active' : 'nav-link'}
        onClick={() => {
          setCategory('همه');
          go('catalog');
        }}
      >
        فروشگاه
      </button>
      <button
        type="button"
        className={
          page === 'catalog' && category === 'اکانت قانونی' ? 'nav-link active' : 'nav-link'
        }
        onClick={() => {
          setCategory('اکانت قانونی');
          go('catalog');
        }}
      >
        اکانت قانونی
      </button>
      <button
        type="button"
        className={
          page === 'catalog' && category === 'اشتراک گیمینگ' ? 'nav-link active' : 'nav-link'
        }
        onClick={() => {
          setCategory('اشتراک گیمینگ');
          go('catalog');
        }}
      >
        اشتراک گیمینگ
      </button>
      <button
        type="button"
        className={
          page === 'catalog' && category === 'خدمات بازی' ? 'nav-link active' : 'nav-link'
        }
        onClick={() => {
          setCategory('خدمات بازی');
          go('catalog');
        }}
      >
        خدمات بازی
      </button>
    </>
  );

  return (
    <div className="axion-shell" dir="rtl">
      {/* Clean 3-Zone Header */}
      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="brand-lockup"
            onClick={() => go('home')}
            aria-label="صفحه اصلی آکسیون"
          >
            <span className="brand-symbol" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="brand-wordmark">آکسیون</span>
          </button>

          <nav className="desktop-nav" aria-label="ناوبری اصلی">
            {navLinks}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="header-icon"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="جستجو در خدمات و اکانت‌ها"
            >
              <Search size={18} />
            </button>

            <button
              type="button"
              className="header-icon"
              onClick={() => go('account')}
              aria-label="حساب کاربری"
            >
              <UserRound size={18} />
            </button>

            <button
              type="button"
              className="cart-trigger"
              onClick={() => go('cart')}
              aria-label={`سبد خرید (${count.toLocaleString('fa-IR')} مورد)`}
            >
              <ShoppingBag size={17} />
              <span>سبد خرید</span>
              <b className="tabular-nums">{count.toLocaleString('fa-IR')}</b>
            </button>

            <button
              type="button"
              className="mobile-menu-trigger"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="منو"
            >
              {mobileMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="search-panel">
            <Search size={18} />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage('catalog');
              }}
              placeholder="نام اکانت، اشتراک پلاس، گیم‌پس یا خدمات بازی..."
            />
            <button
              type="button"
              onClick={() => {
                setCategory('همه');
                go('catalog');
              }}
            >
              جستجو <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              className="search-close"
              onClick={() => setSearchOpen(false)}
              aria-label="بستن جستجو"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {mobileMenu && (
          <div className="mobile-nav">
            {navLinks}
            <button type="button" className="nav-link" onClick={() => go('account')}>
              حساب کاربری
            </button>
          </div>
        )}
      </header>

      {/* HOME PAGE */}
      {page === 'home' && (
        <>
          <main>
            <HeroSection
              focusMode={heroFocus}
              onSelectFocus={setHeroFocus}
              onExploreCatalog={() => {
                setCategory('همه');
                go('catalog');
              }}
            />

            <section className="trust-strip" aria-label="مزایای خدمات آکسیون">
              <div>
                <ShieldCheck size={21} />
                <span>
                  <b>گارانتی دائمی اکانت</b>
                  <small>فاکتور رسمی و امنیت کامل کنسول</small>
                </span>
              </div>
              <div>
                <Zap size={21} />
                <span>
                  <b>تحویل و فعال‌سازی سریع</b>
                  <small>ارسال اطلاعات در ۱۰ تا ۲۰ دقیقه</small>
                </span>
              </div>
              <div>
                <Headphones size={21} />
                <span>
                  <b>پشتیبانی فنی تخصصی</b>
                  <small>همراهی کامل در نصب و تغییر ریجن</small>
                </span>
              </div>
              <div>
                <KeyRound size={21} />
                <span>
                  <b>کارت‌های سه‌بعدی قابل بررسی</b>
                  <small>مشاهده جزئیات هر اشتراک پیش از خرید</small>
                </span>
              </div>
            </section>

            {/* Category Cards with Interactive 3D Tilt */}
            <section id="store-categories" className="section-block category-section">
              <div className="section-heading">
                <div>
                  <h2>دسته‌بندی اکانت‌ها و خدمات</h2>
                  <p>سرویس مورد نظر خود را برای بررسی ظرفیت‌ها و تعرفه‌ها انتخاب کنید.</p>
                </div>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setCategory('همه');
                    go('catalog');
                  }}
                >
                  مشاهده همه محصولات <ArrowLeft size={16} />
                </button>
              </div>

              <div className="category-grid">
                {CATEGORIES.map((c, idx) => (
                  <Tilt3DCard key={c.title} className="category-tile-shell">
                    <button
                      type="button"
                      className="category-tile"
                      onClick={() => {
                        setHeroFocus(c.focus);
                        setCategory(c.title);
                        go('catalog');
                      }}
                    >
                      <div className="category-top">
                        <span className="category-caption">{c.caption}</span>
                        <span className="category-index tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="category-info">
                        <b>{c.title}</b>
                        <small>{c.detail}</small>
                      </div>
                      <span className="category-arrow" aria-hidden="true">
                        <ArrowLeft size={17} />
                      </span>
                    </button>
                  </Tilt3DCard>
                ))}
              </div>
            </section>

            {/* Featured Accounts & Subscriptions */}
            <section className="featured-section">
              <div className="section-block">
                <div className="section-heading">
                  <div>
                    <h2>اکانت‌ها و اشتراک‌های برگزیده</h2>
                    <p>روی هر کارت کلیک کنید تا نسخه سه‌بعدی و ظرفیت‌های مختلف آن را ببینید.</p>
                  </div>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      setCategory('همه');
                      go('catalog');
                    }}
                  >
                    فهرست کامل <ArrowLeft size={16} />
                  </button>
                </div>

                <div className="product-grid">
                  {PRODUCTS.slice(0, 4).map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onOpen={openProduct}
                      onAdd={addToCart}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Luxury Dark 3D Showcase Spotlight */}
            <section className="showcase-banner">
              <div className="showcase-copy">
                <span className="showcase-label">
                  <Layers3 size={15} />
                  <span>نمایشگر سه‌بعدی کارت عضویت</span>
                </span>
                <h2>هر اشتراک و اکانت را پیش از خرید به‌صورت سه‌بعدی بررسی کنید</h2>
                <p>
                  با انتخاب ظرفیت ۲ یا ۳، مدت اشتراک و نوع پلتفرم، مشخصات کامل فعال‌سازی، شرایط گارانتی و پیش‌نمایش کارت سه‌بعدی محصول را در صفحه اختصاصی ببینید.
                </p>
                <div className="showcase-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => openProduct(PRODUCTS[0])}
                  >
                    <span>بازرسی سه‌بعدی PlayStation Plus</span>
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      setCategory('خدمات بازی');
                      go('catalog');
                    }}
                  >
                    سفارش خدمات تغییر ریجن
                  </button>
                </div>
              </div>

              <div className="showcase-3d-stage" aria-hidden="true">
                <div className="showcase-card-stack">
                  <div className="showcase-card-back" />
                  <div className="showcase-card-front">
                    <div className="sc-top">
                      <span>AXION VIP PASS</span>
                      <span className="sc-chip" />
                    </div>
                    <div className="sc-mid">
                      <strong>PS PLUS EXTRA</strong>
                      <small>ظرفیت قانونی · گارانتی مادام‌العمر</small>
                    </div>
                    <div className="sc-bot">
                      <span className="tabular-nums">AX-9402-PLUS</span>
                      <span>OFFICIAL</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </main>
          <Footer go={go} setCategory={setCategory} />
        </>
      )}

      {/* CATALOG PAGE */}
      {page === 'catalog' && (
        <>
          <main className="inner-page">
            <div className="page-intro">
              <div>
                <h1>کاتالوگ اکانت و خدمات گیمینگ</h1>
                <p>انتخاب بر اساس پلتفرم، ظرفیت اکانت، اشتراک و خدمات تغییر ریجن یا شارژ مستقیم.</p>
              </div>
              <div className="catalog-count">
                <b className="tabular-nums">{visibleProducts.length.toLocaleString('fa-IR')}</b>
                <span>سرویس فعال</span>
              </div>
            </div>

            <div className="catalog-toolbar">
              <div className="filter-tabs" role="tablist" aria-label="فیلتر دسته‌بندی">
                {(
                  [
                    'همه',
                    'اکانت قانونی',
                    'اشتراک گیمینگ',
                    'خدمات بازی',
                    'گیفت کارت و شارژ',
                  ] as Category[]
                ).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={category === c}
                    className={category === c ? 'filter-tab selected' : 'filter-tab'}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <label className="sort-select">
                <span>مرتب‌سازی</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="پیشنهادی">پیشنهادی</option>
                  <option value="ارزان‌ترین">ارزان‌ترین</option>
                  <option value="گران‌ترین">گران‌ترین</option>
                </select>
                <ChevronDown size={15} />
              </label>
            </div>

            <div className="catalog-search">
              <Search size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی نام بازی، پلاس، گیم‌پس، تغییر ریجن یا پلتفرم..."
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="پاک کردن جستجو">
                  <X size={15} />
                </button>
              )}
            </div>

            {visibleProducts.length ? (
              <div className="product-grid catalog-grid">
                {visibleProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onOpen={openProduct} onAdd={addToCart} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Search size={30} />
                <h3>موردی با این فیلتر پیدا نشد</h3>
                <p>عبارت جستجو را کوتاه‌تر کنید یا دسته‌بندی «همه» را انتخاب کنید.</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setQuery('');
                    setCategory('همه');
                  }}
                >
                  نمایش همه سرویس‌ها
                </button>
              </div>
            )}
          </main>
          <Footer go={go} setCategory={setCategory} />
        </>
      )}

      {/* PRODUCT DETAIL WITH INTERACTIVE 3D VIEWER */}
      {page === 'product' && (
        <>
          <main className="inner-page">
            <div className="breadcrumbs">
              <button type="button" onClick={() => go('home')}>
                خانه
              </button>
              <ChevronLeft size={14} />
              <button type="button" onClick={() => go('catalog')}>
                فروشگاه
              </button>
              <ChevronLeft size={14} />
              <span>{selected.title}</span>
            </div>

            <div className="product-detail">
              <Product3DViewer
                title={selected.title}
                subtitle={selected.subtitle}
                platform={selected.platform}
                category={selected.category}
                variantLabel={selectedVariant.label}
                serialCode={selected.serialCode}
                finish={cardFinish}
                onChangeFinish={setCardFinish}
              />

              <div className="detail-copy">
                <div className="detail-meta-line">
                  <span>{selected.platform}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selected.category}</span>
                </div>

                <h1>{selected.title}</h1>
                <p className="detail-subtitle">{selected.subtitle}</p>
                <p className="detail-description">{selected.description}</p>

                {/* Variant / Capacity / Duration Selector */}
                <div className="variant-section">
                  <span className="variant-heading">انتخاب ظرفیت یا مدت زمان:</span>
                  <div className="variant-list">
                    {selected.variants.map((v) => {
                      const active = v.id === selectedVariant.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantId(v.id)}
                          className={active ? 'variant-option active' : 'variant-option'}
                        >
                          <span className="variant-name">{v.label}</span>
                          <span className="variant-price tabular-nums">{formatToman(v.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <ul className="detail-highlights">
                  {selected.highlights.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="detail-specs">
                  <div>
                    <small>پلتفرم</small>
                    <b>{selected.platform}</b>
                  </div>
                  <div>
                    <small>زمان انجام</small>
                    <b>{selectedVariant.delivery}</b>
                  </div>
                  <div>
                    <small>ضمانت</small>
                    <b>{selected.warranty}</b>
                  </div>
                </div>

                <div className="detail-buy">
                  <div className="price-stack">
                    {selectedVariant.oldPrice && (
                      <del className="tabular-nums">{formatToman(selectedVariant.oldPrice)}</del>
                    )}
                    <strong className="tabular-nums">{formatToman(selectedVariant.price)}</strong>
                  </div>

                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => addToCart(selected, selectedVariant)}
                  >
                    <span>افزودن به سبد خرید</span>
                    <ShoppingBag size={17} />
                  </button>
                </div>
              </div>
            </div>

            <section className="related-section">
              <div className="section-heading">
                <div>
                  <h2>سایر اکانت‌ها و اشتراک‌های مرتبط</h2>
                </div>
                <button type="button" className="text-link" onClick={() => go('catalog')}>
                  همه سرویس‌ها <ArrowLeft size={16} />
                </button>
              </div>
              <div className="product-grid">
                {PRODUCTS.filter((p) => p.id !== selected.id)
                  .slice(0, 4)
                  .map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onOpen={openProduct}
                      onAdd={addToCart}
                    />
                  ))}
              </div>
            </section>
          </main>
          <Footer go={go} setCategory={setCategory} />
        </>
      )}

      {/* CART PAGE */}
      {page === 'cart' && (
        <>
          <main className="inner-page">
            <div className="page-intro">
              <div>
                <h1>سبد خرید شما</h1>
                <p>پیش از نهایی کردن سفارش، ظرفیت و نوع اشتراک انتخابی را بررسی کنید.</p>
              </div>
              <div className="catalog-count">
                <b className="tabular-nums">{count.toLocaleString('fa-IR')}</b>
                <span>مورد در سبد</span>
              </div>
            </div>

            {cart.length ? (
              <div className="cart-layout">
                <div className="cart-items">
                  {cart.map((item) => (
                    <div
                      className="cart-item"
                      key={`${item.product.id}-${item.variant.id}`}
                    >
                      <div className="cart-thumb">
                        <PassCardArtwork product={item.product} compact />
                      </div>
                      <div className="cart-item-info">
                        <span>
                          {item.product.platform} · {item.product.category}
                        </span>
                        <b>{item.product.title}</b>
                        <small>{item.variant.label}</small>
                        <button
                          type="button"
                          onClick={() => changeQty(item.product.id, item.variant.id, -item.qty)}
                        >
                          حذف از سبد
                        </button>
                      </div>
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() => changeQty(item.product.id, item.variant.id, -1)}
                          aria-label="کاهش تعداد"
                        >
                          <Minus size={14} />
                        </button>
                        <b className="tabular-nums">{item.qty.toLocaleString('fa-IR')}</b>
                        <button
                          type="button"
                          onClick={() => changeQty(item.product.id, item.variant.id, 1)}
                          aria-label="افزایش تعداد"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <strong className="cart-line-price tabular-nums">
                        {formatToman(item.variant.price * item.qty)}
                      </strong>
                    </div>
                  ))}
                </div>

                <aside className="order-summary">
                  <h3>خلاصه سفارش</h3>
                  <div>
                    <span>جمع کل سرویس‌ها</span>
                    <b className="tabular-nums">{formatToman(total)}</b>
                  </div>
                  <div>
                    <span>کارمزد فعال‌سازی و تحویل</span>
                    <b>رایگان</b>
                  </div>
                  <div className="summary-total">
                    <span>مبلغ قابل پرداخت</span>
                    <strong className="tabular-nums">{formatToman(total)}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn-primary full-btn"
                    onClick={() => go('checkout')}
                  >
                    <span>ادامه و ثبت اطلاعات تحویل</span>
                    <ArrowLeft size={17} />
                  </button>
                  <button type="button" className="back-link" onClick={() => go('catalog')}>
                    بازگشت به کاتالوگ
                  </button>
                </aside>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-bag">
                  <ShoppingBag size={30} />
                </div>
                <h3>سبد خرید خالی است</h3>
                <p>برای شروع، اکانت قانونی، اشتراک گیم‌پس یا خدمات تغییر ریجن را انتخاب کنید.</p>
                <button type="button" className="btn-primary" onClick={() => go('catalog')}>
                  مشاهده محصولات <ArrowLeft size={17} />
                </button>
              </div>
            )}
          </main>
          <Footer go={go} setCategory={setCategory} />
        </>
      )}

      {/* CHECKOUT PAGE */}
      {page === 'checkout' && (
        <>
          <main className="inner-page">
            <div className="page-intro">
              <div>
                <h1>ثبت نهایی سفارش</h1>
                <p>اطلاعات تماس و شناسه اکانت را برای تحویل سریع و صدور ضمانت‌نامه وارد کنید.</p>
              </div>
            </div>

            {latestOrder ? (
              <div className="order-confirmed-card">
                <div className="order-confirmed-icon">
                  <Sparkles size={28} />
                </div>
                <h2>سفارش شما با کد پیگیری {latestOrder.id} ثبت شد</h2>
                <p>
                  کارشناسان آکسیون در کمتر از ۱۵ دقیقه اطلاعات فعال‌سازی را به شماره{' '}
                  <strong className="tabular-nums">{latestOrder.phone}</strong> ارسال می‌کنند.
                </p>
                <div className="order-confirmed-meta">
                  <div>
                    <small>تاریخ ثبت</small>
                    <b>{latestOrder.date}</b>
                  </div>
                  <div>
                    <small>شناسه اکانت / توضیحات</small>
                    <b>{latestOrder.gameAccountNote}</b>
                  </div>
                  <div>
                    <small>مبلغ نهایی</small>
                    <b className="tabular-nums">{formatToman(latestOrder.total)}</b>
                  </div>
                </div>
                <div className="order-confirmed-actions">
                  <button type="button" className="btn-primary" onClick={() => go('account')}>
                    مشاهده در پنل کاربری
                  </button>
                  <button type="button" className="btn-outline" onClick={() => go('catalog')}>
                    بازگشت به فروشگاه
                  </button>
                </div>
              </div>
            ) : (
              <div className="checkout-layout">
                <form className="checkout-form" onSubmit={handlePlaceOrder}>
                  <h2>مشخصات تحویل گیرنده</h2>
                  <div className="form-grid">
                    <label>
                      نام و نام خانوادگی
                      <input
                        required
                        value={checkoutName}
                        onChange={(e) => setCheckoutName(e.target.value)}
                        placeholder="مثلاً امیرحسین رضایی"
                      />
                    </label>
                    <label>
                      شماره موبایل (جهت تحویل و پشتیبانی)
                      <input
                        required
                        inputMode="tel"
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value)}
                        placeholder="09120000000"
                      />
                    </label>
                    <label className="wide-field">
                      ایمیل یا آیدی اکانت (اختیاری برای فعال‌سازی روی اکانت شخصی)
                      <input
                        value={checkoutGameId}
                        onChange={(e) => setCheckoutGameId(e.target.value)}
                        placeholder="مثلاً ایمیل اکانت مایکروسافت یا آیدی رایت"
                      />
                    </label>
                  </div>

                  <div className="checkout-info">
                    <ShieldCheck size={18} />
                    <p>
                      تمامی سفارش‌ها همراه با کد پیگیری اختصاصی و ضمانت‌نامه سلامت در پنل کاربری شما ذخیره می‌شوند.
                    </p>
                  </div>

                  <button className="btn-primary" type="submit" disabled={!cart.length}>
                    <span>ثبت نهایی سفارش</span>
                    <ArrowLeft size={17} />
                  </button>
                </form>

                <aside className="order-summary">
                  <h3>اقلام سفارش</h3>
                  {cart.length ? (
                    <>
                      {cart.map((item) => (
                        <div
                          className="summary-product"
                          key={`${item.product.id}-${item.variant.id}`}
                        >
                          <span>
                            {item.product.title} · {item.variant.label} ×{' '}
                            {item.qty.toLocaleString('fa-IR')}
                          </span>
                          <b className="tabular-nums">
                            {formatToman(item.variant.price * item.qty)}
                          </b>
                        </div>
                      ))}
                      <div className="summary-total">
                        <span>مبلغ کل</span>
                        <strong className="tabular-nums">{formatToman(total)}</strong>
                      </div>
                    </>
                  ) : (
                    <p className="summary-disclaimer">سبد خرید شما در حال حاضر خالی است.</p>
                  )}
                </aside>
              </div>
            )}
          </main>
          <Footer go={go} setCategory={setCategory} />
        </>
      )}

      {/* ACCOUNT PAGE */}
      {page === 'account' && (
        <>
          <main className="inner-page account-page">
            {signedInPhone ? (
              <div className="account-dashboard">
                <div className="account-header-row">
                  <div>
                    <span className="account-status">کاربر تاییدشده · گارانتی فعال</span>
                    <h1 className="tabular-nums">{signedInPhone}</h1>
                  </div>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setSignedInPhone(null)}
                  >
                    <LogOut size={15} />
                    <span>خروج از حساب</span>
                  </button>
                </div>

                <div className="account-orders-section">
                  <h2>سفارش‌ها و اکانت‌های من</h2>
                  {orders.length ? (
                    <div className="orders-list">
                      {orders.map((order) => (
                        <div key={order.id} className="order-row">
                          <div className="order-row-head">
                            <strong className="tabular-nums">{order.id}</strong>
                            <span>{order.date}</span>
                            <span className="order-state">تایید و ارسال‌شده</span>
                          </div>
                          <ul className="order-row-items">
                            {order.items.map((it, i) => (
                              <li key={i}>
                                <span>
                                  {it.title} ({it.variantLabel}) × {it.qty.toLocaleString('fa-IR')}
                                </span>
                                <b className="tabular-nums">{formatToman(it.price)}</b>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-orders">
                      <p>هنوز سفارشی با این شماره ثبت نشده است.</p>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => go('catalog')}
                      >
                        مشاهده اکانت‌ها و اشتراک‌ها
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="account-card">
                <div className="account-emblem">
                  <UserRound size={26} />
                </div>
                <h1>ورود به پنل گیمرها</h1>
                <p>
                  برای پیگیری سفارش‌های اکانت قانونی، تمدید اشتراک و دسترسی به ضمانت‌نامه‌ها وارد شوید.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customerPhone.trim()) return;
                    setSignedInPhone(customerPhone.trim());
                    showToast('ورود به حساب کاربری با موفقیت انجام شد.');
                  }}
                >
                  <label>
                    شماره موبایل
                    <input
                      required
                      inputMode="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="09120000000"
                    />
                  </label>
                  <button className="btn-primary full-btn" type="submit">
                    <span>ورود و مشاهده سفارش‌ها</span>
                    <ArrowLeft size={17} />
                  </button>
                </form>
                <div className="account-foot">
                  <ShieldCheck size={16} />
                  <span>تمامی سفارش‌های شما با شماره موبایل ثبت و گارانتی می‌شوند.</span>
                </div>
              </div>
            )}
          </main>
          <Footer go={go} setCategory={setCategory} />
        </>
      )}

      {notice && (
        <div className="toast" role="status">
          <span className="toast-mark">
            <BadgeCheck size={17} />
          </span>
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="بستن اعلان">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

function Footer({
  go,
  setCategory,
}: {
  go: (page: Page) => void;
  setCategory: (cat: Category) => void;
}) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="brand-lockup">
            <span className="brand-symbol" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="brand-wordmark">آکسیون</span>
          </div>
          <p>
            مرجع تخصصی فروش اکانت‌های قانونی ظرفیت‌دار، اشتراک‌های پلی‌استیشن و ایکس‌باکس و خدمات امن تغییر ریجن و شارژ بازی.
          </p>
        </div>

        <div className="footer-col">
          <b>دسترسی سریع</b>
          <button type="button" onClick={() => go('home')}>
            صفحه اصلی
          </button>
          <button
            type="button"
            onClick={() => {
              setCategory('همه');
              go('catalog');
            }}
          >
            فروشگاه و تعرفه‌ها
          </button>
          <button type="button" onClick={() => go('cart')}>
            سبد خرید
          </button>
        </div>

        <div className="footer-col">
          <b>دسته‌بندی خدمات</b>
          <button
            type="button"
            onClick={() => {
              setCategory('اکانت قانونی');
              go('catalog');
            }}
          >
            اکانت قانونی
          </button>
          <button
            type="button"
            onClick={() => {
              setCategory('اشتراک گیمینگ');
              go('catalog');
            }}
          >
            اشتراک گیمینگ
          </button>
          <button
            type="button"
            onClick={() => {
              setCategory('خدمات بازی');
              go('catalog');
            }}
          >
            خدمات بازی و تغییر ریجن
          </button>
        </div>

        <div className="footer-col footer-help">
          <b>ضمانت و پشتیبانی</b>
          <span>تحویل سفارش‌ها بین ۱۰ تا ۳۰ دقیقه همراه با پشتیبانی نصب و فعال‌سازی.</span>
          <button type="button" onClick={() => go('account')}>
            <span>پیگیری سفارش</span>
            <ArrowLeft size={14} />
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© ۱۴۰۵ آکسیون — تمامی حقوق محفوظ است.</span>
        <span>فروش تخصصی اکانت قانونی، اشتراک و خدمات گیمینگ</span>
      </div>
    </footer>
  );
}
