// QR 계좌이체 — 설정은 이 블록만 고치면 된다.
const ACCOUNT = {
  bankName: '새마을금고',
  bankCode: '045',
  accountNo: '3040-09-002087-6',
  holder: '양봉순(중도매인125번)',
};

// 앱 목록. 스토어 ID·패키지명은 2026-12-31 App Store 검색 API·Google Play 페이지로 실제 존재를 확인했다
// (docs/deeplinks.md). deeplink 가 있는 앱은 앱을 바로 연다 — 스킴은 출처가 있는 것만 쓰고, 없는 앱은 스토어를 거친다.
const APPS = [
  {
    id: 'toss', name: '토스', color: '#0064FF',
    ios: '839333328', android: 'viva.republica.toss',
    // 공식 문서 없음. 사용자 제공 후보 + 공개 예시와 형식 일치. 실기기 확인 전까지 실험적.
    deeplink: { scheme: 'supertoss', path: 'send',
      params: () => ({ bank: ACCOUNT.bankName, accountNo: digits(ACCOUNT.accountNo), origin: 'qr' }) },
  },
  { id: 'kakaopay', name: '카카오페이', color: '#FFEB00', fg: '#191919', ios: '1464496236', android: 'com.kakaopay.app' },
  { id: 'kakaobank', name: '카카오뱅크', color: '#FFE300', fg: '#191919', ios: '1258016944', android: 'com.kakaobank.channel',
    deeplink: { scheme: 'kakaobank', path: '', params: () => ({}) } },
  { id: 'kb', name: 'KB국민은행', color: '#FFBC00', fg: '#3C3C3C', ios: '373742138', android: 'com.kbstar.kbbank',
    deeplink: { scheme: 'kbbank', path: '', params: () => ({}) } },
  { id: 'shinhan', name: '신한은행', color: '#0046FF', ios: '357484932', android: 'com.shinhan.sbanking' },
  { id: 'nh', name: 'NH농협은행', color: '#00A85A', ios: '1641628055', android: 'com.nonghyup.nhallonebank' },
  { id: 'woori', name: '우리은행', color: '#0067AC', ios: '1470181651', android: 'com.wooribank.smart.npib',
    deeplink: { scheme: 'newsmartpib', path: '', params: () => ({}) } },
  { id: 'hana', name: '하나은행', color: '#008C8C', ios: '6743190232', android: 'com.hanabank.oqf' },
  { id: 'ibk', name: 'IBK기업은행', color: '#0050A0', ios: '1460543865', android: 'com.ibk.android.ionebank' },
  { id: 'kbank', name: '케이뱅크', color: '#1E1E5A', ios: '1178872627', android: 'com.kbankwith.smartbank',
    deeplink: { scheme: 'ukbanksmartbanknonloginpay', path: '', params: () => ({}) } },
];

const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);

function digits(s) { return s.replace(/\D/g, ''); }

function storeUrl(app) {
  if (isIOS) return `https://apps.apple.com/kr/app/id${app.ios}`;
  return `https://play.google.com/store/apps/details?id=${app.android}`;
}

function deeplinkUrl(app) {
  const d = app.deeplink;
  const q = new URLSearchParams(d.params()).toString();
  const rest = d.path + (q ? `?${q}` : '');
  // Android: intent:// 는 앱이 없으면 Play 스토어로 보낸다. iOS 는 커스텀 스킴 그대로.
  if (isAndroid) return `intent://${rest}#Intent;scheme=${d.scheme};package=${app.android};end`;
  return `${d.scheme}://${rest}`;
}

async function copyAccount() {
  const text = digits(ACCOUNT.accountNo);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 구형 브라우저·비보안 컨텍스트 대비
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

// ---------- 화면 ----------
const $ = (s) => document.querySelector(s);

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}

function openSheet(app, copied) {
  $('#sheet-title').textContent = `${app.name}에서 이체하기`;
  $('#sheet-copied').textContent = copied ? '계좌번호 복사됨' : ACCOUNT.accountNo;
  const link = $('#sheet-open');
  link.href = storeUrl(app);
  link.textContent = `${app.name} 열기`;
  $('#sheet-hint').textContent = '스토어에서 "열기"를 누른 뒤, 이체 화면에 붙여넣기';
  $('#sheet').hidden = false;
  link.focus();
}

function closeSheet() { $('#sheet').hidden = true; }

async function onApp(app) {
  const copied = await copyAccount();

  if (app.deeplink && (isIOS || isAndroid)) {
    if (copied) toast('계좌번호 복사됨');
    let left = false;
    const onHide = () => { if (document.hidden) left = true; };
    document.addEventListener('visibilitychange', onHide);
    window.location.href = deeplinkUrl(app);
    // 1.8초 안에 페이지가 가려지지 않으면 앱이 안 열린 것으로 보고 수동 안내를 띄운다.
    setTimeout(() => {
      document.removeEventListener('visibilitychange', onHide);
      if (!left && !document.hidden) openSheet(app, copied);
    }, 1800);
    return;
  }
  openSheet(app, copied);
}

function render() {
  $('#bank').textContent = `${ACCOUNT.bankName}`;
  $('#account').textContent = ACCOUNT.accountNo;
  $('#holder').textContent = ACCOUNT.holder;

  const list = $('#apps');
  for (const app of APPS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'app';
    btn.innerHTML =
      `<span class="badge" style="background:${app.color};color:${app.fg || '#fff'}">${app.name.slice(0, 2)}</span>
       <span class="label"><b>${app.name}</b></span>`;
    btn.addEventListener('click', () => onApp(app));
    list.appendChild(btn);
  }

  $('#copy').addEventListener('click', async () => {
    toast((await copyAccount()) ? '계좌번호 복사됨' : '복사 실패');
  });
  $('#sheet-close').addEventListener('click', closeSheet);
  $('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
}

render();
