# 테크노마기아 1-6 세 배움② · 코드 1: 소환 골렘 볼트의 상·벌 규칙 짓기
# 하는 일: 5×5 공방 격자에서 표 방식 Q-러닝으로 볼트를 50번 연습시키고, 배운 길을 그린다
# 상·벌 규칙(REWARD)을 바꿔 보며 '보상 꼼수'가 생기는 경우를 찾는다
# %%
import numpy as np
OIL, WALL, GOAL, START = {(1, 2), (3, 1)}, {(2, 2), (2, 3), (3, 3)}, (4, 4), (0, 0)
MOVES = [(0, 1), (1, 0), (0, -1), (-1, 0)]          # 위·오른쪽·아래·왼쪽
def run(R, episodes=50, eps=0.1, seed=101):
    rng = np.random.default_rng(seed); Q = np.zeros((5, 5, 4))
    for _ in range(episodes):
        s = START
        for _ in range(80):
            a = rng.integers(4) if rng.random() < eps else int(np.argmax(Q[s]))   # 점수가 같으면 첫 방향(위)
            nx, ny = s[0] + MOVES[a][0], s[1] + MOVES[a][1]
            n = (nx, ny) if 0 <= nx < 5 and 0 <= ny < 5 and (nx, ny) not in WALL else s
            r = R.get("step", 0) + (R.get("oil", 0) if n in OIL else 0)
            if R.get("near"): r += R["near"] * ((abs(4 - n[0]) + abs(4 - n[1])) < (abs(4 - s[0]) + abs(4 - s[1])))
            done = n == GOAL
            if done: r += R.get("goal", 0)
            Q[s][a] += 0.5 * (r + (0 if done else 0.9 * Q[n].max()) - Q[s][a]); s = n
            if done: break
    s, path = START, [START]                         # 배운 길 따라가기(최대 30걸음)
    for _ in range(30):
        a = int(np.argmax(Q[s])); nx, ny = s[0] + MOVES[a][0], s[1] + MOVES[a][1]
        s = (nx, ny) if 0 <= nx < 5 and 0 <= ny < 5 and (nx, ny) not in WALL else s; path.append(s)
        if s == GOAL: break
    return path
# %%
for name, R in [("+10만", {"goal": 10}), ("+10, -1", {"goal": 10, "step": -1}),
                ("+10, -1, -5", {"goal": 10, "step": -1, "oil": -5}), ("가까워지면 +1만", {"near": 1})]:
    p = run(R); print(f"{name:14s} 걸음 {len(p)-1:2d} 도착 {p[-1] == GOAL} 기름통 {sum(q in OIL for q in p)}")
# %% 가끔 새로 시도하기: 걸음 벌 없이 +10만 줄 때, 새로 시도 0%와 10%
for eps in [0.0, 0.1]:
    p = run({"goal": 10}, eps=eps); print(f"새로 시도 {int(eps*100):2d}% → 도착 {p[-1] == GOAL}, 걸음 {len(p)-1}")
