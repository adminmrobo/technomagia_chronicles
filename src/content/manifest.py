# 그림 요청서(art/prompts/images.jsonl)와 표지 현황판 매니페스트(cover_manifest.json)를 만든다
import json, os, datetime

STYLE = ('16-bit SNES-era JRPG pixel art, bold dark outlines, 2-3 step dithered shading, warm fantasy palette, '
         'isekai game-world atmosphere, crisp readable silhouettes')
NEG = 'text, letters, numbers, captions, logo, watermark, signature, UI, speech bubbles, blurry, photorealistic, 3D render, extra limbs, extra fingers, gore, horror'

# 연구실 식구 고정 외형 (fruitfly-lab-expressions specs/*/00_character_core.md) + 이세계 복장(01_isekai_overlay.md)
WHO = {
    'haru': ('asst', 'Haru, a young woman apprentice with long pink hair streaked with navy-blue strands tied in two buns, bright blue eyes, lavender hoodie under a white lab coat; '
                     'isekai outfit adds a brown leather tool belt with small brass gears and brass goggles pushed up on her head (apprentice artificer)'),
    'doctor': ('doc', 'the Professor, a chibi scientist with dark charcoal spiky hair with one white streak in front and a small ponytail, very thick black eyebrows, teal square glasses, '
                      'happy closed eyes, white lab coat over black vest and black tie, no beard; isekai outfit adds a purple-trimmed sage mantle, a purple flame floating above his palm (grand sage)'),
    'fruitfly': ('fly', 'the Fruit Fly researcher, an anthropomorphic fruit fly with large glossy red compound eyes, navy retro helmet with a yellow-white center stripe and side bolts, '
                        'magenta, purple and blue cables trailing from the helmet, small white lab coat over black vest, translucent veined wings, six legs using the front pair as hands; '
                        'isekai outfit adds a short hunter cloak and a magnifying-glass amulet (doubt hunter)'),
    'jupanbot': ('jupanbot', 'AbaBot, a boxy beige retro CRT-monitor robot with a dark green screen face showing mint pixel eyes and mouth, a short antenna topped with one red-brown abacus bead, '
                             'grey segmented arms with round mitten hands, dark grey tank treads instead of legs, holding a small wooden abacus; isekai version has softly glowing golem runes etched on its casing (abacus golem)'),
    'moa': ('moa', 'Moa, a young woman intern with long light-brown hair, amber eyes, a white headband, maid outfit with a beige cardigan and a red plaid ribbon; isekai outfit adds a bard notebook and a feather quill (apprentice chronicler)'),
    'sia': ('sia', 'Sia, a young woman intern with long straight black hair and no hair accessories, grey eyes, black-and-white maid dress; isekai outfit adds a guild guide satchel with rolled maps (guild guide and mapmaker)'),
    'x1': ('x1', 'a mysterious wanderer drawn as a solid black silhouette with a pink hair bow and white dot eyes, wearing a hooded cloak'),
}
CHARS_ALL = ['haru', 'doctor', 'fruitfly', 'jupanbot', 'moa', 'sia']

BOSS = {
    'hydra': 'a comical many-headed hydra made of rolled parchment scrolls, each head sealed with a wax stamp',
    'mimic': 'a treasure-chest mimic shaped like a crooked brass balance scale, its tray-tongue tipping the needle to a fake high score',
    'bogkeeper': 'a mossy swamp keeper creature sitting in a small false valley, beckoning travelers to stay',
    'memgolem': 'a stiff golem made of flashcards and engraved plates, perfect on copied answers, cracking on new questions',
    'fortune_teller': 'a fortune-teller in a golden robe holding a glowing golden ledger, secretly peeking at a page from tomorrow',
    'sphinx': 'a sleepy, slightly comical mossy stone sphinx with four glowing orbs in a crossed diagonal pattern between its paws (two bright, two dark)',
    'silent_ghost': 'a quiet cave ghost swallowing faint sound ripples that travel through stacked stone layers',
    'chameleon': 'a disguise-master chameleon painting tiny invisible smudges on a picture frame',
    'mistserpent': 'a long translucent serpent made of soft mist, sleepy half-closed eyes, a glowing red thread fading where its body passes, dreamy not scary',
    'mirror_witch': 'a witch made of mirror shards tilting a glowing map of words so it leans to one side',
    'mirage_dragon': 'a shimmering mirage dragon made of heat haze, confidently speaking with a golden glow, partly transparent',
    'masked_scroll': 'a floating scroll wearing a theatrical mask, with a hidden glowing seal tucked inside the paper',
}
SPOT = {1: 'a riverside waterwheel village at early morning, two suns low in the sky', 2: 'a bustling scale market at noon with brass weighing scales',
        3: 'a fog-covered mountain peak at dawn with a winding downhill path', 4: 'an outdoor training ground in the afternoon with practice dummies',
        5: 'a hilltop examination fortress at sunset with three exam halls', 6: 'the entrance of a night forest with glowing neuron-like vines',
        7: 'a layered echo cave with ripples of light on stacked rock shelves', 8: 'a mirror-pond gallery at dusk with framed pixel pictures',
        9: 'a mist-wrapped thread-spinner hut at midnight with a long red thread', 10: 'a word-scissors street in a library city in the morning with floating letter tiles (no readable text)',
        11: 'a grand reading hall with tall bookshelves and beams of gaze-like light', 12: 'a sealed archive vault at night with chained bookshelves and a small familiar spirit'}


