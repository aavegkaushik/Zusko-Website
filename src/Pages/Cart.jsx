import { useContext, useEffect, useRef, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  Tag,
  ShoppingBag,
  ArrowLeft,
  Truck,
  Sparkles,
  Calendar,
  Clock,
  AlertTriangle,
  RefreshCw,
  X,
} from "lucide-react";
import CouponSection from "../components/CouponSection.jsx";
import { PRE_BOOKING_CONFIG } from "../config/preBookingConfig";

// Emoji map — same as BookLaundry
const itemEmoji = {
  Shirt: "👔",
  "T-Shirt": "👕",
  Jeans: "👖",
  Trousers: "👖",
  Shorts: "🩳",
  Kurta: "👘",
  Blazer: "🧥",
  "Suit (2 Piece)": "🤵",
  "Suit (3 Piece)": "🤵",
  Jacket: "🧥",
  Sweater: "🧶",
  Hoodie: "🧥",
  Innerwear: "🩲",
  Kurti: "👘",
  Leggings: "🩱",
  "Saree (Normal)": "🥻",
  "Saree (Heavy)": "🥻",
  Blouse: "👗",
  Top: "👗",
  Dress: "👗",
  Gown: "👗",
  Dupatta: "🧣",
  Skirt: "🩴",
  "Kids Shirt": "👔",
  "Kids T-Shirt": "👕",
  "Kids Jeans": "👖",
  "Kids Shorts": "🩳",
  "School Uniform": "🎒",
  "Kids Jacket": "🧥",
  "Kids Sweater": "🧶",
  Frock: "👗",
  "Bedsheet (Single)": "🛏️",
  "Bedsheet (Double)": "🛏️",
  Blanket: "🛌",
  "Quilt/Rajai": "🛌",
  "Pillow Cover": "🛏️",
  "Curtains (Light)": "🪟",
  "Curtains (Heavy)": "🪟",
  "Sofa Cover": "🛋️",
  Towel: "🧴",
  "Carpet (Small)": "🪄",
  "Carpet (Large)": "🪄",
};

// Service tag colors
const serviceColors = {
  "Wash & Fold": { bg: "#EFF6FF", color: "#3B82F6" },
  "Wash & Iron": { bg: "#F5F3FF", color: "#8B5CF6" },
  "Dry Clean": { bg: "#FFFBEB", color: "#F59E0B" },
  "Steam Iron": { bg: "#ECFDF5", color: "#10B981" },
  "Regular Iron": { bg: "#FFF7ED", color: "#EA580C" },
};

