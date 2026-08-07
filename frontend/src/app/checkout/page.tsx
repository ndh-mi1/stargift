"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { api } from "@/lib/api";
import { StarDetail, ThemeName } from "@/types";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Galaxy from "@/components/Galaxy";
import { AICelestialLetter } from "@/components/checkout/AICelestialLetter";

function CheckoutForm() {
  const searchParams = useSearchParams();
  const starId = searchParams.get("star_id");
  const router = useRouter();

  const [customName, setCustomName] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState<ThemeName>("gold");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const [aiContext, setAiContext] = useState<{ occasion: string, tone: string } | undefined>(undefined);
  const [aiMessageVersion, setAiMessageVersion] = useState<number>(0);

  const { data: star, isLoading, error } = useSWR<StarDetail>(
    starId ? ["starDetail", starId] : null,
    () => api.stars.getDetail(parseInt(starId!))
  );
  
  const { user, isLoading: authLoading } = useAuth();

  if (authLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>;
  }

  if (!user) {
    // If not logged in, they shouldn't be here. The redirect should have happened in StarDetailPage.
    // But as a fallback:
    if (typeof window !== "undefined") {
      window.location.href = `/auth?redirect=/checkout?star_id=${starId}`;
    }
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>;
  }

  if (!starId) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-400 mb-4">No star selected for checkout.</p>
        <Link href="/explore" className="text-gold-400 underline">Back to Explore</Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>;
  }

  if (error || !star) {
    return <div className="p-8 text-center text-red-400">Failed to load star details.</div>;
  }

  if (star.status !== "AVAILABLE") {
    return (
      <div className="p-8 text-center">
        <p className="text-red-400 mb-4">This star is no longer available.</p>
        <Link href="/explore" className="text-gold-400 underline">Find another star</Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const response = await api.orders.checkout({
        star_id: star.id,
        custom_name: customName,
        recipient_name: recipientName,
        sender_name: senderName,
        message: message || undefined,
        theme_name: theme,
        ai_context: aiContext,
        ai_message_version: aiMessageVersion
      });
      
      // Redirect to Stripe Checkout
      window.location.href = response.checkout_url;
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong during checkout.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
      {/* Left: Form */}
      <div>
        <div className="mb-8">
          <h1 className="font-heading text-3xl text-white mb-2">Personalize Your Gift</h1>
          <p className="text-gray-400">Make this star truly yours by adding a custom name and message.</p>
        </div>

        {errorMsg && (
          <div className="p-4 mb-6 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg">
            {errorMsg}
            {errorMsg.includes("401") && <p className="mt-2 text-sm">Authentication is required (Sprint 3 feature).</p>}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="glass-panel p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Name the Star *</label>
              <input 
                required maxLength={100}
                value={customName} onChange={e => setCustomName(e.target.value)}
                placeholder="e.g. Orion's Dream"
                className="w-full bg-space-950 border border-white/10 rounded-md px-4 py-3 text-white focus:outline-none focus:border-gold-500 transition-colors"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">To (Recipient) *</label>
                <input 
                  required maxLength={100}
                  value={recipientName} onChange={e => setRecipientName(e.target.value)}
                  placeholder="e.g. Emma"
                  className="w-full bg-space-950 border border-white/10 rounded-md px-4 py-3 text-white focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">From (Sender) *</label>
                <input 
                  required maxLength={100}
                  value={senderName} onChange={e => setSenderName(e.target.value)}
                  placeholder="e.g. John"
                  className="w-full bg-space-950 border border-white/10 rounded-md px-4 py-3 text-white focus:outline-none focus:border-gold-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Personal Message (Optional)</label>
              <textarea 
                maxLength={500} rows={3}
                value={message} onChange={e => setMessage(e.target.value)}
                placeholder="Write a heartfelt message..."
                className="w-full bg-space-950 border border-white/10 rounded-md px-4 py-3 text-white focus:outline-none focus:border-gold-500 transition-colors resize-none"
              />
              <AICelestialLetter
                sender={senderName}
                recipient={recipientName}
                messageDraft={message}
                onApplyMessage={(newMsg) => setMessage(newMsg)}
                onContextChange={(ctx) => {
                  setAiContext({ occasion: ctx.occasion, tone: ctx.tone });
                  setAiMessageVersion(ctx.version);
                }}
              />
            </div>
          </div>

          <div className="glass-panel p-6">
            <label className="block text-sm font-medium text-gray-300 mb-4">Certificate Theme *</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(["premium", "gold", "purple", "blue"] as ThemeName[]).map(t => (
                <button
                  key={t} type="button"
                  onClick={() => setTheme(t)}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    theme === t 
                      ? "bg-white/10 border-gold-500 shadow-[0_0_15px_rgba(201,168,76,0.2)]" 
                      : "bg-space-950 border-white/10 hover:border-white/30 text-gray-400"
                  }`}
                >
                  <div className={`w-8 h-8 mx-auto rounded-full mb-2 ${
                    t === 'premium' ? 'bg-gradient-to-br from-[#1c1712] to-[#2c2014] border border-gold-500' :
                    t === 'gold' ? 'bg-gradient-to-br from-yellow-300 to-yellow-600' :
                    t === 'purple' ? 'bg-gradient-to-br from-purple-400 to-purple-800' :
                    'bg-gradient-to-br from-cyan-300 to-blue-600'
                  }`}></div>
                  <span className={`text-xs uppercase font-bold tracking-wider ${theme === t ? 'text-white' : ''}`}>
                    {t}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold rounded-lg flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(201,168,76,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
            ) : (
              `Proceed to Payment - ${star.base_price.toLocaleString()} VND`
            )}
          </button>
        </form>
      </div>

      {/* Right: Order Summary */}
      <div>
        <div className="sticky top-24">
          <div className="glass-panel p-6 border-gold-500/20 shadow-[0_0_30px_rgba(201,168,76,0.05)]">
            <h2 className="font-heading text-xl text-gold-300 border-b border-white/10 pb-4 mb-4">Order Summary</h2>
            
            <div className="space-y-4 text-sm text-gray-300 border-b border-white/10 pb-6 mb-6">
              <div className="flex justify-between">
                <span>Star Designation</span>
                <span className="text-white font-mono">HIP {star.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Constellation</span>
                <span className="text-white">{star.constellation || "Unknown"}</span>
              </div>
              <div className="flex justify-between">
                <span>Coordinates</span>
                <span className="text-white font-mono text-xs">{star.ra.toFixed(2)}, {star.dec.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-3 text-sm text-gray-400 mb-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span>Luxury PDF Certificate</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span>Entry in STARGIFT Registry</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span>Interactive 3D Star Map Access</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-lg text-white">Total</span>
              <span className="text-3xl font-bold text-gold-400">{star.base_price.toLocaleString()} VND</span>
            </div>
          </div>
          
          <div className="mt-6 text-center text-xs text-gray-500">
            <p>Payments are processed securely via VietQR (PayOS).</p>
            <p>Star naming is symbolic and not recognized by the IAU.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-space-950 relative overflow-hidden pt-24 pb-12 px-4">
      <div className="absolute inset-0 z-0">
        <Galaxy mouseInteraction={false} density={0.8} />
      </div>
      <div className="absolute inset-0 bg-space-950/70 backdrop-blur-sm z-0"></div>
      
      <div className="relative z-10">
        <Suspense fallback={<div className="flex justify-center p-20"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>}>
          <CheckoutForm />
        </Suspense>
      </div>
    </div>
  );
}
