# GPT 이미지 작업 꾸러미 zip 만들기: art/pack(jobs.jsonl·00_안내.txt·gpt_images.py) + 비공개 참고 그림(refs/)
#   python src/tools/make_image_pack.py --refs <연구실 식구 시트 폴더> --out technomagia_images.zip
# refs 폴더에는 jobs.jsonl이 부르는 7개 파일(doctor_sheet.png 등)이 있어야 한다. 참고 그림은 저장소에 넣지 않는다.
import argparse, json, os, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ap = argparse.ArgumentParser(); ap.add_argument('--refs', required=True); ap.add_argument('--out', default='technomagia_images.zip')
a = ap.parse_args()
P = os.path.join(ROOT, 'art', 'pack')
jobs = [json.loads(l) for l in open(os.path.join(P, 'jobs.jsonl'), encoding='utf-8') if l.strip()]
need = sorted({r for j in jobs for r in j['refs']})
lost = [r for r in need if not os.path.exists(os.path.join(a.refs, r))]
if lost:
    raise SystemExit('참고 그림이 없습니다: ' + ', '.join(lost))
with zipfile.ZipFile(a.out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in ('jobs.jsonl', '00_안내.txt', 'gpt_images.py'):
        z.write(os.path.join(P, f), f'technomagia/{f}')
    for r in need:
        z.write(os.path.join(a.refs, r), f'technomagia/refs/{r}')
print(a.out, '·', len(jobs), 'jobs ·', len(need), 'refs')
