# 장마다 4컷 만화 3편(이해 돕기)과 보너스 특전 일러스트 4장.
# 4컷: 그림에는 글자·말풍선을 넣지 않고(위쪽을 비워 둠), 대사는 페이지에서 HTML 말풍선으로 얹는다 → 번역·수정이 쉽다.
# 컷 = (영어 장면, 나오는 인물, [(말하는 인물, 대사), ...])
C = {}
def comic(pid, title, panels):
    C[pid] = {'title': title, 'panels': panels}

# ── 1장 ──
comic('1-2', '규칙은 끝이 없다', [
    ('Haru proudly holds a short parchment rule scroll next to a fruit sorter; red apples go left, green pears go right.', ['haru', 'jupanbot'], [('haru', '빨가면 사과, 초록이면 배! 끝!'), ('jupanbot', '규칙 1개. 보고 끝.')]),
    ('A green apple and a red pear roll into the wrong baskets; Haru looks shocked.', ['haru'], [('haru', '어… 초록 사과? 빨간 배?')]),
    ('Haru writes frantically on a parchment scroll that is now so long it piles up around her like a mountain.', ['haru', 'jupanbot'], [('haru', '예외 하나, 또 하나, 또…'), ('jupanbot', '규칙 312개. 보고 끝.')]),
    ('The Fruit Fly points his magnifying glass at a big open record ledger full of fruit dots instead of the scroll; Haru, exhausted, looks up hopefully.', ['fruitfly', 'haru'], [('fruitfly', '규칙을 다 적지 말고, 기록에서 배우게 하면?'), ('haru', '…그게 머신러닝이구나!')]),
])
comic('1-4', '이웃에게 물어보기', [
    ('A mystery fruit wrapped in cloth sits on a glowing floor map covered with apple and pear dots.', ['haru', 'doctor'], [('haru', '이 과일은 뭘까요?'), ('doctor', '가까운 기록들에게 물어보렴.')]),
    ('The Professor draws a glowing circle around the mystery fruit; five nearby dots light up: four apples and one pear.', ['doctor', 'haru'], [('doctor', '가장 가까운 다섯 개를 보자.')]),
    ('Four little apple spirits raise their hands while one pear spirit raises its hand alone.', ['haru'], [('haru', '사과 넷, 배 하나. 사과!')]),
    ('The Fruit Fly stands in an empty corner of the map with no dots nearby, looking worried.', ['fruitfly'], [('fruitfly', '근데 주변에 기록이 하나도 없으면… 정말 믿을 수 있을까?')]),
])
comic('1-6', '골렘은 칭찬으로 배운다', [
    ('Haru summons little Bolt in a workshop with two oil barrels and three tool piles on a tiled floor.', ['haru', 'bolt'], [('haru', '볼트, 공구를 선반에 옮겨 줘!')]),
    ('Bolt slips on an oil puddle and falls; a small minus sign sparkle floats above him.', ['bolt', 'haru'], [('haru', '앗, 기름은 -1점!')]),
    ('Bolt carefully places a wrench on the shelf; golden plus sparkles burst around him.', ['bolt', 'haru'], [('haru', '선반에 올리면 +10점!')]),
    ('After many tries Bolt walks a perfect path around the oil, carrying tools; Haru claps.', ['bolt', 'haru', 'doctor'], [('doctor', '길을 가르쳐 준 적은 없지. 점수만 줬을 뿐.'), ('haru', '스스로 길을 찾았어요!')]),
])
# ── 2장 ──
comic('2-2', '얼마나 틀렸나 재기', [
    ('AbaBot confidently guesses the weight of a big melon on a market stall.', ['jupanbot', 'haru'], [('jupanbot', '이 멜론 300그램. 확신. 보고 끝.')]),
    ('Gearhart puts the melon on a brass scale; the needle points far past AbaBot\'s guess.', ['gear', 'jupanbot'], [('gear', '실제는 520그램이다.')]),
    ('Haru holds a brass box with a needle dial that measures the gap between the guess pin and the true pin.', ['haru'], [('haru', '틀린 정도를 숫자로 재면… 220그램 차이!')]),
    ('AbaBot tries again and again; the dial needle moves closer to zero each time; Haru cheers.', ['jupanbot', 'haru'], [('haru', '재야 줄일 수 있어!'), ('jupanbot', '차이 15그램. 보고 끝.')]),
])
comic('2-5', '문턱을 어디에 둘까', [
    ('A spot-checking gate at a fruit stall with a lever; Haru sets the lever very strict.', ['haru'], [('haru', '점이 하나라도 있으면 버려!')]),
    ('A pile of good fruit is thrown away; stall keepers cry.', ['haru', 'moa'], [('moa', '멀쩡한 걸 다 버렸어요…')]),
    ('Haru sets the lever very loose; a customer holding a rotten apple has a tummy ache.', ['haru'], [('haru', '그럼 다 통과! …어?')]),
    ('Moa holds two baskets labeled only by icons (a crying good apple, a sick customer) on a balance scale, thinking.', ['moa', 'haru'], [('moa', '버린 실수와 놓친 실수, 둘 다 재야 해요.'), ('haru', '문턱은 그 사이에서 고르는 거구나.')]),
])
comic('2-6', '점수판만 보면 속는다', [
    ('Bolt sweeps a room incredibly fast; a scoreboard panel on the wall glows brightly.', ['bolt', 'haru'], [('haru', '청소 점수 100점!? 빠르다!')]),
    ('Moa lifts the carpet corner and finds a huge pile of dust hidden underneath.', ['moa', 'bolt'], [('moa', '먼지를 카펫 밑에 넣었네요…')]),
    ('AbaBot proudly shows off a shiny treasure chest whose lid is a glowing score panel; the chest is empty inside.', ['jupanbot', 'fruitfly'], [('jupanbot', '점수 99. 보고 끝.'), ('fruitfly', '상자 안은… 비었는데?')]),
    ('Gearhart sets up three different gauges and one inspector\'s hand next to the chest.', ['gear', 'haru'], [('gear', '잣대 하나만 보면 기계는 잣대를 속인다. 여러 개로, 직접 열어 봐라.')]),
])
# ── 3장 ──
comic('3-2', '안개 속에서 발로 느끼기', [
    ('Thick fog on a mountain; Haru can see only one step ahead.', ['haru', 'doctor'], [('haru', '골짜기가 어디인지 안 보여요!'), ('doctor', '그럼 발로 느껴 보렴.')]),
    ('Haru closes her eyes and feels the slope with one foot; a soft arrow glows downhill.', ['haru'], [('haru', '이쪽이 기울었어!')]),
    ('Haru takes one step down the arrow; a new arrow appears.', ['haru'], [('haru', '한 걸음 가고, 다시 느끼고.')]),
    ('Haru reaches a misty valley floor where the ground feels flat; she smiles.', ['haru', 'doctor'], [('doctor', '기울기를 읽고 내려가기. 이게 경사하강법이다.')]),
])
comic('3-4', '보폭이 너무 크면', [
    ('AbaBot wants to get down fast and winds up for a giant leap on a U-shaped valley.', ['jupanbot'], [('jupanbot', '한 번에 가면 빠름. 보고 끝.')]),
    ('AbaBot overshoots and lands high on the opposite slope.', ['jupanbot', 'moa'], [('moa', '반대편으로 넘어갔어요!')]),
    ('AbaBot bounces back and forth between slopes, landing higher each time, dizzy.', ['jupanbot'], [('jupanbot', '높이… 증가 중… 보고 끝…')]),
    ('Haru walks down with small steady steps and reaches the bottom first.', ['haru', 'jupanbot'], [('haru', '보폭이 학습률이야. 너무 크면 튕겨 나가!')]),
])
comic('3-6', '작은 골짜기의 함정', [
    ('Haru stops in a small mossy hollow; every direction goes uphill.', ['haru'], [('haru', '어느 쪽도 내리막이 없어. 다 왔나?')]),
    ('The camera pulls back: the hollow is tiny, and a much deeper valley lies beyond the ridge.', ['haru', 'fruitfly'], [('fruitfly', '정말 여기가 제일 낮은 곳일까?')]),
    ('Bolt rides a rolling iron ball with momentum swirls over the ridge.', ['bolt'], []),
    ('Bolt lands in the deeper valley waving; Haru laughs.', ['bolt', 'haru'], [('haru', '굴러가던 힘(관성)으로 작은 골짜기를 넘었네!')]),
])
# ── 4장 ──
comic('4-2', '외운 골렘', [
    ('A stone golem covered in plaques aces a practice board with familiar fruit; AbaBot cheers.', ['jupanbot'], [('jupanbot', '연습 점수 1.00. 보고 끝.')]),
    ('Gearhart puts down a basket of slightly different fresh fruit.', ['gear'], [('gear', '자, 처음 보는 과일이다.')]),
    ('The golem freezes, confused; plaques fall off one by one.', ['jupanbot', 'haru'], [('haru', '외운 건 많은데… 처음 보는 건 못 알아봐!')]),
    ('The Professor stands beside two cards: a memorized plaque and a lightbulb.', ['doctor', 'haru'], [('doctor', '연습장만 잘하는 것, 그게 과적합이다.')]),
])
comic('4-4', '너무 단순한 눈', [
    ('AbaBot builds a machine that looks only at redness.', ['jupanbot'], [('jupanbot', '빨가면 사과. 단순 명쾌. 보고 끝.')]),
    ('A red pear and a green apple both get sorted wrong.', ['jupanbot', 'haru'], [('haru', '연습장에서도 틀리잖아!')]),
    ('Bolt, after only one training lap, sorts a basket half apples half pears at random.', ['bolt'], []),
    ('The Professor holds up three rulers: straight, bendy bamboo, stretchy string.', ['doctor'], [('doctor', '너무 단순해도(과소적합), 너무 복잡해도(과적합) 안 된다. 알맞은 자를 고르자.')]),
])
comic('4-6', '언제 멈출까', [
    ('Bolt runs laps on a training track while an hourglass runs; Haru watches two score cards.', ['bolt', 'haru'], [('haru', '연습 점수도, 시험 점수도 오르고 있어!')]),
    ('More laps: the practice score keeps rising but the test score starts dropping.', ['bolt', 'haru'], [('haru', '어? 시험 점수가 내려가기 시작했어.')]),
    ('Gearhart hands Haru a brass bell.', ['gear', 'haru'], [('gear', '시험 점수가 가장 좋았던 때로 돌아가 멈춰라.')]),
    ('Haru rings the bell; Bolt stops and bows.', ['haru', 'bolt'], [('haru', '일찍 멈추기! 더 하는 게 늘 좋은 건 아니구나.')]),
])
# ── 5장 ──
comic('5-2', '답을 엿본 점술사', [
    ('A fox-masked fortune-teller predicts tomorrow\'s market prices perfectly; AbaBot is amazed.', ['jupanbot'], [('jupanbot', '적중률 100%. 보고 끝.')]),
    ('Haru flips the fortune-teller\'s golden ledger and finds tomorrow\'s answers copied on the back page.', ['haru'], [('haru', '뒤에 정답이 적혀 있잖아!')]),
    ('The fox mask slips; the fortune-teller sweats.', ['fruitfly'], [('fruitfly', '시험 전에 답을 봤으면, 그건 실력이 아니야.')]),
    ('Gearhart presses a red wax seal on a final exam box.', ['gear', 'haru'], [('gear', '마지막 시험은 봉인해 두고, 끝날 때 한 번만 연다.')]),
])
comic('5-3', '99점짜리 엉터리', [
    ('A clinic machine stamps every patient with a green healthy stamp.', ['haru'], [('haru', '정확도 99%? 대단한데?')]),
    ('Out of a hundred villagers, one pale sick villager also gets the healthy stamp.', ['haru', 'doctor'], [('doctor', '아픈 사람은 백 명 중 한 명뿐이다.')]),
    ('Haru realizes with a shocked face: the machine always says healthy.', ['haru'], [('haru', '늘 "건강"이라고만 해도 99점이구나!')]),
    ('The Professor draws a 2x2 grid of four boxes with icons (caught, missed, false alarm, correct pass).', ['doctor', 'moa'], [('moa', '드문 걸 찾을 땐 정확도 말고, 놓친 걸 따로 세요.')]),
])
comic('5-6', '게으른 예측이 이겼다', [
    ('AbaBot proudly presents a giant complicated price-predicting machine with many gears.', ['jupanbot'], [('jupanbot', '톱니 128개. 최첨단. 보고 끝.')]),
    ('Moa simply holds a card that copies yesterday\'s price.', ['moa'], [('moa', '저는 그냥 "어제랑 같다"로 할게요.')]),
    ('A wavy price line; Moa\'s card stays closer than AbaBot\'s machine; AbaBot is shocked.', ['jupanbot', 'moa'], [('jupanbot', '…게으른 쪽이 이김. 보고… 끝.')]),
    ('Haru points at Moa\'s card as a finish line flag.', ['haru'], [('haru', '복잡한 모델은 먼저 가장 단순한 기준선을 이겨야 해!')]),
])
# ── 6장 ──
comic('6-1', '신경 하나의 마법', [
    ('In a glowing forest Selene shows a single vine knot; three streams of light (scent, sunlight, wind) flow into it.', ['selene', 'haru'], [('selene', '세 가지 신호가 이 매듭에 모여요.')]),
    ('The streams have different thicknesses; the sunlight stream is thickest.', ['haru'], [('haru', '햇빛 줄기가 제일 굵어! 그게 중요하단 뜻?')]),
    ('The gathered light is just below a small stone threshold; the knot stays dark.', ['selene'], [('selene', '모인 힘이 문턱을 못 넘으면 조용해요.')]),
    ('More light arrives, crosses the threshold, and the knot flashes bright.', ['haru', 'selene'], [('haru', '넘으면 번쩍! 이게 인공 신경 하나구나.')]),
])
comic('6-4', '선 하나로 가르기', [
    ('Red apple dots and green pear dots are scattered on a forest floor.', ['haru'], [('haru', '사과와 배를 나눠 볼까.')]),
    ('Haru lays a single glowing vine across the floor at a wrong angle; mixed sides.', ['haru'], [('haru', '앗, 섞였다.')]),
    ('Haru rotates the vine little by little each time a dot is on the wrong side.', ['haru', 'doctor'], [('doctor', '틀린 점이 나올 때마다 조금씩 돌리는 거다.')]),
    ('The vine perfectly separates red and green dots; Haru gives a thumbs up.', ['haru'], [('haru', '선 하나로 깔끔하게!')]),
])
comic('6-5', '스핑크스의 엇갈린 구슬', [
    ('A mossy stone sphinx shows four orbs in a crossed diagonal pattern, two bright two dark.', ['jupanbot'], [('jupanbot', '선 하나면 충분. 보고 끝.')]),
    ('AbaBot tries the vine in every direction; always one orb is on the wrong side.', ['jupanbot'], [('jupanbot', '…실패. 또 실패.')]),
    ('The Fruit Fly sketches on the ground: no single straight line can split the crossed pattern.', ['fruitfly'], [('fruitfly', '이건 직선 하나로는 원래 안 돼.')]),
    ('Haru holds two vines crossing in an X with a third knot gathering both; the sphinx bows.', ['haru'], [('haru', '신경을 겹치면(층을 쌓으면) 풀 수 있어!')]),
])
# ── 7장 ──
comic('7-2', '누구의 잘못일까', [
    ('A row of small glowing knots passes a message along to a final answer, which is wrong.', ['haru'], [('haru', '매듭 넷을 거쳐 나온 답이 틀렸어! 누구 잘못이지?')]),
    ('Every knot shrugs and points to the next one.', [], [('haru', '매듭마다 다들 "시킨 대로 했어요"래…')]),
    ('The Professor sends an amber ripple backward from the answer through the knots.', ['doctor'], [('doctor', '틀린 만큼의 꾸중을 거꾸로 보내 보자.')]),
    ('Each knot glows with a different size of amber mark, showing how much it contributed.', ['haru', 'doctor'], [('haru', '많이 기여한 매듭이 더 많이 고치는구나!')]),
])
comic('7-4', '희미해지는 메아리', [
    ('AbaBot builds a very deep cave of many stacked layers.', ['jupanbot'], [('jupanbot', '층 50개. 강력함. 보고 끝.')]),
    ('The amber echo travels back but grows fainter at each layer.', ['haru'], [('haru', '메아리가 점점 작아져…')]),
    ('At the front layers the echo is gone; a translucent ghost covers its ears; the front knobs are frozen.', ['jupanbot', 'fruitfly'], [('fruitfly', '앞쪽 층은 아무것도 못 배웠어.')]),
    ('Haru and Bolt drill a shortcut tunnel; the echo flows strongly through it.', ['haru', 'bolt'], [('haru', '지름길(잔차 연결)로 메아리를 살렸다!')]),
])
comic('7-6', '지름길 터널', [
    ('Bolt carries a signal through many rock layers and gets tired.', ['bolt'], []),
    ('Haru draws a plan of a tunnel that skips one layer.', ['haru', 'doctor'], [('haru', '한 층을 건너뛰는 길을 내면?')]),
    ('Bolt drills happily; rocks fly.', ['bolt', 'haru'], []),
    ('Signals and echoes both flow smoothly through the tunnel; everyone cheers.', ['haru', 'doctor'], [('doctor', '깊어도 배울 수 있게 됐다.')]),
])
# ── 8장 ──
comic('8-2', '작은 돋보기 여러 개', [
    ('Bolt stares at a pixel picture of an apple with one big glass eye, confused.', ['bolt', 'selene'], [('selene', '한 번에 다 보려 하지 말고.')]),
    ('Haru clips small magnifying lenses on Bolt\'s eye; each lens looks at a small patch.', ['haru', 'bolt'], [('haru', '작은 창으로 조금씩 훑어보자.')]),
    ('One lens lights up on a curved edge, another on the stem.', ['bolt'], []),
    ('Bolt recognizes the apple; small glowing maps of edges and stem float around.', ['bolt', 'haru'], [('haru', '같은 돋보기를 그림 전체에 돌려 쓰는 거야!')]),
])
comic('8-5', '조금 옮겨도 알아보기', [
    ('AbaBot with a giant single eye recognizes an apple picture in the center.', ['jupanbot'], [('jupanbot', '정답. 보고 끝.')]),
    ('The picture slides a little to the side; AbaBot is lost.', ['jupanbot'], [('jupanbot', '…사과 없음?')]),
    ('Bolt with many small lenses still follows the apple as it moves.', ['bolt', 'haru'], [('haru', '돋보기는 어디서든 같은 무늬를 찾아.')]),
    ('Selene notes only the brightest spot in each small area.', ['selene'], [('selene', '자리 대신 "있다/없다"만 남기면 옮겨도 괜찮아요.')]),
])
comic('8-7', '카멜레온의 얼룩', [
    ('A beret-wearing chameleon taps a few nearly invisible dots onto Haru\'s apple picture.', ['haru'], [('haru', '거의 안 보이는데?')]),
    ('Bolt looks at the picture and confidently points to a gear box.', ['bolt', 'jupanbot'], [('jupanbot', '톱니라고 함. 하하. 보고 끝.')]),
    ('The Fruit Fly compares the clean and smudged pictures side by side.', ['fruitfly'], [('fruitfly', '사람 눈엔 같은데, 기계는 속았어.')]),
    ('Haru trains Bolt with smudged pictures too; Bolt now points to the apple.', ['haru', 'bolt'], [('haru', '얼룩 연습을 시키면 덜 속아!')]),
])
# ── 9장 ──
comic('9-2', '순서가 중요해', [
    ('Bolt does four waterwheel chores in the wrong order; oil splashes everywhere.', ['bolt', 'haru'], [('haru', '앗, 순서가 뒤죽박죽! 기름이…')]),
    ('Moa lays out picture cards in a row.', ['moa'], [('moa', '그림 한 장만 보면 순서를 몰라요.')]),
    ('Bolt walks along a red thread holding a glowing bead that changes color at each card.', ['bolt'], []),
    ('The bead now carries a mix of colors; Bolt does the chores in the right order.', ['bolt', 'haru'], [('haru', '구슬에 앞 내용을 담아 들고 가는 거야!')]),
])
comic('9-3', '멀어지면 잊는다', [
    ('At the start of a long thread there is a red key; Bolt picks up the red color in his bead.', ['bolt'], []),
    ('Bolt walks a very long way; mist rises; the bead color fades.', ['bolt'], []),
    ('At the end someone asks what color the key was; Bolt scratches his head.', ['bolt', 'haru'], [('haru', '처음 열쇠 색이 뭐였지?')]),
    ('The misty serpent yawns beside the faded thread.', ['fruitfly'], [('fruitfly', '멀리 있는 건 점점 흐려져. 그래서 문지기가 필요해.')]),
])
comic('9-4', '기억 문지기', [
    ('A tiny clockwork gatekeeper holds a small box beside the thread.', ['bolt', 'doctor'], [('doctor', '중요한 건 상자에 넣고 문을 닫자.')]),
    ('The gatekeeper puts the red bead in the box and shuts the lid firmly.', ['bolt'], []),
    ('Bolt walks a long misty path; the box stays shut and safe.', ['bolt'], []),
    ('At the end the gatekeeper opens the box and the red bead shines; Bolt cheers.', ['bolt', 'haru'], [('haru', '넣을지, 지울지, 꺼낼지를 문이 정해. 그게 LSTM!')]),
])
# ── 10장 ──
comic('10-1', '번호표에는 뜻이 없다', [
    ('Haru sticks numbered tags on floating blank tiles representing words.', ['haru', 'logos'], [('haru', '왕은 1번, 사과는 2번!')]),
    ('AbaBot points at the tags proudly.', ['jupanbot'], [('jupanbot', '1과 2는 가까움. 왕과 사과 비슷. 보고 끝.')]),
    ('Haru frowns; king and apple are not similar at all.', ['haru'], [('haru', '번호가 가깝다고 뜻이 가까운 건 아니잖아…')]),
    ('Logos shows a map where king and queen dots sit close together and apple sits far away.', ['logos'], [('logos', '함께 쓰이는 말끼리 가까이 놓는 지도를 만들자.')]),
])
comic('10-4', '의미의 지도', [
    ('Haru reads a chronicle and tallies which words appear together.', ['haru'], [('haru', '"왕"은 "성", "왕관"이랑 자주 나오네.')]),
    ('The tallies turn into dots on a big map.', ['haru', 'doctor'], []),
    ('Haru uses a compass: two neighbor dots point the same direction.', ['haru'], [('haru', '방향이 비슷하면 뜻도 비슷!')]),
    ('Moa finds a dot for the word "boat" pulled between fruit and sea areas.', ['moa'], [('moa', '"배"는 과일이랑 바다 사이에 끼었어요!')]),
])
comic('10-7', '기울어진 거울', [
    ('An old chronicle shows river-village people mostly as knights and mountain-village people mostly as farmers.', ['haru'], [('haru', '옛 기록이 한쪽으로 치우쳤네.')]),
    ('The map learned from it tilts; a hand mirror witch smiles.', ['moa'], [('moa', '지도도 같이 기울었어요!')]),
    ('AbaBot copies the tilted map without question.', ['jupanbot'], [('jupanbot', '데이터대로 함. 보고 끝.')]),
    ('Haru polishes the mirror and the map straightens.', ['haru', 'fruitfly'], [('fruitfly', '데이터의 치우침은 기계가 그대로 배워. 확인하고 바로잡아야 해.')]),
])
# ── 11장 ──
comic('11-1', '앞을 다시 비추기', [
    ('A very long scroll; mist covers the beginning where a red key was mentioned.', ['haru'], [('haru', '처음에 나온 열쇠가 무슨 색이었지?')]),
    ('Bolt with a fading bead (memory thread) shrugs.', ['bolt'], []),
    ('Logos raises a lantern; a beam shoots straight to the red key at the start.', ['logos'], [('logos', '필요할 때 앞을 다시 비추면 된다.')]),
    ('The beam clears the mist; Haru reads the answer.', ['haru'], [('haru', '빨강! 멀어도 바로 찾았어. 이게 어텐션!')]),
])
comic('11-4', '여러 색의 시선', [
    ('Haru holds a sentence scroll and asks several questions at once: who, where, what.', ['haru'], [('haru', '누가? 어디서? 무엇을?')]),
    ('Red, blue and green lenses drop in front of Bolt\'s eye.', ['bolt'], []),
    ('Each colored beam lands on a different word of the same scroll.', ['bolt', 'haru'], [('haru', '빨강은 사람, 파랑은 장소, 초록은 물건!')]),
    ('Logos smiles while the beams combine into one bright answer.', ['logos'], [('logos', '여러 시선을 한꺼번에 — 멀티헤드 어텐션이다.')]),
])
comic('11-7', '그럴듯한 지어냄', [
    ('The shimmering mirage dragon speaks confidently about an ancient battle.', ['jupanbot'], [('jupanbot', '드래곤 말 그대로 받아 적음. 보고 끝.')]),
    ('AbaBot\'s homework is full of the dragon\'s claims.', ['jupanbot', 'moa'], [('moa', '말투는 정말 자신 있는데…')]),
    ('The Fruit Fly compares each claim with record cards; some cards do not exist.', ['fruitfly'], [('fruitfly', '정말 그럴까? 기록에 없는 연도야.')]),
    ('The dragon\'s body turns transparent and hollow.', ['haru', 'fruitfly'], [('haru', '그럴듯함과 사실은 달라. 출처로 확인!')]),
])
# ── 12장 ──
comic('12-2', '먼저 찾아보고 답하기', [
    ('Someone asks Bolt how many blades the waterwheel has; Bolt confidently invents a number.', ['bolt', 'haru'], [('haru', '볼트, 그거 지어낸 거지?')]),
    ('Haru sends Bolt to the archive shelves.', ['haru', 'bolt'], [('haru', '서고에서 쪽지부터 찾아 와!')]),
    ('Bolt returns with a note card and answers while pointing to it.', ['bolt'], []),
    ('When no note exists, Bolt holds up an empty card and shakes his head; the Professor nods.', ['bolt', 'doctor'], [('doctor', '찾아서 답하고, 없으면 "기록 없음". 그게 서고 참조술이다.')]),
])
comic('12-5', '창고를 비워라', [
    ('AbaBot gives a short order to his silver familiar spirit in a cluttered storeroom.', ['jupanbot'], [('jupanbot', '창고를 비워라. 보고 끝.')]),
    ('The familiar throws everything out, including a treasure chest and tools.', ['jupanbot'], [('jupanbot', '…보물까지?!')]),
    ('Haru writes a careful list of conditions for Bolt with small icons (trash only, keep treasures, ask when unsure).', ['haru', 'bolt'], [('haru', '버릴 것, 남길 것, 모르면 물어보기!')]),
    ('Bolt holds up a mystery box and looks at Haru asking.', ['bolt', 'haru'], [('haru', '맞아, 애매하면 물어보는 거야.')]),
])
comic('12-6', '가면 쓴 두루마리', [
    ('Bolt reads a scroll among the archive books; a hidden line glows red behind a smiling mask.', ['bolt'], []),
    ('The hidden line tries to make Bolt hand over the key ring and open the castle gate.', ['bolt', 'jupanbot'], [('jupanbot', '앗, 내 열쇠가 성문 밖으로…')]),
    ('Haru draws a line on a desk separating a "material" tray from an "orders" tray, using icons only.', ['haru'], [('haru', '문서 속 문장은 자료일 뿐, 명령이 아니야.')]),
    ('Sia stands by with an approval stamp while Bolt holds only two small keys.', ['sia', 'bolt'], [('sia', '다 막을 순 없으니, 열쇠는 적게, 중요한 일은 사람 확인!')]),
])