def rows(CHAPTERS):
    out = []
    out.append({'id': 'cover_index', 'role': 'cover', 'size': '1536x1024', 'target': [1536, 864], 'characters': CHARS_ALL, 'refs': [f'{w}/E13_neutral.png' for w in CHARS_ALL],
                'prompt': f'{STYLE}. Key art: the lab family has just been transported into a fantasy game world called Technomagia. Wide 16:9 overworld vista with a riverside waterwheel village, '
                          f'a cogwheel mountain range in the north-west, a glowing neuron forest in the east and a library city with towers in the south; two suns. In the foreground stand '
                          + '; '.join(WHO[w][1] for w in CHARS_ALL) + '. Everyone looks around in wonder; a faint purple portal glow behind them.', 'negative': NEG})
    for w, (key, desc) in WHO.items():
        out.append({'id': f'char_{w}_isekai', 'role': 'sheet', 'size': '1024x1536', 'target': [1024, 1536], 'characters': [w], 'refs': [f'{w}/E13_neutral.png'],
                    'prompt': f'{STYLE}. Full-body character sheet, front view, neutral standing pose, plain dark navy background. {desc}. Keep every fixed identity detail of the reference image.', 'negative': NEG})
        if w != 'x1':
            for e, mood in [('E01', 'joyful'), ('E09', 'thinking, hand on chin'), ('E24', 'shocked')]:
                out.append({'id': f'char_{w}_isekai_{e}', 'role': 'expression', 'size': '1024x1024', 'target': [512, 512], 'characters': [w], 'refs': [f'{w}/{e}_' + {'E01': 'joy', 'E09': 'thinking', 'E24': 'shock'}[e] + '.png'],
                            'prompt': f'{STYLE}. Bust-up portrait, {mood} expression, plain dark navy background. {desc}.', 'negative': NEG})
    for c in CHAPTERS:
        n, b = c['n'], c['bkey']
        out.append({'id': f'cover_ch{n:02d}', 'role': 'cover', 'size': '1536x1024', 'target': [1536, 864], 'characters': CHARS_ALL[:5], 'refs': [f'{w}/E13_neutral.png' for w in CHARS_ALL[:5]],
                    'prompt': f'{STYLE}. Chapter {n} cover, wide 16:9. Place: {SPOT[n]}. Haru on the left looking right, curious; AbaBot on the right looking left, confident; the Professor in the back center '
                              f'with a purple flame; the Fruit Fly researcher with a magnifying glass; Moa taking notes at the side. In the background only the silhouette of the boss: {BOSS[b]}. '
                              f'Moment before the challenge, no hint of who wins. Characters: ' + '; '.join(WHO[w][1] for w in CHARS_ALL[:5]), 'negative': NEG})
        for cut, pose in [('appear', 'appearing dramatically, cute and comical not scary'), ('weak', 'weakened and wobbling, sweat drops'), ('down', 'defeated and dizzy with stars, comical')]:
            out.append({'id': f'boss_{b}_{cut}', 'role': 'scene', 'size': '1024x1024', 'target': [512, 512], 'characters': [], 'refs': [],
                        'prompt': f'{STYLE}. Single boss monster sprite, centered, plain dark background: {BOSS[b]}, {pose}.', 'negative': NEG})
    for c in CHAPTERS:
        out.append({'id': f'landmark_ch{c["n"]:02d}', 'role': 'icon', 'size': '1024x1024', 'target': [128, 128], 'characters': [], 'refs': [],
                    'prompt': f'{STYLE}. Single map landmark icon for an overworld game map, isometric 3/4 view, transparent or plain white background, no text: {SPOT[c["n"]]}.', 'negative': NEG})
    out.append({'id': 'landmark_gate', 'role': 'icon', 'size': '1024x1024', 'target': [160, 160], 'characters': [], 'refs': [],
                'prompt': f'{STYLE}. Single map landmark icon: an ancient stone portal gate with a swirling purple dimensional glow, isometric 3/4 view, plain white background, no text.', 'negative': NEG})
    for k, what in [(1, 'a wooden signpost with cogwheels and a little anvil, mountain guild'), (2, 'a mossy wooden signpost wrapped in glowing green neuron vines, forest academy'),
                    (3, 'a blue stone signpost with a quill and an open book on top, library city')]:
        out.append({'id': f'region_sign_{k}', 'role': 'icon', 'size': '1024x1024', 'target': [160, 160], 'characters': [], 'refs': [],
                    'prompt': f'{STYLE}. Single game map region sign icon, plain white background, blank sign board with no letters: {what}.', 'negative': NEG})
    scenes = [('sc_1-1_scroll', 'Haru writing a rule on a parchment scroll and slotting it into an old wooden waterwheel sorter, apples and pears in baskets', ['haru']),
              ('sc_1-3_ledger', 'the Professor opening a dusty record ledger in a workshop storeroom while Haru and Moa look on', ['doctor', 'haru', 'moa']),
              ('sc_1-6_bolt', 'a knee-high round brass summoned golem with one green glowing eye carrying a fruit basket across a 5x5 workshop floor with oil puddles and tool piles; Haru cheering', ['haru']),
              ('outro_ch01', 'Haru holding a clean record ledger beside a waterwheel at dusk, a single peach rolling toward the sorter', ['haru'])]
    for sid, what, who in scenes:
        out.append({'id': sid, 'role': 'scene', 'size': '1536x1024', 'target': [1200, 675], 'characters': who, 'refs': [f'{w}/E13_neutral.png' for w in who],
                    'prompt': f'{STYLE}. {what}. ' + '; '.join(WHO[w][1] for w in who), 'negative': NEG})
    return out


