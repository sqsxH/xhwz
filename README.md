# 校花评选平台 - 部署说明

## 功能清单
- ✅ 用户注册/登录（收集IP、设备、浏览器信息）
- ✅ 候选人自愿报名 + 照片上传 + 同意声明
- ✅ 管理员审核候选人（通过/拒绝）
- ✅ 投票系统（每人每位候选人只能投一次）
- ✅ 后台数据总览、排行榜
- ✅ 用户管理（IP/设备/注册时间）
- ✅ 头像下拉菜单中隐藏的管理员入口

## 部署步骤

### 1. 上传代码到 GitHub
把这个文件夹推送到 GitHub 仓库

### 2. Vercel 新建项目
- 打开 vercel.com → New Project → Import Git Repository
- Framework: Next.js（自动识别）

### 3. 配置环境变量（重要！）
在 Vercel → Settings → Environment Variables 填入：

| 变量名 | 值 | 说明 |
|--------|-----|------|
| POSTGRES_URL | 你的数据库连接串 | Vercel Postgres 或 Neon |
| JWT_SECRET | 随机字符串如 abc123xyz | 用于加密登录token |
| ADMIN_SETUP_KEY | 自己设个密钥如 mykey888 | 初始化管理员时用 |

### 4. 创建 Vercel Postgres 数据库
- Vercel 控制台 → Storage → Create → Postgres
- 创建后点 Connect to Project，环境变量会自动填入

### 5. 部署并访问
- 部署完成后，先访问 https://你的域名/setup
- 输入管理员用户名、密码、ADMIN_SETUP_KEY
- 管理员账号只能创建一次，之后 /setup 自动失效

### 6. 绑定你的域名
- Vercel → Settings → Domains → 添加你的域名
- 按提示在域名注册商配置 DNS

## 管理后台访问
1. 用管理员账号登录
2. 点击右上角头像
3. 下拉菜单最底部出现"🛡️ 管理后台"
4. 普通用户看不到这个入口

## 数据库（自动初始化）
首次访问任意页面时，数据库表会自动创建，无需手动建表。
