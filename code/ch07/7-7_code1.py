# 테크노마기아 7-7 가려 보기 · 코드 1: 살피는 점 넷(붉은 정도·길쭉한 정도·꼭지 길이·수확 요일)을 하나씩 섞어 정답률 하락 재기
# %%
import numpy as np, pandas as pd, warnings; warnings.filterwarnings("ignore")
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.inspection import permutation_importance
try: L = pd.read_csv("data/ch07_ledger4.csv")
except FileNotFoundError: L = pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch07_ledger4.csv")
F = ["redness", "elongation", "stem", "weekday"]; idx = np.random.default_rng(1077).permutation(len(L)); a, b = idx[:150], idx[150:]
m = make_pipeline(StandardScaler(), MLPClassifier((16, 16), max_iter=3000, random_state=107)).fit(L.loc[a, F], L.name[a])
print("모의고사 정답률", round(m.score(L.loc[b, F], L.name[b]), 3))
pi = permutation_importance(m, L.loc[b, F], L.name[b], n_repeats=20, random_state=107)
for k, v in zip(F, pi.importances_mean): print(f"{k:10s} 섞으면 정답률 −{v:.3f}")
