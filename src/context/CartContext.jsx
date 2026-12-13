import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo
} from "react";

import API from "../config/api";

export const CartContext = createContext();

// =========================================================
// DELIVERY FEES
// =========================================================

const DELIVERY_FEES = {
  "284001": 30,
  "284002": 40,
  "284003": 50,
  "284127": 60,
  "284128": 70,
  "284419": 80,
};

// =========================================================
// DELIVERY FEE HELPER
// =========================================================

const getDeliveryFee = (pincode, total) => {
  if (total >= 499) {
    return 0;
  }

  return DELIVERY_FEES[pincode] || 100;
};

// =========================================================
// CART PROVIDER
// =========================================================

export const CartProvider = ({ children }) => {
  // =========================================================
  // CART
  // =========================================================

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("cart");

      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("CART LOAD ERROR:", error);
      return [];
    }
  });

  // =========================================================
  // COUPON
  // =========================================================

  const [coupon, setCoupon] = useState(() => {
    return localStorage.getItem("coupon") || null;
  });

  const [discount, setDiscount] = useState(() => {
    return Number(localStorage.getItem("discount")) || 0;
  });

  // =========================================================
  // AVAILABLE COUPONS
  // =========================================================

  const [availableCoupons, setAvailableCoupons] = useState([]);

  const [couponLoading, setCouponLoading] = useState(false);

  const [couponMessage, setCouponMessage] = useState("");

  const [pricingSyncing, setPricingSyncing] = useState(false);

  const [highlightedChangedItems, setHighlightedChangedItems] = useState(() => {
    try {
      const saved = sessionStorage.getItem("zuskoPriceChangeNotice");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const recordPriceChanges = useCallback((changes = []) => {
    const list = Array.isArray(changes) ? changes : [];
    setHighlightedChangedItems(list);
    try {
      if (list.length > 0) {
        sessionStorage.setItem("zuskoPriceChangeNotice", JSON.stringify(list));
      } else {
        sessionStorage.removeItem("zuskoPriceChangeNotice");
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const clearPriceChangeHighlights = useCallback(() => {
    setHighlightedChangedItems([]);
    try {
      sessionStorage.removeItem("zuskoPriceChangeNotice");
    } catch {
      // Ignore storage failures
    }
  }, []);

  // =========================================================
  // REVALIDATION CONTROL
  // =========================================================

  /*
   * Prevent stale API responses from overwriting
   * the latest cart/coupon state.
   */
  const couponValidationRequest = useRef(0);

  // =========================================================
  // CART STORAGE
  // =========================================================

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // =========================================================
  // COUPON STORAGE
  // =========================================================

  useEffect(() => {
    if (coupon) {
      localStorage.setItem("coupon", coupon);
    } else {
      localStorage.removeItem("coupon");
    }

    localStorage.setItem("discount", String(discount));
  }, [coupon, discount]);

  // =========================================================
  // ITEM IDENTITY
  // =========================================================

  /*
   * Premium and Regular must be treated as
   * different cart items.
   */

  const isSameItem = (a, b) => {
    const sameIdentity =
      a.pricingId && b.pricingId
        ? String(a.pricingId) === String(b.pricingId)
        : a.name === b.name && (a.variant || "") === (b.variant || "");

    return (
      sameIdentity &&
      a.service === b.service &&
      (a.service === "Dry Clean"
        ? (a.careLevel || "regular") === (b.careLevel || "regular")
        : true)
    );
  };

  // =========================================================
  // ADD ITEM
  // =========================================================

  const addItem = (item) => {
    const originalPrice = Number(
      item.originalPrice !== undefined ? item.originalPrice : item.price || 0
    );
    const finalPrice = Number(
      item.finalPrice !== undefined ? item.finalPrice : item.price || 0
    );
    const discountAmount = Number(
      item.discountAmount !== undefined
        ? item.discountAmount
        : Math.max(0, originalPrice - finalPrice)
    );
    const discountPercentage = Number(
      item.discountPercentage !== undefined
        ? item.discountPercentage
        : originalPrice > 0
        ? Math.round((discountAmount / originalPrice) * 100)
        : 0
    );

    const normalizedItem = {
      ...item,
      pricingId: item.pricingId || item._id,
      originalPrice,
      finalPrice,
      price: finalPrice, // Unit price is always the discounted/final price
      discountAmount,
      discountPercentage,
      isDiscounted: Boolean(item.isDiscounted || discountAmount > 0),
      appliedPromotion: item.appliedPromotion || null,
      appliedPromotionName: item.appliedPromotionName || item.appliedPromotion?.name || "",

      careLevel:
        item.service === "Dry Clean"
          ? item.careLevel === "premium"
            ? "premium"
            : "regular"
          : null,
    };

    setCart((prev) => {
      const exists = prev.find((i) =>
        isSameItem(i, normalizedItem)
      );

      if (exists) {
        return prev.map((i) =>
          isSameItem(i, normalizedItem)
            ? {
                ...i,
                qty: Number(i.qty || 0) + 1,
              }
            : i
        );
      }

      return [
        ...prev,
        {
          ...normalizedItem,
          qty: 1,
        },
      ];
    });
  };

  // =========================================================
  // INCREASE QUANTITY
  // =========================================================

  const increaseQty = (item) => {
    const normalizedItem = {
      ...item,

      careLevel:
        item.service === "Dry Clean"
          ? item.careLevel === "premium"
            ? "premium"
            : "regular"
          : null,
    };

    setCart((prev) =>
      prev.map((i) =>
        isSameItem(i, normalizedItem)
          ? {
              ...i,
              qty: Number(i.qty || 0) + 1,
            }
          : i
      )
    );
  };

  // =========================================================
  // DECREASE QUANTITY
  // =========================================================

  const decreaseQty = (item) => {
    const normalizedItem = {
      ...item,

      careLevel:
        item.service === "Dry Clean"
          ? item.careLevel === "premium"
            ? "premium"
            : "regular"
          : null,
    };

    setCart((prev) =>
      prev
        .map((i) =>
          isSameItem(i, normalizedItem)
            ? {
                ...i,
                qty: Number(i.qty || 0) - 1,
              }
            : i
        )
        .filter((i) => Number(i.qty || 0) > 0)
    );
  };

  // =========================================================
  // REMOVE ITEM
  // =========================================================

  const removeItem = (itemOrName) => {
    // Old usage:
    // removeItem("Blazer")

    if (typeof itemOrName === "string") {
      setCart((prev) =>
        prev.filter((i) => i.name !== itemOrName)
      );

      return;
    }

    // New variant-aware usage
    const normalizedItem = {
      ...itemOrName,

      careLevel:
        itemOrName.service === "Dry Clean"
          ? itemOrName.careLevel === "premium"
            ? "premium"
            : "regular"
          : "regular",
    };

    setCart((prev) =>
      prev.filter(
        (i) => !isSameItem(i, normalizedItem)
      )
    );
  };

  // =========================================================
  // CART TOTAL
  // =========================================================

  const originalTotal = cart.reduce(
    (acc, item) =>
      acc +
      Number(item.qty || 0) *
        Number(item.originalPrice !== undefined ? item.originalPrice : item.price || 0),
    0
  );

  const total = cart.reduce(
    (acc, item) =>
      acc +
      Number(item.qty || 0) *
        Number(item.finalPrice !== undefined ? item.finalPrice : item.price || 0),
    0
  );

  const promotionalDiscount = Math.max(
    0,
    Math.round((originalTotal - total) * 100) / 100
  );

  // Check if ANY item in cart is already discounted (promotional discount or item-level discount)
  const hasDiscountedItems = useMemo(() => {
    return (
      promotionalDiscount > 0 ||
      cart.some(
        (item) =>
          item.isDiscounted === true ||
          Number(item.discountAmount) > 0 ||
          Number(item.discountPercentage) > 0 ||
          Boolean(item.appliedPromotion) ||
          (item.originalPrice && item.finalPrice && Number(item.finalPrice) < Number(item.originalPrice)) ||
          (item.originalPrice && item.price && Number(item.price) < Number(item.originalPrice))
      )
    );
  }, [promotionalDiscount, cart]);

  // =========================================================
  // HANDLING CHARGE
  // =========================================================

  const handlingCharge = total > 0 ? 15 : 0;

  // =========================================================
  // CART ITEMS FOR COUPON API
  // =========================================================

const getCouponItems = useCallback(() => {
  return cart.map((item) => ({
    pricingId: item.pricingId || item._id,
    name: item.name,
    service: item.service,
    category: item.category,
    qty: item.qty,
    price: item.finalPrice !== undefined ? item.finalPrice : item.price,
    originalPrice: item.originalPrice !== undefined ? item.originalPrice : item.price,
    finalPrice: item.finalPrice !== undefined ? item.finalPrice : item.price,
    discountAmount: item.discountAmount || 0,
    discountPercentage: item.discountPercentage || 0,
    isDiscounted: Boolean(
      item.isDiscounted ||
      Number(item.discountAmount) > 0 ||
      (item.originalPrice && Number(item.finalPrice || item.price) < Number(item.originalPrice))
    ),
    appliedPromotion: item.appliedPromotion || null,
    appliedPromotionName: item.appliedPromotionName || "",
  }));
}, [cart]);

  // =========================================================
  // FETCH AVAILABLE COUPONS
  // =========================================================

const fetchAvailableCoupons = useCallback(async ({ fresh = false } = {}) => {
  try {
    // If cart is empty or has already discounted items, coupons are not eligible
    if (!cart.length || Number(total) <= 0 || hasDiscountedItems) {
      setAvailableCoupons([]);
      if (hasDiscountedItems && coupon) {
        setCoupon(null);
        setDiscount(0);
        setCouponMessage("Coupons cannot be applied to already discounted items");
        localStorage.removeItem("coupon");
        localStorage.removeItem("discount");
      }
      return;
    }

    setCouponLoading(true);

    const items = getCouponItems();

    console.log("🎟️ FETCHING COUPONS:", {
      total: Number(total),
      items,
    });

    const response = await API.get("/coupons/available", {
      params: {
        total: Number(total),
        items: JSON.stringify(items),
        ...(fresh ? { fresh: "true" } : {}),
      },
    });

    console.log(
      "🎟️ AVAILABLE COUPONS RESPONSE:",
      response.data
    );

    const rawCoupons = Array.isArray(response.data?.coupons)
      ? response.data.coupons
      : [];

    const activeCoupons = rawCoupons.filter((c) => {
      if (!c) return false;
      if (c.reason === "EXPIRED" || c.reason === "COUPON_EXPIRED") return false;
      if (typeof c.message === "string" && c.message.toLowerCase().includes("expired")) return false;
      if (c.isExpired === true || c.status === "expired") return false;
      if (c.validUntil) {
        const expiry = new Date(c.validUntil).getTime();
        if (!isNaN(expiry) && expiry <= Date.now()) return false;
      }
      if (c.isActive === false || c.reason === "INACTIVE") return false;
      return true;
    });

    setAvailableCoupons(activeCoupons);

  } catch (error) {
    console.error(
      "❌ FETCH COUPONS ERROR:",
      error.response?.data || error.message
    );

    setAvailableCoupons([]);
  } finally {
    setCouponLoading(false);
  }
}, [cart, total, getCouponItems, hasDiscountedItems, coupon]);

  // =========================================================
  // REVALIDATE APPLIED COUPON
  // =========================================================

  const revalidateAppliedCoupon = useCallback(
    async () => {
      /*
       * No coupon currently applied.
       */
      if (!coupon) {
        return;
      }

      /*
       * If cart contains already discounted items,
       * coupons must immediately disappear.
       */
      if (hasDiscountedItems) {
        console.log(
          "🏷️ DISCOUNTED ITEMS IN CART → REMOVING COUPON"
        );

        setCoupon(null);
        setDiscount(0);
        setCouponMessage(
          "Coupons cannot be applied to already discounted items."
        );

        localStorage.removeItem("coupon");
        localStorage.removeItem("discount");

        return;
      }

      /*
       * If cart becomes empty,
       * coupon must immediately disappear.
       */
      if (cart.length === 0 || total <= 0) {
        console.log(
          "🧹 CART EMPTY → REMOVING COUPON"
        );

        setCoupon(null);
        setDiscount(0);
        setCouponMessage(
          "Coupon removed because your cart is empty."
        );

        localStorage.removeItem("coupon");
        localStorage.removeItem("discount");

        return;
      }

      const requestId =
        ++couponValidationRequest.current;

      const currentCoupon = coupon;
      const currentTotal = Number(total || 0);
      const currentItems = getCouponItems();

      try {
        console.log(
          "🔄 REVALIDATING APPLIED COUPON:",
          currentCoupon
        );

        const response = await API.post(
          "/coupons/validate",
          {
            code: currentCoupon,
            total: currentTotal,
            items: currentItems,
          }
        );

        /*
         * Ignore old API response if another
         * cart change happened meanwhile.
         */
        if (
          requestId !==
          couponValidationRequest.current
        ) {
          console.log(
            "⏭️ IGNORING STALE COUPON RESPONSE"
          );

          return;
        }

        if (response.data?.success) {
          const validatedCoupon =
            response.data.coupon;

          const newDiscount = Number(
            validatedCoupon?.discount || 0
          );

          /*
           * Coupon still valid.
           * Update discount according to
           * current cart total.
           */
          setDiscount(newDiscount);

          /*
           * Keep backend-normalized coupon code.
           */
          setCoupon(
            validatedCoupon?.code ||
              currentCoupon
          );

          setCouponMessage(
            `₹${newDiscount} discount applied`
          );

          console.log(
            "✅ COUPON STILL VALID:",
            currentCoupon,
            "Discount:",
            newDiscount
          );

          return;
        }

        /*
         * If backend returns success:false,
         * remove coupon.
         */
        console.log(
          "❌ COUPON NO LONGER VALID"
        );

        setCoupon(null);
        setDiscount(0);

        const message =
          response.data?.message ||
          "Coupon is no longer applicable";

        setCouponMessage(
          `${currentCoupon} removed: ${message}`
        );

        localStorage.removeItem("coupon");
        localStorage.removeItem("discount");
      } catch (error) {
        /*
         * IMPORTANT:
         *
         * 400 from /validate means coupon is no longer
         * eligible. This is NOT a server crash.
         *
         * Example:
         * Minimum order ₹500 required
         */

        if (
          requestId !==
          couponValidationRequest.current
        ) {
          return;
        }

        const status =
          error.response?.status;

        const message =
          error.response?.data?.message ||
          "Coupon is no longer applicable";

        console.log(
          "🎟️ COUPON REVALIDATION RESULT:",
          status,
          message
        );

        /*
         * 400 = coupon eligibility failed.
         *
         * 404 = coupon no longer exists.
         *
         * Both mean the currently applied coupon
         * should not remain applied.
         */
        if (
          status === 400 ||
          status === 404
        ) {
          setCoupon(null);
          setDiscount(0);

          setCouponMessage(
            `${currentCoupon} removed: ${message}`
          );

          localStorage.removeItem("coupon");
          localStorage.removeItem("discount");

          console.log(
            "🧹 INVALID COUPON REMOVED:",
            currentCoupon
          );

          return;
        }

        /*
         * For network/server errors, DO NOT silently
         * remove the coupon.
         *
         * This prevents a temporary API outage from
         * unexpectedly removing a valid coupon.
         */
        console.error(
          "❌ COUPON REVALIDATION ERROR:",
          error.response?.data ||
            error.message ||
            error
        );
      }
    },
    [
      coupon,
      cart,
      total,
      getCouponItems,
    ]
  );

  // =========================================================
  // FETCH COUPONS WHEN CART TOTAL CHANGES
  // =========================================================

useEffect(() => {
  if (!cart.length || Number(total) <= 0) {
    setAvailableCoupons([]);
    return;
  }

  fetchAvailableCoupons();
}, [cart, total, fetchAvailableCoupons]);

  // =========================================================
  // AUTO REVALIDATE APPLIED COUPON
  // =========================================================

  /*
   * Whenever cart contents or total changes:
   *
   * ₹600 → ₹500
   * ₹500 → ₹400
   * ₹400 → ₹700
   *
   * the currently applied coupon is checked again.
   */
  useEffect(() => {
    if (!coupon) {
      return;
    }

    const timer = setTimeout(() => {
      revalidateAppliedCoupon();
    }, 250);

    return () => clearTimeout(timer);
  }, [
    cart,
    total,
    coupon,
    revalidateAppliedCoupon,
  ]);

  // =========================================================
  // APPLY COUPON
  // =========================================================

  const applyCoupon = async (code) => {
    const formattedCode =
      code?.trim().toUpperCase();

    if (!formattedCode) {
      return {
        success: false,
        message: "Please enter a coupon code",
      };
    }

    if (hasDiscountedItems) {
      return {
        success: false,
        message: "Coupons cannot be applied to already discounted items",
      };
    }

    if (coupon) {
      return {
        success: false,
        message: "Coupon already applied!",
      };
    }

    try {
      setCouponLoading(true);
      setCouponMessage("");

      const response = await API.post(
        "/coupons/validate",
        {
          code: formattedCode,
          total: Number(total || 0),
          items: getCouponItems(),
        }
      );

      console.log(
        "🎟️ VALIDATE RESPONSE:",
        response.data
      );

      if (!response.data?.success) {
        const message =
          response.data?.message ||
          "Coupon is not valid";

        setCouponMessage(message);

        return {
          success: false,
          message,
        };
      }

      const validatedCoupon =
        response.data.coupon;

      const discountAmount = Number(
        validatedCoupon?.discount || 0
      );

      /*
       * Save validated coupon.
       */
      setCoupon(
        validatedCoupon.code ||
          formattedCode
      );

      setDiscount(discountAmount);

      setCouponMessage(
        response.data.message ||
          `₹${discountAmount} discount applied`
      );

      /*
       * Refresh available coupons.
       */
      await fetchAvailableCoupons();

      return {
        success: true,
        discount: discountAmount,
        message:
          response.data.message ||
          "Coupon applied successfully!",
        coupon: validatedCoupon,
      };
    } catch (error) {
      console.error(
        "❌ APPLY COUPON ERROR:",
        error.response?.data ||
          error.message ||
          error
      );

      const message =
        error.response?.data?.message ||
        "Unable to apply coupon";

      setCouponMessage(message);

      return {
        success: false,
        message,
      };
    } finally {
      setCouponLoading(false);
    }
  };

  // =========================================================
  // REMOVE COUPON
  // =========================================================

  const removeCoupon = useCallback(() => {
    /*
     * Invalidate any previous validation request.
     */
    couponValidationRequest.current += 1;

    setCoupon(null);
    setDiscount(0);
    setCouponMessage("");

    localStorage.removeItem("coupon");
    localStorage.removeItem("discount");

    /*
     * Refresh coupon eligibility immediately.
     */
    fetchAvailableCoupons();
  }, [fetchAvailableCoupons]);

  // =========================================================
  // CLEAR CART
  // =========================================================

  const clearCart = () => {
    /*
     * Invalidate pending coupon requests.
     */
    couponValidationRequest.current += 1;

    setCart([]);

    setCoupon(null);
    setDiscount(0);
    setCouponMessage("");

    setAvailableCoupons([]);

    localStorage.removeItem("cart");
    localStorage.removeItem("coupon");
    localStorage.removeItem("discount");
  };

  // =========================================================
  // REORDER
  // =========================================================

  const reorderItems = (items = []) => {
    const reorderedItems = items
      .map((item) => ({
        name:
          item.name ||
          item.itemName ||
          item.title ||
          "Laundry Item",

        service:
          item.service ||
          item.serviceType ||
          item.serviceName ||
          "Wash & Fold",

        price: Number(item.price || 0),

        qty: Number(
          item.qty ||
            item.quantity ||
            1
        ),

        /*
         * Preserve Premium from previous order.
         */
        careLevel:
          item.careLevel === "premium"
            ? "premium"
            : "regular",
      }))
      .filter(
        (item) =>
          item.name &&
          item.service &&
          item.price > 0 &&
          item.qty > 0
      );

    /*
     * Invalidate old coupon validation.
     */
    couponValidationRequest.current += 1;

    setCart(reorderedItems);

    /*
     * Never carry old coupon.
     */
    setCoupon(null);

    setDiscount(0);

    setCouponMessage("");

    setAvailableCoupons([]);

    localStorage.removeItem("coupon");
    localStorage.removeItem("discount");

    return reorderedItems;
  };

  // =========================================================
  // SYNC CART ITEMS WITH LIVE DATABASE PRICING (BYPASS CACHE)
  // =========================================================
  const syncCartWithLivePricing = useCallback(
    async (overrideChangedItems = []) => {
      if (!cart.length) {
        if (Array.isArray(overrideChangedItems) && overrideChangedItems.length > 0) {
          recordPriceChanges(overrideChangedItems);
        }
        return { updatedCart: [], changedItems: overrideChangedItems || [] };
      }

      setPricingSyncing(true);
      try {
        const res = await API.get("/pricing", { params: { fresh: "true" } });
        const catalog = Array.isArray(res.data?.data) ? res.data.data : [];
        const detectedChanges = [];
        const updatedCart = [];

        const toPaise = (v) => Math.round(Number(v || 0) * 100);

        for (const item of cart) {
          const targetId = String(item.pricingId || item._id || "");
          const matched =
            (targetId &&
              catalog.find((p) => String(p._id) === targetId)) ||
            catalog.find(
              (p) =>
                String(p.name || "").trim().toLowerCase() ===
                  String(item.name || "").trim().toLowerCase() &&
                p.service === item.service &&
                (item.service === "Dry Clean"
                  ? (p.careLevel || "regular") === (item.careLevel || "regular")
                  : true) &&
                (item.category ? p.category === item.category : true)
            ) ||
            catalog.find(
              (p) =>
                String(p.name || "").trim().toLowerCase() ===
                  String(item.name || "").trim().toLowerCase() &&
                p.service === item.service
            );

          if (!matched) {
            const oldUnit = Number(
              item.finalPrice !== undefined ? item.finalPrice : item.price || 0
            );
            detectedChanges.push({
              itemId: targetId || item.name,
              pricingId: targetId,
              itemName: item.name,
              service: item.service,
              oldPrice: oldUnit,
              newPrice: null,
              reason: "ITEM_UNAVAILABLE",
            });
            continue;
          }

          const newOriginal = Number(
            matched.originalPrice !== undefined ? matched.originalPrice : matched.price || 0
          );
          const newFinal = Number(
            matched.finalPrice !== undefined ? matched.finalPrice : matched.price || 0
          );
          const newDiscountAmount = Number(
            matched.discountAmount !== undefined
              ? matched.discountAmount
              : Math.max(0, newOriginal - newFinal)
          );
          const newDiscountPct = Number(
            matched.discountPercentage !== undefined
              ? matched.discountPercentage
              : newOriginal > 0
                ? Math.round((newDiscountAmount / newOriginal) * 100)
                : 0
          );

          const oldFinal = Number(
            item.finalPrice !== undefined ? item.finalPrice : item.price || 0
          );
          const oldOriginal = Number(
            item.originalPrice !== undefined ? item.originalPrice : oldFinal
          );

          if (
            toPaise(oldFinal) !== toPaise(newFinal) ||
            toPaise(oldOriginal) !== toPaise(newOriginal) ||
            Number(item.discountPercentage || 0) !== newDiscountPct
          ) {
            detectedChanges.push({
              itemId: String(matched._id),
              pricingId: String(matched._id),
              itemName: matched.name,
              service: matched.service,
              category: matched.category,
              careLevel:
                matched.service === "Dry Clean"
                  ? item.careLevel || matched.careLevel || "regular"
                  : null,
              qty: item.qty,
              oldPrice: oldFinal,
              newPrice: newFinal,
              oldOriginalPrice: oldOriginal,
              newOriginalPrice: newOriginal,
              oldDiscountPercentage: Number(item.discountPercentage || 0),
              newDiscountPercentage: newDiscountPct,
              reason: "PRICE_UPDATED",
            });
          }

          updatedCart.push({
            ...item,
            pricingId: matched._id,
            category: matched.category || item.category,
            variant: matched.variant || item.variant,
            originalPrice: newOriginal,
            finalPrice: newFinal,
            price: newFinal,
            discountAmount: newDiscountAmount,
            discountPercentage: newDiscountPct,
            isDiscounted: Boolean(matched.isDiscounted || newDiscountAmount > 0),
            appliedPromotion: matched.appliedPromotion || null,
            appliedPromotionName: matched.appliedPromotionName || "",
          });
        }

        setCart(updatedCart);

        const mergedChanges = [...detectedChanges];
        if (Array.isArray(overrideChangedItems)) {
          for (const oc of overrideChangedItems) {
            const exists = mergedChanges.some(
              (dc) =>
                (oc.pricingId && dc.pricingId === String(oc.pricingId)) ||
                (oc.itemName && dc.itemName === oc.itemName && dc.service === oc.service)
            );
            if (!exists) mergedChanges.push(oc);
          }
        }

        if (mergedChanges.length > 0) {
          recordPriceChanges(mergedChanges);
        }

        try {
          sessionStorage.removeItem("currentCheckoutOrderData");
        } catch {
          // ignore
        }

        await fetchAvailableCoupons({ fresh: true }).catch(() => {});

        return { updatedCart, changedItems: mergedChanges };
      } catch (err) {
        console.warn("Live cart pricing sync skipped:", err?.message);
        if (Array.isArray(overrideChangedItems) && overrideChangedItems.length > 0) {
          recordPriceChanges(overrideChangedItems);
        }
        return { updatedCart: cart, changedItems: overrideChangedItems || [] };
      } finally {
        setPricingSyncing(false);
      }
    },
    [cart, fetchAvailableCoupons, recordPriceChanges]
  );

  // =========================================================
  // FINAL TOTAL
  // =========================================================

  const finalTotal = Math.max(
    total +
      handlingCharge -
      discount,
    0
  );

  // =========================================================
  // PROVIDER
  // =========================================================

  return (
    <CartContext.Provider
      value={{
        // ---------------------------------------------------
        // CART
        // ---------------------------------------------------

        cart,

        addItem,

        removeItem,

        increaseQty,

        decreaseQty,

        clearCart,

        reorderItems,

        // ---------------------------------------------------
        // AMOUNTS
        // ---------------------------------------------------

        originalTotal,

        promotionalDiscount,

        hasDiscountedItems,

        totalSavings: Math.round((promotionalDiscount + discount) * 100) / 100,

        total,

        handlingCharge,

        discount,

        finalTotal,

        // ---------------------------------------------------
        // COUPON
        // ---------------------------------------------------

        coupon,

        applyCoupon,

        removeCoupon,

        // ---------------------------------------------------
        // AVAILABLE COUPONS
        // ---------------------------------------------------

        availableCoupons,

        couponLoading,

        couponMessage,

        fetchAvailableCoupons,

        // ---------------------------------------------------
        // LIVE PRICE VALIDATION SYNC
        // ---------------------------------------------------

        syncCartWithLivePricing,

        highlightedChangedItems,

        recordPriceChanges,

        clearPriceChangeHighlights,

        pricingSyncing,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};