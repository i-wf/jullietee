$body = @{
    phone = "01000000001"
    password = "teacher123"
    name = "معلم تجريبي"
    role = "teacher"
    subscriptionPlan = "premium"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method Post -Body $body -ContentType "application/json"

Write-Host "✅ Teacher account created successfully!" -ForegroundColor Green
Write-Host "📱 Phone: 01000000001" -ForegroundColor Cyan
Write-Host "🔑 Password: teacher123" -ForegroundColor Cyan
Write-Host "👤 Name: معلم تجريبي" -ForegroundColor Cyan
Write-Host "💎 Subscription: Premium" -ForegroundColor Cyan
Write-Host ""
Write-Host "Response:" -ForegroundColor Yellow
$response | ConvertTo-Json
