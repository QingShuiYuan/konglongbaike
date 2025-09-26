@echo off
echo 恐龙百科网站部署脚本
echo =====================

echo 正在检查Vercel CLI...
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Vercel CLI未安装，正在安装...
    npm install -g vercel
    if %errorlevel% neq 0 (
        echo 安装失败，请手动安装Vercel CLI: npm install -g vercel
        pause
        exit /b 1
    )
)

echo 正在登录Vercel...
vercel login

echo 正在部署项目...
vercel

echo 部署完成！
echo 请查看上方输出的部署URL
pause
