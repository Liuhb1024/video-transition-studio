# Phase 5 — 画板紧急修复指令

> **背景：** Round 1+2 已完成，但画板存在 5 个 UX 问题，必须先修复再继续 Round 3+4。

---

## 修复 1: 头像下拉菜单点不了

**文件：** `src/features/canvas/topbar.tsx`

**现象：** 点击右上角头像弹出下拉菜单后，点击"切换项目""模型设置"等菜单项无反应。

**根因：** 当前是手写 CSS dropdown，通过 `mousedown` 事件监听来做外部点击关闭。这个实现不可靠，菜单项的点击事件与关闭逻辑存在冲突。

**修复要求：**
- 废弃手写的 `menuOpen` state + `menuRef` + `useEffect` mousedown 监听
- 改用 shadcn/ui 的 `DropdownMenu` 组件（先检查 `src/components/ui/dropdown-menu.tsx` 是否存在，不存在则 `npx shadcn@latest add dropdown-menu`）
- 菜单项保持原有三个：切换项目（链接到 `/projects`）、模型设置（链接到 `/settings`）、退出登录（调用 `signOut`）
- 菜单项之间的分隔线和顶部的邮箱显示保持不变
- 如果 `useRef`、`useEffect`、`cn` 在重写后不再使用，清理 import

---

## 修复 2: 生成节点功能不清晰

**文件：** `src/features/canvas/nodes/generation-node.tsx`、`src/features/canvas/store.ts`

**现象：** 用户不理解生成节点是干什么的——它需要首帧+尾帧+模板三个输入才能生成转场视频，但当前只有一个 target handle，三个输入共用一个接口，看不出来各自的作用。

**修复要求：**

- 将单一 Left target handle 拆为三个独立的 target handle，对应三个输入：首帧素材、尾帧素材、转场模板
- 每个 handle 旁边有文字标注（"首帧素材""尾帧素材""转场模板"），连线前为灰色，连线成功后变为对应颜色（首帧绿、尾帧粉、模板紫）
- Handle id 分别设为 `first-frame`、`last-frame`、`template`，方便后续 `isValidConnection` 校验
- 三个 handle 垂直排列，推荐用 `position: absolute` + 不同的 `top` 值来定位
- 节点右上角或 Header 下方加一行简短的功能说明文字，解释这个节点的作用
- 底部状态栏用三个独立的圆形指示灯（绿/粉/紫）替代原来"首帧 ✓ · 尾帧 ✓ · 模板 ✓"的纯文本，更直观
- `store.ts` 的 `onConnect` 中需要根据 `connection.targetHandle` 来判断连的是哪个端口，做出对应的数据绑定

---

## 修复 3: 连线不能删除 + 素材角色标识不醒目

### 3a. 连线删除

**文件：** `src/features/canvas/canvas-workspace.tsx`、`src/features/canvas/canvas-overrides.css`

**现象：** 节点之间连好的线，用户不知道怎么删除。

**修复要求：**
- 在 `<ReactFlow>` 上显式声明 `deleteKeyCode={["Delete", "Backspace"]}` 和 `multiSelectionKeyCode="Shift"`
- 在 `canvas-overrides.css` 中给选中状态的边添加高亮样式：红色描边 + 加粗 + 去掉虚线动画
- 在画板底部（ReactFlow 区域底部居中）加一个半透明的操作提示条，列出常用操作：滚轮缩放、选中+Delete 删除、拖拽 Handle 连线。这个提示条固定浮在画布底部，不随画布缩放移动。

### 3b. 素材节点角色标识

**文件：** `src/features/canvas/nodes/asset-node.tsx`

**现象：** 素材节点只在 Header 副标题显示"首帧"或"尾帧"，不够醒目，用户可能看不出哪个是首帧哪个是尾帧。

**修复要求：**
- 在缩略图区域的左上角叠加一个彩色徽章，首帧绿色背景写"首帧"，尾帧粉色背景写"尾帧"
- Handle 颜色跟随角色：首帧节点 Handle 用绿色，尾帧节点 Handle 用粉色
- Header 的 icon 颜色也跟随角色
- 副标题增加引导文字，如"首帧 · 拖线到生成节点"

