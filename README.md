# 테크노마기아 연대기 — 연구실 식구들의 이세계 인공지능 모험

**[한국어](#ko) · [English](#en)**

<a id="ko"></a>

「초파리 연구실」 식구들(박사·조수 하루·초파리 연구원·주판봇·인턴 시아·인턴 모아)이 실험 사고로 게임 같은 이세계 **테크노마기아**로 전이했다. 돌아가는 문은 "스스로 배우는 마법 기계"를 완성해야 열린다. 세 길드(기계공방 · 생명마법 · 언어주문사)를 돌며 12개 퀘스트와 12마리 보스를 넘어서는 동안, 수식 한 줄 없이 머신러닝·딥러닝·언어모델의 원리를 익힌다.

- 사이트: https://adminmrobo.github.io/technomagia_chronicles/
- 이론 원전: [ahnboat.xyz](https://www.ahnboat.xyz) 연구실 해설 (각 페이지 E 섹션에 연결)
- 글: 안상선 ((주)M-Robo 대표)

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
