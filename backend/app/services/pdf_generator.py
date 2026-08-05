import io
import uuid
from datetime import datetime, timezone
from pathlib import Path

from reportlab.pdfgen import canvas as rl_canvas
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from sqlalchemy.orm import Session

from app.core.config import settings

ASSETS_DIR = Path(__file__).parent.parent / "assets"

# Đăng ký Fonts
try:
    pdfmetrics.registerFont(TTFont('Cinzel-Bold', str(ASSETS_DIR / 'fonts' / 'Cinzel-Bold.ttf')))
    pdfmetrics.registerFont(TTFont('JimNightshade-Regular', str(ASSETS_DIR / 'fonts' / 'JimNightshade-Regular.ttf')))
    pdfmetrics.registerFont(TTFont('CormorantGaramond-Regular', str(ASSETS_DIR / 'fonts' / 'CormorantGaramond-Regular.ttf')))
    pdfmetrics.registerFont(TTFont('CormorantGaramond-SemiBold', str(ASSETS_DIR / 'fonts' / 'CormorantGaramond-SemiBold.ttf')))
    pdfmetrics.registerFont(TTFont('CormorantGaramond-Italic', str(ASSETS_DIR / 'fonts' / 'CormorantGaramond-Italic.ttf')))
except Exception as e:
    print(f"Warning: Fonts not found: {e}")

PAGE_W = 2752
PAGE_H = 1536

# Tọa độ User cung cấp
SAFE_LEFT, SAFE_TOP_PX = 504, 365
safe_right, SAFE_BOTTOM_PX = 2086, 1134
QR_LEFT, QR_TOP_PX = 2193, 1002
QR_RIGHT, QR_BOTTOM_PX = 2507, 1316


THEMES = {
    "gold": {
        "template": ASSETS_DIR / "template_gold.jpg",
        "colors": {
            "title": (0.3, 0.15, 0.0),       
            "subtitle": (0.4, 0.25, 0.1),
            "star_name": (0.7, 0.5, 0.1),   
            "body": (0.3, 0.2, 0.1),
            "quote": (0.45, 0.35, 0.15),
            "footer": (0.5, 0.4, 0.2)
        }
    },
    "purple": {
        "template": ASSETS_DIR / "template_purple.jpg",
        "colors": {
            "title": (0.3, 0.1, 0.4),
            "subtitle": (0.4, 0.2, 0.5),
            "star_name": (0.5, 0.2, 0.7),
            "body": (0.2, 0.1, 0.3),
            "quote": (0.35, 0.2, 0.45),
            "footer": (0.4, 0.2, 0.5)
        }
    },
    "blue": {
        "template": ASSETS_DIR / "template_blue.jpg",
        "colors": {
            "title": (0.05, 0.2, 0.4),
            "subtitle": (0.1, 0.3, 0.5),
            "star_name": (0.1, 0.4, 0.7),
            "body": (0.05, 0.15, 0.3),
            "quote": (0.1, 0.25, 0.45),
            "footer": (0.2, 0.3, 0.5)
        }
    },
    "premium": {
        "template": ASSETS_DIR / "template_premium.jpg",
        "colors": {
            "title": (0.2, 0.1, 0.05),       
            "subtitle": (0.3, 0.2, 0.1),
            "star_name": (0.5, 0.4, 0.2),   
            "body": (0.2, 0.15, 0.1),
            "quote": (0.35, 0.25, 0.15),
            "footer": (0.4, 0.3, 0.2)
        }
    }
}

def _hex_from_rgb(color_tuple):
    r, g, b = color_tuple
    return f"#{int(r*255):02x}{int(g*255):02x}{int(b*255):02x}"

def _draw_text(c, center_x, y_offset, size, text, color, font="EBGaramond-Regular", align="center", x_override=None, char_space=0, scale=1.0):
    size = int(size * scale)
    if not text: return
    r, g, b = color
    c.setFillColorRGB(r, g, b)
    c.setFont(font, size)
    if char_space:
        c._code.append(f'{char_space} Tc')
    
    x = x_override if x_override is not None else center_x
    y = y_offset
    
    if align == "center":
        c.drawCentredString(x, y, text)
    elif align == "left":
        c.drawString(x, y, text)
    elif align == "right":
        c.drawRightString(x, y, text)
        
    if char_space:
        c._code.append('0 Tc')

