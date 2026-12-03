# 테크노마기아 2-4 자 측정기와 제곱 저울 · 코드 1
# 하는 일: 오차 10개(엉뚱한 기록 120 g 포함)로 평균 절대 오차(MAE)와 평균 제곱 오차(MSE)를 계산하고, 상수 하나를 예측할 때 두 측정기가 고르는 값을 비교한다.
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
e = np.array([3, 5, 2, 4, 6, 3, 4, 5, 4, 120.0])
mae = lambda x: np.abs(x).mean(); mse = lambda x: (x ** 2).mean()
print("엉뚱한 기록 포함  자", round(mae(e), 1), " 제곱", round(mse(e), 1))
print("엉뚱한 기록 제외  자", round(mae(e[:9]), 1), " 제곱", round(mse(e[:9]), 1))
# %% 상수 하나 예측: 자 측정기는 가운데 값, 제곱 저울은 평균 쪽으로
W = L.iloc[sorted(np.random.default_rng(1022).choice(len(L), 10, replace=False))].weight_g.values
odd = W.copy(); odd[3] *= 10        # 0을 하나 더 적은 기록
grid = np.arange(0, 1200, 0.5)
for name, w in [("깨끗한 기록", W), ("엉뚱한 기록 1개", odd)]:
    a = grid[np.argmin([mae(w - g) for g in grid])]; b = grid[np.argmin([mse(w - g) for g in grid])]
    print(f"{name}: 자 측정기가 고른 값 {a:.1f}(가운데 두 값 {np.sort(w)[4]:.1f}~{np.sort(w)[5]:.1f} 사이), 제곱 저울이 고른 값 {b:.1f}(평균 {w.mean():.1f})")
