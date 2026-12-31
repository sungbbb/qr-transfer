# CLAUDE.md — qr-transfer

> profile: `web-edge` / deploy: `github-pages` (핸드북 deploy 목록에 없는 새 값 — 정적 파일을 `main` 브랜치 루트에서 그대로 서빙)

매장 QR코드를 스캔하면 열리는 계좌이체 안내 페이지. 계좌 정보 표시·복사, 금융 앱 선택 → 송금 화면(딥링크) 또는 스토어 경유로 앱 열기.
주소: <https://sungbbb.github.io/qr-transfer/>

## 공통 규칙

`/Users/sung/Projects/own/handbook` 을 따른다. 규칙 본문은 그쪽에 있으므로 여기에 복사하지 않는다.

- 커밋·브랜치: `handbook/docs/020-git/000-commit-and-branch.md`
- 작업 추적: `handbook/docs/030-work-tracking/000-issues-and-board.md`
- 문서 위치: `handbook/docs/010-docs-standard/010-docs-layout.md`
- 배포: `handbook/docs/040-deploy/000-overview.md` (공통 원칙만 해당)

## 작업 전에 읽을 것

| 무엇을 하려는가 | 먼저 읽을 문서 |
| --- | --- |
| 지금 뭐가 되어 있는지 확인 | [docs/STATUS.md](docs/STATUS.md) |
| 이 기능이 범위 안인지 판단 | [docs/SCOPE.md](docs/SCOPE.md) |
| 앱 딥링크를 추가·변경 | [docs/deeplinks.md](docs/deeplinks.md) |

## 이 프로젝트만의 규칙

- **빌드 없음.** `index.html` · `style.css` · `app.js` 세 파일이 그대로 배포된다. 의존성을 추가하지 않는다.
- **계좌 정보는 `app.js` 맨 위 `ACCOUNT` 한 곳에만** 둔다. 바꾸면 QR은 그대로 쓸 수 있다(주소가 같으므로).
- **확인되지 않은 URL Scheme 을 만들어 넣지 않는다.** 딥링크는 근거와 함께 `docs/deeplinks.md`에 적고, 실기기 확인 전에는 `experimental: true`.
- **공개 레포다** (GitHub Pages 무료 조건). 시크릿·개인정보를 커밋하지 않는다. 계좌번호·예금주는 원래 페이지에 공개되는 정보라 예외.
- 금액 입력·송금 확정·인증은 **금융 앱에서만** 한다. 이 페이지가 송금을 처리하거나 정보를 저장·전송하지 않는다.
- QR 이미지(`qr/`)는 `qrencode` 로 만든다: `qrencode -t PNG -s 20 -m 4 -l M -o qr/qr-transfer.png "https://sungbbb.github.io/qr-transfer/"`

## 로컬 확인

```bash
python3 -m http.server 8790 --bind 127.0.0.1   # http://127.0.0.1:8790/
```

## 작업 마무리

- `docs/STATUS.md` 갱신
- 관련 이슈 갱신 또는 닫기