def _draw_paragraph(c, center_x, y_offset, text, font, size, color, width, line_height_mult=1.5, scale=1.0):
    size = int(size * scale)
    hex_color = _hex_from_rgb(color)
    style = ParagraphStyle(
        name='BodyStyle',
        fontName=font,
        fontSize=size,
        leading=size * line_height_mult,
        alignment=TA_CENTER,
        textColor=hex_color
    )
    p = Paragraph(text, style)
    p_w, p_h = p.wrap(width, 1000)
    p.drawOn(c, center_x - (p_w / 2), y_offset - p_h)
    return p_h

def build_certificate_pdf(
    *,
    theme_name: str,
    star_name: str,
    giftee_name: str,
    recipient_name: str,
    ra: float,
    dec: float,
    constellation: str,
    cert_code: str,
    message: str,
    frontend_url: str,
) -> bytes:
    
    cfg = THEMES.get(theme_name, THEMES["gold"])
    if not cfg["template"].exists():
        raise FileNotFoundError(f"Template không tìm thấy tại {cfg['template']}")

    buf = io.BytesIO()
    c = rl_canvas.Canvas(buf, pagesize=(PAGE_W, PAGE_H))
    c.drawImage(str(cfg["template"]), 0, 0, width=PAGE_W, height=PAGE_H, preserveAspectRatio=False)
    c_colors = cfg["colors"]
    
    scale = 1.0
    safe_left, safe_top_px = 504, 365
    safe_right, safe_bottom_px = 2086, 1134
    qr_left, qr_top_px = 2193, 1002
    qr_right, qr_bottom_px = 2507, 1316

    if theme_name == "premium":
        scale = 1.25
        safe_left = (PAGE_W - (2086 - 504)) / 2
        safe_right = safe_left + (2086 - 504)
        qr_left = 2200
        qr_right = 2500

    center_x = safe_left + (safe_right - safe_left) / 2
    safe_start_y = PAGE_H - safe_top_px
    safe_end_y = PAGE_H - safe_bottom_px
    safe_width = safe_right - safe_left
    qr_x = qr_left
    qr_y = PAGE_H - qr_bottom_px
    qr_size = qr_right - qr_left

    # === LAYOUT SPACING (Top to Bottom) ===
    
    # 1. Title
    y_title = safe_start_y - 45
    _draw_text(c, center_x, y_title, 65, "CERTIFICATE OF STAR NAMING", c_colors["title"], font="Cinzel-Bold", char_space=3, scale=scale)
    
    # 2. Presented To
    y_presented = y_title - 60
    _draw_text(c, center_x, y_presented, 22, "PRESENTED TO", c_colors["subtitle"], font="Cinzel-Bold", char_space=1, scale=scale)
    
    # 3. Recipient
    y_recipient = y_presented - 50
    _draw_text(c, center_x, y_recipient, 48, recipient_name.upper() if recipient_name else "ANONYMOUS", c_colors["title"], font="CormorantGaramond-SemiBold", scale=scale)
    
    # 4. Body Paragraph
    y_body_top = y_recipient - 35
    body_text = "This star has been symbolically dedicated and permanently recorded<br/>in the STARGIFT Registry under the chosen name"
    p_h = _draw_paragraph(c, center_x, y_body_top, body_text, "CormorantGaramond-Regular", 26, c_colors["body"], safe_width * 0.85, line_height_mult=1.3, scale=scale)
    
    # 5. Star Name
    y_star_name = y_body_top - p_h - 70
    _draw_text(c, center_x, y_star_name, 90, star_name.title(), c_colors["star_name"], font="JimNightshade-Regular", char_space=0, scale=scale)
    
    # 6. Dedication
    y_dedicated_label = y_star_name - 55
    _draw_text(c, center_x, y_dedicated_label, 24, "Dedicated with Love by", c_colors["subtitle"], font="CormorantGaramond-Italic", scale=scale)
    
    y_sender = y_dedicated_label - 40
    _draw_text(c, center_x, y_sender, 36, giftee_name, c_colors["title"], font="CormorantGaramond-Regular", scale=scale)
    
    # 7. Astronomical Information (3 columns)
    y_astro_top = y_sender - 65
    col_spacing = 350
    # Left Column
    _draw_text(c, center_x, y_astro_top, 18, "RIGHT ASCENSION", c_colors["subtitle"], font="Cinzel-Bold", char_space=1, x_override=center_x - col_spacing, scale=scale)
    _draw_text(c, center_x, y_astro_top - 30, 24, f"{ra:.6f}°", c_colors["body"], font="CormorantGaramond-Regular", x_override=center_x - col_spacing, scale=scale)
    
    # Center Column
    _draw_text(c, center_x, y_astro_top, 18, "DECLINATION", c_colors["subtitle"], font="Cinzel-Bold", char_space=1, scale=scale)
    _draw_text(c, center_x, y_astro_top - 30, 24, f"{dec:+.6f}°", c_colors["body"], font="CormorantGaramond-Regular", scale=scale)
    
    # Right Column
    _draw_text(c, center_x, y_astro_top, 18, "CONSTELLATION", c_colors["subtitle"], font="Cinzel-Bold", char_space=1, x_override=center_x + col_spacing, scale=scale)
    _draw_text(c, center_x, y_astro_top - 30, 24, constellation or "—", c_colors["body"], font="CormorantGaramond-Regular", x_override=center_x + col_spacing, scale=scale)
    
    # 8. Quote (message custom)
    y_quote_top = y_astro_top - 75
    # Nếu user không ghi message thì lấy quote mặc định
    quote_text = message if message else '"May this star forever remind you<br/>that even across the darkest skies,<br/>there is always a light that belongs to you."'
    _draw_paragraph(c, center_x, y_quote_top, f'"{quote_text}"' if not message else quote_text, "CormorantGaramond-Italic", 24, c_colors["quote"], safe_width * 0.85, line_height_mult=1.3, scale=scale)
    
    # 9. Footer
    y_footer = safe_end_y + 45
    date_str = datetime.now(timezone.utc).strftime("%d %B %Y")
    
    # Right Footer (3 lines)
    _draw_text(c, center_x, y_footer + 50, 18, "Issued on", c_colors["footer"], font="CormorantGaramond-Regular", align="right", x_override=safe_right - 80, scale=scale)
    _draw_text(c, center_x, y_footer + 25, 22, date_str, c_colors["footer"], font="CormorantGaramond-Regular", align="right", x_override=safe_right - 80, scale=scale)
    _draw_text(c, center_x, y_footer, 18, f"Certificate ID: {cert_code}", c_colors["footer"], font="CormorantGaramond-Regular", align="right", x_override=safe_right - 80, scale=scale)

    # QR Code
    try:
        import qrcode
        qr = qrcode.QRCode(version=2, box_size=6, border=1, error_correction=qrcode.constants.ERROR_CORRECT_M)
        cert_url = f"{frontend_url}/certificate/{cert_code}"
        qr.add_data(cert_url)
        qr.make(fit=True)
        qr_img = qr.make_image(fill_color="black", back_color="white")
        
        qr_buf = io.BytesIO()
        qr_img.save(qr_buf, format="PNG")
        qr_buf.seek(0)
        c.drawImage(ImageReader(qr_buf), qr_x, qr_y, width=qr_size, height=qr_size, mask="auto")
    except ImportError:
        print("[PDF] Warning: 'qrcode' module not found, skipping QR drawing.")

    c.save()
    return buf.getvalue()


