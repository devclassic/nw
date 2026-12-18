let url = 'ui/index.html'

if (process.env.NODE_ENV === 'development') {
  url = 'http://localhost:2222'
}

nw.Window.open(
  url,
  {
    title: '测试窗口',
    width: 640,
    height: 480,
    position: 'center',
    show: false,
  },
  win => {
    win.on('loaded', function () {
      win.show()
      win.focus()
    })
  },
)
