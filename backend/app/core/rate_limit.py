from slowapi import Limiter
from slowapi.util import get_remote_address

# Mặc định giới hạn 120 requests/phút/IP để tránh bị spam, 
# nhưng vẫn đủ rộng rãi cho các endpoint thường xuyên được gọi
limiter = Limiter(key_func=get_remote_address, default_limits=["120/minute"])
