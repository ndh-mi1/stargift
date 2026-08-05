export type StarColor = "blue" | "white" | "yellow" | "orange" | "red";
export type Brightness = "very_bright" | "bright" | "medium" | "dim";
export type ThemeName = "premium" | "gold" | "purple" | "blue";
export type StarStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export interface StarItem {
  id: number;
  ra: number;
  dec: number;
  magnitude: number | null;
  color_index: number | null;
  constellation: string | null;
  base_price: number;
  color: StarColor;
  brightness: Brightness;
  status: StarStatus;
}

export interface SkyMapItem {
  id: number;
  ra: number;
  dec: number;
  magnitude: number | null;
  color_index: number | null;
  status: string;
  custom_name: string | null;
}

export interface StarDetail extends StarItem {
  status: StarStatus;
}

export interface CheckoutPayload {
  star_id: number;
  custom_name: string;
  recipient_name: string;
  sender_name: string;
  message?: string;
  theme_name: ThemeName;
  ai_context?: Record<string, any>;
  ai_message_version?: number;
}

export interface CheckoutResponse {
  order_id: string;
  checkout_url: string;
}

export interface CertificateData {
  cert_code: string;
  star_id: number;
  star_name: string;
  recipient_name: string;
  sender_name: string;
  constellation: string | null;
  ra: number;
  dec: number;
  magnitude: number | null;
  star_color: StarColor;
  theme_name: ThemeName;
  pdf_url: string;
  issued_at: string;
}

export interface OrderResponse {
  id: string;
  star_id: number;
  custom_name: string;
  recipient_name: string;
  sender_name: string;
  message: string | null;
  total_amount: number;
  status: string;
  theme_name: string;
  certificate_code: string | null;
  created_at: string;
}
