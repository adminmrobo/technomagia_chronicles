# 테크노마기아 5-3 거짓말하는 정확도 · 코드 1: "모두 건강" 기계와 열·기침 문턱 기계
# %%
import numpy as np, pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.metrics import confusion_matrix
def read(name):
    try: return pd.read_csv(f"data/{name}")                     # 저장소를 내려받아 실행할 때
    except FileNotFoundError: return pd.read_csv("https://raw.githubusercontent.com/adminmrobo/technomagia_chronicles/main/data/" + name)   # Colab
c = read('ch05_clinic.csv'); Xc = c[['fever', 'cough']].values
dummy = DummyClassifier(strategy="most_frequent").fit(Xc, c.sick)
print("모두 건강: 정확도", dummy.score(Xc, c.sick), " 찾은 환자", int((dummy.predict(Xc) & c.sick).sum()), "/", c.sick.sum())
pred = ((c.fever + c.cough) / 2 >= .5).astype(int)
print("문턱 기계: 정확도", round((pred == c.sick).mean(), 3))
print("혼동 격자 [[건강·건강, 건강인데 잡음], [아픈데 놓침, 아픈데 찾음]]\n", confusion_matrix(c.sick, pred))
