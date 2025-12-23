# TestSprite MCP Server Setup Script for Windows
# This script helps you set up TestSprite with Claude Desktop

Write-Host "=== TestSprite MCP Server Setup ===" -ForegroundColor Cyan
Write-Host ""

# Define paths
$claudeConfigDir = "$env:APPDATA\Claude"
$claudeConfigFile = Join-Path $claudeConfigDir "claude_desktop_config.json"
$projectConfigFile = ".\.claude\mcp_config.json"

Write-Host "Step 1: Checking if Claude config directory exists..." -ForegroundColor Yellow
if (Test-Path $claudeConfigDir) {
    Write-Host "✓ Found: $claudeConfigDir" -ForegroundColor Green
} else {
    Write-Host "✗ Claude config directory not found!" -ForegroundColor Red
    Write-Host "  Creating directory: $claudeConfigDir" -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $claudeConfigDir -Force | Out-Null
    Write-Host "✓ Directory created" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 2: Checking Claude Desktop config file..." -ForegroundColor Yellow
if (Test-Path $claudeConfigFile) {
    Write-Host "✓ Found existing config: $claudeConfigFile" -ForegroundColor Green
    Write-Host ""
    Write-Host "Current config content:" -ForegroundColor Cyan
    Get-Content $claudeConfigFile | Write-Host
} else {
    Write-Host "! Config file doesn't exist yet" -ForegroundColor Yellow
    Write-Host "  Will create new config file" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Step 3: Reading TestSprite config from project..." -ForegroundColor Yellow
if (Test-Path $projectConfigFile) {
    $projectConfig = Get-Content $projectConfigFile -Raw | ConvertFrom-Json
    Write-Host "✓ Read project config successfully" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "Step 4: Updating Claude Desktop config..." -ForegroundColor Yellow
    
    if (Test-Path $claudeConfigFile) {
        # Merge with existing config
        $existingConfig = Get-Content $claudeConfigFile -Raw | ConvertFrom-Json
        if (-not $existingConfig.mcpServers) {
            $existingConfig | Add-Member -MemberType NoteProperty -Name "mcpServers" -Value @{}
        }
        $existingConfig.mcpServers | Add-Member -MemberType NoteProperty -Name "TestSprite" -Value $projectConfig.mcpServers.TestSprite -Force
        $existingConfig | ConvertTo-Json -Depth 10 | Set-Content $claudeConfigFile -Encoding UTF8
    } else {
        # Create new config
        $projectConfig | ConvertTo-Json -Depth 10 | Set-Content $claudeConfigFile -Encoding UTF8
    }
    
    Write-Host "✓ Claude Desktop config updated!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Updated config:" -ForegroundColor Cyan
    Get-Content $claudeConfigFile | Write-Host
} else {
    Write-Host "✗ Project config not found: $projectConfigFile" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. Close Claude Desktop completely (check system tray)" -ForegroundColor White
Write-Host "2. Reopen Claude Desktop" -ForegroundColor White
Write-Host "3. Return to this conversation" -ForegroundColor White
Write-Host "4. Ask: 'Can you list TestSprite resources?'" -ForegroundColor White
Write-Host ""
Write-Host "If you see TestSprite resources, the setup worked! 🎉" -ForegroundColor Cyan
