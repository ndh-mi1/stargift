import { CheckoutPayload, CheckoutResponse, StarItem, StarDetail, CertificateData, OrderResponse, SkyMapItem } from "@/types";
import { supabase } from "./supabase";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetcher<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Mặc định gọi có chứa headers json nếu body dạng object
  const headers = new Headers(options?.headers);
  if (options?.body && typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Tự động gắn token nếu có session
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }

  const response = await fetch(url, { ...options, headers });
  
  if (!response.ok) {
    let errorDetail = "Unknown API Error";
    try {
      const errorData = await response.json();
      errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
    } catch {
      errorDetail = await response.text();
    }
    throw new ApiError(response.status, errorDetail);
  }

  return response.json();
}

export const api = {
  stars: {
    explore: (params?: { constellation?: string, color?: string, brightness?: string, limit?: number, include_sold?: boolean }) => {
      const searchParams = new URLSearchParams();
      if (params?.constellation) searchParams.set("constellation", params.constellation);
      if (params?.color) searchParams.set("color", params.color);
      if (params?.brightness) searchParams.set("brightness", params.brightness);
      if (params?.limit) searchParams.set("limit", params.limit.toString());
      if (params?.include_sold !== undefined) searchParams.set("include_sold", params.include_sold.toString());
      
      const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
      return fetcher<StarItem[]>(`/stars/explore${query}`);
    },
    getDetail: (id: number) => fetcher<StarDetail>(`/stars/${id}`),
    getSkyMapData: () => fetcher<SkyMapItem[]>("/stars/skymap/data"),
  },
  orders: {
    checkout: async (payload: CheckoutPayload, token?: string) => {
      const headers = new Headers();
      headers.set("Content-Type", "application/json");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return fetcher<CheckoutResponse>("/orders/checkout", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
    },
    getDetail: (orderId: string) => fetcher<OrderResponse>(`/orders/${orderId}`),
    getMyOrders: () => fetcher<OrderResponse[]>("/orders/my-orders"),
    updateName: async (orderId: string, custom_name: string) => {
      return fetcher<OrderResponse>(`/orders/${orderId}/name`, {
        method: "PATCH",
        body: JSON.stringify({ custom_name })
      });
    },
  },
  certificates: {
    getDetail: (code: string) => fetcher<CertificateData>(`/certificates/${code}`),
  },
  ai: {
    writeMessage: async (payload: { occasion: string, sender: string, recipient: string, tone: string, user_draft?: string }) => {
      const headers = new Headers();
      headers.set("Content-Type", "application/json");
      return fetcher<{ versions: string[] }>("/ai/write-message", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
    },
    giftConcierge: async (payload: { occasion: string, recipient: string, budget: string, vibe: string }) => {
      const headers = new Headers();
      headers.set("Content-Type", "application/json");
      return fetcher<{ constellation: string, theme_color: string, concept: string, explanation: string }>("/ai/gift-concierge", {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });
    }
  }
};
