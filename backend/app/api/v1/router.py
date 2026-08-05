from fastapi import APIRouter

from app.api.v1.endpoints import explore, orders, webhooks, certificates, debug, ai

api_router = APIRouter()

# Prefix đặt tại đây, KHÔNG đặt trong từng endpoint file
api_router.include_router(explore.router,       prefix="/stars",        tags=["stars"])
api_router.include_router(orders.router,        prefix="/orders",       tags=["orders"])
api_router.include_router(webhooks.router,      prefix="/webhooks",     tags=["webhooks"])
api_router.include_router(certificates.router,  prefix="/certificates", tags=["certificates"])
api_router.include_router(debug.router,         prefix="/debug",        tags=["debug"])
api_router.include_router(ai.router,            prefix="/ai",           tags=["ai"])

# Kết quả URL thực tế:
# GET  /api/v1/stars/explore?color=blue&brightness=bright&constellation=Orion
# GET  /api/v1/stars/{star_id}
# POST /api/v1/orders/checkout
# POST /api/v1/webhooks/stripe
# GET  /api/v1/certificates/{cert_code}
