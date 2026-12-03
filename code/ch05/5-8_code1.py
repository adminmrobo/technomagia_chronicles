# 테크노마기아 5-8 보스전 · 코드 1: 시간 순서 본시험에서 게으른 예측 대 점술사 모델 (낮을수록 좋음)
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
r = run(); print("초파리(게으른 예측)", r['naive'], " 주판봇(점술사 모델, 누수 빼고)", r['mae'])
w = run('ore_wave'); print("조건부: 규칙적인 물결을 섞은 시세 → 게으른 예측", w['naive'], " 나무", w['mae'])
checklist = ["본시험은 마지막에 한 번", "누수 없음", "시간 순서로 나눔", "기준선과 비교", "놓친 것·잘못 잡은 것도 봄", "흔들림과 함께 봄", "같은 시드로 재현, 몇 개를 골랐는지 기록"]
print("체크리스트", len(checklist), "항목:", " / ".join(checklist))
