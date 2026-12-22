import path from 'node:path'
import builder from 'nw-builder'
import fse from 'fs-extra'

process.env.NODE_ENV = 'production'

const APP_NAME = 'hello'
const LINUX_ICON = 'icons/icon.png'

/**
 * nw-builder 构建 Linux 时会自动生成 <name>.desktop，其中 Exec / Path / Icon 都是打包机上的路径，
 * 交叉打包拷贝到目标机器后不可用。这里删掉它，改为随包附带图标与 gen-desktop.sh，
 * 到目标机器上执行脚本即可按实际路径生成 <name>.desktop。
 */
function prepareLinuxOutput(outDir) {
  const appDir = path.resolve(outDir)
  const iconFile = path.basename(LINUX_ICON)

  fse.removeSync(path.join(appDir, `${APP_NAME}.desktop`))
  fse.copySync(LINUX_ICON, path.join(appDir, iconFile))

  const template = fse.readFileSync('scripts/gen-desktop.sh', 'utf8')
  const script = template
    .replaceAll('@@APP_NAME@@', APP_NAME)
    .replaceAll('@@ICON_FILE@@', iconFile)
    .replace(/\r\n/g, '\n')
  fse.writeFileSync(path.join(appDir, 'gen-desktop.sh'), script, { mode: 0o755 })
}

async function buildLinux(arch) {
  const outDir = `dist/linux-${arch}`

  await builder({
    glob: false,
    mode: 'build',
    flavor: 'normal',
    platform: 'linux',
    arch,
    managedManifest: true,
    app: {
      name: APP_NAME,
      icon: LINUX_ICON,
    },
    srcDir: 'build',
    outDir,
  })

  prepareLinuxOutput(outDir)
}

await builder({
  glob: false,
  mode: 'build',
  flavor: 'normal',
  platform: 'win',
  arch: 'x64',
  managedManifest: true,
  app: {
    name: 'hello',
    icon: 'icons/icon.ico',
  },
  srcDir: 'build',
  outDir: 'dist/win-x64',
})

// await builder({
//   glob: false,
//   mode: 'build',
//   flavor: 'normal',
//   platform: 'win',
//   arch: 'arm64',
//   managedManifest: true,
//   app: {
//     name: 'hello',
//     icon: 'icons/icon.ico',
//   },
//   srcDir: 'build',
//   outDir: 'dist/win-arm64',
// })

// await buildLinux('x64')

// await buildLinux('arm64')

// await builder({
//   glob: false,
//   mode: 'build',
//   flavor: 'normal',
//   platform: 'osx',
//   arch: 'arm64',
//   managedManifest: true,
//   app: {
//     name: 'hello',
//     icon: 'icons/icon.icns',
//     LSApplicationCategoryType: 'public.app-category.utilities',
//     NSHumanReadableCopyright: 'Copyright © 2026 Devclassic. All rights reserved.',
//   },
//   srcDir: 'build',
//   outDir: 'dist/osx-arm64',
// })

// await builder({
//   glob: false,
//   mode: 'build',
//   flavor: 'normal',
//   platform: 'osx',
//   arch: 'x64',
//   version: '0.110.0',
//   managedManifest: true,
//   app: {
//     name: 'hello',
//     icon: 'icons/icon.icns',
//     LSApplicationCategoryType: 'public.app-category.utilities',
//     NSHumanReadableCopyright: 'Copyright © 2026 Devclassic. All rights reserved.',
//   },
//   srcDir: 'build',
//   outDir: 'dist/osx-x64',
// })
