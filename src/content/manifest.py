# 그림 작업 꾸러미(art/pack/jobs.jsonl)와 표지 현황판 매니페스트(cover_manifest.json)를 만든다.
# 화풍과 형식은 연구실 공통 GPT 이미지 꾸러미(kisa 묶음)와 같다: 16-bit RPG 픽셀, 밝은 낮, 흰 바탕,
# 연구실 식구 시트(refs/)를 참고 그림으로 보내고, 막히면 짧은 판(prompt_soft)으로 한 번 더 시도한다.
import json, os, datetime
from scenes import S as SCENES, FINISH, SKILL_ART, RANK, NPC

STYLE_REF = 'pixel_style_ref_prev_cover.png'   # 시리즈 화풍 참고(구도는 따라 하지 않는다)
SHEET = {'doctor': 'doctor_sheet.png', 'haru': 'haru_sheet.png', 'jupanbot': 'jupanbot_ref_genspark_v0.png',
         'fruitfly': 'fruitfly_sprites_6.png', 'sia': 'sia_sheet.png', 'moa': 'moa_sheet.png'}

ART = ('Art style (required): 16-bit RPG style pixel art with clearly visible square pixels, limited palette, bold dark outline, 2–3 tone shading; '
       'no smooth gradients. Bright daytime fantasy game world (an isekai world called Technomagia that the lab family has been transported into), '
       'soft sunlight, clean white background around the scene, light lavender, mint and pink accents with warm brass and parchment tones.')
ART_SOFT = ('Art style (required): 16-bit RPG style pixel art with clearly visible square pixels, limited palette, bold dark outline, 2–3 tone shading; '
            'no smooth gradients. Bright, soft colors on a clean white background.')
MATCH = "Match the attached references' colors and proportions in this pixel style; the last reference is the series style only, do not copy its composition."
KEEP = ('Keep each lab character\'s look from the attached character sheets (face, hair, colors, accessories). '
        'Over their usual outfit they wear only the small fantasy additions listed below.')
NAME = {'gear': 'Gearhart', 'selene': 'Selene', 'logos': 'Logos', 'doctor': 'the Professor', 'haru': 'Haru', 'sia': 'Sia', 'moa': 'Moa', 'jupanbot': 'AbaBot', 'bolt': 'Bolt', 'fruitfly': 'the Fruit Fly'}
FRAME = 'Keep faces and hands near the center, and keep every head and foot well inside the frame. Draw only the characters listed; do not add a white robot or extra people.'


def height(ws):
    ws = [w for w in ORDER if w in ws]
    return ('Height order: ' + ' > '.join(NAME[w] for w in ws) + '. ' if len(ws) > 1 else '') + FRAME
END = 'A friendly, wholesome scene. No text, letters, numbers or logos in the image.'

# 연구실 공통 꾸러미와 같은 고정 외형 + 이세계 덧옷(docs/guide/01_isekai_overlay.md)
WHO = {
    'doctor': 'the Professor (adult male scientist in his thirties, dark charcoal spiky hair with a white streak at the front, thick black eyebrows, teal rectangular glasses), '
              'wearing white lab coat over a black vest, white shirt and black tie; fantasy addition: a purple-trimmed sage mantle over the lab coat and a small purple flame floating above one palm',
    'haru': 'Haru (adult lab assistant in her twenties, long straight pink hair with navy streaks and exactly one thick navy streak down the center of the bangs, exactly two round hair buns on top, '
            'small ahoge, big blue eyes), wearing lavender hoodie with white drawstrings over a white t-shirt, open white knee-length lab coat; '
            'fantasy addition: a brown leather tool belt with small brass gears and brass goggles pushed up on her head',
    'jupanbot': 'AbaBot (boxy beige retro CRT-monitor robot, dark green screen face with mint pixel eyes, short antenna topped with a red-brown abacus bead, gray segmented arms, small tank treads, '
                'holding a wooden abacus); fantasy addition: softly glowing golden rune lines etched on its beige casing',
    'fruitfly': 'the Fruit Fly researcher (tiny cartoon fruit fly, large red compound eyes, retro dark blue helmet with a yellow-white stripe, colorful dangling cables, tiny white lab coat, '
                'translucent wings; the smallest character); fantasy addition: a short green hunter cloak and a magnifying-glass amulet',
    'sia': 'Sia (adult intern in her twenties, long straight jet-black hair, no hair accessories at all, gray eyes, small silver stud earrings), wearing charcoal-black long-sleeved ankle-length maid dress, '
           'large gray bow at the collar, long white frilled apron; fantasy addition: a brown guild-guide satchel with rolled maps',
    'moa': "Moa (adult intern in her twenties, long ash-beige wavy hair, exactly one white frilled headband and one white ribbon over her left ear (on the viewer's right), amber eyes), "
           'wearing camel knit cardigan over a white blouse, red and navy plaid bow tie, white frilled apron, long navy skirt; fantasy addition: a small leather notebook and a feather quill',
    'bolt': 'Bolt (a knee-high round brass golem the size of a small dog, one round green glowing eye, stubby arms and legs, a little cog on its head; silent and cheerful)',
}
WHO.update(NPC)
ORDER = ['gear', 'selene', 'logos', 'doctor', 'haru', 'sia', 'moa', 'jupanbot', 'bolt', 'fruitfly']