def write_manifest(ROOT, SITE, CHAPTERS, built, art):
    R = rows(CHAPTERS)
    os.makedirs(os.path.join(ROOT, 'art', 'prompts'), exist_ok=True)
    with open(os.path.join(ROOT, 'art', 'prompts', 'images.jsonl'), 'w', encoding='utf-8') as f:
        for r in R:
            r['status'] = 'ok' if art(r['id']) else 'planned'
            f.write(json.dumps(r, ensure_ascii=False) + '\n')
    keymap = {w: WHO[w][0] for w in WHO}
    items = []
    for r in R:
        if r['role'] not in ('cover', 'scene') or not r['id'].startswith(('cover', 'sc_', 'outro', 'boss')):
            continue
        items.append({'id': r['id'], 'role': r['role'], 'path': f'art/gen/{r["id"]}.webp', 'size': r['target'], 'characters': [keymap[w] for w in r['characters']],
                      'robot': 'jupanbot-v2' if 'jupanbot' in r['characters'] else 'none', 'prompt_en': r['prompt'], 'source_of': None,
                      'status': 'ok' if art(r['id']) else 'redraw'})
    pages = [{'path': 'index.html', 'kg': False, 'export': False}]
    for c in CHAPTERS:
        for s in built.get(c['n'], []):
            pages.append({'path': f'{c["dir"]}/{s}.html', 'kg': True, 'export': True})
    man = {'series_ko': SITE['title'], 'title_ko': SITE['title'] + ' — 연구실 식구들의 이세계 인공지능 모험', 'site_url': SITE['base'],
           'ontology': {'pages': pages, 'files': []}, 'i18n': {'langs': ['ko'], 'pages': {'ko': len(pages)}}, 'languages': ['ko'],
           'items': items, 'updated': datetime.date.today().isoformat()}
    json.dump(man, open(os.path.join(ROOT, 'cover_manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('images.jsonl', len(R), 'rows · cover_manifest items', len(items))
