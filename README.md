# nw

基于 **NW.js + Vue 3 + Vite** 的桌面应用模板，使用 pnpm workspace 管理，`nw-builder` 负责打包。

## 技术栈

- **NW.js** — 桌面运行时
- **Vue 3** + **Vite 8** — 渲染层界面
- **nw-builder 4** — 下载 NW.js 运行时并产出各平台应用
- **pnpm workspace** — 多包管理与依赖隔离
- **Prettier** — 代码格式化

## 目录结构

```text
.
├── package.json                 # 根工作区：dev / build / format 脚本
├── pnpm-workspace.yaml          # workspace 配置（packages/*）
├── scripts/
│   ├── dev.js                   # 并行启动 ui 与 app 开发进程
│   └── build.js                 # 构建总控：ui → 暂存目录 → app → 根 dist
├── packages/
│   ├── ui/                      # Vue 3 + Vite 渲染层
│   │   ├── index.html
│   │   ├── vite.config.js       # 端口 2222，base './'，external 运行时依赖
│   │   └── src/
│   │       ├── main.js
│   │       └── App.vue
│   └── app/                     # NW.js 应用壳
│       ├── package.json         # NW manifest（name/main/node-remote 等）
│       ├── src/index.js         # NW 入口：创建窗口并加载 ui 或开发地址
│       ├── icons/               # icon.ico / icon.png / icon.icns
│       ├── scripts/
│       │   ├── dev.js           # nw-builder mode: run（SDK）
│       │   └── build.js         # nw-builder mode: build（normal）
│       ├── cache/               # NW.js 下载缓存（已 gitignore）
│       ├── build/               # 打包暂存目录，由根 build 脚本生成（已 gitignore）
│       └── dist/                # nw-builder 输出（已 gitignore）
└── dist/                        # 最终产物（已 gitignore）
```

## 环境要求

- Node.js（建议 20+，当前使用 22）
- pnpm（当前使用 12）
- 首次打包需联网从 NW.js 官方源下载运行时；如网络受限，请配置代理。下载文件会缓存到 `packages/app/cache/`，后续构建无需重复下载。

## 快速开始

```bash
pnpm install

# 开发模式：Vite 热更新（http://localhost:2222）+ NW.js SDK 窗口
pnpm dev

# 生产构建：输出到根目录 dist/win-x64
pnpm build

# 格式化
pnpm format
```

## 脚本说明

### 根目录

| 命令          | 说明                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`    | 同时启动 `ui` 的 Vite 开发服务器和 `app` 的 NW.js 开发窗口（`NODE_ENV=development`，加载 `http://localhost:2222`） |
| `pnpm build`  | 依次构建 UI、准备暂存目录、调用 nw-builder 打包，最后把结果复制到根目录 `dist/`                                    |
| `pnpm format` | 使用 Prettier 格式化全仓库（规则见 `.prettierrc`）                                                                 |

### `pnpm build` 流程

1. `pnpm -F ui build`：Vite 构建 Vue 应用到 `packages/ui/dist`。
2. 清空并重建暂存目录 `packages/app/build/`：
   - 复制 `packages/app/src` → `build/src`
   - 读取 `packages/app/package.json`，移除 `scripts`、`devDependencies` 后写入 `build/package.json`
   - 复制 `packages/ui/dist` → `build/ui`
3. `pnpm -F app build`：以 `packages/app/build` 为 `srcDir`、`packages/app/dist/win-x64` 为 `outDir` 调用 nw-builder，生成 `package.nw` 与完整运行时。
4. 用 `packages/app/dist` 覆盖根目录 `dist`。

> `nw-builder` 的 `srcDir` 必须指向干净的暂存目录，不能是 `packages/app` 本身：否则它会把整个目录（含 `cache/`、`dist/`、`node_modules/`）复制进输出目录，甚至因为目标目录位于源目录内部而抛出 `ERR_FS_CP_EINVAL`。
>
> `packages/app` 的 `build` 脚本使用 `tsx scripts/build.js` 而非 `tsx watch`，否则构建完成后进程会常驻不退出。

### 多平台打包

当前 `packages/app/scripts/build.js` 默认产出 **Windows x64**（`dist/win-x64`，可执行文件名为 `hello.exe`）。文件中已注释保留 Windows arm64、Linux x64/arm64、macOS x64/arm64 的配置，按需取消注释并调整 `outDir`、图标即可；根 `scripts/build.js` 最后一步会把 `packages/app/dist` 整体复制到根 `dist/`。

## NW.js 配置说明（`packages/app/package.json`）

```json
{
  "name": "app",
  "version": "0.1.0",
  "type": "module",
  "main": "src/index.js",
  "node-remote": "<all_urls>"
}
```

- `main`：入口脚本 `src/index.js`，创建 `640x480` 窗口并在加载完成后显示。
- `node-remote`：允许远程页面调用 Node.js API。`<all_urls>` 表示所有 URL 均信任，用于开发时加载 `http://localhost:2222`；**正式发布建议收窄为具体域名**，例如 `["http://localhost:2222/*"]`。
- 页面中的 `url` 由 `process.env.NODE_ENV` 决定：开发模式加载 `http://localhost:2222`，生产模式加载打包内的 `ui/index.html`。
- 根构建脚本生成暂存清单时会删除 `scripts` 与 `devDependencies`，因此 `nw-builder` 不会进入运行时包。

### 运行时依赖

当前应用壳只使用 NW.js 内置 API，运行时无第三方依赖，这是正常的。如果 UI 或入口脚本需要在运行时使用 npm 包：

1. 将依赖加入 `packages/app/package.json` 的 `dependencies`（不要放 `devDependencies`）。
2. `packages/ui/vite.config.js` 会自动读取该 `dependencies` 并设为构建 `external`，不打进前端 bundle。
3. 保持 `packages/app/scripts/build.js` 中 `managedManifest: true`，nw-builder 会据此在输出目录生成 `package-lock.json` 并安装运行时依赖，同时向输出 manifest 注入 `"packageManager": "npm@*"`。如不需要自动安装，可设为 `false`。

### 图标与产物名称

- `app.name: 'hello'` 决定 Windows 可执行文件名（`hello.exe`）。
- 图标位于 `packages/app/icons/`，打包配置分别使用 `icon.ico`（Windows）、`icon.png`（Linux）、`icon.icns`（macOS）。

## 开发约定

- 包管理器统一使用 **pnpm**；对 npm registry 的发布/登录等线上操作使用 `npm`。
- 代码风格由 Prettier 约束：无分号、单引号、`printWidth: 100`、`arrowParens: "avoid"` 等。
