# Daypath 🎯

一个现代化的任务管理与习惯追踪应用，帮助你规划每一天，养成好习惯。

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

## ✨ 功能特性

### 📋 任务管理
- ✅ 创建、编辑、删除任务
- 🎯 优先级设置（高、中、低）
- 🏷️ 标签分类与筛选
- 📅 截止日期提醒
- 📦 任务归档
- 🎨 自定义图标和颜色
- 🔍 快速搜索与排序

### 🔄 习惯追踪
- 📈 每日习惯打卡
- 🔥 连续打卡天数统计
- 📝 打卡备注功能
- ⏸️ 暂停/恢复习惯
- 📊 打卡历史记录
- 🎨 自定义习惯图标和颜色
- 📆 GitHub风格热力图展示

### 📊 数据可视化
- 📈 任务完成趋势图（近7天）
- 🔥 习惯打卡热力图（近一年）
- 📉 本周完成率统计
- 🎯 多维度数据分析
- 📱 响应式图表设计

### 💎 用户体验
- 🎨 精美的UI设计
- 🌓 深色/浅色主题
- 📱 完全响应式布局
- ⚡ 流畅的动画效果
- 🎯 直观的交互体验
- 🔐 安全的用户认证

## 🚀 快速开始

### 前置要求

- Node.js 18+ 
- PostgreSQL 14+
- npm 或 yarn

### 安装步骤

1. **克隆仓库**

```bash
git clone https://github.com/inwinter04/Daypath.git
cd Daypath
```

2. **安装依赖**

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

3. **配置环境变量**

在 `backend` 目录下创建 `.env` 文件：

```env
# 数据库配置
DATABASE_URL="postgresql://username:password@localhost:5432/daypath?schema=public"

# JWT密钥
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"

# 服务器配置
PORT=3000
NODE_ENV=development
```

4. **初始化数据库**

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

5. **启动服务**

```bash
# 启动后端服务（在 backend 目录）
npm run dev

# 启动前端服务（在 frontend 目录，新终端窗口）
cd ../frontend
npm run dev
```

6. **访问应用**

打开浏览器访问：`http://localhost:5173`

## 🛠️ 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **状态管理**: Redux Toolkit
- **路由**: React Router 6
- **构建工具**: Vite
- **动画**: Framer Motion
- **图表**: ECharts
- **UI**: 自定义CSS + Lucide Icons

### 后端
- **运行时**: Node.js
- **框架**: Express.js
- **ORM**: Prisma
- **数据库**: PostgreSQL
- **认证**: JWT
- **验证**: Zod

### 开发工具
- **代码规范**: ESLint + Prettier
- **测试**: Jest
- **版本控制**: Git

## 📁 项目结构

```
Daypath/
├── backend/                # 后端服务
│   ├── prisma/            # 数据库模型和迁移
│   │   ├── schema.prisma  # Prisma schema
│   │   └── migrations/    # 数据库迁移
│   ├── src/
│   │   ├── controllers/   # 控制器
│   │   ├── services/      # 业务逻辑
│   │   ├── routes/        # 路由定义
│   │   ├── middleware/    # 中间件
│   │   ├── models/        # 数据模型
│   │   └── lib/          # 工具函数
│   └── package.json
│
├── frontend/              # 前端应用
│   ├── src/
│   │   ├── components/   # React组件
│   │   ├── pages/        # 页面组件
│   │   ├── store/        # Redux store
│   │   ├── services/     # API服务
│   │   ├── utils/        # 工具函数
│   │   └── styles.css    # 全局样式
│   └── package.json
│
├── shared/               # 共享代码
│   └── lib/             # 共享库
│
└── README.md            # 项目文档
```

## 📖 API 文档

### 认证相关
- `POST /auth/register` - 用户注册
- `POST /auth/login` - 用户登录
- `POST /auth/refresh` - 刷新token

### 任务管理
- `GET /tasks` - 获取任务列表
- `POST /tasks` - 创建任务
- `PATCH /tasks/:id` - 更新任务
- `DELETE /tasks/:id` - 删除任务
- `POST /tasks/:id/toggle` - 切换任务完成状态

### 习惯追踪
- `GET /habits` - 获取习惯列表
- `POST /habits` - 创建习惯
- `PATCH /habits/:id` - 更新习惯
- `DELETE /habits/:id` - 删除习惯
- `POST /habits/:id/complete` - 打卡习惯

### 数据统计
- `GET /analytics/tasks/trend-7` - 任务7天趋势
- `GET /analytics/habits/github-heatmap` - 习惯打卡热力图
- `GET /analytics/habits/weekly-rate` - 本周完成率

## 🎨 截图预览

_即将添加..._

## 🔧 开发指南

### 运行测试

```bash
# 后端测试
cd backend
npm test

# 前端测试
cd frontend
npm test
```

### 代码规范

```bash
# 代码检查
npm run lint

# 代码格式化
npm run format
```

### 构建生产版本

```bash
# 构建后端
cd backend
npm run build

# 构建前端
cd frontend
npm run build
```

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📝 开发计划

- [ ] 移动端原生应用
- [ ] 数据导出功能
- [ ] 桌面端应用
- [ ] 更多图表类型
- [ ] 国际化支持

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 👨‍💻 作者

**inwinter04**

- GitHub: [@inwinter04](https://github.com/inwinter04)
- 项目地址: [https://github.com/inwinter04/Daypath](https://github.com/inwinter04/Daypath)

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和使用者！

---

如果这个项目对你有帮助，请给它一个 ⭐️ Star！

