# 테크노마기아 6-1 마법 신경 · 코드 1: 신호를 모으고(가중합) 문턱을 넘으면 켜진다
# %%
def nerve(x, w, threshold):
    total = sum(a * b for a, b in zip(x, w))      # 가중합: 입력 × 귀 기울임을 모두 더한다
    return total, int(total >= threshold)
w = (0.4, 0.4, 0.4)                                 # 꽃향기 · 햇빛 · 바람
for x in [(0, 0, 0), (1, 0, 0), (1, 1, 0), (1, 1, 1), (0.9, 0.9, 0.2), (0.2, 0.3, 0.1)]:
    print(x, "→ 모인 양 %.2f, %s" % (nerve(x, w, 0.7)[0], "켜짐" if nerve(x, w, 0.7)[1] else "꺼짐"))
