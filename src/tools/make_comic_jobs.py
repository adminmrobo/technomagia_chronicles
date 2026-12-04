# 4컷 만화(cm_*)와 보너스 특전(bonus_*) 그림 요청서 → art/pack2/jobs.jsonl (gpt-image-guide 형식)
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'src', 'content'))
from comics import C, B
from manifest import WHO, ORDER, ART, BOSS
SHEET = {'doctor': 'doctor_sheet.png', 'haru': 'haru_sheet.png', 'jupanbot': 'jupanbot_ref_genspark_v0.png', 'fruitfly': 'fruitfly_sprites_6.png', 'sia': 'sia_sheet.png', 'moa': 'moa_sheet.png'}
STYLE = 'refs/style_scene.png'
KW = {'hydra': 'hydra', 'mimic': 'treasure chest whose lid', 'bogkeeper': 'bogkeeper', 'memgolem': 'plaque', 'fortune_teller': 'fortune-teller', 'sphinx': 'sphinx',
      'silent_ghost': 'ghost', 'chameleon': 'chameleon', 'mistserpent': 'serpent', 'mirror_witch': 'witch', 'mirage_dragon': 'dragon', 'masked_scroll': 'mask'}
STY = ART + " Match the attached character sheets for each lab character's look; the last attached image shows the series art style only, do not copy its composition."
END = 'Adults with adult proportions; friendly, wholesome and funny. Do not resemble real people or famous characters.'


def cast(ws):
    ws = [w for w in ORDER if w in ws]
    return ('Characters: ' + '; '.join(WHO[w] for w in ws) + '. Draw only these lab characters (background villagers or creatures are fine when the scene mentions them).') if ws else 'No lab characters in this image.'


def boss(text):
    return ' '.join(f'The creature looks like this: {BOSS[k]}.' for k, w in KW.items() if w in text)


def refs(ws):
    return ['refs/' + SHEET[w] for w in ORDER if w in ws and w in SHEET] + [STYLE]


jobs = []
for pid, cm in C.items():
    for k, (vis, ws, lines) in enumerate(cm['panels'], 1):
        key = f'cm_{pid}_{k}'
        r = refs(ws)
        if k > 1:
            r = [f'out:cm_{pid}_1'] + r
        p = '\n'.join([f'Four-panel comic, panel {k} of 4, square 1:1.', STY,
                       'Layout: keep the top third of the panel as calm, plain background (sky, wall or soft color) because speech bubbles will be added later on the web page. '
                       'Do NOT draw speech bubbles, captions, text, letters, numbers or signs.',
                       ('Continuity: same place, lighting and outfits as the first attached image (panel 1 of this comic).' if k > 1 else ''),
                       'Scene: ' + vis + ' ' + boss(vis), cast(ws), END])
        jobs.append({'key': key, 'size': '1024x1024', 'refs': r, 'prompt': '\n'.join(x for x in p.split('\n') if x),
                     'page': pid, 'part': f'4컷 「{cm["title"]}」 {k}컷', 'alt': f'{cm["title"]} {k}컷 — ' + ' / '.join(t for _, t in lines)})
for n, items in B.items():
    for k, (title, vis, ws) in enumerate(items, 1):
        p = '\n'.join(['Bonus reward illustration for a game, wide (will be cropped to 16:9; keep heads and important things away from the top and bottom edges).', STY,
                       'Scene: ' + vis + ' ' + boss(vis), cast(ws), 'No text, letters, numbers, signs or logos anywhere.', END])
        jobs.append({'key': f'bonus_ch{n:02d}_{k}', 'size': '1536x1024', 'refs': refs(ws), 'prompt': p, 'page': f'ch{n:02d} 보스전 방', 'part': f'{n}장 보너스 특전 {k}', 'alt': title})
out = os.path.join(ROOT, 'art', 'pack2', 'jobs.jsonl')
with open(out, 'w', encoding='utf-8') as f:
    for j in jobs:
        f.write(json.dumps(j, ensure_ascii=False) + '\n')
print(out, len(jobs), 'jobs', sum(1 for j in jobs if j['key'].startswith('cm_')), 'panels', sum(1 for j in jobs if j['key'].startswith('bonus')), 'bonus')
