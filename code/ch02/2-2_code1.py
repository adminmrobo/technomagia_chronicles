# 테크노마기아 2-2 틀림 측정기 · 코드 1: 크기로 무게 맞히기와 평균 거리 틀림
# 하는 일: 주판봇은 "무게 = 비례 상수 × 지름³"으로 무게를 맞힌다. 과일 10개의 평균 거리 틀림을 재고, 상수를 훑어 가장 작아지는 값을 찾는다.
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
W = L.iloc[sorted(np.random.default_rng(1022).choice(len(L), 10, replace=False))]   # 주판봇의 저울 과제 10개
def predict(c, size): return c * size ** 3
err = np.abs(predict(0.50, W.size_cm) - W.weight_g)
print(pd.DataFrame({"이름": W.name, "지름": W.size_cm, "정답 g": W.weight_g, "예측 g": predict(0.50, W.size_cm).round(1), "틀림 g": err.round(1)}))
print("주판봇의 상수 0.50 → 평균 거리 틀림", round(err.mean(), 1), "g")
# %% 상수 훑기
for c in np.arange(0.40, 0.565, 0.02):
    print(f"상수 {c:.2f} → 평균 틀림 {np.abs(predict(c, W.size_cm) - W.weight_g).mean():.1f} g")
