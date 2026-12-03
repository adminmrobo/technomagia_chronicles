# 테크노마기아 2-1 기분 저울 · 코드 1: 손잡이를 돌린 뒤 정말 좋아졌나
# 하는 일: 물레방아(가까운 기록 투표)의 손잡이 두 설정으로 장날 과일 16개 정답률을 잰다. 깃발 높이는 판정에 들어가지 않는다.
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch02_fruit.csv"
try:
    d = pd.read_csv("data/ch02_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
T = M.iloc[sorted(np.random.default_rng(102).choice(len(M), 16, replace=False))]   # 장날 과일 16개
def wheel(speed, tilt, flag, data):
    k = max(1, 11 - 2 * (speed // 2))      # 톱니가 빠를수록 이웃을 덜 본다
    w = tilt / 5                            # 바구니 기울기 = 길쭉한 정도에 주는 무게
    # flag(깃발 높이)는 소리와 모양만 바꾼다. 판정 계산에는 쓰지 않는다.
    X = np.c_[L.redness, L.elongation * w]; Y = L.name.values; out = []
    for _, f in data.iterrows():
        nb = np.argsort(((X - [f.redness, f.elongation * w]) ** 2).sum(1), kind="stable")[:k]
        v = pd.Series(Y[nb]).value_counts(); out.append(v.index[0])
    return (np.array(out) == data.name.values).mean()
print("처음 설정 (속도 4, 기울기 6, 깃발 3):", round(wheel(4, 6, 3, T), 3))
print("하루의 조정 (속도 8, 기울기 4, 깃발 10):", round(wheel(8, 4, 10, T), 3))
# %% 과제: 정답률이 가장 높은 손잡이 조합 찾기
best = max(((wheel(s, t, 0, T), s, t) for s in range(0, 11, 2) for t in range(0, 11, 2)))
print("가장 높은 조합:", best)
