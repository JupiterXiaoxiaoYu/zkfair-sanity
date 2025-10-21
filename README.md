# zkfair Sanity Studio

zkfair 投票系统的内容管理平台（Sanity CMS）

## 🎯 项目概述

这是 zkfair 的 Sanity Studio，用于管理投票主题的**内容数据**（标题、描述、图片等）。

**架构说明：**
- **Sanity CMS**：存储 Topic 的内容（title, description, image, category, tags）
- **zkfair Backend**：存储链上状态（votes, timestamps, isActive）
- **前端**：从两个来源获取数据并合并展示

## 🚀 快速开始

### 环境要求

- **Node.js**: `>=20.19 <22` 或 `>=22.12`
- 当前系统版本 v18.20.8 **不支持**，需要升级

### 升级 Node.js（必需）

```bash
# 使用 nvm
nvm install 20
nvm use 20
nvm alias default 20

# 验证
node --version  # 应该显示 v20.x.x
```

### 安装依赖

```bash
npm install
```

### 本地开发

```bash
npm run dev
```

访问 `http://localhost:3333` 查看 Studio

### 部署到 Sanity Cloud

```bash
npm run deploy
```

部署后会生成 URL：`https://zkfair.sanity.studio`

## 📝 Schema 说明

### Topic Schema

位置：`schemaTypes/topic.ts`

**字段：**
- `topicId` (number, 必填) - 必须与链上 ID 匹配
- `title` (string, 必填) - 投票问题
- `description` (text) - 详细描述
- `image` (image) - 封面图
- `duration` (number, 必填) - 持续时间（区块数）
- `status` (string, 必填) - `draft` 或 `published`
- `category` (string) - 分类
- `tags` (array) - 标签

**重要规则：**
- topicId 必须**连续递增**（1, 2, 3, 4...）
- 只有 `status: published` 的 Topics 会被同步到链上

## 🔄 与后端同步

### 1. 在 Sanity Studio 创建 Topics

1. 访问 Studio（本地或 Cloud）
2. 创建新 Topic 文档
3. 填写所有必填字段
4. 设置 `status: published`
5. 点击 Publish

### 2. 运行同步脚本

```bash
cd /mnt/d/Dev/zkfair/ts

# 编译
npx tsc --skipLibCheck

# 同步
node src/sanity_sync.js
```

同步脚本会：
- 从 Sanity 读取 published Topics
- 比对链上已有 Topics
- 创建缺失的 Topics 到链上

### 3. 配置环境变量

在 `/mnt/d/Dev/zkfair/.env` 配置：

```bash
SANITY_PROJECT_ID=hi0ztzip
SANITY_DATASET=production
SANITY_TOKEN=your-token-here  # 从 Sanity Manage 获取
API_BASE_URL=http://localhost:3000
MANAGER_KEY=your-manager-key
```

**获取 SANITY_TOKEN：**
1. 访问 https://sanity.io/manage/project/hi0ztzip
2. API → Tokens → Add API token
3. 权限选择：**Editor**
4. 复制 Token 到 `.env`

## 🌐 前端集成

### 安装 Sanity Client

```bash
npm install @sanity/client
```

### 创建 Client

```typescript
import { createClient } from '@sanity/client';

const sanityClient = createClient({
  projectId: 'hi0ztzip',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: true,
});
```

### 获取 Topic 内容

```typescript
// 获取单个 Topic
const topic = await sanityClient.fetch(
  `*[_type == "topic" && topicId == $topicId][0] {
    topicId,
    title,
    description,
    "imageUrl": image.asset->url,
    category,
    tags
  }`,
  { topicId: 1 }
);

// 获取所有 Topics
const topics = await sanityClient.fetch(
  `*[_type == "topic" && status == "published"] | order(topicId asc)`
);
```

### 合并链上数据

```typescript
// 1. 从 zkfair Backend 获取链上数据
const onChain = await fetch('http://localhost:3000/data/topic/1')
  .then(r => r.json());

// 2. 从 Sanity 获取内容
const content = await sanityClient.fetch(...);

// 3. 合并
const fullTopic = {
  ...onChain.data,  // votes, status, timestamps
  ...content,       // title, description, image
};
```

## 📚 详细文档

查看 `DEPLOYMENT.md` 获取：
- 完整部署指南
- 创建示例 Topics
- 同步流程详解
- 常见问题解决
- 生产环境配置

## 🔗 相关链接

- **Sanity Project**: https://sanity.io/manage/project/hi0ztzip
- **Sanity 文档**: https://www.sanity.io/docs
- **zkfair 主项目**: `/mnt/d/Dev/zkfair/`

## 📞 支持

遇到问题？查看 `DEPLOYMENT.md` 的常见问题部分。
# zkfair-sanity
