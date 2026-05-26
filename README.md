# LifeFlow - 时间管理与备忘录 APP

一款本地化的手机应用，集成时间管理和备忘录功能，使用 SQLite 本地存储，无需网络即可使用。

## 技术栈

- **框架**: React Native + Expo SDK 56
- **语言**: TypeScript
- **存储**: expo-sqlite（本地 SQLite）
- **状态管理**: zustand
- **导航**: @react-navigation（底部 4 Tab）

## 核心功能

### 📝 备忘录
- 创建/编辑/删除备忘录（软删除）
- 关键词搜索（标题、内容、标签）
- 标签分类
- 置顶功能

### ⏰ 番茄钟
- 可调节专注时间（1-60分钟）
- 暂停/继续/完成/取消
- 倒计时进度显示
- 今日专注统计

### 📋 任务清单
- 创建/完成/删除任务
- 优先级（高/中/低）
- 状态筛选（全部/待办/已完成）

### 🏠 首页仪表盘
- 今日专注概览
- 快捷入口
- 置顶备忘录预览
- 待办任务预览

## 项目结构

```
LifeFlow/
├── App.tsx                    # 入口文件
├── src/
│   ├── database/             # 数据持久层
│   │   ├── index.ts          # SQLite 初始化 + 表结构
│   │   ├── memoDB.ts         # 备忘录 CRUD
│   │   └── taskDB.ts         # 任务/番茄钟/统计
│   ├── types/                # TypeScript 类型定义
│   ├── store/                # 状态管理（zustand）
│   │   ├── memoStore.ts
│   │   └── taskStore.ts
│   ├── screens/              # 页面
│   │   ├── HomeScreen.tsx    # 首页仪表盘
│   │   ├── MemosScreen.tsx   # 备忘录列表
│   │   ├── MemoEditScreen.tsx# 备忘录编辑
│   │   ├── TimerScreen.tsx   # 番茄钟
│   │   └── TasksScreen.tsx   # 任务清单
│   └── navigation/           # 导航配置
│       └── AppNavigator.tsx
├── app.json                  # Expo 配置
└── package.json
```

## 快速开始

### 运行开发模式（需要手机或模拟器）

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npx expo start

# 3. 用 Expo Go 扫码，或按 a 启动 Android 模拟器
```

### 构建 APK

```bash
# 需要安装 Android SDK 和 Java 17

# 方式一：Expo 云构建
# npx eas build --platform android --profile preview

# 方式二：本地构建
npx expo run:android
```

## 数据存储

所有数据使用 **expo-sqlite** 存储在手机本地，包含 4 张表：

| 表名 | 说明 |
|------|------|
| `memos` | 备忘录（支持软删除） |
| `tasks` | 待办任务 |
| `pomodoros` | 番茄钟记录 |
| `focus_sessions` | 每日专注统计 |