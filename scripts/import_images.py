#!/usr/bin/env python3
"""GPT 이미지 꾸러미 결과(out/*.webp 또는 그 zip)를 페이지용 크기로 맞춰 art/gen/ 에 넣는다.

  python scripts/import_images.py results.zip        # run_all.py가 만든 zip이나 out/ 을 묶은 zip
  python scripts/import_images.py art/pack/out       # 폴더도 된다
  python src/build.py                                # 페이지에 넣기

크기: 표지·필살기 1280x720 · 장면 960x540 · 보스 512x512 · 스킬 360x360 · 계급 400x600 · 지도 표지 160x160 (WebP).
보스·계급 그림은 가장자리의 흰 바탕을 투명하게, 지도 표지는 투명 그대로, 나머지는 흰 바탕으로 채운다. jobs.jsonl에 없는 파일은 건너뛴다.
"""
import io, json, os, sys, zipfile
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SIZE = {'표지': (1280, 720, 82), '보스': (512, 512, 86), '지도': (160, 160, 90), '장면': (960, 540, 80), '필살기': (1280, 720, 82), '스킬': (360, 360, 86), '계급': (400, 600, 88), '만화': (720, 720, 84), '특전': (1280, 720, 84)}


def fit(im, w, h):
    r = w / h; W, H = im.size
    if abs(W / H - r) > .01:
        if W / H > r:
            nw = int(H * r); im = im.crop(((W - nw) // 2, 0, (W - nw) // 2 + nw, H))
        else:
            nh = int(W / r); im = im.crop((0, (H - nh) // 2, W, (H - nh) // 2 + nh))
    return im.resize((w, h), Image.LANCZOS)


def clear_white(im, thr=232):
    """가장자리에서 이어진 거의 흰 픽셀(과 이미 투명한 픽셀)을 투명하게 만든다."""
    import numpy as np
    from scipy import ndimage
    a = np.array(im); bgm = ((a[..., :3] >= thr).all(-1)) | (a[..., 3] < 30)
    lab, _ = ndimage.label(bgm)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    a[np.isin(lab, list(edge)), 3] = 0
    return Image.fromarray(a, 'RGBA')


def sources(src):
    if zipfile.is_zipfile(src):
        z = zipfile.ZipFile(src)
        for n in z.namelist():
            if n.lower().endswith(('.webp', '.png', '.jpg')) and '/refs/' not in n:
                yield os.path.splitext(os.path.basename(n))[0], z.read(n)
    else:
        for n in sorted(os.listdir(src)):
            if n.lower().endswith(('.webp', '.png', '.jpg')):
                yield os.path.splitext(n)[0], open(os.path.join(src, n), 'rb').read()


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    jobs = {j['key']: j for j in (json.loads(l) for l in open(os.path.join(ROOT, 'art', 'pack', 'jobs.jsonl'), encoding='utf-8') if l.strip())}
    p2 = os.path.join(ROOT, 'art', 'pack2', 'jobs.jsonl')   # 4컷 만화(cm_*)·보너스 특전(bonus_*) — gpt-image-guide 형식
    if os.path.exists(p2):
        for l in open(p2, encoding='utf-8'):
            if l.strip():
                j = json.loads(l); j['use'] = '만화' if j['key'].startswith('cm_') else '특전'; jobs[j['key']] = j
    os.makedirs(os.path.join(ROOT, 'art', 'gen'), exist_ok=True)
    done, skip = 0, []
    for key, raw in sources(sys.argv[1]):
        if key not in jobs:
            skip.append(key); continue
        use = jobs[key]['use']; w, h, q = SIZE[use]
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        if use == '지도':   # 지도 표지는 투명 바탕을 살리고, 그림 둘레만 남겨 정사각형으로
            box = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox() or (0, 0) + im.size
            im = im.crop(box); side = int(max(im.size) * 1.06)
            sq = Image.new('RGBA', (side, side), (0, 0, 0, 0)); sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2)); im = sq
            im = fit(im, w, h)
        elif use in ('보스', '계급'):   # 어두운 화면에 얹도록: 가장자리와 이어진 흰 바탕을 투명하게
            im = fit(clear_white(im), w, h)
        else:              # 표지·장면·필살기·스킬은 투명한 곳을 흰 바탕으로 채운다
            bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = fit(bg.convert('RGB'), w, h)
        im.save(os.path.join(ROOT, 'art', 'gen', key + '.webp'), 'WEBP', quality=q, method=6)
        done += 1
    miss = [k for k in jobs if not os.path.exists(os.path.join(ROOT, 'art', 'gen', k + '.webp'))]
    print(f'넣은 그림 {done}장 · 모르는 파일 {len(skip)}개{" " + str(skip[:5]) if skip else ""} · 아직 없는 그림 {len(miss)}장')
    if miss:
        print('  없는 그림:', ', '.join(miss))
    print('이제 python src/build.py 로 다시 빌드한다.')


if __name__ == '__main__':
    main()
