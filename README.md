# IslandReplyHook — 纯手机 Frida 脚本

把微信/QQ 的隐藏通知回复动作打开，供支持 RemoteInput / CarExtender 的 LiquidIsland 使用。

- 微信 8.0.81：Hook `rv1.a.d()/f()/b()`，强制生成已有的 CarExtender 回复数据。
- QQ 9.3.10：Hook `NotificationReplyApiImpl.isReplyNotificationEnabled(int)`，强制打开标准 `RemoteInput` 回复按钮。
- 不装 LSP 模块，不改微信/QQ APK，全程在一台手机上完成。

## 下载

- 脚本：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js>
- 说明：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/README.md>

## 方式一：frida-inject 单文件（不用 Ubuntu）

只需要手机有 root shell，不需要 proot Ubuntu、pip、frida-server。

1. 手机下载这两个文件，直接放在 `/sdcard/Download/`：

```text
https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js
https://gh-proxy.com/https://github.com/frida/frida/releases/download/17.32.1/frida-inject-17.32.1-android-arm64.xz
```

2. 解压 `frida-inject-17.32.1-android-arm64.xz`。手机文件管理器支持 xz 就直接解压；没有就装个 Termux，只执行：

```bash
pkg install xz-utils
cd /sdcard/Download
xz -d frida-inject-17.32.1-android-arm64.xz
```

3. 在手机的真实 root shell 里执行：

```sh
cp /sdcard/Download/frida-inject-17.32.1-android-arm64 /data/local/tmp/frida-inject
chmod 755 /data/local/tmp/frida-inject
```

4. 先用桌面图标打开微信或 QQ，让它保持在后台。

5. 在 root shell 里启动注入并保存日志：

微信：

```sh
/data/local/tmp/frida-inject -n com.tencent.mm -s /sdcard/Download/island-reply-hook.js > /sdcard/Download/wx-frida.log 2>&1 &
```

QQ：

```sh
/data/local/tmp/frida-inject -n com.tencent.mobileqq -s /sdcard/Download/island-reply-hook.js > /sdcard/Download/qq-frida.log 2>&1 &
```

如果 `-n` 找不到进程，用 PID：

```sh
ps -A | grep com.tencent.mm
/data/local/tmp/frida-inject -p <PID> -s /sdcard/Download/island-reply-hook.js > /sdcard/Download/wx-frida.log 2>&1 &
```

6. 查看日志：

```sh
tail -f /sdcard/Download/wx-frida.log
```

## 方式二：Termux + proot Ubuntu（已有 frida CLI 环境时）

Termux 里：

```bash
pkg update
pkg install proot-distro
proot-distro install ubuntu
proot-distro login ubuntu --bind /sdcard:/sdcard
```

进入 Ubuntu 后：

```bash
apt update
apt install -y python3-pip xz-utils curl
pip install frida-tools
frida --version
```

下载脚本和同版本 frida-server：

```bash
mkdir -p /sdcard/Download
cd /sdcard/Download
curl -L -o island-reply-hook.js 'https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js'
VER=$(frida --version)
curl -L -o frida-server.xz "https://gh-proxy.com/https://github.com/frida/frida/releases/download/${VER}/frida-server-${VER}-android-arm64.xz"
xz -d frida-server.xz
chmod 755 frida-server
```

真实 root shell 里启动：

```sh
su -c 'cp /sdcard/Download/frida-server /data/local/tmp/frida-server; chmod 755 /data/local/tmp/frida-server; /data/local/tmp/frida-server &'
```

Ubuntu 终端里运行：

```bash
cd /sdcard/Download
frida -H 127.0.0.1:27042 -f com.tencent.mm -l island-reply-hook.js -o wx-frida.log
# QQ
frida -H 127.0.0.1:27042 -f com.tencent.mobileqq -l island-reply-hook.js -o qq-frida.log
```

## 测试流程

1. 日志里出现 `Hook 已安装`。
2. 把微信/QQ 切到后台。
3. 用另一个账号向这台手机发 1–2 条消息，日志出现：
   - `收到消息 title=... text=...`
   - 微信：`微信 rv1.a.d() -> true`
   - QQ：`QQ isReplyNotificationEnabled(chatType=...) -> true`
4. 灵动岛出现回复入口后，输入文字发送，日志出现真正的发送接口调用：
   - 微信：`微信发送接口 iy5.c5.gk to=... text=... chatType=... flag=...`
   - QQ：`QQ 发送接口 bi.sendText peer=... chatType=... text=...`
   同时可能出现接收器日志：`微信发出回复 ...` / `QQ 发出回复 ...`
5. 确认对方收到回复。

## 日志位置与复制

两种方式的日志都在：

```text
/sdcard/Download/wx-frida.log
/sdcard/Download/qq-frida.log
```

手机文件管理器进入 `Download`，长按 `wx-frida.log` 或 `qq-frida.log` 分享；打开文件后全选复制。

## 说明

- 适用版本：微信 8.0.81、QQ 9.3.10；其他版本类名会变化，日志显示 Hook 失败。
- 发送接口日志来自通知/灵动岛回复链路（微信 `iy5.c5.gk`、QQ `bi.sendText`）；目标 App 的通知内容也会被记录。
- 微信 CarExtender 回复动作需要支持解析 CarExtender 的 LiquidIsland 版本；QQ 通知自带标准 RemoteInput 时普通版本可接。
- frida-inject/frida-server 要在真实 Android root shell 运行；proot 里模拟的 root 无效。
- 重启手机后临时 root 消失，重新执行 root 步骤即可。
