# 테크노마기아 1-2 예외 조항 · 코드 1: 조항을 더할수록 정답률은?
# 하는 일: 예외 조항 6개를 '맨 위에' 하나씩 덧붙이며 장날 과일 80개 정답률을 잰다. 조항 순서 바꾸기 실험 포함
# %%
import pandas as pd, numpy as np
URL = "https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/ch01_fruit.csv"
try:
    d = pd.read_csv("data/ch01_fruit.csv")          # 저장소를 내려받아 실행할 때
except FileNotFoundError:
    d = pd.read_csv(URL)                             # Colab에서 실행할 때
L, B, M = (d[d.split == s].reset_index(drop=True) for s in ("ledger", "basket", "market"))
X = lambda t: t[["redness", "elongation"]].values
base = lambda r, e: "사과" if r >= 0.5 else "배"
CL = [  # (조항, 조건, 답)  — 리안 대신 하루가 장날에 하나씩 써 넣은 순서
    ("붉은 정도<0.25 & 길쭉<0.42 → 사과", lambda r, e: r < .25 and e < .42, "사과"),
    ("0.3≤붉은 정도<0.43 & 길쭉<0.42 → 사과", lambda r, e: .3 <= r < .43 and e < .42, "사과"),
    ("붉은 정도≥0.6 & 길쭉≥0.55 → 배", lambda r, e: r >= .6 and e >= .55, "배"),
    ("0.4≤붉은 정도<0.52 & 길쭉<0.36 → 배", lambda r, e: .4 <= r < .52 and e < .36, "배"),
    ("붉은 정도≥0.72 → 사과", lambda r, e: r >= .72, "사과"),
    ("길쭉<0.34 → 사과", lambda r, e: e < .34, "사과")]

def judge(order):
    out = []
    for r, e in X(M):
        hit = next((a for _, c, a in order if c(r, e)), None)   # 위에서부터 처음 맞는 조항
        out.append(hit or base(r, e))
    return np.mean(np.array(out) == M.name.values)

# %%
for k in range(7):
    print(f"조항 {k}개 →", round(judge(list(reversed(CL[:k]))), 3))   # 새 조항이 맨 위
# %% 순서 실험: 3번 조항(붉은빛 배)을 5번 조항보다 위로 올리면?
o = list(reversed(CL[:6])); o.remove(CL[2]); o.insert(0, CL[2])
print("3번을 맨 위로 →", round(judge(o), 3))
