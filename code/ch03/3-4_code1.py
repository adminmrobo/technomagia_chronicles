# 테크노마기아 3-4 튕김 · 코드 1: 산길 단면(높이 = 위치²)에서 보폭별 궤적
# %%
for lr in [0.3, 0.9, 1.0, 1.1]:
    p = 1.0; path = [p]
    for _ in range(10):
        p = p - lr * 2 * p; path.append(round(p, 3))      # 기울기 = 2 × 위치
    print(f"보폭 {lr}: 10걸음 뒤 높이 {path[-1] ** 2:.3f}  위치 {path[:6]} …")
