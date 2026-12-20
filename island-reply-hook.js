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
            tag('微信 Hook 失败（可能版本/类名不匹配）: ' + e);
        }

        // QQ 9.3.10：强制打开通知回复按钮
        try {
            var QqReply = Java.use('com.tencent.mobileqq.notification.api.impl.NotificationReplyApiImpl');
            QqReply.isReplyNotificationEnabled.implementation = function (chatType) {
                tag('QQ isReplyNotificationEnabled(chatType=' + chatType + ') -> true');
                return true;
            };
            tag('QQ Hook 已安装');
        } catch (e) {
            tag('QQ Hook 失败（可能版本/类名不匹配）: ' + e);
        }
    });
}
