# 테크노마기아 4-5 선 세 개 · 코드 1: 직선(1차)·곡선(3차)·꼬불꼬불(11차)로 사과 무게 맞추기
# 하는 일: 2장 장부의 사과 중 지름이 고르게 퍼진 12개로 선을 맞추고, 그 사이의 새 사과 6개로 오차를 잰다. 다항식 식은 이 코드 안에서만 쓴다.
# %%
import numpy as np, pandas as pd
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try: w = pd.read_csv("data/ch02_fruit.csv")
except FileNotFoundError: w = pd.read_csv(URL)
A = w[(w.split == "ledger") & (w.name == "사과")].reset_index(drop=True)
def pick(targets, used):
    out = []
    for t in targets:
        i = [j for j in (A.size_cm - t).abs().sort_values().index if j not in used][0]; used.add(i); out.append(i)
    return out
T = np.linspace(5.6, 9.2, 12); used = set(); ti = pick(T, used)
ni = pick(((T[:-1] + T[1:]) / 2)[[0, 2, 4, 6, 8, 10]], used)
tr, nw = A.iloc[ti], A.iloc[ni]
for deg, name in [(1, "직선"), (3, "곡선"), (11, "꼬불꼬불")]:
    c = np.polyfit(tr.size_cm - 7.4, tr.weight_g, deg)
    e1 = np.abs(np.polyval(c, tr.size_cm - 7.4) - tr.weight_g).mean(); e2 = np.abs(np.polyval(c, nw.size_cm - 7.4) - nw.weight_g).mean()
    print(f"{name:5s}: 연습 오차 {e1:5.1f} g · 새 점 오차 {e2:5.1f} g")