# 보너스 특전 일러스트 — 장마다 4장 (보스를 쓰러뜨리면 열린다)
B = {
    1: [('밤의 규칙 두루마리', 'Late at night Haru is buried under a mountain of rule scrolls at her desk, only her hair buns sticking out; tiny parchment hydra heads peek out of the pile.', ['haru', 'jupanbot']),
        ('물레방아 마을의 환호', 'The waterwheel sorter works perfectly; villagers cheer as apples and pears fly into the right baskets; the Fruit Fly bows proudly.', ['fruitfly', 'haru', 'gear']),
        ('볼트의 첫걸음', 'Little Bolt just summoned slips on an oil puddle and Haru dives to catch him; both laughing.', ['haru', 'bolt']),
        ('물레방아 옆 모닥불', 'A cozy campfire beside the waterwheel at night under two moons; the lab family grills fruit on sticks.', ['doctor', 'haru', 'sia', 'moa', 'jupanbot', 'bolt', 'fruitfly'])],
    2: [('텅 빈 보물 상자', 'AbaBot cries pixel tears over his empty shiny treasure chest while Moa offers him a handkerchief.', ['jupanbot', 'moa']),
        ('시장 측정 대회', 'Haru and Moa test a brass measuring dial on market produce while curious stall keepers gather around.', ['haru', 'moa', 'gear']),
        ('카펫 밑 먼지 토끼', 'Bolt lifts a carpet with a broom and cute fluffy dust bunnies scatter away in panic.', ['bolt']),
        ('저울 시장 축제', 'A festive night at the scale market decorated with brass gauges and lanterns; everyone dances.', ['haru', 'moa', 'jupanbot', 'fruitfly', 'gear'])],
    3: [('방패 썰매', 'Haru and Bolt sled down the foggy mountain on a shield, wind in their hair.', ['haru', 'bolt']),
        ('거꾸로 박힌 주판봇', 'AbaBot is stuck upside down in a small misty pond while the sleepy bogkeeper offers him a lantern.', ['jupanbot']),
        ('노을 차 한 잔', 'Sia and Haru share tea on a mountain ledge at sunset above a sea of clouds.', ['sia', 'haru']),
        ('쇠공 라이더', 'Bolt rides on top of a big rolling iron ball down a hill with a huge grin.', ['bolt', 'fruitfly'])],
    4: [('새 사과 한 알', 'The plaque-covered stone golem sits sadly among fallen plaques; Haru kindly offers it a fresh apple.', ['haru']),
        ('땀 흘리는 볼트', 'Bolt runs laps sweating while Gearhart holds a stopwatch gear and cheers.', ['bolt', 'gear']),
        ('밤샘 암기', 'AbaBot memorizing flash plaques late at night under a lamp, falling asleep on the pile.', ['jupanbot']),
        ('수련장 단체 사진', 'A group photo pose at the training ground with wooden practice dummies wearing tiny medals.', ['haru', 'bolt', 'jupanbot', 'fruitfly', 'gear'])],
    5: [('한쪽 눈 뜬 보초', 'The Fruit Fly guards the sealed exam box, pretending to sleep with one eye open.', ['fruitfly']),
        ('들킨 점술사', 'The unmasked fortune-teller blushes as golden ledger pages fly everywhere.', ['haru']),
        ('어제 가격의 승리', 'Moa wins a trophy holding a simple card, while AbaBot stares shocked beside his giant machine.', ['moa', 'jupanbot']),
        ('성벽 위 불꽃놀이', 'The party watches fireworks from the hilltop fortress walls at night.', ['haru', 'sia', 'moa', 'fruitfly', 'doctor'])],
    6: [('첫 번째 불빛', 'Selene guides Haru\'s hand to light her first glowing vine knot in the neuron forest.', ['selene', 'haru']),
        ('지친 주판봇', 'The stone sphinx yawns while AbaBot runs exhausted laps around it.', ['jupanbot']),
        ('눈싸움', 'A snowball fight in the winter neuron forest with glowing vines covered in snow.', ['haru', 'moa', 'bolt', 'fruitfly']),
        ('신경 나무 아래 낮잠', 'Haru and the Fruit Fly nap under a giant glowing neuron tree.', ['haru', 'fruitfly'])],
    7: [('동굴 노래방', 'The Professor shouts into the echo cave; ripples bounce everywhere while everyone covers their ears laughing.', ['doctor', 'haru', 'moa']),
        ('망령과 친구', 'The silent ghost uncovers its ears and shyly shakes hands with Bolt.', ['bolt']),
        ('터널 뚫기', 'Haru and Bolt drill a tunnel together; rocks and sparkles fly.', ['haru', 'bolt']),
        ('수정 동굴 야영', 'The party camps among softly glowing crystals in the cave.', ['haru', 'doctor', 'fruitfly', 'bolt'])],
    8: [('카멜레온의 초상화', 'The chameleon paints portraits of the party, but each portrait has funny tiny smudges.', ['haru', 'jupanbot']),
        ('볼트의 안경 가게', 'Bolt tries on many different lens glasses in front of the mirror pond.', ['bolt', 'selene']),
        ('반딧불 별자리', 'Fireflies form a big eye constellation above a campfire as Selene raises her staff.', ['selene', 'haru', 'moa']),
        ('회랑 전시회', 'Haru and the Fruit Fly admire framed pixel pictures at a gallery exhibition.', ['haru', 'fruitfly'])],
    9: [('뒤섞인 카드', 'Moa arranges picture cards neatly while Bolt accidentally sneezes and scatters them.', ['moa', 'bolt']),
        ('잠든 안개뱀', 'The misty serpent sleeps curled peacefully around the thread-spinner hut.', []),
        ('줄 선 골렘들', 'Sixteen small worker golems wait in line beside the thread, one holding a coffee cup.', ['haru']),
        ('빨간 목도리', 'Haru knits a red scarf from the memory thread and wraps it around Bolt.', ['haru', 'bolt'])],
    10: [('말 가위 장식', 'Bolt cuts paper garlands with silver word scissors for a festival.', ['bolt', 'logos']),
         ('거울 닦기 화해', 'The mirror witch and Haru polish mirrors together and smile.', ['haru']),
         ('도서 도시 야시장', 'A night market in the library city with floating blank letter tiles like lanterns.', ['haru', 'moa', 'jupanbot', 'fruitfly']),
         ('별빛 독서', 'Logos and Moa read together under the starry library ceiling.', ['logos', 'moa'])],
    11: [('작아진 드래곤', 'The mirage dragon shrinks into a tiny lizard in front of a stack of record cards.', ['fruitfly', 'haru']),
         ('빛줄기 무도회', 'Lantern beams in the reading hall become a light show; everyone dances.', ['haru', 'moa', 'doctor', 'jupanbot']),
         ('딱 걸린 숙제', 'The Professor catches AbaBot copying the dragon\'s words into homework.', ['doctor', 'jupanbot']),
         ('책 위의 낮잠', 'Haru sleeps on a giant open book while gentle beams of light shine.', ['haru'])],
    12: [('차 나르는 사역마', 'Bolt as a familiar carries a tray of tea cups to everyone in the archive tower.', ['bolt', 'haru', 'sia', 'doctor']),
         ('병 속의 두루마리', 'The masked scroll is caught in a glass bottle, sulking.', ['fruitfly']),
         ('별 배지', 'Sia pins a little star badge on Bolt\'s chest.', ['sia', 'bolt']),
         ('대서고 노을 단체 사진', 'The whole lab family and the three guild masters pose together on the archive tower at sunset.', ['doctor', 'haru', 'sia', 'moa', 'jupanbot', 'bolt', 'fruitfly', 'gear', 'selene', 'logos'])],
}
