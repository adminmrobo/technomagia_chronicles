# 테크노마기아 5-4 그물 촘촘함 · 코드 1: 문턱별 정밀도·재현율
# %%
import numpy as np, pandas as pd
from sklearn.metrics import precision_score, recall_score
def read(name):
    try: return pd.read_csv(f"data/{name}")                     # 저장소를 내려받아 실행할 때
    except FileNotFoundError: return pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/" + name)   # Colab
k = read('ch05_lake.csv')
for t in [.3, .4, .5, .6, .7]:
    p = (k.score >= t).astype(int)
    print(f"문턱 {t}: 정밀도 {precision_score(k.fish, p):.2f}, 재현율 {recall_score(k.fish, p):.2f}, 건진 것 {p.sum()}, 놓친 물고기 {int(((p == 0) & (k.fish == 1)).sum())}")