BOSS = {
    'hydra': 'a comical many-headed hydra whose scales are parchment and whose five heads each wear a red wax seal stamp pattern',
    'mimic': 'a brass treasure-chest mimic with two balance-scale arms; inside the open lid a shiny blank glowing score panel, the chest itself empty',
    'bogkeeper': 'a small mossy swamp spirit half sunk in a little misty pond, holding a faint lantern, sleepy eyes',
    'memgolem': 'a chunky stone golem covered all over in small blank stone plaques, proudly holding up a blank practice board',
    'fortune_teller': 'a short fortune-teller in a golden robe wearing a white fox mask, hugging a gold-leaf ledger; inside its crystal ball only wavy lines',
    'sphinx': 'a mossy stone sphinx with four glowing orbs between its front paws in a crossed diagonal pattern (two bright, two dark)',
    'silent_ghost': 'a translucent misty ghost covering both ears with its hands, gulping down little ripple rings of sound',
    'chameleon': "a chubby chameleon wearing a painter's beret, its tail tip is a paintbrush, its skin pattern blends into the framed pictures around it",
    'mistserpent': 'a long translucent serpent made of soft mist, sleepy half-closed eyes, yawning; a red thread fades where its body passes',
    'mirror_witch': 'a prim little witch holding a large hand mirror tilted slightly so the reflection leans to one side',
    'mirage_dragon': 'a shimmering, partly transparent dragon made of heat haze, every scale glinting gold, but its body hollow when seen closely',
    'masked_scroll': 'an ordinary-looking rolled scroll floating among books; partly unrolled it shows a smiling theatrical mask and a glowing red wax seal',
}
BOSS_KO = {'hydra': '예외의 히드라', 'mimic': '뒤틀린 저울의 미믹', 'bogkeeper': '함정 골짜기의 늪지기', 'memgolem': '암기 골렘', 'fortune_teller': '황금 장부의 점술사',
           'sphinx': '엇갈림의 스핑크스', 'silent_ghost': '침묵의 망령', 'chameleon': '위장술사 카멜레온', 'mistserpent': '망각의 안개뱀', 'mirror_witch': '편견의 거울 마녀',
           'mirage_dragon': '신기루 드래곤', 'masked_scroll': '가면 쓴 두루마리'}

