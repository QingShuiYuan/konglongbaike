# 恐龙百科 - 史前生态还原与专业科普

一个专业的恐龙百科网站，展示各种恐龙的详细信息、化石发现和科研动态。

## 功能特色

- 🦕 **恐龙图鉴** - 详细的恐龙分类和信息
- 🔍 **智能搜索** - 支持恐龙学名、特征、发现地搜索
- 🤖 **AI助手** - 内置AI恐龙专家问答系统
- 🖼️ **精美轮播** - 恐龙复原图轮播展示
- 📱 **响应式设计** - 支持各种设备访问
- 🎨 **专业UI** - 丛林主题设计，沉浸式体验

## 技术栈

- **HTML5** - 语义化标记
- **CSS3** - 现代样式设计
- **JavaScript** - 交互功能实现
- **Base64** - 图片内嵌优化

## 部署到Vercel

### 方法一：使用Vercel CLI

1. 安装 Vercel CLI：
```bash
npm i -g vercel
```

2. 登录Vercel：
```bash
vercel login
```

3. 部署项目：
```bash
vercel
```

4. 按照提示配置项目设置

### 方法二：GitHub集成部署

1. 将项目推送到GitHub仓库
2. 访问 [Vercel](https://vercel.com)
3. 点击 "Import Project"
4. 选择您的GitHub仓库
5. Vercel会自动检测并部署

### 方法三：手动部署

1. 访问 [Vercel](https://vercel.com)
2. 点击 "Import Project"
3. 选择 "Deploy" 标签页
4. 将项目文件拖拽到部署区域
5. 点击 "Deploy" 完成部署

## 本地开发

1. 启动本地服务器：
```bash
# Python 3
python -m http.server 8000

# 或者使用Node.js
npx http-server

# 或者使用Vercel CLI
vercel dev
```

2. 访问 http://localhost:8000 查看网站

## 项目结构

```
├── index.html          # 主页面
├── detail.html         # 恐龙详情页面
├── styles.css          # 样式文件
├── app.js              # JavaScript功能
├── data.js             # 恐龙数据
├── base64_images.js    # 内嵌图片数据
├── vercel.json         # Vercel配置
└── README.md           # 项目说明
```

## 特色功能

- **图片完全内嵌** - 所有图片都转换为Base64编码，无需外部文件
- **SEO优化** - 完整的meta标签和语义化HTML
- **无障碍访问** - 支持屏幕阅读器和键盘导航
- **性能优化** - 轻量级设计，快速加载

## 许可证

MIT License - 自由使用

## 支持

如果您在使用过程中遇到问题，请查看Vercel文档或联系开发者。
