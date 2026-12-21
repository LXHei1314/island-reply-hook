'use strict';

function tag(line) {
    console.log('[IslandReplyHook] ' + line);
}

function safeString(v) {
    try {
        return v === null || v === undefined ? '' : String(v);
    } catch (e) {
        return '';
    }
}

function logNotification(n) {
    try {
        if (n === null || n === undefined) return;
        var raw = n.extras;
        var ex = raw && raw.value !== undefined ? raw.value : raw;
        if (ex === null || ex === undefined) return;
        var title = ex.getCharSequence('android.title');
        var text = ex.getCharSequence('android.bigText');
        if (text === null) text = ex.getCharSequence('android.text');
        tag('收到消息 title=' + safeString(title) + ' text=' + safeString(text));
    } catch (e) {
        tag('收到消息解析失败: ' + e);
    }
}

// frida-java-bridge 首次 Java.use 时会调用 art::Runtime::EnsurePluginLoaded 加载
// libopenjdkjvmti.so；部分机型/ART 上该调用会 access violation。这里让它返回 false，
// 桥会改走无 JVMTI 的 ART 结构回退路径。
function skipJvmtiPluginLoad() {
    try {
        var mods = Process.enumerateModules().filter(function (m) {
            return /^lib(art|dvm)\.so$/.test(m.name) && !/\/system\/fake-libs/.test(m.path);
        });
        if (mods.length === 0) return;
        var sym = '_ZN3art7Runtime18EnsurePluginLoadedEPKcPNSt3__112basic_stringIcNS3_11char_traitsIcEENS3_9allocatorIcEEEE';
        var addr = mods[0].findExportByName(sym);
        if (addr === null) addr = mods[0].findSymbolByName(sym);
        if (addr === null) return;
        Interceptor.replace(addr, new NativeCallback(function () {
            return 0;
        }, 'bool', ['pointer', 'pointer', 'pointer']));
        tag('已跳过 JVMTI 插件加载');
    } catch (e) {
        tag('跳过 JVMTI 插件加载失败: ' + e);
    }
}

skipJvmtiPluginLoad();

if (!Java.available) {
    tag('Java runtime 不可用');
} else {
    try {
        Java.perform(function () {
        // 微信 8.0.81：开启 CarExtender 回复数据
        try {
            var Auto = Java.use('rv1.a');
            Auto.d.implementation = function () {
                tag('微信 rv1.a.d() -> true');
                return true;
            };
            Auto.f.implementation = function () {
                tag('微信 rv1.a.f() -> true');
                return true;
            };
            Auto.b.implementation = function () {
                tag('微信 rv1.a.b() -> true');
                return true;
            };
            tag('微信回复开关 Hook 已安装');
        } catch (e) {
            tag('微信回复开关 Hook 失败: ' + e);
        }

        // 微信真正的发送接口
        try {
            var WxSend = Java.use('iy5.c5');
            var wxGk = WxSend.gk.overload('java.lang.String', 'java.lang.String', 'int', 'int');
            var wxOrig = wxGk;
            wxGk.implementation = function (username, content, chatType, flag) {
                tag('微信发送接口 iy5.c5.gk to=' + safeString(username)
                    + ' text=' + safeString(content)
                    + ' chatType=' + chatType + ' flag=' + flag);
                return wxOrig.call(this, username, content, chatType, flag);
            };
            tag('微信发送接口 Hook 已安装');
        } catch (e) {
            tag('微信发送接口 Hook 失败: ' + e);
        }

        // QQ 9.3.10：打开回复按钮
        try {
            var QqReply = Java.use('com.tencent.mobileqq.notification.api.impl.NotificationReplyApiImpl');
            QqReply.isReplyNotificationEnabled.implementation = function (chatType) {
                tag('QQ isReplyNotificationEnabled(chatType=' + chatType + ') -> true');
                return true;
            };
            tag('QQ 回复开关 Hook 已安装');
        } catch (e) {
            tag('QQ 回复开关 Hook 失败: ' + e);
        }

        // QQ 真正的发送接口实现
        try {
            var QqSend = Java.use('com.tencent.qqnt.aio.api.impl.MsgSendHelperImpl');
            var qqSendText = QqSend.sendText.overload('java.lang.String', 'int', 'java.lang.String');
            var qqOrig = qqSendText;
            qqSendText.implementation = function (peerUid, chatType, content) {
                tag('QQ 发送接口 MsgSendHelperImpl.sendText peer=' + safeString(peerUid)
                    + ' chatType=' + chatType + ' text=' + safeString(content));
                return qqOrig.call(this, peerUid, chatType, content);
            };
            tag('QQ 发送接口 Hook 已安装');
        } catch (e) {
            tag('QQ 发送接口 Hook 失败: ' + e);
        }

        // 接收消息：从目标 App 的通知抓取标题和正文
        try {
            var NM = Java.use('android.app.NotificationManager');
            var n2 = NM.notify.overload('int', 'android.app.Notification');
            var n2Orig = n2;
            n2.implementation = function (id, notification) {
                logNotification(notification);
                return n2Orig.call(this, id, notification);
            };
            var n3 = NM.notify.overload('java.lang.String', 'int', 'android.app.Notification');
            var n3Orig = n3;
            n3.implementation = function (tagName, id, notification) {
                logNotification(notification);
                return n3Orig.call(this, tagName, id, notification);
            };
            tag('收到消息 Hook 已安装');
        } catch (e) {
            tag('收到消息 Hook 失败: ' + e);
        }
        });
    } catch (e) {
        tag('Java Hook 初始化失败: ' + e);
    }
}
