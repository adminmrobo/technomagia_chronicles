# 테크노마기아 연대기 — 사이트 전체 설정 (장 목록·배역·세계지도·ahnboat.xyz 출처)
SITE = {
    'title': '테크노마기아 연대기',
    'title_en': 'The Technomagia Chronicles',
    'tagline': '연구실 식구들이 게임 세계로 전이했다. 돌아가려면 "스스로 배우는 마법 기계"를 완성해야 한다.',
    'base': 'https://adminmrobo.github.io/technomagia_chronicles/',
    'repo': 'https://github.com/adminmrobo/technomagia_chronicles',
    'author': '안상선',
    'author_en': 'Ahn Sangsun',
    'org': '(주)M-Robo 대표',
    'license': 'CC BY-NC 4.0',
    'home': 'https://www.ahnboat.xyz',
}

# 전이한 연구실 식구 (01_isekai_overlay.md)
CAST = {
    'haru':     {'name': '하루', 'full': '조수 하루', 'cls': '견습 마도기공사', 'role': '실습 진행·기록. 이 모험의 주인공', 'line': '한 번만 더 고쳐 볼게요!', 'e': 'E13'},
    'doctor':   {'name': '박사', 'full': '박사', 'cls': '대현자', 'role': '해설·핵심 3줄·보스전 판정', 'line': '하하하! 역시 내 이론대로군!', 'e': 'E08'},
    'fruitfly': {'name': '초파리', 'full': '초파리 연구원', 'cls': '의심 사냥꾼', 'role': '보스전의 의심하는 쪽', 'line': '정말 그럴까?', 'e': 'E10'},
    'jupanbot': {'name': '주판봇', 'full': '주판봇', 'cls': '계산 골렘', 'role': '숫자 보고·보스전의 확신하는 쪽', 'line': '데이터가 그렇게 말하고 있어요!', 'e': 'E16'},
    'moa':      {'name': '모아', 'full': '인턴 모아', 'cls': '견습 음유 기록가', 'role': '"쉽게 말하면?"을 묻는 동료', 'line': '그러니까, 쉽게 말하면 뭔데요?', 'e': 'E19'},
    'sia':      {'name': '시아', 'full': '인턴 시아', 'cls': '길드 안내인·지도 제작자', 'role': '퀘스트 지령·지도 안내', 'line': '다음 퀘스트는 이쪽이에요.', 'e': 'E08'},
    'x1':       {'name': '???', 'full': '그림자 방랑자 X1', 'cls': '미공개', 'role': '세계지도 어딘가에서 지켜본다', 'line': '……', 'e': 'E13'},
}
CAST_ORDER = ['haru', 'doctor', 'fruitfly', 'jupanbot', 'moa', 'sia', 'x1']

PARTS = {
    1: {'guild': '기계공방 길드', 'master': '기어하르트', 'region': '톱니 산맥', 'cls': ''},
    2: {'guild': '생명마법 학파', 'master': '셀레네', 'region': '신경 숲', 'cls': 'part2'},
    3: {'guild': '언어주문사 협회', 'master': '로고스', 'region': '대서고 도시', 'cls': 'part3'},
}

