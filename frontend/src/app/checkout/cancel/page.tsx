"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";

function CancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <div className="glass-panel p-10 max-w-lg mx-auto text-center relative overflow-hidden border-red-500/20">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-400 via-red-500 to-red-700"></div>
      
      <div className="w-20 h-20 mx-auto bg-red-500/10 rounded-full flex items-center justify-center mb-6">
        <AlertCircle className="w-10 h-10 text-red-400" />
      </div>
      
      <h1 className="font-heading text-3xl text-red-400 mb-4">Payment Cancelled</h1>
      
      <p className="text-gray-300 mb-6">
        Your payment process was interrupted. The star is still reserved for you for a short time. 
      </p>
      
      <div className="bg-space-950 p-4 rounded-lg border border-white/10 mb-8 text-sm">
        <p className="text-gray-400 mb-1">Order ID:</p>
        <p className="text-white font-mono">{orderId || "Unknown"}</p>
      </div>

      <div className="space-y-4">
        <Link 
          href="/dashboard"
          className="w-full py-4 bg-white/10 text-white font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
        >
           View Your Orders
        </Link>
        <Link 
          href="/explore"
          className="w-full py-3 bg-transparent text-gray-400 font-medium rounded-lg flex items-center justify-center hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Explore
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen bg-space-950 pt-32 px-4 flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center bg-blend-overlay">
      <Suspense fallback={<div className="flex justify-center p-20"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>}>
        <CancelContent />
      </Suspense>
    </div>
  );
}
