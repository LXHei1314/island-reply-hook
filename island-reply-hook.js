'use strict';

function tag(line) {
    console.log('[IslandReplyHook] ' + line);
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

        // 微信 8.0.81：抓“回复发出去”的广播入口
        try {
            var WxReply = Java.use('com.tencent.mm.plugin.auto.service.MMAutoMessageReplyReceiver');
            var wxOnReceive = WxReply.onReceive;
            WxReply.onReceive.implementation = function (context, intent) {
                tag('微信回复接收器 onReceive -> 触发发送');
                return wxOnReceive.call(this, context, intent);
            };
            tag('微信发送日志 Hook 已安装');
        } catch (e) {
            tag('微信发送日志 Hook 失败: ' + e);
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

        // QQ 9.3.10：抓“回复发出去”的通知广播入口
        try {
            var QqReceiver = Java.use('com.tencent.qqnt.notification.logic.NotificationBroadcastReceiver');
            var qqOnReceive = QqReceiver.onReceive;
            QqReceiver.onReceive.implementation = function (context, intent) {
                tag('QQ 通知广播 onReceive -> 触发发送/操作');
                return qqOnReceive.call(this, context, intent);
            };
            tag('QQ 发送日志 Hook 已安装');
        } catch (e) {
            tag('QQ 发送日志 Hook 失败: ' + e);
        }
    });
}
