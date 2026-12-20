# IslandReplyHook — 纯手机 Frida 脚本

把微信/QQ 的隐藏通知回复动作打开，供支持 RemoteInput / CarExtender 的 LiquidIsland 使用。

- 微信 8.0.81：Hook `rv1.a.d()/f()/b()`，强制生成已有的 CarExtender 回复数据。
- QQ 9.3.10：Hook `NotificationReplyApiImpl.isReplyNotificationEnabled(int)`，强制打开标准 `RemoteInput` 回复按钮。
- 不装 LSP 模块，不改微信/QQ APK，全程在一台手机上完成。

## 下载

- 脚本：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js>
- 说明：<https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/README.md>

## 测试者手机准备

- 已 root 的手机（临时 root 或完整 root 均可）
- 安装 Termux（F-Droid 或 Termux GitHub 版本）
- 手机上已有 LiquidIsland（微信 CarExtender 路线要用支持解析 CarExtender 的版本；本仓库只提供脚本）
- 命令中统一使用目录 `/sdcard/Download/IslandReplyFrida/`

## 1. 安装 Frida 客户端

Termux 原生 Python 没有 Frida 的 Android wheel，先在 Termux 里进入 proot Ubuntu：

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

记下版本号。

## 2. 下载脚本和 frida-server

在 Ubuntu 终端执行：

```bash
mkdir -p /sdcard/Download/IslandReplyFrida
cd /sdcard/Download/IslandReplyFrida
curl -L -o island-reply-hook.js 'https://gh-proxy.com/https://raw.githubusercontent.com/LXHei1314/island-reply-hook/main/island-reply-hook.js'
VER=$(frida --version)
curl -L -o frida-server.xz "https://gh-proxy.com/https://github.com/frida/frida/releases/download/${VER}/frida-server-${VER}-android-arm64.xz"
xz -d frida-server.xz
chmod 755 frida-server
```

## 3. 启动 frida-server

另开 Termux 窗口（或使用手机 root 工具提供的真实 root shell）：

```sh
su -c 'cp /sdcard/Download/IslandReplyFrida/frida-server /data/local/tmp/frida-server; chmod 755 /data/local/tmp/frida-server; /data/local/tmp/frida-server &'
```

没有 `su` 命令时，就在 root 工具给出的 root shell 里执行同一组命令。proot 里模拟的 root 对微信/QQ 无效。

## 4. 运行脚本

切回 Ubuntu 终端：

微信：

```bash
cd /sdcard/Download/IslandReplyFrida
frida -H 127.0.0.1:27042 -f com.tencent.mm -l island-reply-hook.js -o wx-frida.log
```

QQ：

```bash
cd /sdcard/Download/IslandReplyFrida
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

日志在手机目录：

```text
/sdcard/Download/IslandReplyFrida/wx-frida.log
/sdcard/Download/IslandReplyFrida/qq-frida.log
```

在 Ubuntu 终端查看：

```bash
cd /sdcard/Download/IslandReplyFrida
cat wx-frida.log
```

也可以打开手机文件管理器，进入 `Download/IslandReplyFrida`，长按 `wx-frida.log` 或 `qq-frida.log` 分享，或打开后全选复制。

## 说明

- 适用版本：微信 8.0.81、QQ 9.3.10；其他版本类名会变化，日志会显示 Hook 失败。
- 微信 CarExtender 回复动作需要配套的 LiquidIsland 版本解析；QQ 通知本身带标准 RemoteInput 时普通版本即可。
- 重启手机后临时 root 和 frida-server 都会消失，重新执行第 3 步即可。
