import { spawnSync } from 'cross-spawn'
import fse from 'fs-extra'
import pkg from '../package.json' with { type: 'json' }
import appPkg from '../packages/app/package.json' with { type: 'json' }

spawnSync('pnpm', ['-F', 'ui', 'build'], { stdio: 'inherit' })

fse.removeSync('packages/app/dist')
fse.removeSync('packages/app/build')
fse.copySync('packages/app/src', 'packages/app/build/src')
delete appPkg.scripts
delete appPkg.devDependencies
const appDeps = appPkg.dependencies ?? {}
const rootDeps = pkg.dependencies ?? {}
appPkg.dependencies = Object.assign({}, appDeps, rootDeps)
fse.writeJSONSync('packages/app/build/package.json', appPkg)
fse.copySync('packages/ui/dist', 'packages/app/build/ui')

spawnSync('pnpm', ['-F', 'app', 'build'], { stdio: 'inherit' })

fse.removeSync('dist')
fse.copySync('packages/app/dist', 'dist')
