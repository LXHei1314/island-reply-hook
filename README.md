# IslandReplyHook — 纯手机 Frida 脚本

用 Frida 抓取微信/QQ 消息接收，并在灵动岛回复时调用真正发送接口。

- 微信 8.0.81：Hook `rv1.a.d()/f()/b()` 打开 CarExtender 回复数据；发送接口 `iy5.c5.gk`。
- QQ 9.3.10：Hook `NotificationReplyApiImpl.isReplyNotificationEnabled(int)` 打开回复按钮；发送接口 `MsgSendHelperImpl.sendText`。
- 只用手机 root shell + frida-inject 单文件，不安装别的软件。

## 文件直接放在 Download

```text
/sdcard/Download/island-reply-hook.js
/sdcard/Download/README.md
```

## 下载

- 脚本：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js>
- 说明：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/README.md>
- frida-inject（17.32.1 arm64）：<https://gh-proxy.com/https://github.com/frida/frida/releases/download/17.32.1/frida-inject-17.32.1-android-arm64.xz>

## 使用

1. 两个文件直接保存到 `/sdcard/Download/`，`frida-inject-17.32.1-android-arm64.xz` 也放这里。
2. 用手机文件管理器解压 `frida-inject-17.32.1-android-arm64.xz`，得到 `frida-inject-17.32.1-android-arm64`。
3. root shell 执行：

```sh
cp /sdcard/Download/frida-inject-17.32.1-android-arm64 /data/local/tmp/frida-inject
chmod 755 /data/local/tmp/frida-inject
```

4. 先打开微信或 QQ，再切到后台。
5. root shell 执行注入并保存日志。

微信：

```sh
/data/local/tmp/frida-inject -n com.tencent.mm -s /sdcard/Download/island-reply-hook.js > /sdcard/Download/wx-frida.log 2>&1 &
```

QQ：

```sh
/data/local/tmp/frida-inject -n com.tencent.mobileqq -s /sdcard/Download/island-reply-hook.js > /sdcard/Download/qq-frida.log 2>&1 &
```

`-n` 找不到进程时，用 `ps -A | grep com.tencent.mm` 获取 PID，再换成 `-p <PID>`。

## 日志

日志直接在 Download：

```text
/sdcard/Download/wx-frida.log
/sdcard/Download/qq-frida.log
```

手机文件管理器进入 `Download`，长按日志文件分享或打开后复制。

日志内容：

```text
收到消息 title=... text=...

微信发送接口 iy5.c5.gk to=... text=... chatType=... flag=...

QQ 发送接口 MsgSendHelperImpl.sendText peer=... chatType=... text=...
```

收到消息时出现 `收到消息 ...`；通过在灵动岛回复发送后出现对应发送接口日志。
