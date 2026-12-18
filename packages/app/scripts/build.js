import builder from 'nw-builder'

process.env.NODE_ENV = 'production'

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

// await builder({
//   glob: false,
//   mode: 'build',
//   flavor: 'normal',
//   platform: 'linux',
//   arch: 'x64',
//   managedManifest: true,
//   app: {
//     name: 'hello',
//     icon: 'icons/icon.png',
//   },
//   srcDir: 'build',
//   outDir: 'dist/linux-x64',
// })

// await builder({
//   glob: false,
//   mode: 'build',
//   flavor: 'normal',
//   platform: 'linux',
//   arch: 'arm64',
//   managedManifest: true,
//   app: {
//     name: 'hello',
//     icon: 'icons/icon.png',
//   },
//   srcDir: 'build',
//   outDir: 'dist/linux-arm64',
// })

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
