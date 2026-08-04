"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { Crown, Diamond, Mail, Lock, User, ArrowRight, Loader2, Rocket } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";
import { Suspense } from "react";

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [redirectPath, setRedirectPath] = useState("/dashboard");

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const redirect = searchParams.get("redirect");
    if (redirect) {
      setRedirectPath(redirect);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user && !isAuthLoading) {
      router.push(redirectPath);
    }
  }, [user, isAuthLoading, router, redirectPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          throw new Error("Secret Keys do not match.");
        }
        
        // Mật khẩu mạnh: ít nhất 8 ký tự, có chữ HOA, chữ thường, số và ký tự đặc biệt
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!strongPasswordRegex.test(password)) {
          throw new Error("Secret Key must be at least 8 characters long and include uppercase, lowercase, number, and special character.");
        }

        const { error: signUpError, data } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signUpError) throw signUpError;
        
        if (data?.session) {
          router.push(redirectPath);
        } else {
          setSuccess("Account created! PLEASE CHECK YOUR EMAIL to verify your account before logging in.");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push(redirectPath);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        }
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "Failed to initialize Google Auth.");
      setGoogleLoading(false);
    }
  };

  if (isAuthLoading || user) {
    return (
      <div className="min-h-screen bg-space-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-space-950 relative flex flex-col overflow-hidden text-white pt-10">
      <div className="absolute inset-0">
        <Galaxy mouseInteraction={false} density={0.8} />
      </div>
      <div className="absolute inset-0 bg-space-950/70 backdrop-blur-sm"></div>

      <main className="relative z-10 flex-1 flex items-center pt-24 pb-24">
        <div className="max-w-7xl mx-auto px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            
            <div className="space-y-12 hidden lg:block">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold-500/30 bg-space-900/40">
                <span className="w-2 h-2 rounded-full bg-gold-500 animate-pulse shadow-[0_0_8px_#C9A84C]"></span>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold-400">Imperial Access</span>
              </div>

              <div className="space-y-8">
                <h1 className="font-heading text-5xl lg:text-7xl font-bold text-white leading-[1] tracking-tighter">
                  Give the Gift of <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-500 to-gold-300">The Stars.</span>
                </h1>
                <p className="text-lg text-gray-400 max-w-lg leading-relaxed italic font-accent">
                  Curate extraordinary moments. Secure a legacy of light for those who matter most in the vast expanse.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-10">
                <div className="flex items-start gap-4 group">
                  <Crown className="text-gold-500 w-8 h-8 transition-transform group-hover:scale-110 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-1.5">Celestial Curation</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">Bespoke gifting experiences crafted with artisan stellar precision.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 group">
                  <Diamond className="text-purple-400 w-8 h-8 transition-transform group-hover:scale-110 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-1.5">Noble Logistics</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">Interstellar delivery services ensuring your grace reaches any quadrant.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <div className="w-full max-w-md">
                <BorderGlow
                  className="glass-panel"
                  glowColor="40 80 80"
                  backgroundColor="rgba(5, 11, 24, 0.4)"
                  borderRadius={24}
                >
                  <div className="p-10 relative overflow-hidden">
                    <div className="text-center mb-10 relative z-10">
                      <h2 className="font-heading text-3xl font-bold text-white tracking-tight">
                        {mode === "signin" ? "Initialize Sequence" : "Establish Identity"}
                      </h2>
                      <p className="text-gray-400 text-[10px] uppercase tracking-[0.4em] mt-3 font-semibold">
                        {mode === "signin" ? "Verify Credentials to Proceed" : "Join the Elite Benefactors"}
                      </p>
                    </div>

                    <div className="relative z-10">
                      {/* Custom Form */}
                      <form onSubmit={handleSubmit} className="space-y-6">
                        {mode === "signup" && (
                          <div className="space-y-2 group">
                            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400 ml-1">Codename</label>
                            <div className="relative">
                              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-gold-400 transition-colors" />
                              <input 
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                                placeholder="E.g. Star Explorer"
                                className="w-full h-12 pl-12 pr-4 bg-white/[0.03] border border-white/10 rounded-xl text-sm focus:border-gold-500 focus:bg-gold-500/[0.02] focus:ring-1 focus:ring-gold-500 outline-none transition-all placeholder:text-gray-600"
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-2 group">
                          <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400 ml-1">Frequency (Email)</label>
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-gold-400 transition-colors" />
                            <input 
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              required
                              placeholder="benefactor@stargift.com"
                              className="w-full h-12 pl-12 pr-4 bg-white/[0.03] border border-white/10 rounded-xl text-sm focus:border-gold-500 focus:bg-gold-500/[0.02] focus:ring-1 focus:ring-gold-500 outline-none transition-all placeholder:text-gray-600"
                            />
                          </div>
                        </div>

                        <div className="space-y-2 group">
                          <div className="flex justify-between items-center ml-1">
                            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400">Secret Key</label>
                            {mode === "signin" && (
                              <button type="button" className="text-[9px] font-bold uppercase tracking-widest text-gray-500 hover:text-gold-300 transition-colors">
                                Reset
                              </button>
                            )}
                          </div>
                          <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-gold-400 transition-colors" />
                            <input 
                              type="password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              required
                              placeholder="••••••••"
                              className="w-full h-12 pl-12 pr-4 bg-white/[0.03] border border-white/10 rounded-xl text-sm focus:border-gold-500 focus:bg-gold-500/[0.02] focus:ring-1 focus:ring-gold-500 outline-none transition-all placeholder:text-gray-600"
                            />
                          </div>
                        </div>

                        {mode === "signup" && (
                          <div className="space-y-2 group">
                            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400 ml-1">Confirm Secret Key</label>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-gold-400 transition-colors" />
                              <input 
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                className="w-full h-12 pl-12 pr-4 bg-white/[0.03] border border-white/10 rounded-xl text-sm focus:border-gold-500 focus:bg-gold-500/[0.02] focus:ring-1 focus:ring-gold-500 outline-none transition-all placeholder:text-gray-600"
                              />
                            </div>
                          </div>
                        )}

                        {error && (
                          <div className="text-red-400 text-xs text-center font-medium bg-red-400/10 p-3 rounded-lg border border-red-400/20">
                            {error}
                          </div>
                        )}
                        
                        {success && (
                          <div className="text-emerald-400 text-xs text-center font-medium bg-emerald-400/10 p-3 rounded-lg border border-emerald-400/20">
                            {success}
                          </div>
                        )}

                        <button 
                          type="submit" 
                          disabled={loading}
                          className="w-full h-12 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 hover:shadow-[0_0_20px_rgba(201,168,76,0.3)] transition-all hover:scale-[1.02] disabled:opacity-70 disabled:pointer-events-none disabled:transform-none"
                        >
                          {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <>
                              {mode === "signin" ? "Initialize" : "Register Access"}
                              {mode === "signin" ? <ArrowRight className="w-4 h-4" /> : <Rocket className="w-4 h-4" />}
                            </>
                          )}
                        </button>
                      </form>

                      {/* Divider */}
                      <div className="relative mt-8 mb-6 flex items-center justify-center">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-white/10"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                          <span className="bg-[#0b101c] px-4 text-gray-500 font-medium uppercase tracking-widest text-[9px]">Or access via</span>
                        </div>
                      </div>

                      {/* Google Button */}
                      <button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={loading || googleLoading}
                        className="w-full h-12 rounded-xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:pointer-events-none"
                      >
                        {googleLoading ? (
                          <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                        ) : (
                          <>
                            <FcGoogle className="w-5 h-5" />
                            <span className="text-[11px] font-bold text-gray-300 uppercase tracking-widest">Google Credentials</span>
                          </>
                        )}
                      </button>

                      {/* Toggle Mode */}
                      <div className="mt-8 pt-8 border-t border-white/5 text-center">
                        <p className="text-[11px] text-gray-400 font-medium">
                          {mode === "signin" ? "First time navigating the stars?" : "Already part of the dynasty?"}
                          <button 
                            onClick={() => {
                              setMode(mode === "signin" ? "signup" : "signin");
                              setError(null);
                              setSuccess(null);
                            }}
                            className="ml-2 text-gold-400 hover:text-gold-300 font-bold uppercase tracking-widest text-[10px] underline decoration-gold-500/30 underline-offset-4"
                          >
                            {mode === "signin" ? "Create Account" : "Sign In"}
                          </button>
                        </p>
                      </div>

                    </div>
                  </div>
                </BorderGlow>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-space-950 flex items-center justify-center"><div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div></div>}>
      <AuthContent />
    </Suspense>
  );
}
