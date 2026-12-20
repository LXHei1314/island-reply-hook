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

if (!Java.available) {
    tag('Java runtime 不可用');
} else {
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
}
