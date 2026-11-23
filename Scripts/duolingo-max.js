/**
 * Duolingo Max 解锁 — Surge http-response 适配版
 *
 * 适配要点（相对 Loon/QuanX/Shadowrocket 原版）：
 *  1. 只返回 body，不返回 headers：Surge 在脚本替换 body 后会自行以
 *     Content-Length 重新封装响应并压缩，返回 headers 反而可能引入
 *     content-length / content-encoding 冲突（原版 ProxyPin 脚本手动写
 *     content-length，在 Surge 下应删除）。
 *  2. 遍历 batch 中所有子响应，而不是只改 responses[0]：英语等课程会把
 *     用户对象放在后面的下标，原版因此会“部分课程失效”。
 *  3. 先用 subscriberLevel / shopItems 作为签名做零解析快路径：10MB 级
 *     非用户数据的 batch 直接原样放行，避免无谓的 JSON.parse 内存与耗时。
 *  4. 幂等：已有 gold_subscription 时不再重复 push，过期才续期；重复请求
 *     不会让 shopItems 越堆越多。
 *  5. 兼容 users/* 单对象响应（无 responses 包装时直接改顶层对象）。
 *
 * 注意：本脚本要求 Surge 已对 duolingo 相关域名开启 MITM。脚本超时/大响应
 * 上限由模块里的 timeout / max-size 控制，详见 DuolingoMax.sgmodule。
 */

