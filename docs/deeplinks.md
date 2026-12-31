# 금융 앱 연동 방식 조사

`2026-12-31` 조사. **실기기 테스트 전.**

## 결론 (2026-12-31 갱신 — 앱 바로 열기)

| 앱 | 방식 | 근거 |
| --- | --- | --- |
| 토스 | `supertoss://send?bank=새마을금고&accountNo=…&origin=qr` — 송금 화면 + 계좌 채움 시도 | 비공식 (아래) |
| 카카오뱅크 | `kakaobank://` — 앱 열기 | 토스페이먼츠 웹뷰 가이드 "카카오뱅크" 행 |
| 케이뱅크 | `ukbanksmartbanknonloginpay://` — 앱 열기 | 같은 가이드 "케이뱅크" 행 |
| KB국민은행 | `kbbank://` — 앱 열기 | 같은 가이드 "국민카드" 행에 있음. KB스타뱅킹 것이라는 표기는 없음(이름으로 추정) |
| 우리은행 | `newsmartpib://` — 앱 열기 | 같은 가이드 "우리카드" 행. 패키지명 `com.wooribank.smart.npib` 와 일치해 우리WON뱅킹으로 추정 |
| 그 외 18개 (MG더뱅킹·카카오페이·네이버페이·신한·NH·하나·IBK·NH콕뱅크·우체국·지방은행·SC·수협·신협) | 계좌번호 복사 → 스토어 → "열기" | 출처 있는 스킴 없음 |

- Android 는 모두 `intent://…#Intent;scheme=…;package=…;end` 로 연다 — 앱이 없거나 스킴이 틀리면 Play 스토어로 간다.
- iOS 는 스킴을 직접 열고, 1.8초 안에 앱으로 넘어가지 않으면 스토어 안내 시트를 띄운다.
- 토스 외에는 **앱만 열린다.** 계좌번호는 복사돼 있으므로 이체 화면에 붙여넣는다.
- 출처: <https://docs.tosspayments.com/guides/v2/webview> "앱스킴 리스트" (2026-12-31 확인)

## 근거

### 토스

- 스킴 `supertoss` 는 토스페이먼츠 개발 블로그에 나온다 ([웹뷰에서 딥링크 열기](https://www.tosspayments.com/blog/articles/dev-4)).
- `send` 경로와 `bank`·`accountNo`·`amount`·`origin` 파라미터는 **공식 문서 없음**. 사용자가 제시한 후보와 공개 예시 스크립트(
  [gist](https://gist.github.com/perillamint/39a69a28d907aca1a698be877a6a0f72))의 형식이 일치하는 정도다.
- `bank` 값은 은행 **이름**(새마을금고)으로 넣었다. 토스 앱의 은행명 표기와 같은지, 은행 코드(045)로도 되는지는 미확인.
- 금액(`amount`)은 넣지 않는다 — 고객이 앱에서 직접 입력.

### 나머지 앱

- 계좌번호를 넘겨 송금 화면을 여는 공개 딥링크를 찾지 못했다(카카오페이·카카오뱅크 포함). 앱을 여는 스킴은 토스페이먼츠 가이드에 있는 것만 쓴다(위 표).
- Android 에서 `intent:` + 패키지명만으로 런처를 여는 방법은 Chrome 이 BROWSABLE 이 아닌 액티비티를 막아 안정적이지 않아 기각.
- 스킴 출처가 없는 앱은 **스토어 페이지 경유**. 탭이 한 번 늘지만, 존재가 확인된 URL 만 쓴다.

### 스토어 ID 검증 (2026-12-31)

App Store 검색 API(`itunes.apple.com/search?country=kr`)와 Google Play 상세 페이지 제목으로 직접 확인했다.

| 앱 | iOS id | Android 패키지 |
| --- | --- | --- |
| 토스 | 839333328 | viva.republica.toss |
| 카카오페이 | 1464496236 | com.kakaopay.app |
| 카카오뱅크 | 1258016944 | com.kakaobank.channel |
| KB스타뱅킹 | 373742138 | com.kbstar.kbbank |
| 신한 슈퍼SOL | 357484932 | com.shinhan.sbanking |
| NH올원뱅크 | 1641628055 | com.nonghyup.nhallonebank |
| 우리WON뱅킹 | 1470181651 | com.wooribank.smart.npib |
| 하나원큐(신규) | 6743190232 | com.hanabank.oqf |
| i-ONE Bank 개인 | 1460543865 | com.ibk.android.ionebank |
| 케이뱅크 | 1178872627 | com.kbankwith.smartbank |
| MG더뱅킹 | 425089902 | com.smg.spbs |
| 네이버페이 | 1554807824 | com.naverfin.payapp |
| NH콕뱅크 | 1131147442 | nh.smart.nhcok |
| 우체국뱅킹 | 554920991 | com.epost.psf.sdsi |
| iM뱅크 | 1067748687 | kr.co.dgb.dgbm |
| BNK부산은행 | 1445137607 | kr.co.busanbank.mbp |
| BNK경남은행 | 678852685 | com.knb.psb |
| 광주은행 와뱅크 | 1576149106 | com.kjbank.asb.pbanking |
| 전북은행 쏙뱅크 | 1547903285 | kr.co.jbbank.privatebank |
| 제주은행 JBANK | 6443788309 | com.jejubank.smartnew |
| SC제일은행 | 1457418899 | com.scbank.ma30 |
| 수협 파트너뱅크 개인 | 1229985989 | com.suhyup.psmb |
| 신협 온뱅크 | 1484456647 | kr.co.cu.onbank |

아이콘(`icons/<id>.png`)은 App Store lookup API 의 `artworkUrl512` 를 128px 로 받은 공식 아이콘이다 (2026-12-31).

- 하나은행: 기존 하나원큐(iOS 1362508015 / `com.kebhana.hanapush`)는 "종료 예정"으로 표시돼 신규 앱을 넣었다.
- NH: NH스마트뱅킹도 있으나 스토어 설명상 "농협은행 대표 플랫폼"인 올원뱅크를 넣었다.

## 실기기 테스트 체크리스트

- [ ] iPhone Safari — 토스 버튼: 토스가 열리고 받는 계좌가 채워지는가
- [ ] Android Chrome — 토스 버튼: 같은 확인, 토스 미설치 시 Play 스토어로 가는가
- [ ] 다른 앱 버튼: 스토어 → "열기" → 붙여넣기 흐름
- [ ] 카카오톡 인앱 브라우저로 열었을 때 (QR을 카톡 카메라로 찍는 경우)

## 다시 볼 조건

- 은행이 계좌 지정 송금 링크를 공개하면 해당 앱에 `deeplink` 를 추가한다.
- 카카오페이 "송금코드" 링크는 받는 사람 카카오페이 계정에 묶인 공식 링크다. 필요하면 사용자가 앱에서 발급한 링크를 그대로 넣는 방식으로 추가할 수 있다.
