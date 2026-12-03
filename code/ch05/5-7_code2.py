# 테크노마기아 5-7 ③ · 코드 2: 무작위 전략 100개 중 과거 최고의 미래
# %%
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeRegressor
def read(name):
    try: return pd.read_csv(f"data/{name}")                     # 저장소를 내려받아 실행할 때
    except FileNotFoundError: return pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/" + name)   # Colab
o = read('ch05_ore.csv')   # 가상의 달빛 광석 300일. 실제 상품·시장과 무관하다
def frame(x, leak):
    rows = []
    for t in range(5, 299):
        f = list(np.diff(x[t - 5:t + 1])) + ([np.mean(x[t - 1:t + 2]) - x[t]] if leak else [])   # 최근 5일 변화 (+ 앞뒤 3일 평균 − 오늘: 내일 값이 들어 있다!)
        rows.append((t, f, x[t + 1] - x[t], x[t]))
    return rows
def run(col='ore', leak=False, shuffled=False):
    x = o[col].values; F = frame(x, leak); ts = np.array([r[0] for r in F]); Xf = np.array([r[1] for r in F]); y = np.array([r[2] for r in F])
    if shuffled: a, b = train_test_split(np.arange(len(F)), test_size=.2, random_state=105)        # 날짜를 섞어 80:20
    else: a = np.where(ts + 1 < 240)[0]; b = np.where(ts + 1 >= 240)[0]                         # 앞 240일로 배우고 뒤 60일로 시험
    p = DecisionTreeRegressor(max_depth=8, random_state=105).fit(Xf[a], y[a]).predict(Xf[b])        # 내일 변화 예측
    return dict(mae=round(np.abs(p - y[b]).mean(), 3), dir=round((np.sign(p) == np.sign(y[b])).mean(), 3), naive=round(np.abs(y[b]).mean(), 3))
x = o.ore.values; dx = np.diff(x); W = np.random.default_rng(105).normal(0, 1, (100, 5))
hit = lambda w, days: np.mean([np.sign(w @ dx[t - 5:t]) == np.sign(dx[t]) for t in days])
past = [hit(w, range(5, 239)) for w in W]; fut = [hit(w, range(239, 299)) for w in W]; b = int(np.argmax(past))
print(f"과거 최고 전략 #{b}: 과거 오르내림 맞힘 {past[b]:.3f} → 미래 {fut[b]:.3f}")
print("전략 100개 미래 평균", round(np.mean(fut), 3))
