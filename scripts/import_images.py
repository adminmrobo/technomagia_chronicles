#!/usr/bin/env python3
"""GPT 이미지 꾸러미 결과(out/*.webp 또는 그 zip)를 페이지용 크기로 맞춰 art/gen/ 에 넣는다.

  python scripts/import_images.py results.zip        # run_all.py가 만든 zip이나 out/ 을 묶은 zip
  python scripts/import_images.py art/pack/out       # 폴더도 된다
  python src/build.py                                # 페이지에 넣기

크기: 표지 1280x720 · 보스 512x512 · 지도 표지 160x160 (WebP). jobs.jsonl에 없는 파일은 건너뛴다.
"""
import io, json, os, sys, zipfile
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SIZE = {'표지': (1280, 720, 82), '보스': (512, 512, 86), '지도': (160, 160, 90)}


def fit(im, w, h):
    r = w / h; W, H = im.size
    if abs(W / H - r) > .01:
        if W / H > r:
            nw = int(H * r); im = im.crop(((W - nw) // 2, 0, (W - nw) // 2 + nw, H))
        else:
            nh = int(W / r); im = im.crop((0, (H - nh) // 2, W, (H - nh) // 2 + nh))
    return im.resize((w, h), Image.LANCZOS)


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
    os.makedirs(os.path.join(ROOT, 'art', 'gen'), exist_ok=True)
    done, skip = 0, []
    for key, raw in sources(sys.argv[1]):
        if key not in jobs:
            skip.append(key); continue
        w, h, q = SIZE[jobs[key]['use']]
        fit(Image.open(io.BytesIO(raw)).convert('RGB'), w, h).save(os.path.join(ROOT, 'art', 'gen', key + '.webp'), 'WEBP', quality=q, method=6)
        done += 1
    miss = [k for k in jobs if not os.path.exists(os.path.join(ROOT, 'art', 'gen', k + '.webp'))]
    print(f'넣은 그림 {done}장 · 모르는 파일 {len(skip)}개{" " + str(skip[:5]) if skip else ""} · 아직 없는 그림 {len(miss)}장')
    if miss:
        print('  없는 그림:', ', '.join(miss))
    print('이제 python src/build.py 로 다시 빌드한다.')


if __name__ == '__main__':
    main()