# 장 목록 (장 문서의 페이지 구성표). map = 세계지도 좌표(0~1)
CHAPTERS = [
    {'n': 1, 'dir': 'ch01', 'title': '규칙 주문서로는 부족하다', 'boss': '예외의 히드라', 'bkey': 'hydra', 'part': 1, 'star': 1, 'map': (.14, .30), 'spot': '물레방아 마을',
     'q': '규칙을 적어 주면 기계가 따른다. 정말 그걸로 충분할까?',
     'pages': [('1-1_rule_scroll', '주문서'), ('1-2_endless_exceptions', '예외'), ('1-3_show_records', '기록'), ('1-4_record_verdict', '기록 결정'), ('1-5_taught_or_found', '세 배움①'), ('1-6_golem_reward', '세 배움②'), ('1-7_bad_records', '보스전')]},
    {'n': 2, 'dir': 'ch02', 'title': '틀림 측정기', 'boss': '뒤틀린 저울의 미믹', 'bkey': 'mimic', 'part': 1, 'star': 1, 'map': (.25, .18), 'spot': '저울 시장',
     'q': '"잘하고 있는 것 같다"는 기분 말고, 틀린 정도를 어떻게 잴까?',
     'pages': [('2-1_feels_good', '기분'), ('2-2_error_meter', '측정기'), ('2-3_distance_confidence', '거리·확신'), ('2-4_big_small_mistakes', '큰 실수'), ('2-5_design_choice', '설계'), ('2-6_metric_gaming', '지표 속이기'), ('2-7_many_meters', '보스전')]},
    {'n': 3, 'dir': 'ch03', 'title': '안개 낀 산 내려가기', 'boss': '함정 골짜기의 늪지기', 'bkey': 'bogkeeper', 'part': 1, 'star': 2, 'map': (.36, .12), 'spot': '안개 봉우리',
     'q': '산 전체가 안 보일 때, 발밑 기울기만으로 바닥에 닿을 수 있을까?',
     'pages': [('3-1_no_map', '지도 없음'), ('3-2_slope', '기울기'), ('3-3_step_size', '보폭'), ('3-4_overshoot', '지나침'), ('3-5_too_slow', '느림'), ('3-6_false_bottom', '가짜 바닥'), ('3-7_rolling_ball', '굴러가는 공'), ('3-8_handful', '보스전')]},
    {'n': 4, 'dir': 'ch04', 'title': '수련 한 바퀴와 오버핏의 그림자', 'boss': '암기 골렘', 'bkey': 'memgolem', 'part': 1, 'star': 2, 'map': (.30, .34), 'spot': '수련장',
     'q': '다 외운 기계는 잘하는 기계일까?',
     'pages': [('4-1_one_lap', '한 바퀴'), ('4-2_memorize_understand', '외우기'), ('4-3_scores_split', '갈라짐'), ('4-4_underfit', '덜 배움'), ('4-5_complexity', '복잡도'), ('4-6_early_stop', '일찍 멈춤'), ('4-7_discipline', '규율'), ('4-8_more_records', '보스전')]},
    {'n': 5, 'dir': 'ch05', 'title': '정직한 시험장', 'boss': '황금 장부의 점술사', 'bkey': 'fortune_teller', 'part': 1, 'star': 2, 'map': (.20, .46), 'spot': '시험의 성채',
     'q': '시험지를 미리 본 기계의 성적을 믿을 수 있을까?',
     'pages': [('5-1_three_rooms', '세 방'), ('5-2_peeked', '엿보기'), ('5-3_lying_accuracy', '정확도'), ('5-4_missed_wrong', '그물'), ('5-5_rotating_exam', '돌려 보기'), ('5-6_baseline', '기준선'), ('5-7_golden_fall', '몰락'), ('5-8_checklist', '보스전')]},
    {'n': 6, 'dir': 'ch06', 'title': '마법 신경 하나', 'boss': '엇갈림의 스핑크스', 'bkey': 'sphinx', 'part': 2, 'star': 2, 'map': (.56, .26), 'spot': '빛 덩굴 입구',
     'q': '판단하는 가장 작은 장치 하나는 어디까지 할 수 있을까?',
     'pages': [('6-1_living_nerve', '신경'), ('6-2_weights', '귀 기울임'), ('6-3_threshold', '문턱'), ('6-4_one_line', '선 하나'), ('6-5_sphinx', '스핑크스'), ('6-6_first_winter', '겨울'), ('6-7_other_paths', '다른 갈래')]},
    {'n': 7, 'dir': 'ch07', 'title': '꾸중의 메아리', 'boss': '침묵의 망령', 'bkey': 'silent_ghost', 'part': 2, 'star': 3, 'map': (.68, .16), 'spot': '메아리 동굴',
     'q': '층을 쌓은 기계가 틀렸을 때, 누구를 고쳐야 할까?',
     'pages': [('7-1_stack_layers', '쌓기'), ('7-2_whose_fault', '누구 탓'), ('7-3_echo', '메아리'), ('7-4_silent_cave', '동굴'), ('7-5_new_threshold', '새 문턱'), ('7-6_shortcut', '지름길'), ('7-7_black_box', '보스전')]},
    {'n': 8, 'dir': 'ch08', 'title': '그림을 읽는 눈', 'boss': '위장술사 카멜레온', 'bkey': 'chameleon', 'part': 2, 'star': 3, 'map': (.80, .28), 'spot': '거울 연못 화랑',
     'q': '기계는 그림을 어떻게 볼까?',
     'pages': [('8-1_number_grid', '격자'), ('8-2_small_magnifier', '돋보기'), ('8-3_line_shape_thing', '계층'), ('8-4_pooling', '요약'), ('8-5_shift_ok', '이동'), ('8-6_revival', '부활'), ('8-7_chameleon_smudge', '얼룩'), ('8-8_borrowed_eye', '보스전')]},
    {'n': 9, 'dir': 'ch09', 'title': '기억을 잇는 실', 'boss': '망각의 안개뱀', 'bkey': 'mistserpent', 'part': 2, 'star': 3, 'map': (.70, .42), 'spot': '안개 실 오두막',
     'q': '이어지는 장면에서, 기계는 앞 이야기를 기억할까?',
     'pages': [('9-1_order_matters', '순서'), ('9-2_memory_bead', '구슬'), ('9-3_fading_thread', '흐려짐'), ('9-4_gatekeeper', '문지기'), ('9-5_light_gatekeeper', '가벼운 문지기'), ('9-6_one_step_at_a_time', '느림'), ('9-7_mist_serpent', '보스전')]},
    {'n': 10, 'dir': 'ch10', 'title': '말의 조각과 의미의 지도', 'boss': '편견의 거울 마녀', 'bkey': 'mirror_witch', 'part': 3, 'star': 3, 'map': (.40, .66), 'spot': '말 가위 거리',
     'q': '기계는 말을 어떻게 숫자로 바꿀까?',
     'pages': [('10-1_words_are_numbers', '번호'), ('10-2_word_scissors', '말 가위'), ('10-3_meaning_map', '의미 지도'), ('10-4_near_and_far', '거리'), ('10-5_paths_on_the_map', '지도 위 길'), ('10-6_next_word', '다음 말'), ('10-7_mirror_witch', '거울 마녀'), ('10-8_many_meanings', '보스전')]},
    {'n': 11, 'dir': 'ch11', 'title': '주의의 시선', 'boss': '신기루 드래곤', 'bkey': 'mirage_dragon', 'part': 3, 'star': 4, 'map': (.58, .78), 'spot': '대열람실',
     'q': '긴 글에서 지금 중요한 말을 어떻게 다시 찾을까?',
     'pages': [('11-1_look_back', '다시 보기'), ('11-2_ask_find_take', '묻고 찾기'), ('11-3_read_all_at_once', '한꺼번에'), ('11-4_many_gazes', '여러 시선'), ('11-5_bigger_library', '커진 서고'), ('11-6_casting_well', '주문'), ('11-7_mirage_dragon', '신기루'), ('11-8_check_the_facts', '보스전')]},
    {'n': 12, 'dir': 'ch12', 'title': '서고 참조술과 자율 사역마', 'boss': '가면 쓴 두루마리', 'bkey': 'masked_scroll', 'part': 3, 'star': 4, 'map': (.78, .70), 'spot': '봉인 서고',
     'q': '사역마에게 일을 맡겨도 될까?',
     'pages': [('12-1_making_it_up', '지어내기'), ('12-2_library_lookup', '서고 참조'), ('12-3_familiar_tools', '도구'), ('12-4_plan_act_check', '계획'), ('12-5_misread_order', '오해'), ('12-6_masked_scroll', '두루마리'), ('12-7_keys_and_oversight', '열쇠'), ('12-8_entrust_and_answer', '최종전')]},
]

