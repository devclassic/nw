import builder from 'nw-builder'

process.env.NODE_ENV = 'development'

await builder({
  glob: false,
  mode: 'run',
  flavor: 'sdk',
  srcDir: '.',
})
