// QR 계좌이체 — 설정은 이 블록만 고치면 된다.
const ACCOUNT = {
  bankName: '새마을금고',
  bankCode: '045',
  accountNo: '3040-09-002087-6',
  holder: '양봉순(중도매인125번)',
};

// 앱만 여는 스킴 (경로·파라미터 없음)
function launch(scheme) { return { scheme, path: '', params: () => ({}) }; }

// 앱 목록. 아이콘은 App Store 공식 아이콘(icons/<id>.png). 스토어 ID·패키지명은 2026-12-31 App Store 검색 API·Google Play 페이지로 실제 존재를 확인했다
// (docs/deeplinks.md). deeplink 가 있는 앱은 앱을 바로 연다 — 스킴은 출처가 있는 것만 쓰고, 없는 앱은 스토어를 거친다.
const APPS = [
  { id: 'toss', name: '토스', ios: '839333328', android: 'viva.republica.toss',
    // 공식 문서 없음. 사용자 제공 후보 + 공개 예시와 형식 일치. 실기기 확인 전까지 실험적.
    deeplink: { scheme: 'supertoss', path: 'send',
      params: () => ({ bank: ACCOUNT.bankName, accountNo: digits(ACCOUNT.accountNo), origin: 'qr' }) } },
  { id: 'mg', name: 'MG더뱅킹', ios: '425089902', android: 'com.smg.spbs' },
  { id: 'kakaopay', name: '카카오페이', ios: '1464496236', android: 'com.kakaopay.app' },
  { id: 'kakaobank', name: '카카오뱅크', ios: '1258016944', android: 'com.kakaobank.channel', deeplink: launch('kakaobank') },
  { id: 'naverpay', name: '네이버페이', ios: '1554807824', android: 'com.naverfin.payapp' },
  { id: 'kb', name: 'KB국민', ios: '373742138', android: 'com.kbstar.kbbank', deeplink: launch('kbbank') },
  { id: 'shinhan', name: '신한', ios: '357484932', android: 'com.shinhan.sbanking' },
  { id: 'nh', name: 'NH농협', ios: '1641628055', android: 'com.nonghyup.nhallonebank' },
  { id: 'woori', name: '우리', ios: '1470181651', android: 'com.wooribank.smart.npib', deeplink: launch('newsmartpib') },
  { id: 'hana', name: '하나', ios: '6743190232', android: 'com.hanabank.oqf' },
  { id: 'ibk', name: 'IBK기업', ios: '1460543865', android: 'com.ibk.android.ionebank' },
  { id: 'kbank', name: '케이뱅크', ios: '1178872627', android: 'com.kbankwith.smartbank', deeplink: launch('ukbanksmartbanknonloginpay') },
  { id: 'nhcok', name: 'NH콕뱅크', ios: '1131147442', android: 'nh.smart.nhcok' },
  { id: 'post', name: '우체국', ios: '554920991', android: 'com.epost.psf.sdsi' },
  { id: 'im', name: 'iM뱅크', ios: '1067748687', android: 'kr.co.dgb.dgbm' },
  { id: 'busan', name: '부산', ios: '1445137607', android: 'kr.co.busanbank.mbp' },
  { id: 'kn', name: '경남', ios: '678852685', android: 'com.knb.psb' },
  { id: 'kj', name: '광주', ios: '1576149106', android: 'com.kjbank.asb.pbanking' },
  { id: 'jb', name: '전북', ios: '1547903285', android: 'kr.co.jbbank.privatebank' },
  { id: 'jeju', name: '제주', ios: '6443788309', android: 'com.jejubank.smartnew' },
  { id: 'sc', name: 'SC제일', ios: '1457418899', android: 'com.scbank.ma30' },
  { id: 'suhyup', name: '수협', ios: '1229985989', android: 'com.suhyup.psmb' },
  { id: 'cu', name: '신협', ios: '1484456647', android: 'kr.co.cu.onbank' },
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
      `<img class="icon" src="icons/${app.id}.png" alt="" width="56" height="56" loading="lazy">
       <span class="label">${app.name}</span>`;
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
