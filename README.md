# todo-app — 할 일 관리 웹앱 (피클 연동, Things 3 스타일)

비공개 저장소 [`schung-pixel/todo-data`](https://github.com/schung-pixel/todo-data) 의 `todos.json` 을 GitHub REST API 로 직접 읽고 쓰는 정적 웹앱입니다. 피클 미니앱(`todo-board`)과 **같은 목록**을 공유합니다.

- 앱 주소: https://schung-pixel.github.io/todo-app/
- 데이터: `todo-data` 저장소 `todos.json` (Private)
- 구성: `index.html` (단일 파일) · `manifest.json` · `icon.svg`

## 화면

Things 3 를 참고한 구성입니다.

- **보기**: 받은편지함(전체 남은 일) · 오늘 · 예정 · 언제든 · 완료(Logbook)
  - 넓은 화면(≥900px)은 왼쪽 사이드바 + 오른쪽 종이 카드의 2단, 휴대폰은 상단 뷰 칩
- **인라인 편집 카드**: 할 일을 탭하면 그 자리에서 흰 카드가 펼쳐지며 메모 · 체크리스트 · When(언제) · 마감일 · 분류를 바로 고칠 수 있습니다. 입력은 자동 저장.
- **Heading**: 받은편지함·언제든은 분류(업무/금융/생활/세무/기타), 예정은 날짜별 파란 Heading 으로 묶입니다.
- **Magic Plus(+)**: 오른쪽 아래 파란 + 로 빠른 추가 시트(When·마감·분류 지정 가능).
- **Quick Find**: 제목 · 메모 · 분류 · 체크리스트 항목을 즉시 검색.
- **테마**: 시스템 / 라이트 / 다크 (설정 또는 사이드바 아이콘).

## 처음 한 번만

1. Fine-grained personal access token 발급 — https://github.com/settings/tokens?type=beta
   - **Repository access**: Only select repositories → `todo-data`
   - **Permissions** → Repository permissions → **Contents: Read and write**
   - 만료일은 원하는 대로 (만료되면 새 토큰을 넣으면 됩니다)
2. 앱을 열고 상단 안내 카드(또는 톱니 → 설정)에 토큰을 붙여넣고 **연결하기**.

토큰은 그 브라우저의 `localStorage` 에만 저장되고 `api.github.com` 외에는 전송되지 않습니다. 기기를 바꾸면 새 기기에서 한 번 더 입력하면 됩니다.

## 동작

- **즉시 반영**: 추가, 완료 토글, 삭제, 수정은 화면에 바로 반영되고, 마지막으로 받은 목록(localStorage 캐시)으로 앱을 열자마자 그립니다. GitHub 조회는 뒤에서 진행합니다.
- **묶음 저장**: 변경은 대기열(`todo:outbox`)에 쌓였다가 한 번의 커밋으로 올라갑니다. 토글, 추가, 삭제는 약 0.4초, 제목, 메모, 체크리스트 입력은 1.5초 동안 입력이 멈추면 전송합니다. 편집 카드를 닫거나 앱을 벗어날 때도 바로 전송합니다.
- **충돌 처리**: 알고 있는 sha 로 바로 PUT 하고, 다른 곳에서 먼저 저장해 충돌(409/422)이 나면 최신본을 다시 읽어 대기 중인 작업을 재적용한 뒤 저장합니다. 항목 단위, 필드 단위로 재적용하므로 다른 기기의 변경이 지워지지 않습니다.
- **오프라인**: 전송에 실패한 변경은 대기열에 남아 앱을 다시 열어도 유지되고, 네트워크가 돌아오면(`online`) 자동으로 전송합니다. 상단 상태 표시에 대기 건수가 보입니다.
- **새로고침**: 설정 → **지금 동기화**, 또는 탭으로 돌아올 때(`visibilitychange`) 자동 재조회. 재조회 결과에도 대기 중인 변경을 다시 얹어 보여 주므로 입력 중인 내용이 덮이지 않습니다. 한글 조합 중에는 화면 갱신을 조합이 끝날 때까지 미룹니다.
- `todos.json` 형식 (새 필드는 없어도 동작합니다):

```json
[
  {
    "id": "20261211-1551",
    "title": "한상훈 이승우 저녁 잡기",
    "due": "",
    "category": "업무",
    "done": false,
    "createdAt": "2026-12-11",
    "notes": "",
    "checklist": [{ "id": "c1", "text": "장소 정하기", "done": false }],
    "when": "2026-12-15",
    "evening": false,
    "deadline": "2026-12-20"
  }
]
```

| 필드 | 뜻 |
| --- | --- |
| `due` | 마감일(기존 필드). `deadline` 과 같은 값으로 유지됩니다. |
| `deadline` | 마감일 `YYYY-MM-DD` |
| `when` | 언제 할지 — `YYYY-MM-DD`, `someday`, 빈 값(날짜 없음) |
| `evening` | `when` 이 오늘일 때 저녁 구분 |
| `notes` | 메모 |
| `checklist` | `[{id, text, done}]` |