# ══════════════════════════════════════════════════════════════════════════════
# MAIN TASK – Gọi bởi webhooks.py sau khi thanh toán thành công
# ══════════════════════════════════════════════════════════════════════════════
def generate_certificate_task(order_id: str, db: Session):
    from app.models import Order, Certificate
    from app.models.star import StarCatalog
    from app.services.email_sender import send_certificate_email

    # Lấy dữ liệu từ DB
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        print(f"[PDF] Order {order_id} not found, skipping.")
        return

    star = db.query(StarCatalog).filter(StarCatalog.id == order.star_id).first()
    if not star:
        print(f"[PDF] Star {order.star_id} not found, skipping.")
        return

    user_email = _get_user_email(str(order.user_id))
    cert_code = f"SG-{uuid.uuid4().hex[:10].upper()}"

    # Lấy theme_name từ bảng order (nếu code chưa chạy migration thì fallback về 'gold')
    theme = getattr(order, 'theme_name', 'gold')

    try:
        pdf_bytes = build_certificate_pdf(
            theme_name=theme,
            star_name=order.custom_name,
            giftee_name=user_email or "Anonymous",   
            recipient_name=order.recipient_name,
            ra=star.ra,
            dec=star.dec,
            constellation=star.constellation or "—",
            cert_code=cert_code,
            message=order.message or "",
            frontend_url=settings.frontend_url,
        )
    except FileNotFoundError as e:
        print(f"[PDF] Template lỗi: {e}")
        return

    # Upload lên Supabase Storage
    pdf_url = _upload_to_supabase(pdf_bytes, cert_code)
    if not pdf_url:
        print(f"[PDF] Upload failed for order {order_id}")
        return

    # Insert vào bảng certificates và cập nhật certificate_code cho order
    cert = Certificate(order_id=order.id, cert_code=cert_code, pdf_url=pdf_url)
    db.add(cert)
    order.certificate_code = cert_code
    db.commit()
    print(f"[PDF] Certificate {cert_code} created successfully.")

    # Gửi email
    if user_email:
        send_certificate_email(
            to_email=user_email,
            recipient_name=order.recipient_name,
            star_name=order.custom_name,
            cert_code=cert_code,
            pdf_url=pdf_url,
            frontend_url=settings.frontend_url,
        )