# 장 표지: (장소, 장면, 나오는 식구, 한국어 설명)
COVER = {
    1: ('a riverside waterwheel village with apple and pear orchards',
        'Haru slots a parchment rule scroll into an old wooden waterwheel fruit sorter while baskets of apples and pears wait. The Fruit Fly peers through his magnifying glass at one oddly shaped fruit that fits no rule. '
        'AbaBot counts on his abacus beside a growing pile of scrolls. The Professor watches from the back with his purple flame. Far behind a hill, only the soft silhouette of the boss: {boss}.',
        ['doctor', 'haru', 'jupanbot', 'fruitfly'], '물레방아 마을에서 규칙 두루마리를 과일 분류기에 꽂는 하루, 이상한 과일을 들여다보는 초파리'),
    2: ('a bustling scale market street with brass weighing scales on every stall',
        'Haru holds up a big brass measuring dial with a needle and a blank face; Moa writes in her notebook beside her. AbaBot proudly points at a shiny scoreboard glowing on a treasure chest; '
        'the Fruit Fly lifts the chest lid a little and finds it empty. In the background, the soft silhouette of the boss: {boss}.',
        ['haru', 'moa', 'jupanbot', 'fruitfly'], '저울 시장에서 틀림 측정기를 든 하루와 모아, 번쩍이는 점수판 상자를 자랑하는 주판봇'),
    3: ('a mountain peak wrapped in light morning fog with a winding downhill path',
        'Haru and little Bolt walk carefully down the foggy slope, Haru tapping the ground ahead with a walking stick and holding a small lantern. The Fruit Fly checks their footprints. '
        'AbaBot rolls straight down into a small foggy hollow. In the hollow, the soft silhouette of the boss: {boss}.',
        ['haru', 'bolt', 'fruitfly', 'jupanbot'], '안개 낀 산을 지팡이로 더듬으며 내려가는 하루와 볼트, 골짜기로 곧장 굴러가는 주판봇'),
    4: ('an outdoor training ground with a running track and wooden practice dummies',
        'Bolt runs laps on the track while Haru holds a stopwatch-like brass gear. AbaBot holds up a stack of memorized answer plaques. The Fruit Fly sets out one brand-new practice dummy nobody has seen before. '
        "Bolt's long afternoon shadow on the ground is darker and stiffer than Bolt. Behind the track, the soft silhouette of the boss: {boss}.",
        ['haru', 'bolt', 'jupanbot', 'fruitfly'], '수련장 트랙을 도는 볼트, 답 명판을 든 주판봇, 새 허수아비를 세우는 초파리'),
    5: ('a hilltop examination fortress with three separate exam halls under a clear sky',
        'Sia leads the party up to the fortress gate with her map. The Fruit Fly guards a sealed final-exam box with a wax seal. Haru carries two separate baskets (practice and check). '
        'The Professor points at the three halls. Near the wall, the soft silhouette of the boss: {boss}.',
        ['sia', 'fruitfly', 'haru', 'doctor'], '세 개의 시험관이 있는 언덕 성채, 봉인한 마지막 시험 상자를 지키는 초파리'),
    6: ('the bright entrance of a forest whose vines glow like neurons',
        'Haru holds up one glowing node with three thin vines flowing into it and a little gate on the other side. The Professor explains with his purple flame. AbaBot measures the vines with his abacus. '
        'At the forest gate, the soft silhouette of the boss: {boss}.',
        ['haru', 'doctor', 'jupanbot'], '신경 숲 입구에서 빛나는 마법 신경 하나를 들어 보이는 하루와 설명하는 박사'),
    7: ('a bright crystal cave with stacked rock shelves, light ripples bouncing between the layers',
        'The Professor calls out at the bottom and ripple rings of light travel back up through the stacked shelves. Haru turns small brass dials on each shelf. The Fruit Fly listens at the top shelf where the ripples are faintest. '
        'Floating in the cave, the soft silhouette of the boss: {boss}.',
        ['doctor', 'haru', 'fruitfly'], '층층 바위 동굴을 거슬러 올라가는 꾸중의 메아리, 층마다 다이얼을 돌리는 하루'),
    8: ('a pond-side gallery of framed pixel pictures (an apple, a pear, a gear) beside a mirror-like pond',
        'Haru slides a small square magnifying lens across a framed picture. The Fruit Fly compares two nearly identical frames, one with tiny smudges. AbaBot stares at a picture shifted slightly to the side. '
        'Among the frames, the soft silhouette of the boss: {boss}.',
        ['haru', 'fruitfly', 'jupanbot'], '그림 회랑에서 작은 돋보기 창을 그림 위로 미는 하루, 얼룩을 찾는 초파리'),
    9: ('a cozy thread-spinner hut on a misty riverbank',
        'Moa lays a row of picture cards in order on a table while Haru spins a long red thread with glowing beads on an old spinning wheel. The Fruit Fly follows the thread back to its first bead. '
        'Outside the window, the soft silhouette of the boss: {boss}.',
        ['moa', 'haru', 'fruitfly'], '실 잣는 오두막에서 순서 카드를 놓는 모아와 기억의 실을 잣는 하루'),
    10: ('a library-city street with blank letter tiles floating in the air',
         'Haru cuts a long ribbon of blank tiles into pieces with big brass scissors. Moa pins the pieces onto a large map board where similar pieces gather into small clusters of dots. '
         'The Fruit Fly notices the map is slightly tilted. On a balcony, the soft silhouette of the boss: {boss}.',
         ['haru', 'moa', 'fruitfly'], '도서 도시 거리에서 말을 조각내는 하루, 의미의 지도에 조각을 꽂는 모아'),
    11: ('a grand reading hall with tall bookshelves and soft beams of light',
         'Haru reads a very long blank scroll while thin beams of light link one spot on the scroll to several earlier spots. The Professor shows how the beams spread. AbaBot looks dazzled. '
         'High above the shelves, the soft silhouette of the boss: {boss}.',
         ['haru', 'doctor', 'jupanbot'], '대열람실에서 긴 두루마리의 앞뒤를 빛줄기로 잇는 하루'),
    12: ('a lantern-lit archive vault with tall bookshelves',
         'Bolt, working as a little familiar, carries note cards from the shelves to Haru. Haru holds a key ring with only a few keys. Sia checks a list and the Professor stands ready to approve. '
         'AbaBot holds a huge ring of every key. Tucked between the books, the soft silhouette of the boss: {boss}.',
         ['bolt', 'haru', 'sia', 'doctor', 'jupanbot'], '서고 금고에서 쪽지를 날라 오는 사역마 볼트, 열쇠 몇 개만 쥔 하루와 모든 열쇠를 든 주판봇'),
}
LANDMARK = {1: 'a small riverside village with a big wooden waterwheel and fruit trees', 2: 'a little market square full of brass weighing scales and striped stall awnings',
            3: 'a fog-capped mountain peak with a winding path', 4: 'a round outdoor training ground with a track and wooden practice dummies',
            5: 'a small hilltop fortress with three towers', 6: 'a cluster of trees whose vines glow like neurons',
            7: 'a cave entrance in layered rock with light ripples', 8: 'a pond with a few framed pictures on easels around it',
            9: 'a small thatched spinner hut with a red thread on a wheel', 10: 'a tiny library-city gate with blank floating letter tiles',
            11: 'a grand domed reading hall with tall windows', 12: 'a stone archive vault with a lantern and a small brass golem at the door'}