(function () {
  'use strict';

  var TAG = '[DuolingoMax]';
  var ONE_YEAR = 31536000;

  function log(msg) {
    try { console.log(TAG + ' ' + msg); } catch (e) { /* 早期引擎无 console 时忽略 */ }
  }

  function nowSec() {
    return Math.floor(Date.now() / 1000);
  }

  /** 判断一个对象是否像 Duolingo 的用户数据（用于避免误改其它 JSON）。 */
  function isUserData(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
    var hasMember =
      ('subscriberLevel' in o) || ('shopItems' in o) || ('trackingProperties' in o);
    if (!hasMember) return false;
    return ('id' in o) || ('username' in o) || ('email' in o);
  }

  /** 用户数据可能直接返回，也可能包在 { user: {...} } 里。 */
  function findUserData(o) {
    if (isUserData(o)) return o;
    if (o && typeof o === 'object' && o.user && isUserData(o.user)) return o.user;
    return null;
  }

  /**
   * 幂等写入 Max/Gold 订阅状态。
   * 返回 true 表示对象确实被修改（需要重新序列化）。
   */
  function upsertGold(userdata) {
    var now = nowSec();
    var changed = false;

    if (!Array.isArray(userdata.shopItems)) {
      userdata.shopItems = [];
      changed = true;
    }

    var gold = null;
    for (var i = 0; i < userdata.shopItems.length; i++) {
      var item = userdata.shopItems[i];
      if (item && typeof item === 'object' && item.id === 'gold_subscription') {
        gold = item;
        break;
      }
    }

    var targetExpiration = now + ONE_YEAR;

    if (!gold) {
      userdata.shopItems.push({
        id: 'gold_subscription',
        purchaseDate: now - 172800,
        purchasePrice: 0,
        subscriptionInfo: {
          expectedExpiration: targetExpiration,
          productId: 'com.duolingo.DuolingoMobile.subscription.Gold.TwelveMonth.24Q2Max.168',
          renewer: 'APPLE',
          renewing: true,
          tier: 'twelve_month',
          type: 'gold'
        }
      });
      changed = true;
    } else {
      var info = gold.subscriptionInfo;
      if (!info || typeof info !== 'object') {
        info = gold.subscriptionInfo = {};
        changed = true;
      }
      // 剩余有效期不足半年才续期，避免每次响应都改写到未来一年导致大小不变但内容漂移。
      if (!(typeof info.expectedExpiration === 'number' && info.expectedExpiration > now + ONE_YEAR / 2)) {
        info.expectedExpiration = targetExpiration;
        changed = true;
      }
      if (info.renewing !== true) { info.renewing = true; changed = true; }
      if (info.renewer !== 'APPLE') { info.renewer = 'APPLE'; changed = true; }
      if (info.type !== 'gold') { info.type = 'gold'; changed = true; }
      if (info.tier !== 'twelve_month') { info.tier = 'twelve_month'; changed = true; }
      if (info.productId !== 'com.duolingo.DuolingoMobile.subscription.Gold.TwelveMonth.24Q2Max.168') {
        info.productId = 'com.duolingo.DuolingoMobile.subscription.Gold.TwelveMonth.24Q2Max.168';
        changed = true;
      }
    }

    if (userdata.subscriberLevel !== 'GOLD') {
      userdata.subscriberLevel = 'GOLD';
      changed = true;
    }

    if (!userdata.trackingProperties || typeof userdata.trackingProperties !== 'object') {
      userdata.trackingProperties = {};
      changed = true;
    }
    var props = [
      'has_item_immersive_subscription',
      'has_item_premium_subscription',
      'has_item_live_subscription',
      'has_item_gold_subscription',
      'has_item_max_subscription'
    ];
    for (var p = 0; p < props.length; p++) {
      if (userdata.trackingProperties[props[p]] !== true) {
        userdata.trackingProperties[props[p]] = true;
        changed = true;
      }
    }

    return changed;
  }

  /**
   * 处理一个 JSON 字符串（batch 子响应 body / 顶层 body）。
   * 命中且确有改动时返回新字符串，否则返回 null。
   */
  function patchJsonString(str) {
    if (typeof str !== 'string' || str.length < 2) return null;
    // 零解析快路径：没有用户订阅字段的响应（多数课程数据）直接跳过。
    if (str.indexOf('subscriberLevel') === -1 && str.indexOf('shopItems') === -1) return null;

    var parsed;
    try {
      parsed = JSON.parse(str);
    } catch (e) {
      return null;
    }

    var target = findUserData(parsed);
    if (!target || !upsertGold(target)) return null;
    return JSON.stringify(parsed);
  }

  function main() {
    var finished = false;
    function finish(result) {
      if (finished) return;
      finished = true;
      $done(result || {});
    }

    if (typeof $response === 'undefined' || !$response) return finish({});

    var body = $response.body;
    if (typeof body !== 'string' || body.length === 0) return finish({});

    // 去掉 BOM，某些服务端会在 JSON 前带 U+FEFF。
    if (body.charCodeAt(0) === 0xFEFF) body = body.slice(1);

    // 顶层快路径：整包都不含订阅字段时不做 JSON.parse（10MB 课程包的关键优化）。
    if (body.indexOf('subscriberLevel') === -1 && body.indexOf('shopItems') === -1) {
      return finish({});
    }

    var obj;
    try {
      obj = JSON.parse(body);
    } catch (e) {
      log('响应不是合法 JSON，原样放行');
      return finish({});
    }

    var changed = false;

    if (obj && typeof obj === 'object' && Array.isArray(obj.responses)) {
      // Duolingo batch：每个子响应自带 body（JSON 字符串）。
      for (var i = 0; i < obj.responses.length; i++) {
        var sub = obj.responses[i];
        if (!sub || typeof sub !== 'object') continue;

        if (typeof sub.body === 'string') {
          var patched = patchJsonString(sub.body);
          if (patched !== null) {
            sub.body = patched;
            changed = true;
            log('已改写 responses[' + i + ']');
          }
        } else if (sub.body && typeof sub.body === 'object') {
          // 少数 batch 实现直接给对象而不是 JSON 字符串。
          var inline = findUserData(sub.body);
          if (inline && upsertGold(inline)) {
            changed = true;
            log('已改写 responses[' + i + ']（对象）');
          }
        }
      }
    } else {
      var target = findUserData(obj);
      if (target && upsertGold(target)) {
        changed = true;
        log('已改写顶层用户对象');
      }
    }

    if (!changed) return finish({});
    finish({ body: JSON.stringify(obj) });
  }

  try {
    main();
  } catch (e) {
    // 任何异常都原样放行，避免把 app 请求打断。
    log('脚本异常：' + (e && e.message ? e.message : e));
    if (typeof $done === 'function') { try { $done({}); } catch (e2) {} }
  }
})();
