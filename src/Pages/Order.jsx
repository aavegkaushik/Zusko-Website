import { useState, useContext, useEffect, useRef } from "react";
import { CartContext } from "../context/CartContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, X, Sparkles,
  ChevronLeft, ChevronRight, Clock, Zap, Wind, Droplets, Layers,
  Check, ArrowUp, ArrowUpRight, AlertTriangle, Trash2, Plus, Minus,
  ShoppingBag, ChevronUp, ChevronDown, RefreshCw, Play, Pause, TrendingUp
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import API from "../config/api";
import { useAuth } from "../context/AuthContext";
import { PRE_BOOKING_CONFIG } from "../config/preBookingConfig";
import mercuryLogo from "../assets/mercury-cleaners-logo.png";
import { TbIroningFilled } from "react-icons/tb";

// ─── DATA ────────────────────────────────────────────────────────────────────

const categoryMeta = {
  Men: { emoji: "👔" },
  Women: { emoji: "👗" },
  Kids: { emoji: "🧒" },
  Household: { emoji: "🏠" },
};

const services = [
  { name: "Wash & Fold", icon: <Droplets size={18} />, desc: "Clean & neatly folded", time: "24 hrs", color: "#3B82F6", bg: "#EFF6FF" },
  { name: "Wash & Iron", icon: <Wind size={18} />, desc: "Washed & pressed crisp", time: "36 hrs", color: "#8B5CF6", bg: "#F5F3FF", popular: true },
  { name: "Dry Clean", icon: <Layers size={18} />, desc: "Premium solvent care", time: "48 hrs", color: "#F59E0B", bg: "#FFFBEB" },
  { name: "Steam Iron", icon: <Zap size={18} />, desc: "Quick steam press only", time: "12 hrs", color: "#10B981", bg: "#ECFDF5" },
  { name: "Regular Iron", icon: <TbIroningFilled size={18} />, desc: "Crisp everyday flat press", time: "12 hrs", color: "#EA580C", bg: "#FFF7ED" },
];

const itemEmoji = {
  "Shirt": "👔",
  "T-Shirt": "👕",
  "T Shirt": "👕",
  "Polo T-Shirt": "👕",
  "Jeans": "👖",
  "Trousers": "👖",
  "Trouser": "👖",
  "Formal Pant": "👖",
  "Track Pant": "🩳",
  "Lower": "👖",
  "Pajama": "👖",
  "Dhoti": "👘",
  "Shorts": "🩳",
  "Kurta": "👘",
  "Kurta Pajama": "👘",
  "Blazer": "🧥",
  "Coat": "🧥",
  "Waistcoat": "🦺",
  "Nehru Jacket": "🦺",
  "Tie": "👔",
  "Suit (2 Piece)": "🤵",
  "Suit (3 Piece)": "🤵",
  "Jacket": "🧥",
  "Sweater": "🧶",
  "Hoodie": "🧥",
  "Innerwear": "🩲",
  "Socks": "🧦",
  "Kurti": "👘",
  "Leggings": "🩱",
  "Palazzo": "👖",
  "Salwar": "👘",
  "Petticoat": "👗",
  "Saree (Normal)": "🥻",
  "Saree (Heavy)": "🥻",
  "Blouse": "👗",
  "Top": "👗",
  "Dress": "👗",
  "Gown": "👗",
  "Dupatta": "🧣",
  "Scarf": "🧣",
  "Shawl": "🧣",
  "Skirt": "👗",
  "Kids Shirt": "👔",
  "Kids T-Shirt": "👕",
  "Kids Jeans": "👖",
  "Kids Shorts": "🩳",
  "School Uniform": "🎒",
  "Kids Jacket": "🧥",
  "Kids Sweater": "🧶",
  "Frock": "👗",
  "Bedsheet (Single)": "🛏️",
  "Bedsheet (Double)": "🛏️",
  "Blanket": "🛌",
  "Quilt/Rajai": "🛌",
  "Pillow Cover": "🛏️",
  "Curtains (Light)": "🪟",
  "Curtains (Heavy)": "🪟",
  "Sofa Cover": "🛋️",
  "Towel": "🧴",
  "Hand Towel": "🧴",
  "Kitchen Towel": "🧴",
  "Carpet (Small)": "🪄",
  "Carpet (Large)": "🪄",
};

const getItemEmoji = (name = "", variant = "") => {
  const fullName = variant ? `${name} (${variant})` : name;
  if (itemEmoji[fullName]) return itemEmoji[fullName];
  if (itemEmoji[name]) return itemEmoji[name];
  const lower = fullName.toLowerCase();
  if (lower.includes("saree")) return "🥻";
  if (lower.includes("shirt")) return lower.includes("t-") || lower.includes("t ") ? "👕" : "👔";
  if (lower.includes("pant") || lower.includes("jean") || lower.includes("trouser")) return "👖";
  if (lower.includes("suit") || lower.includes("blazer")) return "🤵";
  if (lower.includes("jacket") || lower.includes("coat") || lower.includes("hoodie")) return "🧥";
  if (lower.includes("towel")) return "🧴";
  if (lower.includes("bedsheet") || lower.includes("pillow")) return "🛏️";
  if (lower.includes("curtain")) return "🪟";
  if (lower.includes("carpet")) return "🪄";
  return "🧺";
};

// Safely highlights matched query substring without regex compilation overhead
const renderHighlightedText = (text = "", query = "") => {
  const source = String(text);
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) return source;
  const idx = source.toLowerCase().indexOf(cleanQuery.toLowerCase());
  if (idx === -1) return source;
  return (
    <>
      {source.slice(0, idx)}
      <mark className="bg-amber-200/80 text-gray-950 rounded px-0.5 font-black">
        {source.slice(idx, idx + cleanQuery.length)}
      </mark>
      {source.slice(idx + cleanQuery.length)}
    </>
  );
};

// ─── HORIZONTAL CAROUSEL HELPERS ─────────────────────────────────────────────

const centerCardHorizontally = (containerEl, cardEl) => {
  if (!containerEl || !cardEl) return;
  const containerRect = containerEl.getBoundingClientRect();
  const cardRect = cardEl.getBoundingClientRect();
  const cardCenter =
    containerEl.scrollLeft +
    (cardRect.left - containerRect.left) +
    cardRect.width / 2;
  const targetLeft = Math.max(0, cardCenter - containerEl.clientWidth / 2);
  containerEl.scrollTo({ left: targetLeft, behavior: "smooth" });
};

