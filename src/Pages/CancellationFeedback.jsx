import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CheckCircle2, MessageSquareHeart, ArrowLeft, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import API from "../config/api";

const CANCELLATION_REASONS = [
  "Pricing concerns",
  "Change in plans",
  "Incorrect order details",
  "Pickup or delivery timing",
  "Something else",
];

export default function CancellationFeedback() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(null);
  const [selectedReason, setSelectedReason] = useState("");
  const [customDetails, setCustomDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    const loadInfo = async () => {
      try {
        setLoading(true);
        setError("");
        const query = token ? `?token=${encodeURIComponent(token)}` : "";
        const { data } = await API.get(`/orders/${id}/cancellation-feedback${query}`);
        if (!active) return;
        const payload = data?.data || {};
        setInfo(payload);
        if (payload.existingReason) {
          setSelectedReason(payload.existingReason);
        }
        if (payload.alreadySubmitted) {
          setSubmitted(true);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Unable to load cancellation feedback form. Please ensure the link is valid or sign in."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) loadInfo();
    return () => {
      active = false;
    };
  }, [id, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedCustom = customDetails.trim();
    const finalReason =
      selectedReason === "Something else"
        ? cleanedCustom || "Something else"
        : selectedReason
          ? cleanedCustom
            ? `${selectedReason} — ${cleanedCustom}`
            : selectedReason
          : cleanedCustom;

    if (!finalReason) {
      toast.error("Please choose a reason or type a short note.");
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await API.post(`/orders/${id}/cancellation-feedback`, {
        reason: finalReason,
        token,
      });
      toast.success(data?.message || "Thank you for your feedback!");
      setSubmitted(true);
      setInfo((prev) => ({ ...(prev || {}), existingReason: finalReason, alreadySubmitted: true }));
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFFDF2] px-4 py-12 text-[#0A0A0A]">
      <div className="mx-auto max-w-xl">
        <div className="mb-5">
          <Link
            to={`/track-order/${id}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0A0A0A] shadow-2xs transition hover:bg-slate-50"
          >
            <ArrowLeft size={15} />
            Back to Order Tracking
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-yellow-300/70 bg-white shadow-xl">
          <div className="border-b-4 border-[#FFD700] bg-[#0A0A0A] px-6 py-6 text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFD700] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#0A0A0A]">
              <MessageSquareHeart size={13} />
              Help Us Improve
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight">
              Cancellation Feedback
            </h1>
            {info?.orderId && (
              <p className="mt-1 text-sm text-gray-300">
                Order <span className="font-bold text-[#FFD700]">{info.orderId}</span>
                {info?.total ? ` • ₹${Number(info.total).toLocaleString("en-IN")}` : ""}
              </p>
            )}
          </div>

          <div className="p-6 sm:p-8">
            {loading ? (
              <div className="py-10 text-center text-sm font-semibold text-gray-500">
                Loading order details...
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                <div className="flex items-start gap-2.5">
                  <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
                  <div>
                    <p className="font-bold">Link Expired or Unauthorized</p>
                    <p className="mt-1 text-xs leading-relaxed text-red-700">{error}</p>
                    <Link
                      to="/login"
                      className="mt-3 inline-block rounded-lg bg-[#0A0A0A] px-4 py-2 text-xs font-bold text-[#FFD700]"
                    >
                      Sign In to Share Feedback
                    </Link>
                  </div>
                </div>
              </div>
            ) : submitted ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 size={28} />
                </div>
                <h2 className="mt-4 text-xl font-black text-[#0A0A0A]">
                  Thank You for Your Feedback!
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  Your response helps Team ZUSKO serve you better on your next laundry pickup.
                </p>
                {info?.existingReason && (
                  <div className="mt-4 rounded-2xl border border-yellow-200 bg-[#FFFDF0] px-4 py-3 text-xs font-semibold text-[#0A0A0A]">
                    Feedback shared: {info.existingReason}
                  </div>
                )}
                <div className="mt-6 flex justify-center gap-3">
                  <Link
                    to="/"
                    className="rounded-xl bg-[#0A0A0A] px-5 py-2.5 text-sm font-bold text-[#FFD700] transition hover:bg-gray-900"
                  >
                    Explore ZUSKO
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <p className="text-sm font-bold text-[#0A0A0A]">
                    We would genuinely appreciate it if you could share why you cancelled this order:
                  </p>
                  <div className="mt-3 grid gap-2.5">
                    {CANCELLATION_REASONS.map((option) => {
                      const active = selectedReason === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSelectedReason(option)}
                          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
                            active
                              ? "border-[#0A0A0A] bg-[#FFD700]/25 text-[#0A0A0A] shadow-xs"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white"
                          }`}
                        >
                          <span>{option}</span>
                          <span
                            className={`h-4 w-4 rounded-full border-2 ${
                              active
                                ? "border-[#0A0A0A] bg-[#0A0A0A]"
                                : "border-slate-300 bg-white"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cancel-feedback-note"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Additional Details (Optional)
                  </label>
                  <textarea
                    id="cancel-feedback-note"
                    rows={3}
                    value={customDetails}
                    onChange={(e) => setCustomDetails(e.target.value)}
                    placeholder="Share anything else that would help us improve our pickup, pricing, or service..."
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#0A0A0A] focus:ring-2 focus:ring-[#FFD700]/40"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-2xl bg-[#0A0A0A] py-3.5 text-sm font-black text-[#FFD700] shadow-md transition hover:bg-gray-900 disabled:opacity-50"
                >
                  {submitting ? "Submitting Feedback..." : "Submit Feedback"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
