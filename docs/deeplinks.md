# 금융 앱 연동 방식 조사

`2026-12-31` 조사. **실기기 테스트 전.**

## 결론

| 앱 | 방식 | 상태 |
| --- | --- | --- |
| 토스 | 딥링크 `supertoss://send?bank=토스뱅크&accountNo=…&origin=qr` (Android 는 `intent://` 로 감싸 앱이 없으면 Play 스토어로) | **실험적** — 실기기 확인 필요 |
| 카카오페이·카카오뱅크·KB·신한·NH·우리·하나·IBK·케이뱅크 | 계좌번호 복사 → 스토어 페이지로 이동 → 스토어의 "열기" 버튼으로 앱 실행 → 이체 화면에서 붙여넣기 | 확인된 방식 (스토어 URL 은 공식) |

여러 은행 앱(토스·카카오뱅크 등)은 앱을 열 때 클립보드의 계좌번호를 감지해 "복사한 계좌로 송금"을 제안한다 — 앱별 동작이며 이 페이지가 보장하지 않는다.

## 근거

### 토스

- 스킴 `supertoss` 는 토스페이먼츠 개발 블로그에 나온다 ([웹뷰에서 딥링크 열기](https://www.tosspayments.com/blog/articles/dev-4)).
- `send` 경로와 `bank`·`accountNo`·`amount`·`origin` 파라미터는 **공식 문서 없음**. 사용자가 제시한 후보와 공개 예시 스크립트(
  [gist](https://gist.github.com/perillamint/39a69a28d907aca1a698be877a6a0f72))의 형식이 일치하는 정도다.
- `bank` 값은 은행 **이름**(토스뱅크)으로 넣었다. 은행 코드(092)로도 되는지는 미확인.
- 금액(`amount`)은 넣지 않는다 — 고객이 앱에서 직접 입력.

### 나머지 앱

- 계좌번호를 넘겨 송금 화면을 여는 공개 딥링크를 찾지 못했다(카카오페이·카카오뱅크 포함). 앱을 여는 스킴 자체도 공식 문서가 없어 쓰지 않는다.
- Android 에서 `intent:` + 패키지명만으로 런처를 여는 방법은 Chrome 이 BROWSABLE 이 아닌 액티비티를 막아 안정적이지 않아 기각.
- 그래서 **스토어 페이지 경유**로 정했다. 탭이 한 번 늘지만, 존재가 확인된 URL 만 쓴다.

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
