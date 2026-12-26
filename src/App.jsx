// src/App.jsx
import { useState, useEffect } from 'react';
import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  setDoc, 
  deleteDoc, 
  doc, 
  getDoc,
  onSnapshot, 
  query, 
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { 
  Sparkles, 
  Flame, 
  Zap, 
  Gem, 
  Hammer, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Mail, 
  Phone, 
  MapPin, 
  Send,
  Scissors,
  Printer,
  Camera,
  ChefHat,
  Calculator,
  History,
  Search,
  Sun,
  Moon,
  Home,
  LayoutGrid,
  List,
  MessageCircle,
  ShoppingBag,
  X
} from 'lucide-react';
import {
  portfolioItems,
  craftCapabilities,
  defaultMockEstimates,
  faqItems,
  instagramPosts
} from './data/catalogData';

const Instagram = ({ size = 24, ...props }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const Facebook = ({ size = 24, ...props }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const HERO_SLIDES = [
  { id: 30, cat: 'lumiere', badge: '✨ Collection Orbéus', title: 'Ondes Saturne Dynamique', sub: 'Sculpture lumineuse Ø 68 cm · LED 12 V', img: '/assets/lumieres/gf-saturne-01-salon.webp' },
  { id: 1, cat: 'table', badge: '🪵 Mobilier & Époxy', title: 'Table Rivière Turquoise', sub: 'Frêne massif & résine nacrée polie', img: '/assets/table-ronde-turquoise.webp' },
  { id: 6, cat: 'jewelry', badge: '💎 Bijoux Uniques', title: 'Émeraude Boréale', sub: 'Bois de rose précieux & époxy miroir', img: '/assets/bijoux/1792105593282.webp' },
  { id: 8, cat: 'laser', badge: '🎨 Fluid Art Cosmique', title: 'Toile Exoplanète', sub: 'Acrylique fluide sur châssis 20"×20"', img: '/assets/pouring-exoplanete.webp' }
];

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [currency, setCurrency] = useState('CAD');
  const [exchangeRates, setExchangeRates] = useState({ CAD: 1, USD: 0.74, EUR: 0.68 });
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [gallerySearch, setGallerySearch] = useState('');
  const [onlyAvailableFilter, setOnlyAvailableFilter] = useState(false);
  const [gallerySort, setGallerySort] = useState('default');
  const [showAllGallery, setShowAllGallery] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('accueil');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [mobileGalleryView, setMobileGalleryView] = useState('grid');
  const [mobileContactSheetOpen, setMobileContactSheetOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Fetch live exchange rates (CAD -> USD, EUR) with fallback
  useEffect(() => {
    fetch('https://api.frankfurter.dev/v1/latest?base=CAD&symbols=USD,EUR')
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (data?.rates?.USD && data?.rates?.EUR) {
          setExchangeRates({
            CAD: 1,
            USD: data.rates.USD,
            EUR: data.rates.EUR
          });
        }
      })
      .catch(() => {
        // Keep default fallback rates if offline
      });
  }, []);

  const formatPrice = (priceStr) => {
    if (!priceStr || priceStr.toLowerCase().includes('demande')) {
      return priceStr;
    }
    const match = priceStr.replace(/\s/g, '').match(/\d+/);
    if (!match) return priceStr;
    const amountCAD = parseFloat(match[0]);
    
    const rate = exchangeRates[currency] || 1;
    let symbol = ' $ CAD';
    if (currency === 'USD') {
      symbol = ' $ USD';
    } else if (currency === 'EUR') {
      symbol = ' €';
    }
    
    const converted = Math.round(amountCAD * rate);
    return `${converted.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")}${symbol}`;
  };
  
  // Dynamic Creations List State - initialized with fallback portfolioItems
  const [creations, setCreations] = useState(portfolioItems);

  // Wood price mapping per board foot
  const woodPriceMapping = {
    'Noyer noir (Foncé, grain riche)': 14,
    'Érable (Clair, très robuste)': 9,
    'Cèdre (Chaud, excellent parfum, résistant)': 7,
    'Cerisier (Ambré, grain fin)': 10,
    'Autre / Je ne sais pas encore': 9
  };

  // Admin Dashboard States
  const [isAdminVisible, setIsAdminVisible] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [editingCreation, setEditingCreation] = useState(null);
  const [adminForm, setAdminForm] = useState({
    title: '',
    category: 'table',
    desc: '',
    price: '',
    status: 'available',
    image: '',
    wood: '',
    dimensions: '',
    mediums: ''
  });

  // Admin Pricing Calculator & References States
  const [adminActiveTab, setAdminActiveTab] = useState('boutique'); // 'boutique', 'calculator', 'feed'
  const [savedEstimates, setSavedEstimates] = useState(defaultMockEstimates);
  const [calcForm, setCalcForm] = useState({
    title: '',
    category: 'board',
    woodSpecies: 'Noyer noir (Foncé, grain riche)',
    length: '18',
    width: '12',
    thickness: '1',
    epoxyPercent: '15',
    laborHours: '4',
    hourlyRate: '40',
    woodCostPerBF: '14',
    epoxyCostPerL: '28',
    finishingCost: '20',
    marginMultiplier: '1.4',
    notes: ''
  });
  const [estimateSearch, setEstimateSearch] = useState('');
  const [estimateCategoryFilter, setEstimateCategoryFilter] = useState('all');
  const [selectedEstimateDetail, setSelectedEstimateDetail] = useState(null);
  const [adminHistorySearch, setAdminHistorySearch] = useState('');
  const [adminHistoryTab, setAdminHistoryTab] = useState('all'); // 'all', 'devis', 'orders'

  // Custom Project Builder State
  const [devisHistorySearch, setDevisHistorySearch] = useState('');
  const [devisHistoryFilter, setDevisHistoryFilter] = useState('all');
  const [builderStep, setBuilderStep] = useState(1);
  const [projectData, setProjectData] = useState({
    type: '',
    wood: '',
    epoxy: '',
    legs: '',
    dimensions: '',
    notes: '',
    name: '',
    email: '',
    phone: '',
    fileBase64: '',
    fileName: '',
    fileSize: '',
    cloudLink: '',
    presetSize: '',
    length: '',
    width: '',
    thickness: ''
  });
  const [builderSubmitted, setBuilderSubmitted] = useState(false);

  // Simple Contact Form State
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  // Premium Features States
  const [activeAccordion, setActiveAccordion] = useState(null);
  const [toast, setToast] = useState(null);
  const [themeMode, setThemeMode] = useState(() => {
    try {
      const saved = localStorage.getItem('evan_art_theme');
      return ['atelier', 'galerie', 'uv'].includes(saved) ? saved : 'atelier';
    } catch {
      return 'atelier';
    }
  });
  const blacklightMode = themeMode === 'uv';
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [orbeusLedMode, setOrbeusLedMode] = useState('ambre');
  const [showScaleView, setShowScaleView] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  // Sync Atelier / Galerie Claire / UV Blacklight mode with document.body
  useEffect(() => {
    document.body.classList.toggle('blacklight-mode', themeMode === 'uv');
    document.body.classList.toggle('gallery-light-mode', themeMode === 'galerie');
    try {
      localStorage.setItem('evan_art_theme', themeMode);
    } catch {
      // ignore storage errors
    }
    return () => {
      document.body.classList.remove('blacklight-mode');
      document.body.classList.remove('gallery-light-mode');
    };
  }, [themeMode]);

  // Hero Ken Burns Stories auto-advance
  useEffect(() => {
    if (heroPaused) return;
    const timer = setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPaused]);
  
  // Checkout Modal State
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [selectedItemDetails, setSelectedItemDetails] = useState(() => {
    try {
      const pieceId = new URLSearchParams(window.location.search).get('piece');
      if (!pieceId) return null;
      const idx = portfolioItems.findIndex(i => String(i.id) === String(pieceId));
      if (idx === -1) return null;
      return {
        ...portfolioItems[idx],
        catalogNumber: String(idx + 1).padStart(2, '0')
      };
    } catch {
      return null;
    }
  });
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const [careGuideOpen, setCareGuideOpen] = useState(false);
  const [currentReviews, setCurrentReviews] = useState([]);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [purchaseCertificate, setPurchaseCertificate] = useState(null);
  
  const [checkoutForm, setCheckoutForm] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    zip: '',
    paymentMethod: 'interac',
    consentLoi25: false
  });
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [builderConsentLoi25, setBuilderConsentLoi25] = useState(false);
  const [contactConsentLoi25, setContactConsentLoi25] = useState(false);
  
  // Admin Activity Log State
  const [activityFeed, setActivityFeed] = useState([]);

  // Chatbot State
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [chatbotWidgetActive, setChatbotWidgetActive] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatbotStep, setChatbotStep] = useState(0);
  const [chatbotAnswers, setChatbotAnswers] = useState({});
  const [chatbotInputVisible, setChatbotInputVisible] = useState(false);
  const [chatbotInputValue, setChatbotInputValue] = useState('');

  // Order Tracking States
  const [trackingOrderId, setTrackingOrderId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  
  // Searchable FAQ States
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [faqActiveCategory, setFaqActiveCategory] = useState('all');
  const [faqActiveAccordion, setFaqActiveAccordion] = useState(null);

  // Shopping Cart & Shipping & Certificate & Review Summary States
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('evan_art_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [reviewsSummary, setReviewsSummary] = useState({});
  const [postalCode, setPostalCode] = useState('');
  const [shippingFee, setShippingFee] = useState(0);
  const [shippingEstimated, setShippingEstimated] = useState(false);

  // Verification Certificate States
  const initialCertId = new URLSearchParams(window.location.search).get('certId');
  const [certData, setCertData] = useState(null);
  const [certLoading, setCertLoading] = useState(() => Boolean(initialCertId && db));
  const [certError, setCertError] = useState(() => (initialCertId && !db) ? "Base de données indisponible." : null);

  // Sync Cart to localStorage
  useEffect(() => {
    localStorage.setItem('evan_art_cart', JSON.stringify(cart));
  }, [cart]);

  // Load reviews aggregate summary
  useEffect(() => {
    if (!db) return;
    const unsubscribe = onSnapshot(collection(db, 'reviews'), (snapshot) => {
      const summary = {};
      snapshot.forEach(doc => {
        const data = doc.data();
        const cId = data.creationId;
        if (cId) {
          if (!summary[cId]) {
            summary[cId] = { sum: 0, count: 0 };
          }
          summary[cId].sum += data.rating || 5;
          summary[cId].count += 1;
        }
      });
      const processed = {};
      Object.keys(summary).forEach(cId => {
        processed[cId] = {
          avgRating: (summary[cId].sum / summary[cId].count).toFixed(1),
          count: summary[cId].count
        };
      });
      setReviewsSummary(processed);
    }, (err) => {
      if (err?.code !== 'permission-denied') {
        console.error("Error subscribing to reviews summary:", err);
      }
    });
    return () => unsubscribe();
  }, []);

  // Check URL query parameters for Certificate Authenticity
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const certId = params.get('certId');
    if (certId && db) {
      const docRef = doc(db, 'orders', certId);
      getDoc(docRef).then((docSnap) => {
        if (docSnap.exists()) {
          setCertData({ id: docSnap.id, ...docSnap.data() });
        } else {
          setCertError("Certificat d'Authenticité introuvable dans notre registre d'œuvres.");
        }
        setCertLoading(false);
      }).catch((err) => {
        console.error("Error fetching certificate:", err);
        setCertError("Une erreur est survenue lors de la récupération du certificat.");
        setCertLoading(false);
      });
    }
  }, []);

  // IntersectionObserver scroll reveal + Stagger Cascade + Anti-Orphan Typography Engine
  useEffect(() => {
    let revealObs = null;

    const applyMotionAndTypography = () => {
      // 1. Liens insécables sur ponctuations françaises (?, !, :, ;, », %, $) et derniers mots courts des titres
      const textTargets = document.querySelectorAll(
        'h1, h2, h3, h4, p, li, a, button, .section-subtitle, .editorial-catalog-tag, .badge'
      );
      textTargets.forEach((el) => {
        if (el.dataset.epTypoBound === '1') return;
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
        const nodes = [];
        let n;
        while ((n = walker.nextNode())) nodes.push(n);
        nodes.forEach((textNode) => {
          let v = textNode.nodeValue;
          if (!v || !v.trim()) return;
          v = v.replace(/\s+([?!:;»%$→])/g, '\u00A0$1');
          textNode.nodeValue = v;
        });
        if (el.matches('h1, h2, h3, h4, .section-subtitle') && nodes.length > 0) {
          const lastNode = nodes[nodes.length - 1];
          const lv = lastNode.nodeValue;
          if (lv && lv.trim().length > 0) {
            lastNode.nodeValue = lv.replace(/\s+(\S{1,10}\s*)$/, '\u00A0$1');
          }
        }
        el.dataset.epTypoBound = '1';
      });

      // 2. Enregistrement des éléments animés au défilement (Scroll Reveal + Stagger)
      const toObserve = [];
      const register = (el, variant = 'ep-anim-up', delayMs = 0) => {
        if (
          !el ||
          el.classList.contains('ep-anim') ||
          el.closest('.modal-overlay') ||
          el.closest('.cart-drawer-overlay') ||
          el.closest('.header-nav')
        ) {
          return;
        }
        el.classList.add('ep-anim', variant);
        if (delayMs > 0) el.style.setProperty('--ep-delay', `${delayMs}ms`);
        toObserve.push(el);
      };

      // Grilles avec effet cascade (Stagger) — portfolio & hero restent toujours visibles immédiatement
      const staggerContainers = [
        { parent: '.pigments-grid', child: '.pigment-card' },
        { parent: '.choices-grid', child: '.choice-card' },
        { parent: '.devis-history-grid', child: '.card-history' },
        { parent: '.instagram-grid', child: '.instagram-item' },
        { parent: '.care-guide-container', child: '.care-accordion-item' },
        { parent: '.about-features', child: '.about-feat-item' }
      ];

      staggerContainers.forEach(({ parent, child }) => {
        document.querySelectorAll(parent).forEach((grid) => {
          grid.querySelectorAll(child).forEach((card, idx) => {
            register(card, 'ep-anim-up', (idx % 4) * 85);
          });
        });
      });

      // Colonnes gauches / droites en opposition
      document.querySelectorAll('.about-text-col, .contact-info-col').forEach((el) => {
        register(el, 'ep-anim-left', 0);
      });
      document.querySelectorAll('.about-media-col, .contact-form-col').forEach((el) => {
        register(el, 'ep-anim-right', 90);
      });

      // Blocs vedettes avec effet zoom doux (Scale)
      document.querySelectorAll('.builder-card, .order-tracker-container').forEach((el) => {
        register(el, 'ep-anim-scale', 0);
      });

      // En-têtes de sections et barres d'outils
      document
        .querySelectorAll(
          '.section-header, .gallery-filters, .gallery-toolbar, .faq-search-wrapper, .faq-category-filters'
        )
        .forEach((el) => {
          register(el, 'ep-anim-up', 0);
        });

      if (!revealObs && typeof IntersectionObserver !== 'undefined') {
        revealObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('ep-in-view', 'visible');
                revealObs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );
      }

      // Compatibilité avec les sections .scroll-reveal existantes
      document.querySelectorAll('.scroll-reveal:not(.visible)').forEach((el) => {
        if (revealObs) revealObs.observe(el);
        else el.classList.add('visible');
      });

      toObserve.forEach((el) => {
        if (revealObs) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.92) {
            el.classList.add('ep-in-view');
          } else {
            revealObs.observe(el);
          }
        } else {
          el.classList.add('ep-in-view');
        }
      });
    };

    const revealVisibleNow = () => {
      document.querySelectorAll('.scroll-reveal:not(.visible), .ep-anim:not(.ep-in-view)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.05) {
          el.classList.add('ep-in-view', 'visible');
          if (revealObs) revealObs.unobserve(el);
        }
      });
    };

    const t1 = setTimeout(() => {
      applyMotionAndTypography();
      revealVisibleNow();
    }, 40);
    const t2 = setTimeout(() => {
      applyMotionAndTypography();
      revealVisibleNow();
    }, 320);
    const t3 = setTimeout(revealVisibleNow, 450);

    const mutObs = new MutationObserver(() => {
      applyMotionAndTypography();
      revealVisibleNow();
    });
    const rootEl = document.getElementById('root');
    if (rootEl) {
      mutObs.observe(rootEl, { childList: true, subtree: true });
    }

    window.addEventListener('hashchange', revealVisibleNow);
    window.addEventListener('scroll', revealVisibleNow, { passive: true });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      mutObs.disconnect();
      window.removeEventListener('hashchange', revealVisibleNow);
      window.removeEventListener('scroll', revealVisibleNow);
      if (revealObs) revealObs.disconnect();
    };
  }, [
    galleryFilter,
    gallerySearch,
    onlyAvailableFilter,
    gallerySort,
    showAllGallery,
    builderStep,
    devisHistoryFilter,
    faqActiveCategory
  ]);

  // Weight and price helper functions
  const calculateEstimatedWeight = () => {
    const l = parseFloat(projectData.length) || 0;
    const w = parseFloat(projectData.width) || 0;
    const t = parseFloat(projectData.thickness) || 0;
    if (l <= 0 || w <= 0 || t <= 0) return null;

    const volumeCuIn = l * w * t;
    const volumeCm3 = volumeCuIn * 16.3871;
    
    // Average density of wood/resin composite: ~0.72 g/cm3 for boards, ~0.85 g/cm3 for river tables
    const density = projectData.type === 'Table rivière' ? 0.85 : 0.72;
    const weightKg = (volumeCm3 * density) / 1000;
    const weightLbs = weightKg * 2.20462;
    
    return {
      kg: weightKg.toFixed(1),
      lbs: weightLbs.toFixed(1)
    };
  };

  const getPriceNumber = (priceStr) => {
    if (!priceStr || priceStr.toLowerCase().includes('demande')) {
      return 0;
    }
    const match = priceStr.replace(/\s/g, '').match(/\d+/);
    if (!match) return 0;
    return parseFloat(match[0]);
  };

  const formatPriceNum = (amountCAD) => {
    const rate = exchangeRates[currency] || 1;
    let symbol = ' $ CAD';
    if (currency === 'USD') {
      symbol = ' $ USD';
    } else if (currency === 'EUR') {
      symbol = ' €';
    }
    const converted = Math.round(amountCAD * rate);
    return `${converted.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")}${symbol}`;
  };

  const FREE_SHIPPING_THRESHOLD_CAD = 150;

  const getCartSubtotalCAD = () => {
    return cart.reduce((sum, item) => sum + getPriceNumber(item.price) * item.quantity, 0);
  };

  const getEffectiveShippingCAD = () => {
    if (getCartSubtotalCAD() >= FREE_SHIPPING_THRESHOLD_CAD) return 0;
    return shippingFee;
  };

  const getCartTotalCAD = () => {
    return getCartSubtotalCAD() + getEffectiveShippingCAD();
  };

  // Cart action handlers
  const handleAddToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setIsCartOpen(true);
    showToast(`🛒 "${item.title}" ajouté au panier !`);
  };

  const handleRemoveFromCart = (itemId) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const handleUpdateCartQty = (itemId, change) => {
    setCart(prev => prev.map(i => {
      if (i.id === itemId) {
        const newQty = i.quantity + change;
        return newQty > 0 ? { ...i, quantity: newQty } : i;
      }
      return i;
    }));
  };

  const handleEstimateShipping = (e) => {
    e.preventDefault();
    const code = postalCode.replace(/\s+/g, '').toUpperCase();
    if (!code) return;

    const canadaRegex = /^[A-Z]\d[A-Z]\d[A-Z]\d$/;
    const usaRegex = /^\d{5}(-\d{4})?$/;
    const franceRegex = /^(0[1-9]|[1-9]\d)\d{3}$/;

    let fee;
    if (canadaRegex.test(code)) {
      if (/^[GHJ]/.test(code)) {
        fee = 15;
      } else {
        fee = 28;
      }
    } else if (usaRegex.test(code)) {
      fee = 45;
    } else if (franceRegex.test(code)) {
      fee = 95;
    } else {
      fee = 50;
    }

    setShippingFee(fee);
    setShippingEstimated(true);
  };

  // Track scroll position with hysteresis + Top Gold Reading Progress Bar
  useEffect(() => {
    let bar = document.getElementById('ep-reading-progress');
    if (!bar && document.body) {
      bar = document.createElement('div');
      bar.id = 'ep-reading-progress';
      document.body.prepend(bar);
    }
    const sectionIds = ['accueil', 'portfolio', 'devis', 'historique', 'atelier', 'contact'];
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 35 : y > 80));
      if (bar) {
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const pct = height > 0 ? Math.min(100, Math.max(0, (y / height) * 100)) : 0;
        bar.style.width = `${pct}%`;
      }
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 80) {
        setActiveSection('contact');
      } else {
        let current = 'accueil';
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= 160) {
            current = id;
          }
        }
        setActiveSection(current);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch reviews when selectedItemDetails changes
  useEffect(() => {
    if (!db || !selectedItemDetails) {
      return;
    }

    const q = query(
      collection(db, 'reviews'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const allReviews = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const filtered = allReviews.filter(r => r.creationId === selectedItemDetails.id);
      setCurrentReviews(filtered);
    }, (err) => {
      if (err?.code !== 'permission-denied') {
        console.error("Err reading reviews:", err);
      }
    });

    return () => unsubscribe();
  }, [selectedItemDetails]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) {
      showToast("Veuillez remplir votre nom et votre commentaire.", "error");
      return;
    }
    if (!db) return;
    try {
      await addDoc(collection(db, 'reviews'), {
        creationId: selectedItemDetails.id,
        name: newReviewName.trim(),
        rating: newReviewRating,
        comment: newReviewComment.trim(),
        createdAt: serverTimestamp()
      });
      setNewReviewName('');
      setNewReviewComment('');
      setNewReviewRating(5);
      showToast("Merci ! Votre évaluation a été publiée.");
    } catch (err) {
      console.error("Error submitting review:", err);
      showToast("Une erreur est survenue lors de l'enregistrement de l'avis.", "error");
    }
  };

  // Load data from Firestore or fallback to mock
  useEffect(() => {
    if (!db) {
      return;
    }

    const q = query(collection(db, 'creations'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      if (fetched.length === 0) {
        setCreations(portfolioItems);
      } else {
        const staticImages = new Set(portfolioItems.map(item => item.image.replace(/\.(jpg|webp)$/i, '')));
        const customFetched = fetched.filter(item => {
          if (!item.image) return false;
          const normImg = item.image.replace(/\.(jpg|webp)$/i, '');
          return !staticImages.has(normImg) && !normImg.includes('jewelry-real') && !normImg.includes('1792110969931') && !String(item.title || '').includes('TEST');
        });
        setCreations([...portfolioItems, ...customFetched]);
      }
    }, (error) => {
      if (error?.code !== 'permission-denied') {
        console.error("Erreur lors de la récupération Firestore :", error);
      }
      setCreations(portfolioItems);
    });

    // Fetch saved estimates publicly on mount (preserve mock references if empty/restricted)
    const unsubEstimates = onSnapshot(collection(db, 'saved_estimates'), (snap) => {
      const ests = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().createdAt?.toDate() || new Date()
      }));
      if (ests.length > 0) {
        setSavedEstimates(ests.sort((a, b) => b.date - a.date));
      }
    }, (err) => {
      if (err?.code !== 'permission-denied') {
        console.error("Err feed estimates:", err);
      }
    });

    return () => {
      unsubscribe();
      unsubEstimates();
    };
  }, []);

  // Fetch orders, projects, inquiries, chatbot leads for Admin Activity Feed
  useEffect(() => {
    if (!db || !isAdminLoggedIn) return;

    const feedMap = { orders: [], projects: [], inquiries: [], chatbot: [] };
    const updateFeed = (key, data) => {
      feedMap[key] = data;
      const combined = [
        ...feedMap.orders,
        ...feedMap.projects,
        ...feedMap.inquiries,
        ...feedMap.chatbot
      ].sort((a, b) => b.date - a.date);
      setActivityFeed(combined);
    };

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      const o = snap.docs.map(doc => ({
        id: doc.id,
        type: 'order',
        title: 'Nouvelle commande d\'art',
        details: `${doc.data().customerName} (${doc.data().customerEmail}) a commandé "${doc.data().creationTitle}" pour ${doc.data().convertedPrice || doc.data().priceCAD}`,
        status: doc.data().status || 'received',
        date: doc.data().createdAt?.toDate() || new Date()
      }));
      updateFeed('orders', o);
    }, (err) => console.error("Err feed orders:", err));

    const unsubProjects = onSnapshot(collection(db, 'projects'), (snap) => {
      const p = snap.docs.map(doc => ({
        id: doc.id,
        type: 'project',
        title: 'Nouveau projet sur mesure (devis)',
        details: `${doc.data().name || 'Anonyme'} (${doc.data().email || 'pas de courriel'}) veut un projet de type "${doc.data().type}" en ${doc.data().wood || 'bois non spécifié'}, résine: ${doc.data().epoxy || 'non spécifié'}, piétement: ${doc.data().legs || 'non spécifié'}. Notes: ${doc.data().notes || 'aucune'}${doc.data().estimatedPrice ? ` [Est: ${doc.data().estimatedPrice}]` : ''}`,
        fileBase64: doc.data().fileBase64 || '',
        fileName: doc.data().fileName || '',
        fileSize: doc.data().fileSize || '',
        cloudLink: doc.data().cloudLink || '',
        date: doc.data().createdAt?.toDate() || new Date()
      }));
      updateFeed('projects', p);
    }, (err) => console.error("Err feed projects:", err));

    const unsubInquiries = onSnapshot(collection(db, 'inquiries'), (snap) => {
      const i = snap.docs.map(doc => ({
        id: doc.id,
        type: 'inquiry',
        title: 'Nouveau message de contact',
        details: `${doc.data().name || 'Nom non spécifié'} (${doc.data().email || 'pas de courriel'}) : Sujet: "${doc.data().subject}". Message: "${doc.data().message}"`,
        date: doc.data().createdAt?.toDate() || new Date()
      }));
      updateFeed('inquiries', i);
    }, (err) => console.error("Err feed inquiries:", err));

    const unsubChatbot = onSnapshot(collection(db, 'chatbot_leads'), (snap) => {
      const c = snap.docs.map(doc => ({
        id: doc.id,
        type: 'chatbot',
        title: 'Lead qualifié par le Chatbot',
        details: `${doc.data().name || 'Anonyme'} (${doc.data().contact || 'pas de contact'}) est intéressé par "${doc.data().project || 'un projet'}", bois: ${doc.data().wood_detail || 'non spécifié'}, délai: ${doc.data().delay || 'non spécifié'}`,
        date: doc.data().createdAt?.toDate() || new Date()
      }));
      updateFeed('chatbot', c);
    }, (err) => console.error("Err feed chatbot:", err));

    return () => {
      unsubOrders();
      unsubProjects();
      unsubInquiries();
      unsubChatbot();
    };
  }, [isAdminLoggedIn]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    try {
      const msgBuffer = new TextEncoder().encode(adminPassword);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const inputHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      const targetHash = import.meta.env.VITE_ADMIN_PASSWORD_HASH || "a9046256d5e25e2ca5df112b83b09ca49da7c8ba399228928b9d680b49b9c780";

      if (inputHash === targetHash) {
        setIsAdminLoggedIn(true);
        setIsAdminVisible(false);
        setAdminError('');
        setAdminPassword('');
        setTimeout(() => {
          document.getElementById('admin-dashboard')?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      } else {
        setAdminError("Mot de passe incorrect");
      }
    } catch {
      setAdminError("Erreur lors de la vérification de sécurité");
    }
  };

  const handleSaveCreation = async (e) => {
    e.preventDefault();
    if (!db) {
      showToast("Firebase n'est pas configuré. Impossible d'enregistrer.", "error");
      return;
    }

    const mappingCategoryName = {
      table: "Table & Mobilier",
      jewelry: "Bijoux",
      lichtenberg: "Fractale Lichtenberg",
      laser: "Art Laser & Acrylique"
    };

    const mappingStatusText = {
      available: "Disponible",
      sold: "Vendu (Sur commande)",
      'custom-only': "Sur commande uniquement"
    };

    const newDoc = {
      title: adminForm.title,
      category: adminForm.category,
      categoryName: mappingCategoryName[adminForm.category] || "Art",
      desc: adminForm.desc,
      price: adminForm.price,
      status: adminForm.status,
      statusText: mappingStatusText[adminForm.status] || "Disponible",
      image: adminForm.image.startsWith('/') ? adminForm.image : `/assets/${adminForm.image}`,
      wood: adminForm.wood || '',
      dimensions: adminForm.dimensions || '',
      mediums: adminForm.mediums || ''
    };

    try {
      if (editingCreation) {
        const docRef = doc(db, 'creations', String(editingCreation.id));
        await setDoc(docRef, newDoc, { merge: true });
      } else {
        await addDoc(collection(db, 'creations'), {
          ...newDoc,
          createdAt: serverTimestamp()
        });
      }
      setAdminForm({
        title: '',
        category: 'table',
        desc: '',
        price: '',
        status: 'available',
        image: '',
        wood: '',
        dimensions: '',
        mediums: ''
      });
      setEditingCreation(null);
      showToast("Œuvre enregistrée avec succès !");
    } catch (error) {
      console.error("Erreur lors de l'enregistrement :", error);
      showToast("Erreur lors de l'enregistrement dans la base de données.", "error");
    }
  };

  const handleSelectEdit = (item) => {
    setEditingCreation(item);
    let cleanImage = item.image || '';
    if (cleanImage.startsWith('/assets/')) {
      cleanImage = cleanImage.replace('/assets/', '');
    }
    setAdminForm({
      title: item.title,
      category: item.category,
      desc: item.desc,
      price: item.price,
      status: item.status,
      image: cleanImage,
      wood: item.wood || '',
      dimensions: item.dimensions || '',
      mediums: item.mediums || ''
    });
  };

  const handleDeleteCreation = (id) => {
    setConfirmDialog({
      title: "Supprimer cette création ?",
      message: "Cette action retirera définitivement cette œuvre du catalogue.",
      onConfirm: async () => {
        setConfirmDialog(null);
        // Update local state immediately so it's responsive and works in mock/offline mode
        setCreations(prev => prev.filter(item => item.id !== id));

        if (!db) {
          showToast("Œuvre supprimée localement.");
          return;
        }
        try {
          // Cast the ID to a string to prevent Firestore type errors (e.g. for numeric fallback IDs)
          await deleteDoc(doc(db, 'creations', String(id)));
          showToast("Œuvre supprimée avec succès !");
        } catch (error) {
          console.error("Erreur lors de la suppression :", error);
          showToast("Erreur lors de la suppression dans la base de données.", "error");
        }
      }
    });
  };

  const visibleCreations = isAdminLoggedIn
    ? creations
    : creations.filter(item => !item.title?.startsWith('TEST -'));

  const filteredPortfolio = visibleCreations
    .filter((item) => {
      if (galleryFilter === 'sold') return item.status === 'sold';
      if (galleryFilter !== 'all' && item.category !== galleryFilter) return false;
      if (onlyAvailableFilter && item.status !== 'available') return false;
      if (gallerySearch.trim()) {
        const q = gallerySearch.toLowerCase().trim();
        const hay = `${item.title || ''} ${item.desc || ''} ${item.wood || ''} ${item.mediums || ''} ${item.categoryName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (gallerySort === 'price-asc') {
        const pa = getPriceNumber(a.price) || 999999;
        const pb = getPriceNumber(b.price) || 999999;
        return pa - pb;
      }
      if (gallerySort === 'price-desc') {
        const pa = getPriceNumber(a.price) || 0;
        const pb = getPriceNumber(b.price) || 0;
        return pb - pa;
      }
      if (gallerySort === 'available-first') {
        const sa = a.status === 'available' ? 0 : 1;
        const sb = b.status === 'available' ? 0 : 1;
        return sa - sb;
      }
      return 0;
    });

  const INITIAL_GALLERY_COUNT = 10;
  const displayedPortfolio = (showAllGallery || galleryFilter !== 'all' || gallerySearch.trim() || onlyAvailableFilter)
    ? filteredPortfolio
    : filteredPortfolio.slice(0, INITIAL_GALLERY_COUNT);

  const isBentoAll = galleryFilter === 'all' && !gallerySearch.trim() && !onlyAvailableFilter;

  const handleCapabilityClick = (type) => {
    const filterMap = {
      lumiere: 'lumiere',
      'ébénisterie': 'table',
      bijoux: 'jewelry',
      lichtenberg: 'lichtenberg',
      peinture: 'laser'
    };
    const builderMap = {
      laser: 'Découpe & Gravure laser',
      impression3d: 'Impression 3D',
      kumihimo: 'Bracelet Kumihimo',
      drone: 'Photo/Vidéo Drone'
    };
    if (filterMap[type]) {
      setGalleryFilter(filterMap[type]);
      document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (builderMap[type]) {
      setProjectData(prev => ({ ...prev, type: builderMap[type] }));
      setBuilderStep(2);
      setBuilderSubmitted(false);
      document.getElementById('devis')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`✨ Configurateur pré-rempli : ${builderMap[type]}`);
    }
  };

  const getWoodSlabClass = (woodStr = '') => {
    const w = woodStr.toLowerCase();
    if (w.includes('noyer')) return 'slab-walnut';
    if (w.includes('érable') || w.includes('erable')) return 'slab-maple';
    if (w.includes('cèdre') || w.includes('cedre')) return 'slab-cedar';
    if (w.includes('cerisier')) return 'slab-cherry';
    if (w.includes('rose')) return 'slab-rosewood';
    return 'slab-walnut';
  };

  const getEpoxyRiverPalette = (epoxyStr = '') => {
    const e = epoxyStr.toLowerCase();
    if (e.includes('pas d') || e.includes('sans résine')) return { none: true, c1: '#5c3824', c2: '#3f2416', glow: 'transparent' };
    if (e.includes('abysse')) return { c1: '#38bdf8', c2: '#0c4a6e', glow: 'rgba(56, 189, 248, 0.5)' };
    if (e.includes('océan') || e.includes('mer')) return { c1: '#22d3ee', c2: '#0369a1', glow: 'rgba(34, 211, 238, 0.55)' };
    if (e.includes('turquoise')) return { c1: '#5eead4', c2: '#0f766e', glow: 'rgba(45, 212, 191, 0.55)' };
    if (e.includes('émeraude') || e.includes('emeraude')) return { c1: '#34d399', c2: '#065f46', glow: 'rgba(52, 211, 153, 0.5)' };
    if (e.includes('noir') || e.includes('onyx')) return { c1: '#64748b', c2: '#0f172a', glow: 'rgba(148, 163, 184, 0.35)' };
    if (e.includes('doré') || e.includes('or') || e.includes('cuivr')) return { c1: '#fef08a', c2: '#b45309', glow: 'rgba(251, 191, 36, 0.55)' };
    if (e.includes('lave') || e.includes('rouge') || e.includes('bronze')) return { c1: '#fb7185', c2: '#991b1b', glow: 'rgba(244, 63, 94, 0.5)' };
    if (e.includes('améthyste') || e.includes('violet')) return { c1: '#e879f9', c2: '#6b21a8', glow: 'rgba(217, 70, 239, 0.55)' };
    if (e.includes('transparent') || e.includes('verre') || e.includes('cristal')) return { c1: '#f1f5f9', c2: '#94a3b8', glow: 'rgba(226, 232, 240, 0.55)' };
    return { c1: '#5eead4', c2: '#0e7490', glow: 'rgba(45, 212, 191, 0.5)' };
  };

  const getScaleMetric = (item) => {
    const dim = String(item?.dimensions || '');
    if (item?.category === 'lumiere') {
      const matchCm = dim.match(/(\d+)\s*cm/i);
      const cm = matchCm ? parseInt(matchCm[1], 10) : 68;
      return { cm, label: `Ø ${cm} cm`, isMini: cm <= 30 };
    }
    const matchIn = dim.match(/(\d+)/);
    const inches = matchIn ? parseInt(matchIn[1], 10) : 24;
    const cm = Math.round(inches * 2.54);
    return { inches, cm, label: `${inches}" (${cm} cm)` };
  };

  const handleCardTiltMove = (e) => {
    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    e.currentTarget.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--rx', `${((0.5 - py) * 4.5).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--ry', `${((px - 0.5) * 4.5).toFixed(2)}deg`);
  };

  const handleCardTiltLeave = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
    e.currentTarget.style.setProperty('--mx', '50%');
    e.currentTarget.style.setProperty('--my', '50%');
  };

  // Custom Builder Next/Prev handlers
  const handleNextStep = () => {
    if (builderStep < 4) setBuilderStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    if (builderStep > 1) setBuilderStep(prev => prev - 1);
  };

  const selectProjectType = (type) => {
    setProjectData(prev => ({ ...prev, type }));
    handleNextStep();
  };

  const handleOpenItemDetails = (item) => {
    setActiveImageIdx(0);
    setCareGuideOpen(false);
    setCurrentReviews([]);
    setOrbeusLedMode('ambre');
    setShowScaleView(false);
    setSelectedItemDetails(item);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('piece', String(item.id));
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  const handleCloseItemDetails = () => {
    setSelectedItemDetails(null);
    setFullscreenImage(null);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('piece')) {
        url.searchParams.delete('piece');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // ignore
    }
  };

  const handleCopyPieceLink = (item) => {
    const shareUrl = `${window.location.origin}/?piece=${item.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast("🔗 Lien direct de la pièce copié dans le presse-papiers !");
      }).catch(() => {
        showToast(`Lien : ${shareUrl}`);
      });
    } else {
      showToast(`Lien : ${shareUrl}`);
    }
  };

  const handleNavigateModalItem = (direction) => {
    if (!selectedItemDetails || filteredPortfolio.length <= 1) return;
    const currentIndex = filteredPortfolio.findIndex(i => String(i.id) === String(selectedItemDetails.id));
    const baseIdx = currentIndex === -1 ? 0 : currentIndex;
    const nextIdx = (baseIdx + direction + filteredPortfolio.length) % filteredPortfolio.length;
    const nextItem = filteredPortfolio[nextIdx];
    if (nextItem) {
      handleOpenItemDetails({
        ...nextItem,
        catalogNumber: String(nextIdx + 1).padStart(2, '0')
      });
    }
  };

  const handleAskAboutItem = (item) => {
    handleCloseItemDetails();
    setContactData(prev => ({
      ...prev,
      subject: `Question sur la pièce : ${item.title}`
    }));
    setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  // Keyboard navigation in Product Modal (#18)
  useEffect(() => {
    if (!selectedItemDetails) return;
    const onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'Escape') {
        if (fullscreenImage) {
          setFullscreenImage(null);
        } else {
          handleCloseItemDetails();
        }
      } else if (e.key === 'ArrowRight') {
        handleNavigateModalItem(1);
      } else if (e.key === 'ArrowLeft') {
        handleNavigateModalItem(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const openCustomBuilderForItem = (item) => {
    const typeMap = {
      table: 'Table rivière',
      jewelry: 'Bijou en bois/époxy',
      lichtenberg: 'Fractale de Lichtenberg',
      laser: 'Découpe & Gravure laser'
    };
    setProjectData(prev => ({
      ...prev,
      type: typeMap[item.category] || 'Table rivière',
      notes: `Inspiré par l'œuvre : "${item.title}"`
    }));
    setBuilderStep(2);
    setBuilderSubmitted(false);
    document.getElementById('devis')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectPreset = (preset, dims) => {
    let parsed = {};
    if (dims !== 'custom') {
      const cleanDims = dims.replace(/"/g, '');
      const parts = cleanDims.split(' x ');
      if (parts.length === 3) {
        parsed = {
          length: parseFloat(parts[0]) || '',
          width: parseFloat(parts[1]) || '',
          thickness: parseFloat(parts[2]) || ''
        };
      }
    }
    setProjectData(prev => {
      const l = dims === 'custom' ? (prev.length || '') : (parsed.length || '');
      const w = dims === 'custom' ? (prev.width || '') : (parsed.width || '');
      const t = dims === 'custom' ? (prev.thickness || '') : (parsed.thickness || '');
      return {
        ...prev,
        presetSize: preset,
        dimensions: dims === 'custom' ? `${l}" x ${w}" x ${t}"` : dims,
        length: l,
        width: w,
        thickness: t
      };
    });
  };

  const handleCustomDimensionChange = (field, value) => {
    setProjectData(prev => {
      const updated = { ...prev, [field]: value };
      const l = updated.length || '0';
      const w = updated.width || '0';
      const t = updated.thickness || '0';
      updated.dimensions = `${l}" x ${w}" x ${t}"`;
      return updated;
    });
  };

  const calculateLiveEstimate = (data) => {
    if (!data.type) return null;
    
    // Non-wood/epoxy projects simple pricing fallbacks
    if (data.type === 'Bijou en bois/époxy') return { min: 45, max: 95 };
    if (data.type === 'Fractale de Lichtenberg') return { min: 140, max: 280 };
    if (data.type === 'Découpe & Gravure laser') return { min: 60, max: 220 };
    if (data.type === 'Impression 3D') return { min: 25, max: 150 };
    if (data.type === 'Bracelet Kumihimo') return { min: 20, max: 45 };
    if (data.type === 'Photo/Vidéo Drone') return { min: 180, max: 450 };

    // Wood & Epoxy projects calculations (Tables and Presentation boards)
    let length = parseFloat(data.length);
    let width = parseFloat(data.width);
    let thickness = parseFloat(data.thickness);

    // Fallback if dimensions aren't fully specified
    if (isNaN(length) || isNaN(width) || isNaN(thickness) || length <= 0 || width <= 0 || thickness <= 0) {
      if (data.type === 'Planche de présentation') {
        return { min: 120, max: 290 }; // generic range for presentation board
      }
      if (data.type === 'Table rivière') {
        return { min: 1200, max: 3200 }; // generic range for table
      }
      return null;
    }

    // Wood price factor
    let bfPrice = 9; // average/default
    if (data.wood) {
      if (data.wood.includes('Noyer')) bfPrice = 14;
      else if (data.wood.includes('Érable')) bfPrice = 9;
      else if (data.wood.includes('Cèdre')) bfPrice = 7;
      else if (data.wood.includes('Cerisier')) bfPrice = 10;
    }

    // Epoxy inclusion factor
    let hasEpoxy = data.epoxy && !data.epoxy.includes("Sans résine") && !data.epoxy.includes("Pas d'époxy");
    let epoxyFraction = 0;
    if (hasEpoxy) {
      epoxyFraction = data.type === 'Table rivière' ? 0.30 : 0.15;
    }

    // Calculations
    const totalVolume = length * width * thickness;
    const woodBF = (totalVolume * (1 - epoxyFraction)) / 12;
    const woodCost = woodBF * bfPrice;

    let epoxyCost = 0;
    if (hasEpoxy) {
      const epoxyVolumeLiters = totalVolume * epoxyFraction * 0.0163871;
      epoxyCost = epoxyVolumeLiters * 28; // $28 per liter
    }

    // Labor hours estimate
    let laborHours = 0;
    if (data.type === 'Planche de présentation') {
      laborHours = length > 20 ? 6 : 4;
    } else if (data.type === 'Table rivière') {
      laborHours = length > 60 ? 30 : 20;
    }
    const laborCost = laborHours * 40; // $40 per hour

    // Piétement (legs) for tables
    let legsCost = 0;
    if (data.type === 'Table rivière' && data.legs) {
      if (data.legs.includes('X')) legsCost = 130;
      else if (data.legs.includes('Trapèze') || data.legs.includes('H')) legsCost = 150;
      else if (data.legs.includes('Épingle')) legsCost = 80;
      else if (data.legs.includes('Mikado') || data.legs.includes('Araignée')) legsCost = 250;
    }

    const finishingCost = data.type === 'Table rivière' ? 100 : 20;

    const baseCost = woodCost + epoxyCost + laborCost + legsCost + finishingCost;
    const retailPrice = baseCost * 1.4; // 1.4x markup

    // Return a realistic range (+/- 10%)
    const min = Math.round(retailPrice * 0.9);
    const max = Math.round(retailPrice * 1.1);
    
    return { min, max, woodBF: woodBF.toFixed(1), epoxyLiters: (totalVolume * epoxyFraction * 0.0163871).toFixed(2) };
  };

  const handleSaveEstimate = async (e) => {
    e.preventDefault();
    
    // Calculate final price mathematically
    const length = parseFloat(calcForm.length) || 0;
    const width = parseFloat(calcForm.width) || 0;
    const thickness = parseFloat(calcForm.thickness) || 0;
    const epoxyPercent = parseFloat(calcForm.epoxyPercent) || 0;
    const laborHours = parseFloat(calcForm.laborHours) || 0;
    const hourlyRate = parseFloat(calcForm.hourlyRate) || 40;
    const woodCostPerBF = parseFloat(calcForm.woodCostPerBF) || 0;
    const epoxyCostPerL = parseFloat(calcForm.epoxyCostPerL) || 0;
    const finishingCost = parseFloat(calcForm.finishingCost) || 20;
    const marginMultiplier = parseFloat(calcForm.marginMultiplier) || 1.4;

    const totalVolume = length * width * thickness;
    const epoxyFraction = epoxyPercent / 100;
    const woodBF = (totalVolume * (1 - epoxyFraction)) / 12;
    const woodCost = woodBF * woodCostPerBF;
    const epoxyVolumeLiters = totalVolume * epoxyFraction * 0.0163871;
    const epoxyCost = epoxyVolumeLiters * epoxyCostPerL;
    const laborCost = laborHours * hourlyRate;
    const baseCost = woodCost + epoxyCost + laborCost + finishingCost;
    const finalPrice = Math.round(baseCost * marginMultiplier);

    const estimateData = {
      title: calcForm.title || `Simulation ${calcForm.category === 'board' ? 'Planche' : 'Table'} ${new Date().toLocaleDateString('fr-CA')}`,
      category: calcForm.category,
      woodSpecies: calcForm.woodSpecies,
      dimensions: `${length}" x ${width}" x ${thickness}"`,
      length,
      width,
      thickness,
      woodCost: Math.round(woodCost),
      epoxyVolume: parseFloat(epoxyVolumeLiters.toFixed(2)),
      epoxyCost: Math.round(epoxyCost),
      laborHours,
      laborCost: Math.round(laborCost),
      otherCosts: Math.round(finishingCost),
      margin: marginMultiplier,
      finalPrice,
      notes: calcForm.notes
    };

    if (db) {
      try {
        await addDoc(collection(db, 'saved_estimates'), {
          ...estimateData,
          createdAt: serverTimestamp()
        });
        showToast("Simulation enregistrée avec succès comme référence !");
      } catch (err) {
        console.error("Erreur lors de l'enregistrement de l'estimation :", err);
        showToast("Erreur lors de l'enregistrement dans Firestore.", "error");
      }
    } else {
      const newEst = {
        id: 'mock-est-' + Date.now(),
        ...estimateData,
        date: new Date()
      };
      setSavedEstimates(prev => [newEst, ...prev]);
      showToast("Estimation enregistrée en mode local (mémoire).");
    }

    setCalcForm(prev => ({
      ...prev,
      title: '',
      notes: ''
    }));
  };

  const handleDeleteEstimate = (id) => {
    setConfirmDialog({
      title: "Supprimer cette simulation ?",
      message: "Cette estimation sera retirée de l'historique des tarifs.",
      onConfirm: async () => {
        setConfirmDialog(null);
        setSavedEstimates(prev => prev.filter(item => item.id !== id));

        if (!db) {
          showToast("Simulation supprimée localement.");
          return;
        }

        try {
          await deleteDoc(doc(db, 'saved_estimates', String(id)));
          showToast("Simulation supprimée avec succès !");
        } catch (error) {
          console.error("Erreur lors de la suppression de l'estimation :", error);
          showToast("Erreur de suppression dans Firestore.", "error");
        }
      }
    });
  };

  const handleBuilderSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!projectData.name.trim() || !projectData.email.trim()) {
      showToast("Veuillez indiquer votre nom et votre adresse courriel.", "error");
      return;
    }
    if (!builderConsentLoi25) {
      showToast("Veuillez accepter la politique de confidentialité (Loi 25) pour envoyer votre demande.", "error");
      return;
    }
    
    const est = calculateLiveEstimate(projectData);
    const calculatedPrice = est ? `${est.min} $ - ${est.max} $ CAD` : 'Sur demande';

    if (db) {
      try {
        await addDoc(collection(db, 'projects'), {
          ...projectData,
          consentLoi25: true,
          estimatedPrice: calculatedPrice,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        console.error("Erreur lors de la soumission du projet :", err);
      }
    }

    // Envoi de la notification par courriel à evan.patruno@gmail.com via FormSubmit
    const emailPayload = {
      _subject: `Nouveau devis reçu - ${projectData.type || 'Projet sur mesure'}`,
      Nom: projectData.name || 'Anonyme',
      Courriel: projectData.email || 'Pas de courriel',
      Téléphone: projectData.phone || 'Pas de téléphone',
      Type: projectData.type || 'Non spécifié',
      Bois: projectData.wood || 'Non spécifié',
      Époxy: projectData.epoxy || 'Non spécifié',
      Piétement: projectData.legs || 'Non spécifié',
      Dimensions: projectData.dimensions || 'Non spécifié',
      Estimation: calculatedPrice,
      Notes: projectData.notes || 'Aucune',
      Fichier: projectData.fileName ? `${projectData.fileName} (${projectData.fileSize})` : 'Aucun',
      Lien_Conception: projectData.cloudLink || 'Aucun',
      Consentement_Loi25: 'Accepté'
    };

    fetch("https://formsubmit.co/ajax/evan.patruno@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(emailPayload)
    }).catch(err => console.error("Erreur lors de l'envoi de l'email :", err));

    setBuilderSubmitted(true);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactConsentLoi25) {
      showToast("Veuillez accepter la politique de confidentialité (Loi 25).", "error");
      return;
    }
    if (db) {
      try {
        await addDoc(collection(db, 'inquiries'), {
          ...contactData,
          consentLoi25: true,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        console.error("Erreur lors de l'envoi du message :", err);
      }
    }

    fetch("https://formsubmit.co/ajax/evan.patruno@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        _subject: `Nouveau message de contact - ${contactData.subject || 'Site Evan Patruno Art'}`,
        Nom: contactData.name,
        Courriel: contactData.email,
        Sujet: contactData.subject || 'Sans sujet',
        Message: contactData.message,
        Consentement_Loi25: 'Accepté'
      })
    }).catch(err => console.error("Erreur lors de l'envoi de l'email de contact :", err));

    setContactSubmitted(true);
  };

  const handleStartCheckout = (item) => {
    setCheckoutItem(item);
    setCheckoutForm({
      name: '',
      email: '',
      address: '',
      city: '',
      zip: '',
      paymentMethod: 'interac',
      consentLoi25: false
    });
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!checkoutForm.consentLoi25) {
      showToast("Veuillez accepter la politique de confidentialité (Loi 25) pour valider la commande.", "error");
      return;
    }
    setCheckoutSubmitting(true);
    
    let docId = "EPA-" + Math.floor(Math.random() * 900000 + 100000);
    const isCart = checkoutItem.isCart;
    const finalPriceCAD = isCart ? getCartSubtotalCAD() : getPriceNumber(checkoutItem.price);
    const totalWithShippingCAD = finalPriceCAD + (isCart ? getEffectiveShippingCAD() : 0);
    const creationTitle = isCart ? cart.map(i => `${i.title} (x${i.quantity})`).join(', ') : checkoutItem.title;
    
    if (db) {
      try {
        const orderPayload = {
          customerName: checkoutForm.name,
          customerEmail: checkoutForm.email,
          customerAddress: `${checkoutForm.address}, ${checkoutForm.city}, ${checkoutForm.zip}`,
          paymentMethod: checkoutForm.paymentMethod,
          consentLoi25: true,
          status: 'received',
          createdAt: serverTimestamp(),
          currency: currency,
          shippingCAD: isCart ? getEffectiveShippingCAD() : 0,
          priceCAD: finalPriceCAD,
          convertedPrice: formatPriceNum(totalWithShippingCAD)
        };

        if (isCart) {
          orderPayload.items = cart.map(i => ({
            id: i.id,
            title: i.title,
            price: i.price,
            quantity: i.quantity,
            wood: i.wood || "N/A",
            dimensions: i.dimensions || "N/A",
            mediums: i.mediums || "N/A"
          }));
          orderPayload.creationTitle = creationTitle;
          orderPayload.creationId = "cart-" + Date.now();
        } else {
          orderPayload.creationId = checkoutItem.id;
          orderPayload.creationTitle = checkoutItem.title;
        }

        const docRef = await addDoc(collection(db, 'orders'), orderPayload);
        docId = docRef.id;
      } catch (err) {
        console.error("Erreur lors de la sauvegarde de la commande :", err);
      }
    }

    // Notification courriel immédiate à l'atelier via FormSubmit
    fetch("https://formsubmit.co/ajax/evan.patruno@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        _subject: `Nouvelle commande #${docId} - ${creationTitle}`,
        Numero_Commande: docId,
        Client: checkoutForm.name,
        Courriel: checkoutForm.email,
        Adresse_Livraison: `${checkoutForm.address}, ${checkoutForm.city}, ${checkoutForm.zip}`,
        Oeuvre: creationTitle,
        Montant_Total_CAD: `${totalWithShippingCAD} $ CAD`,
        Mode_Paiement: checkoutForm.paymentMethod === 'interac' ? 'Virement Interac (info@evanpatruno.ca)' : 'Facture / Lien de paiement Stripe sécurisé',
        Consentement_Loi25: 'Accepté'
      })
    }).catch(err => console.error("Erreur notification courriel commande :", err));
    
    const orderData = {
      orderId: docId,
      creationTitle,
      priceCAD: totalWithShippingCAD,
      customerName: checkoutForm.name,
      customerEmail: checkoutForm.email,
      customerAddress: `${checkoutForm.address}, ${checkoutForm.city}, ${checkoutForm.zip}`,
      paymentMethod: checkoutForm.paymentMethod,
      wood: isCart ? (cart[0]?.wood || "N/A") : (checkoutItem.wood || "N/A"),
      dimensions: isCart ? (cart[0]?.dimensions || "N/A") : (checkoutItem.dimensions || "N/A"),
      mediums: isCart ? (cart[0]?.mediums || "N/A") : (checkoutItem.mediums || "N/A"),
      date: new Date().toLocaleDateString('fr-FR')
    };

    setCheckoutSubmitting(false);
    setPurchaseCertificate(orderData);
    setCheckoutItem(null);
    if (isCart) {
      setCart([]);
    }
  };

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    if (!trackingOrderId.trim()) {
      setTrackingError("Veuillez saisir un numéro de commande.");
      return;
    }
    setTrackingError("");
    setTrackedOrder(null);
    try {
      const docRef = doc(db, "orders", trackingOrderId.trim());
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setTrackedOrder({ id: docSnap.id, ...docSnap.data() });
      } else {
        setTrackingError("Aucune commande trouvée avec cet identifiant. Vérifiez le format (ex: 2cT9...)");
      }
    } catch (err) {
      console.error("Error fetching order status:", err);
      setTrackingError("Une erreur est survenue lors de la recherche. Veuillez réessayer.");
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    if (!db) return;
    try {
      await setDoc(doc(db, 'orders', orderId), { status: newStatus }, { merge: true });
      showToast("✅ Statut de la commande mis à jour avec succès !");
    } catch (err) {
      console.error("Erreur lors de la mise à jour du statut :", err);
      showToast("Une erreur est survenue lors de la mise à jour.", "error");
    }
  };

  const resetBuilder = () => {
    setBuilderStep(1);
    setProjectData({
      type: '',
      wood: '',
      epoxy: '',
      legs: '',
      dimensions: '',
      notes: '',
      name: '',
      email: '',
      phone: '',
      fileBase64: '',
      fileName: '',
      fileSize: '',
      cloudLink: ''
    });
    setBuilderSubmitted(false);
  };

  // Qualificateur Chatbot Config
  const contextQuestions = {
    '🪵 Table sur mesure': { key: 'wood_detail', msg: '🌲 Quelle essence de bois préférez-vous ?', choices: ['Noyer noir', 'Frêne massif', 'Cèdre sauvage', 'Pas de préférence'] },
    '💎 Bijou unique': { key: 'jewelry_type', msg: '💍 Quel type de bijou recherchez-vous ?', choices: ['Pendentif', 'Bague', 'Boucles d\'oreilles', 'Sur-mesure'] },
    '⚡ Laser & Lichtenberg': { key: 'laser_type', msg: '⚡ Quel type de travail souhaitez-vous ?', choices: ['Gravure Laser 4\'x4\'', 'Découpe de mandalas/logos', 'Fractale de Lichtenberg'] },
    '🎨 Peinture & Toiles': { key: 'art_notes', msg: '🖌️ Quel format de toile ou style recherchez-vous ?', choices: ['Toile Fluid Art (Pouring)', 'Peinture abstraite', 'Autre format'] },
    '⚙️ Impression 3D': { key: 'print3d_type', msg: '⚙️ Quel type d\'impression 3D souhaitez-vous réaliser sur la Bambu P1S ?', choices: ['Figurine / Déco multi-couleurs', 'Prototypage mécanique / Boîtier', 'Autre pièce sur mesure'] },
    '🧶 Bracelet Kumihimo': { key: 'kumihimo_style', msg: '🧶 Quel style de tressage ou couleur préférez-vous ?', choices: ['Tons chauds (Rouge/Or)', 'Tons froids (Bleu/Argent)', 'Autre préférence'] },
    '🚁 Vidéo / Photo Drone': { key: 'drone_job', msg: '🚁 Quel type de prestation drone désirez-vous (DJI Mini 3 Pro) ?', choices: ['Photo Immobilière', 'Suivi de chantier / Paysage', 'Vidéo événementielle'] }
  };

  const chatbotFlow = [
    { key: 'project', msg: '👋 Bonjour ! Je suis l\'assistant virtuel d\'Evan Patruno Art. Quel est votre projet ?', choices: ['🪵 Table sur mesure', '💎 Bijou unique', '⚡ Laser & Lichtenberg', '🎨 Peinture & Toiles', '⚙️ Impression 3D', '🧶 Bracelet Kumihimo', '🚁 Vidéo / Photo Drone'] },
    { key: 'delay', msg: 'Parfait ! Dans quel délai souhaitez-vous concrétiser ce projet ?', choices: ['🔥 Rapidement (0-3 mois)', '📅 Moyen terme (3-6 mois)', '🔭 Je planifie pour plus tard'] },
    { key: 'name', msg: '😊 Super ! Pour personnaliser votre demande, quel est votre prénom ?', input: true, placeholder: 'Votre prénom...' },
    { key: 'contact', msg: 'Comment peut-on vous contacter (courriel ou téléphone) ?', input: true, placeholder: 'Téléphone ou courriel...' }
  ];

  const handleOpenChatbot = () => {
    setChatbotOpen(true);
    setChatbotWidgetActive(false);
    if (chatMessages.length === 0) {
      setChatMessages([
        { sender: 'bot', text: '👋 Bonjour ! Je suis l\'assistant virtuel d\'Evan Patruno Art. Quel est votre projet ?', choices: ['🪵 Table sur mesure', '💎 Bijou unique', '⚡ Laser & Lichtenberg', '🎨 Peinture & Toiles', '⚙️ Impression 3D', '🧶 Bracelet Kumihimo', '🚁 Vidéo / Photo Drone'] }
      ]);
      setChatbotStep(0);
      setChatbotAnswers({});
      setChatbotInputVisible(false);
    }
  };

  const getDynamicFlow = (choiceVal, answersVal) => {
    const selectedProject = answersVal?.project || choiceVal || chatbotAnswers.project;
    const ctxQ = contextQuestions[selectedProject];
    if (ctxQ) {
      return [chatbotFlow[0], ctxQ, ...chatbotFlow.slice(1)];
    }
    return chatbotFlow;
  };

  const handleBotChoice = async (choice) => {
    // Add user message
    setChatMessages(prev => [...prev, { sender: 'user', text: choice }]);
    
    const updatedAnswers = { ...chatbotAnswers };
    const dynamicFlowBefore = getDynamicFlow(choice, chatbotAnswers);
    const currentFlowItem = dynamicFlowBefore[chatbotStep];
    updatedAnswers[currentFlowItem.key] = choice;
    setChatbotAnswers(updatedAnswers);

    const nextStepIndex = chatbotStep + 1;
    setChatbotStep(nextStepIndex);
    
    // Simuler le temps de frappe du bot
    await new Promise(resolve => setTimeout(resolve, 600));

    const dynamicFlowAfter = getDynamicFlow(choice, updatedAnswers);
    if (nextStepIndex >= dynamicFlowAfter.length) {
      // Fin du chatbot : enregistrement dans Firestore
      if (db) {
        try {
          await addDoc(collection(db, 'chatbot_leads'), {
            ...updatedAnswers,
            createdAt: serverTimestamp()
          });
        } catch (err) {
          console.error("Erreur lors de l'enregistrement du lead :", err);
        }
      }
      setChatMessages(prev => [...prev, { sender: 'bot', text: `✅ Merci ${updatedAnswers.name || ''} ! Vos coordonnées ont été enregistrées. Evan va vous recontacter très bientôt.` }]);
      setChatbotInputVisible(false);
      return;
    }

    const nextFlowItem = dynamicFlowAfter[nextStepIndex];
    let nextMsgText = nextFlowItem.msg;
    if (nextFlowItem.key === 'contact') {
      nextMsgText = `${updatedAnswers.name ? updatedAnswers.name + ', comment' : 'Comment'} peut-on vous contacter (courriel ou téléphone) ?`;
    }

    setChatMessages(prev => [...prev, { 
      sender: 'bot', 
      text: nextMsgText, 
      choices: nextFlowItem.choices || null
    }]);

    if (nextFlowItem.input) {
      setChatbotInputVisible(true);
    } else {
      setChatbotInputVisible(false);
    }
  };

  const handleBotSubmitInput = () => {
    const val = chatbotInputValue.trim();
    if (!val) return;
    setChatbotInputValue('');
    handleBotChoice(val);
  };
  const downloadInvoice = (cert) => {
    const printWin = window.open('', '_blank', 'width=850,height=900');
    if (!printWin) {
      showToast("Veuillez autoriser les fenêtres pop-up pour générer le PDF.", "error");
      return;
    }
    const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Facture ${cert.orderId} - Evan Patruno Art</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e0a19; margin: 0; padding: 48px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #873276; padding-bottom: 24px; margin-bottom: 32px; }
    .brand { font-size: 26px; font-weight: 800; color: #1e0a19; letter-spacing: -0.5px; }
    .brand span { color: #b0549c; }
    .doc-title { font-size: 22px; font-weight: 700; color: #873276; text-transform: uppercase; letter-spacing: 2px; text-align: right; }
    .meta { font-size: 13px; color: #555; margin-top: 6px; text-align: right; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 32px; }
    .box { background: #fdf8fc; border: 1px solid #ead6e6; border-radius: 10px; padding: 18px; }
    .box h4 { margin: 0 0 8px; color: #873276; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
    .box p { margin: 4px 0; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
    th { background: #1e0a19; color: #fff; text-align: left; padding: 12px 16px; font-size: 13px; text-transform: uppercase; }
    td { padding: 16px; border-bottom: 1px solid #eee; font-size: 14px; }
    .total-box { margin-left: auto; width: 280px; background: #1e0a19; color: #fff; padding: 18px 22px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; font-size: 18px; font-weight: 700; }
    .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #777; border-top: 1px solid #eee; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">EVAN PATRUNO <span>ART</span></div>
      <div style="font-size:13px;color:#555;margin-top:4px;">Atelier d'Ébénisterie &amp; Résine Époxy • Saint-Jean-sur-Richelieu, QC</div>
      <div style="font-size:13px;color:#555;">info@evanpatruno.ca • 514-567-3249</div>
    </div>
    <div>
      <div class="doc-title">Facture Officielle</div>
      <div class="meta">No. Commande : <strong>${cert.orderId}</strong><br/>Date : ${cert.date}</div>
    </div>
  </div>
  <div class="grid">
    <div class="box">
      <h4>Facturé à</h4>
      <p><strong>${cert.customerName}</strong></p>
      <p>${cert.customerEmail}</p>
      <p>${cert.customerAddress}</p>
    </div>
    <div class="box">
      <h4>Spécifications Techniques</h4>
      <p><strong>Essence de bois :</strong> ${cert.wood}</p>
      <p><strong>Dimensions :</strong> ${cert.dimensions}</p>
      <p><strong>Médiums / Finition :</strong> ${cert.mediums}</p>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description de l'œuvre</th>
        <th style="text-align:right;">Montant</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>${cert.creationTitle}</strong><br/><span style="font-size:12px;color:#666;">Création originale façonnée à la main • Certificat CERT-${cert.orderId}</span></td>
        <td style="text-align:right;font-weight:700;">${cert.priceCAD} $ CAD</td>
      </tr>
    </tbody>
  </table>
  <div class="total-box">
    <span>TOTAL PAYÉ</span>
    <span style="color:#d4af37;">${cert.priceCAD} $ CAD</span>
  </div>
  <div class="footer">
    Merci pour votre confiance et votre acquisition d'une œuvre d'art originale signée Evan Patruno Art.
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;
    printWin.document.write(html);
    printWin.document.close();
  };

  const downloadCertificate = (cert) => {
    const printWin = window.open('', '_blank', 'width=900,height=920');
    if (!printWin) {
      showToast("Veuillez autoriser les fenêtres pop-up pour générer le certificat PDF.", "error");
      return;
    }
    const verifyUrl = `${window.location.origin}/?certId=${encodeURIComponent(cert.orderId)}`;
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(verifyUrl)}`;
    const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Certificat d'Authenticité CERT-${cert.orderId}</title>
  <style>
    body { font-family: 'Georgia', serif; background: #120010; color: #f8fafc; margin: 0; padding: 36px; display: flex; justify-content: center; }
    .cert-frame { width: 100%; max-width: 760px; background: #1e0a19; border: 3px double #d4af37; border-radius: 18px; padding: 48px; text-align: center; box-sizing: border-box; }
    .seal { display: inline-block; padding: 10px 24px; border: 2px solid #d4af37; border-radius: 50px; color: #d4af37; font-size: 12px; letter-spacing: 3px; text-transform: uppercase; font-weight: bold; margin-bottom: 18px; }
    h1 { font-size: 32px; color: #d4af37; margin: 0 0 8px; letter-spacing: 1px; }
    .subtitle { font-size: 12px; text-transform: uppercase; letter-spacing: 3px; color: #cbd5e1; margin-bottom: 30px; }
    .specs { background: rgba(255,255,255,0.04); border: 1px solid rgba(212,175,55,0.35); border-radius: 12px; padding: 24px; text-align: left; margin: 24px 0; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; font-family: 'Segoe UI', sans-serif; font-size: 14px; }
    .specs div strong { color: #d4af37; display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 3px; }
    .footer-row { display: flex; justify-content: space-between; align-items: center; margin-top: 32px; padding-top: 24px; border-top: 1px solid rgba(212,175,55,0.25); }
    .sig { font-family: 'Brush Script MT', cursive; font-size: 34px; color: #d4af37; }
    @media print { body { background: #1e0a19; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="cert-frame">
    <div class="seal">★ SCEAU D'AUTHENTICITÉ ★</div>
    <h1>Certificat d'Authenticité</h1>
    <div class="subtitle">Evan Patruno Art • Registre Officiel des Œuvres</div>
    <p style="font-size:15px;line-height:1.7;color:#e2e8f0;">
      Nous certifions par la présente que l'œuvre décrite ci-dessous est une création originale et unique, entièrement façonnée à la main par l'artiste ébéniste <strong>Evan Patruno</strong> dans son atelier au Québec, Canada.
    </p>
    <div class="specs">
      <div style="grid-column: span 2;"><strong>Titre de l'œuvre</strong>${cert.creationTitle}</div>
      <div><strong>Essence de bois</strong>${cert.wood}</div>
      <div><strong>Dimensions</strong>${cert.dimensions}</div>
      <div><strong>Médiums &amp; Résine</strong>${cert.mediums}</div>
      <div><strong>Acquéreur officiel</strong>${cert.customerName}</div>
      <div><strong>Date d'émission</strong>${cert.date}</div>
      <div><strong>No. de Certificat</strong>CERT-${cert.orderId}</div>
    </div>
    <div class="footer-row">
      <div style="text-align:left;">
        <div class="sig">Evan Patruno</div>
        <div style="font-size:12px;color:#94a3b8;font-family:sans-serif;">Signature de l'Artiste Créateur</div>
      </div>
      <div style="text-align:center;">
        <img src="${qrSrc}" alt="QR Code" style="width:96px;height:96px;border:4px solid #fff;border-radius:8px;background:#fff;" />
        <div style="font-size:10px;color:#94a3b8;margin-top:4px;font-family:sans-serif;">Vérification numérique</div>
      </div>
    </div>
  </div>
  <script>window.onload = () => { setTimeout(() => window.print(), 400); };</script>
</body>
</html>`;
    printWin.document.write(html);
    printWin.document.close();
  };

  const params = new URLSearchParams(window.location.search);
  const queryCertId = params.get('certId');
  if (queryCertId) {
    return (
      <div className="cert-verify-page">
        <div className="cert-card-glass scroll-reveal visible">
          {certLoading ? (
            <div style={{ padding: '40px' }}>
              <div className="payment-loader" style={{ width: '40px', height: '40px', borderWidth: '4px' }}></div>
              <h3 style={{ color: '#fff', marginTop: '20px' }}>Vérification du certificat d'authenticité...</h3>
            </div>
          ) : certError ? (
            <div style={{ padding: '40px' }}>
              <span style={{ fontSize: '3rem' }}>❌</span>
              <h2 style={{ color: '#fff', marginTop: '15px', fontFamily: 'var(--font-heading)' }}>Erreur de Vérification</h2>
              <p style={{ color: 'var(--text-secondary)', margin: '15px 0' }}>{certError}</p>
              <a href="/" className="btn-primary" style={{ display: 'inline-block', marginTop: '10px' }}>Retourner au site</a>
            </div>
          ) : certData ? (
            <div>
              <div className="cert-seal-gold">
                ★ CERTIFIE ★
              </div>
              <h1 style={{ color: '#fff', fontSize: '1.8rem', fontFamily: 'var(--font-heading)', marginBottom: '5px' }}>
                Certificat d'Authenticité
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '25px' }}>
                Enregistrement Numérique Officiel
              </p>
              
              <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '25px', textAlign: 'left', marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'block' }}>Artiste :</span>
                  <strong style={{ color: '#fff', fontSize: '1.05rem' }}>Evan Patruno</strong>
                </div>
                
                <div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'block' }}>Œuvre(s) certifiée(s) :</span>
                  <strong style={{ color: '#fff', fontSize: '1.05rem' }}>
                    {certData.items ? certData.items.map(i => `${i.title} (x${i.quantity})`).join(', ') : certData.creationTitle}
                  </strong>
                </div>

                {certData.items && certData.items[0] && (
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'block' }}>Détails techniques :</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      Bois : {certData.items[0].wood || 'N/A'} • Dimensions : {certData.items[0].dimensions || 'N/A'} • Médiums : {certData.items[0].mediums || 'N/A'}
                    </span>
                  </div>
                )}

                <div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'block' }}>Acquéreur :</span>
                  <strong style={{ color: '#fff', fontSize: '0.95rem' }}>{certData.customerName}</strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'block' }}>Date d'enregistrement :</span>
                  <strong style={{ color: '#fff', fontSize: '0.95rem' }}>
                    {certData.createdAt ? new Date(certData.createdAt.seconds * 1000).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR')}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'block' }}>Identifiant du registre :</span>
                  <code style={{ color: '#d4af37', fontWeight: 'bold' }}>{certData.id}</code>
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '20px' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic', margin: 0 }}>
                  Cette œuvre d'art est certifiée originale, façonnée à la main à l'atelier d'art Evan Patruno au Québec.
                </p>
                <div className="cert-signature-name">Evan Patruno</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Signature de l'Artiste</div>
              </div>
              
              <a href="/" className="btn-secondary" style={{ display: 'inline-block', marginTop: '30px', padding: '10px 20px', borderRadius: '10px' }}>
                Retourner sur art.evanpatruno.ca
              </a>
            </div>
          ) : (
            <div>
              <p style={{ color: 'var(--text-secondary)' }}>Chargement...</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell" data-mood={galleryFilter}>
      {/* Soft Animated Background: Liquid Epoxy Nebula + Floating Gold Mica Specks (60 FPS GPU) */}
      <div className="ambient-atelier-bg" aria-hidden="true">
        <div className="ambient-aurora-layer">
          <div className="ambient-aurora-blob blob-epoxy-1"></div>
          <div className="ambient-aurora-blob blob-gold-2"></div>
          <div className="ambient-aurora-blob blob-amethyst-3"></div>
          <div className="ambient-aurora-blob blob-rose-4"></div>
        </div>
        <div className="ambient-mica-layer">
          {[
            { left: '6%', bottom: '8%', size: '6px', dur: '14s', delay: '0s' },
            { left: '14%', bottom: '24%', size: '4px', dur: '18s', delay: '2.2s' },
            { left: '22%', bottom: '12%', size: '7px', dur: '16s', delay: '4.5s' },
            { left: '31%', bottom: '32%', size: '5px', dur: '19s', delay: '1.1s' },
            { left: '39%', bottom: '6%', size: '6px', dur: '15s', delay: '3.4s' },
            { left: '48%', bottom: '20%', size: '4px', dur: '17s', delay: '0.8s' },
            { left: '56%', bottom: '14%', size: '7px', dur: '20s', delay: '5.2s' },
            { left: '64%', bottom: '28%', size: '5px', dur: '15.5s', delay: '2.7s' },
            { left: '73%', bottom: '9%', size: '6px', dur: '18.5s', delay: '1.6s' },
            { left: '81%', bottom: '22%', size: '4px', dur: '14.5s', delay: '3.9s' },
            { left: '89%', bottom: '15%', size: '6px', dur: '16.5s', delay: '0.4s' },
            { left: '94%', bottom: '30%', size: '5px', dur: '19.5s', delay: '2.9s' },
            { left: '18%', bottom: '48%', size: '5px', dur: '17.2s', delay: '6.1s' },
            { left: '44%', bottom: '52%', size: '6px', dur: '16.2s', delay: '4.0s' },
            { left: '69%', bottom: '45%', size: '4px', dur: '18.2s', delay: '1.9s' },
            { left: '85%', bottom: '55%', size: '5px', dur: '15.8s', delay: '3.2s' }
          ].map((s, idx) => (
            <span
              key={idx}
              className="ambient-mica-speck"
              style={{
                left: s.left,
                bottom: s.bottom,
                width: s.size,
                height: s.size,
                animationDuration: s.dur,
                animationDelay: s.delay
              }}
            />
          ))}
        </div>
      </div>

      {/* Header/Navigation */}
      <nav id="navbar" className={`header-nav glass ${scrolled ? 'scrolled' : ''}`}>
        <a href="#accueil" className="logo-brand" id="nav-logo" style={{ display: 'flex', alignItems: 'center', height: '100%' }} onClick={() => setMobileMenuOpen(false)}>
          <img src="/assets/logo.png" alt="Evan Patruno Art" style={{ height: '40px', width: 'auto', objectFit: 'contain' }} />
        </a>

        {/* Desktop & Mobile links */}
        <ul className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <li><a href="#accueil" className={`nav-link ${activeSection === 'accueil' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>Accueil</a></li>
          <li><a href="#portfolio" className={`nav-link ${activeSection === 'portfolio' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>Portfolio</a></li>
          <li><a href="#devis" className={`nav-link ${activeSection === 'devis' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>Projet sur Mesure</a></li>
          <li><a href="#historique" className={`nav-link ${activeSection === 'historique' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>Historique</a></li>
          <li><a href="#atelier" className={`nav-link ${activeSection === 'atelier' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>L'Atelier</a></li>
          <li><a href="#contact" className={`nav-link ${activeSection === 'contact' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>Contact</a></li>
          {isAdminLoggedIn && <li><a href="#admin-dashboard" className="nav-link" style={{ color: 'var(--accent-epoxy)' }} onClick={() => setMobileMenuOpen(false)}>Tableau de bord</a></li>}
          <li className="mobile-nav-extras">
            <select
              id="mobile-currency-select"
              name="mobileCurrency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="currency-select"
              aria-label="Sélectionner la devise"
            >
              <option value="CAD">CAD ($)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
            <a href="#devis" className="btn-primary" onClick={() => setMobileMenuOpen(false)}>Créer un Devis</a>
          </li>
        </ul>

        <div className="nav-actions">
          <button
            type="button"
            onClick={() => {
              const order = ['atelier', 'galerie', 'uv'];
              const next = order[(order.indexOf(themeMode) + 1) % order.length];
              setThemeMode(next);
              const messages = {
                atelier: "✨ Ambiance Atelier Prune activée",
                galerie: "☀️ Mode Galerie Claire (Ivoire & Or) activé",
                uv: "🌙 Mode Lumière Noire (UV & Phosphorescent) activé"
              };
              showToast(messages[next]);
            }}
            className={`btn-uv-badge theme-mode-${themeMode} ${themeMode === 'uv' ? 'active-uv' : ''}`}
            title="Changer l'ambiance : Atelier → Galerie Claire → UV Néon"
            aria-label={`Ambiance actuelle : ${themeMode}. Cliquer pour changer.`}
            id="nav-blacklight-btn"
          >
            {themeMode === 'atelier' && <Sparkles size={14} className="theme-mode-icon" />}
            {themeMode === 'galerie' && <Sun size={14} className="theme-mode-icon" />}
            {themeMode === 'uv' && <Moon size={14} className="theme-mode-icon" />}
            <span className="theme-mode-label">
              {themeMode === 'atelier' ? 'Atelier' : themeMode === 'galerie' ? 'Clair' : 'UV'}
            </span>
          </button>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="btn-cart-nav"
            id="nav-cart-btn"
            aria-label={`Ouvrir le panier (${cart.reduce((sum, i) => sum + i.quantity, 0)} articles)`}
          >
            <ShoppingBag size={16} />
            <span><span className="cart-label-text">Panier </span><span className="cart-count-num">({cart.reduce((sum, i) => sum + i.quantity, 0)})</span></span>
          </button>
          <a href="#devis" className="btn-cta-nav" id="nav-cta-btn">Créer un Devis</a>
          <div className="currency-dropdown-container">
            <select 
              id="desktop-currency-select"
              name="currency"
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
              className="currency-select"
              aria-label="Sélectionner la devise"
            >
              <option value="CAD">CAD ($)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>

        <button 
          className="mobile-nav-toggle" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          id="menu-toggle"
        >
          {mobileMenuOpen ? (
            <X size={22} />
          ) : (
            <>
              <span style={{ display: 'block', width: '24px', height: '2px', backgroundColor: 'currentColor', marginBottom: '6px' }}></span>
              <span style={{ display: 'block', width: '20px', height: '2px', backgroundColor: 'currentColor', marginBottom: '6px' }}></span>
              <span style={{ display: 'block', width: '24px', height: '2px', backgroundColor: 'currentColor' }}></span>
            </>
          )}
        </button>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        
        {/* HERO SECTION */}
        <section id="accueil" className="hero-section">
          <div className="hero-split-layout animate-slide-up">
            <div className="hero-content-col">
              <div className="badge">
                <span className="badge-dot"></span>
                <span>Atelier d'art • Fait main au Québec</span>
              </div>
              
              <h1 className="hero-title">
                Plusieurs <span className="wood">arts</span>, une <span className="epoxy">passion</span>
              </h1>
              
              <p className="hero-description">
                Ébénisterie époxy, sculptures Orbéus, bijoux et créations sur mesure au Québec.
              </p>
              
              <div className="hero-ctas">
                <a href="#portfolio" className="btn-primary">Voir la galerie</a>
                <a href="#devis" className="btn-secondary">Sur mesure</a>
              </div>
            </div>

            <div className="hero-showcase-wrapper">
              {(() => {
                const currentSlide = HERO_SLIDES[heroSlideIdx] || HERO_SLIDES[0];
                return (
                  <a
                    href="#portfolio"
                    className={`hero-showcase-card hero-showcase-featured ${heroPaused ? 'is-paused' : ''}`}
                    onClick={() => setGalleryFilter(currentSlide.cat)}
                    onMouseEnter={() => setHeroPaused(true)}
                    onMouseLeave={() => setHeroPaused(false)}
                  >
                    {HERO_SLIDES.map((slide, sIdx) => (
                      <img
                        key={slide.id}
                        src={slide.img}
                        alt={slide.title}
                        className={`hero-showcase-img hero-kenburns-img ${sIdx === heroSlideIdx ? 'is-active' : ''}`}
                        width="600"
                        height="340"
                        decoding="async"
                      />
                    ))}
                    <div className="hero-showcase-overlay">
                      <div className="hero-featured-top">
                        <div className="hero-story-bars" aria-label="Sélectionner une œuvre vedette">
                          {HERO_SLIDES.map((slide, sIdx) => (
                            <button
                              key={slide.id}
                              type="button"
                              className={`hero-story-bar ${sIdx < heroSlideIdx ? 'done' : ''} ${sIdx === heroSlideIdx ? 'active' : ''}`}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setHeroSlideIdx(sIdx);
                              }}
                              aria-label={`Voir ${slide.title}`}
                            >
                              <span key={`${sIdx}-${heroSlideIdx}`} className="hero-story-fill" />
                            </button>
                          ))}
                        </div>
                        <span className="hero-showcase-badge">{currentSlide.badge}</span>
                      </div>
                      <div className="hero-featured-bottom">
                        <div className="hero-showcase-text">
                          <strong>{currentSlide.title}</strong>
                          <span>{currentSlide.sub}</span>
                        </div>
                        <button
                          type="button"
                          className="hero-open-piece-btn"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const found = visibleCreations.find((p) => String(p.id) === String(currentSlide.id));
                            if (found) handleOpenItemDetails(found);
                          }}
                        >
                          Voir →
                        </button>
                      </div>
                    </div>
                  </a>
                );
              })()}

              <div className="hero-showcase-subgrid">
                {[
                  {
                    cat: 'table',
                    badge: '🪵 Mobilier & Époxy',
                    title: 'Tables Rivières',
                    sub: 'Frêne massif & pigments nacrés',
                    img: '/assets/table-ronde-turquoise.webp'
                  },
                  {
                    cat: 'jewelry',
                    badge: '💎 14 Pendentifs',
                    title: 'Bijoux Bois de Rose',
                    sub: 'Bois précieux & résine polie',
                    img: '/assets/bijoux/1792105593282.webp'
                  },
                  {
                    cat: 'laser',
                    badge: '🎨 Art & Laser 4\'×4\'',
                    title: 'Toiles & Gravures',
                    sub: 'Fluid Art & découpe précision',
                    img: '/assets/pouring-exoplanete.webp'
                  },
                  {
                    cat: 'lichtenberg',
                    badge: '⚡ Haute Tension',
                    title: 'Fractales 10 000V',
                    sub: 'Gravure électrique sur bois',
                    img: '/assets/lichtenberg-real.webp'
                  }
                ].map((card) => (
                  <a
                    key={card.cat}
                    href="#portfolio"
                    className="hero-showcase-card"
                    onClick={() => setGalleryFilter(card.cat)}
                  >
                    <img src={card.img} alt={card.title} className="hero-showcase-img" width="400" height="300" decoding="async" />
                    <div className="hero-showcase-overlay">
                      <span className="hero-showcase-badge">{card.badge}</span>
                      <div className="hero-showcase-text">
                        <strong>{card.title}</strong>
                        <span>{card.sub}</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className="hero-quick-stats">
              <div className="hero-stat-pill">
                <strong>{visibleCreations.length} Créations</strong>
                <span>Pièces signées 1/1</span>
              </div>
              <div className="hero-stat-pill">
                <strong>Bois Nobles</strong>
                <span>Bois de rose, frêne &amp; noyer</span>
              </div>
              <div className="hero-stat-pill">
                <strong>Laser &amp; 3D</strong>
                <span>Fait au Québec</span>
              </div>
            </div>
          </div>
        </section>

        {/* PORTFOLIO GALLERY */}
        <section id="portfolio" className="scroll-reveal">
          <div className="section-header animate-fade-in portfolio-header-bar">
            <span className="editorial-catalog-tag">N° 01 — GALERIE &amp; ARCHIVES D'ATELIER</span>
            <h2 className="section-title">Mes Créations</h2>
            <p className="section-subtitle">
              Explorez mon travail à travers les différents domaines d'artisanat. Chaque pièce est entièrement unique et fabriquée dans mon atelier.
            </p>
            <div className="portfolio-mobile-tools" role="group" aria-label="Outils galerie mobile">
              <button
                type="button"
                className={`portfolio-tool-btn ${mobileSearchOpen || gallerySearch || onlyAvailableFilter || gallerySort !== 'default' ? 'active' : ''}`}
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                aria-label="Rechercher et filtrer"
                title="Rechercher et trier"
              >
                <Search size={16} />
              </button>
              <button
                type="button"
                className={`portfolio-tool-btn ${mobileGalleryView === 'grid' ? 'active' : ''}`}
                onClick={() => setMobileGalleryView('grid')}
                aria-label="Vue grille 2 colonnes"
                title="Grille"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`portfolio-tool-btn ${mobileGalleryView === 'list' ? 'active' : ''}`}
                onClick={() => setMobileGalleryView('list')}
                aria-label="Vue large 1 colonne"
                title="Liste"
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {/* Filter Bar with Live Artwork Counters (#17) */}
          <div className="gallery-filters" id="gallery-filter-bar">
            <button 
              className={`filter-btn ${galleryFilter === 'all' ? 'active' : ''}`}
              onClick={() => setGalleryFilter('all')}
              id="filter-all"
            >
              <span className="filter-label-desktop">Tout voir</span>
              <span className="filter-label-mobile">Tout</span>
              <span className="filter-count-pill">{visibleCreations.length}</span>
            </button>
            <button 
              className={`filter-btn ${galleryFilter === 'lumiere' ? 'active' : ''}`}
              onClick={() => setGalleryFilter('lumiere')}
              id="filter-lumiere"
            >
              <span className="filter-label-desktop">✨ Sculptures Lumineuses</span>
              <span className="filter-label-mobile">✨ Orbéus</span>
              <span className="filter-count-pill">{visibleCreations.filter(i => i.category === 'lumiere').length}</span>
            </button>
            <button 
              className={`filter-btn ${galleryFilter === 'table' ? 'active' : ''}`}
              onClick={() => setGalleryFilter('table')}
              id="filter-tables"
            >
              <span className="filter-label-desktop">🪵 Tables &amp; Mobilier</span>
              <span className="filter-label-mobile">🪵 Tables</span>
              <span className="filter-count-pill">{visibleCreations.filter(i => i.category === 'table').length}</span>
            </button>
            <button 
              className={`filter-btn ${galleryFilter === 'jewelry' ? 'active' : ''}`}
              onClick={() => setGalleryFilter('jewelry')}
              id="filter-jewelry"
            >
              <span className="filter-label-desktop">💎 Bijoux Résine</span>
              <span className="filter-label-mobile">💎 Bijoux</span>
              <span className="filter-count-pill">{visibleCreations.filter(i => i.category === 'jewelry').length}</span>
            </button>
            <button 
              className={`filter-btn ${galleryFilter === 'lichtenberg' ? 'active' : ''}`}
              onClick={() => setGalleryFilter('lichtenberg')}
              id="filter-lichtenberg"
            >
              <span className="filter-label-desktop">⚡ Lichtenberg</span>
              <span className="filter-label-mobile">⚡ Fractales</span>
              <span className="filter-count-pill">{visibleCreations.filter(i => i.category === 'lichtenberg').length}</span>
            </button>
            <button 
              className={`filter-btn ${galleryFilter === 'laser' ? 'active' : ''}`}
              onClick={() => setGalleryFilter('laser')}
              id="filter-laser"
            >
              <span className="filter-label-desktop">🎨 Gravure &amp; Laser</span>
              <span className="filter-label-mobile">🎨 Toiles</span>
              <span className="filter-count-pill">{visibleCreations.filter(i => i.category === 'laser').length}</span>
            </button>
            <button 
              className={`filter-btn ${galleryFilter === 'sold' ? 'active' : ''}`}
              onClick={() => setGalleryFilter('sold')}
              id="filter-sold"
            >
              <span className="filter-label-desktop">📜 Projets Réalisés</span>
              <span className="filter-label-mobile">📜 Vendus</span>
              <span className="filter-count-pill">{visibleCreations.filter(i => i.status === 'sold').length}</span>
            </button>
          </div>

          {(galleryFilter === 'lumiere' || galleryFilter === 'all') && (
            <div className={`glass orbeus-cta-banner ${galleryFilter === 'all' ? 'orbeus-only-mobile' : ''}`}>
              <div className="orbeus-banner-full">
                <span style={{ fontSize: '0.94rem', color: 'var(--text-primary)' }}>
                  Envie de tester les <strong>45 inserts</strong> dans le simulateur LED en direct ou comparer l’échelle Mini vs Grand Format ?
                </span>
                <a
                  href="https://orbeus-boutique.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  style={{ padding: '10px 20px', fontSize: '0.88rem' }}
                >
                  Ouvrir le Configurateur Orbéus →
                </a>
              </div>
              <a
                href="https://orbeus-boutique.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="orbeus-banner-compact"
              >
                <span>✨ Configurateur Orbéus · 45 inserts LED</span>
                <ChevronRight size={17} style={{ flexShrink: 0 }} />
              </a>
            </div>
          )}

          {/* Search, In-Stock Quick Filter & Sort Toolbar (#3, #4) */}
          <div className={`gallery-toolbar ${mobileSearchOpen || gallerySearch || onlyAvailableFilter ? 'mobile-tools-open' : ''}`}>
            <div className="gallery-toolbar-search-row">
              <div className="gallery-search-box">
                <Search size={16} className="gallery-search-icon" />
                <input
                  id="gallery-search"
                  name="gallerySearch"
                  type="text"
                  className="gallery-search-input"
                  placeholder="Rechercher une œuvre..."
                  value={gallerySearch}
                  onChange={(e) => setGallerySearch(e.target.value)}
                  aria-label="Rechercher dans la galerie"
                />
                {gallerySearch && (
                  <button
                    type="button"
                    className="gallery-search-clear"
                    onClick={() => setGallerySearch('')}
                    aria-label="Effacer la recherche"
                  >
                    &times;
                  </button>
                )}
              </div>

              <div className="gallery-view-toggle" role="group" aria-label="Disposition de la galerie">
                <button
                  type="button"
                  className={`gallery-view-btn ${mobileGalleryView === 'grid' ? 'active' : ''}`}
                  onClick={() => setMobileGalleryView('grid')}
                  aria-label="Vue grille 2 colonnes"
                  title="Grille"
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  className={`gallery-view-btn ${mobileGalleryView === 'list' ? 'active' : ''}`}
                  onClick={() => setMobileGalleryView('list')}
                  aria-label="Vue large 1 colonne"
                  title="Liste détaillée"
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            <div className="gallery-toolbar-actions">
              <button
                type="button"
                className={`stock-toggle-btn ${onlyAvailableFilter ? 'active' : ''}`}
                onClick={() => setOnlyAvailableFilter(!onlyAvailableFilter)}
              >
                <span className="status-dot available"></span>
                <span className="stock-label-desktop">En stock uniquement ({visibleCreations.filter(i => i.status === 'available').length})</span>
                <span className="stock-label-mobile">En stock ({visibleCreations.filter(i => i.status === 'available').length})</span>
              </button>

              <select
                id="gallery-sort-select"
                name="gallerySort"
                className="gallery-sort-select"
                value={gallerySort}
                onChange={(e) => setGallerySort(e.target.value)}
                aria-label="Trier les créations"
              >
                <option value="default">Tri : Atelier</option>
                <option value="available-first">Tri : Disponibles</option>
                <option value="price-asc">Tri : Prix ↑</option>
                <option value="price-desc">Tri : Prix ↓</option>
              </select>
            </div>
          </div>

          {/* Museum Gallery Grid (#9, #11) */}
          <div className={`gallery-grid ${mobileGalleryView === 'grid' ? 'mobile-grid-2' : 'mobile-grid-1'}`} id="portfolio-grid">
            {displayedPortfolio.map((item, idx) => {
              const catalogNumber = String(idx + 1).padStart(2, '0');
              const isBentoDesktop = isBentoAll && (idx === 0 || idx === 5);
              const isBentoMobile = (isBentoAll && (idx === 0 || idx === 5)) || (!isBentoAll && filteredPortfolio.length % 2 === 1 && idx === 0);
              return (
                <div 
                  key={item.id} 
                  className={`art-card glass ${isBentoDesktop ? 'bento-span-desktop' : ''} ${isBentoMobile ? 'bento-span-mobile' : ''}`}
                  id={`portfolio-item-${item.id}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleOpenItemDetails({ ...item, catalogNumber })}
                  onMouseMove={handleCardTiltMove}
                  onMouseLeave={handleCardTiltLeave}
                >
                  <div className="art-image-wrapper">
                    <span className={`art-badge ${item.category}`}>{item.category === 'lumiere' ? 'Orbéus' : item.categoryName}</span>
                    <span className="museum-catalog-pill">PIÈCE #{catalogNumber}</span>
                    {blacklightMode && (
                      <span className="uv-glow-tag">✨ Éclat UV &amp; Rétroéclairage LED</span>
                    )}
                    <div className="art-epoxy-sheen" aria-hidden="true"></div>
                    <img src={item.image} alt={item.title} className="art-image" width="600" height="450" loading="lazy" decoding="async" />
                    {item.status === 'available' && !item.price.toLowerCase().includes('demande') && (
                      <button
                        type="button"
                        className="art-quick-fab"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(item);
                        }}
                        aria-label={`Ajouter ${item.title} au panier`}
                        title="Ajouter au panier"
                      >
                        <ShoppingBag size={14} />
                      </button>
                    )}
                  </div>
                  
                  <div className="art-info">
                    <div>
                      <div className="museum-plaque-header">
                        <span className="museum-plaque-ref">ARCHIVE N° {catalogNumber} • PIÈCE SIGNÉE 1/1</span>
                        {reviewsSummary[item.id] && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#fbbf24' }}>
                            <span>★</span>
                            <strong>{reviewsSummary[item.id].avgRating}</strong>
                            <span style={{ color: 'var(--text-muted)' }}>({reviewsSummary[item.id].count})</span>
                          </span>
                        )}
                      </div>
                      <h3 className="art-title">{item.title}</h3>
                      <p className="art-desc">{item.desc}</p>
                    </div>
                    
                    {(item.wood || item.dimensions || item.mediums) && (
                      <div className="art-specs museum-plaque-specs">
                        {item.wood && <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span>{item.category === 'lumiere' ? '💡' : '🪵'}</span> <span><strong>{item.category === 'lumiere' ? 'Matériaux :' : 'Bois :'}</strong> {item.wood}</span></div>}
                        {item.dimensions && <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span>📏</span> <span><strong>Dimensions :</strong> {item.dimensions}</span></div>}
                        {item.mediums && <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span>✨</span> <span><strong>{item.category === 'lumiere' ? 'Finition & LED :' : 'Matériaux :'}</strong> {item.mediums}</span></div>}
                      </div>
                    )}

                    <div className="art-footer" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'stretch', width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '6px 12px' }}>
                        <span className="art-status">
                          <span className={`status-dot ${item.status}`}></span>
                          {item.statusText}
                        </span>
                        <span className="art-price">{formatPrice(item.price)}</span>
                      </div>
                      {item.status === 'available' && !item.price.toLowerCase().includes('demande') ? (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(item);
                          }}
                          className="btn-primary art-card-mobile-quick-action" 
                          style={{ padding: '8px 16px', fontSize: '0.85rem', width: '100%', marginTop: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                        >
                          <ShoppingBag size={14} />
                          <span className="quick-add-desktop">Ajouter au panier</span>
                          <span className="quick-add-mobile">Ajouter</span>
                        </button>
                      ) : (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            openCustomBuilderForItem(item);
                          }}
                          className="btn-secondary art-card-mobile-quick-action" 
                          style={{ padding: '8px 16px', fontSize: '0.85rem', width: '100%', marginTop: '5px' }}
                        >
                          Sur Mesure
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredPortfolio.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
              <p style={{ marginBottom: '12px' }}>Aucune création ne correspond à votre recherche.</p>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setGalleryFilter('all');
                  setGallerySearch('');
                  setOnlyAvailableFilter(false);
                }}
                style={{ padding: '10px 20px', fontSize: '0.88rem' }}
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}

          {filteredPortfolio.length > INITIAL_GALLERY_COUNT && galleryFilter === 'all' && !gallerySearch.trim() && !onlyAvailableFilter && (
            <div style={{ textAlign: 'center', marginTop: '34px' }}>
              <button
                type="button"
                className="btn-secondary gallery-load-more-btn"
                onClick={() => setShowAllGallery(!showAllGallery)}
              >
                {showAllGallery
                  ? "Réduire (10 premières œuvres)"
                  : `Voir les ${filteredPortfolio.length - INITIAL_GALLERY_COUNT} autres œuvres (${filteredPortfolio.length})`}
              </button>
            </div>
          )}
        </section>

        {/* MATERIALS & TECH SECTION */}
        <section id="materials" className="rounded-section scroll-reveal">
          <div className="section-header">
            <span className="editorial-catalog-tag">N° 02 — SAVOIR-FAIRE &amp; TECHNOLOGIES</span>
            <h2 className="section-title">Ce que je peux produire</h2>
            <p className="section-subtitle">
              De l'ébénisterie d'art de luxe à la haute technologie de fabrication : explorez mes capacités de production et d'artisanat.
            </p>
          </div>

          <div className="pigments-grid">
            {craftCapabilities.map((item, idx) => (
              <div
                key={idx}
                className="pigment-card glass capability-card"
                role="button"
                tabIndex={0}
                onClick={() => handleCapabilityClick(item.type)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCapabilityClick(item.type);
                  }
                }}
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="capability-photo"
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="capability-icon">
                  {item.icon}
                </div>
                <div className="capability-body">
                  <h3 className="pigment-name">
                    <span className="capability-title-full">{item.name}</span>
                    <span className="capability-title-short">{item.shortName || item.name}</span>
                  </h3>
                  <p className="pigment-desc">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>



        {/* CARE GUIDE SECTION */}
        <section id="entretien" className="scroll-reveal">
          <div className="section-header">
            <h2 className="section-title">Guide d'Entretien &amp; de Durabilité</h2>
            <p className="section-subtitle">
              Conseils professionnels pour préserver l'éclat de vos mobiliers, toiles, bijoux et pièces imprimées en 3D.
            </p>
          </div>

          <div className="care-guide-container">
            {[
              { title: 'Mobilier en Bois & Époxy', emoji: '🪵', content: 'Nettoyage doux avec un chiffon microfibre humide. Évitez les produits abrasifs, protégez de la lumière directe prolongée du soleil et utilisez des sous-plats pour les objets chauds. Appliquez une huile protectrice (Rubio/Osmo) tous les 1 à 2 ans sur la partie bois.' },
              { title: 'Toiles & Peintures Acryliques', emoji: '🎨', content: 'Dépoussiérez uniquement avec un plumeau doux ou un pinceau sec et propre. Évitez l\'eau ou les chiffons humides sur la couche picturale. Conservez vos toiles à l\'abri de l\'humidité extrême et de l\'exposition directe au soleil.' },
              { title: 'Bijoux Résine & Bracelets Kumihimo', emoji: '💎', content: 'Évitez de vaporiser du parfum ou d\'appliquer des crèmes directement sur le bijou. Retirez vos bijoux et bracelets Kumihimo avant la douche, la piscine ou le sport pour préserver l\'éclat des fibres tressées et de la résine.' },
              { title: 'Impression 3D (PLA / PETG)', emoji: '⚙️', content: 'Les pièces imprimées en 3D (Bambu P1S) ne doivent pas être exposées à des températures supérieures à 50°C (comme dans une voiture en été) sous peine de ramollissement et déformation. Nettoyez à l\'eau tiède savonneuse.' }
            ].map((item, idx) => (
              <div key={idx} className={`care-accordion-item glass ${activeAccordion === idx ? 'active' : ''}`}>
                <button 
                  className="care-accordion-header"
                  onClick={() => setActiveAccordion(activeAccordion === idx ? null : idx)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>{item.emoji}</span>
                    <span>{item.title}</span>
                  </span>
                  <span className="care-accordion-icon" style={{ transform: activeAccordion === idx ? 'rotate(180deg)' : 'none', display: 'inline-block' }}>▼</span>
                </button>
                <div 
                  className="care-accordion-content" 
                  style={{ maxHeight: activeAccordion === idx ? '200px' : '0', transition: 'all 0.3s ease-out' }}
                >
                  <div className="care-accordion-content-inner">
                    {item.content}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="rounded-section scroll-reveal">
          <div className="section-header">
            <h2 className="section-title">Foire Aux Questions (FAQ)</h2>
            <p className="section-subtitle">
              Retrouvez toutes les réponses concernant nos processus, nos technologies laser, 3D, drone et nos bois.
            </p>
          </div>

          <div className="faq-search-wrapper">
            <span className="faq-search-icon">🔍</span>
            <input 
              id="faq-search"
              name="faqSearch"
              type="text" 
              className="faq-search-input"
              placeholder="Rechercher une question ou un mot-clé (ex: laser, résine, délai)..."
              value={faqSearchQuery}
              onChange={(e) => setFaqSearchQuery(e.target.value)}
            />
          </div>

          <div className="faq-category-filters">
            {[
              { id: 'all', label: 'Toutes les catégories' },
              { id: 'general', label: '📅 Général & Délais' },
              { id: 'wood', label: '🪵 Ébénisterie & Résine' },
              { id: '3dprint', label: '⚙️ Impression 3D' },
              { id: 'laser', label: '📐 Découpe & Laser' },
              { id: 'drone', label: '🚁 Réglementation Drone' }
            ].map((cat) => (
              <button
                key={cat.id}
                className={`faq-filter-btn ${faqActiveCategory === cat.id ? 'active' : ''}`}
                onClick={() => setFaqActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="care-guide-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
            {faqItems
              .filter(item => {
                const matchesCat = faqActiveCategory === 'all' || item.category === faqActiveCategory;
                const matchesQuery = item.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) || 
                                     item.answer.toLowerCase().includes(faqSearchQuery.toLowerCase());
                return matchesCat && matchesQuery;
              })
              .map((item, idx) => (
                <div key={idx} className={`care-accordion-item glass ${faqActiveAccordion === idx ? 'active' : ''}`}>
                  <button 
                    className="care-accordion-header"
                    onClick={() => setFaqActiveAccordion(faqActiveAccordion === idx ? null : idx)}
                    style={{ textAlign: 'left' }}
                  >
                    <span style={{ fontWeight: '600', color: '#fff' }}>{item.question}</span>
                    <span className="care-accordion-icon" style={{ transform: faqActiveAccordion === idx ? 'rotate(180deg)' : 'none', display: 'inline-block' }}>▼</span>
                  </button>
                  <div 
                    className="care-accordion-content" 
                    style={{ maxHeight: faqActiveAccordion === idx ? '250px' : '0', transition: 'all 0.3s ease-out' }}
                  >
                    <div className="care-accordion-content-inner" style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.9rem' }}>
                      {item.answer}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* CUSTOM INQUIRY BUILDER */}
        <section id="devis" className="scroll-reveal" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="section-header">
            <span className="editorial-catalog-tag">N° 03 — ATELIER DE CONCEPTION SUR MESURE</span>
            <h2 className="section-title">Créez votre Projet Personnalisé</h2>
            <p className="section-subtitle">
              Vous avez une idée précise ? Utilisez notre configurateur interactif pour définir vos besoins et recevoir une proposition sur mesure.
            </p>
          </div>

          <div className="builder-card glass" id="custom-builder-container">
            <div className="builder-header">
              <span className="builder-title-step">
                {builderStep === 1 && "Étape 1 : Type de création"}
                {builderStep === 2 && "Étape 2 : Matériaux & Design"}
                {builderStep === 3 && "Étape 3 : Dimensions & Détails"}
                {builderStep === 4 && "Étape 4 : Vos Coordonnées"}
              </span>
              
              <div className="builder-steps">
                <span className={`builder-step-dot ${builderStep === 1 ? 'active' : builderStep > 1 ? 'completed' : ''}`} id="step-dot-1">1</span>
                <span className={`builder-step-dot ${builderStep === 2 ? 'active' : builderStep > 2 ? 'completed' : ''}`} id="step-dot-2">2</span>
                <span className={`builder-step-dot ${builderStep === 3 ? 'active' : builderStep > 3 ? 'completed' : ''}`} id="step-dot-3">3</span>
                <span className={`builder-step-dot ${builderStep === 4 ? 'active' : builderStep > 4 ? 'completed' : ''}`} id="step-dot-4">4</span>
              </div>
            </div>

            <div className="builder-content">
              {!builderSubmitted ? (
                <>
                  {/* Step 1: Project Type */}
                  {builderStep === 1 && (
                    <div className="choices-grid" id="builder-step-1">
                      <div 
                        className={`choice-card ${projectData.type === 'Table rivière' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Table rivière')}
                        id="choice-table"
                      >
                        <div className="choice-icon"><Hammer size={24} /></div>
                        <span className="choice-title">Table rivière</span>
                        <span className="choice-desc">Mobilier haut de gamme en bois massif & résine</span>
                      </div>

                      <div 
                        className={`choice-card ${projectData.type === 'Planche de présentation' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Planche de présentation')}
                        id="choice-presentation-board"
                      >
                        <div className="choice-icon"><ChefHat size={24} /></div>
                        <span className="choice-title">Planche de présentation</span>
                        <span className="choice-desc">Planches à découper, de service &amp; charcuterie en bois et époxy</span>
                      </div>

                      <div 
                        className={`choice-card ${projectData.type === 'Bijou en bois/époxy' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Bijou en bois/époxy')}
                        id="choice-jewelry"
                      >
                        <div className="choice-icon"><Gem size={24} /></div>
                        <span className="choice-title">Bijoux artisanaux</span>
                        <span className="choice-desc">Colliers, pendentifs et bagues uniques</span>
                      </div>

                      <div 
                        className={`choice-card ${projectData.type === 'Fractale de Lichtenberg' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Fractale de Lichtenberg')}
                        id="choice-lichtenberg"
                      >
                        <div className="choice-icon"><Zap size={24} /></div>
                        <span className="choice-title">Art Lichtenberg</span>
                        <span className="choice-desc">Brûlures électriques haute tension</span>
                      </div>

                      <div 
                        className={`choice-card ${projectData.type === 'Découpe & Gravure laser' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Découpe & Gravure laser')}
                        id="choice-laser"
                      >
                        <div className="choice-icon"><Scissors size={24} /></div>
                        <span className="choice-title">Gravure Laser 4'x4'</span>
                        <span className="choice-desc">Découpes et gravures grand format</span>
                      </div>

                      <div 
                        className={`choice-card ${projectData.type === 'Impression 3D' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Impression 3D')}
                        id="choice-print3d"
                      >
                        <div className="choice-icon"><Printer size={24} /></div>
                        <span className="choice-title">Impression 3D</span>
                        <span className="choice-desc">Pièces multi-couleurs Bambu P1S</span>
                      </div>

                      <div 
                        className={`choice-card ${projectData.type === 'Bracelet Kumihimo' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Bracelet Kumihimo')}
                        id="choice-kumihimo"
                      >
                        <div className="choice-icon"><Sparkles size={24} /></div>
                        <span className="choice-title">Bracelet Kumihimo</span>
                        <span className="choice-desc">Tissage traditionnel fait main</span>
                      </div>

                      <div 
                        className={`choice-card ${projectData.type === 'Photo/Vidéo Drone' ? 'selected' : ''}`}
                        onClick={() => selectProjectType('Photo/Vidéo Drone')}
                        id="choice-drone"
                      >
                        <div className="choice-icon"><Camera size={24} /></div>
                        <span className="choice-title">Imagerie Drone</span>
                        <span className="choice-desc">Photos/Vidéos 4K DJI Mini 3 Pro</span>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Custom options based on project type */}
                  {builderStep === 2 && (
                    <div className="choices-grid" id="builder-step-2">
                      {/* For Wood & Resin projects (Tables, Boards, Jewelry, Lichtenberg, Laser) */}
                      {['Table rivière', 'Planche de présentation', 'Bijou en bois/époxy', 'Fractale de Lichtenberg', 'Découpe & Gravure laser'].includes(projectData.type) && (
                        <>
                          {(() => {
                            const slabClass = getWoodSlabClass(projectData.wood);
                            const river = getEpoxyRiverPalette(projectData.epoxy);
                            return (
                              <div className="live-material-preview" style={{ gridColumn: '1 / -1' }}>
                                <div className={`live-preview-slab-box ${slabClass}`}>
                                  {!river.none && (
                                    <svg
                                      viewBox="0 0 300 92"
                                      preserveAspectRatio="none"
                                      className="live-epoxy-river-svg"
                                      style={{ '--river-glow': river.glow }}
                                      aria-hidden="true"
                                    >
                                      <defs>
                                        <linearGradient id="epRiverGrad" x1="0" y1="0" x2="1" y2="1">
                                          <stop offset="0%" stopColor={river.c1} />
                                          <stop offset="52%" stopColor={river.c2} />
                                          <stop offset="100%" stopColor={river.c1} />
                                        </linearGradient>
                                      </defs>
                                      <path
                                        d="M112,0 C138,24 98,50 124,74 C132,82 118,88 114,92 L188,92 C172,72 206,46 180,22 C170,12 182,4 186,0 Z"
                                        fill="url(#epRiverGrad)"
                                      />
                                      <path
                                        d="M132,0 C152,26 118,52 142,76 L154,76 C134,52 164,26 146,0 Z"
                                        fill="rgba(255,255,255,0.24)"
                                        className="live-river-shimmer"
                                      />
                                    </svg>
                                  )}
                                </div>
                                <div className="live-preview-caption">
                                  <span className="live-preview-tag">Aperçu en direct</span>
                                  <strong>
                                    {(projectData.wood || 'Noyer noir').split('(')[0].trim()} ×{' '}
                                    {river.none ? 'Bois massif pur' : (projectData.epoxy || 'Turquoise Caraïbes').split('(')[0].trim()}
                                  </strong>
                                  {projectData.legs && <small>Piétement : {projectData.legs}</small>}
                                </div>
                              </div>
                            );
                          })()}
                          <div className="builder-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="wood-select">1. Essence de bois privilégiée (Nuancier Tactile)</label>
                            <div className="material-swatches-grid">
                              {[
                                { value: "Bois de rose (Précieux, nuances chaudes & sombres)", name: "Bois de Rose", note: "Précieux, spécial bijoux", swatchClass: "swatch-cherry" },
                                { value: "Noyer noir (Foncé, grain riche)", name: "Noyer Noir", note: "Foncé, grain riche", swatchClass: "swatch-walnut" },
                                { value: "Érable (Clair, très robuste)", name: "Érable Madré", note: "Clair, très robuste", swatchClass: "swatch-maple" },
                                { value: "Cèdre (Chaud, excellent parfum, résistant)", name: "Cèdre Rouge", note: "Chaud & aromatique", swatchClass: "swatch-cedar" },
                                { value: "Cerisier (Ambré, grain fin)", name: "Cerisier", note: "Ambré, grain fin", swatchClass: "swatch-cherry" },
                                { value: "Autre / Je ne sais pas encore", name: "À conseiller", note: "Selon votre décor", swatchClass: "swatch-custom-wood" }
                              ].map((w) => (
                                <button
                                  type="button"
                                  key={w.value}
                                  className={`swatch-pill-card ${projectData.wood === w.value ? 'active' : ''}`}
                                  onClick={() => setProjectData(prev => ({ ...prev, wood: w.value }))}
                                >
                                  <span className={`swatch-circle ${w.swatchClass}`}></span>
                                  <span className="swatch-text">
                                    <strong>{w.name}</strong>
                                    <small>{w.note}</small>
                                  </span>
                                </button>
                              ))}
                            </div>
                            <select 
                              id="wood-select"
                              className="builder-select" 
                              value={projectData.wood}
                              onChange={(e) => setProjectData(prev => ({ ...prev, wood: e.target.value }))}
                              style={{ marginTop: '10px' }}
                            >
                              <option value="">Ou sélectionnez dans la liste...</option>
                              <option value="Bois de rose (Précieux, nuances chaudes & sombres)">Bois de rose (Précieux, nuances chaudes & sombres)</option>
                              <option value="Noyer noir (Foncé, grain riche)">Noyer noir (Foncé, grain riche)</option>
                              <option value="Érable (Clair, très robuste)">Érable (Clair, très robuste)</option>
                              <option value="Cèdre (Chaud, excellent parfum, résistant)">Cèdre (Chaud, excellent parfum)</option>
                              <option value="Cerisier (Ambré, grain fin)">Cerisier (Ambré, grain fin)</option>
                              <option value="Autre / Je ne sais pas encore">Autre / Pas de préférence</option>
                            </select>
                          </div>

                          <div className="builder-form-group" style={{ gridColumn: '1 / -1', marginTop: '12px' }}>
                            <label htmlFor="epoxy-select">2. Pigments de Résine Époxy &amp; Finition</label>
                            <div className="material-swatches-grid epoxy-swatches-grid">
                              {[
                                { value: "Bleu Abysse Translucide", name: "Bleu Abysse", note: "Translucide profond", swatchClass: "pigment-abyss" },
                                { value: "Turquoise Caraïbes Cristallin", name: "Turquoise", note: "Lagon cristallin", swatchClass: "pigment-turquoise" },
                                { value: "Vert Émeraude Nacré (Pigments Métalliques)", name: "Vert Émeraude", note: "Nacré métallique", swatchClass: "pigment-emerald" },
                                { value: "Noir Fumé Translucide (Look Moderne)", name: "Noir Fumé", note: "Moderne & sobre", swatchClass: "pigment-smoke" },
                                { value: "Doré / Cuivré Métallique Scintillant", name: "Or 24K & Cuivre", note: "Éclat précieux", swatchClass: "pigment-gold" },
                                { value: "Améthyste Violet Translucide", name: "Améthyste", note: "Violet cosmique", swatchClass: "pigment-amethyst" },
                                { value: "Rouge Lave & Bronze Nacré", name: "Rouge Lave", note: "Magma & bronze", swatchClass: "pigment-lava" },
                                { value: "Résine Transparente Limpide (Fini Verre)", name: "Cristal Pur", note: "Effet verre limpide", swatchClass: "pigment-crystal" }
                              ].map((p) => (
                                <button
                                  type="button"
                                  key={p.value}
                                  className={`swatch-pill-card ${projectData.epoxy === p.value ? 'active' : ''}`}
                                  onClick={() => setProjectData(prev => ({ ...prev, epoxy: p.value }))}
                                >
                                  <span className={`swatch-circle ${p.swatchClass}`}></span>
                                  <span className="swatch-text">
                                    <strong>{p.name}</strong>
                                    <small>{p.note}</small>
                                  </span>
                                </button>
                              ))}
                            </div>
                            <select 
                              id="epoxy-select" 
                              className="builder-select"
                              value={projectData.epoxy}
                              onChange={(e) => setProjectData(prev => ({ ...prev, epoxy: e.target.value }))}
                              style={{ marginTop: '10px' }}
                            >
                              <option value="">Toutes les nuances &amp; options...</option>
                              <option value="Bleu Abysse Translucide">🌊 Bleu Abysse Translucide</option>
                              <option value="Bleu Océan &amp; Vagues Blanches (Effet Mer)">🌊 Bleu Océan &amp; Vagues Blanches (Effet Mer)</option>
                              <option value="Turquoise Caraïbes Cristallin">🏝️ Turquoise Caraïbes Cristallin</option>
                              <option value="Vert Émeraude Nacré (Pigments Métalliques)">🍃 Vert Émeraude Nacré (Pigments Métalliques)</option>
                              <option value="Noir Fumé Translucide (Look Moderne)">🌑 Noir Fumé Translucide (Look Moderne)</option>
                              <option value="Noir Onyx Opaque (Contraste Saisissant)">⚫ Noir Onyx Opaque (Contraste Saisissant)</option>
                              <option value="Doré / Cuivré Métallique Scintillant">✨ Doré / Cuivré Métallique Scintillant</option>
                              <option value="Rouge Lave &amp; Bronze Nacré">🔥 Rouge Lave &amp; Bronze Nacré</option>
                              <option value="Améthyste Violet Translucide">🔮 Améthyste Violet Translucide</option>
                              <option value="Résine Transparente Limpide (Fini Verre)">💎 Résine Transparente Limpide (Fini Verre)</option>
                              <option value="Couleur Personnalisée sur Mesure">🎨 Autre couleur sur mesure (à spécifier)</option>
                              <option value="Pas d'époxy (Bois brut ou gravure seule)">🪵 Sans résine / Fini naturel (Bois brut)</option>
                            </select>
                          </div>
                        </>
                      )}

                      {/* For 3D Printing projects */}
                      {projectData.type === 'Impression 3D' && (
                        <>
                          <div className="builder-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="filament-select">Matériau / Filament d'Impression</label>
                            <select 
                              id="filament-select"
                              className="builder-select" 
                              value={projectData.wood}
                              onChange={(e) => setProjectData(prev => ({ ...prev, wood: e.target.value }))}
                            >
                              <option value="">Sélectionnez un matériau...</option>
                              <option value="PLA (Standard, biodégradable, grand choix de couleurs)">PLA (Standard, excellent fini)</option>
                              <option value="PETG (Résistant aux intempéries et chocs)">PETG (Robuste, extérieur)</option>
                              <option value="TPU (Flexible / Caoutchouteux)">TPU (Flexible, joints/coques)</option>
                              <option value="Autre / Je ne sais pas">Autre / Conseil requis</option>
                            </select>
                          </div>

                          <div className="builder-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="printcolor-select">Style de couleur &amp; Finition</label>
                            <select 
                              id="printcolor-select" 
                              className="builder-select"
                              value={projectData.epoxy}
                              onChange={(e) => setProjectData(prev => ({ ...prev, epoxy: e.target.value }))}
                            >
                              <option value="">Sélectionnez un style...</option>
                              <option value="Couleur unie simple">Couleur unie simple</option>
                              <option value="Multi-couleurs précis (Bambu AMS)">Multi-couleurs précis (Bambu AMS)</option>
                              <option value="Phosphorescent (Glow in the dark)">Phosphorescent (Glow-in-the-dark)</option>
                              <option value="Transparent / Translucide">Transparent / Translucide</option>
                            </select>
                          </div>
                        </>
                      )}

                      {/* For Kumihimo bracelets */}
                      {projectData.type === 'Bracelet Kumihimo' && (
                        <>
                          <div className="builder-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="cord-select">Type de fil / Cordon</label>
                            <select 
                              id="cord-select"
                              className="builder-select" 
                              value={projectData.wood}
                              onChange={(e) => setProjectData(prev => ({ ...prev, wood: e.target.value }))}
                            >
                              <option value="">Sélectionnez une matière...</option>
                              <option value="Soie artificielle (Lisse, brillant et élégant)">Soie artificielle (Finition brillante)</option>
                              <option value="Coton ciré (Mat, style rustique et solide)">Coton ciré (Style mat/naturel)</option>
                              <option value="Polyester haute résistance (Idéal sport/eau)">Polyester robuste</option>
                            </select>
                          </div>

                          <div className="builder-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="kumihimo-colors">Préférences de couleurs (ex: Bleu, Blanc, Or)</label>
                            <input 
                              type="text" 
                              id="kumihimo-colors"
                              className="builder-input"
                              placeholder="Indiquez les couleurs souhaitées..."
                              value={projectData.epoxy}
                              onChange={(e) => setProjectData(prev => ({ ...prev, epoxy: e.target.value }))}
                            />
                          </div>
                        </>
                      )}

                      {/* For Drone photography/videography */}
                      {projectData.type === 'Photo/Vidéo Drone' && (
                        <>
                          <div className="builder-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="drone-service">Type de service requis</label>
                            <select 
                              id="drone-service"
                              className="builder-select" 
                              value={projectData.wood}
                              onChange={(e) => setProjectData(prev => ({ ...prev, wood: e.target.value }))}
                            >
                              <option value="">Sélectionnez un service...</option>
                              <option value="Prises de vue Immobilières (Vente/Promotion)">Immobilier (Photos &amp; Vidéos)</option>
                              <option value="Inspection de toiture / structures">Inspection de structures</option>
                              <option value="Paysage / Suivi de chantier de construction">Suivi de chantier / Paysage</option>
                              <option value="Événementiel / Créatif">Événementiel / Créatif</option>
                            </select>
                          </div>

                          <div className="builder-form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="drone-format">Format &amp; Résolution de livraison</label>
                            <select 
                              id="drone-format"
                              className="builder-select" 
                              value={projectData.epoxy}
                              onChange={(e) => setProjectData(prev => ({ ...prev, epoxy: e.target.value }))}
                            >
                              <option value="">Sélectionnez un format...</option>
                              <option value="4K Horizontal standard (YouTube, Web, TV)">4K Horizontal (Standard)</option>
                              <option value="9:16 Vertical (Idéal TikTok, Instagram Reels)">9:16 Vertical (Réseaux sociaux)</option>
                              <option value="Les deux formats (Optimisation complète)">Les deux formats (Complet)</option>
                            </select>
                          </div>
                        </>
                      )}

                      {/* Table legs configurator (Only for tables) */}
                      {projectData.type === 'Table rivière' && (
                        <div className="builder-form-group" style={{ gridColumn: '1 / -1', marginTop: '20px' }}>
                          <label>Style de piétement (Pattes de table)</label>
                          <div className="legs-grid">
                            {[
                              { id: 'trapeze', title: 'Pieds Trapèze / H', emoji: '🪵', desc: 'Acier noir, style industriel moderne' },
                              { id: 'x-shape', title: 'Pieds en X', emoji: '❌', desc: 'Design croisé classique et stable' },
                              { id: 'hairpin', title: 'Pieds Épingle', emoji: '📍', desc: 'Look vintage mid-century épuré' },
                              { id: 'spider', title: 'Pieds Mikado (Araignée)', emoji: '🕷️', desc: 'Pied central idéal pour les tables rondes' }
                            ].map((leg) => (
                              <div 
                                key={leg.id} 
                                className={`leg-card ${projectData.legs === leg.title ? 'active' : ''}`}
                                onClick={() => setProjectData(prev => ({ ...prev, legs: leg.title }))}
                              >
                                <div className="leg-check">✓</div>
                                <div className="leg-image-placeholder" style={{ fontSize: '1.8rem' }}>{leg.emoji}</div>
                                <div className="leg-card-title">{leg.title}</div>
                                <div className="leg-card-price" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{leg.desc}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Step 3: Dimensions & Notes */}
                  {builderStep === 3 && (
                    <div className="choices-grid" id="builder-step-3" style={{ display: 'flex', flexDirection: 'column' }}>
                      {['Table rivière', 'Planche de présentation'].includes(projectData.type) ? (
                        <div className="builder-form-group">
                          <label>Dimensions souhaitées (pouces)</label>
                          <div className="presets-grid">
                            {projectData.type === 'Planche de présentation' ? [
                              { id: 'small', title: 'Petite planche', desc: '10" x 14" x 0.75" (Apéro/Service)', dimensions: '14" x 10" x 0.75"' },
                              { id: 'medium', title: 'Moyenne planche', desc: '12" x 18" x 1.0" (Standard)', dimensions: '18" x 12" x 1.0"' },
                              { id: 'large', title: 'Grande planche', desc: '16" x 24" x 1.25" (Charcuterie géante)', dimensions: '24" x 16" x 1.25"' },
                              { id: 'custom', title: 'Sur mesure', desc: 'Définissez vos propres dimensions', dimensions: 'custom' }
                            ].map(p => (
                              <div 
                                key={p.id}
                                className={`preset-card glass ${projectData.presetSize === p.id ? 'active' : ''}`}
                                onClick={() => handleSelectPreset(p.id, p.dimensions)}
                                style={{
                                  padding: '12px',
                                  borderRadius: '12px',
                                  border: projectData.presetSize === p.id ? '2px solid var(--accent-epoxy)' : '1px solid var(--border-color)',
                                  cursor: 'pointer',
                                  background: projectData.presetSize === p.id ? 'rgba(176, 84, 156, 0.1)' : 'transparent',
                                  textAlign: 'center',
                                  transition: 'all 0.3s'
                                }}
                              >
                                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#fff' }}>{p.title}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{p.desc}</div>
                              </div>
                            )) : [
                              { id: 'small', title: 'Table Basse', desc: '36" x 20" x 1.5"', dimensions: '36" x 20" x 1.5"' },
                              { id: 'medium', title: 'Table de repas moyenne', desc: '60" x 36" x 1.75" (4-6 pers.)', dimensions: '60" x 36" x 1.75"' },
                              { id: 'large', title: 'Table de repas grande', desc: '84" x 40" x 2.0" (6-8 pers.)', dimensions: '84" x 40" x 2.0"' },
                              { id: 'custom', title: 'Sur mesure', desc: 'Définissez vos propres dimensions', dimensions: 'custom' }
                            ].map(p => (
                              <div 
                                key={p.id}
                                className={`preset-card glass ${projectData.presetSize === p.id ? 'active' : ''}`}
                                onClick={() => handleSelectPreset(p.id, p.dimensions)}
                                style={{
                                  padding: '12px',
                                  borderRadius: '12px',
                                  border: projectData.presetSize === p.id ? '2px solid var(--accent-epoxy)' : '1px solid var(--border-color)',
                                  cursor: 'pointer',
                                  background: projectData.presetSize === p.id ? 'rgba(176, 84, 156, 0.1)' : 'transparent',
                                  textAlign: 'center',
                                  transition: 'all 0.3s'
                                }}
                              >
                                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#fff' }}>{p.title}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{p.desc}</div>
                              </div>
                            ))}
                          </div>

                          {projectData.presetSize === 'custom' && (
                            <div className="custom-dimensions-inputs">
                              <div className="builder-form-group">
                                <label style={{ fontSize: '0.8rem' }}>Longueur (L - pouces)</label>
                                <input 
                                  type="number" 
                                  className="builder-input" 
                                  placeholder='ex: 18'
                                  value={projectData.length || ''}
                                  onChange={(e) => handleCustomDimensionChange('length', e.target.value)}
                                />
                              </div>
                              <div className="builder-form-group">
                                <label style={{ fontSize: '0.8rem' }}>Largeur (W - pouces)</label>
                                <input 
                                  type="number" 
                                  className="builder-input" 
                                  placeholder='ex: 12'
                                  value={projectData.width || ''}
                                  onChange={(e) => handleCustomDimensionChange('width', e.target.value)}
                                />
                              </div>
                              <div className="builder-form-group">
                                <label style={{ fontSize: '0.8rem' }}>Épaisseur (T - pouces)</label>
                                <input 
                                  type="number" 
                                  step="0.25"
                                  className="builder-input" 
                                  placeholder='ex: 1'
                                  value={projectData.thickness || ''}
                                  onChange={(e) => handleCustomDimensionChange('thickness', e.target.value)}
                                />
                              </div>
                            </div>
                          )}
                          {(() => {
                            const weight = calculateEstimatedWeight();
                            if (!weight) return null;
                            return (
                              <div className="weight-calculator-badge glass scroll-reveal" style={{ marginTop: '10px', padding: '12px 18px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(176, 84, 156, 0.08)', border: '1px solid rgba(176, 84, 156, 0.25)' }}>
                                <span style={{ fontSize: '1.2rem' }}>⚖️</span>
                                <div>
                                  <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: '600' }}>Poids théorique estimé :</div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    Environ <strong>{weight.kg} kg</strong> ({weight.lbs} lbs) <span style={{ color: 'var(--text-muted)' }}>(pour le plateau seul)</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ) : (
                        <div className="builder-form-group">
                          <label htmlFor="input-dimensions">Dimensions approximatives (ex: 30" x 60" ou en mm)</label>
                          <input 
                            type="text" 
                            id="input-dimensions"
                            className="builder-input" 
                            placeholder="Entrez les dimensions souhaitées"
                            value={projectData.dimensions}
                            onChange={(e) => setProjectData(prev => ({ ...prev, dimensions: e.target.value }))}
                          />
                        </div>
                      )}

                      <div className="builder-form-group">
                        <label htmlFor="textarea-notes">Détails ou instructions spécifiques</label>
                        <textarea 
                          id="textarea-notes"
                          className="builder-textarea" 
                          placeholder="Décrivez votre vision pour cette pièce unique (forme, usage, style de grain, etc.)"
                          value={projectData.notes}
                          onChange={(e) => setProjectData(prev => ({ ...prev, notes: e.target.value }))}
                        ></textarea>
                      </div>

                      <div className="builder-form-group">
                        <label>Fichier de conception ou croquis (optionnel)</label>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                          Importez un croquis ou modèle (.jpg, .png, .svg, .stl) OU insérez un lien de partage (Google Drive, Thingiverse) ci-dessous.
                        </p>
                        
                        {projectData.fileBase64 ? (
                          <div className="file-upload-preview-container">
                            {projectData.fileBase64.startsWith('data:image/') ? (
                              <img src={projectData.fileBase64} alt="Preview" className="file-upload-preview" />
                            ) : (
                              <div className="file-upload-preview" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', fontSize: '1.2rem' }}>📄</div>
                            )}
                            <div className="file-upload-meta">
                              <div className="file-upload-filename">{projectData.fileName}</div>
                              <div className="file-upload-size">{projectData.fileSize}</div>
                            </div>
                            <button 
                              type="button" 
                              className="file-upload-remove"
                              onClick={() => setProjectData(prev => ({ ...prev, fileBase64: '', fileName: '', fileSize: '' }))}
                            >
                              &times;
                            </button>
                          </div>
                        ) : (
                          <div 
                            className="file-upload-wrapper"
                            onClick={() => document.getElementById('builder-file-input').click()}
                          >
                            <span>📁 Cliquez pour choisir un fichier</span>
                            <input 
                              type="file" 
                              id="builder-file-input" 
                              style={{ display: 'none' }} 
                              accept=".jpg,.jpeg,.png,.svg,.stl,.dxf,.obj"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  if (file.size > 2 * 1024 * 1024) {
                                    showToast("Le fichier dépasse 2 Mo. Veuillez privilégier un lien cloud ci-dessous.", "error");
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = (uploadEvent) => {
                                    setProjectData(prev => ({
                                      ...prev,
                                      fileBase64: uploadEvent.target.result,
                                      fileName: file.name,
                                      fileSize: (file.size / 1024).toFixed(1) + ' KB'
                                    }));
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </div>
                        )}
                      </div>

                      {/* Client live pricing estimate card */}
                      {(() => {
                        const est = calculateLiveEstimate(projectData);
                        if (!est) return null;
                        return (
                          <div className="estimate-card glass" style={{
                            marginTop: '25px',
                            padding: '20px',
                            borderRadius: '16px',
                            border: '1px solid rgba(176, 84, 156, 0.3)',
                            background: 'linear-gradient(135deg, rgba(30, 10, 25, 0.9) 0%, rgba(18, 0, 16, 0.95) 100%)',
                            boxShadow: '0 8px 32px 0 rgba(176, 84, 156, 0.15)'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-epoxy)', fontWeight: '600', marginBottom: '10px' }}>
                              <Sparkles size={18} />
                              <span>Estimation de Devis en Temps Réel</span>
                            </div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#fff', margin: '10px 0' }}>
                              {est.min.toLocaleString('fr-CA')} $ - {est.max.toLocaleString('fr-CA')} $ CAD
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                              Cette estimation comprend :
                              <ul style={{ paddingLeft: '20px', marginTop: '5px', listStyleType: 'circle' }}>
                                {projectData.wood && <li>Essence : <strong>{projectData.wood.split(' ')[0]}</strong> {est.woodBF ? `(~${est.woodBF} BF)` : ''}</li>}
                                {est.epoxyLiters > 0 && <li>Résine Époxy : <strong>{projectData.epoxy ? projectData.epoxy.split(' ')[0] : 'Inclus'}</strong> ({est.epoxyLiters} Litres)</li>}
                                {projectData.legs && <li>Piétement : <strong>{projectData.legs}</strong></li>}
                                <li>Main d'œuvre artisanale &amp; finition haut de gamme</li>
                              </ul>
                            </div>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '12px', fontStyle: 'italic' }}>
                              * Les prix sont indicatifs et dépendent de la complexité finale. Un devis officiel vous sera envoyé après validation de vos croquis.
                            </p>
                          </div>
                        );
                      })()}

                      <div className="builder-form-group">
                        <label htmlFor="input-cloud-link">Lien vers fichier de conception externe (ex: Google Drive, Dropbox, Thingiverse)</label>
                        <input 
                          type="url" 
                          id="input-cloud-link"
                          className="builder-input" 
                          placeholder="https://drive.google.com/... ou https://thingiverse.com/..."
                          value={projectData.cloudLink}
                          onChange={(e) => setProjectData(prev => ({ ...prev, cloudLink: e.target.value }))}
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 4: Contact Form & Summary */}
                  {builderStep === 4 && (
                    <form onSubmit={handleBuilderSubmit} className="choices-grid" id="builder-step-4" style={{ display: 'flex', flexDirection: 'column' }}>
                      <div className="builder-summary">
                        <h4 style={{ marginBottom: '15px', color: 'var(--accent-wood)' }}>Récapitulatif de votre demande :</h4>
                        <div className="summary-row">
                          <span className="summary-label">Projet :</span>
                          <span className="summary-value">{projectData.type || 'Non spécifié'}</span>
                        </div>
                        <div className="summary-row">
                          <span className="summary-label">Bois :</span>
                          <span className="summary-value">{projectData.wood || 'Non spécifié'}</span>
                        </div>
                        <div className="summary-row">
                          <span className="summary-label">Époxy :</span>
                          <span className="summary-value">{projectData.epoxy || 'Non spécifié'}</span>
                        </div>
                        <div className="summary-row">
                          <span className="summary-label">Taille :</span>
                          <span className="summary-value">{projectData.dimensions || 'Non spécifié'}</span>
                        </div>
                        {(() => {
                          const est = calculateLiveEstimate(projectData);
                          if (!est) return null;
                          return (
                            <div className="summary-row" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '10px' }}>
                              <span className="summary-label" style={{ color: 'var(--accent-epoxy)', fontWeight: 'bold' }}>Prix estimé :</span>
                              <span className="summary-value" style={{ color: '#fff', fontWeight: 'bold', fontSize: '1.2rem' }}>{est.min.toLocaleString('fr-CA')} $ - {est.max.toLocaleString('fr-CA')} $ CAD</span>
                            </div>
                          );
                        })()}
                      </div>

                      <div className="builder-form-group">
                        <label htmlFor="builder-name">Votre Nom complet *</label>
                        <input 
                          type="text" 
                          id="builder-name"
                          className="builder-input" 
                          required
                          value={projectData.name}
                          onChange={(e) => setProjectData(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>

                      <div className="form-row">
                        <div className="builder-form-group">
                          <label htmlFor="builder-email">Adresse Courriel *</label>
                          <input 
                            type="email" 
                            id="builder-email"
                            className="builder-input" 
                            required
                            value={projectData.email}
                            onChange={(e) => setProjectData(prev => ({ ...prev, email: e.target.value }))}
                          />
                        </div>
                        <div className="builder-form-group">
                          <label htmlFor="builder-phone">Numéro de Téléphone</label>
                          <input 
                            type="tel" 
                            id="builder-phone"
                            className="builder-input"
                            value={projectData.phone}
                            onChange={(e) => setProjectData(prev => ({ ...prev, phone: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="loi25-consent-box" style={{ marginTop: '14px' }}>
                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer', lineHeight: '1.45' }}>
                          <input
                            type="checkbox"
                            required
                            checked={builderConsentLoi25}
                            onChange={(e) => setBuilderConsentLoi25(e.target.checked)}
                            style={{ marginTop: '3px', accentColor: 'var(--accent-epoxy)' }}
                          />
                          <span>
                            J'accepte que mes renseignements personnels soient recueillis par <strong>Evan Patruno Art</strong> afin d'établir ma soumission, conformément à la{' '}
                            <button type="button" onClick={() => setPrivacyModalOpen(true)} className="loi25-link-btn">
                              Politique de confidentialité (Loi 25 du Québec)
                            </button>. *
                          </span>
                        </label>
                      </div>
                    </form>
                  )}
                </>
              ) : (
                <div className="success-message" id="builder-success">
                  <div className="success-icon"><CheckCircle2 size={36} /></div>
                  <h3 className="success-title">Demande Envoyée !</h3>
                  <p className="success-text">
                    Merci {projectData.name}. Votre demande de devis personnalisé pour un projet de type <strong>{projectData.type}</strong> a bien été enregistrée. Je vais l'étudier et vous recontacter sous 48 heures.
                  </p>
                  <button onClick={resetBuilder} className="btn-secondary" id="reset-builder-btn">Faire une autre demande</button>
                </div>
              )}
            </div>

            {!builderSubmitted && (
              <div className="builder-actions">
                <button 
                  onClick={handlePrevStep} 
                  className="btn-secondary" 
                  disabled={builderStep === 1}
                  style={{ opacity: builderStep === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', gap: '8px' }}
                  id="btn-builder-prev"
                >
                  <ChevronLeft size={16} /> Retour
                </button>
                
                {builderStep < 4 ? (
                  <button 
                    onClick={handleNextStep} 
                    className="btn-primary"
                    disabled={builderStep === 1 && !projectData.type}
                    style={{ opacity: builderStep === 1 && !projectData.type ? 0.45 : 1, cursor: builderStep === 1 && !projectData.type ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    id="btn-builder-next"
                  >
                    Suivant <ChevronRight size={16} />
                  </button>
                ) : (
                  <button 
                    onClick={handleBuilderSubmit} 
                    className="btn-primary" 
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    id="btn-builder-submit"
                  >
                    <Send size={16} /> Envoyer la demande
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* HISTORIQUE DE PROJETS SECTION */}
        <section id="historique" className="scroll-reveal" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="section-header animate-fade-in">
            <span className="editorial-catalog-tag">N° 04 — REGISTRE DES RÉALISATIONS &amp; ESTIMATIONS</span>
            <h2 className="section-title">Historique des Projets &amp; Tarifs</h2>
            <p className="section-subtitle">
              Découvrez nos réalisations passées pour vous inspirer et estimer les tarifs de vos futurs projets sur mesure.
            </p>
          </div>

          <div className="devis-history-wrapper animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
              <div className="glass history-controls-box">
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: '1 1 220px', minWidth: 0, position: 'relative' }}>
                    <input 
                      id="history-search"
                      name="historySearch"
                      type="text" 
                      placeholder="Rechercher (noyer, planche, Tremblay)..." 
                      className="builder-input" 
                      style={{ paddingLeft: '40px', margin: 0, fontSize: '0.9rem', height: '42px', width: '100%' }}
                      value={devisHistorySearch}
                      onChange={(e) => setDevisHistorySearch(e.target.value)}
                    />
                    <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }}>🔍</span>
                  </div>
                  
                  <div className="history-filter-strip" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: 'Toutes les créations' },
                      { id: 'board', label: '🍳 Planches' },
                      { id: 'table', label: '🪵 Tables' },
                      { id: 'jewelry', label: '💎 Bijoux' },
                      { id: 'lichtenberg', label: '⚡ Lichtenberg' },
                      { id: 'laser', label: '🎨 Laser' }
                    ].map(btn => (
                      <button
                        key={btn.id}
                        onClick={() => setDevisHistoryFilter(btn.id)}
                        className={`btn-tab ${devisHistoryFilter === btn.id ? 'active' : ''}`}
                        style={{
                          background: devisHistoryFilter === btn.id ? 'var(--accent-epoxy)' : 'rgba(255,255,255,0.02)',
                          color: '#fff',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                          transition: 'all 0.3s'
                        }}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {(() => {
                const filtered = savedEstimates.filter(est => {
                  const matchSearch = est.title.toLowerCase().includes(devisHistorySearch.toLowerCase()) || 
                                      (est.woodSpecies && est.woodSpecies.toLowerCase().includes(devisHistorySearch.toLowerCase())) ||
                                      (est.notes && est.notes.toLowerCase().includes(devisHistorySearch.toLowerCase()));
                  const matchCat = devisHistoryFilter === 'all' || est.category === devisHistoryFilter;
                  return matchSearch && matchCat;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="glass" style={{ padding: '40px', borderRadius: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      Aucun projet historique ne correspond à votre recherche actuelle.
                    </div>
                  );
                }

                return (
                  <div className="devis-history-grid">
                    {filtered.map((est) => (
                      <div key={est.id} className="glass card-history" style={{ 
                        padding: '24px', 
                        borderRadius: '20px', 
                        border: '1px solid rgba(255,255,255,0.06)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        transition: 'all 0.3s ease',
                        background: 'linear-gradient(135deg, rgba(20, 10, 20, 0.4) 0%, rgba(10, 0, 10, 0.6) 100%)'
                      }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <span style={{ 
                              fontSize: '0.75rem', 
                              padding: '4px 10px', 
                              borderRadius: '20px', 
                              background: 'rgba(176, 84, 156, 0.22)',
                              color: '#f3e5ab',
                              fontWeight: '600',
                              border: '1px solid rgba(212, 175, 55, 0.35)'
                            }}>
                              {est.category === 'board' && '🍳 Planche de service'}
                              {est.category === 'table' && '🪵 Table rivière'}
                              {est.category === 'jewelry' && '💎 Bijou'}
                              {est.category === 'lichtenberg' && '⚡ Lichtenberg'}
                              {est.category === 'laser' && '🎨 Laser'}
                            </span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {est.date ? new Date(est.date).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long' }) : 'Référence'}
                            </span>
                          </div>
                          
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 'bold', color: '#fff', margin: '0 0 10px 0', lineHeight: '1.3' }}>
                            {est.title}
                          </h3>

                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '15px' }}>
                            <div>📏 Dimensions : <strong style={{ color: '#fff' }}>{est.dimensions || 'Non spécifiées'}</strong></div>
                            {est.woodSpecies && <div>🪵 Essence : <strong style={{ color: '#fff' }}>{est.woodSpecies.split(' ')[0]}</strong></div>}
                            {est.epoxyVolume > 0 && <div>💧 Époxy utilisé : <strong style={{ color: '#fff' }}>{est.epoxyVolume} L</strong></div>}
                            {est.laborHours && <div>⏳ Temps requis : <strong style={{ color: '#fff' }}>{est.laborHours} heures</strong></div>}
                          </div>

                          {est.notes && (
                            <p style={{ 
                              fontSize: '0.8rem', 
                              color: 'var(--text-muted)', 
                              fontStyle: 'italic', 
                              background: 'rgba(0,0,0,0.15)', 
                              padding: '10px 14px', 
                              borderRadius: '10px', 
                              margin: '0 0 20px 0',
                              borderLeft: '3px solid var(--accent-epoxy)'
                            }}>
                              "{est.notes}"
                            </p>
                          )}
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '15px', marginTop: '10px' }}>
                            <div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tarif de référence</div>
                              <div style={{ fontSize: '1.35rem', fontWeight: 'bold', color: '#10b981' }}>{est.finalPrice} $ CAD</div>
                            </div>
                            
                            <button
                              onClick={() => {
                                setProjectData({
                                  type: est.category === 'board' ? 'Planche de présentation' : est.category === 'table' ? 'Table rivière' : est.category === 'jewelry' ? 'Bijou en bois/époxy' : est.category === 'lichtenberg' ? 'Fractale de Lichtenberg' : 'Découpe & Gravure laser',
                                  wood: est.woodSpecies || '',
                                  epoxy: est.epoxyVolume > 0 ? "Bleu océan translucide / Turquoise" : "Pas d'époxy (Bois brut ou gravure seule)",
                                  legs: est.category === 'table' ? 'Pieds en X' : '',
                                  dimensions: est.dimensions || '',
                                  length: est.length || '',
                                  width: est.width || '',
                                  thickness: est.thickness || '',
                                  presetSize: est.length ? 'custom' : '',
                                  notes: `Inspiré par la référence historique : "${est.title}".`,
                                  name: '',
                                  email: '',
                                  phone: '',
                                  fileBase64: '',
                                  fileName: '',
                                  fileSize: '',
                                  cloudLink: ''
                                });
                                setBuilderStep(3);
                                setBuilderSubmitted(false);
                                document.getElementById('devis')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="btn-primary"
                              style={{ padding: '8px 12px', fontSize: '0.75rem', borderRadius: '8px', cursor: 'pointer' }}
                            >
                              Utiliser comme base
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
        </section>

        {/* L'ATELIER & BIO */}
        <section id="atelier" className="scroll-reveal">
          <div className="about-grid">
            <div className="about-text-col">
              <span className="editorial-catalog-tag" style={{ alignSelf: 'flex-start', marginBottom: '10px' }}>N° 05 — L'ATELIER &amp; LA SIGNATURE</span>
              <h2 className="section-title" style={{ textAlign: 'left' }}>L'Artiste derrière le Bois</h2>
              <h3>Evan Patruno</h3>
              <p>
                Passionné par le travail manuel et les textures contrastées, je crée sous la signature <strong>Evan Patruno Art</strong>. Mon atelier est un laboratoire où les matières brutes, la technologie moderne et les énergies de la nature fusionnent.
              </p>
              <p>
                Chaque morceau de bois est choisi pour ses imperfections naturelles, ses nœuds et ses courbes, que je mets en valeur par des techniques uniques de résine colorée ou de brûlure haute tension.
              </p>

              <div className="about-features">
                <div className="about-feat-item">
                  <div className="about-feat-icon"><Flame size={20} /></div>
                  <div className="about-feat-text">
                    <h4>Fractales de Lichtenberg (10k Volts)</h4>
                    <p>Technique consistant à faire circuler un arc électrique de haute tension dans le bois pour y graver des motifs semblables à des éclairs.</p>
                  </div>
                </div>

                <div className="about-feat-item">
                  <div className="about-feat-icon"><Sparkles size={20} /></div>
                  <div className="about-feat-text">
                    <h4>Coulées de Résine Époxy de Haute Qualité</h4>
                    <p>Utilisation d'époxy à haute résistance, transparente ou teintée de pigments métalliques fins pour des finitions d'une clarté de miroir.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="about-media-col">
              <div className="about-profile-card glass" id="profile-card">
                <div className="about-image-frame" style={{ overflow: 'hidden' }}>
                  <img src="/assets/evan-photo.webp?v=2" alt="Evan Patruno" width="500" height="500" loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                </div>
                <div className="about-badge-social">
                  <h4 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '4px' }}>Evan Patruno</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Artisan &amp; Créateur</p>
                  
                  <div className="about-social-row">
                    <a href="https://www.instagram.com/evanpatruno.art/" target="_blank" rel="noopener noreferrer" className="social-circle-link" aria-label="Instagram">
                      <Instagram size={18} />
                    </a>
                    <a href="https://www.facebook.com/evanpatruno.EP" target="_blank" rel="noopener noreferrer" className="social-circle-link" aria-label="Facebook">
                      <Facebook size={18} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INSTAGRAM FEED SECTION */}
        <section className="instagram-feed-section scroll-reveal">
          <div className="section-header" style={{ marginBottom: '40px' }}>
            <h2 className="section-title">Suivez mon travail sur Instagram</h2>
            <p className="section-subtitle">
              Découvrez les coulisses de la création et les dernières pièces sorties de l'atelier sur <a href="https://www.instagram.com/evanpatruno.art/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-epoxy)', fontWeight: 'bold' }}>@evanpatruno.art</a>
            </p>
          </div>
          
          <div className="instagram-grid" id="instagram-feed-grid">
            {instagramPosts.map((post) => (
              <a 
                key={post.id} 
                href={post.postUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="instagram-item"
                id={`instagram-post-${post.id}`}
              >
                <img src={post.image} alt={post.caption} className="instagram-img" width="400" height="400" loading="lazy" decoding="async" />
                <div className="instagram-overlay">
                  <p className="instagram-caption">{post.caption}</p>
                  <div className="instagram-stats">
                    <span>❤️ {post.likes}</span>
                    <span>💬 {post.comments}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ORDER TRACKING SECTION */}
        <section id="suivi-commande" className="scroll-reveal" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="section-header">
            <h2 className="section-title">Suivi de Commande en Direct</h2>
            <p className="section-subtitle">
              Entrez votre numéro de commande unique reçu lors de votre achat pour suivre son avancement en temps réel dans notre atelier.
            </p>
          </div>

          <div className="glass order-tracker-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '30px' }}>
            <form onSubmit={handleTrackOrder} className="order-tracker-form">
              <input 
                id="order-tracking-input"
                name="orderTrackingId"
                type="text" 
                className="order-tracker-input"
                placeholder="N° de commande (ex: jx8f2Nf...)"
                value={trackingOrderId}
                onChange={(e) => setTrackingOrderId(e.target.value)}
              />
              <button type="submit" className="btn-primary" style={{ padding: '12px 24px', whiteSpace: 'nowrap' }}>
                Rechercher
              </button>
            </form>

            {trackingError && (
              <p style={{ color: 'var(--accent-laser)', fontSize: '0.9rem', marginTop: '10px' }}>{trackingError}</p>
            )}

            {trackedOrder && (
              <div style={{ marginTop: '30px', animation: 'fadeIn 0.5s ease' }}>
                <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '10px' }}>
                  Commande : <span style={{ color: 'var(--accent-epoxy)' }}>{trackedOrder.id}</span>
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Objet : <strong>{trackedOrder.creationTitle || 'Projet personnalisé'}</strong> — Client : {trackedOrder.customerName}
                </p>

                <div className="order-tracker-stepper">
                  <div 
                    className="order-tracker-progress-line" 
                    style={{ 
                      width: `${
                        trackedOrder.status === 'received' ? 5 :
                        trackedOrder.status === 'production' ? 38 :
                        trackedOrder.status === 'finishing' ? 71 :
                        trackedOrder.status === 'shipped' ? 90 : 5
                      }%` 
                    }}
                  ></div>

                  {[
                    { label: '📦 Commande Reçue', statusKey: 'received' },
                    { label: '⚙️ En fabrication', statusKey: 'production' },
                    { label: '🎨 Finition & Laser', statusKey: 'finishing' },
                    { label: '🚚 Prêt / Expédié', statusKey: 'shipped' }
                  ].map((step, idx) => {
                    const statuses = ['received', 'production', 'finishing', 'shipped'];
                    const currentIdx = statuses.indexOf(trackedOrder.status || 'received');
                    const isCompleted = idx < currentIdx;
                    const isActive = idx === currentIdx;
                    
                    return (
                      <div 
                        key={idx} 
                        className={`order-tracker-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                      >
                        <div className="order-tracker-icon">
                          {idx + 1}
                        </div>
                        <span className="order-tracker-label">{step.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="scroll-reveal">
          <div className="section-header">
            <h2 className="section-title">Discutons de votre projet</h2>
            <p className="section-subtitle">
              Vous avez des questions sur un produit existant, ou souhaitez commander une création personnalisée ? Envoyez-moi un message directement.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-info-col">
              <div className="contact-card-info glass" id="contact-info-card">
                <h3 className="contact-info-title">Mes coordonnées</h3>
                
                <div className="contact-list">
                  <div className="contact-item">
                    <div className="contact-icon-box"><Mail size={18} /></div>
                    <div>
                      <span className="contact-label">Email</span>
                      <p className="contact-value"><a href="mailto:info@evanpatruno.ca">info@evanpatruno.ca</a></p>
                    </div>
                  </div>

                  <div className="contact-item">
                    <div className="contact-icon-box"><Phone size={18} /></div>
                    <div>
                      <span className="contact-label">Téléphone</span>
                      <p className="contact-value">514-567-3249</p>
                    </div>
                  </div>

                  <div className="contact-item">
                    <div className="contact-icon-box"><MapPin size={18} /></div>
                    <div>
                      <span className="contact-label">Localisation</span>
                      <p className="contact-value">Saint-Jean-sur-Richelieu, QC, Canada</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="contact-card-info glass" id="socials-card">
                <h3 className="contact-info-title">Réseaux Sociaux</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Suivez mon quotidien à l'atelier et découvrez les coulisses des prochaines coulées !
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <a href="https://www.instagram.com/evanpatruno.art/" target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, justifyContent: 'center', padding: '12px' }}>
                      <Instagram size={18} /> Instagram
                    </a>
                    <a href="https://www.facebook.com/evanpatruno.EP" target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, justifyContent: 'center', padding: '12px' }}>
                      <Facebook size={18} /> Facebook
                    </a>
                  </div>
                  <a href="https://linktr.ee/evanpatruno.art" target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center', padding: '12px', background: 'linear-gradient(135deg, #39E09B, #2BBD84)', border: 'none', color: '#100010' }}>
                    <Sparkles size={16} /> Visiter mon Linktree
                  </a>
                </div>
              </div>
            </div>

            <div className="contact-form-col glass" id="contact-form-card">
              {!contactSubmitted ? (
                <form onSubmit={handleContactSubmit} className="contact-form" id="contact-form">
                  <div className="form-row">
                    <div className="builder-form-group">
                      <label htmlFor="contact-name">Nom complet *</label>
                      <input 
                        type="text" 
                        id="contact-name" 
                        className="builder-input" 
                        required
                        value={contactData.name}
                        onChange={(e) => setContactData(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div className="builder-form-group">
                      <label htmlFor="contact-email">Email *</label>
                      <input 
                        type="email" 
                        id="contact-email" 
                        className="builder-input" 
                        required
                        value={contactData.email}
                        onChange={(e) => setContactData(prev => ({ ...prev, email: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="builder-form-group">
                    <label htmlFor="contact-subject">Sujet</label>
                    <input 
                      type="text" 
                      id="contact-subject" 
                      className="builder-input"
                      value={contactData.subject}
                      onChange={(e) => setContactData(prev => ({ ...prev, subject: e.target.value }))}
                    />
                  </div>

                  <div className="builder-form-group">
                    <label htmlFor="contact-message">Message *</label>
                    <textarea 
                      id="contact-message" 
                      className="builder-textarea" 
                      required
                      placeholder="Votre message ici..."
                      value={contactData.message}
                      onChange={(e) => setContactData(prev => ({ ...prev, message: e.target.value }))}
                    ></textarea>
                  </div>

                  <div className="loi25-consent-box" style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer', lineHeight: '1.45' }}>
                      <input
                        id="contact-consent-loi25"
                        name="contactConsentLoi25"
                        type="checkbox"
                        required
                        checked={contactConsentLoi25}
                        onChange={(e) => setContactConsentLoi25(e.target.checked)}
                        style={{ marginTop: '3px', accentColor: 'var(--accent-epoxy)' }}
                      />
                      <span>
                        Je consens à ce qu'<strong>Evan Patruno Art</strong> utilise mes coordonnées pour répondre à ma demande, selon la{' '}
                        <button type="button" onClick={() => setPrivacyModalOpen(true)} className="loi25-link-btn">
                          Politique de confidentialité (Loi 25)
                        </button>. *
                      </span>
                    </label>
                  </div>

                  <button type="submit" className="btn-form-submit" id="contact-submit-btn">
                    <Send size={18} /> Envoyer le message
                  </button>
                </form>
              ) : (
                <div className="success-message" id="contact-success">
                  <div className="success-icon"><CheckCircle2 size={36} /></div>
                  <h3 className="success-title">Message Envoyé !</h3>
                  <p className="success-text">
                    Merci {contactData.name}. Votre message a bien été reçu. Je vous répondrai dans les plus brefs délais à l'adresse <strong>{contactData.email}</strong>.
                  </p>
                  <button onClick={() => { setContactSubmitted(false); setContactData({ name: '', email: '', subject: '', message: '' }) }} className="btn-secondary" id="reset-contact-btn">Envoyer un autre message</button>
                </div>
              )}
            </div>
          </div>
        </section>

        {isAdminLoggedIn && (
          <section id="admin-dashboard" className="admin-dashboard">
            <div className="section-header">
              <h2 className="section-title">Tableau de bord Administrateur</h2>
              <p className="section-subtitle">
                Gérez vos créations, estimez les coûts de vos projets sur mesure et consultez l'historique de vos tarifs.
              </p>
            </div>

            {/* ADMIN NAVIGATION TABS */}
            <div className="admin-tabs" style={{ display: 'flex', gap: '15px', marginBottom: '25px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', flexWrap: 'wrap' }}>
              <button 
                onClick={() => setAdminActiveTab('boutique')} 
                className={`btn-tab ${adminActiveTab === 'boutique' ? 'active' : ''}`}
                style={{
                  background: adminActiveTab === 'boutique' ? 'var(--accent-epoxy)' : 'transparent',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <Hammer size={18} />
                Boutique &amp; Catalogue
              </button>
              <button 
                onClick={() => setAdminActiveTab('calculator')} 
                className={`btn-tab ${adminActiveTab === 'calculator' ? 'active' : ''}`}
                style={{
                  background: adminActiveTab === 'calculator' ? 'var(--accent-epoxy)' : 'transparent',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <Calculator size={18} />
                Calculateur de Prix Artisan
              </button>
              <button 
                onClick={() => setAdminActiveTab('feed')} 
                className={`btn-tab ${adminActiveTab === 'feed' ? 'active' : ''}`}
                style={{
                  background: adminActiveTab === 'feed' ? 'var(--accent-epoxy)' : 'transparent',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <History size={18} />
                Flux d'Activité &amp; Devis ({activityFeed.length})
              </button>
              <button 
                onClick={() => setAdminActiveTab('history_records')} 
                className={`btn-tab ${adminActiveTab === 'history_records' ? 'active' : ''}`}
                style={{
                  background: adminActiveTab === 'history_records' ? 'var(--accent-epoxy)' : 'transparent',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.3s'
                }}
              >
                <Search size={18} />
                Historique Devis &amp; Commandes
              </button>
            </div>

            {/* TAB 1: BOUTIQUE & CATALOGUE */}
            {adminActiveTab === 'boutique' && (
              <div className="admin-boutique-tab animate-fade-in">
                {/* ADMIN METRICS PANEL */}
                {(() => {
                  const ordersCount = activityFeed.filter(act => act.type === 'order').length;
                  const totalRevenue = activityFeed
                    .filter(act => act.type === 'order')
                    .reduce((sum, act) => {
                      const raw = act.priceCAD || act.convertedPrice || "0";
                      const val = parseFloat(raw.replace(/[^0-9]/g, '')) || 0;
                      return sum + val;
                    }, 0);
                  const leadsCount = activityFeed.filter(act => act.type === 'project' || act.type === 'inquiry' || act.type === 'chatbot').length;
                  const totalActs = activityFeed.length || 1;
                  const conversionRate = ((ordersCount / totalActs) * 100).toFixed(1);

                  return (
                    <div className="admin-metrics-grid" style={{ marginBottom: '30px' }}>
                      <div className="metric-card glass" style={{ borderLeft: '4px solid var(--accent-epoxy)' }}>
                        <span className="metric-title">Chiffre d'Affaires</span>
                        <span className="metric-value">{totalRevenue.toLocaleString('fr-CA')} $ CAD</span>
                        <span style={{ fontSize: '0.75rem', color: '#10b981' }}>📈 Ventes simulées Stripe</span>
                      </div>
                      <div className="metric-card glass" style={{ borderLeft: '4px solid var(--accent-wood)' }}>
                        <span className="metric-title">Commandes Reçues</span>
                        <span className="metric-value">{ordersCount}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>🛒 Panier &amp; Achat Direct</span>
                      </div>
                      <div className="metric-card glass" style={{ borderLeft: '4px solid var(--accent-voltage)' }}>
                        <span className="metric-title">Prospects / Leads</span>
                        <span className="metric-value">{leadsCount}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>✉️ Formulaires &amp; Chatbot</span>
                      </div>
                      <div className="metric-card glass" style={{ borderLeft: '4px solid var(--accent-laser)' }}>
                        <span className="metric-title">Taux d'Engagement</span>
                        <span className="metric-value">{conversionRate} %</span>
                        <span style={{ fontSize: '0.75rem', color: '#3b82f6' }}>⚡ Taux de conversion</span>
                      </div>
                    </div>
                  );
                })()}

                <div className="admin-dashboard-grid">
                  {/* Form Col */}
                  <div className="admin-form-container glass">
                    <h3 className="contact-info-title" style={{ marginBottom: '20px' }}>
                      {editingCreation ? "Modifier l'œuvre" : "Ajouter une œuvre"}
                    </h3>
                    <form onSubmit={handleSaveCreation} className="contact-form">
                      <div className="builder-form-group">
                        <label htmlFor="form-title">Titre de l'œuvre *</label>
                        <input 
                          type="text" 
                          id="form-title" 
                          className="builder-input" 
                          required 
                          value={adminForm.title}
                          onChange={(e) => setAdminForm(prev => ({ ...prev, title: e.target.value }))}
                        />
                      </div>

                      <div className="form-row">
                        <div className="builder-form-group">
                          <label htmlFor="form-category">Catégorie *</label>
                          <select 
                            id="form-category" 
                            className="builder-select" 
                            value={adminForm.category}
                            onChange={(e) => setAdminForm(prev => ({ ...prev, category: e.target.value }))}
                          >
                            <option value="table">🪵 Table &amp; Mobilier</option>
                            <option value="jewelry">💎 Bijoux</option>
                            <option value="lichtenberg">⚡ Fractale Lichtenberg</option>
                            <option value="laser">🎨 Art Laser &amp; Acrylique</option>
                          </select>
                        </div>

                        <div className="builder-form-group">
                          <label htmlFor="form-status">Statut *</label>
                          <select 
                            id="form-status" 
                            className="builder-select" 
                            value={adminForm.status}
                            onChange={(e) => setAdminForm(prev => ({ ...prev, status: e.target.value }))}
                          >
                            <option value="available">Disponible</option>
                            <option value="sold">Vendu</option>
                            <option value="custom-only">Sur commande</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="builder-form-group">
                          <label htmlFor="form-price">Prix (ex: 1 850 $ ou Sur demande) *</label>
                          <input 
                            type="text" 
                            id="form-price" 
                            className="builder-input" 
                            required 
                            value={adminForm.price}
                            onChange={(e) => setAdminForm(prev => ({ ...prev, price: e.target.value }))}
                          />
                        </div>

                        <div className="builder-form-group">
                          <label htmlFor="form-image">Nom du fichier image (ex: table.png) *</label>
                          <input 
                            type="text" 
                            id="form-image" 
                            className="builder-input" 
                            placeholder="nom-fichier.png (déposé dans public/assets)"
                            required 
                            value={adminForm.image}
                            onChange={(e) => setAdminForm(prev => ({ ...prev, image: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="builder-form-group">
                          <label htmlFor="form-wood">Essence de bois</label>
                          <input 
                            type="text" 
                            id="form-wood" 
                            className="builder-input" 
                            placeholder="Ex: Frêne, Noyer, N/A"
                            value={adminForm.wood}
                            onChange={(e) => setAdminForm(prev => ({ ...prev, wood: e.target.value }))}
                          />
                        </div>

                        <div className="builder-form-group">
                          <label htmlFor="form-dimensions">Dimensions</label>
                          <input 
                            type="text" 
                            id="form-dimensions" 
                            className="builder-input" 
                            placeholder='Ex: 24" x 30", Diamètre 24"'
                            value={adminForm.dimensions}
                            onChange={(e) => setAdminForm(prev => ({ ...prev, dimensions: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="builder-form-group">
                        <label htmlFor="form-mediums">Médiums / Résine / Matériaux</label>
                        <input 
                          type="text" 
                          id="form-mediums" 
                          className="builder-input" 
                          placeholder="Ex: Résine turquoise, Acrylique pouring"
                          value={adminForm.mediums}
                          onChange={(e) => setAdminForm(prev => ({ ...prev, mediums: e.target.value }))}
                        />
                      </div>

                      <div className="builder-form-group">
                        <label htmlFor="form-desc">Description de l'œuvre *</label>
                        <textarea 
                          id="form-desc" 
                          className="builder-textarea" 
                          required 
                          value={adminForm.desc}
                          onChange={(e) => setAdminForm(prev => ({ ...prev, desc: e.target.value }))}
                        ></textarea>
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        {editingCreation && (
                          <button 
                            type="button" 
                            onClick={() => {
                              setEditingCreation(null);
                              setAdminForm({
                                title: '',
                                category: 'table',
                                desc: '',
                                price: '',
                                status: 'available',
                                image: '',
                                wood: '',
                                dimensions: '',
                                mediums: ''
                              });
                            }} 
                            className="btn-secondary" 
                            style={{ flex: 1 }}
                          >
                            Annuler
                          </button>
                        )}
                        <button type="submit" className="btn-form-submit" style={{ flex: 1, marginTop: 0 }}>
                          {editingCreation ? "Enregistrer" : "Créer l'œuvre"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List Col */}
                  <div className="admin-list-container glass">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
                      <h3 className="contact-info-title" style={{ margin: 0 }}>Catalogue Actuel ({creations.length})</h3>
                      <button onClick={() => setIsAdminLoggedIn(false)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Déconnexion</button>
                    </div>
                    
                    <div className="admin-list-scroll">
                      {creations.map((item) => (
                        <div key={item.id} className="admin-item-row">
                          <div className="admin-item-meta">
                            <img src={item.image} alt={item.title} className="admin-item-thumb" />
                            <div className="admin-item-info">
                              <h4>{item.title}</h4>
                              <p>{item.price} • {item.statusText}</p>
                            </div>
                          </div>
                          <div className="admin-item-actions">
                            <button onClick={() => handleSelectEdit(item)} className="btn-admin-edit">Modifier</button>
                            <button onClick={() => handleDeleteCreation(item.id)} className="btn-admin-delete">Supprimer</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ARTISAN PRICING CALCULATOR */}
            {adminActiveTab === 'calculator' && (
              <div className="admin-calculator-tab animate-fade-in">
                <div className="admin-dashboard-grid">
                  {/* Cost Simulator Form */}
                  <div className="admin-form-container glass">
                    <h3 className="contact-info-title" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calculator size={20} style={{ color: 'var(--accent-epoxy)' }} />
                      Simulateur de Devis Artisan
                    </h3>
                    <form onSubmit={handleSaveEstimate} className="contact-form">
                      <div className="builder-form-group">
                        <label htmlFor="calc-title">Titre / Nom du client de la simulation *</label>
                        <input 
                          type="text" 
                          id="calc-title" 
                          className="builder-input" 
                          placeholder="Ex: Planche apéro Sophie, Table Tremblay"
                          required 
                          value={calcForm.title}
                          onChange={(e) => setCalcForm(prev => ({ ...prev, title: e.target.value }))}
                        />
                      </div>

                      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="builder-form-group">
                          <label htmlFor="calc-category">Catégorie *</label>
                          <select 
                            id="calc-category" 
                            className="builder-select"
                            value={calcForm.category}
                            onChange={(e) => {
                              const cat = e.target.value;
                              let defaultEpoxy = '15';
                              let defaultHours = '4';
                              if (cat === 'table') { defaultEpoxy = '35'; defaultHours = '25'; }
                              else if (cat === 'board') { defaultEpoxy = '15'; defaultHours = '4'; }
                              else if (cat === 'jewelry') { defaultEpoxy = '70'; defaultHours = '2'; }
                              else if (cat === 'lichtenberg') { defaultEpoxy = '20'; defaultHours = '3'; }
                              else if (cat === 'laser') { defaultEpoxy = '0'; defaultHours = '1'; }
                              
                              setCalcForm(prev => ({ 
                                ...prev, 
                                category: cat,
                                epoxyPercent: defaultEpoxy,
                                laborHours: defaultHours
                              }));
                            }}
                          >
                            <option value="board">🍳 Planche de présentation</option>
                            <option value="table">🪵 Table &amp; Mobilier</option>
                            <option value="jewelry">💎 Bijoux</option>
                            <option value="lichtenberg">⚡ Fractale Lichtenberg</option>
                            <option value="laser">🎨 Gravure/Découpe Laser</option>
                          </select>
                        </div>

                        <div className="builder-form-group">
                          <label htmlFor="calc-wood">Essence de bois</label>
                          <select 
                            id="calc-wood" 
                            className="builder-select"
                            value={calcForm.woodSpecies}
                            onChange={(e) => {
                              const wood = e.target.value;
                              const price = woodPriceMapping[wood] || 9;
                              setCalcForm(prev => ({ 
                                ...prev, 
                                woodSpecies: wood,
                                woodCostPerBF: String(price)
                              }));
                            }}
                          >
                            <option value="Noyer noir (Foncé, grain riche)">Noyer noir (Foncé)</option>
                            <option value="Érable (Clair, très robuste)">Érable (Clair)</option>
                            <option value="Cèdre (Chaud, excellent parfum, résistant)">Cèdre (Chaud)</option>
                            <option value="Cerisier (Ambré, grain fin)">Cerisier (Ambré)</option>
                            <option value="Autre / Je ne sais pas encore">Autre / Pin</option>
                          </select>
                        </div>
                      </div>

                      {/* Dimensions Section */}
                      <div style={{ padding: '15px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.15)', marginBottom: '15px' }}>
                        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Dimensions Brutes (pouces)</h4>
                        <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                          <div className="builder-form-group">
                            <label htmlFor="calc-length" style={{ fontSize: '0.75rem' }}>Longueur (L)</label>
                            <input 
                              type="number" 
                              id="calc-length" 
                              className="builder-input" 
                              value={calcForm.length}
                              onChange={(e) => setCalcForm(prev => ({ ...prev, length: e.target.value }))}
                            />
                          </div>
                          <div className="builder-form-group">
                            <label htmlFor="calc-width" style={{ fontSize: '0.75rem' }}>Largeur (W)</label>
                            <input 
                              type="number" 
                              id="calc-width" 
                              className="builder-input" 
                              value={calcForm.width}
                              onChange={(e) => setCalcForm(prev => ({ ...prev, width: e.target.value }))}
                            />
                          </div>
                          <div className="builder-form-group">
                            <label htmlFor="calc-thickness" style={{ fontSize: '0.75rem' }}>Épaisseur (T)</label>
                            <input 
                              type="number" 
                              step="0.25"
                              id="calc-thickness" 
                              className="builder-input" 
                              value={calcForm.thickness}
                              onChange={(e) => setCalcForm(prev => ({ ...prev, thickness: e.target.value }))}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Advanced Settings Row */}
                      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="builder-form-group">
                          <label htmlFor="calc-epoxy-pct">Remplissage Époxy (%)</label>
                          <input 
                            type="number" 
                            id="calc-epoxy-pct" 
                            className="builder-input" 
                            min="0" max="100"
                            value={calcForm.epoxyPercent}
                            onChange={(e) => setCalcForm(prev => ({ ...prev, epoxyPercent: e.target.value }))}
                          />
                        </div>

                        <div className="builder-form-group">
                          <label htmlFor="calc-hours">Heures de travail</label>
                          <input 
                            type="number" 
                            id="calc-hours" 
                            className="builder-input" 
                            value={calcForm.laborHours}
                            onChange={(e) => setCalcForm(prev => ({ ...prev, laborHours: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                        <div className="builder-form-group">
                          <label htmlFor="calc-wood-bf" style={{ fontSize: '0.75rem' }}>Bois ($ / BF)</label>
                          <input 
                            type="number" 
                            id="calc-wood-bf" 
                            className="builder-input" 
                            value={calcForm.woodCostPerBF}
                            onChange={(e) => setCalcForm(prev => ({ ...prev, woodCostPerBF: e.target.value }))}
                          />
                        </div>
                        <div className="builder-form-group">
                          <label htmlFor="calc-epoxy-l" style={{ fontSize: '0.75rem' }}>Époxy ($ / L)</label>
                          <input 
                            type="number" 
                            id="calc-epoxy-l" 
                            className="builder-input" 
                            value={calcForm.epoxyCostPerL}
                            onChange={(e) => setCalcForm(prev => ({ ...prev, epoxyCostPerL: e.target.value }))}
                          />
                        </div>
                        <div className="builder-form-group">
                          <label htmlFor="calc-margin" style={{ fontSize: '0.75rem' }}>Coeff. Marge</label>
                          <input 
                            type="number" 
                            step="0.1"
                            id="calc-margin" 
                            className="builder-input" 
                            value={calcForm.marginMultiplier}
                            onChange={(e) => setCalcForm(prev => ({ ...prev, marginMultiplier: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="builder-form-group">
                        <label htmlFor="calc-notes">Notes / Détails de fabrication</label>
                        <textarea 
                          id="calc-notes" 
                          className="builder-textarea" 
                          placeholder="Ex: Forme organique, pieds d'acier noir, huile Rubio..."
                          value={calcForm.notes}
                          onChange={(e) => setCalcForm(prev => ({ ...prev, notes: e.target.value }))}
                        ></textarea>
                      </div>

                      {/* Live calculation preview */}
                      {(() => {
                        const len = parseFloat(calcForm.length) || 0;
                        const wid = parseFloat(calcForm.width) || 0;
                        const thick = parseFloat(calcForm.thickness) || 0;
                        const epoxyPct = parseFloat(calcForm.epoxyPercent) || 0;
                        const hours = parseFloat(calcForm.laborHours) || 0;
                        const rate = parseFloat(calcForm.hourlyRate) || 40;
                        const wCost = parseFloat(calcForm.woodCostPerBF) || 0;
                        const eCost = parseFloat(calcForm.epoxyCostPerL) || 0;
                        const finish = parseFloat(calcForm.finishingCost) || 20;
                        const margin = parseFloat(calcForm.marginMultiplier) || 1.4;

                        const totalVol = len * wid * thick;
                        const epFrac = epoxyPct / 100;
                        const wBF = (totalVol * (1 - epFrac)) / 12;
                        const woodTot = wBF * wCost;
                        const epoxyVolL = totalVol * epFrac * 0.0163871;
                        const epoxyTot = epoxyVolL * eCost;
                        const laborTot = hours * rate;
                        const totalDirect = woodTot + epoxyTot + laborTot + finish;
                        const retailSuggested = Math.round(totalDirect * margin);

                        return (
                          <div style={{ padding: '15px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Bois ({wBF.toFixed(1)} BF) :</span>
                              <span style={{ fontWeight: '600' }}>{Math.round(woodTot)} $ CAD</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Époxy ({epoxyVolL.toFixed(2)} L) :</span>
                              <span style={{ fontWeight: '600' }}>{Math.round(epoxyTot)} $ CAD</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Main d'œuvre ({hours}h @ {rate}$/h) :</span>
                              <span style={{ fontWeight: '600' }}>{Math.round(laborTot)} $ CAD</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Finition &amp; Consommables :</span>
                              <span style={{ fontWeight: '600' }}>{finish} $ CAD</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--accent-epoxy)', fontWeight: 'bold', textTransform: 'uppercase' }}>Prix suggéré (x{margin}) :</span>
                              <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#10b981' }}>{retailSuggested} $ CAD</span>
                            </div>
                          </div>
                        );
                      })()}

                      <button type="submit" className="btn-form-submit" style={{ width: '100%', marginTop: '0' }}>
                        <Send size={16} /> Enregistrer comme référence historique
                      </button>
                    </form>
                  </div>

                  {/* References & History List */}
                  <div className="admin-list-container glass" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', marginBottom: '15px' }}>
                      <h3 className="contact-info-title" style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <History size={20} style={{ color: 'var(--accent-wood)' }} />
                        Références &amp; Historique ({savedEstimates.length})
                      </h3>
                      
                      {/* Search and Filters */}
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '150px', position: 'relative' }}>
                          <input 
                            type="text" 
                            placeholder="Rechercher une simulation..." 
                            className="builder-input" 
                            style={{ paddingLeft: '35px', margin: 0, fontSize: '0.85rem', height: '38px' }}
                            value={estimateSearch}
                            onChange={(e) => setEstimateSearch(e.target.value)}
                          />
                          <Search size={14} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                        </div>
                        
                        <select
                          className="builder-select"
                          style={{ width: 'auto', minWidth: '130px', margin: 0, fontSize: '0.85rem', height: '38px' }}
                          value={estimateCategoryFilter}
                          onChange={(e) => setEstimateCategoryFilter(e.target.value)}
                        >
                          <option value="all">📁 Catégories (Tous)</option>
                          <option value="board">🍳 Planches</option>
                          <option value="table">🪵 Tables</option>
                          <option value="jewelry">💎 Bijoux</option>
                          <option value="lichtenberg">⚡ Lichtenberg</option>
                          <option value="laser">🎨 Laser</option>
                        </select>
                      </div>
                    </div>

                    {/* Estimates List */}
                    <div className="admin-list-scroll" style={{ flex: 1 }}>
                      {(() => {
                        const filtered = savedEstimates.filter(est => {
                          const matchSearch = est.title.toLowerCase().includes(estimateSearch.toLowerCase()) || 
                                              (est.woodSpecies && est.woodSpecies.toLowerCase().includes(estimateSearch.toLowerCase())) ||
                                              (est.notes && est.notes.toLowerCase().includes(estimateSearch.toLowerCase()));
                          const matchCat = estimateCategoryFilter === 'all' || est.category === estimateCategoryFilter;
                          return matchSearch && matchCat;
                        });

                        if (filtered.length === 0) {
                          return (
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '30px' }}>
                              Aucune simulation trouvée.
                            </p>
                          );
                        }

                        return filtered.map((est) => (
                          <div key={est.id} className="admin-item-row" style={{ display: 'block', padding: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                              <div>
                                <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#fff' }}>{est.title}</h4>
                                <p style={{ margin: '3px 0 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                  {est.category === 'board' && '🍳 Planche de présentation'}
                                  {est.category === 'table' && '🪵 Table rivière'}
                                  {est.category === 'jewelry' && '💎 Bijou'}
                                  {est.category === 'lichtenberg' && '⚡ Lichtenberg'}
                                  {est.category === 'laser' && '🎨 Laser'}
                                  {` • ${est.woodSpecies ? est.woodSpecies.split(' ')[0] : 'Bois non spécifié'} • ${est.dimensions}`}
                                </p>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                <span style={{ fontWeight: 'bold', color: '#10b981', fontSize: '1rem' }}>{est.finalPrice} $ CAD</span>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{est.date ? est.date.toLocaleDateString('fr-CA') : 'Récemment'}</span>
                              </div>
                            </div>
                            
                            {/* Breakdown expander toggle */}
                            <div style={{ display: 'flex', gap: '10px', marginTop: '12px', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '8px' }}>
                              <button 
                                onClick={() => setSelectedEstimateDetail(selectedEstimateDetail === est.id ? null : est.id)} 
                                className="btn-admin-edit" 
                                style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                              >
                                {selectedEstimateDetail === est.id ? "Masquer détails" : "Voir détails"}
                              </button>
                              <button 
                                onClick={() => handleDeleteEstimate(est.id)} 
                                className="btn-admin-delete" 
                                style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                              >
                                Supprimer
                              </button>
                            </div>

                            {/* Detailed Breakdown Panel */}
                            {selectedEstimateDetail === est.id && (
                              <div className="estimate-details-expanded" style={{
                                marginTop: '12px',
                                padding: '12px',
                                borderRadius: '8px',
                                background: 'rgba(0,0,0,0.25)',
                                border: '1px solid rgba(255,255,255,0.05)',
                                fontSize: '0.8rem',
                                color: 'var(--text-secondary)'
                              }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 15px' }}>
                                  <div>Coût Bois : <strong style={{ color: '#fff' }}>{est.woodCost} $</strong></div>
                                  <div>Volume Époxy : <strong style={{ color: '#fff' }}>{est.epoxyVolume} L</strong></div>
                                  <div>Coût Époxy : <strong style={{ color: '#fff' }}>{est.epoxyCost} $</strong></div>
                                  <div>Main d'œuvre : <strong style={{ color: '#fff' }}>{est.laborHours}h ({est.laborCost} $)</strong></div>
                                  <div>Finition &amp; Cons. : <strong style={{ color: '#fff' }}>{est.otherCosts} $</strong></div>
                                  <div>Coeff. Marge : <strong style={{ color: '#fff' }}>x{est.margin}</strong></div>
                                </div>
                                {est.notes && (
                                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', fontStyle: 'italic' }}>
                                    Note : "{est.notes}"
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: LIVE ACTIVITY FEED */}
            {adminActiveTab === 'feed' && (
              <div className="activity-feed-section glass" style={{ padding: '30px', borderRadius: '24px' }}>
                <h3 className="contact-info-title" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', marginBottom: '20px' }}>
                  Flux d'Activité &amp; Devis clients
                </h3>
                
                {activityFeed.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '20px' }}>
                    Aucune activité récente détectée.
                  </p>
                ) : (
                  <div className="activity-feed-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {activityFeed.map((act) => (
                      <div key={act.id} className="activity-feed-item glass" style={{ padding: '20px', display: 'flex', gap: '15px' }}>
                        <div className="activity-icon" style={{ fontSize: '1.5rem' }}>
                          {act.type === 'order' && '🛒'}
                          {act.type === 'project' && '🪵'}
                          {act.type === 'inquiry' && '✉️'}
                          {act.type === 'chatbot' && '🤖'}
                        </div>
                        <div className="activity-content" style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '20px', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '0.95rem', color: '#fff' }}>{act.title}</strong>
                            <span className="activity-date">{act.date.toLocaleString('fr-CA')}</span>
                          </div>
                          <p style={{ color: 'var(--text-secondary)', marginTop: '5px', fontSize: '0.9rem', lineHeight: '1.4' }}>{act.details}</p>
                          
                          {act.type === 'order' && (
                            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Numéro de suivi : <code>{act.id}</code></span>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '10px' }}>Statut :</span>
                              <select
                                value={act.status || 'received'}
                                onChange={(e) => updateOrderStatus(act.id, e.target.value)}
                                style={{
                                  background: '#1e0a19',
                                  color: '#fff',
                                  border: '1px solid rgba(255,255,255,0.15)',
                                  borderRadius: '6px',
                                  padding: '4px 8px',
                                  fontSize: '0.8rem',
                                  cursor: 'pointer',
                                  outline: 'none'
                                }}
                              >
                                <option value="received">📦 Commande Reçue</option>
                                <option value="production">⚙️ En fabrication</option>
                                <option value="finishing">🎨 Finition &amp; Laser</option>
                                <option value="shipped">🚚 Prêt / Expédié</option>
                              </select>
                            </div>
                          )}

                          {act.type === 'project' && (act.fileBase64 || act.cloudLink) && (
                            <div style={{ marginTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                              {act.fileBase64 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                  {act.fileBase64.startsWith('data:image/') ? (
                                    <img src={act.fileBase64} alt="Sketch Preview" style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }} />
                                  ) : (
                                    <div style={{ width: '70px', height: '70px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', border: '1px solid rgba(255,255,255,0.1)' }}>📄</div>
                                  )}
                                  <div>
                                    <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: '500' }}>{act.fileName} ({act.fileSize})</div>
                                    <a href={act.fileBase64} download={act.fileName} className="btn-secondary" style={{ display: 'inline-block', fontSize: '0.75rem', padding: '4px 10px', marginTop: '6px', borderRadius: '4px', textDecoration: 'none' }}>
                                      Télécharger le fichier
                                    </a>
                                  </div>
                                </div>
                              )}
                              {act.cloudLink && (
                                <div style={{ marginTop: '10px' }}>
                                  <a href={act.cloudLink} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ fontSize: '0.75rem', padding: '4px 10px', borderRadius: '4px', textDecoration: 'none' }}>
                                    Voir dans le Cloud
                                  </a>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: HISTORY RECORDS */}
            {adminActiveTab === 'history_records' && (
              <div className="activity-feed-section glass" style={{ padding: '30px', borderRadius: '24px' }}>
                <h3 className="contact-info-title" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Search size={20} style={{ color: 'var(--accent-epoxy)' }} />
                  Historique des Devis &amp; Commandes
                </h3>

                {/* Filters & Search */}
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: '25px', alignItems: 'center' }}>
                  <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
                    <input 
                      type="text" 
                      placeholder="Rechercher par client, courriel, détails, commande..." 
                      className="builder-input" 
                      style={{ paddingLeft: '38px', margin: 0, fontSize: '0.9rem', height: '42px', width: '100%' }}
                      value={adminHistorySearch}
                      onChange={(e) => setAdminHistorySearch(e.target.value)}
                    />
                    <span style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-secondary)' }}>🔍</span>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: 'Tout' },
                      { id: 'devis', label: '🪵 Devis sur Mesure' },
                      { id: 'orders', label: '🛒 Commandes Boutique' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setAdminHistoryTab(tab.id)}
                        className={`btn-tab ${adminHistoryTab === tab.id ? 'active' : ''}`}
                        style={{
                          background: adminHistoryTab === tab.id ? 'var(--accent-epoxy)' : 'rgba(255,255,255,0.02)',
                          color: '#fff',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px',
                          padding: '8px 16px',
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                          transition: 'all 0.3s'
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* History Grid/List */}
                {(() => {
                  const filtered = activityFeed.filter(act => {
                    const matchType = adminHistoryTab === 'all'
                      ? (act.type === 'project' || act.type === 'order')
                      : adminHistoryTab === 'devis'
                        ? act.type === 'project'
                        : act.type === 'order';

                    if (!matchType) return false;

                    const searchLower = adminHistorySearch.toLowerCase();
                    return (
                      act.id.toLowerCase().includes(searchLower) ||
                      act.title.toLowerCase().includes(searchLower) ||
                      act.details.toLowerCase().includes(searchLower)
                    );
                  });

                  if (filtered.length === 0) {
                    return (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '30px' }}>
                        Aucun enregistrement historique trouvé.
                      </p>
                    );
                  }

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                      {filtered.map((act) => {
                        const isOrder = act.type === 'order';
                        const creation = creations.find(c => String(c.id) === String(act.creationId));
                        
                        const certData = {
                          orderId: act.id,
                          creationTitle: act.creationTitle || (creation && creation.title) || 'Projet personnalisé',
                          priceCAD: act.priceCAD || act.convertedPrice || '0 $',
                          customerName: act.customerName || (isOrder ? act.details.split(' (')[0] : 'N/A'),
                          customerEmail: act.customerEmail || (isOrder ? act.details.match(/\(([^)]+)\)/)?.[1] : 'N/A'),
                          customerAddress: act.customerAddress || 'N/A',
                          wood: (creation && creation.wood) || 'N/A',
                          dimensions: (creation && creation.dimensions) || 'N/A',
                          mediums: (creation && creation.mediums) || 'N/A',
                          date: act.date ? act.date.toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR')
                        };

                        return (
                          <div key={act.id} className="activity-feed-item glass" style={{ padding: '20px', display: 'flex', gap: '15px', borderLeft: `4px solid ${isOrder ? '#10b981' : 'var(--accent-epoxy)'}` }}>
                            <div className="activity-icon" style={{ fontSize: '1.5rem' }}>
                              {isOrder ? '🛒' : '🪵'}
                            </div>
                            <div className="activity-content" style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '20px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <strong style={{ fontSize: '0.95rem', color: '#fff' }}>{act.title}</strong>
                                  <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>ID: {act.id}</span>
                                </div>
                                <span className="activity-date" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{act.date.toLocaleString('fr-CA')}</span>
                              </div>
                              <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.9rem', lineHeight: '1.4' }}>{act.details}</p>
                              
                              {isOrder && (
                                <div style={{ marginTop: '15px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '15px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Statut :</span>
                                    <select
                                      value={act.status || 'received'}
                                      onChange={(e) => updateOrderStatus(act.id, e.target.value)}
                                      style={{
                                        background: '#1e0a19',
                                        color: '#fff',
                                        border: '1px solid rgba(255,255,255,0.15)',
                                        borderRadius: '6px',
                                        padding: '4px 8px',
                                        fontSize: '0.8rem',
                                        cursor: 'pointer',
                                        outline: 'none'
                                      }}
                                    >
                                      <option value="received">📦 Reçue</option>
                                      <option value="production">⚙️ En fabrication</option>
                                      <option value="finishing">🎨 Finition &amp; Laser</option>
                                      <option value="shipped">🚚 Expédiée</option>
                                    </select>
                                  </div>
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    <button 
                                      onClick={() => downloadCertificate(certData)} 
                                      className="btn-secondary" 
                                      style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                      📜 Certificat
                                    </button>
                                    <button 
                                      onClick={() => downloadInvoice(certData)} 
                                      className="btn-secondary" 
                                      style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                      🧾 Facture
                                    </button>
                                  </div>
                                </div>
                              )}

                              {!isOrder && (act.fileBase64 || act.cloudLink) && (
                                <div style={{ marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                                  {act.fileBase64 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                      {act.fileBase64.startsWith('data:image/') ? (
                                        <img src={act.fileBase64} alt="Sketch Preview" style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }} />
                                      ) : (
                                        <div style={{ width: '70px', height: '70px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', border: '1px solid rgba(255,255,255,0.1)' }}>📄</div>
                                      )}
                                      <div>
                                        <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: '500' }}>{act.fileName} ({act.fileSize})</div>
                                        <a href={act.fileBase64} download={act.fileName} className="btn-secondary" style={{ display: 'inline-block', fontSize: '0.75rem', padding: '4px 10px', marginTop: '6px', borderRadius: '4px', textDecoration: 'none' }}>
                                          Télécharger le fichier
                                        </a>
                                      </div>
                                    </div>
                                  )}
                                  {act.cloudLink && (
                                    <div style={{ marginTop: '10px' }}>
                                      <a href={act.cloudLink} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ fontSize: '0.75rem', padding: '4px 10px', borderRadius: '4px', textDecoration: 'none' }}>
                                        Voir dans le Cloud
                                      </a>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="footer-main">
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-logo">
              <img src="/assets/logo.png" alt="Evan Patruno Art" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} />
            </div>
            
            <div className="footer-socials">
              <a href="https://www.instagram.com/evanpatruno.art/" target="_blank" rel="noopener noreferrer" className="social-circle-link" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="https://www.facebook.com/evanpatruno.EP" target="_blank" rel="noopener noreferrer" className="social-circle-link" aria-label="Facebook">
                <Facebook size={18} />
              </a>
              <a href="https://linktr.ee/evanpatruno.art" target="_blank" rel="noopener noreferrer" className="social-circle-link" aria-label="Linktree" style={{ color: '#39e09b' }}>
                <Sparkles size={18} />
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <div>
              <p>© {new Date().getFullYear()} Evan Patruno Art. Tous droits réservés.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginTop: '8px' }}>
                <span onClick={() => setPrivacyModalOpen(true)} className="footer-admin-link">Politique de confidentialité (Loi 25)</span>
                <span className="footer-sep" style={{ color: 'var(--text-muted)', lineHeight: 1 }}>•</span>
                <span onClick={() => setIsAdminVisible(true)} className="footer-admin-link">Gérer le catalogue (Admin)</span>
              </div>
            </div>
            <p style={{ display: 'flex', gap: '15px' }}>
              <span>Fait main au Québec</span>
              <span>•</span>
              <span>Design Premium</span>
            </p>
          </div>
        </div>
      </footer>

      {/* POLITIQUE DE CONFIDENTIALITÉ (LOI 25 QUÉBEC) MODAL */}
      {privacyModalOpen && (
        <div className="checkout-overlay" style={{ zIndex: 12000 }} onClick={() => setPrivacyModalOpen(false)}>
          <div className="checkout-card glass animate-fade-in" style={{ maxWidth: '680px', textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
            <div className="checkout-header">
              <h3 className="checkout-title">Politique de Confidentialité &amp; Loi 25 (Québec)</h3>
              <button className="checkout-close" onClick={() => setPrivacyModalOpen(false)}>&times;</button>
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.65', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p>
                Conformément à la <strong>Loi 25 sur la protection des renseignements personnels dans le secteur privé (Québec)</strong>, <strong>Evan Patruno Art</strong> s'engage à protéger la confidentialité des données confiées par ses clients et visiteurs.
              </p>
              <div>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>1. Responsable de la protection des renseignements personnels</strong>
                <span>Evan Patruno — Atelier Evan Patruno Art, Saint-Jean-sur-Richelieu (Québec), Canada • Courriel : <a href="mailto:info@evanpatruno.ca" style={{ color: 'var(--accent-epoxy)' }}>info@evanpatruno.ca</a> • Tél. : 514-567-3249.</span>
              </div>
              <div>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>2. Renseignements recueillis &amp; finalités</strong>
                <span>Nous recueillons uniquement les renseignements nécessaires au traitement de vos demandes de soumission, commandes d'œuvres et suivis de fabrication (nom, courriel, téléphone optionnel, adresse de livraison et spécifications du projet). Aucune donnée bancaire sensible (numéro de carte ou CVC) n'est stockée sur ce site.</span>
              </div>
              <div>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>3. Conservation, sécurité &amp; tiers</strong>
                <span>Les données de commande et de devis sont hébergées de manière sécurisée (Firebase / Google Cloud et notifications FormSubmit) uniquement pour la durée nécessaire à la réalisation de l'œuvre, à la garantie du certificat d'authenticité et aux obligations fiscales. Elles ne sont jamais vendues ni cédées à des tiers.</span>
              </div>
              <div>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>4. Vos droits (Accès, rectification et retrait)</strong>
                <span>Vous pouvez en tout temps demander l'accès à vos renseignements personnels, leur rectification ou leur suppression définitive en écrivant à <a href="mailto:info@evanpatruno.ca" style={{ color: 'var(--accent-epoxy)' }}>info@evanpatruno.ca</a>.</span>
              </div>
              <button type="button" className="btn-primary" onClick={() => setPrivacyModalOpen(false)} style={{ marginTop: '8px', width: '100%', padding: '12px' }}>
                J'ai compris
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN LOGIN OVERLAY */}
      {isAdminVisible && (
        <div className="admin-login-overlay">
          <div className="admin-login-card glass animate-fade-in">
            <h3 className="contact-info-title" style={{ marginBottom: '20px' }}>Connexion Admin</h3>
            <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div className="builder-form-group" style={{ textAlign: 'left' }}>
                <label htmlFor="admin-pass">Mot de passe d'accès</label>
                <input 
                  type="password" 
                  id="admin-pass" 
                  className="builder-input" 
                  required 
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>
              {adminError && <p style={{ color: 'var(--accent-laser)', fontSize: '0.85rem' }}>{adminError}</p>}
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsAdminVisible(false)} className="btn-secondary" style={{ flex: 1 }}>Annuler</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Se connecter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PCI-DSS COMPLIANT ORDER & RESERVATION CHECKOUT OVERLAY */}
      {checkoutItem && (
        <div className="checkout-overlay">
          <div className="checkout-card glass animate-fade-in" style={{ position: 'relative' }}>
            <div className="checkout-header">
              <h3 className="checkout-title" style={{ fontFamily: 'var(--font-heading)' }}>Finaliser votre commande</h3>
              <button className="checkout-close" onClick={() => setCheckoutItem(null)}>&times;</button>
            </div>
            
            <form onSubmit={handleCheckoutSubmit} className="contact-form">
              {checkoutItem.isCart ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', background: 'rgba(255, 255, 255, 0.03)', padding: '15px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ fontWeight: '600', color: '#fff', fontSize: '0.9rem', marginBottom: '5px' }}>Détails du panier :</div>
                  {cart.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span>{item.title} (x{item.quantity})</span>
                      <strong>{formatPrice(item.price)}</strong>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', borderTop: '1px dashed rgba(255,255,255,0.08)', paddingTop: '8px', marginTop: '4px' }}>
                    <span>Sous-total :</span>
                    <strong>{formatPriceNum(getCartSubtotalCAD())}</strong>
                  </div>
                  {shippingEstimated && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <span>Livraison :</span>
                      <strong>{formatPriceNum(shippingFee)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: '700', color: '#fff', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px', marginTop: '4px' }}>
                    <span>Total :</span>
                    <strong>{formatPriceNum(getCartTotalCAD())}</strong>
                  </div>
                </div>
              ) : (
                <div className="checkout-summary-row" style={{ marginBottom: '20px' }}>
                  <span>Produit : <strong>{checkoutItem.title}</strong></span>
                  <span>Prix : <strong>{formatPrice(checkoutItem.price)}</strong></span>
                </div>
              )}
              
              <div className="form-row">
                <div className="stripe-form-group">
                  <label htmlFor="checkout-name">Nom complet *</label>
                  <input 
                    id="checkout-name"
                    name="checkoutName"
                    type="text" 
                    className="builder-input" 
                    required 
                    value={checkoutForm.name}
                    onChange={(e) => setCheckoutForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="stripe-form-group">
                  <label htmlFor="checkout-email">Courriel de confirmation *</label>
                  <input 
                    id="checkout-email"
                    name="checkoutEmail"
                    type="email" 
                    className="builder-input" 
                    required 
                    placeholder="votre@courriel.com"
                    value={checkoutForm.email}
                    onChange={(e) => setCheckoutForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
              </div>

              <div className="stripe-form-group">
                <label htmlFor="checkout-address">Adresse de livraison *</label>
                <input 
                  id="checkout-address"
                  name="checkoutAddress"
                  type="text" 
                  className="builder-input" 
                  required 
                  placeholder="Rue, App / Suite"
                  value={checkoutForm.address}
                  onChange={(e) => setCheckoutForm(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>

              <div className="form-row">
                <div className="stripe-form-group">
                  <label htmlFor="checkout-city">Ville *</label>
                  <input 
                    id="checkout-city"
                    name="checkoutCity"
                    type="text" 
                    className="builder-input" 
                    required 
                    value={checkoutForm.city}
                    onChange={(e) => setCheckoutForm(prev => ({ ...prev, city: e.target.value }))}
                  />
                </div>
                <div className="stripe-form-group">
                  <label htmlFor="checkout-zip">Code Postal *</label>
                  <input 
                    id="checkout-zip"
                    name="checkoutZip"
                    type="text" 
                    className="builder-input" 
                    required 
                    value={checkoutForm.zip}
                    onChange={(e) => setCheckoutForm(prev => ({ ...prev, zip: e.target.value }))}
                  />
                </div>
              </div>

              <div className="stripe-form-group" style={{ marginTop: '8px' }}>
                <label>Mode de règlement sécurisé (Conforme PCI-DSS) *</label>
                <div className="payment-methods-grid">
                  <button
                    type="button"
                    onClick={() => setCheckoutForm(prev => ({ ...prev, paymentMethod: 'interac' }))}
                    className={`swatch-pill-card ${checkoutForm.paymentMethod === 'interac' ? 'active' : ''}`}
                    style={{ padding: '12px' }}
                  >
                    <span style={{ fontSize: '1.3rem' }}>🏦</span>
                    <span className="swatch-text">
                      <strong>Virement Interac</strong>
                      <small>info@evanpatruno.ca</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutForm(prev => ({ ...prev, paymentMethod: 'stripe_link' }))}
                    className={`swatch-pill-card ${checkoutForm.paymentMethod === 'stripe_link' ? 'active' : ''}`}
                    style={{ padding: '12px' }}
                  >
                    <span style={{ fontSize: '1.3rem' }}>💳</span>
                    <span className="swatch-text">
                      <strong>Lien Stripe / Carte</strong>
                      <small>Facture sécurisée par courriel</small>
                    </span>
                  </button>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: '1.45', background: 'rgba(255,255,255,0.03)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {checkoutForm.paymentMethod === 'interac'
                    ? "🔒 Votre commande et votre certificat sont générés immédiatement. Vous pourrez effectuer votre virement Interac à info@evanpatruno.ca en indiquant votre numéro de commande."
                    : "🔒 Pour votre sécurité (norme PCI-DSS), aucune donnée de carte n'est saisie ici : vous recevrez un lien de paiement officiel Stripe Checkout par courriel."}
                </p>
              </div>

              <div className="loi25-consent-box" style={{ marginTop: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer', lineHeight: '1.4' }}>
                  <input
                    type="checkbox"
                    required
                    checked={checkoutForm.consentLoi25}
                    onChange={(e) => setCheckoutForm(prev => ({ ...prev, consentLoi25: e.target.checked }))}
                    style={{ marginTop: '3px', accentColor: 'var(--accent-epoxy)' }}
                  />
                  <span>
                    J'accepte le traitement de mes données de livraison pour cette commande conformément à la{' '}
                    <button type="button" onClick={() => setPrivacyModalOpen(true)} className="loi25-link-btn">
                      Politique de confidentialité (Loi 25)
                    </button>. *
                  </span>
                </label>
              </div>

              <button 
                type="submit" 
                className="btn-checkout-submit"
                style={{ marginTop: '16px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                disabled={checkoutSubmitting}
              >
                {checkoutSubmitting ? (
                  <>
                    <span className="payment-loader"></span>
                    <span>Enregistrement de la commande...</span>
                  </>
                ) : (
                  `Confirmer la commande (${checkoutItem.isCart ? formatPriceNum(getCartTotalCAD()) : formatPrice(checkoutItem.price)})`
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DETAILED PRODUCT VIEW OVERLAY */}
      {selectedItemDetails && (
        <div className="checkout-overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 11000 }} onClick={handleCloseItemDetails}>
          <div className="checkout-card glass animate-fade-in product-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="checkout-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '14px', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
                <span className={`art-badge ${selectedItemDetails.category}`} style={{ position: 'static', display: 'inline-block' }}>
                  {selectedItemDetails.categoryName}
                </span>
                <h3 className="checkout-title" style={{ fontSize: '1.3rem', margin: 0 }}>{selectedItemDetails.title}</h3>
              </div>

              <div className="modal-header-controls">
                <button
                  type="button"
                  className="modal-nav-pill"
                  onClick={() => handleNavigateModalItem(-1)}
                  title="Pièce précédente (Flèche gauche)"
                >
                  ◀ Préc.
                </button>
                <button
                  type="button"
                  className="modal-nav-pill"
                  onClick={() => handleNavigateModalItem(1)}
                  title="Pièce suivante (Flèche droite)"
                >
                  Suiv. ▶
                </button>
                <button
                  type="button"
                  className="modal-nav-pill"
                  onClick={() => handleCopyPieceLink(selectedItemDetails)}
                  title="Copier le lien direct vers cette pièce"
                >
                  🔗 Lien
                </button>
                <button className="checkout-close" onClick={handleCloseItemDetails} title="Fermer (Échap)">&times;</button>
              </div>
            </div>

            <div className="product-details-grid">
              {/* Left Column: Large High-Impact Product Photo + Interactive Controls */}
              <div className="product-modal-media-col">
                <div
                  className={`slider-container macro-zoom-wrapper ${selectedItemDetails.category === 'lumiere' ? `orbeus-led-${orbeusLedMode}` : ''}`}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    e.currentTarget.style.setProperty('--zoom-x', `${x}%`);
                    e.currentTarget.style.setProperty('--zoom-y', `${y}%`);
                    e.currentTarget.style.setProperty('--lens-left', `${e.clientX - rect.left}px`);
                    e.currentTarget.style.setProperty('--lens-top', `${e.clientY - rect.top}px`);
                  }}
                  onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
                  onTouchEnd={(e) => {
                    if (touchStartX === null) return;
                    const dx = e.changedTouches[0].clientX - touchStartX;
                    setTouchStartX(null);
                    if (Math.abs(dx) > 42) {
                      if (selectedItemDetails.images && selectedItemDetails.images.length > 1) {
                        setActiveImageIdx((prev) =>
                          dx < 0
                            ? (prev + 1) % selectedItemDetails.images.length
                            : (prev - 1 + selectedItemDetails.images.length) % selectedItemDetails.images.length
                        );
                      } else {
                        handleNavigateModalItem(dx < 0 ? 1 : -1);
                      }
                    }
                  }}
                >
                  <img 
                    src={selectedItemDetails.images ? selectedItemDetails.images[activeImageIdx] : selectedItemDetails.image} 
                    alt={selectedItemDetails.title} 
                    className="product-modal-main-img"
                  />
                  {selectedItemDetails.category === 'lumiere' && (
                    <div className="orbeus-halo-overlay" aria-hidden="true" />
                  )}
                  <div
                    className="macro-magnifier-lens"
                    style={{
                      backgroundImage: `url(${selectedItemDetails.images ? selectedItemDetails.images[activeImageIdx] : selectedItemDetails.image})`
                    }}
                    aria-hidden="true"
                  />

                  {(selectedItemDetails.category === 'lumiere' || selectedItemDetails.category === 'table') && (
                    <button
                      type="button"
                      className={`scale-toggle-btn ${showScaleView ? 'active' : ''}`}
                      onClick={() => setShowScaleView(!showScaleView)}
                      title="Visualiser les proportions réelles dans une pièce"
                    >
                      {showScaleView ? '📷 Photo' : '📐 Échelle'}
                    </button>
                  )}

                  <button
                    type="button"
                    className="fullscreen-zoom-btn"
                    onClick={() => setFullscreenImage(selectedItemDetails.images ? selectedItemDetails.images[activeImageIdx] : selectedItemDetails.image)}
                    title="Ouvrir la photo en plein écran HD"
                  >
                    🔍 Plein écran HD
                  </button>

                  {showScaleView && (() => {
                    const metric = getScaleMetric(selectedItemDetails);
                    if (selectedItemDetails.category === 'lumiere') {
                      const radius = Math.max(12, Math.min(34, Math.round((metric.cm / 70) * 33)));
                      return (
                        <div className="scale-visualizer-overlay">
                          <svg viewBox="0 0 320 190" className="scale-svg">
                            <rect x="0" y="0" width="320" height="190" fill="#140713" />
                            <line x1="20" y1="158" x2="300" y2="158" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                            {/* Sofa 210 cm */}
                            <rect x="55" y="114" width="210" height="36" rx="8" fill="#2c1729" stroke="rgba(255,255,255,0.22)" />
                            <rect x="65" y="102" width="190" height="16" rx="6" fill="#3a1f36" stroke="rgba(255,255,255,0.15)" />
                            <rect x="47" y="120" width="14" height="30" rx="5" fill="#251223" stroke="rgba(255,255,255,0.18)" />
                            <rect x="259" y="120" width="14" height="30" rx="5" fill="#251223" stroke="rgba(255,255,255,0.18)" />
                            <text x="160" y="175" textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="10">Sofa de référence : 210 cm</text>
                            {/* Orbeus Halo & Disc */}
                            <circle cx="160" cy="56" r={radius + 9} fill="rgba(212,175,55,0.22)" />
                            <circle cx="160" cy="56" r={radius} fill="#e6dcc8" stroke="#d4af37" strokeWidth="2" />
                            <circle cx="160" cy="56" r={Math.max(5, radius * 0.34)} fill="#1a0918" />
                            {/* Dimension Callout */}
                            <line x1={160 - radius} y1="16" x2={160 + radius} y2="16" stroke="#f3e5ab" strokeWidth="1.2" />
                            <text x="160" y="11" textAnchor="middle" fill="#f3e5ab" fontSize="11" fontWeight="700">{metric.label}</text>
                            {/* Comparison mini dot */}
                            <circle cx="48" cy="56" r="10" fill="rgba(230,220,200,0.4)" stroke="rgba(255,255,255,0.35)" strokeDasharray="2 2" />
                            <text x="48" y="80" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="8">Mini 22 cm</text>
                          </svg>
                        </div>
                      );
                    }
                    const tableW = Math.max(46, Math.min(115, Math.round((metric.inches / 40) * 110)));
                    return (
                      <div className="scale-visualizer-overlay">
                        <svg viewBox="0 0 320 190" className="scale-svg">
                          <rect x="0" y="0" width="320" height="190" fill="#140713" />
                          <line x1="20" y1="158" x2="300" y2="158" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
                          {/* Chair silhouette */}
                          <rect x="64" y="108" width="44" height="8" rx="3" fill="#2c1729" stroke="rgba(255,255,255,0.2)" />
                          <rect x="66" y="76" width="8" height="36" rx="3" fill="#2c1729" stroke="rgba(255,255,255,0.2)" />
                          <line x1="70" y1="116" x2="66" y2="158" stroke="rgba(255,255,255,0.25)" strokeWidth="2.5" />
                          <line x1="102" y1="116" x2="106" y2="158" stroke="rgba(255,255,255,0.25)" strokeWidth="2.5" />
                          <text x="86" y="175" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9">Chaise std.</text>
                          {/* Table scaled */}
                          <rect x={200 - tableW / 2} y="106" width={tableW} height="10" rx="3" fill="#5eead4" stroke="#d4af37" strokeWidth="1.5" />
                          <line x1={200 - tableW / 3} y1="116" x2={200 - tableW / 2.6} y2="158" stroke="#cbd5e1" strokeWidth="3" />
                          <line x1={200 + tableW / 3} y1="116" x2={200 + tableW / 2.6} y2="158" stroke="#cbd5e1" strokeWidth="3" />
                          <line x1={200 - tableW / 2} y1="90" x2={200 + tableW / 2} y2="90" stroke="#f3e5ab" strokeWidth="1.2" />
                          <text x="200" y="83" textAnchor="middle" fill="#f3e5ab" fontSize="11" fontWeight="700">{metric.label}</text>
                        </svg>
                      </div>
                    );
                  })()}
                  
                  {selectedItemDetails.images && selectedItemDetails.images.length > 1 && (
                    <>
                      <button 
                        className="slider-btn slider-btn-prev"
                        onClick={() => setActiveImageIdx(prev => (prev === 0 ? selectedItemDetails.images.length - 1 : prev - 1))}
                      >
                        ◀
                      </button>
                      <button 
                        className="slider-btn slider-btn-next"
                        onClick={() => setActiveImageIdx(prev => (prev === selectedItemDetails.images.length - 1 ? 0 : prev + 1))}
                      >
                        ▶
                      </button>
                      <div className="slider-dots">
                        {selectedItemDetails.images.map((_, dotIdx) => (
                          <span 
                            key={dotIdx}
                            className={`slider-dot ${activeImageIdx === dotIdx ? 'active' : ''}`}
                            onClick={() => setActiveImageIdx(dotIdx)}
                          ></span>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {selectedItemDetails.category === 'lumiere' && (
                  <div className="orbeus-led-bar" role="group" aria-label="Simulateur d'ambiance LED">
                    {[
                      { id: 'off', label: 'Jour', dot: '#cbd5e1' },
                      { id: 'ambre', label: 'Ambre', dot: '#f59e0b' },
                      { id: 'cyan', label: 'Cyan', dot: '#22d3ee' },
                      { id: 'magenta', label: 'Magenta', dot: '#e879f9' },
                      { id: 'rgbic', label: 'RGBIC', dot: 'conic-gradient(#f59e0b,#22d3ee,#e879f9,#f59e0b)' }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        className={`orbeus-led-chip ${orbeusLedMode === mode.id ? 'active' : ''}`}
                        onClick={() => setOrbeusLedMode(mode.id)}
                      >
                        <span className="orbeus-led-dot" style={{ background: mode.dot }} />
                        <span>{mode.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {selectedItemDetails.images && selectedItemDetails.images.length > 1 && (
                  <div className="modal-thumbs-strip">
                    {selectedItemDetails.images.map((thumb, tIdx) => (
                      <button
                        key={tIdx}
                        type="button"
                        className={`modal-thumb-btn ${tIdx === activeImageIdx ? 'active' : ''}`}
                        onClick={() => {
                          setShowScaleView(false);
                          setActiveImageIdx(tIdx);
                        }}
                        aria-label={`Photo ${tIdx + 1}`}
                      >
                        <img src={thumb} alt={`${selectedItemDetails.title} — vue ${tIdx + 1}`} loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Clean Minimalist Product Specs & Actions */}
              <div className="product-modal-info-col">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="museum-modal-archive-badge">
                      PIÈCE UNIQUE #{selectedItemDetails.catalogNumber || '01'} • FAIT MAIN AU QUÉBEC
                    </span>
                    <span className="art-status">
                      <span className={`status-dot ${selectedItemDetails.status}`}></span>
                      {selectedItemDetails.statusText}
                    </span>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
                    {selectedItemDetails.desc}
                  </p>

                  <div className="product-clean-specs">
                    {selectedItemDetails.wood && (
                      <div className="product-spec-row">
                        <span className="product-spec-label">{selectedItemDetails.category === 'lumiere' ? '💡 Matériaux & LED' : '🪵 Essence'}</span>
                        <strong className="product-spec-val">{selectedItemDetails.wood}</strong>
                      </div>
                    )}
                    {selectedItemDetails.dimensions && (
                      <div className="product-spec-row">
                        <span className="product-spec-label">📏 Format</span>
                        <strong className="product-spec-val">{selectedItemDetails.dimensions}</strong>
                      </div>
                    )}
                    {selectedItemDetails.mediums && (
                      <div className="product-spec-row">
                        <span className="product-spec-label">✨ Finition</span>
                        <strong className="product-spec-val">{selectedItemDetails.mediums}</strong>
                      </div>
                    )}
                  </div>

                  {/* Collapsible Care Guide (#16) */}
                  <div className="care-guide-accordion">
                    <button
                      type="button"
                      className="care-guide-toggle"
                      onClick={() => setCareGuideOpen(!careGuideOpen)}
                    >
                      <span>
                        {selectedItemDetails.category === 'lumiere'
                          ? "🛡️ Conseils d'entretien (Sculpture PLA minéral & LED 12 V)"
                          : "🛡️ Conseils d'entretien (Bois noble & Résine Époxy)"}
                      </span>
                      <span>{careGuideOpen ? '▲' : '▼'}</span>
                    </button>
                    {careGuideOpen && (
                      <div className="care-guide-body">
                        {selectedItemDetails.category === 'lumiere'
                          ? "Dépoussiérez avec un chiffon microfibre sec et doux. Évitez l'exposition à une chaleur dépassant 50 °C ainsi que l'humidité directe. Alimentation LED 12 V / 5 V cUL/CSA incluse."
                          : selectedItemDetails.category === 'jewelry'
                            ? "Nettoyez délicatement avec un chiffon microfibre doux légèrement humide. Évitez l'immersion prolongée dans l'eau, les parfums directs ou les solvants pour préserver l'éclat miroir de l'époxy et la richesse du bois de rose."
                            : "Essuyez avec un chiffon microfibre doux et un savon neutre. Utilisez toujours des sous-plats pour les récipients très chauds et évitez les produits abrasifs."}
                      </div>
                    )}
                  </div>
                </div>

                <div className="product-modal-purchase-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Prix de la pièce :</span>
                    <span className="modal-price-value" style={{ fontSize: '1.75rem', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>
                      {formatPrice(selectedItemDetails.price)}
                    </span>
                  </div>

                  <div className="modal-purchase-actions">
                    {selectedItemDetails.status === 'available' && !selectedItemDetails.price.toLowerCase().includes('demande') ? (
                      <>
                        <button 
                          type="button" 
                          onClick={() => {
                            handleAddToCart(selectedItemDetails);
                            handleCloseItemDetails();
                          }} 
                          className="btn-secondary modal-btn-cart"
                        >
                          <ShoppingBag size={15} />
                          <span className="modal-cart-desktop-label">Ajouter au panier</span>
                          <span className="modal-cart-mobile-label">Panier</span>
                        </button>
                        <button 
                          type="button" 
                          onClick={() => {
                            const item = selectedItemDetails;
                            handleCloseItemDetails();
                            handleStartCheckout(item);
                          }} 
                          className="btn-primary modal-btn-buy"
                        >
                          Acheter maintenant
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          type="button" 
                          onClick={handleCloseItemDetails} 
                          className="btn-secondary modal-btn-cart"
                        >
                          Fermer
                        </button>
                        <button 
                          type="button" 
                          onClick={() => {
                            const item = selectedItemDetails;
                            handleCloseItemDetails();
                            openCustomBuilderForItem(item);
                          }} 
                          className="btn-primary modal-btn-buy"
                        >
                          Commander sur mesure
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    className="ask-piece-link-btn"
                    onClick={() => handleAskAboutItem(selectedItemDetails)}
                  >
                    💬 Poser une question à Evan sur cette création
                  </button>
                </div>
              </div>
            </div>

            {/* Similar Creations Strip (#17) */}
            {(() => {
              const similarItems = visibleCreations
                .filter(i => i.category === selectedItemDetails.category && String(i.id) !== String(selectedItemDetails.id))
                .slice(0, 3);
              if (similarItems.length === 0) return null;
              return (
                <div className="similar-items-strip">
                  <span className="similar-strip-title">✨ Vous aimerez aussi dans cette collection :</span>
                  <div className="similar-items-grid">
                    {similarItems.map((sim) => (
                      <div
                        key={sim.id}
                        className="similar-mini-card"
                        onClick={() => handleOpenItemDetails(sim)}
                      >
                        <img src={sim.image} alt={sim.title} className="similar-mini-img" loading="lazy" />
                        <div className="similar-mini-info">
                          <strong>{sim.title}</strong>
                          <span>{formatPrice(sim.price)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Compact Full-Width Reviews Section Below Product Showcase */}
            <div className="reviews-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <h4 style={{ color: '#fff', fontSize: '0.98rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span>Avis Clients</span>
                  <span className="review-stars">
                    ★ {currentReviews.length > 0 ? (currentReviews.reduce((acc, r) => acc + r.rating, 0) / currentReviews.length).toFixed(1) : "5.0"} ({currentReviews.length})
                  </span>
                </h4>
              </div>

              {currentReviews.length > 0 && (
                <div style={{ maxHeight: '140px', overflowY: 'auto', marginBottom: '14px', paddingRight: '6px' }}>
                  {currentReviews.map((rev) => (
                    <div key={rev.id} className="review-item">
                      <div className="review-header">
                        <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{rev.name}</strong>
                        <span className="review-stars">{"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}</span>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.4', margin: 0 }}>{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmitReview} className="review-compact-form">
                <div className="review-stars-input" style={{ margin: 0 }} title="Votre note">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      type="button"
                      key={starVal}
                      onClick={() => setNewReviewRating(starVal)}
                      className="review-star-btn"
                      style={{ color: starVal <= newReviewRating ? '#fbbf24' : 'rgba(255,255,255,0.15)' }}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <input 
                  id="review-name"
                  name="reviewName"
                  type="text"
                  className="builder-input"
                  placeholder="Votre prénom..."
                  required
                  value={newReviewName}
                  onChange={(e) => setNewReviewName(e.target.value)}
                  style={{ padding: '9px 12px', fontSize: '0.82rem', flex: '0.7', minWidth: '130px' }}
                />

                <input
                  id="review-comment"
                  name="reviewComment"
                  type="text"
                  className="builder-input"
                  placeholder="Écrire un avis sur cette création..."
                  required
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  style={{ padding: '9px 12px', fontSize: '0.82rem', flex: '1.5', minWidth: '200px' }}
                />

                <button type="submit" className="btn-secondary" style={{ padding: '9px 16px', fontSize: '0.82rem', borderRadius: '10px', whiteSpace: 'nowrap' }}>
                  Publier
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN HD LIGHTBOX OVERLAY (#9) */}
      {fullscreenImage && (
        <div
          className="fullscreen-lightbox-overlay"
          onClick={() => setFullscreenImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoom plein écran haute définition"
        >
          <button
            type="button"
            className="fullscreen-lightbox-close"
            onClick={() => setFullscreenImage(null)}
            aria-label="Fermer le zoom plein écran"
          >
            &times; Fermer (Échap)
          </button>
          <img
            src={fullscreenImage}
            alt={selectedItemDetails?.title || 'Création Evan Patruno Art'}
            className="fullscreen-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* DYNAMIC SCHEMA.ORG PRODUCT CATALOG JSON-LD (#12) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Catalogue Créations Ébénisterie d\'Art & Résine — Evan Patruno Art',
            numberOfItems: visibleCreations.length,
            itemListElement: visibleCreations.map((piece, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'Product',
                name: piece.title,
                image: `https://art.evanpatruno.ca${piece.image}`,
                description: piece.story || `${piece.title} — ${piece.wood} & ${piece.mediums}`,
                brand: {
                  '@type': 'Brand',
                  name: 'Evan Patruno Art'
                },
                material: `${piece.wood}, ${piece.mediums}`,
                offers: {
                  '@type': 'Offer',
                  url: `https://art.evanpatruno.ca/?piece=${piece.id}`,
                  priceCurrency: 'CAD',
                  price: parseInt(String(piece.price).replace(/[^\d]/g, ''), 10) || 40,
                  availability:
                    piece.status === 'available'
                      ? 'https://schema.org/InStock'
                      : 'https://schema.org/SoldOut'
                }
              }
            }))
          })
        }}
      />

      {/* POST-PURCHASE CERTIFICATE OVERLAY */}
      {purchaseCertificate && (
        <div className="certificate-overlay">
          <div className="certificate-card glass animate-fade-in">
            <div className="certificate-seal"></div>
            <h3 style={{ color: '#d4af37', fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: '800', marginBottom: '10px' }}>
              Certificat d'Authenticité Numérique
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
              Félicitations pour l'acquisition d'une œuvre originale signée <strong>Evan Patruno</strong>.
            </p>

            <div style={{ background: 'rgba(212, 175, 55, 0.05)', border: '1px solid #d4af37', borderRadius: '12px', padding: '20px', margin: '20px 0', textAlign: 'left', fontSize: '0.9rem' }}>
              <div style={{ marginBottom: '8px' }}>📜 <strong>Œuvre :</strong> {purchaseCertificate.creationTitle}</div>
              <div style={{ marginBottom: '8px' }}>🪵 <strong>Bois :</strong> {purchaseCertificate.wood}</div>
              <div style={{ marginBottom: '8px' }}>📏 <strong>Dimensions :</strong> {purchaseCertificate.dimensions}</div>
              <div style={{ marginBottom: '8px' }}>✨ <strong>Médiums :</strong> {purchaseCertificate.mediums}</div>
              <div style={{ borderTop: '1px dashed rgba(212, 175, 55, 0.2)', paddingTop: '10px', marginTop: '10px' }}>
                🆔 <strong>No. Commande (Suivi) :</strong> <code style={{ color: '#d4af37', fontWeight: '700' }}>{purchaseCertificate.orderId}</code>
              </div>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              Utilisez cet identifiant dans notre module de suivi de commande en direct pour suivre la préparation !
            </p>

            <div className="qr-code-box" style={{ margin: '15px 0' }}>
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(window.location.origin + '/?certId=' + purchaseCertificate.orderId)}`} 
                alt="Code QR Certificat"
                style={{ width: '150px', height: '150px', border: '4px solid #fff', borderRadius: '8px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
              <button 
                onClick={() => downloadInvoice(purchaseCertificate)}
                className="btn-secondary" 
                style={{ flex: 1, padding: '12px', fontSize: '0.9rem' }}
              >
                📄 Imprimer Facture (PDF)
              </button>
              <button 
                onClick={() => downloadCertificate(purchaseCertificate)}
                className="btn-primary" 
                style={{ flex: 1, padding: '12px', fontSize: '0.9rem', background: 'linear-gradient(135deg, #d4af37, #aa7c11)', border: 'none', color: '#1e0a19' }}
              >
                📜 Certificat Officiel (PDF)
              </button>
            </div>

            <button 
              onClick={() => setPurchaseCertificate(null)}
              className="btn-secondary" 
              style={{ width: '100%', marginTop: '15px', padding: '12px', borderColor: 'transparent', background: 'rgba(255,255,255,0.02)' }}
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* SHOPPING CART DRAWER OVERLAY */}
      <div className={`cart-drawer-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)}>
        <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="cart-header">
            <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', fontFamily: 'var(--font-heading)' }}>Votre Panier</h3>
            <button className="cart-close-btn" onClick={() => setIsCartOpen(false)}>&times;</button>
          </div>

          <div className="cart-items-list">
            {/* Free Shipping Progress Bar (#5) */}
            <div className="free-shipping-banner">
              {getCartSubtotalCAD() >= FREE_SHIPPING_THRESHOLD_CAD ? (
                <div className="free-shipping-unlocked">
                  🎉 <strong>Livraison standard OFFERTE</strong> sur votre commande !
                </div>
              ) : (
                <div>
                  <div className="cart-shipping-row">
                    <span>🚚 Livraison offerte dès <strong style={{ whiteSpace: 'nowrap' }}>{formatPriceNum(FREE_SHIPPING_THRESHOLD_CAD)}</strong></span>
                    <strong style={{ color: '#f3e5ab', whiteSpace: 'nowrap' }}>
                      Plus que {formatPriceNum(FREE_SHIPPING_THRESHOLD_CAD - getCartSubtotalCAD())}
                    </strong>
                  </div>
                  <div className="free-shipping-progress-track">
                    <div
                      className="free-shipping-progress-fill"
                      style={{ width: `${Math.min(100, Math.round((getCartSubtotalCAD() / FREE_SHIPPING_THRESHOLD_CAD) * 100))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {cart.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '15px' }}>
                <span style={{ fontSize: '3rem' }}>🛒</span>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Votre panier est vide pour le moment.</p>
                <button className="btn-primary" onClick={() => setIsCartOpen(false)} style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Continuer mes achats</button>
              </div>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item.id} className="cart-item-row">
                    <img src={item.image} alt={item.title} className="cart-item-thumb" />
                    <div className="cart-item-info">
                      <div className="cart-item-title">{item.title}</div>
                      <div className="cart-item-price">{formatPrice(item.price)} (l'unité)</div>
                      
                      <div className="cart-item-qty">
                        <button className="qty-btn" onClick={() => handleUpdateCartQty(item.id, -1)}>-</button>
                        <span style={{ color: '#fff', fontWeight: '600', fontSize: '0.9rem' }}>{item.quantity}</span>
                        <button className="qty-btn" onClick={() => handleUpdateCartQty(item.id, 1)}>+</button>
                      </div>
                    </div>
                    <button className="cart-remove-btn" onClick={() => handleRemoveFromCart(item.id)}>Supprimer</button>
                  </div>
                ))}

                {/* Shipping Estimator (Idea 22) */}
                <div className="shipping-estimator" style={{ marginTop: '20px' }}>
                  <div className="shipping-estimator-header">
                    <span>🚚</span> <span>Estimer les frais de livraison</span>
                  </div>
                  <form onSubmit={handleEstimateShipping} className="shipping-input-group">
                    <input 
                      id="cart-postal-code"
                      name="postalCode"
                      type="text" 
                      className="builder-input" 
                      style={{ margin: 0, height: '36px', fontSize: '0.8rem' }}
                      placeholder="Code Postal (ex: G1A 1A1, 90210, 75001)"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                    <button type="submit" className="btn-primary" style={{ padding: '0 15px', height: '36px', fontSize: '0.8rem', borderRadius: '8px' }}>
                      Calculer
                    </button>
                  </form>
                  {shippingEstimated && (
                    <div style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Frais de livraison estimés : <strong>{formatPriceNum(shippingFee)}</strong>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-footer">
              <div className="cart-summary-line">
                <span>Sous-total</span>
                <span>{formatPriceNum(getCartSubtotalCAD())}</span>
              </div>
              {(shippingEstimated || getCartSubtotalCAD() >= FREE_SHIPPING_THRESHOLD_CAD) && (
                <div className="cart-summary-line">
                  <span>Livraison</span>
                  <span>
                    {getCartSubtotalCAD() >= FREE_SHIPPING_THRESHOLD_CAD ? (
                      <strong style={{ color: '#10b981' }}>GRATUITE (0 $)</strong>
                    ) : (
                      formatPriceNum(getEffectiveShippingCAD())
                    )}
                  </span>
                </div>
              )}
              <div className="cart-summary-line total">
                <span>Total</span>
                <span>{formatPriceNum(getCartTotalCAD())}</span>
              </div>
              
              <button 
                className="btn-primary animate-fade-in" 
                style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '0.95rem', fontWeight: '700', marginTop: '10px' }}
                onClick={() => {
                  setIsCartOpen(false);
                  setCheckoutItem({ isCart: true, title: "Votre Panier" });
                }}
              >
                Passer la commande
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FLOATING MULTI-CHANNEL CHAT WIDGET */}
      <div className={`chat-widget-container no-print ${chatbotWidgetActive ? 'active' : ''}`}>
        <div className="chat-menu">
          {/* CHATBOT BUTTON */}
          <button 
            className="chat-item ci-chatbot" 
            onClick={handleOpenChatbot} 
            data-label="Assistant Virtuel"
            style={{ border: 'none', cursor: 'pointer' }}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11c1.79 0 3.47-.43 4.96-1.18L21 23l-1-4.17A10.96 10.96 0 0023 12C23 5.925 18.075 1 12 1zm-4 13H7v-2h1v2zm5 0h-3v-2h3v2zm3 0h-1v-2h1v2z"/></svg>
          </button>
          
          <a 
            href="https://m.me/evanpatruno.EP" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="chat-item ci-messenger" 
            data-label="Messenger"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.908 1.462 5.503 3.746 7.231v3.827c0 .195.228.305.385.19l4.314-3.15c.504.07 1.021.108 1.555.108 5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm1.026 12.33l-2.454-2.618-4.787 2.618 5.267-5.59 2.516 2.618 4.725-2.618-5.267 5.59z"/></svg>
          </a>
          
          <a 
            href="https://ig.me/m/evanpatruno.art" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="chat-item ci-instagram" 
            data-label="Instagram"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
          </a>
          
          <a 
            href="https://wa.me/15145673249" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="chat-item ci-whatsapp" 
            data-label="WhatsApp"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" /></svg>
          </a>
          
          <a 
            href="tel:5145673249" 
            className="chat-item ci-phone" 
            data-label="Appel direct"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8a19.79 19.79 0 01-3.07-8.68A2 2 0 012 0h3a2 2 0 012 1.72c.127 1.01.36 2 .7 2.95a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.16 6.16l1.13-1.34a2 2 0 012.11-.45c.95.34 1.94.573 2.95.7A2 2 0 0122 16.92z"/></svg>
          </a>
        </div>
        
        <button 
          className="chat-trigger" 
          onClick={() => setChatbotWidgetActive(!chatbotWidgetActive)}
          aria-label="Ouvrir le menu de contact"
        >
          {chatbotWidgetActive ? (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          )}
        </button>
      </div>

      {/* CHATBOT POPUP WINDOW */}
      {chatbotOpen && (
        <div className="chatbot-window open">
          <div className="chatbot-header">
            <div 
              className="chatbot-header-avatar" 
              style={{ 
                width: '42px', 
                height: '42px', 
                borderRadius: '50%', 
                background: '#1a0a16 url(\'/assets/evan-photo.webp?v=2\') center top/cover', 
                border: '2px solid rgba(255,255,255,0.3)', 
                flexShrink: 0 
              }}
            ></div>
            <div className="chatbot-header-info">
              <h4>Assistant Evan Patruno Art</h4>
              <p>Ébénisterie d'art &amp; créations sur mesure</p>
            </div>
            <button className="chatbot-close-btn" onClick={() => setChatbotOpen(false)}>&times;</button>
          </div>
          
          <div className="chatbot-body">
            {chatMessages.map((msg, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className={`chatbot-msg ${msg.sender === 'user' ? 'user' : 'bot'}`} style={{ flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row' }}>
                  {msg.sender === 'bot' && <div className="chatbot-msg-avatar">🎨</div>}
                  <div className={msg.sender === 'user' ? 'chatbot-user-bubble' : 'chatbot-bubble'}>
                    {msg.text}
                  </div>
                </div>
                
                {msg.choices && (
                  <div className="chatbot-choices">
                    {msg.choices.map((choice, cIdx) => (
                      <button 
                        key={cIdx} 
                        className="chatbot-choice-btn"
                        onClick={() => handleBotChoice(choice)}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {chatbotInputVisible && (
            <div className="chatbot-input-row">
              <input 
                type="text" 
                className="chatbot-input" 
                placeholder="Écrivez votre réponse..."
                value={chatbotInputValue}
                onChange={(e) => setChatbotInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleBotSubmitInput();
                }}
              />
              <button className="chatbot-send-btn" onClick={handleBotSubmitInput}>
                ▶
              </button>
            </div>
          )}
          <div style={{ padding: '6px 14px', fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            Conforme à la{' '}
            <button type="button" onClick={() => setPrivacyModalOpen(true)} className="loi25-link-btn" style={{ fontSize: '0.68rem' }}>
              Politique de confidentialité (Loi 25)
            </button>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION MODAL */}
      {confirmDialog && (
        <div className="admin-login-overlay" style={{ zIndex: 13000 }} onClick={() => setConfirmDialog(null)}>
          <div className="admin-login-card glass animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <h3 className="contact-info-title" style={{ marginBottom: '12px' }}>{confirmDialog.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '22px', lineHeight: '1.5' }}>
              {confirmDialog.message}
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={() => setConfirmDialog(null)} className="btn-secondary" style={{ flex: 1, padding: '10px 14px' }}>
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="btn-primary"
                style={{ flex: 1, padding: '10px 14px', background: 'linear-gradient(135deg, #ef4444, #b91c1c)' }}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM TAB BAR */}
      <nav className="mobile-bottom-bar no-print" aria-label="Navigation mobile">
        <a
          href="#accueil"
          className={`mobile-tab-item ${activeSection === 'accueil' && !mobileContactSheetOpen ? 'active' : ''}`}
          onClick={() => setMobileContactSheetOpen(false)}
        >
          <Home size={19} />
          <span>Accueil</span>
        </a>
        <a
          href="#portfolio"
          className={`mobile-tab-item ${activeSection === 'portfolio' && !mobileContactSheetOpen ? 'active' : ''}`}
          onClick={() => setMobileContactSheetOpen(false)}
        >
          <LayoutGrid size={19} />
          <span>Galerie</span>
        </a>
        <a
          href="#devis"
          className={`mobile-tab-item ${activeSection === 'devis' && !mobileContactSheetOpen ? 'active' : ''}`}
          onClick={() => setMobileContactSheetOpen(false)}
        >
          <Sparkles size={19} />
          <span>Sur mesure</span>
        </a>
        <button
          type="button"
          className={`mobile-tab-item ${mobileContactSheetOpen || activeSection === 'contact' ? 'active' : ''}`}
          onClick={() => setMobileContactSheetOpen(true)}
        >
          <MessageCircle size={19} />
          <span>Contact</span>
        </button>
      </nav>

      {/* MOBILE QUICK CONTACT BOTTOM SHEET */}
      {mobileContactSheetOpen && (
        <div
          className="mobile-sheet-overlay"
          onClick={() => setMobileContactSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Contacter l'atelier"
        >
          <div className="mobile-sheet-card" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-sheet-handle" aria-hidden="true" />
            <div className="mobile-sheet-header">
              <div>
                <h3>Contacter Evan Patruno Art</h3>
                <p>Réponse rapide — atelier Saint-Jean-sur-Richelieu</p>
              </div>
              <button
                type="button"
                className="checkout-close"
                onClick={() => setMobileContactSheetOpen(false)}
                aria-label="Fermer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mobile-sheet-actions">
              <button
                type="button"
                className="mobile-sheet-action-row"
                onClick={() => {
                  setMobileContactSheetOpen(false);
                  handleOpenChatbot();
                }}
              >
                <span className="mobile-sheet-icon" style={{ background: 'linear-gradient(135deg, #873276, #b0549c)' }}>
                  <Sparkles size={18} />
                </span>
                <span className="mobile-sheet-text">
                  <strong>Assistant Virtuel</strong>
                  <small>Estimer votre projet en 30 secondes</small>
                </span>
                <ChevronRight size={17} />
              </button>
              <a
                href="https://wa.me/15145673249"
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-sheet-action-row"
                onClick={() => setMobileContactSheetOpen(false)}
              >
                <span className="mobile-sheet-icon" style={{ background: '#16a34a' }}>
                  <MessageCircle size={18} />
                </span>
                <span className="mobile-sheet-text">
                  <strong>WhatsApp</strong>
                  <small>Discussion directe</small>
                </span>
                <ChevronRight size={17} />
              </a>
              <a
                href="https://m.me/evanpatruno.EP"
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-sheet-action-row"
                onClick={() => setMobileContactSheetOpen(false)}
              >
                <span className="mobile-sheet-icon" style={{ background: '#0084ff' }}>
                  <Send size={18} />
                </span>
                <span className="mobile-sheet-text">
                  <strong>Messenger</strong>
                  <small>Facebook @evanpatruno.EP</small>
                </span>
                <ChevronRight size={17} />
              </a>
              <a
                href="https://ig.me/m/evanpatruno.art"
                target="_blank"
                rel="noopener noreferrer"
                className="mobile-sheet-action-row"
                onClick={() => setMobileContactSheetOpen(false)}
              >
                <span className="mobile-sheet-icon" style={{ background: 'linear-gradient(45deg, #f09433, #dc2743, #bc1888)' }}>
                  <Instagram size={18} />
                </span>
                <span className="mobile-sheet-text">
                  <strong>Instagram</strong>
                  <small>@evanpatruno.art</small>
                </span>
                <ChevronRight size={17} />
              </a>
              <a
                href="tel:5145673249"
                className="mobile-sheet-action-row"
                onClick={() => setMobileContactSheetOpen(false)}
              >
                <span className="mobile-sheet-icon" style={{ background: '#873276' }}>
                  <Phone size={18} />
                </span>
                <span className="mobile-sheet-text">
                  <strong>Appeler l'atelier</strong>
                  <small>514-567-3249</small>
                </span>
                <ChevronRight size={17} />
              </a>
              <a
                href="#contact"
                className="mobile-sheet-action-row"
                onClick={() => setMobileContactSheetOpen(false)}
              >
                <span className="mobile-sheet-icon" style={{ background: 'rgba(212, 175, 55, 0.2)', color: '#f3e5ab' }}>
                  <Mail size={18} />
                </span>
                <span className="mobile-sheet-text">
                  <strong>Formulaire de contact</strong>
                  <small>info@evanpatruno.ca</small>
                </span>
                <ChevronRight size={17} />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* LUXURY TOAST NOTIFICATION */}
      {toast && (
        <div className={`toast-notification ${toast.type === 'error' ? 'error' : ''}`} role="status">
          <span>{toast.type === 'error' ? '⚠️' : '✨'}</span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