export default function Cart() {
  const {
    cart,
    total,
    originalTotal,
    promotionalDiscount,
    totalSavings,
    finalTotal,
    handlingCharge,
    discount,
    couponMessage,
    increaseQty,
    decreaseQty,
    syncCartWithLivePricing,
    highlightedChangedItems = [],
    clearPriceChangeHighlights,
    pricingSyncing,
  } = useContext(CartContext);
  const navigate = useNavigate();
  const [showAllCoupons, setShowAllCoupons] = useState(false);
  const hasSyncedOnMountRef = useRef(false);

  useEffect(() => {
    if (hasSyncedOnMountRef.current) return;
    hasSyncedOnMountRef.current = true;
    syncCartWithLivePricing();
  }, [syncCartWithLivePricing]);

  const getHighlightedChangeForItem = (item) => {
    const id = String(item.pricingId || item._id || "");
    return highlightedChangedItems.find(
      (c) =>
        (id && (String(c.pricingId || "") === id || String(c.itemId || "") === id)) ||
        (String(c.itemName || "").toLowerCase() === String(item.name || "").toLowerCase() &&
          (!c.service || c.service === item.service))
    );
  };
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);
  const freeDeliveryThreshold = 499;
  const remaining = freeDeliveryThreshold - total;
  const progressPct = Math.min((total / freeDeliveryThreshold) * 100, 100);

  // ── EMPTY STATE ────────────────────────────────────────────────────────────
  if (cart.length === 0) {
    return (
      <div
        className="min-h-screen flex flex-col"
        style={{ background: "#F8F9FB", paddingTop: PRE_BOOKING_CONFIG.isEnabled ? "116px" : "80px" }}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-40 px-5 py-4 flex items-center gap-3"
          style={{
            background: "rgba(248,249,251,0.85)",
            backdropFilter: "blur(16px)",
            borderBottom: "1px solid #EFEFEF",
          }}
        >
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate("/place-order")}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{
              background: "white",
              border: "1px solid #F0F0F0",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            }}
          >
            <ArrowLeft size={16} color="#111" />
          </motion.button>
          {!showAllCoupons && (
  <div className="...">
    <h1>Your Cart</h1>
    <p className="text-[11px] text-gray-400 mt-0.5">
              Review your items
            </p>
  </div>
)}
        </div>

        

        {/* Empty illustration */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="w-28 h-28 rounded-3xl flex items-center justify-center text-6xl mb-6"
            style={{
              background: "white",
              boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
            }}
          >
            🧺
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <h2 className="font-black text-gray-900 text-2xl mb-2">
              Cart is empty
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              Add laundry items to build your order.
              <br />
              We'll take care of the rest.
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => navigate("/place-order")}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm"
              style={{
                background: "linear-gradient(135deg,#101010,#1e1700)",
                color: "white",
              }}
            >
              <ShoppingBag size={16} />
              Browse Services
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── FILLED CART ────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen"
      style={{
        background: "#F8F9FB",
        paddingTop: PRE_BOOKING_CONFIG.isEnabled ? "116px" : "80px",
        paddingBottom: "110px",
      }}
    >
      {/* ── HEADER ─────────────────────────────────────────────────── */}
      {!showAllCoupons && (
  <div
    className="sticky top-0 z-40 px-5 py-4 flex items-center gap-3"
    style={{
      background: "rgba(248,249,251,0.85)",
      backdropFilter: "blur(16px)",
      borderBottom: "1px solid #EFEFEF",
    }}
  >
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={() => navigate("/place-order")}
      className="w-9 h-9 rounded-xl flex items-center justify-center"
      style={{
        background: "white",
        border: "1px solid #F0F0F0",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <ArrowLeft size={16} color="#111" />
    </motion.button>

    <div>
      <h1 className="font-black text-gray-900 text-lg">
        Your Cart
      </h1>

      <p className="text-[11px] text-gray-400 mt-0.5">
        Review your items
      </p>
    </div>
  </div>
)}

      {/* ── PAGE LAYOUT: wide on desktop ───────────────────────────── */}
      <div className="w-full max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 pt-5">
        <div className="lg:flex lg:gap-8 lg:items-start">
          {/* ── LEFT: items + coupon ─────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Free delivery progress bar */}
            <AnimatePresence>
              {total < freeDeliveryThreshold && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 rounded-2xl px-4 py-3 flex items-center gap-3"
                  style={{
                    background: "white",
                    border: "1px solid #F0F0F0",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "#FFF9E6" }}
                  >
                    <Truck size={16} color="#D97706" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-700 mb-1.5">
                      Add{" "}
                      <span className="text-amber-600 font-black">
                        ₹{remaining}
                      </span>{" "}
                      more for free pickup & delivery
                    </p>

                    <div
                      className="w-full h-1.5 rounded-full"
                      style={{ background: "#F0F0F0" }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPct}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{
                          background: "linear-gradient(90deg,#FFD700,#FFA500)",
                        }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {total >= freeDeliveryThreshold && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 rounded-2xl px-4 py-3 flex items-center gap-3"
                style={{ background: "#ECFDF5", border: "1px solid #D1FAE5" }}
              >
                <span className="text-xl">🎉</span>
                <p className="text-sm font-semibold text-green-700">
                  You've unlocked free pickup & delivery!
                </p>
              </motion.div>
            )}

            {/* Fabric Care Advisory Notice */}
            <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-50 border border-amber-300 flex items-start gap-3 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-black flex items-center justify-center shrink-0 mt-0.5 shadow-2xs font-bold">
                <AlertTriangle size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-amber-950 uppercase tracking-wide">
                  Fabric Care & Service Advisory
                </p>
                <p className="text-xs font-semibold text-gray-900 mt-1 leading-relaxed">
                  Please verify that laundry services are chosen strictly according to your garment's <strong>Fabric Care Tag</strong>.
                </p>
                <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
                  Zusko assumes no liability or responsibility for fabric damage, shrinkage, or color bleeding resulting from selecting an incompatible service (such as normal wash for dry-clean-only or delicate garments).
                </p>
                <p className="text-[11px] text-gray-700 mt-1.5 font-medium leading-relaxed pt-1.5 border-t border-amber-200/70">
                  <strong>Stain Removal Disclaimer:</strong> While we use professional spotting agents and make every effort to eliminate stains, 100% complete stain removal cannot be guaranteed due to stain age, prior exposure, and delicate fabric preservation.
                </p>
              </div>
            </div>

            {/* Price Change Alert Banner */}
            {(highlightedChangedItems.length > 0 || couponMessage) && (
              <div
                className={`mb-4 rounded-2xl border p-4 flex items-start justify-between gap-3 ${
                  highlightedChangedItems.length > 0
                    ? "bg-[#FFFDF0] border-[#FFD700] text-[#0A0A0A]"
                    : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <RefreshCw
                    size={16}
                    className={`mt-0.5 shrink-0 ${
                      pricingSyncing ? "animate-spin text-amber-600" : "text-amber-700"
                    }`}
                  />
                  <div className="min-w-0 text-xs">
                    <p className="font-black">
                      {highlightedChangedItems.length > 0
                        ? "Prices Updated — Please Review Before Checkout"
                        : "Cart Offer Update"}
                    </p>
                    <p className="mt-0.5 text-gray-700 leading-relaxed">
                      {highlightedChangedItems.length > 0
                        ? "Price Changed! Some items or discounts in your cart have been refreshed to the latest rates. Review your updated total below and proceed explicitly."
                        : couponMessage}
                    </p>
                  </div>
                </div>
                {highlightedChangedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={clearPriceChangeHighlights}
                    aria-label="Dismiss price update alert"
                    className="rounded-lg p-1 text-gray-500 hover:bg-black/5 hover:text-gray-900"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            {/* Section label */}
            <p className="text-[12px] font-bold text-gray-400 uppercase tracking-widest mb-3 px-0.5">
              Items ({cart.length})
            </p>

            {/* ── ITEM CARDS ────────────────────────────────────────── */}
            <div className="space-y-3 mb-5">
              <AnimatePresence>
                {cart.map((item, index) => {
                  const emoji = itemEmoji[item.name] || "🧺";
                  const svcColor = serviceColors[item.service] || {
                    bg: "#F3F4F6",
                    color: "#6B7280",
                  };
                  const priceChange = getHighlightedChangeForItem(item);
                  return (
                    <motion.div
                      key={`${item.name}-${item.service}-${item.careLevel || "regular"}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                      transition={{
                        delay: index * 0.04,
                        type: "spring",
                        stiffness: 280,
                        damping: 24,
                      }}
                      className="bg-white rounded-2xl overflow-hidden"
                      style={{
                        boxShadow: priceChange
                          ? "0 4px 18px rgba(255, 215, 0, 0.25)"
                          : "0 2px 12px rgba(0,0,0,0.06)",
                        border: priceChange
                          ? "2px solid #FFD700"
                          : "1px solid #F0F0F0",
                      }}
                    >
                      {priceChange && (
                        <div className="bg-[#0A0A0A] px-4 py-1.5 flex items-center justify-between text-[11px] font-bold text-[#FFD700]">
                          <span>Price Updated</span>
                          <span>
                            ₹{priceChange.oldPrice} → ₹{priceChange.newPrice ?? item.price}
                          </span>
                        </div>
                      )}
                      {/* Top: emoji + info */}
                      <div className="flex items-start gap-4 px-4 pt-4 pb-3">
                        <div
                          className="w-13 h-13 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                          style={{
                            background: "#F8F9FB",
                            minWidth: "52px",
                            minHeight: "52px",
                          }}
                        >
                          {emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-[15px] leading-snug break-words">
                            {item.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
  {/* Service Badge */}
  <span
    className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
    style={{
      background: svcColor.bg,
      color: svcColor.color,
    }}
  >
    {item.service}
  </span>

  {/* Care Level Badge - Only for Dry Clean */}
  {item.service === "Dry Clean" && (
    item.careLevel === "premium" ? (
      <span
        className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full"
        style={{
          background: "linear-gradient(135deg, #FFF8D6, #FFF1A8)",
          color: "#9A6700",
          border: "1px solid #F5D76E",
          boxShadow: "0 1px 4px rgba(245, 180, 0, 0.12)",
        }}
      >
        <Sparkles size={10} strokeWidth={2.5} />
        Premium Care
      </span>
    ) : (
      <span
        className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200"
      >
        Regular Care
      </span>
    )
  )}

  {/* Price: Discounted vs Regular */}
  {item.isDiscounted || (item.originalPrice && item.originalPrice > (item.finalPrice || item.price)) ? (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-[11px] text-gray-950 font-bold">
        ₹{item.finalPrice || item.price}
      </span>
      <span className="text-[10px] text-gray-400 line-through">
        ₹{item.originalPrice}
      </span>
      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#FFD700] text-black">
        {item.discountPercentage}% OFF
      </span>
    </div>
  ) : (
    <span className="text-[11px] text-gray-400 font-medium">
      ₹{item.price} each
    </span>
  )}
</div>
                        </div>
                      </div>

                      {/* Divider */}
                      <div
                        style={{
                          height: "1px",
                          background: "#F5F5F5",
                          marginLeft: "16px",
                          marginRight: "16px",
                        }}
                      />

                      {/* Bottom: stepper + subtotal */}
                      <div className="flex items-center justify-between px-4 py-3">
                        {/* Stepper */}
                        <div
                          className="flex items-center rounded-full overflow-hidden"
                          style={{ background: "#101010" }}
                        >
                          <motion.button
                            whileTap={{ scale: 0.82 }}
                            onClick={() => decreaseQty(item)}
                            className="w-10 h-10 flex items-center justify-center text-xl font-bold text-white"
                          >
                            −
                          </motion.button>
                          <span className="text-white font-black text-sm w-7 text-center">
                            {item.qty}
                          </span>
                          <motion.button
                            whileTap={{ scale: 0.82 }}
                            onClick={() => increaseQty(item)}
                            className="w-10 h-10 flex items-center justify-center text-xl font-bold"
                            style={{ color: "#FFD700" }}
                          >
                            +
                          </motion.button>
                        </div>

                        {/* Subtotal */}
                        <div className="text-right">
                          <p className="text-[11px] text-gray-400 mb-0.5">
                            Subtotal
                          </p>
                          <p className="font-black text-gray-900 text-[17px] leading-none">
                            ₹{item.qty * (item.finalPrice || item.price)}
                          </p>
                          {(item.isDiscounted || (item.originalPrice && item.originalPrice > (item.finalPrice || item.price))) && (
                            <p className="text-[10px] text-gray-400 line-through mt-0.5">
                              ₹{item.qty * (item.originalPrice || item.price)}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* ── COUPON SECTION ─────────────────────────────────────── */}
          </div>

          {/* ── RIGHT: Bill summary (desktop sticky) ─────────────────── */}
<div className="lg:w-[340px] shrink-0 lg:sticky lg:top-24">

  {/* ── COUPON SECTION ───────────────────────────────── */}
  <div
    className="rounded-2xl overflow-hidden mb-5"
    style={{
      background: "white",
      border: "1px solid #F0F0F0",
      boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
    }}
  >
    {/* Coupon Header */}
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-50">

      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "#FFF9E6" }}
      >
        <Tag
          size={15}
          color="#D97706"
          strokeWidth={2.2}
        />
      </div>

      <div className="flex-1 min-w-0 flex items-center justify-between gap-3">

        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 text-sm leading-tight">
            Available Offers
          </h3>

          <p className="text-[11px] text-gray-400 mt-0.5 truncate">
            Offers picked for your account
          </p>
        </div>

        {/* Right corner sparkle */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          style={{ background: "#FFF9E6" }}
        >
          <Sparkles
            size={16}
            color="#D97706"
            strokeWidth={2}
          />
        </div>

      </div>
    </div>

    {/* Coupon content */}
    <div className="px-4">
      <CouponSection
  showAllCoupons={showAllCoupons}
  setShowAllCoupons={setShowAllCoupons}
/>
    </div>
  </div>

  {/* ── BILL DETAILS ──────────────────────────────────── */}
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.1 }}
    className="rounded-2xl overflow-hidden"
    style={{
      background: "white",
      border: "1px solid #F0F0F0",
      boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
    }}
  >

    <div className="px-5 py-4 border-b border-gray-100">
      <h2 className="font-bold text-gray-900 text-sm">
        Bill Details
      </h2>
    </div>

    {/* Bill rows */}
    <div className="px-5 py-4 space-y-3">

      {promotionalDiscount > 0 ? (
        <>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Items Total (MRP)</span>
            <span className="font-semibold text-gray-400 line-through">₹{originalTotal}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-emerald-600">
            <span className="flex items-center gap-1 font-semibold">
              <Sparkles size={12} />
              Promotional Discount
            </span>
            <span className="font-bold">−₹{promotionalDiscount}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-700 font-medium">Subtotal</span>
            <span className="font-bold text-gray-900">₹{total}</span>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">
            Item Total
          </span>

          <span className="font-semibold text-gray-800">
            ₹{total}
          </span>
        </div>
      )}

      {discount > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-green-600">
            <Sparkles size={12} />
            Coupon Discount
          </span>

          <span className="font-semibold text-green-600">
            −₹{discount}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">
          Handling Charges
        </span>

        <span className="font-semibold text-gray-800">
          ₹{handlingCharge}
        </span>
      </div>

    </div>

    {PRE_BOOKING_CONFIG.isEnabled && (
      <div className="mx-5 mb-4 p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-amber-900 mb-1">
          <Sparkles size={13} className="text-amber-600" />
          <span>Pre-Booking Launch Slot</span>
        </div>
        <p className="text-[11px] text-amber-800 leading-relaxed">
          Doorstep pickup locked for <strong>{PRE_BOOKING_CONFIG.shortDateDisplay}</strong> ({PRE_BOOKING_CONFIG.timeSlot}) at {PRE_BOOKING_CONFIG.campusName}.
        </p>
      </div>
    )}

    {/* Fabric Care Policy Reminder */}
    {/* <div className="mx-5 mb-4 p-3 rounded-xl bg-amber-50/90 border border-amber-200/90 text-[11px] text-gray-700 leading-snug">
      ⚠️ <strong>Fabric Care Reminder:</strong> Ensure selected services match garment care tags. Zusko is not liable for damage or shrinkage caused by incorrect service selection.
    </div> */}

    {/* Total */}
    <div className="px-5 pb-5">
      <div
        className="flex items-center justify-between px-4 py-4 rounded-2xl"
        style={{
          background: "#F8F9FB",
          border: "1px solid #EFEFEF",
        }}
      >
        <div>
          <p className="text-[10px] text-gray-400 uppercase tracking-wider">
            Total Payable
          </p>

          <p className="text-xl font-black text-gray-900 mt-1">
            ₹{finalTotal}
          </p>
          {totalSavings > 0 && (
            <p className="text-[10px] font-extrabold text-emerald-600 mt-0.5">
              🎉 Saving ₹{totalSavings}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            clearPriceChangeHighlights();
            navigate("/checkout");
          }}
          className="flex items-center gap-1.5 bg-black text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-gray-800 transition"
        >
          Continue
          <ChevronRight size={14} />
        </button>
      </div>
    </div>

  </motion.div>

</div>
        </div>
      </div>

      {/* ── STICKY CHECKOUT BAR (mobile / tablet) ──────────────────── */}
      <div
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-4 pt-2"
        style={{ pointerEvents: "none" }}
      >
        <div
          className="max-w-[640px] mx-auto"
          style={{ pointerEvents: "auto" }}
        >
          <div
            className="rounded-2xl p-1"
            style={{
              background: "rgba(255,255,255,0.9)",
              backdropFilter: "blur(20px)",
              boxShadow:
                "0 -4px 30px rgba(0,0,0,0.10), 0 8px 24px rgba(0,0,0,0.08)",
              border: "1px solid rgba(255,255,255,0.95)",
            }}
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                clearPriceChangeHighlights();
                navigate("/checkout");
              }}
              className="w-full flex items-center justify-between px-5 py-4 rounded-[18px]"
              style={{ background: "linear-gradient(135deg,#101010,#1e1700)" }}
            >
              <div className="text-left">
                <p
                  className="text-[10px] font-medium mb-0.5"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  Total (incl. GST)
                </p>
                <p className="text-white font-black text-xl leading-none">
                  ₹{finalTotal}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white font-bold text-sm">Checkout</span>
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: "#FFD700" }}
                >
                  <ChevronRight size={16} color="#101010" />
                </div>
              </div>
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
