# 테크노마기아 5-5 돌려 가며 보는 시험 · 코드 1: 한 번 나누기 10회와 5겹 교차 검증
# %%
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
def read(name):
    try: return pd.read_csv(f"data/{name}")                     # 저장소를 내려받아 실행할 때
    except FileNotFoundError: return pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/" + name)   # Colab
d1 = read('ch01_fruit.csv'); L = d1[d1.split == 'ledger'].reset_index(drop=True); M = d1[d1.split == 'market'].reset_index(drop=True)
X = lambda t: t[['redness', 'elongation']].values
from sklearn.model_selection import cross_val_score
one = [KNeighborsClassifier(5).fit(X(L.iloc[a]), L.name.iloc[a]).score(X(L.iloc[b]), L.name.iloc[b])
       for a, b in (train_test_split(np.arange(200), test_size=40, stratify=L.name, random_state=sd) for sd in range(105, 115))]
print("한 번 나누기 10회:", [round(v, 3) for v in one], " 범위", min(one), "~", max(one))
cv = cross_val_score(KNeighborsClassifier(5), X(L), L.name, cv=StratifiedKFold(5, shuffle=True, random_state=105))
print("5겹:", cv.round(3), " 평균", round(cv.mean(), 3), " 흔들림 ±", round(cv.std(), 3))