# ahnboat.xyz 카탈로그의 연구실 해설 (각 장 E 섹션 "더 깊이 — 연구실 원전")
_G = 'https://adminmrobo.github.io/'
AHNBOAT = {
    1: [('rule base에서 일하는 AI까지 · 1장 태엽 기계와 rule base', _G + 'rulebase_to_agent/1-1_rulebase.html'),
        ('rule base에서 일하는 AI까지 · 2장 머신러닝', _G + 'rulebase_to_agent/1-2_machine_learning.html'),
        ('하루의 실험실 EP.07 — 지도학습 다섯 장면', _G + 'haru_3d_classic_learning_model_01_lab/'),
        ('하루의 실험실 EP.09 — 비지도학습 다섯 장면', _G + 'haru_3d_unsupervised_learning_01_lab/'),
        ('하루의 실험실 EP.10 — 정답 대신 꿀 한 방울: 강화학습', _G + 'haru_3d_reinforcement_learning_01_lab/'),
        ('거리로 가르는 분류 대회 — LDA·KNN·SVM', _G + 'knn_svc_svm_lab/'),
        ('Fish Market Data로 쉽게 따라하는 머신러닝', _G + 'Fish_Market_Data_Machine_Learning/')],
    2: [('하루의 실험실 EP.11 — 퍼셉트론 · 비용 · 정규화', _G + 'haru_3d_neural_net_learns_01_lab/'),
        ('신경망은 틀리면서 배운다', _G + 'deep_learning_00_neural_net_learns/'),
        ('AI 점수는 무엇을 잰 것일까', _G + 'LLM_evaluation/')],
    3: [('하루의 실험실 EP.08 — 기울기 나침반', _G + 'haru_3d_optimization_01/'),
        ('하루의 실험실 EP.12 — 학습률 · 배치 · 에포크', _G + 'haru_3d_fish_market_tuning_01_lab/'),
        ('머신러닝 연구소 · 3D로 설명하는 머신러닝', _G + 'machine_learning_in_3d/')],
    4: [('Fish Market 연구실 · 머신러닝 핵심 개념 2', _G + 'fish_market_learning_epoch_etc/'),
        ('릿지와 라쏘 · 농어 무게로 배우는 과적합 막기', _G + 'Regression_ridge_lasso/'),
        ('하루의 실험실 : 뉴런의 드롭아웃', _G + 'Dropout-neural-network-tutorial/')],
    5: [('모델 채용 위원회 1차 공채 · 머신러닝', _G + 'ML_model_hiring_committee/'),
        ('AI 점수는 무엇을 잰 것일까', _G + 'LLM_evaluation/'),
        ('시계열 3부작 · ARIMA와 LSTM', _G + 'timeseries-trilogy/')],
    6: [('뉴런 반응 연구실', _G + 'neuron_reaction/'),
        ('딥러닝 A to Z · 초파리 특별편', _G + 'AI_Model_Review_Fruit_fly_special/'),
        ('뉴럴링크와 동물의 뇌', _G + 'neuralink_animal_brain_ai/')],
    7: [('역전파 연구실 · 손잡이 33개를 한 번에 돌리는 법', _G + 'backprop_lab/'),
        ('신경망 구조 도감 · 초파리 로봇 대전', _G + 'neural_network_atlas/'),
        ('신경망 연구소 · 3D로 설명하는 AI', _G + 'ai_in_3d/')],
    8: [('하루의 실험실 : 필터를 미끄러뜨리는 망 (CNN)', _G + 'CNN-neural-network-tutorial/'),
        ('신경망은 고양이를 어떻게 볼까?', _G + 'neural_see_lab/'),
        ('얼굴 알아맞히기 게임 · 20챕터로 배우는 CNN', _G + 'cnn_face_game_lab/'),
        ('금융 이상탐지 모델 보안과 적대적 공격', _G + 'my_article_04_adversarial_finance_attack/')],
    9: [('시계열 3부작 · ARIMA와 LSTM', _G + 'timeseries-trilogy/'),
        ('초파리 연구실의 딥러닝 A to Z', _G + 'AI_Model_Review/'),
        ('기억 3부작 · LLM은 어디까지 기억할 수 있을까', _G + 'llm_memory_trilogy/')],
    10: [('하루의 실험실 EP.05 : 글을 조각으로 — 토큰 나누기(BPE)', _G + 'Tokenization-BPE-tutorial/'),
         ('말을 숫자로 바꾸는 20가지 방법', _G + 'nlp20_five_floor_map/'),
         ('rule base에서 일하는 AI까지 · 단어 벡터', _G + 'rulebase_to_agent/1-5_word_vectors.html')],
    11: [('인퍼런스 스터디 · 2장 논문 트랜스포머', _G + 'inference_engineering_study/week_02_article_01/'),
         ('rule base에서 일하는 AI까지 · 트랜스포머', _G + 'rulebase_to_agent/1-6_transformer.html'),
         ('LLM의 마법 주문서 — Automate Anything', _G + 'Automate_prompt_lab/')],
    12: [('AI 에이전트 공식 속성 가이드 — 하루봇을 만들며 배우는 13장', _G + 'agentic_ai_crash_guide/'),
         ('rule base에서 일하는 AI까지 · 에이전트', _G + 'rulebase_to_agent/2-1_agent.html'),
         ('확률로 읽는 보안 사건 · 승인 기록 유출', _G + 'agent_secret_leak_lab/')],
}

# 「LLM의 마법 주문서」(Automate Anything 하루판)를 11·12장 E-2에 더한다
_SPELL = ('LLM의 마법 주문서 — Automate Anything (하루판)', 'https://adminmrobo.github.io/Automate_prompt_lab/')
for _n in (11, 12):
    AHNBOAT.setdefault(_n, []).append(_SPELL)

