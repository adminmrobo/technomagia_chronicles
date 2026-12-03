# 테크노마기아 5-7 황금 장부의 몰락 · 코드 1: 섞어 나누기 대 시간 순서, 미래를 품은 살피는 점
# 이 코드는 교육용이며 투자 자문이 아닙니다.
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
print("섞어 나눔, 누수 없음 :", run(shuffled=True))
print("시간 순서, 누수 없음 :", run())
print("섞어 나눔 + 앞뒤 평균(점술사가 보고한 점수):", run(leak=True, shuffled=True))
print("※ 시간 순서 본시험에서는 '내일 값'이 아직 없어서 앞뒤 평균을 만들 수 없다.")
