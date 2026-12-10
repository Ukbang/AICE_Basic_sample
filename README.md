# AICE Basic Sample

AICE Basic 대비용 연습 문제 웹사이트입니다. 분류 5세트와 회귀 4세트를 안내하며, 각 카드에 AICE 샘플 문항과 자체 제작 연습문제를 표시합니다. 분류 SET 04 ‘심혈관질환 발생 위험 예측’은 [AICE 공식 샘플 목록](https://aice.study/certi/practice/examRoom)의 Basic 분류 #2에서 볼 수 있습니다.

**Live**: https://ukbang.github.io/AICE_Basic_sample/

## 구성

```
web/
├── index.html                  # 홈 허브 (분류/회귀 전체 목록)
├── classification/
│   ├── classification_1.html   # [문제 분류#1] 고객별 콘텐츠 취향 예측 (12문항)
│   ├── classification_2.html   # [문제 분류#2] 고객별 콘텐츠 취향 예측 (15문항)
│   ├── classification_3.html   # [문제 분류#3] 고객별 콘텐츠 취향 예측 (15문항)
│   ├── classification_4.html   # 기존 호텔 문제 링크를 classification_5.html로 이동
│   └── classification_5.html   # [문제 분류#5] 호텔 예약 취소 예측 (15문항)
└── regression/
    ├── regression_1.html       # [문제 회귀#1] 통신 이용요금 예측 (11문항)
    ├── regression_2.html       # [문제 회귀#2] 통신 이용요금 예측 (15문항)
    ├── regression_3.html       # [문제 회귀#3] 통신 이용요금 예측 (15문항)
    └── regression_4.html       # [문제 회귀#4] 서울 따릉이 대여량 예측 (15문항)
```

## 기능

- 문항별 개요 → 풀이 → 저장 흐름 (풀이 중에는 정답 여부를 보여주지 않고 입력 여부만 표시)
- SET 01–03은 마지막 문항에서 전체 자동 채점합니다. 100점 만점에 80점 이상이 합격 기준입니다.
- 자체 제작 연습문제인 분류 SET 05와 회귀 SET 04는 개요에서 실습 CSV를 제공합니다. 1~10번은 자동 채점하고 11~15번은 AIDU 실행 예시를 보여 줍니다.
- 채점 결과 화면: 도넛 차트 + 합격/불합격 배지, 문항별 정답/오답 카드(클릭 시 해설 토글)
- 채점 후에는 홈으로만 이동 가능 (이전 문항 재접근 불가)

## 기술

- 순수 HTML / CSS / JS로 작성된 정적 사이트 (빌드 도구 불필요)
- 문제 데이터는 각 페이지에 `<script type="application/json">`으로 내장
- 폰트는 [Pretendard](https://github.com/orioncactus/pretendard) CDN 사용

## 로컬 실행

```bash
python3 -m http.server 8000
# http://localhost:8000 접속
```
