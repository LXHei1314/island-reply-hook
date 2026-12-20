# IslandReplyHook — 纯 Frida 脚本

把微信/QQ 的隐藏通知回复动作打开，供支持 RemoteInput / CarExtender 的 LiquidIsland 使用。

- 微信 8.0.81：Hook `rv1.a.d()/f()/b()`，强制生成已有的 CarExtender 回复数据。
- QQ 9.3.10：Hook `NotificationReplyApiImpl.isReplyNotificationEnabled(int)`，强制打开标准 `RemoteInput` 回复按钮。
- 不需要安装 LSP 模块，不需要修改微信/QQ APK。

## 下载（国内镜像）

- 脚本：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js>
- 说明：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/README.md>

## 需要准备

- 有临时 root 或完整 root 的手机
- 与电脑/手机客户端版本一致的 `frida-server`（本机为 arm64）
- 手机端或电脑端的 `frida-tools`
- 支持解析 `RemoteInput` / `CarExtender` 回复动作的 LiquidIsland 版本（脚本本身不包含 App）

## 纯手机使用

1. 手机终端确认 Frida 版本并启动 frida-server（root shell 中执行）：

```sh
frida --version
cp frida-server /data/local/tmp/frida-server
chmod 755 /data/local/tmp/frida-server
/data/local/tmp/frida-server &
```

2. 把 `island-reply-hook.js` 放到当前目录，运行：

```bash
frida -H 127.0.0.1:27042 -f com.tencent.mm -l island-reply-hook.js -o wx-frida.log
# 或
frida -H 127.0.0.1:27042 -f com.tencent.mobileqq -l island-reply-hook.js -o qq-frida.log
```

3. 看到 `Hook 已安装` 后不要关闭终端，把微信/QQ 切到后台，用另一个账号发 1–2 条消息。
   - 微信日志应出现 `微信 rv1.a.d()/f()/b() -> true`
   - QQ 日志应出现 `QQ isReplyNotificationEnabled(chatType=...) -> true`
4. 收消息后看灵动岛是否出现回复入口，点开输入并发送，确认对方实际收到。

## 用电脑控制手机时

```bash
adb push frida-server /data/local/tmp/frida-server
adb shell su -c 'chmod 755 /data/local/tmp/frida-server'
adb shell su -c '/data/local/tmp/frida-server &'
adb forward tcp:27042 tcp:27042
frida -U -f com.tencent.mm -l island-reply-hook.js -o wx-frida.log
# 或
frida -U -f com.tencent.mobileqq -l island-reply-hook.js -o qq-frida.log
```

## 日志在哪里

日志由运行命令的终端当前目录生成：

- `wx-frida.log`
- `qq-frida.log`

终端也会实时打印：

```text
[IslandReplyHook] 微信 Hook 已安装
[IslandReplyHook] 微信 rv1.a.d() -> true
```

复制日志：

```bash
cat wx-frida.log
cp wx-frida.log /storage/emulated/0/DSH-Go/IslandReplyFrida/
```

## 注意

- 只适用于微信 8.0.81、QQ 9.3.10；其他版本类名可能不同，日志会显示 Hook 失败。
- 微信必须搭配能解析 CarExtender 的 LiquidIsland 版本；QQ 若通知本身带标准 RemoteInput，普通版本即可接收。
- 需要真实 root 启动 frida-server；proot 里模拟的 root 对微信/QQ 进程无效。
- 重启手机后临时 root 和 frida-server 都会消失，需要重新操作。
