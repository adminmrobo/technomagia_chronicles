# 테크노마기아 3-1 틀림의 산 · 코드 1: 그릇 산 지도와 지도 그리기 비용
# 하는 일: 주판봇의 무게 예측 "무게 = a × (지름 − 7) + b"에서 손잡이 a, b마다 장부 200개의 제곱 저울 값(÷100)을 높이로 계산해 등고선을 그린다.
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
A = np.linspace(-20, 140, 61); B = np.linspace(60, 280, 61)
Z = np.array([[height(a, b) for a in A] for b in B])
i, j = np.unravel_index(Z.argmin(), Z.shape)
print("출발점 a=0, b=100 높이", round(height(0, 100), 1), "· 61×61 지도의 바닥", round(Z.min(), 1), "(a =", A[j], ", b =", B[i], ")")
import matplotlib.pyplot as plt
plt.contourf(A, B, Z, 20); plt.xlabel("손잡이 a (크기당 무게)"); plt.ylabel("손잡이 b (기본 무게)"); plt.colorbar(); plt.show()
# %% 지도를 다 그리는 비용
for k in [1, 2, 3, 5, 10]:
    print(f"손잡이 {k}개, 손잡이마다 100칸 → {100 ** k:,}번 측정")
