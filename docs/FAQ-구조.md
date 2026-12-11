# FAQ 페이지 구조 안내 (faqs.html)

질문을 누르면 펼쳐지는 답변까지 같은 규칙으로 만들어 두었습니다.
항목을 추가하거나 다른 페이지로 옮길 때 아래 틀을 그대로 복사해 쓰면 됩니다.

## 1. 원문 데이터 — `data/faq.json`

```json
{
  "rsv":    [ { "q": "질문", "a": ["문단 1", "문단 2"], "notes": ["각주"] } ],
  "arexvy": [ ... ]
}
```

- `q` 질문 한 줄
- `a` 답변 문단 배열. 한 문단 = `<p class="qa__p">` 하나
- `notes` 답변 아래 작은 각주 (없으면 빈 배열)
- 문장 안에서 쓰는 태그는 세 가지뿐: `<b>` 보라 강조 · `<b class="t">` 틸 강조 · `<sup>` 참고문헌 번호
- 줄바꿈은 넣지 않습니다(화면 폭에 맞춰 자연스럽게 줄바꿈). 의미상 꼭 끊어야 할 때만 `<br>`

## 2. 한 항목의 HTML

```html
<!-- FAQ 항목: faq-rsv-01 -->
<details class="qa faq card" id="faq-rsv-01" data-faq-id="rsv-01">
  <summary class="qa__q" id="faq-rsv-01-q" aria-controls="faq-rsv-01-a">
    <span class="qa__mark" aria-hidden="true">Q</span>
    <span class="qa__text">질문</span>
    <span class="qa__btn" aria-hidden="true"></span>          <!-- +/− 버튼 (CSS로 그림) -->
  </summary>
  <div class="qa__a" id="faq-rsv-01-a" role="region" aria-labelledby="faq-rsv-01-q">
    <span class="qa__mark qa__mark--a" aria-hidden="true">A</span>
    <div class="qa__body">
      <p class="qa__p">답변 문단 <b>강조</b>.<sup>1</sup></p>
      <ul class="qa__notes">                                   <!-- 각주가 있을 때만 -->
        <li class="qa__note">각주 내용<sup>4</sup></li>
      </ul>
    </div>
  </div>
</details>
```

- id 규칙: `faq-{섹션}-{두 자리 번호}` → 질문 `-q`, 답변 `-a`
- 섹션: `rsv` = RSV FAQ, `arexvy` = 아렉스비 FAQ
- 목록 감싸기: `<section id="rsv-faq"> … <div class="qa-list"> 항목들 </div>`

## 3. 동작 (`js/rsv.js`, `js/refine.js`)

| 기능 | 방법 |
|---|---|
| 하나 열기/닫기 | 기본 `<details>` 동작, 부드러운 열림은 refine.js |
| 섹션 전체 열기/닫기 | `<button class="faq-tool" data-faq="rsv-faq" data-act="open">` |
| 특정 질문 바로 열기 | `faqs.html#faq-rsv-03` |
| 섹션 첫 질문 열기 | `faqs.html#rsv-faq` |
| 모두 펼친 화면 | `faqs.html?open=all` (시안 캡처용) |
| 열림 상태 | `details[open]`, summary 의 `aria-expanded` |

## 4. 스타일 (`css/rsv.css`, FAQ 블록)

- 답변 글자 PC 22px / 줄높이 38px, 태블릿 18/31, 모바일 15/25 (`.qa__body` 의 `--lh`)
- 강조 `<b>` 는 본문과 같은 글꼴·크기(굵기만 다름) → 줄이 어긋나지 않음
- `<sup>` 은 줄높이에 영향을 주지 않도록 고정 → 각주 번호가 있어도 줄 간격 동일
- A 표시는 답변 첫 줄 가운데에 맞춤

## 5. 페이지 다시 만들기

`build/build.py` 가 원본 FAQ에서 `data/faq.json` 과 `faqs.html` 을 함께 만듭니다.
문구를 바꿀 때는 json 과 html 을 같이 고치거나, 빌드 스크립트를 다시 돌리세요.
