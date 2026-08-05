"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Loader2, Download, Star, ExternalLink, ShieldCheck, Edit2, X } from "lucide-react";
import Link from "next/link";
import BorderGlow from "@/components/BorderGlow";
import ShareButton from "@/components/ui/ShareButton";
import Galaxy from "@/components/Galaxy";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  
  const [renameModal, setRenameModal] = useState({
    isOpen: false,
    orderId: "",
    currentName: "",
    newName: "",
  });

  const { data: orders, isLoading: ordersLoading, mutate } = useSWR(
    user ? "myOrders" : null,
    api.orders.getMyOrders
  );

  const handleEditName = (orderId: string, currentName: string) => {
    setRenameModal({
      isOpen: true,
      orderId,
      currentName,
      newName: currentName,
    });
  };

  const submitRename = async (e: React.FormEvent) => {
    e.preventDefault();
    const { orderId, currentName, newName } = renameModal;
    
    if (!newName || newName.trim() === "" || newName === currentName) {
      setRenameModal(prev => ({ ...prev, isOpen: false }));
      return;
    }
    
    try {
      setUpdatingId(orderId);
      setRenameModal(prev => ({ ...prev, isOpen: false }));
      await api.orders.updateName(orderId, newName.trim());
      mutate();
      alert("Star name updated successfully! Please note it may take a few minutes for the new certificate PDF to be generated.");
    } catch (e: any) {
      alert("Failed to update name: " + (e.message || e));
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth?redirect=/dashboard");
    }
  }, [user, authLoading, router]);

  if (authLoading || (user && ordersLoading)) {
    return (
      <div className="min-h-screen pt-32 bg-space-950 flex justify-center items-center">
        <Loader2 className="w-12 h-12 text-gold-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirecting
  }

  const successOrders = orders?.filter(o => o.status === "PAID" || o.status === "COMPLETED") || [];
  const pendingOrders = orders?.filter(o => o.status === "PENDING") || [];

  return (
    <div className="min-h-screen bg-space-950 relative overflow-hidden pt-24 pb-12">
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <Galaxy mouseInteraction={false} density={0.5} />
      </div>
      
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <header className="mb-12">
          <h1 className="font-heading text-4xl md:text-5xl text-gold-300 mb-2">My Stars</h1>
          <p className="text-gray-400 text-lg">Your personal collection of named stars in the universe.</p>
        </header>

        {orders?.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl border border-white/5">
            <Star className="w-16 h-16 text-gray-600 mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-heading text-white mb-2">Your sky is empty</h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              You haven't claimed any stars yet. Find your perfect star and leave your mark on the cosmos.
            </p>
            <Link 
              href="/explore"
              className="px-8 py-3 bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold rounded hover:shadow-[0_0_20px_rgba(201,168,76,0.5)] transition-all inline-block"
            >
              Explore the Galaxy
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* Named Stars */}
            {successOrders.length > 0 && (
              <section>
                <h2 className="text-2xl font-heading text-white mb-6 border-b border-white/10 pb-2">Registered Stars</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {successOrders.map(order => (
                    <BorderGlow
                      key={order.id}
                      className="glass-panel h-full flex flex-col"
                      glowColor="201 168 76"
                      borderRadius={16}
                    >
                      <div className="p-6 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border border-gold-500/30 text-gold-300 bg-gold-500/10 mb-2">
                              <ShieldCheck className="w-3 h-3" />
                              Official
                            </div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-2xl font-heading text-white">{order.custom_name}</h3>
                              <button 
                                onClick={() => handleEditName(order.id, order.custom_name)}
                                disabled={updatingId === order.id}
                                className="text-gray-500 hover:text-gold-400 transition-colors disabled:opacity-50"
                                title="Edit Star Name"
                              >
                                {updatingId === order.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Edit2 className="w-4 h-4" />}
                              </button>
                            </div>
                            <p className="text-gold-400 text-sm font-mono mt-1">HIP {order.star_id}</p>
                          </div>
                          
                          {/* Share Button */}
                          <ShareButton 
                            url={`${typeof window !== 'undefined' ? window.location.origin : ''}/certificate/${order.certificate_code}`}
                            title={`I just named a star: ${order.custom_name}! Check out my official STARGIFT certificate.`}
                          />
                        </div>
                        
                        <div className="space-y-2 mt-4 mb-6 flex-grow text-sm text-gray-300">
                          <p><span className="text-gray-500">For:</span> {order.recipient_name}</p>
                          <p><span className="text-gray-500">From:</span> {order.sender_name}</p>
                          <p><span className="text-gray-500">Date:</span> {new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                        
                        {order.certificate_code ? (
                          <div className="flex flex-col gap-2 mt-auto">
                            <Link
                              href={`/unboxing/${order.certificate_code}`}
                              className="w-full py-2.5 bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold rounded flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(201,168,76,0.5)] transition-all"
                            >
                              <Star className="w-4 h-4" />
                              Replay 3D Unboxing
                            </Link>
                            <div className="grid grid-cols-2 gap-2 mt-1">
                              <Link
                                href={`/dashboard/star/${order.certificate_code}`}
                                className="w-full py-2 bg-space-800 text-white hover:bg-space-700 hover:text-gold-300 border border-white/5 hover:border-gold-500/30 text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <Star className="w-3.5 h-3.5" />
                                View in Sky
                              </Link>
                              <Link
                                href={`/certificate/${order.certificate_code}`}
                                className="w-full py-2 bg-space-800 text-white hover:bg-space-700 hover:text-gold-300 border border-white/5 hover:border-gold-500/30 text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                Certificate
                              </Link>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-auto py-2.5 text-center text-sm text-gold-400/70 italic border border-dashed border-gold-500/30 rounded">
                            Generating Certificate...
                          </div>
                        )}
                      </div>
                    </BorderGlow>
                  ))}
                </div>
              </section>
            )}

            {/* Pending Orders */}
            {pendingOrders.length > 0 && (
              <section>
                <h2 className="text-2xl font-heading text-gray-400 mb-6 border-b border-white/5 pb-2">Pending Orders</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pendingOrders.map(order => (
                    <div key={order.id} className="p-6 bg-space-900 border border-white/5 rounded-xl opacity-70">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-xs font-bold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full mb-2 inline-block">
                            Payment Pending
                          </span>
                          <h3 className="text-xl font-heading text-gray-300">{order.custom_name}</h3>
                          <p className="text-gray-500 text-sm font-mono mt-1">HIP {order.star_id}</p>
                        </div>
                      </div>
                      <Link
                        href={`/checkout?star_id=${order.star_id}`}
                        className="w-full mt-4 py-2 bg-white/5 text-white hover:bg-white/10 text-sm font-bold rounded flex items-center justify-center transition-colors"
                      >
                        Complete Payment
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Rename Star Modal */}
      {renameModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-space-900 border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl relative">
            <button 
              onClick={() => setRenameModal(prev => ({ ...prev, isOpen: false }))}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-heading text-white mb-2">Rename Your Star</h2>
            <p className="text-gray-400 text-sm mb-6">Update the custom name of your official star registry.</p>
            
            <form onSubmit={submitRename}>
              <div className="mb-6">
                <label className="block text-xs font-bold text-gold-400 uppercase tracking-widest mb-2">
                  New Star Name
                </label>
                <input 
                  type="text" 
                  value={renameModal.newName}
                  onChange={(e) => setRenameModal(prev => ({ ...prev, newName: e.target.value }))}
                  className="w-full bg-space-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-gold-500/50 transition-colors"
                  placeholder="Enter star name"
                  autoFocus
                  maxLength={50}
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button 
                  type="button"
                  onClick={() => setRenameModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-5 py-2.5 rounded-lg text-white hover:bg-white/5 transition-colors text-sm font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!renameModal.newName.trim() || renameModal.newName === renameModal.currentName}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold text-sm hover:shadow-[0_0_15px_rgba(201,168,76,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Name
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
