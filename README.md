# nw

基于 **NW.js + Vue 3 + Vite** 的桌面应用模板，使用 pnpm workspace 管理，`nw-builder` 负责打包。

## 技术栈

- **NW.js** — 桌面运行时（同时内置 Chromium 与 Node.js）
- **Vue 3** + **Vite 8** — 渲染层界面
- **nw-builder 4** — 下载 NW.js 运行时并产出各平台应用
- **pnpm workspace** — 多包管理与依赖隔离
- **Prettier** — 代码格式化

## 目录结构

```text
.
├── package.json                 # 根工作区：dev / build / format 脚本 + Node 端依赖
├── pnpm-workspace.yaml          # workspace 配置（packages/*）
├── scripts/
│   ├── dev.js                   # 并行启动 ui 与 app 开发进程
│   └── build.js                 # 构建总控：ui → 暂存目录 → app → 根 dist
├── packages/
│   ├── ui/                      # Vue 3 + Vite 渲染层（纯前端依赖放这里）
│   │   ├── index.html
│   │   ├── vite.config.js       # 端口 2222，base './'，external 根目录 dependencies
│   │   └── src/
│   │       ├── main.js
│   │       └── App.vue
│   └── app/                     # NW.js 应用壳
│       ├── package.json         # NW manifest（name/main/node-remote 等）
│       ├── src/index.js         # NW 入口：创建窗口并加载 ui 或开发地址
│       ├── icons/               # icon.ico / icon.png / icon.icns
│       ├── scripts/
│       │   ├── dev.js           # nw-builder mode: run（SDK）
│       │   ├── build.js         # nw-builder mode: build（normal）
│       │   └── gen-desktop.sh   # Linux 随包脚本模板：在目标机生成 .desktop
│       ├── cache/               # NW.js 下载缓存（已 gitignore）
│       ├── build/               # 打包暂存目录，由根 build 脚本生成（已 gitignore）
│       └── dist/                # nw-builder 输出（已 gitignore）
└── dist/                        # 最终产物（已 gitignore）
```

## 环境要求

- Node.js（建议 20+，当前使用 22）
- pnpm（当前使用 12）
- 首次打包需联网从 NW.js 官方源下载运行时；如网络受限，请配置代理。下载文件会缓存到 `packages/app/cache/`，后续构建无需重复下载。
- 打包时会在输出目录执行 `npm install` 安装运行时依赖，同样需要能访问 npm registry（或已有 npm 缓存 / 配置代理）。

## 快速开始

```bash
pnpm install

# 开发模式：Vite 热更新（http://localhost:2222）+ NW.js SDK 窗口
pnpm dev

# 生产构建：输出到根目录 dist/linux-x64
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
   - 读取 `packages/app/package.json`，移除 `scripts`、`devDependencies`，并把**根目录 `package.json` 的 `dependencies` 合并进 `build/package.json` 的 `dependencies`**（同名时以根目录为准）
   - 复制 `packages/ui/dist` → `build/ui`
3. `pnpm -F app build`：以 `packages/app/build` 为 `srcDir`、`packages/app/dist/linux-x64` 为 `outDir` 调用 nw-builder，生成 `package.nw` 与完整运行时。
4. 用 `packages/app/dist` 覆盖根目录 `dist`。

> `nw-builder` 的 `srcDir` 必须指向干净的暂存目录，不能是 `packages/app` 本身：否则它会把整个目录（含 `cache/`、`dist/`、`node_modules/`）复制进输出目录，甚至因为目标目录位于源目录内部而抛出 `ERR_FS_CP_EINVAL`。
>
> `packages/app` 的 `build` 脚本使用 `tsx scripts/build.js` 而非 `tsx watch`，否则构建完成后进程会常驻不退出。

### 多平台打包

当前 `packages/app/scripts/build.js` 默认产出 **Linux x64**（`dist/linux-x64`，可执行文件名为 `hello`）。文件中已注释保留 Windows x64/arm64、Linux arm64、macOS x64/arm64 的配置，按需取消注释并调整 `outDir`、图标即可；根 `scripts/build.js` 最后一步会把 `packages/app/dist` 整体复制到根 `dist/`。

### Linux 桌面快捷方式

nw-builder 构建 Linux 时自动生成的 `hello.desktop` 中 `Exec` / `Path` / `Icon` 都是**打包机上的绝对路径**，交叉打包拷贝到目标机后无法使用。因此 `packages/app/scripts/build.js` 在 Linux 构建完成后会：

1. 删除 nw-builder 生成的 `hello.desktop`；
2. 把 `packages/app/icons/icon.png` 复制到输出目录（`icon.png`）；
3. 把 `packages/app/scripts/gen-desktop.sh` 模板中的占位符替换为实际应用名与图标名后写入输出目录。

把整个输出目录拷贝到 Linux 目标机后，进入程序目录执行：

```bash
sh gen-desktop.sh
```

即可在当前目录生成 `hello.desktop`，其中 `Exec`、`Path`、`Icon` 均指向目标机上的实际绝对路径（按脚本所在目录解析），同时会给可执行文件补上执行权限。若移动了程序目录，重新执行一次脚本即可。

## 依赖管理

项目按依赖的使用位置分两类：

| 依赖类型                   | 安装位置 / 方式                                              | 用途                                                                   |
| -------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| **前端（渲染层）依赖**     | `packages/ui/package.json`（在 `packages/ui` 下 `pnpm add`） | 会被 Vite 打进 UI bundle，如 `vue` 及各类浏览器库                      |
| **后端（NW Node 端）依赖** | **根目录 `package.json`（仓库根执行 `pnpm add <pkg>`）**     | 供 NW.js 主进程 `src/index.js` 及开启了 Node 集成的页面 `require` 使用 |

### 后端依赖（NW.js / Node 端）使用说明

后端依赖统一装在**根 `package.json` 的 `dependencies`**，直接在仓库根目录执行：

```bash
# 新增后端运行时依赖（默认写入根 package.json 的 dependencies）
pnpm add <package-name>

