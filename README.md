# HTML to PPT Converter

一个强大的HTML到PPT转换工具，可以将任何网页或HTML文件转换为专业的PowerPoint演示文稿。

## ✨ 功能特点

- 📄 **多源输入**：支持URL和本地HTML文件上传
- 🎨 **专业布局**：自动识别标题、内容、表格等元素并生成专业布局
- 📊 **表格支持**：智能解析HTML表格，保持原有结构
- 🎯 **多种导出格式**：支持导出为PPTX和PDF格式
- 🖼️ **现代化UI**：简洁优雅的用户界面，支持响应式设计
- ⚡ **实时预览**：编辑器实时预览幻灯片效果
- 🎨 **自定义主题**：支持自定义背景颜色和文字颜色

## 🚀 快速开始

### 前置要求

- Node.js (v22或更高版本)
- npm 或 yarn

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd html-to-ppt-converter
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **启动开发服务器**
   ```bash
   npm run dev
   ```

4. **访问应用**
   
   打开浏览器访问：`http://localhost:5173`

## 📖 使用指南

### 从URL转换

1. 在首页选择"From URL"选项
2. 输入要转换的网页URL
3. 点击"Analyze URL"按钮
4. 系统会自动解析网页内容并生成幻灯片

### 从文件转换

1. 在首页选择"From File"选项
2. 点击上传区域选择HTML文件
3. 系统会自动解析文件内容并生成幻灯片

### 编辑和导出

1. 在编辑器中可以：
   - 编辑幻灯片标题和内容
   - 切换布局类型（标题、内容、表格）
   - 自定义背景和文字颜色
   - 添加或删除幻灯片
2. 点击"PPTX"按钮导出为PowerPoint格式
3. 点击"PDF"按钮导出为PDF格式

## 🛠️ 技术栈

### 前端
- **React 19** - 用户界面框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Tailwind CSS** - 样式框架
- **Motion** - 动画库
- **Lucide React** - 图标库

### 后端
- **Express** - Web服务器框架
- **Cheerio** - HTML解析
- **pptxgenjs** - PPT生成
- **html2canvas** - 屏幕截图
- **jsPDF** - PDF生成

## 📁 项目结构

```
html-to-ppt-converter/
├── src/
│   ├── components/
│   │   ├── Landing.tsx      # 首页组件
│   │   └── Editor.tsx       # 编辑器组件
│   ├── services/
│   │   └── pptxService.ts   # PPT生成服务
│   ├── types.ts             # 类型定义
│   ├── constants.ts         # 常量定义
│   └── index.css            # 全局样式
├── server.ts                # 后端服务器
├── vite.config.ts           # Vite配置
├── package.json             # 项目依赖
└── README.md                # 项目文档
```

## 🎯 核心功能

### HTML解析

- 自动识别H1、H2、H3标题作为幻灯片章节
- 智能提取段落、列表等文本内容
- 解析HTML表格并保持结构
- 处理嵌套的DIV容器中的内容

### PPT生成

- **标题布局**：居中显示的大标题，适合封面页
- **内容布局**：标准布局，适合文本内容展示
- **表格布局**：专业表格样式，支持斑马纹和表头高亮

### 智能优化

- 自动调整表格字体大小以适应幻灯片
- 大表格自动使用更小的字体
- 均衡列宽分布，确保表格不超出边界
- 防止表格跨幻灯片拆分

## 🔧 可用脚本

```bash
# 启动开发服务器（前端+后端）
npm run dev

# 仅启动后端服务器
npm run server

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 清理构建文件
npm run clean

# 类型检查
npm run lint
```

## 存在不足
目前只能转换结构简单的HTML文件，复杂的页面结构可能会导致转换错误或布局问题。<br>
转换导出的PPT又可能存在顺序问题，需要手动调整。
