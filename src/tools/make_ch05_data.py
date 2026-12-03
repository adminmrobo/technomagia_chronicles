"""5장 데이터(시드 105) → data/ch05_clinic.csv, data/ch05_lake.csv, data/ch05_ore.csv, data/ch05_results.json"""
import json, numpy as np, pandas as pd
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeRegressor
rng = np.random.default_rng(105)
# 진료 기록 1000명 (아픈 사람 10)
sick = np.r_[np.ones(10, int), np.zeros(990, int)]; rng.shuffle(sick)
fever = np.clip(np.where(sick == 1, rng.normal(.62, .12, 1000), rng.normal(.30, .12, 1000)), 0, 1)
cough = np.clip(np.where(sick == 1, rng.normal(.62, .12, 1000), rng.normal(.30, .12, 1000)), 0, 1)
pd.DataFrame({'fever': fever.round(3), 'cough': cough.round(3), 'sick': sick}).to_csv('data/ch05_clinic.csv', index=False)
# 호수 그물 200 (물고기 40)
fish = np.r_[np.ones(40, int), np.zeros(160, int)]; rng.shuffle(fish)
score = np.clip(np.where(fish == 1, rng.normal(.70, .15, 200), rng.normal(.35, .15, 200)), 0, 1)
pd.DataFrame({'score': score.round(3), 'fish': fish}).to_csv('data/ch05_lake.csv', index=False)
# 달빛 광석 300일 (무작위 걸음) + 규칙적인 물결을 섞은 판
steps = rng.normal(0, 1, 300); ore = 100 + np.cumsum(steps); ore[0] = 100
wave = ore + 3 * np.sin(np.arange(300) * 2 * np.pi / 10)
pd.DataFrame({'day': np.arange(1, 301), 'ore': ore.round(3), 'ore_wave': wave.round(3)}).to_csv('data/ch05_ore.csv', index=False)
print('clinic/lake/ore 저장')
