#!/bin/sh
# 在目标机器上运行本脚本，按当前实际路径生成 @@APP_NAME@@.desktop。
# 用法：进入程序所在目录后执行 sh gen-desktop.sh
# 生成位置：当前工作目录；Exec / Path / Icon 指向脚本所在目录下的可执行文件、目录与图标。
set -eu

APP_NAME='@@APP_NAME@@'
ICON_FILE='@@ICON_FILE@@'

case "$0" in
  */*) script_path=$0 ;;
  *) script_path=$(command -v "$0" 2>/dev/null || printf '%s' "$0") ;;
esac
APP_DIR=$(CDPATH= cd -- "$(dirname -- "$script_path")" && pwd)

APP_PATH="$APP_DIR/$APP_NAME"
ICON_PATH="$APP_DIR/$ICON_FILE"
OUT_FILE="$PWD/$APP_NAME.desktop"

if [ ! -f "$APP_PATH" ]; then
  printf 'error: executable not found: %s\n' "$APP_PATH" >&2
  exit 1
fi

if [ ! -f "$ICON_PATH" ]; then
  printf 'error: icon not found: %s\n' "$ICON_PATH" >&2
  exit 1
fi

# 从 Windows 交叉打包会丢失可执行权限，这里顺手补上
chmod +x "$APP_PATH" 2>/dev/null || true

# Desktop Entry 规范：Exec 路径用双引号包裹，引号内转义 \ " ` $，% 写作 %%
APP_EXEC=$(printf '%s' "$APP_PATH" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/`/\\`/g' -e 's/\$/\\$/g' -e 's/%/%%/g')

cat > "$OUT_FILE" <<EOF
[Desktop Entry]
Type=Application
Version=1.5
Name=$APP_NAME
Comment=Launch $APP_NAME
Exec="$APP_EXEC"
Path=$APP_DIR
Icon=$ICON_PATH
Terminal=false
Categories=Utility;
StartupNotify=true
EOF

chmod +x "$OUT_FILE" 2>/dev/null || true

printf 'Generated: %s\n' "$OUT_FILE"
