# 테크노마기아 2-3 거리 자와 확신 벌점 · 코드 1
# 하는 일: 분류의 확신 벌점(교차 엔트로피, 정답 쪽 확신 p일 때 벌점 = -ln p)과 회귀의 거리 틀림을 계산한다.
# %%
import numpy as np
for p in [0.99, 0.9, 0.6, 0.5, 0.1, 0.01]:
    print(f"정답 쪽 확신 {p:.2f} → 벌점 {-np.log(p):.3f}")
# %% 곡선 그리기
import matplotlib.pyplot as plt
p = np.linspace(0.01, 0.99, 99)
plt.plot(p, -np.log(p)); plt.xlabel("정답 쪽 확신"); plt.ylabel("벌점"); plt.show()
# %% 회귀: 거리 틀림
true, pred = 214.0, 230.0
print("거리 틀림", abs(pred - true), "g")
