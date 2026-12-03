# 테크노마기아 3-2 발밑의 기울기 · 코드 1: 한 발 재기와 식으로 구한 기울기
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
a, b = 20.0, 120.0
print("높이", round(height(a, b), 2))
print("a를 1 늘리면", round(height(a + 1, b), 2), " a를 1 줄이면", round(height(a - 1, b), 2))
num = ((height(a + 1, b) - height(a - 1, b)) / 2, (height(a, b + 1) - height(a, b - 1)) / 2)
print("한 발 재기로 어림한 기울기", [round(v, 3) for v in num])
print("식으로 계산한 기울기     ", [round(v, 3) for v in slope(a, b)])