def chars(ws):
    ws = [w for w in ORDER if w in ws]
    return 'Characters: ' + '; '.join(WHO[w] for w in ws) + '.'


def refs_for(ws):
    return [SHEET[w] for w in ORDER if w in ws and w in SHEET] + [STYLE_REF]


def scene_job(key, use, part, alt, size, head, scene, soft, ws, path):
    art = ART
    if any(k in scene.lower() for k in ('night', 'dusk', 'sunset', 'evening', 'cave', 'lantern')):
        art = ART.replace('Bright daytime fantasy game world', 'Softly lit fantasy game world (keep even night, cave and evening scenes colorful and easy to read, never murky)')
    p = '\n'.join([head, art + ' ' + MATCH, KEEP, 'Scene: ' + scene, chars(ws), height(ws), END])
    s = '\n'.join([head, ART_SOFT, KEEP, 'Scene: ' + soft, chars(ws), END])
    return {'key': key, 'use': use, 'part': part, 'alt': alt, 'size': size, 'refs': refs_for(ws), 'after': None, 'prompt': p, 'prompt_soft': s, 'path': path, 'characters': [w for w in ORDER if w in ws]}


def rows(CHAPTERS):
    out = []
    allw = ['doctor', 'haru', 'sia', 'moa', 'jupanbot', 'bolt', 'fruitfly']
    out.append(scene_job('cover_index', '표지', 0, '테크노마기아 연대기 표지 — 이세계로 넘어온 연구실 식구들이 세계지도 앞에 선 장면', '1536x864', 'Website cover illustration, wide 16:9.',
                         'The lab family has just stepped out of a softly glowing purple portal into the fantasy world of Technomagia. Behind them a wide bright overworld: a riverside waterwheel village, '
                         'cogwheel mountains in the north-west, a forest of glowing neuron vines in the east and a library city with towers in the south; two small suns in a pale sky. '
                         'In the foreground stand, left to right: Sia unrolling a map, the Professor raising his purple flame, Haru with Bolt at her feet, Moa with her quill, AbaBot proudly lifting his abacus, '
                         'and the Fruit Fly hovering with his magnifying glass. Everyone looks around in wonder. Calm white space at the top.',
                         'The lab family stands in a row in front of a bright fantasy overworld with a waterwheel village, mountains, a glowing forest and a library city; a soft purple portal behind them.',
                         allw, 'index.html 머리 그림'))
    for c in CHAPTERS:
        n, b = c['n'], c['bkey']
        place, scene, ws, alt = COVER[n]
        out.append(scene_job(f'cover_ch{n:02d}', '표지', n, f'{n}장 「{c["title"]}」 표지 — {alt}', '1536x864', 'Website chapter cover illustration, wide 16:9.',
                             f'Place: {place}. ' + scene.format(boss=BOSS[b]) + ' The moment just before the challenge; no hint of who wins.',
                             f'Place: {place}. ' + scene.split('. ')[0] + '.', ws, f'ch{n:02d} 모든 방의 머리 그림'))
    for c in CHAPTERS:
        n, b = c['n'], c['bkey']
        head = 'Single monster character sprite for a web page boss card, square 1:1.'
        box = 'Pure white background with no scenery or ground, the whole creature centered and fully inside the frame with a generous margin. Cute and comical, not scary.'
        out.append({'key': f'boss_{b}_appear', 'use': '보스', 'part': n, 'alt': f'{BOSS_KO[b]} 등장', 'size': '1024x1024', 'refs': [STYLE_REF], 'after': None,
                    'prompt': '\n'.join([head, ART + ' Match the attached reference only for the pixel style and colors; do not copy its people or composition.', box,
                                         f'Creature: {BOSS[b]}.', 'Pose: appearing with a confident, mischievous grin, ready for a friendly contest.', END]),
                    'prompt_soft': '\n'.join([head, ART_SOFT, box, f'Creature: {BOSS[b]}.', 'Pose: confident grin.', END]), 'path': f'ch{n:02d} 보스 등장 카드'})
        for cut, pose, ko in [('weak', 'now weakened and wobbling, sweat drops, a little crack or fray on its body, eyes worried', '흔들림'),
                              ('down', 'now defeated and dizzy, flopped down with little stars circling its head, comical and harmless', '쓰러짐')]:
            same = 'The same creature as the attached image: keep its exact design, colors, size and pixel style.'
            out.append({'key': f'boss_{b}_{cut}', 'use': '보스', 'part': n, 'alt': f'{BOSS_KO[b]} {ko}', 'size': '1024x1024', 'refs': [], 'after': f'boss_{b}_appear',
                        'prompt': '\n'.join([head, same, box, f'Pose: {pose}.', END]),
                        'prompt_soft': '\n'.join([head, same, 'Pure white background, creature centered.', f'Pose: {pose.split(",")[0]}.', END]),
                        'path': f'ch{n:02d} 보스전 카드' + (' (이긴 뒤)' if cut == 'down' else '')})
    for c in CHAPTERS:
        n = c['n']
        head = 'Single map landmark icon for an overworld game map, square 1:1.'
        box = 'Isometric 3/4 view, pure white background with no ground beyond a small grassy base, the landmark centered with a generous margin. No characters.'
        out.append({'key': f'landmark_ch{n:02d}', 'use': '지도', 'part': n, 'alt': f'{c["spot"]} 지도 표지', 'size': '1024x1024', 'refs': [STYLE_REF], 'after': None,
                    'prompt': '\n'.join([head, ART + ' Match the attached reference only for the pixel style and colors.', box, f'Landmark: {LANDMARK[n]}.', 'No text, letters, numbers or logos in the image.']),
                    'prompt_soft': '\n'.join([head, ART_SOFT, box, f'Landmark: {LANDMARK[n]}.', 'No text in the image.']), 'path': 'index.html 세계지도'})
    # ── 2차 꾸러미: 방 장면 91 · 필살기 12 · 스킬 카드 12 · 하루 계급 5 ──
    import importlib
    for c in CHAPTERS:
        n = c['n']; m = importlib.import_module(f'ch{n:02d}')
        for pg in m.PAGES:
            pid = pg['id']; what, ws = SCENES[pid]
            KW = {'hydra': 'hydra', 'mimic': 'brass chest', 'bogkeeper': 'bogkeeper', 'memgolem': 'stone golem', 'fortune_teller': 'fortune-teller', 'sphinx': 'sphinx',
                  'silent_ghost': 'silent ghost', 'chameleon': 'chameleon', 'mistserpent': 'misty serpent appears', 'mirror_witch': 'mirror witch', 'mirage_dragon': 'mirage dragon', 'masked_scroll': 'smiling mask'}
            boss = c['bkey'] if KW[c['bkey']] in what else None
            extra = f' The boss looks like this: {BOSS[boss]}.' if boss else ''
            out.append(scene_job(f'sc_{pid}', '장면', n, f'{pid} 「{pg["title"]}」 장면', '1536x864', 'Story scene illustration for a web page, wide 16:9.',
                                 what + extra, what.split('. ')[0] + '.', ws, f'{pid} 방 첫머리 장면'))
    for c in CHAPTERS:
        n = c['n']; name, what = FINISH[n]
        ws = [w for w in ORDER if w in ('haru', 'fruitfly', 'bolt', 'moa') and NAME[w].replace('the ', '') in what]
        out.append(scene_job(f'finish_ch{n:02d}', '필살기', n, f'{n}장 필살기 「{name}」', '1536x864', 'Dynamic special-move action illustration for a game cut-in, wide 16:9.',
                             what + f' The boss: {BOSS[c["bkey"]]}. Dramatic diagonal composition, speed lines and bright pixel sparkles, but still friendly and cartoonish, nobody hurt.',
                             what.split(';')[0].split('. ')[0] + '. Speed lines and sparkles.', ws or ['fruitfly', 'haru'], f'{n}장 보스전 승리 연출'))
    for c in CHAPTERS:
        n = c['n']
        out.append({'key': f'skill_ch{n:02d}', 'use': '스킬', 'part': n, 'alt': f'{n}장 스킬 카드 그림', 'size': '1024x1024', 'refs': [STYLE_REF], 'after': None,
                    'prompt': '\n'.join(['Skill card emblem illustration for a collectible card game, square 1:1.', ART + ' Match the attached reference only for the pixel style and colors.',
                                         'A single emblem object centered on a soft lavender-to-cream circular glow, ornate thin gold card-corner decorations, plenty of margin. No characters.',
                                         f'Emblem: {SKILL_ART[n]}.', 'No text, letters, numbers or logos in the image.']),
                    'prompt_soft': '\n'.join(['Skill card emblem, square.', ART_SOFT, f'Emblem: {SKILL_ART[n]}.', 'No text in the image.']), 'path': f'{n}장 스킬 카드 · 모험 일지'})
    for r, look in RANK.items():
        out.append({'key': f'rank_{r}', 'use': '계급', 'part': 0, 'alt': f'하루 계급 {r}단계', 'size': '1024x1536', 'refs': [SHEET['haru'], STYLE_REF], 'after': None, 'characters': ['haru'],
                    'prompt': '\n'.join(['Full-body character portrait for a game level-up screen, tall 2:3.', ART + ' ' + MATCH,
                                         "Keep Haru's look from the attached character sheet (face, hair, colors).",
                                         'Pure white background with no scenery, the whole figure centered and fully inside the frame with margin, triumphant pose.',
                                         'Character: ' + WHO['haru'].split('; fantasy addition')[0] + f'; rank outfit: {look}.', END]),
                    'prompt_soft': '\n'.join(['Full-body character portrait, tall.', ART_SOFT, 'Pure white background.', 'Character: Haru, ' + look + '.', END]), 'path': '레벨업 화면 · 모험 일지'})
    return out