# 例如根目录已内置的示例依赖
pnpm add dayjs
```

不要加 `-D` / `--save-dev`：只有根 `package.json` 的 `dependencies` 会在构建时被合并进 `packages/app/build/package.json` 并安装到成品中；放进 `devDependencies` 只会参与本地开发，不会进入 `package.nw`。

安装后在代码中使用：

- **NW 主进程**（`packages/app/src/index.js`）：直接 `import` / `require` 即可。
- **渲染层（Vue 页面）**：由于 `packages/ui/vite.config.js` 会把根 `package.json` 的所有 `dependencies` 设为 Vite `external`（不打进前端 bundle），页面中通过 `require('包名')` 在运行时从 NW Node 环境加载，示例见 `packages/ui/src/App.vue`：

```js
const hello = require('hello-world-npm')
alert(hello())
```

打包时依赖的流转过程：

1. 根 `scripts/build.js` 自动把根 `dependencies` 合并进 `packages/app/build/package.json`。
2. `packages/app/scripts/build.js` 中 `managedManifest: true` 时，nw-builder 会在输出目录生成 `package-lock.json`，注入 `"packageManager": "npm@*"`，并执行 `npm install` 把依赖装进输出目录的 `package.nw/node_modules/`。
3. 开发模式下（`pnpm dev`）NW 以 `packages/app` 为应用目录运行，Node 模块解析会向上找到根目录 `node_modules`，因此无需额外操作即可使用刚装的后端依赖。

补充说明：

- 也可以继续在 `packages/app/package.json` 里声明 `dependencies`，根构建脚本会把它们和根 `dependencies` 合并；同名时根目录优先。
- 若不需要 nw-builder 自动安装运行时依赖，可把 `packages/app/scripts/build.js` 的 `managedManifest` 设为 `false`，此时需要自行保证 `package.nw/node_modules` 完整。
- 原生模块（含 `.node` 二进制）需要额外注意与 NW.js 的 Node ABI 匹配；模板未内置原生模块构建配置。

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

### 图标与产物名称

- `app.name: 'hello'` 决定 Windows 可执行文件名（`hello.exe`）。
- 图标位于 `packages/app/icons/`，打包配置分别使用 `icon.ico`（Windows）、`icon.png`（Linux）、`icon.icns`（macOS）。

## 开发约定

- 包管理器统一使用 **pnpm**；对 npm registry 的发布/登录等线上操作使用 `npm`。
- 代码风格由 Prettier 约束：无分号、单引号、`printWidth: 100`、`arrowParens: "avoid"` 等。
