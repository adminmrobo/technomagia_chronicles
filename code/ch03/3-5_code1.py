# 테크노마기아 3-5 해 지는 산길 · 코드 1: 높이 0.01 이하까지 걸음 수
# %%
def steps_to_bottom(lr, limit=10000):
    p = 1.0
    for n in range(1, limit + 1):
        p = p - lr * 2 * p
        if p * p <= 0.01: return n
    return None
for lr in [0.01, 0.1, 0.4]:
    print(f"보폭 {lr}: {steps_to_bottom(lr)}걸음")
p = 1.0
for _ in range(50): p -= 0.01 * 2 * p
print("보폭 0.01로 50걸음(해 질 때) 뒤 높이", round(p * p, 3))