// Drives optional right-to-left horizontal auto-scroll + arrow stepping on mobile carousels
function useAutoScrollStrip(containerRef, isAutoScrolling, setIsAutoScrolling) {
  const pauseUntilRef = useRef(0);

  useEffect(() => {
    if (!isAutoScrolling) return;
    const el = containerRef.current;
    if (!el) return;

    let rafId = null;
    let lastTime = performance.now();
    let carry = 0;
    let resetHoldUntil = 0;

    const tick = (now) => {
      const dt = Math.min(now - lastTime, 64);
      lastTime = now;

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 4) {
        setIsAutoScrolling(false);
        return;
      }

      if (now >= pauseUntilRef.current && now >= resetHoldUntil) {
        if (el.scrollLeft >= maxScroll - 2) {
          el.scrollTo({ left: 0, behavior: "smooth" });
          resetHoldUntil = now + 950;
          carry = 0;
        } else {
          carry += (dt / 1000) * 52;
          if (carry >= 1) {
            const step = Math.floor(carry);
            carry -= step;
            el.scrollLeft += step;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [containerRef, isAutoScrolling, setIsAutoScrolling]);

  const scrollByStep = (direction) => {
    setIsAutoScrolling(false);
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) return;
    const step = Math.max(150, Math.round(el.clientWidth * 0.55));
    if (direction > 0 && el.scrollLeft >= maxScroll - 4) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction < 0 && el.scrollLeft <= 4) {
      el.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      el.scrollBy({ left: direction * step, behavior: "smooth" });
    }
  };

  return { pauseUntilRef, scrollByStep };
}

function CarouselControls({
  isAutoScrolling,
  onToggleAuto,
  onPrev,
  onNext,
  ariaLabelPrefix,
}) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={onToggleAuto}
        aria-pressed={isAutoScrolling}
        aria-label={`${isAutoScrolling ? "Pause" : "Start"} ${ariaLabelPrefix} auto scroll`}
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black border transition-all active:scale-95 cursor-pointer ${
          isAutoScrolling
            ? "bg-[#101010] text-[#FFD700] border-[#FFD700]/60 shadow-xs"
            : "bg-white text-gray-700 border-gray-200 hover:border-gray-300 shadow-2xs"
        }`}
      >
        {isAutoScrolling ? (
          <>
            <Pause size={10} className="fill-current" />
            <span>Auto</span>
          </>
        ) : (
          <>
            <Play size={10} className="fill-current" />
            <span>Auto</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onPrev}
        aria-label={`Scroll ${ariaLabelPrefix} left`}
        className="w-6 h-6 rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center justify-center shadow-2xs active:scale-90 transition-transform cursor-pointer"
      >
        <ChevronLeft size={13} strokeWidth={2.5} />
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label={`Scroll ${ariaLabelPrefix} right`}
        className="w-6 h-6 rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center justify-center shadow-2xs active:scale-90 transition-transform cursor-pointer"
      >
        <ChevronRight size={13} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ─── SKELETON ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div
      className="bg-white rounded-2xl p-3.5 sm:p-4 border border-gray-100 flex items-center gap-3 sm:gap-4 animate-pulse"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
    >
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gray-100 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="h-4 w-32 sm:w-44 bg-gray-100 rounded-full mb-2" />
        <div className="h-3 w-20 bg-gray-100 rounded-full mb-2" />
        <div className="h-4 w-16 bg-gray-100 rounded-full" />
      </div>
      <div className="h-9 w-20 sm:h-10 sm:w-24 bg-gray-100 rounded-full flex-shrink-0" />
    </div>
  );
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────────

export default function BookLaundry() {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("Men");
  const [selectedService, setSelectedService] = useState("Wash & Iron");
  const [search, setSearch] = useState("");
  const [selectedCareLevel, setSelectedCareLevel] = useState("regular");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [placeholderText, setPlaceholderText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [showCursor, setShowCursor] = useState(true);
  const [activeOrder, setActiveOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pricing, setPricing] = useState([]);
  const [pricingLoading, setPricingLoading] = useState(true);
  const [pricingError, setPricingError] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [showMobileClearConfirm, setShowMobileClearConfirm] = useState(false);
  const [pricingReloadKey, setPricingReloadKey] = useState(0);
  const [showMobileCareDetails, setShowMobileCareDetails] = useState(false);
  const [autoScrollServices, setAutoScrollServices] = useState(false);
  const [autoScrollCategories, setAutoScrollCategories] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);

  const serviceSectionRef = useRef(null);
  const serviceScrollRef = useRef(null);
  const categoryScrollRef = useRef(null);
  const serviceCardRefs = useRef({});
  const categoryCardRefs = useRef({});
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const itemsSectionRef = useRef(null);

  // Close search suggestions on outside click/tap without blocking option clicks
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSuggestionsOpen(false);
        setSearchFocused(false);
        setActiveSuggestionIdx(-1);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, []);

  const {
    pauseUntilRef: servicePauseUntilRef,
    scrollByStep: scrollServicesBy,
  } = useAutoScrollStrip(serviceScrollRef, autoScrollServices, setAutoScrollServices);

  const {
    pauseUntilRef: categoryPauseUntilRef,
    scrollByStep: scrollCategoriesBy,
  } = useAutoScrollStrip(categoryScrollRef, autoScrollCategories, setAutoScrollCategories);

  // Smoothly auto-center selected service/category card on mobile carousel when active tab changes
  useEffect(() => {
    const container = serviceScrollRef.current;
    const card = serviceCardRefs.current[selectedService];
    if (container && card) {
      centerCardHorizontally(container, card);
    }
  }, [selectedService]);

  useEffect(() => {
    const container = categoryScrollRef.current;
    const card = categoryCardRefs.current[selectedCategory];
    if (container && card) {
      centerCardHorizontally(container, card);
    }
  }, [selectedCategory]);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const shouldShow = window.scrollY > 400;
          setShowScrollTop((prev) => (prev !== shouldShow ? shouldShow : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getSmartPlaceholders = () => {
    const hour = new Date().getHours();
    if (hour < 12) return ["Search Shirt...", "Search T-Shirt...", "Search Jeans..."];
    else if (hour < 18) return ["Search Kurti...", "Search Saree...", "Search Dress..."];
    else return ["Search Jacket...", "Search Sweater...", "Search Blanket..."];
  };
  const placeholders = getSmartPlaceholders();

  const {
    cart,
    addItem,
    removeItem,
    increaseQty,
    decreaseQty,
    clearCart,
    promotionalDiscount,
    handlingCharge = 15,
  } = useContext(CartContext);

  useEffect(() => {
    if (cart.length === 0 && isMobileCartOpen) {
      setIsMobileCartOpen(false);
      setShowMobileClearConfirm(false);
    }
  }, [cart.length, isMobileCartOpen]);

  const getCartQtyForPricingItem = (
    item,
    serviceName = item.service,
    careLevel = serviceName === "Dry Clean" ? item.careLevel || "regular" : null
  ) => {
    return (
      cart.find(
        (i) =>
          (i.pricingId
            ? String(i.pricingId) === String(item._id)
            : i.name === item.name &&
              i.variant === (item.variant || "") &&
              i.service === serviceName) &&
          (serviceName === "Dry Clean"
            ? (i.careLevel || "regular") === (careLevel || "regular")
            : true)
      )?.qty ?? 0
    );
  };

  const getItemQty = (item) =>
    getCartQtyForPricingItem(
      item,
      selectedService,
      selectedService === "Dry Clean" ? selectedCareLevel : null
    );

  const handleQuickAddItem = (item) => {
    const svc = item.service || selectedService;
    const careLvl =
      svc === "Dry Clean" ? item.careLevel || selectedCareLevel || "regular" : null;
    const effectivePrice = Number(
      item.finalPrice !== undefined ? item.finalPrice : item.price
    );

    addItem({
      ...item,
      pricingId: item._id,
      price: effectivePrice,
      finalPrice: effectivePrice,
      originalPrice:
        item.originalPrice !== undefined ? Number(item.originalPrice) : Number(item.price),
      discountAmount: item.discountAmount || 0,
      discountPercentage: item.discountPercentage || 0,
      isDiscounted: Boolean(item.isDiscounted),
      appliedPromotion: item.appliedPromotion || null,
      appliedPromotionName: item.appliedPromotionName || "",
      service: svc,
      careLevel: careLvl,
      category: item.category || selectedCategory,
    });
  };

  const isSearchActive = search.trim().length > 0;
  const searchQuery = search.trim().toLowerCase();

  // Helper: check if an item matches active care level for its service
  const matchesServiceCare = (item, svcName, careLvl) =>
    svcName === "Dry Clean"
      ? (item.careLevel || "regular") === careLvl
      : (item.careLevel || "regular") === "regular";

  // Popular quick search chips shown before typing (sourced from real catalog items)
  const popularSearchChips = (() => {
    const priorityNames = [
      "Shirt",
      "T-Shirt",
      "Jeans",
      "Trousers",
      "Kurti",
      "Saree",
      "Bedsheet",
      "Jacket",
      "Blanket",
      "Blazer",
    ];
    const pool = pricing.filter((item) => item.service === selectedService);
    const source = pool.length > 0 ? pool : pricing;
    const seen = new Set();
    const collected = [];

    for (const target of priorityNames) {
      const match = source.find((item) =>
        String(item.name || "").toLowerCase().includes(target.toLowerCase())
      );
      if (match && !seen.has(match.name)) {
        seen.add(match.name);
        collected.push({ name: match.name, variant: match.variant || "" });
      }
      if (collected.length >= 7) break;
    }

    if (collected.length < 7) {
      for (const item of source) {
        if (item.name && !seen.has(item.name)) {
          seen.add(item.name);
          collected.push({ name: item.name, variant: item.variant || "" });
        }
        if (collected.length >= 7) break;
      }
    }

    return collected.length > 0
      ? collected
      : priorityNames.slice(0, 6).map((name) => ({ name, variant: "" }));
  })();

  // Ranked autocomplete suggestions across active service first, then other services
  const searchSuggestions = isSearchActive
    ? pricing
        .map((item) => {
          const nameLower = String(item.name || "").toLowerCase();
          const variantLower = String(item.variant || "").toLowerCase();
          const categoryLower = String(item.category || "").toLowerCase();
          const serviceLower = String(item.service || "").toLowerCase();
          const descLower = String(item.description || "").toLowerCase();
          const combined = `${nameLower} ${variantLower} ${categoryLower} ${serviceLower} ${descLower}`;

          if (!combined.includes(searchQuery)) return null;

          let score = 0;
          if (nameLower === searchQuery) score += 120;
          else if (nameLower.startsWith(searchQuery)) score += 70;
          else if (nameLower.split(/[\s/-]+/).some((w) => w.startsWith(searchQuery))) score += 45;
          else if (nameLower.includes(searchQuery)) score += 28;
          else score += 12;

          if (variantLower.includes(searchQuery)) score += 14;
          if (item.service === selectedService) score += 30;
          if (item.service === "Dry Clean" && (item.careLevel || "regular") === selectedCareLevel) {
            score += 10;
          }
          if (item.category === selectedCategory) score += 5;

          return { item, score };
        })
        .filter(Boolean)
        .sort(
          (a, b) =>
            b.score - a.score ||
            Number(a.item.sortOrder || 0) - Number(b.item.sortOrder || 0) ||
            String(a.item.name).localeCompare(String(b.item.name))
        )
        .slice(0, 8)
        .map((entry) => entry.item)
    : [];

  const handleSelectSuggestion = (item) => {
    const targetService = item.service || selectedService;
    if (targetService !== selectedService) {
      setSelectedService(targetService);
    }
    if (targetService === "Dry Clean") {
      setSelectedCareLevel(item.careLevel === "premium" ? "premium" : "regular");
    } else {
      setSelectedCareLevel("regular");
    }
    if (item.category) {
      setSelectedCategory(item.category);
    }
    setSearch(item.name || "");
    setIsSuggestionsOpen(false);
    setSearchFocused(false);
    setActiveSuggestionIdx(-1);

    requestAnimationFrame(() => {
      itemsSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const applyQuickChip = (chipName) => {
    const hasInCurrentSvc = pricing.some(
      (item) =>
        item.service === selectedService &&
        String(item.name || "").toLowerCase().includes(chipName.toLowerCase())
    );
    if (!hasInCurrentSvc) {
      const firstMatch = pricing.find((item) =>
        String(item.name || "").toLowerCase().includes(chipName.toLowerCase())
      );
      if (firstMatch?.service) {
        setSelectedService(firstMatch.service);
      }
    }

    setSearch(chipName);
    setIsSuggestionsOpen(false);
    setSearchFocused(false);
    setActiveSuggestionIdx(-1);

    requestAnimationFrame(() => {
      itemsSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  // Total catalog items per service
  const serviceCatalogCounts = services.reduce((acc, svc) => {
    acc[svc.name] = pricing.filter(
      (item) =>
        item.service === svc.name &&
        matchesServiceCare(item, svc.name, selectedCareLevel)
    ).length;
    return acc;
  }, {});

  // Total bag quantity per service
  const serviceCartCounts = services.reduce((acc, svc) => {
    acc[svc.name] = cart
      .filter((i) => i.service === svc.name)
      .reduce((sum, i) => sum + Number(i.qty || 0), 0);
    return acc;
  }, {});

  // Category item counts within the selected service
  const categoryCounts = Object.keys(categoryMeta).reduce((acc, category) => {
    const uniqueItems = new Set(
      pricing
        .filter(
          (item) =>
            item.service === selectedService &&
            item.category === category &&
            matchesServiceCare(item, selectedService, selectedCareLevel)
        )
        .map((item) => `${item.name}::${item.variant || ""}`)
    );
    acc[category] = uniqueItems.size;
    return acc;
  }, {});

  // Total bag quantity per category within the selected service
  const categoryCartCounts = Object.keys(categoryMeta).reduce((acc, category) => {
    acc[category] = cart
      .filter((i) => i.service === selectedService && i.category === category)
      .reduce((sum, i) => sum + Number(i.qty || 0), 0);
    return acc;
  }, {});

  // Smooth service selector: switches to first non-empty category if current category has 0 items
  const handleSelectService = (svcName) => {
    const nextCare = svcName === "Dry Clean" ? selectedCareLevel : "regular";
    setSelectedService(svcName);
    if (svcName !== "Dry Clean") {
      setSelectedCareLevel("regular");
    }

    if (!isSearchActive && pricing.length > 0) {
      const hasCurrentCat = pricing.some(
        (item) =>
          item.service === svcName &&
          item.category === selectedCategory &&
          matchesServiceCare(item, svcName, nextCare)
      );
      if (!hasCurrentCat) {
        const firstPopulated = Object.keys(categoryMeta).find((cat) =>
          pricing.some(
            (item) =>
              item.service === svcName &&
              item.category === cat &&
              matchesServiceCare(item, svcName, nextCare)
          )
        );
        if (firstPopulated) {
          setSelectedCategory(firstPopulated);
        }
      }
    }
  };

  // When searching, search across ALL categories in selectedService; otherwise filter by selectedCategory
  const currentItems = pricing
    .filter((item) => item.service === selectedService)
    .filter((item) => (isSearchActive ? true : item.category === selectedCategory))
    .filter((item) => matchesServiceCare(item, selectedService, selectedCareLevel))
    .filter((item) => {
      if (!isSearchActive) return true;
      const searchText = [item.name, item.variant, item.description, item.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return searchText.includes(searchQuery);
    })
    .sort(
      (a, b) =>
        Number(a.sortOrder || 0) - Number(b.sortOrder || 0) ||
        String(a.name).localeCompare(String(b.name)) ||
        String(a.variant || "").localeCompare(String(b.variant || ""))
    );

  // Helpful cross-service matches when search finds 0 items in active service
  const otherServiceSearchMatches =
    isSearchActive && currentItems.length === 0
      ? services
          .filter((svc) => svc.name !== selectedService)
          .map((svc) => {
            const count = pricing.filter((item) => {
              if (item.service !== svc.name) return false;
              const searchText = [item.name, item.variant, item.description, item.category]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
              return searchText.includes(searchQuery);
            }).length;
            return { name: svc.name, count };
          })
          .filter((entry) => entry.count > 0)
      : [];

  // Helpful other categories when selected category has 0 items
  const otherCategoriesInService =
    !isSearchActive && currentItems.length === 0
      ? Object.keys(categoryMeta)
          .filter((cat) => cat !== selectedCategory && (categoryCounts[cat] || 0) > 0)
          .map((cat) => ({ name: cat, count: categoryCounts[cat] }))
      : [];

  // Helpful other services when entire selected service currently has 0 items
  const availableOtherServices =
    !isSearchActive && (serviceCatalogCounts[selectedService] || 0) === 0
      ? services.filter((svc) => (serviceCatalogCounts[svc.name] || 0) > 0)
      : [];

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  // Dynamic pricing
  useEffect(() => {
    let cancelled = false;

    const fetchPricing = async () => {
      try {
        setPricingLoading(true);
        setPricingError("");

        const res = await API.get("/pricing");

        if (cancelled) return;

        const rows = Array.isArray(res.data?.data) ? res.data.data : [];

        setPricing(
          rows.filter(
            (item) =>
              item &&
              item.active !== false &&
              item._id &&
              item.service &&
              item.category &&
              item.name &&
              Number.isFinite(Number(item.price))
          )
        );
      } catch (err) {
        if (!cancelled) {
          console.error("PRICING FETCH ERROR:", err);
          setPricing([]);
          setPricingError(
            err.response?.data?.message || "Unable to load pricing right now."
          );
        }
      } finally {
        if (!cancelled) setPricingLoading(false);
      }
    };

    fetchPricing();

    return () => {
      cancelled = true;
    };
  }, [pricingReloadKey]);

  // Active order
  useEffect(() => {
    if (!user || !token || !isAuthenticated) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const fetchActiveOrder = async () => {
      try {
        const res = await API.get("/orders/active");

        if (!cancelled && res.data?.data?.length > 0) {
          setActiveOrder(res.data.data[0]);
        }
      } catch (err) {
        if (err.response?.status !== 401) {
          console.error("ACTIVE ORDER ERROR:", err);
        }
      } finally {
        if (!cancelled) {
          setTimeout(() => {
            setIsLoading(false);
          }, 600);
        }
      }
    };

    fetchActiveOrder();

    return () => {
      cancelled = true;
    };
  }, [user, token]);

  // Typewriter
  useEffect(() => {
    const current = placeholders[placeholderIndex];
    let timeout;
    if (!isDeleting) {
      timeout = setTimeout(() => setPlaceholderText(current.substring(0, placeholderText.length + 1)), 80);
    } else {
      timeout = setTimeout(() => setPlaceholderText(current.substring(0, placeholderText.length - 1)), 40);
    }
    if (!isDeleting && placeholderText === current) timeout = setTimeout(() => setIsDeleting(true), 800);
    if (isDeleting && placeholderText === "") {
      setIsDeleting(false);
      setPlaceholderIndex((p) => (p + 1) % placeholders.length);
    }
    return () => clearTimeout(timeout);
  }, [placeholderText, isDeleting, placeholderIndex]);

  useEffect(() => {
    const interval = setInterval(() => setShowCursor((p) => !p), 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="min-h-screen bg-[#F8F9FB] overflow-x-clip"
      style={{
        paddingBottom: cartCount > 0 ? "calc(88px + env(safe-area-inset-bottom, 16px))" : "48px",
      }}
    >

      {/* ══════════════════════════════════════════
          HERO — Optimized: Compact on mobile, expansive on desktop
      ══════════════════════════════════════════ */}
      <div
        className="relative overflow-hidden w-full"
        style={{
          background:
            "radial-gradient(circle at 80% 20%, rgba(255,215,0,0.16), transparent 30%), linear-gradient(135deg, #080808 0%, #121212 50%, #1a1504 100%)",
          paddingTop: PRE_BOOKING_CONFIG.isEnabled ? "106px" : "68px",
        }}
      >
        {/* Decorative ambient lights */}
        <div
          className="absolute top-[-70px] right-[-70px] w-80 sm:w-[460px] h-80 sm:h-[460px] rounded-full pointer-events-none opacity-20"
          style={{ background: "radial-gradient(circle, #FFD700, transparent 65%)" }}
        />
        <div
          className="absolute bottom-[-50px] left-[-50px] w-56 sm:w-72 h-56 sm:h-72 rounded-full pointer-events-none opacity-10"
          style={{ background: "radial-gradient(circle, #FFD700, transparent 65%)" }}
        />

        {/* Hero Content Container */}
        <div className="relative z-10 w-full max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-20 pt-6 pb-11 sm:pt-9 sm:pb-16">
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-12">

            {/* Left: headline copy */}
            <div className="lg:max-w-xl">
              {PRE_BOOKING_CONFIG.isEnabled ? (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3 sm:mb-4 text-[11px] sm:text-xs font-bold"
                    style={{
                      background: "rgba(255,215,0,0.12)",
                      border: "1px solid rgba(255,215,0,0.3)",
                      color: "#FFD700",
                    }}
                  >
                    <Sparkles size={12} />
                    <span>Pre-Booking Live • {PRE_BOOKING_CONFIG.campusName} Launch</span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.5 }}
                    className="font-black leading-[1.1] text-white text-2xl sm:text-4xl md:text-5xl lg:text-[54px] tracking-tight"
                  >
                    Pre-Book Laundry.<br />
                    <span style={{ color: "#FFD700" }}>Pickup on {PRE_BOOKING_CONFIG.shortDateDisplay}.</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mt-2.5 sm:mt-4 text-xs sm:text-sm lg:text-base leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.7)" }}
                  >
                    Official launch for BIET Jhansi campus. Fixed pickup on <strong>{PRE_BOOKING_CONFIG.dateDisplay}</strong> ({PRE_BOOKING_CONFIG.timeSlot}).
                  </motion.p>

                  {/* Quick Trust Badges */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex flex-wrap items-center gap-2 mt-4 sm:mt-6"
                  >
                    {[
                      { icon: "📅", label: `Fixed Slot: ${PRE_BOOKING_CONFIG.shortDateDisplay}` },
                      { icon: "🏫", label: `${PRE_BOOKING_CONFIG.campusName} Launch` },
                      { icon: "🧺", label: "Doorstep Care" },
                    ].map((chip) => (
                      <span
                        key={chip.label}
                        className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          color: "rgba(255,255,255,0.9)",
                          border: "1px solid rgba(255,215,0,0.25)",
                          backdropFilter: "blur(12px)",
                        }}
                      >
                        <span>{chip.icon}</span>
                        <span>{chip.label}</span>
                      </span>
                    ))}
                  </motion.div>
                </>
              ) : (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3 sm:mb-4 text-[11px] sm:text-xs font-bold"
                    style={{
                      background: "rgba(255,215,0,0.12)",
                      border: "1px solid rgba(255,215,0,0.3)",
                      color: "#FFD700",
                    }}
                  >
                    <Sparkles size={12} />
                    <span>Doorstep Laundry & Dry Clean</span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.5 }}
                    className="font-black leading-[1.1] text-white text-2xl sm:text-4xl md:text-5xl lg:text-[54px] tracking-tight"
                  >
                    Fresh Clothes.<br />
                    <span style={{ color: "#FFD700" }}>Zero Effort.</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mt-2.5 sm:mt-4 text-xs sm:text-sm lg:text-base leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.7)" }}
                  >
                    Choose your garments, select a convenient pickup slot, and relax while we take care of the rest.
                  </motion.p>

                  {/* Quick Trust Badges */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex flex-wrap items-center gap-2 mt-4 sm:mt-6"
                  >
                    {[
                      { icon: "⚡", label: "24-48h Delivery" },
                      { icon: "🛡️", label: "Fabric Care Guarantee" },
                      { icon: "🧺", label: "Doorstep Pickup" },
                    ].map((chip) => (
                      <span
                        key={chip.label}
                        className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          color: "rgba(255,255,255,0.9)",
                          border: "1px solid rgba(255,215,0,0.25)",
                          backdropFilter: "blur(12px)",
                        }}
                      >
                        <span>{chip.icon}</span>
                        <span>{chip.label}</span>
                      </span>
                    ))}
                  </motion.div>
                </>
              )}
            </div>

            {/* Right: stats strip — desktop only */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
              className="hidden lg:flex items-stretch gap-3 pb-1"
            >
              {(PRE_BOOKING_CONFIG.isEnabled
                ? [
                    { val: "Batch 1", label: "Campus Launch", highlight: true },
                    { val: "Scheduled", label: "Doorstep Pickup", highlight: true },
                    { val: "BIET", label: "Campus Area", highlight: false },
                  ]
                : [
                    { val: "1K+", label: "Happy Customers", highlight: false },
                    { val: "4.9★", label: "Average Rating", highlight: true },
                    { val: "24-48hr", label: "Turnaround", highlight: false },
                  ]
              ).map((stat) => (
                <div
                  key={stat.label}
                  className="min-w-[110px] rounded-2xl border px-4 py-3.5 text-center flex flex-col justify-center"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    borderColor: stat.highlight ? "rgba(255,215,0,0.3)" : "rgba(255,255,255,0.1)",
                    backdropFilter: "blur(16px)",
                  }}
                >
                  <p
                    className="font-black text-2xl tracking-tight"
                    style={{ color: stat.highlight ? "#FFD700" : "#FFFFFF" }}
                  >
                    {stat.val}
                  </p>
                  <p className="text-[10px] mt-1 uppercase tracking-[0.12em] font-semibold text-gray-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          SEARCH BAR + LIVE SUGGESTIONS — floats over hero bottom
      ══════════════════════════════════════════ */}
      <div
        className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-16 xl:px-24"
        style={{ marginTop: "-22px", position: "relative", zIndex: 40 }}
      >
        <div ref={searchContainerRef} className="relative">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, type: "spring", stiffness: 220 }}
            className="relative overflow-hidden"
            style={{
              background: "rgba(255,255,255,0.98)",
              borderRadius: "18px",
              boxShadow: searchFocused
                ? "0 0 0 3px rgba(255,215,0,0.35), 0 8px 30px rgba(0,0,0,0.12)"
                : "0 4px 24px rgba(0,0,0,0.09)",
              transition: "box-shadow 0.2s ease",
              maxWidth: "100%",
            }}
          >
            <Search
              size={18}
              className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: searchFocused ? "#EAB308" : "#9CA3AF", transition: "color 0.2s" }}
            />

            <input
              ref={searchInputRef}
              type="text"
              value={search}
              role="combobox"
              aria-expanded={isSuggestionsOpen}
              aria-autocomplete="list"
              aria-label="Search clothes or laundry items"
              onChange={(e) => {
                setSearch(e.target.value);
                setIsSuggestionsOpen(true);
                setActiveSuggestionIdx(-1);
              }}
              onFocus={() => {
                setSearchFocused(true);
                setIsSuggestionsOpen(true);
              }}
              onKeyDown={(e) => {
                const count = isSearchActive
                  ? searchSuggestions.length
                  : popularSearchChips.length;

                if (e.key === "ArrowDown" && count > 0) {
                  e.preventDefault();
                  setIsSuggestionsOpen(true);
                  setActiveSuggestionIdx((prev) => (prev + 1) % count);
                } else if (e.key === "ArrowUp" && count > 0) {
                  e.preventDefault();
                  setIsSuggestionsOpen(true);
                  setActiveSuggestionIdx((prev) => (prev <= 0 ? count - 1 : prev - 1));
                } else if (e.key === "Enter") {
                  if (isSuggestionsOpen && activeSuggestionIdx >= 0) {
                    e.preventDefault();
                    if (isSearchActive && searchSuggestions[activeSuggestionIdx]) {
                      handleSelectSuggestion(searchSuggestions[activeSuggestionIdx]);
                    } else if (!isSearchActive && popularSearchChips[activeSuggestionIdx]) {
                      applyQuickChip(popularSearchChips[activeSuggestionIdx].name);
                    }
                  } else if (isSearchActive) {
                    setIsSuggestionsOpen(false);
                    setActiveSuggestionIdx(-1);
                    requestAnimationFrame(() => {
                      itemsSectionRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    });
                  }
                } else if (e.key === "Escape") {
                  setIsSuggestionsOpen(false);
                  setSearchFocused(false);
                  setActiveSuggestionIdx(-1);
                  searchInputRef.current?.blur();
                } else if (e.key === "Tab") {
                  setIsSuggestionsOpen(false);
                  setSearchFocused(false);
                  setActiveSuggestionIdx(-1);
                }
              }}
              placeholder=""
              className="w-full h-[52px] sm:h-[58px] bg-transparent outline-none text-sm sm:text-base font-semibold text-gray-900"
              style={{ paddingLeft: "46px", paddingRight: "44px", borderRadius: "18px" }}
            />

            {!search && (
              <div
                className="absolute inset-y-0 right-4 flex items-center justify-between pointer-events-none gap-2"
                style={{ left: "46px" }}
              >
                <div className="text-xs sm:text-sm flex items-center gap-0.5 text-gray-400 font-medium truncate">
                  <span>{placeholderText}</span>
                  <span style={{ opacity: showCursor ? 1 : 0, transition: "opacity 0.1s" }}>|</span>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 shrink-0">
                  in {selectedService}
                </span>
              </div>
            )}

            {search && (
              <motion.button
                type="button"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={() => {
                  setSearch("");
                  setActiveSuggestionIdx(-1);
                  setIsSuggestionsOpen(true);
                  searchInputRef.current?.focus();
                }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer"
                whileTap={{ scale: 0.85 }}
                aria-label="Clear search"
              >
                <X size={14} color="#4B5563" />
              </motion.button>
            )}
          </motion.div>

          {/* ── LIVE SEARCH SUGGESTIONS POPOVER ─────────────── */}
          <AnimatePresence>
            {isSuggestionsOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.99 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                role="listbox"
                aria-label="Search suggestions"
                className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-gray-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.16)] overflow-hidden z-50"
              >
                <div className="max-h-[340px] sm:max-h-[400px] overflow-y-auto overscroll-contain">
                  {pricingLoading ? (
                    <div className="px-4 py-5 flex items-center justify-center gap-2 text-xs font-semibold text-gray-500">
                      <RefreshCw size={14} className="animate-spin text-amber-500" />
                      <span>Loading garment suggestions...</span>
                    </div>
                  ) : !isSearchActive ? (
                    <div className="p-3.5 sm:p-4">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-1.5">
                          <TrendingUp size={13} className="text-amber-500" />
                          <span className="text-[11px] font-black uppercase tracking-wider text-gray-500">
                            {(serviceCatalogCounts[selectedService] || 0) > 0
                              ? `Popular in ${selectedService}`
                              : "Popular Searches"}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold text-gray-400">
                          Tap to search
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {popularSearchChips.map((chip, idx) => {
                          const isHighlighted = idx === activeSuggestionIdx;
                          return (
                            <button
                              key={chip.name}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => applyQuickChip(chip.name)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all active:scale-95 cursor-pointer ${
                                isHighlighted
                                  ? "bg-[#101010] text-[#FFD700] border-[#101010]"
                                  : "bg-gray-50 hover:bg-amber-50 text-gray-800 border-gray-200/80 hover:border-amber-300"
                              }`}
                            >
                              <span className="text-sm leading-none">
                                {getItemEmoji(chip.name, chip.variant)}
                              </span>
                              <span>{chip.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : searchSuggestions.length === 0 ? (
                    <div className="p-4 sm:p-5 text-center">
                      <p className="text-xs sm:text-sm font-bold text-gray-800">
                        No matches for "{searchQuery}"
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5 mb-3">
                        Try searching another garment or pick a popular item below
                      </p>
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {popularSearchChips.slice(0, 5).map((chip) => (
                          <button
                            key={chip.name}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => applyQuickChip(chip.name)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 cursor-pointer"
                          >
                            <span>{getItemEmoji(chip.name, chip.variant)}</span>
                            <span>{chip.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="px-4 py-2 bg-gray-50/90 border-b border-gray-100 flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                          Suggestions for "{searchQuery}"
                        </span>
                        <span className="text-[10px] font-bold text-gray-400">
                          Tap item or quick-add
                        </span>
                      </div>

                      <div className="divide-y divide-gray-100">
                        {searchSuggestions.map((item, idx) => {
                          const itemSvc = item.service || selectedService;
                          const itemCareLvl =
                            itemSvc === "Dry Clean" ? item.careLevel || "regular" : null;
                          const effectivePrice = Number(
                            item.finalPrice !== undefined ? item.finalPrice : item.price
                          );
                          const suggestionQty = getCartQtyForPricingItem(
                            item,
                            itemSvc,
                            itemCareLvl
                          );
                          const isOtherService = itemSvc !== selectedService;
                          const isHighlighted = idx === activeSuggestionIdx;

                          return (
                            <div
                              key={item._id}
                              role="option"
                              aria-selected={isHighlighted}
                              onMouseEnter={() => setActiveSuggestionIdx(idx)}
                              onClick={() => handleSelectSuggestion(item)}
                              className={`flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 transition-colors cursor-pointer ${
                                isHighlighted ? "bg-amber-50/80" : "hover:bg-gray-50"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-50/70 border border-amber-100 flex items-center justify-center text-lg sm:text-xl flex-shrink-0">
                                  {getItemEmoji(item.name, item.variant)}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                                      {renderHighlightedText(
                                        item.variant
                                          ? `${item.name} (${item.variant})`
                                          : item.name,
                                        searchQuery
                                      )}
                                    </p>
                                    {item.isDiscounted && (
                                      <span
                                        className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                                        style={{ background: "#FEF3C7", color: "#92400E" }}
                                      >
                                        ⚡ {item.discountPercentage}% OFF
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                    <span
                                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                        isOtherService
                                          ? "bg-amber-100 text-amber-900"
                                          : "bg-gray-100 text-gray-600"
                                      }`}
                                    >
                                      {itemSvc}
                                    </span>
                                    {itemSvc === "Dry Clean" && item.careLevel === "premium" && (
                                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                        ✨ Premium
                                      </span>
                                    )}
                                    {item.category && (
                                      <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-full">
                                        {item.category}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div
                                className="flex items-center gap-2 sm:gap-2.5 shrink-0"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="text-right">
                                  <p className="text-xs sm:text-sm font-black text-gray-950 leading-none">
                                    ₹{effectivePrice}
                                  </p>
                                  {item.isDiscounted && item.originalPrice > effectivePrice && (
                                    <p className="text-[10px] text-gray-400 line-through leading-none mt-0.5">
                                      ₹{item.originalPrice}
                                    </p>
                                  )}
                                </div>

                                {suggestionQty === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleQuickAddItem(item)}
                                    className="h-7 px-2.5 sm:px-3 rounded-full text-[11px] font-black text-gray-950 shadow-2xs active:scale-95 transition-transform cursor-pointer"
                                    style={{
                                      background: "linear-gradient(135deg, #FFD700, #FBBF24)",
                                    }}
                                  >
                                    + Add
                                  </button>
                                ) : (
                                  <div className="flex items-center rounded-full bg-[#101010] border border-amber-400/40 px-1 h-7">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        decreaseQty({
                                          ...item,
                                          pricingId: item._id,
                                          service: itemSvc,
                                          careLevel: itemCareLvl,
                                        })
                                      }
                                      className="w-5 h-5 flex items-center justify-center text-white hover:text-amber-300 text-xs font-bold cursor-pointer"
                                      aria-label="Decrease quantity"
                                    >
                                      −
                                    </button>
                                    <span className="w-4 text-center text-[11px] font-black text-amber-300">
                                      {suggestionQty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        increaseQty({
                                          ...item,
                                          pricingId: item._id,
                                          service: itemSvc,
                                          careLevel: itemCareLvl,
                                        })
                                      }
                                      className="w-5 h-5 flex items-center justify-center text-amber-400 hover:text-amber-300 text-xs font-bold cursor-pointer"
                                      aria-label="Increase quantity"
                                    >
                                      +
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setIsSuggestionsOpen(false);
                          setActiveSuggestionIdx(-1);
                          requestAnimationFrame(() => {
                            itemsSectionRef.current?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                          });
                        }}
                        className="w-full px-4 py-2.5 bg-gray-50 hover:bg-amber-50/70 border-t border-gray-100 flex items-center justify-center gap-1.5 text-[11px] font-black text-gray-800 transition-colors cursor-pointer"
                      >
                        <span>Show matching items below</span>
                        <ArrowUpRight size={13} className="text-amber-600" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          MAIN LAYOUT
          Mobile: single column streamlined stack
          Desktop: left sidebar (sticky 280px) + content + right cart
      ══════════════════════════════════════════ */}
      <div className="w-full max-w-[1480px] mx-auto px-3.5 sm:px-6 lg:px-12 xl:px-20 mt-5 sm:mt-8">
        <div className="lg:flex lg:gap-8 xl:gap-10 lg:items-start">

          {/* ── LEFT SIDEBAR (desktop only) ───────────────── */}
          <aside className="hidden lg:block lg:w-[260px] xl:w-[280px] flex-shrink-0 lg:sticky lg:top-24">

            {/* Active order — sidebar version */}
            <AnimatePresence>
              {activeOrder && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/track-order/${activeOrder._id}`)}
                  className="mb-5 rounded-2xl overflow-hidden cursor-pointer select-none"
                  style={{
                    background: "linear-gradient(135deg, #101010, #1e1700)",
                    boxShadow: "0 8px 28px rgba(0,0,0,0.20)",
                  }}
                >
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[10px] font-bold tracking-[0.18em] uppercase" style={{ color: "#FFD700" }}>
                          Active Order
                        </span>
                        <p className="text-white font-bold text-sm mt-0.5 capitalize">
                          {activeOrder.status?.replaceAll("-", " ")}
                        </p>
                        <p className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>
                          #{activeOrder.orderId}
                        </p>
                      </div>
                      <span className="text-xl">🚚</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.1)" }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "65%" }}
                        transition={{ duration: 1.2, ease: "easeOut", delay: 0.6 }}
                        className="h-full rounded-full"
                        style={{ background: "linear-gradient(90deg,#FFD700,#FFA500)" }}
                      />
                    </div>
                    <div className="flex items-center justify-end mt-3">
                      <span className="text-xs font-semibold flex items-center gap-1" style={{ color: "#FFD700" }}>
                        Track Live <ChevronRight size={12} />
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 1. Services — sidebar list FIRST for intuitive flow */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3 px-1">
                <p className="text-xs font-extrabold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-gray-900 text-[#FFD700] text-[10px] font-black inline-flex items-center justify-center">
                    1
                  </span>
                  Service
                </p>
                <span className="text-[10px] font-bold text-gray-400">
                  {services.find((s) => s.name === selectedService)?.time || ""}
                </span>
              </div>
              <div className="space-y-1.5">
                {services.map((service) => {
                  const isSelected = selectedService === service.name;
                  const inBagQty = serviceCartCounts[service.name] || 0;
                  const catalogQty = serviceCatalogCounts[service.name] || 0;
                  return (
                    <motion.button
                      key={service.name}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleSelectService(service.name)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 relative cursor-pointer"
                      style={{
                        background: isSelected ? "#101010" : "white",
                        border: isSelected ? "1px solid #101010" : "1px solid #F0F0F0",
                        boxShadow: isSelected ? "0 4px 16px rgba(0,0,0,0.18)" : "0 1px 4px rgba(0,0,0,0.04)",
                      }}
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: isSelected ? "rgba(255,215,0,0.15)" : service.bg, color: isSelected ? "#FFD700" : service.color }}
                      >
                        {service.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className={`font-bold text-sm leading-none truncate ${isSelected ? "text-white" : "text-gray-800"}`}>{service.name}</p>
                        </div>
                        <p className={`text-[11px] mt-1 truncate ${isSelected ? "text-gray-400" : "text-gray-400"}`}>
                          {service.desc}
                          {!pricingLoading && catalogQty === 0 ? " · Soon" : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {inBagQty > 0 && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-[#FFD700] text-black">
                            {inBagQty}
                          </span>
                        )}
                        {service.popular && inBagQty === 0 && (
                          <span
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: isSelected ? "rgba(255,215,0,0.2)" : "#FFF7E6", color: isSelected ? "#FFD700" : "#D97706" }}
                          >
                            HOT
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Dry Clean Care Level (placed right under Service in sidebar) */}
            {selectedService === "Dry Clean" && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 rounded-2xl border border-yellow-200 bg-gradient-to-br from-yellow-50 to-white p-3"
              >
                <div className="flex items-center gap-2 mb-3 px-1">
                  <div className="w-7 h-7 rounded-lg bg-yellow-400 flex items-center justify-center">
                    <Sparkles size={14} className="text-black" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-gray-900">Choose Care Level</p>
                    <p className="text-[10px] text-gray-500">Select how we handle your clothes</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCareLevel("regular")}
                    className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      selectedCareLevel === "regular"
                        ? "border-gray-900 bg-gray-900 text-white shadow-md"
                        : "border-gray-200 bg-white text-gray-800 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold">Regular</span>
                      {selectedCareLevel === "regular" && <Check size={12} className="text-amber-400" />}
                    </div>
                    <p className="text-[10px] text-gray-400">Standard dry clean</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedCareLevel("premium")}
                    className={`relative rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      selectedCareLevel === "premium"
                        ? "border-yellow-400 bg-yellow-400 text-black shadow-md font-semibold"
                        : "border-yellow-200 bg-white text-gray-800 hover:border-yellow-400"
                    }`}
                  >
                    <span className="absolute -top-2 right-2 rounded-full bg-black px-1.5 py-0.5 text-[8px] font-black tracking-wide text-yellow-400">
                      PREMIUM
                    </span>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold">Premium</span>
                      {selectedCareLevel === "premium" && <Check size={12} />}
                    </div>
                    <p className="text-[10px] text-gray-800">Extra care & finishing</p>

                    <div className="mt-2 bg-white rounded-lg p-1.5 border border-amber-200 shadow-2xs flex flex-col items-center justify-center">
                      <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-amber-900/90 leading-tight">
                        Powered by
                      </span>
                      <img
                        src={mercuryLogo}
                        alt="Mercury Cleaners"
                        className="h-5 sm:h-5.5 w-auto max-w-full object-contain mt-0.5"
                      />
                    </div>
                  </button>
                </div>

                {/* Desktop: Powered by Mercury Cleaners responsive badge */}
                <div className="mt-3 p-2.5 sm:p-3 rounded-xl bg-white/95 border border-amber-200 shadow-2xs flex items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Sparkles size={13} className="text-amber-500 shrink-0" />
                      <span className="text-xs font-black text-gray-900">
                        Premium Dry Clean
                      </span>
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 bg-amber-100 text-amber-900 rounded-full shrink-0">
                        50+ Yrs Trust
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-medium mt-0.5 truncate">
                      Powered by Mercury Cleaners
                    </p>
                  </div>
                  <div className="bg-amber-50/60 px-2.5 py-1.5 rounded-lg border border-amber-200/80 shrink-0 flex items-center justify-center">
                    <img
                      src={mercuryLogo}
                      alt="Mercury Cleaners"
                      className="h-6 sm:h-7.5 w-auto max-w-[130px] sm:max-w-[160px] object-contain"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. Categories — sidebar list SECOND */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3 px-1">
                <p className="text-xs font-extrabold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-amber-400 text-black text-[10px] font-black inline-flex items-center justify-center">
                    2
                  </span>
                  Category
                </p>
              </div>
              <div className="space-y-1.5">
                {Object.entries(categoryMeta).map(([cat, data]) => {
                  const isSelected = selectedCategory === cat && !isSearchActive;
                  const catItemCount = categoryCounts[cat] || 0;
                  const inBagQty = categoryCartCounts[cat] || 0;
                  return (
                    <motion.button
                      key={cat}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { setSelectedCategory(cat); setSearch(""); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 cursor-pointer"
                      style={{
                        background: isSelected ? "linear-gradient(135deg,#FFD700,#FFA500)" : "white",
                        border: isSelected ? "none" : "1px solid #F0F0F0",
                        boxShadow: isSelected ? "0 4px 16px rgba(255,165,0,0.28)" : "0 1px 4px rgba(0,0,0,0.04)",
                      }}
                    >
                      <span className="text-xl leading-none">{data.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className={`font-bold text-sm leading-none ${isSelected ? "text-gray-900" : "text-gray-800"}`}>{cat}</p>
                          {inBagQty > 0 && (
                            <span
                              className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                                isSelected ? "bg-black text-[#FFD700]" : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {inBagQty}
                            </span>
                          )}
                        </div>
                        <p className={`text-[11px] mt-0.5 ${isSelected ? "text-gray-800 font-semibold" : "text-gray-400"}`}>
                          {catItemCount} {catItemCount === 1 ? "item" : "items"}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-gray-900 flex items-center justify-center flex-shrink-0">
                          <Check size={12} className="text-white" strokeWidth={2.5} />
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Fabric Care & Liability Advisory Card */}
            <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-50 to-orange-50 border border-amber-300 shadow-2xs">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-amber-400 text-black flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                  <AlertTriangle size={13} className="text-black font-black" />
                </div>
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-amber-950">
                    Fabric Care & Stain Notice
                  </p>
                  <p className="text-[11px] text-gray-800 font-semibold mt-1 leading-snug">
                    Please select services strictly according to your garment's <strong>Fabric Care Label</strong>.
                  </p>
                  <p className="text-[10px] text-gray-600 mt-1 leading-relaxed">
                    Zusko will not be held responsible for fabric damage, shrinkage, color bleeding, or degradation caused by choosing an incorrect service type (e.g., submitting dry-clean-only fabrics for normal wash).
                  </p>
                  <p className="text-[10px] text-gray-700 mt-1.5 font-medium leading-relaxed pt-1.5 border-t border-amber-200/60">
                    <strong>Stain Removal Disclaimer:</strong> While we make every professional effort to treat and eliminate tough stains, 100% complete stain removal cannot be guaranteed due to stain age, prior exposure, and delicate fiber safety.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* ── MAIN CONTENT COLUMN ───────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Mobile Active Order Banner — Sleek & compact */}
            <AnimatePresence>
              {activeOrder && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/track-order/${activeOrder._id}`)}
                  className="lg:hidden mb-4 rounded-2xl overflow-hidden cursor-pointer border border-amber-500/25"
                  style={{
                    background: "linear-gradient(135deg, #101010 0%, #1a1402 100%)",
                    boxShadow: "0 6px 20px rgba(0,0,0,0.16)",
                  }}
                >
                  <div className="p-3.5">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
                        </span>
                        <span className="text-[10px] font-black tracking-wider uppercase text-[#FFD700]">
                          Active Order
                        </span>
                        <span className="text-[10px] text-gray-400">
                          #{activeOrder.orderId}
                        </span>
                      </div>
                      <span className="text-xs font-black text-amber-400 flex items-center gap-0.5">
                        Track Live <ChevronRight size={13} />
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-white font-extrabold text-sm capitalize">
                        {activeOrder.status?.replaceAll("-", " ")}
                      </p>
                      <span className="text-[11px] text-gray-400">
                        Est. delivery in 2 hrs
                      </span>
                    </div>

                    <div className="mt-2.5 w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "65%" }}
                        transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                        className="h-full rounded-full bg-gradient-to-r from-[#FFD700] to-[#FFA500]"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Mobile & Tablet: Step 1 · Horizontal Right-to-Left Services Carousel with Auto-Scroll */}
            <div ref={serviceSectionRef} className="lg:hidden mb-3.5 scroll-mt-20">
              <div className="flex items-center justify-between gap-2 mb-2 px-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-900 text-[#FFD700] text-[9px] font-black shrink-0">
                    1
                  </span>
                  <h2 className="text-[11px] font-black text-gray-500 uppercase tracking-widest truncate">
                    Choose Service
                  </h2>
                  <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 truncate max-w-[115px]">
                    {selectedService}
                  </span>
                </div>

                <CarouselControls
                  isAutoScrolling={autoScrollServices}
                  onToggleAuto={() => setAutoScrollServices((v) => !v)}
                  onPrev={() => scrollServicesBy(-1)}
                  onNext={() => scrollServicesBy(1)}
                  ariaLabelPrefix="services"
                />
              </div>

              <div className="relative -mx-3.5 sm:-mx-6">
                <div className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-[#F8F9FB] to-transparent z-10" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#F8F9FB] to-transparent z-10" />

                <div
                  ref={serviceScrollRef}
                  onTouchStart={() => {
                    servicePauseUntilRef.current = Infinity;
                  }}
                  onTouchEnd={() => {
                    servicePauseUntilRef.current = performance.now() + 900;
                  }}
                  onTouchCancel={() => {
                    servicePauseUntilRef.current = performance.now() + 900;
                  }}
                  className={`flex flex-nowrap gap-2.5 overflow-x-auto px-3.5 sm:px-6 py-1 [&::-webkit-scrollbar]:hidden ${
                    autoScrollServices ? "snap-none" : "snap-x snap-mandatory"
                  }`}
                  style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  {services.map((service, i) => {
                    const isSelected = selectedService === service.name;
                    const catalogCount = serviceCatalogCounts[service.name] || 0;
                    const inBag = serviceCartCounts[service.name] || 0;

                    return (
                      <motion.button
                        key={service.name}
                        ref={(el) => {
                          serviceCardRefs.current[service.name] = el;
                        }}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        initial={{ opacity: 0, x: 36 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: i * 0.05,
                          type: "spring",
                          stiffness: 260,
                          damping: 24,
                        }}
                        onClick={() => {
                          setAutoScrollServices(false);
                          handleSelectService(service.name);
                          centerCardHorizontally(
                            serviceScrollRef.current,
                            serviceCardRefs.current[service.name]
                          );
                        }}
                        className={`snap-start w-[154px] sm:w-[172px] md:w-[215px] flex-shrink-0 relative rounded-2xl p-3 text-left transition-colors border flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? "bg-[#101010] text-white shadow-[0_6px_20px_rgba(0,0,0,0.2)] border-amber-400/50"
                            : catalogCount === 0 && !pricingLoading
                            ? "bg-white/85 text-gray-600 border-gray-100 hover:border-gray-200"
                            : "bg-white text-gray-800 border-gray-100 hover:border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{
                              background: isSelected ? "rgba(255,215,0,0.16)" : service.bg,
                              color: isSelected ? "#FFD700" : service.color,
                            }}
                          >
                            {service.icon}
                          </div>

                          <div className="flex items-center gap-1 flex-wrap justify-end">
                            {inBag > 0 && (
                              <span
                                className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                                style={{ background: "#FFD700", color: "#101010" }}
                              >
                                {inBag} in bag
                              </span>
                            )}
                            {service.popular && inBag === 0 && (
                              <span
                                className="text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider"
                                style={{
                                  background: isSelected ? "rgba(255,215,0,0.22)" : "#FFF7E6",
                                  color: isSelected ? "#FFD700" : "#D97706",
                                  border: isSelected
                                    ? "1px solid rgba(255,215,0,0.4)"
                                    : "1px solid #FDE68A",
                                }}
                              >
                                Popular
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-2.5 min-w-0">
                          <p className="text-[13px] font-black leading-tight truncate">
                            {service.name}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-0.5 truncate">
                            {service.desc}
                          </p>

                          <div className="flex items-center justify-between gap-1.5 mt-2">
                            <span
                              className={`inline-flex items-center gap-1 text-[9.5px] font-bold ${
                                isSelected ? "text-amber-400" : "text-gray-500"
                              }`}
                            >
                              <Clock size={9} color={isSelected ? "#FFD700" : "#9CA3AF"} />
                              {service.time}
                            </span>
                            <span
                              className={`text-[9.5px] font-bold ${
                                catalogCount === 0 && !pricingLoading
                                  ? isSelected
                                    ? "text-amber-300/80"
                                    : "text-gray-400"
                                  : isSelected
                                  ? "text-gray-300"
                                  : "text-gray-500"
                              }`}
                            >
                              {pricingLoading
                                ? "..."
                                : catalogCount > 0
                                ? `${catalogCount} items`
                                : "Soon"}
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mobile: Dry Clean Care Level (kept strictly inside Step 1 flow) */}
            {selectedService === "Dry Clean" && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:hidden mb-3.5 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/50 to-white p-3"
              >
                <div className="flex items-center justify-between mb-2 px-0.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-amber-400 flex items-center justify-center flex-shrink-0">
                      <Sparkles size={13} className="text-black" />
                    </div>
                    <span className="text-xs font-black text-gray-900">Dry Clean Care Level</span>
                  </div>
                  <span className="text-[10px] text-amber-800 font-semibold bg-amber-100/70 px-2 py-0.5 rounded-full">
                    {selectedCareLevel === "premium" ? "Premium Active" : "Regular Active"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCareLevel("regular")}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      selectedCareLevel === "regular"
                        ? "border-gray-900 bg-gray-900 text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-800 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">Standard</span>
                      {selectedCareLevel === "regular" && <Check size={12} className="text-amber-400" />}
                    </div>
                    <p className={`text-[10px] mt-0.5 ${selectedCareLevel === "regular" ? "text-gray-300" : "text-gray-400"}`}>
                      Standard care
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedCareLevel("premium")}
                    className={`relative p-2.5 rounded-xl border text-left transition-all ${
                      selectedCareLevel === "premium"
                        ? "border-amber-400 bg-gradient-to-br from-amber-400 to-yellow-400 text-black shadow-sm font-semibold"
                        : "border-amber-200/80 bg-white text-gray-800 hover:border-amber-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black flex items-center gap-1">
                        ✨ Premium
                      </span>
                      {selectedCareLevel === "premium" && <Check size={12} className="text-black" />}
                    </div>
                    <p className={`text-[10px] mt-0.5 ${selectedCareLevel === "premium" ? "text-black/80 font-medium" : "text-gray-400"}`}>
                      Extra finishing
                    </p>

                    <div className="mt-2 bg-white rounded-lg p-1.5 border border-amber-200 shadow-2xs flex flex-col items-center justify-center">
                      <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-amber-900/90 leading-tight">
                        Powered by
                      </span>
                      <img
                        src={mercuryLogo}
                        alt="Mercury Cleaners"
                        className="h-5 sm:h-5.5 w-auto max-w-full object-contain mt-0.5"
                      />
                    </div>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Mobile & Tablet: Step 2 · Sticky Horizontal Right-to-Left Category Carousel with Auto-Scroll */}
            <div className="lg:hidden sticky top-[56px] md:top-[64px] z-30 -mx-3.5 sm:-mx-6 px-3.5 sm:px-6 py-2.5 mb-3.5 bg-[#F8F9FB]/95 backdrop-blur-md border-y border-gray-200/70 shadow-[0_4px_14px_-8px_rgba(0,0,0,0.12)]">
              <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-900 text-[#FFD700] text-[9px] font-black shrink-0">
                    2
                  </span>
                  <h2 className="text-[11px] font-black text-gray-500 uppercase tracking-widest shrink-0">
                    Category
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      serviceSectionRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      })
                    }
                    className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white text-gray-800 border border-gray-200 shadow-2xs active:scale-95 transition-transform truncate max-w-[125px] cursor-pointer"
                  >
                    <span className="truncate">{selectedService}</span>
                    <span className="text-amber-600 shrink-0">↑</span>
                  </button>
                </div>

                <CarouselControls
                  isAutoScrolling={autoScrollCategories}
                  onToggleAuto={() => setAutoScrollCategories((v) => !v)}
                  onPrev={() => scrollCategoriesBy(-1)}
                  onNext={() => scrollCategoriesBy(1)}
                  ariaLabelPrefix="categories"
                />
              </div>

              <div className="relative -mx-3.5 sm:-mx-6">
                <div className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-[#F8F9FB] to-transparent z-10" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#F8F9FB] to-transparent z-10" />

                <div
                  ref={categoryScrollRef}
                  onTouchStart={() => {
                    categoryPauseUntilRef.current = Infinity;
                  }}
                  onTouchEnd={() => {
                    categoryPauseUntilRef.current = performance.now() + 900;
                  }}
                  onTouchCancel={() => {
                    categoryPauseUntilRef.current = performance.now() + 900;
                  }}
                  className={`flex flex-nowrap gap-2 overflow-x-auto px-3.5 sm:px-6 pt-1 pb-0.5 [&::-webkit-scrollbar]:hidden ${
                    autoScrollCategories ? "snap-none" : "snap-x snap-mandatory"
                  }`}
                  style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  {Object.entries(categoryMeta).map(([cat, data], i) => {
                    const isSelected = selectedCategory === cat && !isSearchActive;
                    const count = categoryCounts[cat] || 0;
                    const inBag = categoryCartCounts[cat] || 0;

                    return (
                      <motion.button
                        key={cat}
                        ref={(el) => {
                          categoryCardRefs.current[cat] = el;
                        }}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        initial={{ opacity: 0, x: 32 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: i * 0.05,
                          type: "spring",
                          stiffness: 260,
                          damping: 24,
                        }}
                        onClick={() => {
                          setAutoScrollCategories(false);
                          setSelectedCategory(cat);
                          if (search) setSearch("");
                          centerCardHorizontally(
                            categoryScrollRef.current,
                            categoryCardRefs.current[cat]
                          );
                        }}
                        className={`snap-start min-w-[122px] sm:min-w-[175px] md:min-w-[265px] flex-shrink-0 relative px-3 py-2 rounded-2xl transition-colors flex items-center gap-2.5 border cursor-pointer ${
                          isSelected
                            ? "shadow-[0_4px_14px_rgba(255,165,0,0.3)] border-transparent"
                            : count === 0 && !pricingLoading
                            ? "bg-white/80 border-gray-100 opacity-70"
                            : "bg-white border-gray-100 hover:border-gray-200 shadow-[0_2px_6px_rgba(0,0,0,0.04)]"
                        }`}
                        style={{
                          background: isSelected
                            ? "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)"
                            : undefined,
                        }}
                      >
                        {inBag > 0 && (
                          <span
                            className={`absolute -top-1 -right-1 min-w-[17px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center shadow-xs ${
                              isSelected
                                ? "bg-gray-950 text-[#FFD700]"
                                : "bg-[#FFD700] text-gray-950"
                            }`}
                          >
                            {inBag}
                          </span>
                        )}
                        <span className="text-xl sm:text-2xl leading-none flex-shrink-0">
                          {data.emoji}
                        </span>
                        <div className="text-left min-w-0">
                          <p
                            className={`font-black text-xs leading-tight truncate ${
                              isSelected ? "text-gray-950" : "text-gray-800"
                            }`}
                          >
                            {cat}
                          </p>
                          <p
                            className={`text-[9.5px] font-bold mt-0.5 truncate ${
                              isSelected ? "text-gray-900/80" : "text-gray-400"
                            }`}
                          >
                            {pricingLoading
                              ? "..."
                              : `${count} ${count === 1 ? "item" : "items"}`}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mobile: Single Compact & Expandable Fabric Care Notice */}
            <div className="lg:hidden mb-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/90 px-3 py-2.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setShowMobileCareDetails((prev) => !prev)}
                className="w-full flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-5 h-5 rounded-md bg-amber-400 text-black flex items-center justify-center shrink-0">
                    <AlertTriangle size={11} className="text-black font-bold" />
                  </div>
                  <p className="text-[11px] font-bold text-gray-800 truncate">
                    <span className="font-black text-amber-950">Fabric Care Policy:</span> Check garment tag before choosing service
                  </p>
                </div>
                <span className="text-[10px] font-black text-amber-800 shrink-0 underline decoration-amber-400">
                  {showMobileCareDetails ? "Hide" : "Read"}
                </span>
              </button>

              {showMobileCareDetails && (
                <div className="mt-2 pt-2 border-t border-amber-200/70 space-y-1 text-[10.5px] text-gray-700 leading-relaxed">
                  <p>
                    Zusko is not liable for damage, shrinking, or color bleeding resulting from inappropriate service selection.
                  </p>
                  <p className="font-medium text-gray-800">
                    <strong>Stain Disclaimer:</strong> Every effort is made to remove all stains, but 100% stain removal cannot be guaranteed.
                  </p>
                </div>
              )}
            </div>

            {/* ── ITEM GRID / LIST ─────────────────────────── */}
            <div ref={itemsSectionRef} className="scroll-mt-40 lg:scroll-mt-24">
              <div className="flex items-center justify-between mb-3 px-1">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-[0.16em] text-gray-400">
                      {selectedService}
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-600">
                      {isSearchActive ? "All Categories" : selectedCategory}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-black tracking-tight text-gray-950 mt-0.5">
                    {isSearchActive
                      ? `Results for "${searchQuery}"`
                      : `${selectedCategory} Collection`}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                    >
                      Clear <X size={11} />
                    </button>
                  )}
                  <span className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-extrabold text-gray-600 shadow-xs">
                    {pricingLoading
                      ? "Loading..."
                      : `${currentItems.length} ${currentItems.length === 1 ? "item" : "items"}`}
                  </span>
                </div>
              </div>

              {/* Dynamic Promotion Banner */}
              {pricing.some((item) => item.isDiscounted) && (
                <div className="mb-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-yellow-400/20 via-amber-300/15 to-yellow-500/20 border-2 border-[#FFD700] flex items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#FFD700] text-sm font-black shadow-xs shrink-0">
                      ⚡
                    </span>
                    <div>
                      <p className="text-xs font-black text-gray-950 uppercase tracking-wide">
                        Special Promotional Pricing Active!
                      </p>
                      <p className="text-[11px] text-gray-700 font-medium mt-0.5">
                        Discounted prices are applied directly to eligible clothes below.
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-black text-[#FFD700] shrink-0 shadow-xs">
                    Limited Offer
                  </span>
                </div>
              )}

              {/* Desktop Fabric Care Policy Banner above Items Grid (mobile shows single collapsible banner above) */}
              <div className="hidden lg:flex mb-3 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-50 via-white to-amber-50 border border-amber-200/90 items-center justify-between gap-2.5 text-[11px] shadow-2xs">
                <div className="flex items-center gap-2">
                  <span className="text-sm shrink-0">⚠️</span>
                  <span className="font-semibold text-gray-800">
                    <strong className="text-gray-950 font-black">Fabric Care & Stain Policy:</strong> Select services as per your garment's care tag. While we make every professional effort to remove tough stains, 100% complete stain removal is not guaranteed.
                  </span>
                </div>
              </div>

              {/* Responsive Multi-Column Item Grid */}
              <div
                className={`grid gap-2.5 sm:gap-3 ${
                  cartCount > 0
                    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-1"
                    : "grid-cols-1 md:grid-cols-2"
                }`}
              >
                <AnimatePresence mode="popLayout">
                  {pricingLoading ? (
                    Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
                  ) : pricingError ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="col-span-full flex flex-col items-center py-12 sm:py-16 text-center bg-white rounded-3xl border border-red-100 p-6"
                    >
                      <span className="text-4xl mb-3">⚠️</span>
                      <p className="font-extrabold text-gray-900 text-base sm:text-lg">
                        Unable to load garment menu
                      </p>
                      <p className="text-gray-500 text-xs sm:text-sm mt-1 max-w-sm">
                        {pricingError}
                      </p>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setPricingReloadKey((k) => k + 1)}
                        className="mt-4 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-black shadow-sm cursor-pointer"
                        style={{ background: "#FFD700", color: "#101010" }}
                      >
                        <RefreshCw size={14} />
                        Retry Loading Prices
                      </motion.button>
                    </motion.div>
                  ) : currentItems.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="col-span-full flex flex-col items-center py-12 sm:py-16 text-center bg-white rounded-3xl border border-gray-100 p-6"
                    >
                      <span className="text-4xl sm:text-5xl mb-3">
                        {isSearchActive ? "🔍" : "🧺"}
                      </span>
                      <p className="font-extrabold text-gray-900 text-base sm:text-lg">
                        {isSearchActive
                          ? `No "${searchQuery}" in ${selectedService}`
                          : (serviceCatalogCounts[selectedService] || 0) === 0
                          ? `${selectedService} menu coming soon`
                          : `No ${selectedCategory} items in ${selectedService}`}
                      </p>
                      <p className="text-gray-500 text-xs sm:text-sm mt-1 max-w-md">
                        {isSearchActive
                          ? otherServiceSearchMatches.length > 0
                            ? `Found matching items in other services below — tap one to switch:`
                            : `We couldn't find any "${searchQuery}" across ${selectedService}.`
                          : (serviceCatalogCounts[selectedService] || 0) === 0
                          ? `Items for ${selectedService} are currently being updated. You can switch to another service below.`
                          : `Try another category in ${selectedService} or switch service below.`}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-lg">
                        {isSearchActive &&
                          otherServiceSearchMatches.map((match) => (
                            <button
                              key={match.name}
                              type="button"
                              onClick={() => handleSelectService(match.name)}
                              className="px-3.5 py-2 rounded-full text-xs font-extrabold bg-gray-900 text-[#FFD700] hover:bg-black transition-colors shadow-xs cursor-pointer"
                            >
                              {match.count} in {match.name} →
                            </button>
                          ))}

                        {!isSearchActive &&
                          otherCategoriesInService.map((cat) => (
                            <button
                              key={cat.name}
                              type="button"
                              onClick={() => setSelectedCategory(cat.name)}
                              className="px-3.5 py-2 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                            >
                              {categoryMeta[cat.name]?.emoji} {cat.name} ({cat.count})
                            </button>
                          ))}

                        {!isSearchActive &&
                          otherCategoriesInService.length === 0 &&
                          availableOtherServices.map((svc) => (
                            <button
                              key={svc.name}
                              type="button"
                              onClick={() => handleSelectService(svc.name)}
                              className="px-3.5 py-2 rounded-full text-xs font-bold bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors cursor-pointer"
                            >
                              {svc.name} ({svc.count})
                            </button>
                          ))}

                        {isSearchActive && (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSearch("")}
                            className="px-5 py-2 rounded-full text-xs sm:text-sm font-black shadow-sm cursor-pointer"
                            style={{ background: "#FFD700", color: "#101010" }}
                          >
                            Clear Search
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    currentItems.map((item, i) => {
                      const qty = getItemQty(item);
                      const price = Number(item.price);
                      return (
                        <ItemCard
                          key={item._id}
                          item={item}
                          qty={qty}
                          price={price}
                          index={i}
                          selectedService={selectedService}
                          selectedCareLevel={selectedCareLevel}
                          selectedCategory={selectedCategory}
                          isSearchActive={isSearchActive}
                          addItem={addItem}
                          increaseQty={increaseQty}
                          decreaseQty={decreaseQty}
                        />
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* ── RIGHT PANEL: Cart summary (desktop, xl+) ── */}
          {cartCount > 0 && (
            <aside className="hidden xl:block xl:w-[340px] flex-shrink-0 xl:sticky xl:top-24">
              <CartSummaryPanel
                cart={cart}
                cartCount={cartCount}
                cartTotal={cartTotal}
                handlingCharge={handlingCharge ?? 15}
                increaseQty={increaseQty}
                decreaseQty={decreaseQty}
                removeItem={removeItem}
                clearCart={clearCart}
                promotionalDiscount={promotionalDiscount}
                navigate={navigate}
              />
            </aside>
          )}

        </div>
      </div>

      {/* ── MOBILE SCROLL TO TOP BUTTON ── */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="xl:hidden fixed right-3.5 z-40 w-9 h-9 rounded-full bg-white/95 text-gray-800 shadow-md border border-gray-200 flex items-center justify-center transition-transform"
            style={{
              bottom: cartCount > 0 ? "calc(78px + env(safe-area-inset-bottom, 14px))" : "20px",
            }}
          >
            <ArrowUp size={16} strokeWidth={2.4} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── MOBILE QUICK CART DRAWER / BOTTOM SHEET ── */}
      <AnimatePresence>
        {isMobileCartOpen && cartCount > 0 && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsMobileCartOpen(false);
                setShowMobileClearConfirm(false);
              }}
              className="xl:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs"
            />

            {/* Bottom Sheet Modal */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="xl:hidden fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl max-h-[85vh] flex flex-col shadow-2xl border-t border-gray-100 overflow-hidden pb-[max(16px,env(safe-area-inset-bottom))]"
            >
              {/* Drag Handle */}
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mt-3 mb-1" />

              {/* Header */}
              <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center">
                    <ShoppingBag size={16} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Your Laundry Bag</h3>
                    <p className="text-[11px] text-gray-500 font-medium">
                      {cartCount} {cartCount === 1 ? "item" : "items"} added
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Empty Cart Button */}
                  <button
                    type="button"
                    onClick={() => setShowMobileClearConfirm((prev) => !prev)}
                    className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Empty Cart</span>
                  </button>

                  {/* Close Sheet */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileCartOpen(false);
                      setShowMobileClearConfirm(false);
                    }}
                    className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Clear Confirmation Prompt */}
              <AnimatePresence>
                {showMobileClearConfirm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-red-50 border-b border-red-100 px-5 py-3 flex items-center justify-between text-xs"
                  >
                    <span className="text-red-700 font-bold">
                      Empty all {cartCount} items?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          clearCart();
                          setShowMobileClearConfirm(false);
                          setIsMobileCartOpen(false);
                          toast.success("Cart cleared");
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Yes, Empty
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowMobileClearConfirm(false)}
                        className="text-gray-600 hover:text-gray-900 font-semibold px-2 py-1.5 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Items List with Quantity Controls */}
              <div className="flex-1 overflow-y-auto px-5 py-2 divide-y divide-gray-100" style={{ scrollbarWidth: "thin" }}>
                <AnimatePresence>
                  {cart.map((item) => {
                    const itemKey = `${item.pricingId || item._id || item.name}-${item.service}-${item.careLevel || "regular"}`;
                    const unitPrice = item.finalPrice !== undefined ? item.finalPrice : item.price;
                    const lineTotal = unitPrice * item.qty;

                    return (
                      <motion.div
                        key={itemKey}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <span className="text-2xl flex-shrink-0">
                            {getItemEmoji(item.name, item.variant)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-gray-900 leading-snug truncate">
                              {item.variant ? `${item.name} (${item.variant})` : item.name}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] text-gray-500 font-medium">
                                {item.service}
                              </span>
                              {item.service === "Dry Clean" && (
                                <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                  {item.careLevel === "premium" ? "Premium" : "Regular"}
                                </span>
                              )}
                              {item.isDiscounted && (
                                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                                  {item.discountPercentage}% OFF
                                </span>
                              )}
                            </div>
                            <div className="flex items-baseline gap-1.5 mt-1">
                              <span className="text-xs font-black text-gray-900">
                                ₹{lineTotal}
                              </span>
                              {item.isDiscounted && item.originalPrice && item.originalPrice > unitPrice && (
                                <span className="text-[10px] text-gray-400 line-through">
                                  ₹{item.originalPrice * item.qty}
                                </span>
                              )}
                              <span className="text-[10px] text-gray-400">
                                (₹{unitPrice} ea)
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Quantity Stepper & Remove */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 overflow-hidden shadow-2xs">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => decreaseQty(item)}
                              className="w-7 h-7 flex items-center justify-center text-gray-700 hover:bg-gray-200 font-bold cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} strokeWidth={2.5} />
                            </motion.button>
                            <span className="w-7 text-center text-xs font-black text-gray-900 select-none">
                              {item.qty}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              onClick={() => increaseQty(item)}
                              className="w-7 h-7 flex items-center justify-center text-gray-700 hover:bg-gray-200 font-bold cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} strokeWidth={2.5} />
                            </motion.button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              removeItem(item);
                              toast.success(`Removed ${item.name}`);
                            }}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Sheet Footer */}
              <div className="px-5 pt-3 border-t border-gray-100 bg-gray-50/50 space-y-2">
                {promotionalDiscount > 0 && (
                  <div className="flex items-center justify-between text-xs text-amber-700 font-bold">
                    <span className="flex items-center gap-1">
                      <Sparkles size={12} className="text-amber-500" />
                      Promotional Savings
                    </span>
                    <span>−₹{promotionalDiscount}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-gray-800">₹{cartTotal}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Handling Charges</span>
                  <span className="font-semibold text-gray-800">₹{handlingCharge}</span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-gray-200">
                  <span className="text-sm font-bold text-gray-900">Total</span>
                  <span className="font-black text-gray-950 text-base">₹{cartTotal + handlingCharge}</span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setIsMobileCartOpen(false);
                    navigate("/cart");
                  }}
                  className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer mt-1"
                  style={{ background: "linear-gradient(135deg,#0f0f0f 0%,#1e1700 100%)", color: "white" }}
                >
                  <span>Proceed to Laundry Bag</span>
                  <ChevronRight size={16} className="text-[#FFD700]" />
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── STICKY CART BAR (mobile + non-xl desktop) ── */}
      <AnimatePresence>
        {cartCount > 0 && !isMobileCartOpen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="xl:hidden fixed bottom-0 left-0 right-0 z-40 px-3 sm:px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 pointer-events-none"
          >
            <div className="max-w-[700px] mx-auto pointer-events-auto">
              <div
                className="rounded-2xl p-1 shadow-[0_8px_30px_rgba(0,0,0,0.20)] border border-white/80"
                style={{
                  background: "rgba(255, 255, 255, 0.94)",
                  backdropFilter: "blur(20px)",
                  WebkitBackdropFilter: "blur(20px)",
                }}
              >
                <div
                  className="w-full flex items-center justify-between px-3 sm:px-4 py-2.5 rounded-xl gap-2 text-white"
                  style={{
                    background: "linear-gradient(135deg, #0f0f0f 0%, #1e1700 100%)",
                  }}
                >
                  {/* Left: Cart Info & Tap to expand */}
                  <button
                    type="button"
                    onClick={() => setIsMobileCartOpen(true)}
                    className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs sm:text-sm text-gray-950 shadow-sm flex-shrink-0"
                      style={{
                        background: "linear-gradient(135deg, #FFD700, #FFA500)",
                      }}
                    >
                      {cartCount}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-xs sm:text-sm leading-tight flex items-center gap-1 truncate text-white">
                        <span>Laundry Bag</span>
                        <ChevronUp size={14} className="text-[#FFD700] flex-shrink-0" />
                      </p>
                      <p className="text-[10px] text-gray-400 font-medium truncate">
                        {cartCount} {cartCount === 1 ? "item" : "items"} · Tap to edit
                      </p>
                    </div>
                  </button>

                  {/* Center: Empty Cart Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMobileClearConfirm(true);
                      setIsMobileCartOpen(true);
                    }}
                    className="h-8 px-2.5 rounded-lg bg-white/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 font-semibold text-[11px] flex items-center gap-1 transition-colors flex-shrink-0 cursor-pointer"
                    title="Empty Cart"
                  >
                    <Trash2 size={13} />
                    <span className="hidden xs:inline">Empty</span>
                  </button>

                  {/* Right: Total Price & Proceed */}
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate("/cart")}
                    className="flex items-center gap-2 pl-2 border-l border-white/15 flex-shrink-0 cursor-pointer"
                  >
                    <div className="text-right">
                      <p className="text-white font-black text-sm sm:text-base leading-tight">
                        ₹{cartTotal + handlingCharge}
                      </p>
                      <p className="text-[9px] text-[#FFD700] uppercase font-bold tracking-wider">
                        Proceed →
                      </p>
                    </div>
                    <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[#FFD700]">
                      <ChevronRight size={14} />
                    </div>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── CART SUMMARY PANEL (desktop right rail) ─────────────────────────────────

function CartSummaryPanel({
  cart,
  cartCount,
  cartTotal,
  handlingCharge = 15,
  increaseQty,
  decreaseQty,
  removeItem,
  clearCart,
  promotionalDiscount,
  navigate,
}) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClearCart = () => {
    clearCart();
    setShowClearConfirm(false);
    toast.success("Cart cleared");
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 22 }}
      className="rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.08)] border border-gray-100 bg-white"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-gray-900 text-sm">Your Cart</h3>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full"
            style={{ background: "#FFF9E6", color: "#D97706" }}
          >
            {cartCount} {cartCount === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Empty Cart Button */}
        {cartCount > 0 && (
          <button
            type="button"
            onClick={() => setShowClearConfirm((prev) => !prev)}
            className="text-xs font-bold text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
            title="Empty all items from cart"
          >
            <Trash2 size={13} />
            <span>Empty Cart</span>
          </button>
        )}
      </div>

      {/* Confirmation prompt */}
      <AnimatePresence>
        {showClearConfirm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-50 border-b border-red-100 px-4 py-2.5 flex items-center justify-between text-xs"
          >
            <span className="text-red-700 font-semibold">
              Empty all {cartCount} items?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearCart}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              >
                Yes, Empty
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="text-gray-600 hover:text-gray-900 font-semibold px-2 py-1 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Items list with Quantity Controls */}
      <div className="py-2 max-h-80 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
        <AnimatePresence>
          {cart.map((item) => {
            const itemKey = `${item.pricingId || item._id || item.name}-${item.service}-${item.careLevel || "regular"}`;
            const unitPrice = item.finalPrice !== undefined ? item.finalPrice : item.price;
            const lineTotal = unitPrice * item.qty;

            return (
              <motion.div
                key={itemKey}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="px-5 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span className="text-lg leading-none flex-shrink-0 mt-0.5">
                      {getItemEmoji(item.name, item.variant)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-gray-800 leading-snug truncate">
                        {item.variant ? `${item.name} (${item.variant})` : item.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-gray-500 font-medium">
                          {item.service}
                        </span>
                        {item.service === "Dry Clean" && (
                          item.careLevel === "premium" ? (
                            <span
                              className="inline-flex items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full"
                              style={{
                                background: "#FFF4BF",
                                color: "#92400E",
                                border: "1px solid #FDE68A",
                              }}
                            >
                              <Sparkles size={8} /> Premium
                            </span>
                          ) : (
                            <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                              Regular
                            </span>
                          )
                        )}
                        {item.isDiscounted && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                            {item.discountPercentage}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Remove Single Item */}
                  <button
                    type="button"
                    onClick={() => {
                      removeItem(item);
                      toast.success(`Removed ${item.name}`);
                    }}
                    className="text-gray-300 hover:text-red-500 transition-colors p-1 cursor-pointer"
                    title="Remove item"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Pricing & Quantity Controls */}
                <div className="flex items-center justify-between mt-2.5 pl-7">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-black text-gray-900">
                      ₹{lineTotal}
                    </span>
                    {item.isDiscounted && item.originalPrice && item.originalPrice > unitPrice && (
                      <span className="text-[10px] text-gray-400 line-through">
                        ₹{item.originalPrice * item.qty}
                      </span>
                    )}
                    <span className="text-[10px] text-gray-400">
                      (₹{unitPrice} ea)
                    </span>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center rounded-lg border border-gray-200 bg-white shadow-2xs overflow-hidden">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => decreaseQty(item)}
                      className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={11} strokeWidth={2.5} />
                    </motion.button>
                    <span className="w-6 text-center text-xs font-black text-gray-900 select-none">
                      {item.qty}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => increaseQty(item)}
                      className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus size={11} strokeWidth={2.5} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/50 space-y-2.5">
        {promotionalDiscount > 0 && (
          <div className="flex items-center justify-between text-xs text-amber-700 font-bold">
            <span className="flex items-center gap-1">
              <Sparkles size={12} className="text-amber-500" />
              Promotional Savings
            </span>
            <span>−₹{promotionalDiscount}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Items Subtotal</span>
          <span className="font-semibold text-gray-800">₹{cartTotal}</span>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Handling Charges</span>
          <span className="font-semibold text-gray-800">₹{handlingCharge}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
          <div>
            <span className="text-sm font-bold text-gray-900">Total</span>
            <span className="block text-[10px] text-gray-400">Taxes & fees included</span>
          </div>
          <span className="font-black text-gray-950 text-base">₹{cartTotal + handlingCharge}</span>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/cart")}
          className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md mt-1"
          style={{ background: "linear-gradient(135deg,#101010,#1e1700)", color: "white" }}
        >
          View Cart
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "#FFD700" }}
          >
            <ChevronRight size={12} color="#101010" />
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}

// ─── ITEM CARD (Mobile-first, Responsive & Ultra-Clean) ────────────────────────

function ItemCard({
  item,
  qty,
  price,
  index,
  selectedService,
  selectedCareLevel,
  selectedCategory,
  isSearchActive,
  addItem,
  increaseQty,
  decreaseQty
}) {
  const emoji = getItemEmoji(item.name, item.variant);

  const displayName = item.variant ? `${item.name} (${item.variant})` : item.name;
  const isInCart = qty > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.25), type: "spring", stiffness: 280, damping: 24 }}
      className={`rounded-2xl transition-all duration-200 relative overflow-hidden ${
        isInCart
          ? "bg-gradient-to-r from-amber-50/40 via-white to-white border-amber-300 shadow-[0_4px_16px_rgba(255,215,0,0.12)]"
          : "bg-white border-gray-100 hover:border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
      } border`}
    >
      {/* Visual in-cart accent stripe on left */}
      {isInCart && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#FFD700] to-[#FFA500]" />
      )}

      {/* Unified flex row: Icon + Details + Action */}
      <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4">
        {/* Emoji Icon Container */}
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl flex-shrink-0 transition-transform ${
            isInCart ? "scale-105" : ""
          }`}
          style={{
            background: isInCart
              ? "linear-gradient(135deg, #FFF9E6, #FEF3C7)"
              : "#F8F9FB",
            border: isInCart ? "1px solid rgba(255,215,0,0.35)" : "1px solid #F0F2F5",
          }}
        >
          {emoji}
        </div>

        {/* Content details */}
        <div className="flex-1 min-w-0 pr-1">
          <h3 className="font-bold text-gray-900 text-[14px] sm:text-[16px] leading-snug truncate">
            {displayName}
          </h3>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <span className="text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {selectedService}
            </span>
            {isSearchActive && item.category && (
              <span className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70">
                {item.category}
              </span>
            )}

            {selectedService === "Dry Clean" && selectedCareLevel === "premium" && (
              <span
                className="inline-flex items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full"
                style={{
                  background: "#FFF4BF",
                  color: "#92400E",
                  border: "1px solid #FDE68A",
                }}
              >
                <Sparkles size={9} />
                Premium
              </span>
            )}

            {/* Dynamic Promotional Badge */}
            {item.isDiscounted && (
              <span
                className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-black px-2 py-0.5 rounded-full shadow-2xs"
                style={{
                  background: "linear-gradient(135deg, #FFD700, #F59E0B)",
                  color: "#0A0A0A",
                }}
              >
                ⚡ {item.appliedPromotion?.badgeText || `${item.discountPercentage}% OFF`}
              </span>
            )}
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-1.5 mt-1.5 flex-wrap">
            {item.isDiscounted ? (
              <>
                <span className="font-black text-gray-950 text-base sm:text-lg leading-none">
                  ₹{item.finalPrice !== undefined ? item.finalPrice : price}
                </span>
                <span className="line-through text-gray-400 text-xs sm:text-sm font-semibold">
                  ₹{item.originalPrice}
                </span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  Save ₹{item.discountAmount}
                </span>
              </>
            ) : (
              <span className="font-black text-gray-950 text-base sm:text-lg leading-none">
                ₹{price}
              </span>
            )}
            <span className="text-[10px] text-gray-400 font-medium">/ piece</span>
          </div>
        </div>

        {/* Action Button: Add or Stepper */}
        <div className="flex-shrink-0 flex items-center justify-end">
          <AnimatePresence mode="wait">
            {qty === 0 ? (
              <motion.button
                key="add"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                whileTap={{ scale: 0.9 }}
                onClick={() =>
                  addItem({
                    ...item,
                    pricingId: item._id,
                    price: item.finalPrice !== undefined ? item.finalPrice : price,
                    finalPrice: item.finalPrice !== undefined ? item.finalPrice : price,
                    originalPrice: item.originalPrice !== undefined ? item.originalPrice : price,
                    discountAmount: item.discountAmount || 0,
                    discountPercentage: item.discountPercentage || 0,
                    isDiscounted: Boolean(item.isDiscounted),
                    appliedPromotion: item.appliedPromotion || null,
                    appliedPromotionName: item.appliedPromotionName || "",
                    service: selectedService,
                    careLevel:
                      selectedService === "Dry Clean"
                        ? selectedCareLevel
                        : null,
                    category: item.category || selectedCategory,
                  })
                }
                className="h-9 px-4 sm:h-10 sm:px-6 rounded-full font-black text-xs sm:text-sm flex items-center justify-center gap-1 transition-all shadow-xs active:shadow-none"
                style={{
                  background: "linear-gradient(135deg, #FFD700, #FBBF24)",
                  color: "#111827",
                  boxShadow: "0 2px 8px rgba(251, 191, 36, 0.35)",
                }}
              >
                <span>Add</span>
                <span className="text-base leading-none font-black">+</span>
              </motion.button>
            ) : (
              <motion.div
                key="stepper"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
                className="flex items-center rounded-full overflow-hidden p-0.5 shadow-md"
                style={{
                  background: "#101010",
                  border: "1px solid rgba(255, 215, 0, 0.3)",
                }}
              >
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={() =>
                    decreaseQty({
                      ...item,
                      pricingId: item._id,
                      service: selectedService,
                      careLevel:
                        selectedService === "Dry Clean"
                          ? selectedCareLevel
                          : null,
                    })
                  }
                  className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-lg font-bold text-white hover:text-amber-300 transition-colors"
                  aria-label="Decrease quantity"
                >
                  −
                </motion.button>
                <span className="text-amber-300 font-black text-xs sm:text-sm w-6 sm:w-7 text-center">
                  {qty}
                </span>
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={() =>
                    increaseQty({
                      ...item,
                      pricingId: item._id,
                      service: selectedService,
                      careLevel:
                        selectedService === "Dry Clean"
                          ? selectedCareLevel
                          : null,
                    })
                  }
                  className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-lg font-bold text-amber-400 hover:text-amber-300 transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}