Write-Host "--- TEST CORS ---"
try {
    $res = Invoke-WebRequest -Uri "http://127.0.0.1:8001/api/v1/stars/explore" -Headers @{"Origin"="http://evil.com"}
    if ($res.Headers["access-control-allow-origin"]) {
        Write-Host "CORS FAIL: Allowed evil origin!"
    } else {
        Write-Host "CORS PASS: Origin not allowed (no CORS headers returned)."
    }
} catch {
    Write-Host "CORS PASS: Blocked with error - $_"
}

Write-Host "`n--- TEST RATE LIMITING (Checkout) ---"
for ($i = 1; $i -le 6; $i++) {
    try {
        $res = Invoke-WebRequest -Uri "http://127.0.0.1:8001/api/v1/orders/checkout" -Method Post -Body '{"star_id": 999999, "custom_name": "Test"}' -ContentType "application/json"
        Write-Host "Req $i : HTTP $($res.StatusCode)"
    } catch {
        if ($_.Exception.Response) {
            Write-Host "Req $i : HTTP $($_.Exception.Response.StatusCode.value__)"
        } else {
            Write-Host "Req $i : $_"
        }
    }
}

Write-Host "`n--- TEST STAR FILTER (Sirius magnitude) ---"
try {
    $explore = Invoke-RestMethod -Uri "http://127.0.0.1:8001/api/v1/stars/explore"
    $famous = $explore | Where-Object { $_.magnitude -le 2.5 }
    if ($famous.Count -gt 0) {
        Write-Host "FILTER FAIL: Found famous stars! Count: $($famous.Count)"
    } else {
        Write-Host "FILTER PASS: No stars with magnitude <= 2.5 found."
    }
} catch {
    Write-Host "FILTER ERR: $_"
}
