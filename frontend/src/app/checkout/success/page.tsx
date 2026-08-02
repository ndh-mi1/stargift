"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, ArrowRight, Loader2, Download, RefreshCw, AlertCircle, Star } from "lucide-react";
import useSWR from "swr";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import BorderGlow from "@/components/BorderGlow";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const { user } = useAuth();
  const [showStars, setShowStars] = useState(false);

  const { data: order } = useSWR(
    orderId && user ? ["order", orderId] : null,
    () => api.orders.getDetail(orderId!),
    { refreshInterval: 5000 }
  );

  const isSuccess = order?.status === "PAID" || order?.status === "COMPLETED";

  useEffect(() => {
    if (isSuccess) {
      setTimeout(() => setShowStars(true), 300);
    }
  }, [isSuccess]);

  return (
    <div className="relative">
      {/* Floating star burst animation on success */}
      {showStars && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(12)].map((_, i) => (
            <span
              key={i}
              className="absolute text-gold-400 star-pop"
              style={{
                left: `${10 + Math.random() * 80}%`,
                top: `${10 + Math.random() * 80}%`,
                fontSize: `${0.8 + Math.random() * 1.2}rem`,
                animationDelay: `${i * 0.08}s`,
                opacity: 0,
              }}
            >✦</span>
          ))}
        </div>
      )}

      <div className="glass-panel p-10 max-w-lg mx-auto text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-300 via-gold-500 to-gold-700"></div>

        {isSuccess ? (
          <div className="w-20 h-20 mx-auto bg-green-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(74,222,128,0.3)]">
            <CheckCircle className="w-10 h-10 text-green-400" />
          </div>
        ) : order?.status === "FAILED" ? (
          <div className="w-20 h-20 mx-auto bg-red-500/10 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10 text-red-400" />
          </div>
        ) : (
          <div className="w-20 h-20 mx-auto bg-gold-500/10 rounded-full flex items-center justify-center mb-6">
            <RefreshCw className="w-10 h-10 text-gold-400 animate-spin" />
          </div>
        )}

        <h1 className="font-heading text-3xl text-gold-300 mb-4">
          {isSuccess ? "Payment Successful!" : order?.status === "FAILED" ? "Payment Failed" : "Processing Payment..."}
        </h1>

        <p className="text-gray-300 mb-6">
          {isSuccess
            ? "Your star has been officially named and registered in the STARGIFT universe."
            : order?.status === "FAILED"
            ? "There was an issue processing your payment. Please try again or contact support."
            : "We are waiting for confirmation from Stripe. This usually takes a few seconds..."}
        </p>

        <div className="bg-space-950 p-4 rounded-lg border border-white/10 mb-6 text-sm">
          <p className="text-gray-400 mb-1">Order ID:</p>
          <p className="text-white font-mono">{orderId || "Pending..."}</p>
          {order && (
            <>
              <p className="text-gray-400 mb-1 mt-3">Star ID:</p>
              <p className="text-white font-mono">HIP {order.star_id}</p>
              <p className="text-gray-400 mb-1 mt-3">Custom Name:</p>
              <p className="text-white font-bold font-heading text-lg">{order.custom_name}</p>
            </>
          )}
        </div>

        {order?.certificate_code && (
          <div className="mb-4">
            <a
              href={`/api/v1/certificates/${order.certificate_code}/download`}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/5 text-white/70 hover:text-white border border-white/10 hover:border-white/30 font-medium rounded-lg transition-all text-sm"
            >
              <Download className="w-4 h-4" />
              Download PDF Certificate
            </a>
          </div>
        )}

        {isSuccess && !order?.certificate_code && (
          <p className="text-sm text-gold-400/80 italic mb-6 animate-pulse">
            Generating your star&apos;s data and certificate... Please wait a few seconds.
          </p>
        )}

        <div className="space-y-3 mt-6">
          {order?.certificate_code ? (
            <BorderGlow borderRadius={8} glowColor="40 80% 60%" glowIntensity={2.0}>
              <Link
                href={`/unboxing/${order.certificate_code}`}
                className="relative w-full py-5 bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold tracking-[0.15em] uppercase rounded-lg flex items-center justify-center gap-3 overflow-hidden group"
              >
                <span className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100 transition-opacity"></span>
                <Star className="w-5 h-5 relative z-10" />
                <span className="relative z-10">Begin Unboxing Experience</span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
              </Link>
            </BorderGlow>
          ) : (
            <Link
              href="/dashboard"
              className="w-full py-4 bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold rounded-lg flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(201,168,76,0.5)] transition-all"
            >
              Go to My Dashboard <ArrowRight className="w-5 h-5" />
            </Link>
          )}

          <Link
            href="/explore"
            className="w-full py-3 bg-transparent text-gray-400 font-medium rounded-lg flex items-center justify-center hover:text-white transition-colors text-sm"
          >
            Explore More Stars
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-space-950 pt-32 px-4 flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gold-900/10 via-space-950 to-space-950"></div>
      <div className="relative z-10 w-full">
        <Suspense fallback={<div className="flex justify-center p-20"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>}>
          <SuccessContent />
        </Suspense>
      </div>
    </div>
  );
}
