**[한국어](#ko) · [English](#en) · [中文](#zh) · [日本語](#ja) · [Oʻzbekcha](#uz) · [Русский](#ru) · [Tiếng Việt](#vi)**

---

<a id="ko"></a>

# 테크노마기아 연대기 — 연구실 식구들의 이세계 인공지능 모험

**[한국어](#ko) · [English](#en)**

<a id="ko"></a>

「초파리 연구실」 식구들(박사·조수 하루·초파리 연구원·주판봇·인턴 시아·인턴 모아)이 실험 사고로 게임 같은 이세계 **테크노마기아**로 전이했다. 돌아가는 문은 "스스로 배우는 마법 기계"를 완성해야 열린다. 세 길드(기계공방 · 생명마법 · 언어주문사)를 돌며 12개 퀘스트와 12마리 보스를 넘어서는 동안, 수식 한 줄 없이 머신러닝·딥러닝·언어모델의 원리를 익힌다.

- 사이트: https://adminmrobo.github.io/technomagia_chronicles/
- 이론 원전: [ahnboat.xyz](https://www.ahnboat.xyz) 연구실 해설 (각 페이지 E 섹션에 연결)
- 글: 안상선 ((주)M-Robo 대표)

## 언어

이 시리즈는 한국어 원본과 외국어판 6개로 볼 수 있다.

- 고르는 방법: 화면 최상단 메뉴의 🌐 언어 선택 상자나 오른쪽 아래 🌐 배너에서 고른다. 고른 언어는 브라우저에 기억된다.
- 자동 전환: 한국어 페이지에 처음 들어오면, 브라우저 언어가 지원 언어일 때 그 언어판으로 옮겨 간다. 번역판 주소로 들어오면 그대로 연다.
- 주소 끝에 `?lang=en`처럼 붙이면 그 언어로 바로 연다.
- 언어판 파일은 `이름.언어코드.html` 꼴이다.

<!-- i18n:langtable -->
| 언어 | 파일 이름 | 바로 보기 |
|---|---|---|
| 한국어 | `index.html` | [바로 보기](https://adminmrobo.github.io/technomagia_chronicles/index.html) |
| English | `index.en.html` | [바로 보기](https://adminmrobo.github.io/technomagia_chronicles/index.en.html) |
| 中文 | `index.zh.html` | [바로 보기](https://adminmrobo.github.io/technomagia_chronicles/index.zh.html) |
| 日本語 | `index.ja.html` | [바로 보기](https://adminmrobo.github.io/technomagia_chronicles/index.ja.html) |
| Oʻzbekcha | `index.uz.html` | [바로 보기](https://adminmrobo.github.io/technomagia_chronicles/index.uz.html) |
| Русский | `index.ru.html` | [바로 보기](https://adminmrobo.github.io/technomagia_chronicles/index.ru.html) |
| Tiếng Việt | `index.vi.html` | [바로 보기](https://adminmrobo.github.io/technomagia_chronicles/index.vi.html) |
<!-- /i18n:langtable -->

## 지금 열린 퀘스트

| 장 | 제목 | 보스 | 방 | 상태 |
|---|---|---|---|---|
| 1 | [규칙 주문서로는 부족하다](https://adminmrobo.github.io/technomagia_chronicles/ch01/1-1_rule_scroll.html) | 예외의 히드라 | 7 | 공개 |
| 2~12 | 틀림 측정기 … 서고 참조술과 자율 사역마 | — | 84 | 제작 중 |

## 방(페이지)마다 들어 있는 것
퀘스트 지령 → 실습 2~3개(손으로 바꾸면 그림·숫자가 바로 바뀜, 실습마다 퀴즈 2개) → 한계와 다음 퀘스트 → (장 끝) 보스전·스킬 카드 → A 공방 부록(Colab 코드) · B AI 프롬프트 4종 · C 용어 · D 비유 · E 레퍼런스 · F 교육자 TIP → 지식 색인(#kg) · 온톨로지·서지 꾸러미(#export)

## 저장소 구조
```
index.html                 세계지도 허브 (빌드 결과)
ch01/1-1_rule_scroll.html  … (빌드 결과, 단일 HTML)
src/                       빌드 소스: build.py · tm.css · tm.js · js/ · content/(장별 내용) · assets/chars/(표정 그림)
code/ch01/*.py · *.ipynb   공방 부록 코드 (페이지 숫자의 출처)
data/ch01_fruit.csv        합성 데이터 (시드 101)
art/pack/                  GPT 이미지 작업 꾸러미 (jobs.jsonl 61장 · 00_안내.txt · gpt_images.py, 연구실 공통 화풍)
art/gen/                   생성된 그림 (있으면 빌드 때 페이지에 들어감)
scripts/import_images.py   꾸러미 결과(out/ 또는 zip)를 페이지 크기로 맞춰 art/gen/에 넣기
docs/guide/                제작 지침 (시리즈 팩·이세계 전이 오버레이)
cover_manifest.json        표지 현황판(ahnboat_lab_cover_status)용
```

## 빌드
```bash
pip install numpy pandas scikit-learn pillow
python src/build.py                       # index.html과 chNN/*.html을 다시 만든다
# 그림: 꾸러미 zip 만들기(참고 그림 refs/는 비공개라 저장소에 없다) → 꾸러미 폴더에서 gpt_images.py 실행
python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
#   (zip을 푼 폴더에서) export OPENAI_API_KEY=... ; python gpt_images.py . --dry-run ; python gpt_images.py .
python scripts/import_images.py results.zip   # 결과를 art/gen/에 넣기
python src/build.py
```

## 라이선스
글·코드 CC BY-NC 4.0. 캐릭터의 이름·설정·그림은 저작권자 허락 없이 사용할 수 없다. 자세한 내용은 [LICENSE.md](LICENSE.md).

---

<a id="en"></a>

## English

The members of the *Fruit Fly Lab* — the Professor, Haru, the Fruit Fly researcher, AbaBot, and interns Sia and Moa — are transported into **Technomagia**, a game-like fantasy world. To get home they must build "a magic machine that learns by itself." Across three guilds, 12 quests and 12 bosses, readers learn how machine learning, deep learning and language models work — without a single equation in the main text.

- Site: https://adminmrobo.github.io/technomagia_chronicles/ · Theory sources: [ahnboat.xyz](https://www.ahnboat.xyz)
- Text & code: CC BY-NC 4.0 · Characters: all rights reserved.

## 허브 페이지
- `index.html` 세계지도 · `journal.html` 모험 일지(레벨·경험치·핵심 노트) · `epilogue.html` 에필로그 「견습생에서 마법사로」
- `answers.html` 교육자용 정답·보스전 해설·운영안 · `appendix_glossary.html` 용어 사전(검색) · `teacher.html` 교사용 집계(학생 기록 JSON 여러 개 → 반 전체 표, 브라우저 안에서만 처리)
- 이어진 문서: [LLM의 마법 주문서 — Automate Anything](https://adminmrobo.github.io/Automate_prompt_lab/) (2-7·5-8·11-6·12-4·12-5·12-7·12-8과 에필로그에서 연결)
- 책 판 기준: `docs/book_edition.md`

---

<a id="en"></a>

# Technomagia Chronicles — the lab family's AI adventure in another world

**[Korean](#ko) · [English](#en)**

<a id="ko"></a>

The members of the "Fruit Fly Lab" (the Doctor, the assistant Haru, the Fruit Fly Researcher, AbaBot, Intern Sia, and Intern Moa) are transported by a lab accident into **Technomagia**, a game-like other world. The gate home opens only once they complete a "magic machine that learns by itself." Traveling through three guilds (Machine Workshop · Life Magic · Language Spellcasters) and getting past 12 quests and 12 bosses, you learn the principles of machine learning, deep learning, and language models without a single formula.

- Site: https://adminmrobo.github.io/technomagia_chronicles/index.en.html
- Theory source: the [ahnboat.xyz](https://www.ahnboat.xyz) lab explainers (linked in section E of each page)
- Written by Ahn Sangsun (CEO, M-Robo Inc.)

## Languages

This series is available in the Korean original and 6 other language editions.

- How to choose: pick from the 🌐 language selector in the top menu or the 🌐 banner at the bottom right. Your chosen language is remembered by the browser.
- Automatic switching: the first time you open a Korean page, you're moved to that language edition if your browser language is supported. If you open a translated edition's address, it opens as is.
- Add something like `?lang=en` to the end of the address to open it directly in that language.
- Language edition files are named `name.languagecode.html`.

<!-- i18n:langtable -->
| Languages | File name | Open |
|---|---|---|
| 한국어 | `index.html` | [Open](https://adminmrobo.github.io/technomagia_chronicles/index.html) |
| English | `index.en.html` | [Open](https://adminmrobo.github.io/technomagia_chronicles/index.en.html) |
| 中文 | `index.zh.html` | [Open](https://adminmrobo.github.io/technomagia_chronicles/index.zh.html) |
| 日本語 | `index.ja.html` | [Open](https://adminmrobo.github.io/technomagia_chronicles/index.ja.html) |
| Oʻzbekcha | `index.uz.html` | [Open](https://adminmrobo.github.io/technomagia_chronicles/index.uz.html) |
| Русский | `index.ru.html` | [Open](https://adminmrobo.github.io/technomagia_chronicles/index.ru.html) |
| Tiếng Việt | `index.vi.html` | [Open](https://adminmrobo.github.io/technomagia_chronicles/index.vi.html) |
<!-- /i18n:langtable -->

## Quests open now

| Chapter | Title | Boss | Rooms | Status |
|---|---|---|---|---|
| 1 | [Rule scrolls aren't enough](https://adminmrobo.github.io/technomagia_chronicles/ch01/1-1_rule_scroll.en.html) | Hydra of Exceptions | 7 | Published |
| 2~12 | The error meter … Library reference magic and autonomous familiars | — | 84 | In progress |

## What each room (page) contains
Quest orders → 2–3 labs (change things by hand and the picture and numbers update instantly; 2 quizzes per lab) → Limits and the next quest → (end of chapter) Boss battle · skill card → A Workshop appendix (Colab code) · B 4 AI prompts · C Glossary · D Analogies · E References · F Educator tips → Knowledge index (#kg) · Ontology & bibliography package (#export)

## Repository structure
```
index.html                 세계지도 허브 (빌드 결과)
ch01/1-1_rule_scroll.html  … (빌드 결과, 단일 HTML)
src/                       빌드 소스: build.py · tm.css · tm.js · js/ · content/(장별 내용) · assets/chars/(표정 그림)
code/ch01/*.py · *.ipynb   공방 부록 코드 (페이지 숫자의 출처)
data/ch01_fruit.csv        합성 데이터 (시드 101)
art/pack/                  GPT 이미지 작업 꾸러미 (jobs.jsonl 61장 · 00_안내.txt · gpt_images.py, 연구실 공통 화풍)
art/gen/                   생성된 그림 (있으면 빌드 때 페이지에 들어감)
scripts/import_images.py   꾸러미 결과(out/ 또는 zip)를 페이지 크기로 맞춰 art/gen/에 넣기
docs/guide/                제작 지침 (시리즈 팩·이세계 전이 오버레이)
cover_manifest.json        표지 현황판(ahnboat_lab_cover_status)용
```

## Build
```bash
pip install numpy pandas scikit-learn pillow
python src/build.py                       # index.html과 chNN/*.html을 다시 만든다
# 그림: 꾸러미 zip 만들기(참고 그림 refs/는 비공개라 저장소에 없다) → 꾸러미 폴더에서 gpt_images.py 실행
python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
#   (zip을 푼 폴더에서) export OPENAI_API_KEY=... ; python gpt_images.py . --dry-run ; python gpt_images.py .
python scripts/import_images.py results.zip   # 결과를 art/gen/에 넣기
python src/build.py
```

## License
Text and code: CC BY-NC 4.0. The characters' names, settings, and artwork may not be used without the copyright holder's permission. See [LICENSE.md](LICENSE.md) for details.

---

<a id="en"></a>

## English

The members of the *Fruit Fly Lab* — the Professor, Haru, the Fruit Fly researcher, AbaBot, and interns Sia and Moa — are transported into **Technomagia**, a game-like fantasy world. To get home they must build "a magic machine that learns by itself." Across three guilds, 12 quests and 12 bosses, readers learn how machine learning, deep learning and language models work — without a single equation in the main text.

- Site: https://adminmrobo.github.io/technomagia_chronicles/index.en.html · Theory sources: [ahnboat.xyz](https://www.ahnboat.xyz)
- Text & code: CC BY-NC 4.0 · Characters: all rights reserved.

## Hub pages
- `index.html` World map · `journal.html` Adventure log (level, XP, key notes) · `epilogue.html` Epilogue "From apprentice to wizard"
- `answers.html` Answers, boss battle explanations, and run plans for educators · `appendix_glossary.html` Glossary (searchable) · `teacher.html` Teacher dashboard (multiple student record JSON files → whole-class table, processed only in the browser)
- Related document: [The LLM Spellbook — Automate Anything](https://adminmrobo.github.io/Automate_prompt_lab/) (linked from 2-7 · 5-8 · 11-6 · 12-4 · 12-5 · 12-7 · 12-8 and the epilogue)
- Book edition reference: `docs/book_edition.md`

---

<a id="zh"></a>

# Technomagia 编年史 — 研究室成员的异世界人工智能冒险

**[韩语](#ko) · [English](#en)**

<a id="ko"></a>

「果蝇研究室」的成员们（博士·助手 Haru·果蝇研究员·算盘宝·实习生西娅·实习生茉雅）因实验事故穿越到了像游戏一样的异世界 **Technomagia**。只有完成“会自我学习的魔法机器”，回去的门才会打开。他们走遍三大公会（机械工坊 · 生命魔法 · 语言咒术师），跨越 12 个任务和 12 个 Boss，在不写一行公式的情况下掌握机器学习·深度学习·语言模型的原理。

- 网站：https://adminmrobo.github.io/technomagia_chronicles/index.zh.html
- 理论原典：[ahnboat.xyz](https://www.ahnboat.xyz) 研究室讲解（链接在各页面的 E 部分）
- 作者：Ahn Sangsun（M-Robo 公司 CEO）

## 语言

本系列提供韩语原版和 6 个外语版本。

- 选择方法：在页面最顶部菜单的 🌐 语言选择框或右下角的 🌐 横幅中选择。所选语言会记在浏览器中。
- 自动切换：首次进入韩语页面时，如果浏览器语言是支持的语言，就会转到该语言版。通过译本地址进入时则直接打开。
- 在地址末尾加上 `?lang=en` 这样的参数，即可直接以该语言打开。
- 语言版文件采用 `名称.语言代码.html` 的形式。

<!-- i18n:langtable -->
| 语言 | 文件名 | 立即查看 |
|---|---|---|
| 한국어 | `index.html` | [立即查看](https://adminmrobo.github.io/technomagia_chronicles/index.html) |
| English | `index.en.html` | [立即查看](https://adminmrobo.github.io/technomagia_chronicles/index.en.html) |
| 中文 | `index.zh.html` | [立即查看](https://adminmrobo.github.io/technomagia_chronicles/index.zh.html) |
| 日本語 | `index.ja.html` | [立即查看](https://adminmrobo.github.io/technomagia_chronicles/index.ja.html) |
| Oʻzbekcha | `index.uz.html` | [立即查看](https://adminmrobo.github.io/technomagia_chronicles/index.uz.html) |
| Русский | `index.ru.html` | [立即查看](https://adminmrobo.github.io/technomagia_chronicles/index.ru.html) |
| Tiếng Việt | `index.vi.html` | [立即查看](https://adminmrobo.github.io/technomagia_chronicles/index.vi.html) |
<!-- /i18n:langtable -->

## 当前开放的任务

| 章 | 标题 | Boss | 房间 | 状态 |
|---|---|---|---|---|
| 1 | [规则咒语书不够用](https://adminmrobo.github.io/technomagia_chronicles/ch01/1-1_rule_scroll.zh.html) | 例外的九头蛇 | 7 | 已公开 |
| 2~12 | 误差测量仪 … 书库参考术与自主使魔 | — | 84 | 制作中 |

## 每个房间（页面）包含的内容
任务指令 → 2~3 个实践（动手调整，图和数字立即变化，每个实践 2 道测验）→ 局限与下一个任务 →（章末）Boss 战·技能卡片 → A 工坊附录（Colab 代码）· B AI 提示词 4 种 · C 术语 · D 比喻 · E 参考文献 · F 教育者 TIP → 知识索引（#kg）· 本体·文献包（#export）

## 仓库结构
```
index.html                 세계지도 허브 (빌드 결과)
ch01/1-1_rule_scroll.html  … (빌드 결과, 단일 HTML)
src/                       빌드 소스: build.py · tm.css · tm.js · js/ · content/(장별 내용) · assets/chars/(표정 그림)
code/ch01/*.py · *.ipynb   공방 부록 코드 (페이지 숫자의 출처)
data/ch01_fruit.csv        합성 데이터 (시드 101)
art/pack/                  GPT 이미지 작업 꾸러미 (jobs.jsonl 61장 · 00_안내.txt · gpt_images.py, 연구실 공통 화풍)
art/gen/                   생성된 그림 (있으면 빌드 때 페이지에 들어감)
scripts/import_images.py   꾸러미 결과(out/ 또는 zip)를 페이지 크기로 맞춰 art/gen/에 넣기
docs/guide/                제작 지침 (시리즈 팩·이세계 전이 오버레이)
cover_manifest.json        표지 현황판(ahnboat_lab_cover_status)용
```

## 构建
```bash
pip install numpy pandas scikit-learn pillow
python src/build.py                       # index.html과 chNN/*.html을 다시 만든다
# 그림: 꾸러미 zip 만들기(참고 그림 refs/는 비공개라 저장소에 없다) → 꾸러미 폴더에서 gpt_images.py 실행
python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
#   (zip을 푼 폴더에서) export OPENAI_API_KEY=... ; python gpt_images.py . --dry-run ; python gpt_images.py .
python scripts/import_images.py results.zip   # 결과를 art/gen/에 넣기
python src/build.py
```

## 许可证
文字·代码采用 CC BY-NC 4.0。角色的名称·设定·图画未经著作权人许可不得使用。详情见 [LICENSE.md](LICENSE.md)。

---

<a id="en"></a>

## English

The members of the *Fruit Fly Lab* — the Professor, Haru, the Fruit Fly researcher, AbaBot, and interns Sia and Moa — are transported into **Technomagia**, a game-like fantasy world. To get home they must build "a magic machine that learns by itself." Across three guilds, 12 quests and 12 bosses, readers learn how machine learning, deep learning and language models work — without a single equation in the main text.

- Site: https://adminmrobo.github.io/technomagia_chronicles/index.zh.html · Theory sources: [ahnboat.xyz](https://www.ahnboat.xyz)
- Text & code: CC BY-NC 4.0 · Characters: all rights reserved.

## 枢纽页面
- `index.html` 世界地图 · `journal.html` 冒险日志（等级·经验值·要点笔记）· `epilogue.html` 尾声「从见习生到魔法师」
- `answers.html` 教育者用答案·Boss 战讲解·运营方案 · `appendix_glossary.html` 术语词典（可搜索）· `teacher.html` 教师汇总（多个学生记录 JSON → 全班表格，仅在浏览器内处理）
- 相关文档：[LLM 的魔法咒语书 — Automate Anything](https://adminmrobo.github.io/Automate_prompt_lab/)（在 2-7·5-8·11-6·12-4·12-5·12-7·12-8 和尾声中链接）
- 书籍版标准：`docs/book_edition.md`

---

<a id="ja"></a>

# テクノマギア年代記 — 研究室メンバーの異世界人工知能冒険

**[韓国語](#ko) · [English](#en)**

<a id="ko"></a>

「ショウジョウバエ研究室」のメンバー（博士・助手のハル・ショウジョウバエ研究員・アバボット・インターンのシア・インターンのモア）が、実験事故でゲームのような異世界**テクノマギア**に転移しました。帰りの扉は「自分で学ぶ魔法の機械」を完成させないと開きません。3つのギルド（機械工房 · 生命魔法 · 言語呪文師）を巡って12のクエストと12体のボスを越えるあいだに、数式を1行も使わずに機械学習・ディープラーニング・言語モデルの原理を身につけます。

- サイト：https://adminmrobo.github.io/technomagia_chronicles/index.ja.html
- 理論の原典：[ahnboat.xyz](https://www.ahnboat.xyz) 研究室解説（各ページのEセクションにリンク）
- 文：Ahn Sangsun（株式会社M-Robo 代表）

## 言語

このシリーズは韓国語の原版と外国語版6つで読めます。

- 選び方：画面最上部メニューの🌐言語選択ボックスか、右下の🌐バナーから選びます。選んだ言語はブラウザに記憶されます。
- 自動切り替え：韓国語ページに初めて入ったとき、ブラウザの言語が対応言語ならその言語版に移動します。翻訳版のアドレスから入った場合はそのまま開きます。
- アドレスの末尾に`?lang=en`のように付けると、その言語ですぐに開きます。
- 言語版のファイルは`名前.言語コード.html`の形です。

<!-- i18n:langtable -->
| 言語 | ファイル名 | すぐ見る |
|---|---|---|
| 한국어 | `index.html` | [すぐ見る](https://adminmrobo.github.io/technomagia_chronicles/index.html) |
| English | `index.en.html` | [すぐ見る](https://adminmrobo.github.io/technomagia_chronicles/index.en.html) |
| 中文 | `index.zh.html` | [すぐ見る](https://adminmrobo.github.io/technomagia_chronicles/index.zh.html) |
| 日本語 | `index.ja.html` | [すぐ見る](https://adminmrobo.github.io/technomagia_chronicles/index.ja.html) |
| Oʻzbekcha | `index.uz.html` | [すぐ見る](https://adminmrobo.github.io/technomagia_chronicles/index.uz.html) |
| Русский | `index.ru.html` | [すぐ見る](https://adminmrobo.github.io/technomagia_chronicles/index.ru.html) |
| Tiếng Việt | `index.vi.html` | [すぐ見る](https://adminmrobo.github.io/technomagia_chronicles/index.vi.html) |
<!-- /i18n:langtable -->

## いま開いているクエスト

| 章 | タイトル | ボス | 部屋 | 状態 |
|---|---|---|---|---|
| 1 | [規則の呪文書では足りない](https://adminmrobo.github.io/technomagia_chronicles/ch01/1-1_rule_scroll.ja.html) | 例外のヒドラ | 7 | 公開 |
| 2~12 | 間違い測定器 … 書庫参照術と自律する使い魔 | — | 84 | 制作中 |

## 部屋（ページ）ごとに入っているもの
クエスト指令 → 実習2〜3個（手で変えると図・数字がすぐ変わる、実習ごとにクイズ2問）→ 限界と次のクエスト →（章の終わり）ボス戦・スキルカード → A 工房付録（Colabコード）· B AIプロンプト4種 · C 用語 · D たとえ · E 参考文献 · F 教育者TIP → 知識索引（#kg）· オントロジー・書誌パッケージ（#export）

## リポジトリ構成
```
index.html                 세계지도 허브 (빌드 결과)
ch01/1-1_rule_scroll.html  … (빌드 결과, 단일 HTML)
src/                       빌드 소스: build.py · tm.css · tm.js · js/ · content/(장별 내용) · assets/chars/(표정 그림)
code/ch01/*.py · *.ipynb   공방 부록 코드 (페이지 숫자의 출처)
data/ch01_fruit.csv        합성 데이터 (시드 101)
art/pack/                  GPT 이미지 작업 꾸러미 (jobs.jsonl 61장 · 00_안내.txt · gpt_images.py, 연구실 공통 화풍)
art/gen/                   생성된 그림 (있으면 빌드 때 페이지에 들어감)
scripts/import_images.py   꾸러미 결과(out/ 또는 zip)를 페이지 크기로 맞춰 art/gen/에 넣기
docs/guide/                제작 지침 (시리즈 팩·이세계 전이 오버레이)
cover_manifest.json        표지 현황판(ahnboat_lab_cover_status)용
```

## ビルド
```bash
pip install numpy pandas scikit-learn pillow
python src/build.py                       # index.html과 chNN/*.html을 다시 만든다
# 그림: 꾸러미 zip 만들기(참고 그림 refs/는 비공개라 저장소에 없다) → 꾸러미 폴더에서 gpt_images.py 실행
python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
#   (zip을 푼 폴더에서) export OPENAI_API_KEY=... ; python gpt_images.py . --dry-run ; python gpt_images.py .
python scripts/import_images.py results.zip   # 결과를 art/gen/에 넣기
python src/build.py
```

## ライセンス
文章・コードはCC BY-NC 4.0。キャラクターの名前・設定・イラストは著作権者の許可なく使用できません。詳しくは[LICENSE.md](LICENSE.md)をご覧ください。

---

<a id="en"></a>

## English

The members of the *Fruit Fly Lab* — the Professor, Haru, the Fruit Fly researcher, AbaBot, and interns Sia and Moa — are transported into **Technomagia**, a game-like fantasy world. To get home they must build "a magic machine that learns by itself." Across three guilds, 12 quests and 12 bosses, readers learn how machine learning, deep learning and language models work — without a single equation in the main text.

- Site: https://adminmrobo.github.io/technomagia_chronicles/index.ja.html · Theory sources: [ahnboat.xyz](https://www.ahnboat.xyz)
- Text & code: CC BY-NC 4.0 · Characters: all rights reserved.

## ハブページ
- `index.html` 世界地図 · `journal.html` 冒険日誌（レベル・経験値・ポイントノート）· `epilogue.html` エピローグ「見習いから魔法使いへ」
- `answers.html` 教育者用の正解・ボス戦解説・運営案 · `appendix_glossary.html` 用語辞典（検索）· `teacher.html` 教師用集計（生徒の記録JSON複数 → クラス全体の表、ブラウザ内だけで処理）
- 関連文書：[LLMの魔法の呪文書 — Automate Anything](https://adminmrobo.github.io/Automate_prompt_lab/)（2-7・5-8・11-6・12-4・12-5・12-7・12-8とエピローグからリンク）
- 書籍版の基準：`docs/book_edition.md`

---

<a id="uz"></a>

# Texnomagiya solnomasi — laboratoriya oilasining boshqa dunyodagi sunʼiy intellekt sarguzashti

**[Koreys tili](#ko) · [English](#en)**

<a id="ko"></a>

«Meva pashshasi laboratoriyasi» oilasi (Doktor · yordamchi Haru · Meva pashshasi tadqiqotchisi · AbaBot · Stajyor Sia · Stajyor Moa) tajriba paytidagi baxtsiz hodisa tufayli oʻyinga oʻxshash boshqa dunyo — **Texnomagiya** ga koʻchib oʻtdi. Qaytish eshigi faqat "oʻzi oʻrganadigan sehrli mashina" tugallangandagina ochiladi. Uch gildiya (Mashina ustaxonasi · Hayot sehri · Til afsungarlari) boʻylab 12 ta kvest va 12 ta bossdan oʻtish davomida, bir qator formulasiz mashinaviy oʻrganish, chuqur oʻrganish va til modellarining tamoyillarini oʻzlashtirasiz.

- Sayt: https://adminmrobo.github.io/technomagia_chronicles/index.uz.html
- Nazariy manba: [ahnboat.xyz](https://www.ahnboat.xyz) laboratoriya sharhlari (har bir sahifaning E boʻlimiga bogʻlangan)
- Muallif: Ahn Sangsun (M-Robo kompaniyasi rahbari)

## Tillar

Bu turkumni koreyscha asl nusxada va 6 ta xorijiy tildagi nashrda oʻqish mumkin.

- Tanlash usuli: ekranning eng yuqorisidagi menyudagi 🌐 til tanlash qutisidan yoki oʻng pastki burchakdagi 🌐 bannerdan tanlang. Tanlangan til brauzerda eslab qolinadi.
- Avtomatik oʻtish: koreyscha sahifaga birinchi marta kirganingizda, agar brauzer tili qoʻllab-quvvatlanadigan tillardan biri boʻlsa, shu tildagi nashrga oʻtkaziladi. Tarjima nashri manziliga kirsangiz, u oʻzgarishsiz ochiladi.
- Manzil oxiriga `?lang=en` kabi qoʻshsangiz, sahifa darhol oʻsha tilda ochiladi.
- Til nashrlari fayllari `nom.tilkodi.html` koʻrinishida.

<!-- i18n:langtable -->
| Tillar | Fayl nomi | Koʻrish |
|---|---|---|
| 한국어 | `index.html` | [Koʻrish](https://adminmrobo.github.io/technomagia_chronicles/index.html) |
| English | `index.en.html` | [Koʻrish](https://adminmrobo.github.io/technomagia_chronicles/index.en.html) |
| 中文 | `index.zh.html` | [Koʻrish](https://adminmrobo.github.io/technomagia_chronicles/index.zh.html) |
| 日本語 | `index.ja.html` | [Koʻrish](https://adminmrobo.github.io/technomagia_chronicles/index.ja.html) |
| Oʻzbekcha | `index.uz.html` | [Koʻrish](https://adminmrobo.github.io/technomagia_chronicles/index.uz.html) |
| Русский | `index.ru.html` | [Koʻrish](https://adminmrobo.github.io/technomagia_chronicles/index.ru.html) |
| Tiếng Việt | `index.vi.html` | [Koʻrish](https://adminmrobo.github.io/technomagia_chronicles/index.vi.html) |
<!-- /i18n:langtable -->

## Hozir ochiq kvestlar

| Bob | Sarlavha | Boss | Xonalar | Holat |
|---|---|---|---|---|
| 1 | [Qoida afsunlari yetarli emas](https://adminmrobo.github.io/technomagia_chronicles/ch01/1-1_rule_scroll.uz.html) | Istisnolar gidrasi | 7 | Ochiq |
| 2~12 | Xato oʻlchagich … Kutubxonaga murojaat sanʼati va mustaqil xizmatkor | — | 84 | Tayyorlanmoqda |

## Har bir xona (sahifa)da nimalar bor
Kvest topshirigʻi → 2~3 ta mashq (qoʻlda oʻzgartirsangiz, rasm va raqamlar darhol oʻzgaradi, har bir mashqda 2 tadan viktorina) → chegaralar va keyingi kvest → (bob oxirida) boss jangi · mahorat kartasi → A ustaxona ilovasi (Colab kodi) · B 4 xil AI prompti · C atamalar · D oʻxshatishlar · E manbalar · F oʻqituvchiga maslahat → Bilimlar indeksi (#kg) · Ontologiya va bibliografiya toʻplami (#export)

## Repozitoriy tuzilishi
```
index.html                 세계지도 허브 (빌드 결과)
ch01/1-1_rule_scroll.html  … (빌드 결과, 단일 HTML)
src/                       빌드 소스: build.py · tm.css · tm.js · js/ · content/(장별 내용) · assets/chars/(표정 그림)
code/ch01/*.py · *.ipynb   공방 부록 코드 (페이지 숫자의 출처)
data/ch01_fruit.csv        합성 데이터 (시드 101)
art/pack/                  GPT 이미지 작업 꾸러미 (jobs.jsonl 61장 · 00_안내.txt · gpt_images.py, 연구실 공통 화풍)
art/gen/                   생성된 그림 (있으면 빌드 때 페이지에 들어감)
scripts/import_images.py   꾸러미 결과(out/ 또는 zip)를 페이지 크기로 맞춰 art/gen/에 넣기
docs/guide/                제작 지침 (시리즈 팩·이세계 전이 오버레이)
cover_manifest.json        표지 현황판(ahnboat_lab_cover_status)용
```

## Yigʻish
```bash
pip install numpy pandas scikit-learn pillow
python src/build.py                       # index.html과 chNN/*.html을 다시 만든다
# 그림: 꾸러미 zip 만들기(참고 그림 refs/는 비공개라 저장소에 없다) → 꾸러미 폴더에서 gpt_images.py 실행
python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
#   (zip을 푼 폴더에서) export OPENAI_API_KEY=... ; python gpt_images.py . --dry-run ; python gpt_images.py .
python scripts/import_images.py results.zip   # 결과를 art/gen/에 넣기
python src/build.py
```

## Litsenziya
Matn va kod: CC BY-NC 4.0. Qahramonlarning ismlari, tavsiflari va rasmlarini mualliflik huquqi egasining ruxsatisiz ishlatish mumkin emas. Batafsil: [LICENSE.md](LICENSE.md).

---

<a id="en"></a>

## English

The members of the *Fruit Fly Lab* — the Professor, Haru, the Fruit Fly researcher, AbaBot, and interns Sia and Moa — are transported into **Technomagia**, a game-like fantasy world. To get home they must build "a magic machine that learns by itself." Across three guilds, 12 quests and 12 bosses, readers learn how machine learning, deep learning and language models work — without a single equation in the main text.

- Site: https://adminmrobo.github.io/technomagia_chronicles/index.uz.html · Theory sources: [ahnboat.xyz](https://www.ahnboat.xyz)
- Text & code: CC BY-NC 4.0 · Characters: all rights reserved.

## Markaziy sahifalar
- `index.html` Dunyo xaritasi · `journal.html` Sarguzasht kundaligi (daraja · tajriba · asosiy qaydlar) · `epilogue.html` Epilog «Shogirddan sehrgarga»
- `answers.html` oʻqituvchilar uchun javoblar · boss janglari sharhi · dars rejasi · `appendix_glossary.html` atamalar lugʻati (qidiruv bilan) · `teacher.html` oʻqituvchi uchun yigʻma (bir nechta oʻquvchi yozuvi JSON → butun sinf jadvali, faqat brauzer ichida qayta ishlanadi)
- Bogʻliq hujjat: [LLM sehrli afsunlar kitobi — Automate Anything](https://adminmrobo.github.io/Automate_prompt_lab/) (2-7 · 5-8 · 11-6 · 12-4 · 12-5 · 12-7 · 12-8 va epilogdan bogʻlangan)
- Kitob nashri mezoni: `docs/book_edition.md`

---

<a id="ru"></a>

# Хроники Техномагии — приключения сотрудников лаборатории с ИИ в ином мире

**[Корейский](#ko) · [English](#en)**

<a id="ko"></a>

Сотрудники «Лаборатории дрозофилы» (Доктор, ассистент Хару, Исследователь-дрозофила, АбаБот, Стажёрка Сия, Стажёрка Моа) из-за неудачного эксперимента перенеслись в похожий на игру иной мир — **Техномагию**. Врата домой откроются, только когда будет создана «волшебная машина, которая учится сама». Обходя три гильдии (Мастерская механизмов · Магия жизни · Словозаклинатели) и преодолевая 12 квестов и 12 боссов, они без единой формулы осваивают принципы машинного обучения, глубокого обучения и языковых моделей.

- Сайт: https://adminmrobo.github.io/technomagia_chronicles/index.ru.html
- Теоретический первоисточник: лабораторные разборы на [ahnboat.xyz](https://www.ahnboat.xyz) (ссылки в разделе E каждой страницы)
- Автор: Ahn Sangsun (генеральный директор M-Robo)

## Языки

Серию можно читать в корейском оригинале и в 6 переводах.

- Как выбрать: в списке 🌐 выбора языка в верхнем меню или на баннере 🌐 в правом нижнем углу. Выбранный язык запоминается в браузере.
- Автопереключение: при первом входе на корейскую страницу, если язык браузера поддерживается, открывается версия на этом языке. Если зайти по адресу перевода, он открывается как есть.
- Если добавить в конец адреса, например, `?lang=en`, страница сразу откроется на этом языке.
- Файлы языковых версий имеют вид `имя.код_языка.html`.

<!-- i18n:langtable -->
| Языки | Имя файла | Открыть |
|---|---|---|
| 한국어 | `index.html` | [Открыть](https://adminmrobo.github.io/technomagia_chronicles/index.html) |
| English | `index.en.html` | [Открыть](https://adminmrobo.github.io/technomagia_chronicles/index.en.html) |
| 中文 | `index.zh.html` | [Открыть](https://adminmrobo.github.io/technomagia_chronicles/index.zh.html) |
| 日本語 | `index.ja.html` | [Открыть](https://adminmrobo.github.io/technomagia_chronicles/index.ja.html) |
| Oʻzbekcha | `index.uz.html` | [Открыть](https://adminmrobo.github.io/technomagia_chronicles/index.uz.html) |
| Русский | `index.ru.html` | [Открыть](https://adminmrobo.github.io/technomagia_chronicles/index.ru.html) |
| Tiếng Việt | `index.vi.html` | [Открыть](https://adminmrobo.github.io/technomagia_chronicles/index.vi.html) |
<!-- /i18n:langtable -->

## Открытые сейчас квесты

| Глава | Название | Босс | Комнаты | Статус |
|---|---|---|---|---|
| 1 | [Свитка правил недостаточно](https://adminmrobo.github.io/technomagia_chronicles/ch01/1-1_rule_scroll.ru.html) | Гидра исключений | 7 | Опубликовано |
| 2~12 | Измеритель ошибок … Искусство справки в архиве и автономные фамильяры | — | 84 | В работе |

## Что есть в каждой комнате (странице)
Задание квеста → 2–3 практики (меняете руками — картинка и числа сразу меняются, по 2 теста на практику) → пределы и следующий квест → (в конце главы) битва с боссом и карта навыка → A Приложение мастерской (код в Colab) · B 4 промпта для ИИ · C Термины · D Аналогии · E Источники · F Советы для преподавателя → Указатель знаний (#kg) · Пакет онтологии и библиографии (#export)

## Структура репозитория
```
index.html                 세계지도 허브 (빌드 결과)
ch01/1-1_rule_scroll.html  … (빌드 결과, 단일 HTML)
src/                       빌드 소스: build.py · tm.css · tm.js · js/ · content/(장별 내용) · assets/chars/(표정 그림)
code/ch01/*.py · *.ipynb   공방 부록 코드 (페이지 숫자의 출처)
data/ch01_fruit.csv        합성 데이터 (시드 101)
art/pack/                  GPT 이미지 작업 꾸러미 (jobs.jsonl 61장 · 00_안내.txt · gpt_images.py, 연구실 공통 화풍)
art/gen/                   생성된 그림 (있으면 빌드 때 페이지에 들어감)
scripts/import_images.py   꾸러미 결과(out/ 또는 zip)를 페이지 크기로 맞춰 art/gen/에 넣기
docs/guide/                제작 지침 (시리즈 팩·이세계 전이 오버레이)
cover_manifest.json        표지 현황판(ahnboat_lab_cover_status)용
```

## Сборка
```bash
pip install numpy pandas scikit-learn pillow
python src/build.py                       # index.html과 chNN/*.html을 다시 만든다
# 그림: 꾸러미 zip 만들기(참고 그림 refs/는 비공개라 저장소에 없다) → 꾸러미 폴더에서 gpt_images.py 실행
python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
#   (zip을 푼 폴더에서) export OPENAI_API_KEY=... ; python gpt_images.py . --dry-run ; python gpt_images.py .
python scripts/import_images.py results.zip   # 결과를 art/gen/에 넣기
python src/build.py
```

## Лицензия
Тексты и код — CC BY-NC 4.0. Имена, описания и изображения персонажей нельзя использовать без разрешения правообладателя. Подробнее — в [LICENSE.md](LICENSE.md).

---

<a id="en"></a>

## English

The members of the *Fruit Fly Lab* — the Professor, Haru, the Fruit Fly researcher, AbaBot, and interns Sia and Moa — are transported into **Technomagia**, a game-like fantasy world. To get home they must build "a magic machine that learns by itself." Across three guilds, 12 quests and 12 bosses, readers learn how machine learning, deep learning and language models work — without a single equation in the main text.

- Site: https://adminmrobo.github.io/technomagia_chronicles/index.ru.html · Theory sources: [ahnboat.xyz](https://www.ahnboat.xyz)
- Text & code: CC BY-NC 4.0 · Characters: all rights reserved.

## Страницы-хабы
- `index.html` карта мира · `journal.html` журнал приключений (уровень, опыт, главные заметки) · `epilogue.html` эпилог «От ученика к магу»
- `answers.html` ответы, разбор битв с боссами и план занятий для преподавателя · `appendix_glossary.html` словарь терминов (с поиском) · `teacher.html` сводка для учителя (несколько JSON-записей учеников → таблица всего класса, обработка только в браузере)
- Связанный документ: [Магический свиток заклинаний LLM — Automate Anything](https://adminmrobo.github.io/Automate_prompt_lab/) (ссылки из 2-7 · 5-8 · 11-6 · 12-4 · 12-5 · 12-7 · 12-8 и эпилога)
- Основа книжного издания: `docs/book_edition.md`

---

<a id="vi"></a>

# Biên niên sử Technomagia — Cuộc phiêu lưu trí tuệ nhân tạo ở dị giới của các thành viên phòng thí nghiệm

**[Tiếng Hàn](#ko) · [English](#en)**

<a id="ko"></a>

Các thành viên của 「Phòng thí nghiệm Ruồi giấm」 (Tiến sĩ · trợ lý Haru · Nhà nghiên cứu Ruồi giấm · AbaBot · Thực tập sinh Sia · Thực tập sinh Moa) đã bị chuyển sang dị giới giống như trò chơi **Technomagia** do một sự cố thí nghiệm. Cánh cổng trở về chỉ mở khi hoàn thành "cỗ máy phép thuật tự học". Trong hành trình qua ba hội (Xưởng Cơ khí · Ma thuật Sự sống · Pháp sư Ngôn từ), vượt qua 12 nhiệm vụ và 12 con trùm, bạn sẽ nắm được nguyên lý của học máy · học sâu · mô hình ngôn ngữ mà không cần một dòng công thức nào.

- Trang web: https://adminmrobo.github.io/technomagia_chronicles/index.vi.html
- Nguồn lý thuyết gốc: bài giải thích của phòng thí nghiệm trên [ahnboat.xyz](https://www.ahnboat.xyz) (liên kết ở mục E của mỗi trang)
- Tác giả: Ahn Sangsun (Giám đốc điều hành M-Robo)

## Ngôn ngữ

Bộ truyện này có bản gốc tiếng Hàn và 6 bản tiếng nước ngoài.

- Cách chọn: chọn ở hộp chọn ngôn ngữ 🌐 trên menu đầu màn hình hoặc ở biểu ngữ 🌐 góc dưới bên phải. Ngôn ngữ đã chọn sẽ được trình duyệt ghi nhớ.
- Chuyển tự động: khi bạn vào trang tiếng Hàn lần đầu, nếu ngôn ngữ trình duyệt là ngôn ngữ được hỗ trợ thì trang sẽ chuyển sang bản ngôn ngữ đó. Nếu vào bằng địa chỉ của bản dịch thì trang mở nguyên như vậy.
- Thêm `?lang=en` vào cuối địa chỉ để mở ngay bằng ngôn ngữ đó.
- Tệp của từng bản ngôn ngữ có dạng `tên.mã_ngôn_ngữ.html`.

<!-- i18n:langtable -->
| Ngôn ngữ | Tên tệp | Xem ngay |
|---|---|---|
| 한국어 | `index.html` | [Xem ngay](https://adminmrobo.github.io/technomagia_chronicles/index.html) |
| English | `index.en.html` | [Xem ngay](https://adminmrobo.github.io/technomagia_chronicles/index.en.html) |
| 中文 | `index.zh.html` | [Xem ngay](https://adminmrobo.github.io/technomagia_chronicles/index.zh.html) |
| 日本語 | `index.ja.html` | [Xem ngay](https://adminmrobo.github.io/technomagia_chronicles/index.ja.html) |
| Oʻzbekcha | `index.uz.html` | [Xem ngay](https://adminmrobo.github.io/technomagia_chronicles/index.uz.html) |
| Русский | `index.ru.html` | [Xem ngay](https://adminmrobo.github.io/technomagia_chronicles/index.ru.html) |
| Tiếng Việt | `index.vi.html` | [Xem ngay](https://adminmrobo.github.io/technomagia_chronicles/index.vi.html) |
<!-- /i18n:langtable -->

## Nhiệm vụ đang mở

| Chương | Tiêu đề | Trùm | Phòng | Trạng thái |
|---|---|---|---|---|
| 1 | [Sách quy tắc là không đủ](https://adminmrobo.github.io/technomagia_chronicles/ch01/1-1_rule_scroll.vi.html) | Hydra Ngoại lệ | 7 | Đã công bố |
| 2~12 | Máy đo sai số … Thuật tham chiếu thư khố và linh thú tự hành | — | 84 | Đang thực hiện |

## Nội dung trong mỗi phòng (trang)
Lệnh nhiệm vụ → 2~3 bài thực hành (thay đổi bằng tay là hình · số đổi ngay, mỗi bài thực hành có 2 câu đố) → Giới hạn và nhiệm vụ tiếp theo → (cuối chương) Trận đấu trùm · thẻ kỹ năng → A Phụ lục xưởng (code Colab) · B 4 loại prompt AI · C Thuật ngữ · D Ẩn dụ · E Tài liệu tham khảo · F TIP cho nhà giáo dục → Chỉ mục tri thức (#kg) · Gói bản thể học · thư mục (#export)

## Cấu trúc kho mã
```
index.html                 세계지도 허브 (빌드 결과)
ch01/1-1_rule_scroll.html  … (빌드 결과, 단일 HTML)
src/                       빌드 소스: build.py · tm.css · tm.js · js/ · content/(장별 내용) · assets/chars/(표정 그림)
code/ch01/*.py · *.ipynb   공방 부록 코드 (페이지 숫자의 출처)
data/ch01_fruit.csv        합성 데이터 (시드 101)
art/pack/                  GPT 이미지 작업 꾸러미 (jobs.jsonl 61장 · 00_안내.txt · gpt_images.py, 연구실 공통 화풍)
art/gen/                   생성된 그림 (있으면 빌드 때 페이지에 들어감)
scripts/import_images.py   꾸러미 결과(out/ 또는 zip)를 페이지 크기로 맞춰 art/gen/에 넣기
docs/guide/                제작 지침 (시리즈 팩·이세계 전이 오버레이)
cover_manifest.json        표지 현황판(ahnboat_lab_cover_status)용
```

## Build
```bash
pip install numpy pandas scikit-learn pillow
python src/build.py                       # index.html과 chNN/*.html을 다시 만든다
# 그림: 꾸러미 zip 만들기(참고 그림 refs/는 비공개라 저장소에 없다) → 꾸러미 폴더에서 gpt_images.py 실행
python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
#   (zip을 푼 폴더에서) export OPENAI_API_KEY=... ; python gpt_images.py . --dry-run ; python gpt_images.py .
python scripts/import_images.py results.zip   # 결과를 art/gen/에 넣기
python src/build.py
```

## Giấy phép
Văn bản · code theo CC BY-NC 4.0. Tên · thiết lập · hình ảnh của nhân vật không được sử dụng khi chưa có sự cho phép của chủ sở hữu bản quyền. Chi tiết xem [LICENSE.md](LICENSE.md).

---

<a id="en"></a>

## English

The members of the *Fruit Fly Lab* — the Professor, Haru, the Fruit Fly researcher, AbaBot, and interns Sia and Moa — are transported into **Technomagia**, a game-like fantasy world. To get home they must build "a magic machine that learns by itself." Across three guilds, 12 quests and 12 bosses, readers learn how machine learning, deep learning and language models work — without a single equation in the main text.

- Site: https://adminmrobo.github.io/technomagia_chronicles/index.vi.html · Theory sources: [ahnboat.xyz](https://www.ahnboat.xyz)
- Text & code: CC BY-NC 4.0 · Characters: all rights reserved.

## Trang trung tâm
- `index.html` Bản đồ thế giới · `journal.html` Nhật ký phiêu lưu (cấp độ · điểm kinh nghiệm · ghi chú cốt lõi) · `epilogue.html` Phần kết 「Từ học việc thành pháp sư」
- `answers.html` Đáp án cho nhà giáo dục · giải thích trận đấu trùm · phương án vận hành · `appendix_glossary.html` Từ điển thuật ngữ (tìm kiếm) · `teacher.html` Tổng hợp cho giáo viên (nhiều tệp JSON ghi chép của học sinh → bảng cả lớp, chỉ xử lý trong trình duyệt)
- Tài liệu liên quan: [Sách thần chú của LLM — Automate Anything](https://adminmrobo.github.io/Automate_prompt_lab/) (liên kết từ 2-7 · 5-8 · 11-6 · 12-4 · 12-5 · 12-7 · 12-8 và phần kết)
- Tiêu chuẩn bản sách: `docs/book_edition.md`
