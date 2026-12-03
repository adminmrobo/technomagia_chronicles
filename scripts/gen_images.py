#!/usr/bin/env python3
"""art/prompts/images.jsonl의 그림을 OpenAI 이미지 API로 한꺼번에 만든다 → art/gen/{id}.webp

준비
  pip install openai pillow
  export OPENAI_API_KEY=...            # 키는 파일에 적지 않는다
  git clone --depth 1 https://github.com/adminmrobo/fruitfly-lab-expressions ../fruitfly-lab-expressions   # 캐릭터 참조 그림

사용
  python scripts/gen_images.py --refdir ../fruitfly-lab-expressions/images            # 아직 없는 그림 전부
  python scripts/gen_images.py --only cover_index,char_haru_isekai                     # 몇 장만
  python scripts/gen_images.py --role cover --dry-run                                  # 무엇을 만들지 보기만
  python src/build.py                                                                  # 만든 그림을 페이지에 넣기

- refs가 있는 줄(캐릭터가 나오는 그림)은 참조 그림을 함께 보내는 images.edit로, 없는 줄은 images.generate로 만든다.
- 결과는 art/gen/raw/{id}.png(원본)과 art/gen/{id}.webp(대상 크기로 자른 것)로 저장한다.
- 이미 있는 그림은 건너뛴다(--force로 다시 그림).
"""
import argparse, base64, io, json, os, sys, time
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


def crop_to(im, w, h):
    from PIL import Image
    r = w / h; W, H = im.size
    if W / H > r:
        nw = int(H * r); im = im.crop(((W - nw) // 2, 0, (W - nw) // 2 + nw, H))
    else:
        nh = int(W / r); im = im.crop((0, (H - nh) // 2, W, (H - nh) // 2 + nh))
    return im.resize((w, h), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--refdir', default=os.path.join(ROOT, '..', 'fruitfly-lab-expressions', 'images'))
    ap.add_argument('--only', default='')
    ap.add_argument('--role', default='')
    ap.add_argument('--model', default='gpt-image-1')
    ap.add_argument('--quality', default='high', choices=['low', 'medium', 'high'])
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--sleep', type=float, default=1.0)
    a = ap.parse_args()
    rows = [json.loads(l) for l in open(os.path.join(ROOT, 'art', 'prompts', 'images.jsonl'), encoding='utf-8')]
    only = set(x for x in a.only.split(',') if x)
    todo = [r for r in rows if (not only or r['id'] in only) and (not a.role or r['role'] == a.role)
            and (a.force or not os.path.exists(os.path.join(ROOT, 'art', 'gen', r['id'] + '.webp')))]
    print(f'{len(todo)}장을 만든다 (전체 {len(rows)}장)')
    if a.dry_run:
        for r in todo: print(' -', r['id'], r['size'], 'refs:', ', '.join(r['refs']) or '없음')
        return
    from openai import OpenAI
    from PIL import Image
    client = OpenAI()
    os.makedirs(os.path.join(ROOT, 'art', 'gen', 'raw'), exist_ok=True)
    for i, r in enumerate(todo, 1):
        prompt = r['prompt'] + '\nAvoid: ' + r.get('negative', '')
        refs = [os.path.join(a.refdir, p) for p in r['refs'] if os.path.exists(os.path.join(a.refdir, p))]
        print(f'[{i}/{len(todo)}] {r["id"]} ({len(refs)} refs)')
        try:
            if refs:
                res = client.images.edit(model=a.model, image=[open(p, 'rb') for p in refs], prompt=prompt, size=r['size'], quality=a.quality)
            else:
                res = client.images.generate(model=a.model, prompt=prompt, size=r['size'], quality=a.quality)
        except Exception as e:
            print('   실패:', e); continue
        raw = base64.b64decode(res.data[0].b64_json)
        open(os.path.join(ROOT, 'art', 'gen', 'raw', r['id'] + '.png'), 'wb').write(raw)
        im = Image.open(io.BytesIO(raw)).convert('RGB')
        crop_to(im, *r['target']).save(os.path.join(ROOT, 'art', 'gen', r['id'] + '.webp'), 'WEBP', quality=86, method=6)
        time.sleep(a.sleep)
    print('끝. 이제 python src/build.py 로 페이지에 넣는다.')


if __name__ == '__main__':
    sys.exit(main())
