# 테크노마기아 3-3 보폭 · 코드 1: 그릇 산에서 경사하강 30걸음
# 하는 일: (a, b) = (0, 100)에서 출발해 "기울기 읽기 → 보폭만큼 내리막으로" 30번 걷는다. 보폭 0.02 / 0.2 / 0.4 비교.
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L = d[d.split == "ledger"].reset_index(drop=True)
x, w = L.size_cm.values - 7, L.weight_g.values      # 지름(7 cm 기준), 정답 무게
def height(a, b):                                   # 높이 = 제곱 저울 값 ÷ 100
    return ((a * x + b - w) ** 2).mean() / 100
def slope(a, b):                                    # 발밑의 기울기 (손잡이 a, b 방향)
    e = a * x + b - w
    return 2 * (e * x).mean() / 100, 2 * e.mean() / 100
for lr in [0.02, 0.2, 0.4]:
    a, b = 0.0, 100.0; hist = [height(a, b)]
    for _ in range(30):
        ga, gb = slope(a, b); a -= lr * 100 * ga; b -= lr * 100 * gb; hist.append(height(a, b))
    mae = np.abs(a * x + b - w).mean()
    print(f"보폭 {lr}: 높이 {hist[0]:.1f} → {hist[-1]:.1f}, 평균 거리 틀림 {mae:.1f} g, 손잡이 a={a:.1f} b={b:.1f}")
