# Soul Land — Claude Code 项目规范

## 技术栈
- React 18 + TypeScript + Vite，包管理器：pnpm
- 启动：`pnpm dev`（端口 5173）
- 类型检查：`pnpm tsc --noEmit`（每次实施后必须 clean）

## 项目结构
```
src/
  components/     # 页面级组件（BattleScreen、ExploreScreen 等）
  config/
    gameBalance.ts  # 所有游戏数值的单一来源（BALANCE 常量）
  hooks/
    useBattle.ts    # 战斗逻辑（纯 hooks，无副作用）
  store/
    gameContext.tsx  # 全局状态（useReducer + Context）
  types/
    game.ts         # 所有 TypeScript 类型定义
  utils/
    gameUtils.ts    # 工具函数（RING_COLOR_MAP、BONUS_SKILL_POOL 等）
  data/           # 静态数据（敌人、技能等）
```

## 强制规范

### 数值平衡
- **所有硬编码数值必须引用 `BALANCE` 常量**，禁止魔法数字
- `BALANCE` 定义在 `src/config/gameBalance.ts`

### 存档系统
- `SAVE_VERSION = 2`（已迁移，勿随意升版本）
- 存档存于 localStorage，加载时需校验 `_version`

### 敌人与战斗
- 敌人筛选使用 `getEnemiesByFloor()`（在 `gameUtils.ts`）
- 护盾消耗按实际伤害值，不是固定 duration-1
- 连击计数器：miss 或被击中均重置，上限 10（最大 1.5x 倍率）
- 敌人支持 `aiStyle`：aggressive / defensive / tactical / balanced

### TypeScript
- 每轮实施后必须运行 `pnpm tsc --noEmit` 确认零报错
- 禁止使用 `any`，类型定义统一放 `src/types/game.ts`

## 工作流偏好
- 用中文交流
- 无人值守模式：直接执行，不需要逐步确认
- 迭代模式：brainstorm agent（后台）→ 实施 Agent（并行）→ 循环 10+ 轮

## 验证规范

### 每轮迭代结束（必做，后台并行执行）
```bash
pnpm tsc --noEmit   # 类型检查，覆盖接口/import/类型不匹配
pnpm test:run       # 单元测试（Vitest，当前 14 个测试）
```
两者均应在 Bash 工具的 `run_in_background: true` 模式下并行触发，不阻塞主对话。

### Playwright MCP 工具（仅限以下场景）
MCP Playwright（`mcp__plugin_playwright_*`）是同步阻塞的，**禁止用于常规验证**，仅在以下情况启用：
- 有具体 UI 布局 / 交互 bug 需要肉眼排查
- 新的复杂交互流程（超过 3 步的 UI 流）首次实现后的一次性确认

### Smoke Test（重大 milestone 后可选）
对核心流程可写 Playwright 测试脚本（`src/__tests__/*.spec.ts`），用 bash 后台运行复用：
```bash
npx playwright test --reporter=dot   # 后台跑，不阻塞
```

## 特别规范

### 需求澄清
用户是游戏玩家而非专业游戏开发者。凡是需求模糊、有歧义、或实现方式存在多种选择时，**必须主动提问澄清**，不得自行假设后直接实施。

### 文案去 AI 味
所有面向玩家的文案内容（技能描述、敌人介绍、提示文字、UI 文本等），必须通过 `Humanizer-zh` 技能处理，去除 AI 生成痕迹，再写入代码。
