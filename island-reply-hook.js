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

function remoteResults(intent) {
    try {
        return Java.use('android.app.RemoteInput').getResultsFromIntent(intent);
    } catch (e) {}
    try {
        return Java.use('androidx.core.app.RemoteInput').getResultsFromIntent(intent);
    } catch (e) {}
    return null;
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
    tag('Java runtime 不可用；请确认已 attach 到 Android 目标进程');
} else {
    Java.perform(function () {
        // 微信 8.0.81：强制 CarExtender 回复数据在非车机模式下生成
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
            tag('微信 Hook 已安装');
        } catch (e) {
            tag('微信 Hook 失败: ' + e);
        }

        // 微信 8.0.81：抓“回复发出去”的广播入口并解析回复文本
        try {
            var WxReply = Java.use('com.tencent.mm.plugin.auto.service.MMAutoMessageReplyReceiver');
            var wxOverload = WxReply.onReceive.overload('android.content.Context', 'android.content.Intent');
            var wxOrig = wxOverload;
            wxOverload.implementation = function (context, intent) {
                try {
                    var user = intent.getStringExtra('key_username');
                    var bundle = remoteResults(intent);
                    var text = bundle ? bundle.getCharSequence('key_voice_reply_text') : null;
                    tag('微信发出回复 to=' + safeString(user) + ' text=' + safeString(text));
                } catch (e) {
                    tag('微信发出回复解析失败: ' + e);
                }
                return wxOrig.call(this, context, intent);
            };
            tag('微信发送 Hook 已安装');
        } catch (e) {
            tag('微信发送 Hook 失败: ' + e);
        }

        // 微信 8.0.81：抓真正的发送接口 iy5.c5.gk(username, content, chatType, flag)
        try {
            var WxSend = Java.use('iy5.c5');
            var wxGk = WxSend.gk.overload('java.lang.String', 'java.lang.String', 'int', 'int');
            var wxGkOrig = wxGk;
            wxGk.implementation = function (username, content, chatType, flag) {
                tag('微信发送接口 iy5.c5.gk to=' + safeString(username) + ' text=' + safeString(content)
                    + ' chatType=' + chatType + ' flag=' + flag);
                return wxGkOrig.call(this, username, content, chatType, flag);
            };
            tag('微信发送接口 Hook 已安装');
        } catch (e) {
            tag('微信发送接口 Hook 失败: ' + e);
        }

        // QQ 9.3.10：强制打开回复按钮
        try {
            var QqReply = Java.use('com.tencent.mobileqq.notification.api.impl.NotificationReplyApiImpl');
            QqReply.isReplyNotificationEnabled.implementation = function (chatType) {
                tag('QQ isReplyNotificationEnabled(chatType=' + chatType + ') -> true');
                return true;
            };
            tag('QQ Hook 已安装');
        } catch (e) {
            tag('QQ Hook 失败: ' + e);
        }

        // QQ 9.3.10：抓“回复发出去”的通知广播入口并解析回复文本
        try {
            var QqReceiver = Java.use('com.tencent.qqnt.notification.logic.NotificationBroadcastReceiver');
            var qqOverload = QqReceiver.onReceive.overload('mqq.app.AppRuntime', 'android.content.Context', 'android.content.Intent');
            var qqOrig = qqOverload;
            qqOverload.implementation = function (appRuntime, context, intent) {
                try {
                    var action = intent.getAction();
                    if (action && action == 'com.tencent.mobileqq.notification.action.reply') {
                        var peer = intent.getStringExtra('key_peerId');
                        var chatName = intent.getStringExtra('key_chat_name');
                        var chatType = intent.getIntExtra('key_chat_type', 0);
                        var notifyId = intent.getIntExtra('notification_reply_notify_id', 0);
                        var bundle = remoteResults(intent);
                        var text = bundle ? bundle.getString('notification_reply_content') : null;
                        tag('QQ 发出回复 peer=' + safeString(peer) + ' chatName=' + safeString(chatName)
                            + ' chatType=' + chatType + ' notifyId=' + notifyId + ' text=' + safeString(text));
                    } else {
                        tag('QQ 通知广播 action=' + safeString(action));
                    }
                } catch (e) {
                    tag('QQ 发出回复解析失败: ' + e);
                }
                return qqOrig.call(this, appRuntime, context, intent);
            };
            tag('QQ 发送 Hook 已安装');
        } catch (e) {
            tag('QQ 发送 Hook 失败: ' + e);
        }

        // QQ 9.3.10：抓真正的发送接口 bi.sendText(peerUid, chatType, replyContent)
        try {
            var QqSend = Java.use('com.tencent.mobileqq.startup.task.bi');
            var qqSend = QqSend.sendText.overload('java.lang.String', 'int', 'java.lang.String');
            var qqSendOrig = qqSend;
            qqSend.implementation = function (peerUid, chatType, replyContent) {
                tag('QQ 发送接口 bi.sendText peer=' + safeString(peerUid) + ' chatType=' + chatType
                    + ' text=' + safeString(replyContent));
                return qqSendOrig.call(this, peerUid, chatType, replyContent);
            };
            tag('QQ 发送接口 Hook 已安装');
        } catch (e) {
            tag('QQ 发送接口 Hook 失败: ' + e);
        }

        // 收到消息：从目标 App 的通知内容抓取标题和正文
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