def regenerate_certificate_pdf(order_id: str):
    from app.core.database import SessionLocal
    from app.models import Order
    from app.models.star import StarCatalog
    
    db = SessionLocal()
    try:
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order or not order.certificate_code:
            return
            
        star = db.query(StarCatalog).filter(StarCatalog.id == order.star_id).first()
        if not star:
            return

        user_email = _get_user_email(str(order.user_id))
        theme = getattr(order, 'theme_name', 'gold')
        
        pdf_bytes = build_certificate_pdf(
            theme_name=theme,
            star_name=order.custom_name,
            giftee_name=user_email or "Anonymous",
            recipient_name=order.recipient_name,
            ra=star.ra,
            dec=star.dec,
            constellation=star.constellation or "—",
            cert_code=order.certificate_code,
            message=order.message or "",
            frontend_url=settings.frontend_url,
        )
        
        # Overwrite file on Supabase
        pdf_url = _upload_to_supabase(pdf_bytes, order.certificate_code)
        if pdf_url:
            print(f"[PDF] Certificate {order.certificate_code} regenerated successfully.")
        else:
            print(f"[PDF] Upload failed for order {order_id} during regeneration.")
    except Exception as e:
        print(f"[PDF] Regeneration failed: {e}")
    finally:
        db.close()

def _upload_to_supabase(pdf_bytes: bytes, cert_code: str) -> str | None:
    try:
        import httpx
        file_path = f"{cert_code}.pdf"
        headers = {
            "Authorization": f"Bearer {settings.supabase_service_role_key}",
            "Content-Type": "application/pdf",
        }
        upload_url = f"{settings.supabase_url}/storage/v1/object/certificates/{file_path}"
        resp = httpx.put(upload_url, content=pdf_bytes, headers=headers, timeout=30)
        if resp.status_code in (200, 201):
            return f"{settings.supabase_url}/storage/v1/object/public/certificates/{file_path}"
        else:
            print(f"[Supabase Storage] Upload error {resp.status_code}: {resp.text}")
            return None
    except Exception as e:
        print(f"[Supabase Storage] Exception: {e}")
        return None

def _get_user_email(user_id: str) -> str | None:
    try:
        import httpx
        resp = httpx.get(
            f"{settings.supabase_url}/auth/v1/admin/users/{user_id}",
            headers={"Authorization": f"Bearer {settings.supabase_service_role_key}"},
            timeout=10,
        )
        if resp.status_code == 200:
            return resp.json().get("email")
    except Exception:
        pass
    return None