GUIDE = '''테크노마기아 연대기 GPT 이미지 API 작업 꾸러미 — 연구실 식구들의 이세계 인공지능 모험

그림 {n}장 (표지 {nc} · 보스 {nb} · 지도 표지 {nl} · 방 장면 {ns} · 필살기 {nf} · 스킬 카드 {nk} · 하루 계급 {nr2}). 참고 그림 {nr}개(연구실 식구 시트 6 + 픽셀 화풍 참고 1).
이미 만든 그림(out/ 에 있는 것)은 건너뛰므로, 1차 out/ 폴더를 그대로 두고 이 jobs.jsonl로 바꿔 실행하면 새 그림만 만듭니다.
화풍은 kisa 묶음과 같습니다(16-bit RPG 픽셀 · 밝은 낮 · 흰 바탕 · 라벤더/민트/분홍 + 놋쇠·양피지색).

1) 한 번만:  pip install openai pillow
   API 키는 환경 변수로만 넣습니다(파일·대화·저장소에 적지 않기).
     macOS/Linux:  export OPENAI_API_KEY="키"
     Windows(PowerShell):  $env:OPENAI_API_KEY="키"
2) 이 zip을 푼 폴더에서:
     python gpt_images.py . --dry-run        남은 장수와 어림 비용 보기 (전부 새로 만들면 medium 기준 약 {cost:.1f}달러)
     python gpt_images.py . --limit 2        먼저 2장 시험 → out/ 폴더 확인
     python gpt_images.py . --budget 15      나머지 (15달러 넘으면 멈춤, 다시 실행하면 이어서)
     python gpt_images.py . --only cover_ch03 --quality high   한 장만 다시 (out/에서 그 파일을 먼저 지움)
   kisa 묶음처럼 run_all.py와 함께 돌리려면 이 폴더를 technomagia 이름으로 그 옆에 두면 됩니다.
3) 다 되면 out/ 폴더(와 log.csv)를 zip으로 묶어 보내 주세요. 파일 이름은 그대로 둡니다.
   받으면 표지·필살기 1280×720, 장면 960×540, 보스 512×512, 스킬 360×360, 계급 400×600, 지도 표지 160×160 WebP로 맞춰 art/gen/ 에 넣고 다시 빌드합니다
   (python scripts/import_images.py 결과.zip → python src/build.py).

- 보스의 흔들림(weak)·쓰러짐(down) 그림은 등장(appear) 그림을 참고 그림으로 삼아 나중에 만듭니다(같은 괴물로 보이게).
  등장 그림을 다시 만들면 그 보스의 weak·down도 지우고 다시 만드세요.
- 모델 기본값 gpt-image-2.6-flare, 품질 medium, moderation=low. 바꾸려면 --model, --quality.
- 막힌 그림은 짧은 판(prompt_soft)으로 한 번 더 시도하고, 그래도 막히면 log.csv에 '막힘'으로 남습니다.
- refs/ 의 참고 그림은 비공개 자료입니다. 이 zip을 공개 저장소나 다른 곳에 올리지 마세요.
  (저장소에는 jobs.jsonl과 실행 파일만 있고 refs/는 들어가지 않습니다.)

그림 목록 (키 → 들어갈 곳)
{lines}
'''


