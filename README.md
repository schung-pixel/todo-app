# todo-app — 할 일 관리 웹앱 (피클 연동)

비공개 저장소 [`schung-pixel/todo-data`](https://github.com/schung-pixel/todo-data) 의 `todos.json` 을 GitHub REST API 로 직접 읽고 쓰는 정적 웹앱입니다. 피클 미니앱(`todo-board`)과 **같은 목록**을 공유합니다.

- 앱 주소: https://schung-pixel.github.io/todo-app/
- 데이터: `todo-data` 저장소 `todos.json` (Private)
- 구성: `index.html` (단일 파일) · `manifest.json` · `icon.svg`

## 처음 한 번만

1. Fine-grained personal access token 발급 — https://github.com/settings/tokens?type=beta
   - **Repository access**: Only select repositories → `todo-data`
   - **Permissions** → Repository permissions → **Contents: Read and write**
   - 만료일은 원하는 대로 (만료되면 새 토큰을 넣으면 됩니다)
2. 앱을 열고 상단 안내 카드(또는 톱니 → 설정)에 토큰을 붙여넣고 **연결하기**.

토큰은 그 브라우저의 `localStorage` 에만 저장되고 `api.github.com` 외에는 전송되지 않습니다. 기기를 바꾸면 새 기기에서 한 번 더 입력하면 됩니다.

## 동작

- 추가 · 완료 토글 · 삭제 → `todos.json` 을 읽어 고친 뒤 커밋(PUT). 다른 곳에서 먼저 저장해 충돌(409/422)이 나면 최신본을 다시 읽어 같은 작업을 재적용하고 저장합니다.
- 새로고침: 상단 상태 칩 → 설정 → **지금 동기화**, 또는 탭으로 돌아올 때(`visibilitychange`)·창 포커스 시 자동 재조회.
- 테마: 시스템 / 라이트 / 다크 3단 (헤더 아이콘 또는 설정에서 선택).
- `todos.json` 형식:

```json
[
  { "id": "20261211-1551", "title": "한상훈 이승우 저녁 잡기", "due": "", "category": "업무", "done": false, "createdAt": "2026-12-11" }
]
```
