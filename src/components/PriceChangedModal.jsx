import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ArrowRight, RefreshCw, ShieldAlert, ShoppingCart } from "lucide-react";

const formatInr = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return "Unavailable";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function PriceChangedModal({
  open,
  data,
  syncing = false,
  onReviewCart,
  onReturnToCart,
}) {
  if (!open) return null;

  const isExpired =
    data?.code === "QUOTE_EXPIRED" ||
    data?.code === "QUOTE_NOT_FOUND" ||
    data?.code === "QUOTE_ALREADY_CONSUMED";
  const isPostPaymentDrift = data?.code === "PRICE_CHANGED_AFTER_PAYMENT";

  const changedItems = Array.isArray(data?.changedItems) ? data.changedItems : [];
  const changedCharges = Array.isArray(data?.changedCharges) ? data.changedCharges : [];
  const previousTotal = data?.previousTotal;
  const latestTotal = data?.latestTotal;

  const headline = isExpired
    ? "Checkout Session Expired."
    : "Oops! Prices Have Changed.";

  const description = isPostPaymentDrift
    ? `Prices changed while your payment was being processed. A confirmed order was not created at the outdated price.${
        data?.refundInitiated
          ? ` An automatic full refund has been initiated${data?.refundId ? ` (Refund ID: ${data.refundId})` : ""}.`
          : " Our payment reconciliation team has been notified for refund/verification."
      }`
    : isExpired
      ? data?.message ||
        "Your checkout session has expired or is no longer active. Please review the latest cart prices before proceeding."
      : "The prices of some items in your cart have been updated while you were checking out. Please review the latest prices before proceeding.";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.94, y: 16, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.94, y: 16, opacity: 0 }}
          className="w-full max-w-xl overflow-hidden rounded-3xl border border-yellow-400/40 bg-white shadow-2xl"
        >
          {/* ZUSKO Black + Gold Header */}
          <div className="border-b-4 border-[#FFD700] bg-[#0A0A0A] px-6 py-5 text-white">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFD700] text-[#0A0A0A] shadow-md">
                {isPostPaymentDrift ? <ShieldAlert size={22} /> : <AlertTriangle size={22} />}
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#FFD700]">
                  Price Verification Alert
                </span>
                <h2 className="mt-1.5 text-xl font-black tracking-tight text-white">
                  {headline}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-gray-300">
                  {description}
                </p>
              </div>
            </div>
          </div>

          <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold leading-relaxed text-amber-950">
              Price Changed! Some items in your cart have updated prices. Please review the latest prices and reorder to continue.
            </div>

            {isPostPaymentDrift && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                <p className="font-bold">
                  Payment Protection Active {data?.paymentId ? `• Payment ID: ${data.paymentId}` : ""}
                </p>
                <p className="mt-0.5 leading-relaxed">
                  Reconciliation Status:{" "}
                  <span className="font-extrabold uppercase">
                    {data?.reconciliationStatus || "REFUND_INITIATED"}
                  </span>
                </p>
              </div>
            )}

            {/* Changed Items Comparison Table */}
            {changedItems.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-gray-200">
                <div className="grid grid-cols-12 bg-gray-100 px-3.5 py-2.5 text-[10px] font-black uppercase tracking-wider text-gray-600">
                  <div className="col-span-6">Item</div>
                  <div className="col-span-3 text-right">Previous Price</div>
                  <div className="col-span-3 text-right">Updated Price</div>
                </div>
                <div className="divide-y divide-gray-100 bg-white">
                  {changedItems.map((item, idx) => (
                    <div
                      key={`${item.itemId || item.itemName}-${idx}`}
                      className="grid grid-cols-12 items-center gap-2 px-3.5 py-3 text-xs"
                    >
                      <div className="col-span-6 min-w-0">
                        <p className="truncate font-bold text-gray-900">
                          {item.itemName || "Garment Item"}
                        </p>
                        <p className="truncate text-[10px] text-gray-500">
                          {item.service || ""}
                          {item.qty ? ` · Qty ${item.qty}` : ""}
                          {item.newDiscountPercentage > 0 && item.newDiscountPercentage !== item.oldDiscountPercentage
                            ? ` · ${item.newDiscountPercentage}% OFF`
                            : ""}
                        </p>
                      </div>
                      <div className="col-span-3 text-right font-semibold text-gray-400 line-through">
                        {formatInr(item.oldPrice)}
                      </div>
                      <div className="col-span-3 text-right font-black text-[#0A0A0A]">
                        {item.reason === "ITEM_UNAVAILABLE"
                          ? "Unavailable"
                          : formatInr(item.newPrice)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Changed Charges / Coupon / Delivery */}
            {changedCharges.length > 0 && (
              <div className="space-y-2 rounded-2xl border border-gray-200 bg-gray-50 p-3.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                  Updated Fees & Discounts
                </p>
                {changedCharges.map((chg, idx) => (
                  <div
                    key={`${chg.key || idx}`}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-gray-800">{chg.label}</span>
                      {chg.reason && (
                        <p className="text-[10px] text-gray-500">{chg.reason}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2 font-bold">
                      <span className="text-gray-400 line-through">
                        {chg.oldAmount < 0 ? `−${formatInr(Math.abs(chg.oldAmount))}` : formatInr(chg.oldAmount)}
                      </span>
                      <ArrowRight size={12} className="text-gray-400" />
                      <span className="text-[#0A0A0A]">
                        {chg.newAmount < 0 ? `−${formatInr(Math.abs(chg.newAmount))}` : formatInr(chg.newAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Payable Total Shift */}
            {Number.isFinite(Number(latestTotal)) && (
              <div className="flex items-center justify-between rounded-2xl border border-yellow-300 bg-[#FFFDF2] px-4 py-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
                  Updated Order Total
                </span>
                <div className="flex items-center gap-2.5">
                  {Number.isFinite(Number(previousTotal)) &&
                    Number(previousTotal) !== Number(latestTotal) && (
                      <span className="text-xs font-bold text-gray-400 line-through">
                        {formatInr(previousTotal)}
                      </span>
                    )}
                  <span className="text-lg font-black text-[#0A0A0A]">
                    {formatInr(latestTotal)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-2.5 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <button
              type="button"
              disabled={syncing}
              onClick={onReturnToCart}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-4 py-3 text-xs font-bold text-gray-800 transition hover:bg-gray-100 disabled:opacity-50"
            >
              <ShoppingCart size={14} />
              Return to Cart
            </button>
            <button
              type="button"
              disabled={syncing}
              onClick={onReviewCart}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0A0A0A] px-5 py-3 text-xs font-black text-[#FFD700] shadow-md transition hover:bg-gray-900 disabled:opacity-60"
            >
              {syncing ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <RefreshCw size={14} />
              )}
              <span>{syncing ? "Refreshing Cart..." : "Review Updated Cart"}</span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
