Write-Host "恐龙百科网站部署脚本" -ForegroundColor Green
Write-Host "=====================" -ForegroundColor Green

Write-Host "正在检查Vercel CLI..." -ForegroundColor Yellow
$vercelExists = Get-Command vercel -ErrorAction SilentlyContinue
if (-not $vercelExists) {
    Write-Host "Vercel CLI未安装，正在安装..." -ForegroundColor Yellow
    npm install -g vercel
    if ($LASTEXITCODE -ne 0) {
        Write-Host "安装失败，请手动安装Vercel CLI: npm install -g vercel" -ForegroundColor Red
        Read-Host "按Enter键退出"
        exit 1
    }
}

Write-Host "正在登录Vercel..." -ForegroundColor Yellow
vercel login

Write-Host "正在部署项目..." -ForegroundColor Yellow
vercel

Write-Host "部署完成！" -ForegroundColor Green
Write-Host "请查看上方输出的部署URL" -ForegroundColor Cyan
Read-Host "按Enter键退出"
