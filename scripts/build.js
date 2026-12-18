import { spawnSync } from 'cross-spawn'
import fse from 'fs-extra'

spawnSync('pnpm', ['-F', 'ui', 'build'], { stdio: 'inherit' })

fse.removeSync('packages/app/dist')
fse.removeSync('packages/app/build')
fse.copySync('packages/app/src', 'packages/app/build/src')
const pkg = fse.readJSONSync('packages/app/package.json')
delete pkg.scripts
delete pkg.devDependencies
fse.writeJSONSync('packages/app/build/package.json', pkg)
fse.copySync('packages/ui/dist', 'packages/app/build/ui')

spawnSync('pnpm', ['-F', 'app', 'build'], { stdio: 'inherit' })

fse.removeSync('dist')
fse.copySync('packages/app/dist', 'dist')
