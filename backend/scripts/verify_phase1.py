import httpx

base_url = "http://127.0.0.1:8001"
print("--- TEST CORS ---")
try:
    r = httpx.get(f"{base_url}/api/v1/stars/explore", headers={"Origin": "http://evil.com"})
    if "access-control-allow-origin" in r.headers:
        print("CORS FAIL: Allowed evil origin!")
    else:
        print("CORS PASS: No CORS headers returned for evil origin.")
except Exception as e:
    print(f"CORS Exception: {e}")

print("\n--- TEST RATE LIMITING (Explore) ---")
status_codes = []
for i in range(125):
    r = httpx.get(f"{base_url}/api/v1/stars/explore?limit=1")
    status_codes.append(r.status_code)
    
if 429 in status_codes:
    print(f"Rate limiting WORKING! Got 429 after {status_codes.index(429)} requests.")
else:
    print(f"Rate limiting FAILED. Status codes: {set(status_codes)}")

print("\n--- TEST STAR FILTER (Sirius magnitude) ---")
r = httpx.get(f"{base_url}/api/v1/stars/explore")
if r.status_code == 200:
    stars = r.json()
    famous = [s for s in stars if s.get("magnitude", 10) <= 2.5]
    if famous:
        print(f"FILTER FAIL: Found famous stars! Count: {len(famous)}")
    else:
        print("FILTER PASS: No stars with magnitude <= 2.5 found.")
else:
    print(f"FILTER ERR: {r.status_code} {r.text}")
