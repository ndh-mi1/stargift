"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    // If the user is successfully loaded by Supabase from the URL fragment, redirect them
    if (user && !isLoading) {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-space-950 flex flex-col items-center justify-center text-white">
      <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-sm text-gray-400 uppercase tracking-widest font-bold">Verifying Credentials...</p>
    </div>
  );
}