---

## 修复 4: 运行时报错排查

**文件：** `src/features/canvas/store.ts`

**现象：** 用户反馈画板有报错，但当前代码中多处错误被静默吞噬。

**已知问题点：**

1. `subscribeTask` 函数中 SSE 消息解析失败 → `catch { /* ignore */ }` 静默吞掉
2. `attachResult` 函数整个 try 块失败 → `catch { /* ignore */ }` 静默吞掉
3. `source.onerror` → 直接关闭连接，不做任何状态更新或重试。如果网络波动导致 SSE 断开，生成节点永远卡在 RUNNING 或 QUEUED 状态

**修复要求：**
- 所有 `.catch { /* ignore */ }` 替换为 `console.warn(...)`，至少打印错误信息方便调试
- SSE `onerror` 中检查当前节点状态，如果仍是 QUEUED 或 RUNNING，进行重试（最多 3 次，间隔递增），3 次失败后将节点状态更新为 FAILED 并设置 error 信息"连接中断，请重试"
- `attachResult` 失败时也要打印日志
- **额外要求：** Codex 需要在浏览器中实际操作画板，打开 Console 查看是否还有其他报错，一并修复

---

## 修复 5: 取消连线后自动生成 + 进度监控增强

### 5a. 取消自动生成

**文件：** `src/features/canvas/store.ts` 的 `onConnect` 函数

**现象：** 当用户把首帧、尾帧、模板三个节点都连到生成节点后，系统自动触发视频生成。用户希望连线完成后自己手动点击"生成"按钮再开始。

**修复要求：**
- 删除 `onConnect` 末尾的自动触发逻辑（当前是三要素齐全且 status 为 idle 时自动调 `runGeneration`）
- 连线行为只做数据绑定：把 asset 节点的 assetId 写入生成节点的 firstFrameId/lastFrameId，把 template 节点的 templateId 和 promptTemplate 写入生成节点
- 生成只能通过点击节点内的"生成"按钮触发

### 5b. 进度条增强

**文件：** `src/features/canvas/nodes/generation-node.tsx`

**现象：** 当前进度条是一条细线，没有百分比数字，生成状态不够直观。

**修复要求：**
- 进度条高度从 1.5 增加到 2（`h-2`）
- 进度条左侧显示状态文字（排队中/生成中/已完成/失败），右侧显示百分比数字
- 进度条颜色根据状态变化：生成中蓝色、完成绿色、失败红色
- 状态文字和圆点颜色与进度条保持一致
- 只有当 status 不是 idle 时才显示进度条区域

### 5c. 生成按钮状态强化

**文件：** `src/features/canvas/nodes/generation-node.tsx`

**修复要求：**
- ready 且非 running 时：主色按钮 + 阴影 + hover 效果，显示"生成" + Play 图标
- running/queued 时：灰色禁用态，显示旋转动画 + "生成中…"/"排队中…"
- completed 时：灰色禁用态，显示 CheckCircle + "已完成"
- failed 时：恢复可点击，红色边框或底色，显示 AlertCircle + "重试"
- 按钮高度适当增加，让操作区域更明显

---

## 验证方式

修复完成后，Codex 需要在浏览器中完整走一遍以下流程：

1. 进入画板 → 点击右上角头像 → 确认菜单项可点击跳转
2. 从侧边栏拖入两个素材节点 → 切换其中一个为尾帧 → 确认徽章和颜色变化
3. 拖入一个模板节点 → 拖入一个生成节点
4. 分别连线：首帧素材 → 生成节点的首帧端口、尾帧素材 → 尾帧端口、模板 → 模板端口
5. 确认连线后不会自动生成
6. 确认三个端口颜色从灰变对应颜色
7. 点击"生成"按钮 → 观察进度条变化 → 等待完成
8. 选中一条连线 → 按 Delete → 确认线被删除
9. 检查 Console 无报错

同时确保：`npm run lint` 无警告、`npm run build` 通过。
