/* ============================================================
   سوقي — شحن شدات ببجي موبايل
   الخطوات: الدخول ← الباقات ← ID اللاعب ← تأكيد ← دفع ← واتساب
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.SOUQI_CONFIG || {};
  var PACKAGES = window.SOUQI_PACKAGES || [];
  var app = document.getElementById('app');

  var S = {
    session: read('souqi.session', null),
    step: 'home',
    uc: null,
    playerId: '',
    method: 'vodafone',
    ref: '',
    orderId: '',
    name: read('souqi.buyerName', ''),
    errField: '',
    rating: 0,
    note: '',
    err: ''
  };

  /* ---------------- أدوات ---------------- */
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function money(n) { return Number(n).toLocaleString('en-US'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function pkg() { for (var i = 0; i < PACKAGES.length; i++) if (PACKAGES[i].uc === S.uc) return PACKAGES[i]; return null; }
  function imgOf(p) { return p.image || ('assets/img/uc/uc-' + p.uc + '.png'); }
  function pay() { return (CFG.payment && CFG.payment[S.method]) || { label: '', value: '', kind: '' }; }
  function payValue() { return String(pay().value || CFG.paymentPlaceholder || '').trim(); }
  function payIsTemp() { return !String(pay().value || '').trim(); }
  function orderName() { return String(S.name || '').trim(); }

  (function () {
    var pay0 = CFG.payment || {};
    var cur = pay0[S.method];
    if (!cur || !String(cur.value || '').trim()) {
      for (var k in pay0) { if (String((pay0[k] || {}).value || '').trim()) { S.method = k; break; } }
    }
  })();

  function methodReady(k) { return !!(CFG.payment && CFG.payment[k] && String(CFG.payment[k].value || '').trim()); }

  var I = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A1.5 1.5 0 0 0 13.5 4H5.5A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4.2 2.9 7.7 7 9 4.1-1.3 7-4.8 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.4 0-1 .1-3.2-.9-2.6-1.2-4.2-3.9-4.3-4.1-.1-.2-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.7 1.1 1.5 1.8 1 .9 1.8 1.2 2.1 1.3.2.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.7-.1 1.1Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.3-3.4 4-5 7-5s5.7 1.6 7 5"/></svg>',
    google: '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.6 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.4 17.7 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.3h12.6c-.3 2.1-1.6 5.2-4.6 7.3l7.7 6c4.5-4.2 6.4-10.3 6.4-17.5Z"/><path fill="#FBBC05" d="M10.5 28.6A14.6 14.6 0 0 1 9.7 24c0-1.6.3-3.2.8-4.6l-7.9-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2Z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.8-5.8l-7.7-6c-2.1 1.4-4.9 2.4-8.1 2.4-6.3 0-11.6-3.9-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48Z"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.2" fill="url(#g)"/><text x="12" y="16.4" text-anchor="middle" font-size="10" font-weight="800" fill="#3A2606" font-family="Cairo,sans-serif">UC</text><defs><linearGradient id="g" x1="4" y1="3" x2="20" y2="21"><stop stop-color="#F6D98A"/><stop offset="1" stop-color="#C08C2C"/></linearGradient></defs></svg>'
  };

  var STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z"/></svg>';

  /* ---------------- نصوص ---------------- */
  function ratingLine() {
    if (!S.rating) return '';
    var line = 'تقييم العميل: ' + S.rating + '/5';
    var n = String(S.note || '').trim();
    if (n) line += ' — ملاحظة: ' + n;
    return line;
  }

  function waRateHref() {
    var num = String(CFG.whatsappNumber || '').replace(/[^\d]/g, '');
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(ratingLine());
  }

  function starsRow() {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<button class="star' + (i <= S.rating ? ' on' : '') + '" data-act="rate" data-n="' + i + '" aria-label="' + i + ' من 5">' + STAR_SVG + '</button>';
    }
    return '<div class="stars" id="stars" role="group" aria-label="تقييم من 5 نجوم">' + out + '</div>';
  }

  function rateBlock() {
    return '<div class="ratebox">' +
      '<div class="ratebox-head"><span class="ratebox-title">قيّم تجربتك</span><span class="ratebox-now" id="rateNow">' + (S.rating ? S.rating + '/5' : '') + '</span></div>' +
      '<p class="ratebox-sub">دوس على النجوم، واكتب ملاحظتك لو حابب — التقييم بيوصلنا مع الطلب.</p>' +
      starsRow() +
      '<label class="lbl" for="note">اكتب ملاحظتك</label>' +
      '<textarea class="input note" id="note" rows="2" placeholder="مثال: الشحن وصل بسرعة">' + esc(S.note) + '</textarea>' +
    '</div>';
  }

  function updateLinks() {
    var a = document.getElementById('waOrder');
    if (a) a.setAttribute('href', waHref());
    var b = document.getElementById('waRate');
    if (b) b.setAttribute('href', waRateHref());
  }

  function orderText() {
    var p = pkg() || { uc: '', price: '' };
    var lines = [
      'طلب شدات ببجي 🎮',
      'الباقة: ' + p.uc + ' UC',
      'السعر: ' + money(p.price) + ' ج.م',
      'ID اللاعب: ' + S.playerId,
      'الاسم: ' + (orderName() || 'بدون اسم'),
      'طريقة الدفع: ' + pay().label
    ];
    if (S.ref) lines.push('رقم العملية: ' + S.ref);
    if (S.orderId) lines.push('رقم الطلب: ' + S.orderId);
    return lines.join('\n');
  }

  function waHref() {
    var num = String(CFG.whatsappNumber || '').replace(/[^\d]/g, '');
    var msg = orderText() + '\nالدفع على: ' + pay().label + ' — ' + payValue();
    var r = ratingLine();
    if (r) msg += '\n' + r;
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
  }

  /* ---------------- شاشة الدخول ---------------- */
  function authView() {
    return '' +
      '<section class="auth">' +
        '<div class="brand"><span class="brand-mark">' + I.coin + '</span><span class="brand-name">' + esc(CFG.siteName || 'سوقي') + '</span></div>' +
        '<div class="auth-hero"><img src="assets/img/uc/uc-325.png" alt="" /></div>' +
        '<div class="auth-copy">' +
          '<h1>اشحن شدات ببجي في دقايق</h1>' +
          '<p>اختار الباقة، اكتب ID اللاعب، وحوّل المبلغ. الشدات بتوصل حسابك بعد ما نتأكد من التحويل.</p>' +
        '</div>' +
        '<ul class="perks">' +
          perk('شحن بالـ ID من غير ما تدخل حسابك') +
          perk('في دقايق بعد تأكيد التحويل') +
          perk('فودافون كاش وإنستاباي') +
        '</ul>' +
        '<div class="auth-actions">' +
          '<div id="google-slot" hidden></div>' +
          '<button class="btn-google" id="demo-signin" data-act="demo-signin">' + I.google + '<span>الدخول بحساب Google</span></button>' +
          '<p class="legal">بالدخول أنت موافق على استخدام الموقع لطلب شحن شدات ببجي موبايل.</p>' +
        '</div>' +
      '</section>';
  }

  function perk(t) {
    return '<li><span class="perk-ico">' + I.check + '</span>' + t + '</li>';
  }

  /* ---------------- الرئيسية ---------------- */
  function homeView() {
    var u = S.session || {};
    return '' +
      '<section class="screen home">' +
        '<header class="topbar">' +
          '<div class="brand"><span class="brand-mark">' + I.coin + '</span><span class="brand-name">' + esc(CFG.siteName || 'سوقي') + '</span></div>' +
          '<button class="avatar" data-act="account" aria-label="حسابي">' + (u.picture ? '<img src="' + esc(u.picture) + '" alt="" />' : I.user) + '</button>' +
        '</header>' +

        '<div class="hero">' +
          '<div class="hero-glow"></div>' +
          '<span class="hero-badge">PUBG MOBILE · UC</span>' +
          '<h1>اشحن شداتك<br>في دقايق</h1>' +
          '<p>شحن بالـ ID من غير ما تدخل حسابك — الشدات بتوصل بعد تأكيد التحويل.</p>' +
          '<div class="hero-chips"><span>' + I.bolt + 'في دقايق بعد التحويل</span><span>' + I.wallet + 'دفع محلي</span><span>' + I.shield + 'دعم على واتساب</span></div>' +
        '</div>' +

        '<div class="ratebar" data-act="open-rate" role="group" aria-label="قيّم تجربتك">' +
          '<div class="ratebar-top">' +
            '<span class="ratebar-t">قيّم تجربتك</span>' +
            '<span class="ratebar-go"><span id="rateNow">' + (S.rating ? S.rating + '/5' : '') + '</span> اكتب ملاحظتك &#8250;</span>' +
          '</div>' +
          starsRow() +
        '</div>' +

        '<div class="sec-head"><h2>اختار الباقة</h2><span>' + PACKAGES.length + ' باقات</span></div>' +
        '<div class="pkgs">' + PACKAGES.map(pkgTile).join('') + '</div>' +

        '<div class="sec-head"><h2>إزاي بتشتري؟</h2></div>' +
        '<ol class="how">' +
          '<li><b>1</b><div><strong>اختار الباقة</strong><span>حدد عدد الشدات اللي محتاجها</span></div></li>' +
          '<li><b>2</b><div><strong>اكتب اسمك والـ ID</strong><span>الـ ID هو الرقم اللي ظاهر في ملفك جوه اللعبة</span></div></li>' +
          '<li><b>3</b><div><strong>حوّل المبلغ</strong><span>على رقم المحفظة اللي بيظهرلك في خطوة الدفع</span></div></li>' +
          '<li><b>4</b><div><strong>ابعت الطلب على واتساب</strong><span>ومعاه سكرين شوت التحويل — وبعدها نأكد ونشحن</span></div></li>' +
        '</ol>' +
        '<p class="foot-note">' + esc(CFG.supportNote || '') + '</p>' +
      '</section>';
  }

  function pkgTile(p) {
    return '' +
      '<button class="pkg" data-act="pick" data-uc="' + p.uc + '">' +
        '<span class="pkg-art"><img src="' + esc(imgOf(p)) + '" alt="' + p.uc + ' UC" loading="lazy" /></span>' +
        '<span class="pkg-foot">' +
          '<span class="pkg-price">' + money(p.price) + ' <i>ج.م</i></span>' +
        '</span>' +
        (p.tag ? '<span class="pkg-tag">' + esc(p.tag) + '</span>' : '') +
      '</button>';
  }

  /* ---------------- خطوة 1: الـ ID ---------------- */
  function flowBar(title, n) {
    return '<header class="flowbar">' +
      '<button class="round-btn back" data-act="back" aria-label="رجوع">' + I.back + '</button>' +
      '<span class="flow-title">' + title + '</span>' +
      '<span class="steps">' + [1, 2, 3, 4].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
    '</header>';
  }

  function miniPkg() {
    var p = pkg(); if (!p) return '';
    return '<div class="mini">' +
      '<img src="' + esc(imgOf(p)) + '" alt="" />' +
      '<div class="mini-info"><strong>' + p.uc + ' UC</strong><span>' + money(p.price) + ' ج.م</span></div>' +
      '<button class="mini-change" data-act="home">تغيير</button>' +
    '</div>';
  }

  function idView() {
    return '' +
      '<section class="screen flow">' +
        flowBar('بيانات الحساب', 1) +
        '<div class="flow-body">' +
          miniPkg() +
          '<label class="lbl" for="pname">اسمك</label>' +
          '<input class="input" id="pname" autocomplete="name" aria-required="true" placeholder="اكتب اسمك" value="' + esc(S.name) + '" />' +
          (S.err && S.errField === 'name' ? '<p class="err">' + esc(S.err) + '</p>' : '') +
          '<label class="lbl" for="pid">ID اللاعب في ببجي موبايل</label>' +
          '<input class="input" id="pid" inputmode="numeric" autocomplete="off" placeholder="اكتب الـ ID هنا" value="' + esc(S.playerId) + '" />' +
          (S.err && S.errField !== 'name' ? '<p class="err">' + esc(S.err) + '</p>' : '') +
          '<p class="hint">الاسم بيظهر في الطلب عشان نعرف نكلم مين. والـ ID تلاقيه جوه اللعبة: الملف الشخصي (Profile) ← تحت اسمك فوق. رقم من 8 لـ 12 رقم.</p>' +
          '<div class="warn">' + I.shield + '<span>اتأكد من الـ ID كويس — الشدات بتروح للـ ID ده على طول ومش بترجع.</span></div>' +
        '</div>' +
        '<div class="cta"><button class="btn primary" data-act="to-confirm">كمل</button></div>' +
      '</section>';
  }

  /* ---------------- خطوة 2: التأكيد ---------------- */
  function confirmView() {
    var p = pkg();
    var methods = Object.keys(CFG.payment || {});
    return '' +
      '<section class="screen flow">' +
        flowBar('تأكيد الطلب', 2) +
        '<div class="flow-body">' +
          '<h3 class="blk-t">طريقة الدفع</h3>' +
          '<div class="methods">' + methods.map(function (k) {
            var m = CFG.payment[k];
            var ready = methodReady(k);
            return '<button class="pm" data-act="' + (ready ? 'method' : 'noop') + '" data-m="' + k + '" aria-selected="' + (ready && k === S.method) + '"' + (ready ? '' : ' disabled aria-disabled="true"') + '>' +
              '<span class="pm-ico">' + I.wallet + '</span>' +
              '<span class="pm-txt"><strong>' + esc(m.label) + (ready ? '' : ' <em class="soon">قريبًا</em>') + '</strong><span>' + (ready ? esc(m.kind) : 'الرقم مش متاح لسه') + '</span></span>' +
              '<span class="pm-radio"></span>' +
            '</button>';
          }).join('') + '</div>' +
          '<p class="pm-note">الدفع دلوقتي بفودافون كاش بس. إنستاباي وباي موبايل هيتفتحوا أول ما الأرقام توصلنا.</p>' +

          '<div class="copybox">' +
            '<div class="copybox-head"><span>ملخص الطلب</span><button data-act="copy-summary">' + I.copy + 'نسخ</button></div>' +
            '<pre id="summaryText">' + esc(orderText()) + '</pre>' +
          '</div>' +
        '</div>' +
        '<div class="cta total-bar">' +
          '<div class="total"><span>الإجمالي</span><b>' + money(p.price) + ' ج.م</b></div>' +
          '<button class="btn primary" data-act="to-pay">كمّل للدفع</button>' +
        '</div>' +
      '</section>';
  }

  function row(k, v) {
    return '<div class="sum-row"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>';
  }

  /* ---------------- خطوة 3: الدفع ---------------- */
  function payView() {
    var p = pkg(); var m = pay();
    return '' +
      '<section class="screen flow">' +
        flowBar('الدفع', 3) +
        '<div class="flow-body">' +
          '<div class="paybox">' +
            '<span class="paybox-lbl">حوّل ' + money(p.price) + ' ج.م على ' + esc(m.label) + '</span>' +
            '<div class="paynum" id="paynum">' + esc(payValue()) + '</div>' +
            '<button class="copy-btn" id="copyBtn" data-act="copy-pay">' + I.copy + 'نسخ الرقم</button>' +
            (payIsTemp() ? '<p class="paytemp">رقم مؤقت للعرض — بيتغيّر من الإعدادات قبل ما الموقع ينزل.</p>' : '') +
          '</div>' +
          '<label class="lbl" for="ref">رقم العملية (5 أرقام على الأقل)</label>' +
          '<input class="input" id="ref" inputmode="numeric" autocomplete="off" placeholder="مثال: 85254" value="' + esc(S.ref) + '" />' +
          (S.err ? '<p class="err">' + esc(S.err) + '</p>' : '') +
          '<p class="hint">رقم العملية موجود في رسالة التأكيد من المحفظة بعد التحويل. اكتبه زي ما هو — أرقام بس.</p>' +
          '<div class="payreq">' + I.shield + '<span><b>لازم تبعت سكرين شوت الدفع مع الطلب</b>ارفق صورة التحويل (سكرين شوت) جوه نفس رسالة الواتساب. أي طلب بيوصل من غير صورة التحويل مش هيتنفذ.</span></div>' +
        '</div>' +
        '<div class="cta"><button class="btn primary" data-act="finish">حوّلت المبلغ</button></div>' +
      '</section>';
  }

  /* ---------------- النهاية: ابعت على واتساب ---------------- */
  function doneView() {
    var p = pkg();
    return '' +
      '<section class="screen flow done">' +
        '<div class="flow-body center">' +
          '<div class="check-big">' + I.check + '</div>' +
          '<h1>طلبك جاهز</h1>' +
          '<p class="done-sub">ابعته على واتساب عشان نبدأ. من غير الرسالة الطلب مش بيوصلنا.</p>' +
          '<div class="copybox">' +
            '<div class="copybox-head"><span>ملخص الطلب</span><button data-act="copy-summary">' + I.copy + 'نسخ</button></div>' +
            '<pre id="summaryText">' + esc(orderText()) + '</pre>' +
          '</div>' +
          '<div class="payreq sm">' + I.shield + '<span>ماتنساش ترفق سكرين شوت التحويل في نفس رسالة الواتساب.</span></div>' +
        '</div>' +
        '<div class="cta col">' +
          '<a class="btn wa" id="waOrder" href="' + esc(waHref()) + '" target="_blank" rel="noopener" data-act="wa">' + I.wa + 'ابعت الطلب على واتساب</a>' +
          '<button class="btn ghost" data-act="home">رجوع للرئيسية</button>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- تقييم من غير طلب ---------------- */
  function rateView() {
    return '' +
      '<section class="screen flow done">' +
        '<header class="flowbar">' +
          '<button class="round-btn back" data-act="home" aria-label="رجوع">' + I.back + '</button>' +
          '<span class="flow-title">قيّم تجربتك</span>' +
          '<span class="steps"></span>' +
        '</header>' +
        '<div class="flow-body">' +
          rateBlock() +
          '<p class="hint">التقييم بيوصل للمحل على واتساب على طول.</p>' +
        '</div>' +
        '<div class="cta col">' +
          '<a class="btn wa" id="waRate" href="' + esc(waRateHref()) + '" target="_blank" rel="noopener" data-act="wa-rate">' + I.wa + 'ابعت التقييم على واتساب</a>' +
          '<button class="btn ghost" data-act="home">رجوع للرئيسية</button>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- الرسم ---------------- */
  function render() {
    if (!S.session) { app.innerHTML = authView(); initGoogle(0); return; }
    if (S.step === 'id') app.innerHTML = idView();
    else if (S.step === 'confirm') app.innerHTML = confirmView();
    else if (S.step === 'pay') app.innerHTML = payView();
    else if (S.step === 'done') app.innerHTML = doneView();
    else if (S.step === 'rate') app.innerHTML = rateView();
    else app.innerHTML = homeView();
    window.scrollTo(0, 0);
    var f = (S.errField === 'name' ? document.getElementById('pname') : null) || document.getElementById('pid') || document.getElementById('ref');
    if (f) f.focus({ preventScroll: true });
  }

  /* ---------------- جوجل ---------------- */
  function initGoogle(attempt) {
    var id = String(CFG.googleClientId || '').trim();
    if (!/apps\.googleusercontent\.com$/.test(id)) return;
    if (window.google && window.google.accounts && window.google.accounts.id) {
      try {
        window.google.accounts.id.initialize({ client_id: id, callback: onCredential, ux_mode: 'popup' });
        var slot = document.getElementById('google-slot');
        var fb = document.getElementById('demo-signin');
        if (slot) {
          slot.hidden = false;
          window.google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'ar', width: 336 });
          if (fb) fb.style.display = 'none';
        }
      } catch (e) { console.warn('Google init failed', e); }
      return;
    }
    if (attempt < 25) setTimeout(function () { initGoogle(attempt + 1); }, 300);
  }

  function decodeJwt(token) {
    var base = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    var json = decodeURIComponent(atob(base).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(json);
  }

  function onCredential(res) {
    try {
      var p = decodeJwt(res.credential);
      signIn({ name: p.name, email: p.email, picture: p.picture });
    } catch (e) { console.warn('credential decode failed', e); }
  }

  function signIn(user) { S.session = user; write('souqi.session', user); S.step = 'home'; render(); }

  /* ---------------- نسخ ---------------- */
  function copyText(text, msg) {
    var done = function () { toast(msg || 'اتنسخ'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  var toastEl = null, toastT = null;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
  }

  /* ---------------- أحداث ---------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');

    if (act === 'noop') { e.preventDefault(); return; }

    if (act === 'demo-signin') { signIn({ name: 'أدهم', email: 'adham@example.com', picture: '' }); return; }

    if (act === 'pick') {
      S.uc = Number(el.getAttribute('data-uc'));
      S.step = 'id'; S.err = ''; render(); return;
    }
    if (act === 'back') {
      if (S.step === 'pay') S.step = 'confirm';
      else if (S.step === 'confirm') S.step = 'id';
      else S.step = 'home';
      S.err = ''; render(); return;
    }
    if (act === 'home') { S.step = 'home'; S.err = ''; render(); return; }

    if (act === 'to-confirm') {
      var pid = (document.getElementById('pid') || {}).value || '';
      pid = pid.replace(/[^\d]/g, '');
      var nm = String((document.getElementById('pname') || {}).value || '').trim();
      S.name = nm;
      if (!nm) { S.playerId = pid; S.err = 'اكتب اسمك — الخانة دي مطلوبة.'; S.errField = 'name'; render(); return; }
      if (nm.length < 2) { S.playerId = pid; S.err = 'الاسم قصير — اكتب اسمك كامل.'; S.errField = 'name'; render(); return; }
      if (!/^\d{8,12}$/.test(pid)) { S.playerId = pid; S.err = 'اكتب ID صحيح — من 8 لـ 12 رقم زي اللي في اللعبة.'; S.errField = 'pid'; render(); return; }
      S.playerId = pid; S.err = ''; S.errField = '';
      write('souqi.buyerName', nm);
      if (!S.orderId) S.orderId = 'SQ-' + Math.floor(100000 + Math.random() * 900000);
      S.step = 'confirm'; render(); return;
    }

    if (act === 'method') {
      var mk = el.getAttribute('data-m');
      if (!methodReady(mk)) { toast('الطريقة دي لسه مش متاحة'); return; }
      S.method = mk; render(); return;
    }

    if (act === 'to-pay') { S.step = 'pay'; S.err = ''; render(); return; }

    if (act === 'finish') {
      var ref = ((document.getElementById('ref') || {}).value || '').trim();
      if (!/^\d{5,}$/.test(ref.replace(/\s/g, ''))) { S.ref = ref; S.err = 'رقم العملية أرقام بس، 5 أرقام على الأقل — زي اللي في رسالة التأكيد.'; render(); return; }
      S.ref = ref;
      if (!S.orderId) S.orderId = 'SQ-' + Math.floor(100000 + Math.random() * 900000);
      S.err = ''; S.step = 'done'; render(); return;
    }

    if (act === 'copy-summary') { copyText(orderText(), 'الملخص اتنسخ'); return; }
    if (act === 'reveal') {
      var n = document.getElementById('paynum'), r = document.getElementById('revealBtn'), c = document.getElementById('copyBtn');
      if (n) n.hidden = false;
      if (r) r.hidden = true;
      if (c) c.hidden = false;
      return;
    }
    if (act === 'copy-pay') { copyText(payValue(), 'الرقم اتنسخ'); return; }
    if (act === 'rate') {
      S.rating = Number(el.getAttribute('data-n')) || 0;
      var stars = document.querySelectorAll('#stars .star');
      for (var si = 0; si < stars.length; si++) stars[si].classList.toggle('on', si < S.rating);
      var now = document.getElementById('rateNow');
      if (now) now.textContent = S.rating + '/5';
      updateLinks();
      return;
    }
    if (act === 'open-rate') { S.step = 'rate'; render(); return; }
    if (act === 'wa-rate') {
      if (!S.rating) { e.preventDefault(); toast('اختار عدد النجوم الأول'); }
      return;
    }
    if (act === 'account') { toast((S.session && S.session.email) || 'حسابي'); return; }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'pname') { S.name = t.value; return; }
    if (t && t.id === 'note') { S.note = t.value; updateLinks(); }
  });

  render();
})();
