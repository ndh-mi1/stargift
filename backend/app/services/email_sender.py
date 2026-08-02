"""
Email Sender – Giai đoạn 4
Gửi email thông báo certificate sau khi thanh toán thành công, dùng Resend SDK.
"""

import resend
from app.core.config import settings


def send_certificate_email(
    *,
    to_email: str,
    recipient_name: str,
    star_name: str,
    cert_code: str,
    pdf_url: str,
    frontend_url: str,
):
    """
    Gửi email chứa link xem và tải certificate cho khách hàng.
    Log success/bounce được Resend Dashboard tự theo dõi — không cần lưu log riêng cho MVP.
    """
    resend.api_key = settings.resend_api_key

    cert_page_url = f"{frontend_url}/certificates/{cert_code}"

    html_body = f"""
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your Star Certificate – STARGIFT</title>
    </head>
    <body style="margin:0;padding:0;background:#0a0a1a;font-family:Georgia,serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a1a;padding:40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0"
                   style="background:linear-gradient(160deg,#12122a,#1e1e40);border:1px solid #c9a84c;border-radius:12px;overflow:hidden;">

              <!-- Header -->
              <tr>
                <td align="center" style="padding:40px 40px 20px;border-bottom:1px solid rgba(201,168,76,0.3);">
                  <p style="margin:0;font-size:13px;letter-spacing:4px;color:#c9a84c;text-transform:uppercase;">
                    ✦ &nbsp; STARGIFT &nbsp; ✦
                  </p>
                  <h1 style="margin:16px 0 8px;font-size:26px;color:#f5e6c8;font-weight:normal;letter-spacing:1px;">
                    Your star has been named
                  </h1>
                  <p style="margin:0;font-size:20px;color:#c9a84c;font-style:italic;">
                    ✦ {star_name} ✦
                  </p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:36px 40px;">
                  <p style="margin:0 0 16px;font-size:15px;color:#d4c5a9;line-height:1.7;">
                    Dear <strong style="color:#f5e6c8;">{recipient_name}</strong>,
                  </p>
                  <p style="margin:0 0 24px;font-size:15px;color:#d4c5a9;line-height:1.7;">
                    A star in the universe has been symbolically dedicated to you. Your
                    <strong style="color:#f5e6c8;">Certificate of Star Naming</strong>
                    is ready and waiting.
                  </p>

                  <!-- CTA Button -->
                  <table cellpadding="0" cellspacing="0" width="100%">
                    <tr>
                      <td align="center" style="padding:10px 0 28px;">
                        <a href="{cert_page_url}"
                           style="display:inline-block;padding:14px 40px;background:linear-gradient(135deg,#c9a84c,#e8cc80);color:#0a0a1a;font-size:15px;font-weight:bold;text-decoration:none;border-radius:6px;letter-spacing:0.5px;">
                          ✦ View Your Certificate
                        </a>
                      </td>
                    </tr>
                  </table>

                  <!-- Download Link -->
                  <p style="margin:0 0 8px;font-size:13px;color:#a89070;text-align:center;">
                    Or download the PDF directly:
                  </p>
                  <p style="margin:0 0 28px;text-align:center;">
                    <a href="{pdf_url}" style="color:#c9a84c;font-size:13px;">
                      {pdf_url}
                    </a>
                  </p>

                  <!-- Certificate ID -->
                  <table width="100%" cellpadding="16" cellspacing="0"
                         style="background:rgba(201,168,76,0.07);border:1px solid rgba(201,168,76,0.2);border-radius:8px;">
                    <tr>
                      <td style="text-align:center;">
                        <p style="margin:0 0 4px;font-size:11px;letter-spacing:3px;color:#a89070;text-transform:uppercase;">
                          Certificate ID
                        </p>
                        <p style="margin:0;font-size:18px;color:#c9a84c;letter-spacing:2px;font-family:monospace;">
                          {cert_code}
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding:20px 40px 36px;border-top:1px solid rgba(201,168,76,0.15);">
                  <p style="margin:0;font-size:11px;color:#6a5a45;line-height:1.6;text-align:center;">
                    STARGIFT is a symbolic and emotional keepsake service.
                    Star naming on STARGIFT is not officially recognized by the IAU or any
                    scientific organization.
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    """

    try:
        response = resend.Emails.send({
            "from": "STARGIFT <certificates@stargift.app>",  # domain phải verify trên Resend
            "to": [to_email],
            "subject": f"✦ Your star \"{star_name}\" has been named – STARGIFT",
            "html": html_body,
        })
        print(f"[Email] Gửi thành công tới {to_email} | Message ID: {response.get('id')}")
    except Exception as e:
        # Không raise – email lỗi không được làm hỏng flow chính
        # Resend Dashboard sẽ ghi lại bounce/failure tự động
        print(f"[Email] Gửi thất bại tới {to_email}: {e}")