def write_pack(ROOT, R):
    d = os.path.join(ROOT, 'art', 'pack'); os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'jobs.jsonl'), 'w', encoding='utf-8') as f:
        for r in R:
            f.write(json.dumps(r, ensure_ascii=False) + '\n')
    refs = sorted({x for r in R for x in r['refs']})
    lines = '\n'.join(f'  {r["key"]:26s} {r["size"]:9s} {r["path"]:22s} {r["alt"]}' for r in R)
    cnt = lambda u: sum(1 for r in R if r['use'] == u)
    open(os.path.join(d, '00_안내.txt'), 'w', encoding='utf-8').write(
        GUIDE.format(n=len(R), nc=cnt('표지'), nb=cnt('보스'), nl=cnt('지도'), ns=cnt('장면'), nf=cnt('필살기'), nk=cnt('스킬'), nr2=cnt('계급'), nr=len(refs), cost=len(R) * 0.06, lines=lines))


def write_manifest(ROOT, SITE, CHAPTERS, built, art):
    R = rows(CHAPTERS)
    write_pack(ROOT, R)
    items = []
    for r in R:
        if r['use'] not in ('표지', '보스'):
            continue
        ws = r.get('characters', [])
        items.append({'id': r['key'], 'role': 'cover' if r['use'] == '표지' else 'scene', 'path': f'art/gen/{r["key"]}.webp',
                      'size': [1280, 720] if r['use'] == '표지' else [512, 512], 'characters': ws,
                      'robot': 'jupanbot-v2' if 'jupanbot' in ws else 'none', 'prompt_en': r['prompt'], 'source_of': r['after'],
                      'status': 'ok' if art(r['key']) else 'redraw'})
    pages = [{'path': 'index.html', 'kg': False, 'export': False}]
    for c in CHAPTERS:
        for s in built.get(c['n'], []):
            pages.append({'path': f'{c["dir"]}/{s}.html', 'kg': True, 'export': True})
    man = {'series_ko': SITE['title'], 'title_ko': SITE['title'] + ' — 연구실 식구들의 이세계 인공지능 모험', 'site_url': SITE['base'],
           'ontology': {'pages': pages, 'files': []}, 'i18n': {'langs': ['ko'], 'pages': {'ko': len(pages)}}, 'languages': ['ko'],
           'items': items, 'updated': datetime.date.today().isoformat()}
    json.dump(man, open(os.path.join(ROOT, 'cover_manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('art/pack/jobs.jsonl', len(R), 'jobs · cover_manifest items', len(items))
