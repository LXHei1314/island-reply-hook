# IslandReplyHook — 纯手机 Frida 脚本

把微信/QQ 的隐藏通知回复动作打开，供支持 RemoteInput / CarExtender 的 LiquidIsland 使用。

- 微信 8.0.81：Hook `rv1.a.d()/f()/b()`，强制生成已有的 CarExtender 回复数据。
- QQ 9.3.10：Hook `NotificationReplyApiImpl.isReplyNotificationEnabled(int)`，强制打开标准 `RemoteInput` 回复按钮。
- 不需要安装 LSP 模块，不需要改微信/QQ APK，全程在手机内完成。

## 下载

- 脚本：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js>
- 说明：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/README.md>

## 准备

- 已 root 的手机（临时 root 或完整 root 均可）
- 手机内的 Frida 客户端（DSH Go 的 Ubuntu 终端或 Termux）
- 与 Frida 客户端同版本的 arm64 `frida-server`
- 已安装支持 `RemoteInput` / `CarExtender` 的 LiquidIsland

## 1. 查看 Frida 版本

手机终端执行：

```bash
python3 -m pip install frida-tools
frida --version
```

下面命令以 `17.32.1` 为例；实际版本不同时，把下载链接里的版本号换掉。

## 2. 下载 frida-server

```bash
cd /storage/emulated/0/DSH-Go/IslandReplyFrida
curl -L -o frida-server.xz 'https://gh-proxy.com/https://github.com/frida/frida/releases/download/17.32.1/frida-server-17.32.1-android-arm64.xz'
xz -d frida-server.xz
chmod 755 frida-server
```

## 3. 启动 frida-server

在手机上的**真实 root shell** 中执行：

```sh
cp /storage/emulated/0/DSH-Go/IslandReplyFrida/frida-server /data/local/tmp/frida-server
chmod 755 /data/local/tmp/frida-server
/data/local/tmp/frida-server &
```

这个 root 终端保持运行。proot 里模拟的 root 无效。

## 4. 运行脚本

在手机普通终端执行。

微信：

```bash
cd /storage/emulated/0/DSH-Go/IslandReplyFrida
frida -H 127.0.0.1:27042 -f com.tencent.mm -l island-reply-hook.js -o wx-frida.log
```

QQ：

```bash
cd /storage/emulated/0/DSH-Go/IslandReplyFrida
frida -H 127.0.0.1:27042 -f com.tencent.mobileqq -l island-reply-hook.js -o qq-frida.log
```

## 5. 测试流程

1. 终端出现 `Hook 已安装`。
2. 把微信/QQ 切到后台。
3. 用另一个账号向这台手机发 1–2 条消息。
4. 终端出现：
   - 微信：`微信 rv1.a.d() -> true`
   - QQ：`QQ isReplyNotificationEnabled(chatType=...) -> true`
5. 灵动岛出现回复入口后，输入文字发送，确认对方收到。

## 6. 日志位置与复制

日志就在手机上的脚本目录：

```text
/storage/emulated/0/DSH-Go/IslandReplyFrida/wx-frida.log
/storage/emulated/0/DSH-Go/IslandReplyFrida/qq-frida.log
```

终端查看：

```bash
cd /storage/emulated/0/DSH-Go/IslandReplyFrida
cat wx-frida.log
```

也可以打开手机文件管理器，进入 `DSH-Go/IslandReplyFrida`，长按 `wx-frida.log` 或 `qq-frida.log` 分享，或打开后全选复制。

## 说明

- 适用版本：微信 8.0.81、QQ 9.3.10；其他版本类名会变化，日志里会显示 Hook 失败。
- 微信 CarExtender 回复动作需要配套的 LiquidIsland 版本解析；QQ 通知本身带标准 RemoteInput 时普通版本即可。
- 重启手机后临时 root 和 frida-server 都会消失，按步骤 3 重新启动即可。
