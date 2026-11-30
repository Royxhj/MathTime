// 학년별 단원 목록 (교과서 단원 구성 참고). id가 있는 단원은 개념 설명과 문제가 준비된 단원이다.
MT.curriculum = [
  {
    grade: 2, color: '#e03131', icon: '🐣',
    semesters: [
      { name: '1학기', units: [
        { id: 'g2-num3', title: '세 자리 수', icon: '💯' },
        { id: 'g2-shape', title: '여러 가지 도형', icon: '🔺' },
        { id: 'g2-addsub', title: '덧셈과 뺄셈', icon: '➕' },
        { id: 'g2-cm', title: '길이 재기', icon: '📏' },
        { id: 'g2-classify', title: '분류하기', icon: '🗂️' },
        { id: 'g2-mulintro', title: '곱셈', icon: '✖️' },
      ] },
      { name: '2학기', units: [
        { id: 'g2-num4', title: '네 자리 수', icon: '🔢' },
        { id: 'g2-mul', title: '곱셈구구', icon: '🍬' },
        { id: 'g2-meter', title: '길이 재기', icon: '📐' },
        { id: 'g2-time', title: '시각과 시간', icon: '⏰' },
        { id: 'g2-table', title: '표와 그래프', icon: '📊' },
        { id: 'g2-pattern', title: '규칙 찾기', icon: '🧩' },
      ] },
    ],
  },
  {
    grade: 3, color: '#e8590c', icon: '🐥',
    semesters: [
      { name: '1학기', units: [
        { id: 'g3-addsub3', title: '덧셈과 뺄셈', icon: '➕' },
        { id: 'g3-plane', title: '평면도형', icon: '⬛' },
        { id: 'g3-div', title: '나눗셈', icon: '🍪' },
        { id: 'g3-mul1', title: '곱셈', icon: '✖️' },
        { id: 'g3-lentime', title: '길이와 시간', icon: '⏱️' },
        { id: 'g3-frac', title: '분수와 소수', icon: '🍕' },
      ] },
      { name: '2학기', units: [
        { id: 'g3-mul2', title: '곱셈', icon: '✖️' },
        { id: 'g3-divrem', title: '나눗셈', icon: '➗' },
        { id: 'g3-circle', title: '원', icon: '⭕' },
        { id: 'g3-frac2', title: '분수', icon: '🥧' },
        { id: 'g3-volwt', title: '들이와 무게', icon: '⚖️' },
        { id: 'g3-data', title: '자료의 정리', icon: '📋' },
      ] },
    ],
  },
  {
    grade: 4, color: '#2f9e44', icon: '🐸',
    semesters: [
      { name: '1학기', units: [
        { id: 'g4-bignum', title: '큰 수', icon: '🔢' },
        { id: 'g4-angle', title: '각도', icon: '📐' },
        { id: 'g4-muldiv', title: '곱셈과 나눗셈', icon: '✖️' },
        { id: 'g4-move', title: '평면도형의 이동', icon: '🔄' },
        { id: 'g4-bar', title: '막대그래프', icon: '📊' },
        { id: 'g4-pattern', title: '규칙 찾기', icon: '🧩' },
      ] },
      { name: '2학기', units: [
        { id: 'g4-fracadd', title: '분수의 덧셈과 뺄셈', icon: '🍫' },
        { id: 'g4-tri', title: '삼각형', icon: '🔺' },
        { id: 'g4-decimal', title: '소수의 덧셈과 뺄셈', icon: '🔟' },
        { id: 'g4-quad', title: '사각형', icon: '⬜' },
        { id: 'g4-line', title: '꺾은선그래프', icon: '📈' },
        { id: 'g4-polygon', title: '다각형', icon: '⬟' },
      ] },
    ],
  },
  {
    grade: 5, color: '#1c7ed6', icon: '🐬',
    semesters: [
      { name: '1학기', units: [
        { id: 'g5-mixed', title: '자연수의 혼합 계산', icon: '🧮' },
        { id: 'g5-divisor', title: '약수와 배수', icon: '🔗' },
        { id: 'g5-corr', title: '규칙과 대응', icon: '🧩' },
        { id: 'g5-reduce', title: '약분과 통분', icon: '🍰' },
        { id: 'g5-fracadd2', title: '분수의 덧셈과 뺄셈', icon: '➕' },
        { id: 'g5-area', title: '다각형의 둘레와 넓이', icon: '🟦' },
      ] },
      { name: '2학기', units: [
        { id: 'g5-range', title: '수의 범위와 어림하기', icon: '🎯' },
        { id: 'g5-fracmul', title: '분수의 곱셈', icon: '✖️' },
        { id: 'g5-congsym', title: '합동과 대칭', icon: '🦋' },
        { id: 'g5-decmul', title: '소수의 곱셈', icon: '🔟' },
        { id: 'g5-cuboid', title: '직육면체', icon: '📦' },
        { id: 'g5-avg', title: '평균과 가능성', icon: '🎲' },
      ] },
    ],
  },
  {
    grade: 6, color: '#7048e8', icon: '🦄',
    semesters: [
      { name: '1학기', units: [
        { id: 'g6-fracdiv1', title: '분수의 나눗셈', icon: '➗' },
        { id: 'g6-prism', title: '각기둥과 각뿔', icon: '🔷' },
        { id: 'g6-decdiv1', title: '소수의 나눗셈', icon: '🔟' },
        { id: 'g6-ratio', title: '비와 비율', icon: '⚖️' },
        { id: 'g6-graphs', title: '여러 가지 그래프', icon: '🥧' },
        { id: 'g6-volume', title: '직육면체의 부피와 겉넓이', icon: '📦' },
      ] },
      { name: '2학기', units: [
        { id: 'g6-fracdiv2', title: '분수의 나눗셈', icon: '➗' },
        { id: 'g6-decdiv2', title: '소수의 나눗셈', icon: '🔟' },
        { id: 'g6-space', title: '공간과 입체', icon: '🧊' },
        { id: 'g6-proportion', title: '비례식과 비례배분', icon: '🔀' },
        { id: 'g6-circle', title: '원의 넓이', icon: '⭕' },
        { id: 'g6-solids', title: '원기둥, 원뿔, 구', icon: '🥫' },
      ] },
    ],
  },
  // 중학교 (2022 개정 교육과정). grade 7은 중1
  {
    grade: 7, color: '#0c8599', icon: '🚀',
    semesters: [
      { name: '1학기', units: [
        { id: 'm1-prime', title: '소인수분해', icon: '🧬' },
        { id: 'm1-int', title: '정수와 유리수', icon: '🌡️' },
        { id: 'm1-calc', title: '정수와 유리수의 계산', icon: '➕' },
        { id: 'm1-expr', title: '문자와 식', icon: '🔤' },
        { id: 'm1-eq', title: '일차방정식', icon: '⚖️' },
        { id: 'm1-coord', title: '좌표평면과 그래프', icon: '🗺️' },
        { id: 'm1-prop', title: '정비례와 반비례', icon: '📈' },
      ] },
      { name: '2학기', units: [
        { id: 'm1-basic', title: '기본 도형과 위치 관계', icon: '📏' },
        { id: 'm1-cong', title: '작도와 합동', icon: '🧭' },
        { id: 'm1-poly', title: '다각형', icon: '🛑' },
        { id: 'm1-circle', title: '원과 부채꼴', icon: '🍕' },
        { id: 'm1-solid', title: '다면체와 회전체', icon: '🎲' },
        { id: 'm1-vol', title: '입체도형의 겉넓이와 부피', icon: '🧊' },
        { id: 'm1-stat', title: '대푯값과 자료의 정리', icon: '📊' },
        { id: 'm1-rel', title: '상대도수', icon: '📉' },
      ] },
    ],
  },
  {
    grade: 8, color: '#364fc7', icon: '🛰️',
    semesters: [
      { name: '1학기', units: [
        { id: 'm2-rat', title: '유리수와 순환소수', icon: '🔁' },
        { id: 'm2-expr', title: '식의 계산', icon: '🔤' },
        { id: 'm2-ineq', title: '일차부등식', icon: '⚖️' },
        { id: 'm2-sys', title: '연립일차방정식', icon: '🧩' },
        { id: 'm2-func', title: '일차함수와 그래프', icon: '📈' },
        { id: 'm2-line', title: '일차함수와 일차방정식', icon: '✖️' },
      ] },
      { name: '2학기', units: [
        { id: 'm2-tri', title: '삼각형의 성질', icon: '🔺' },
        { id: 'm2-quad', title: '사각형의 성질', icon: '🔷' },
        { id: 'm2-sim', title: '도형의 닮음', icon: '🔍' },
        { id: 'm2-simuse', title: '닮음의 활용', icon: '🗺️' },
        { id: 'm2-pyth', title: '피타고라스 정리', icon: '📐' },
        { id: 'm2-count', title: '경우의 수', icon: '🔢' },
        { id: 'm2-prob', title: '확률', icon: '🎲' },
      ] },
    ],
  },
  {
    grade: 9, color: '#862e9c', icon: '🎓',
    semesters: [
      { name: '1학기', units: [
        { id: 'm3-sqrt', title: '제곱근과 실수', icon: '🌱' },
        { id: 'm3-root', title: '근호를 포함한 식의 계산', icon: '🧮' },
        { id: 'm3-mul', title: '다항식의 곱셈', icon: '✖️' },
        { id: 'm3-fac', title: '인수분해', icon: '🧩' },
        { id: 'm3-quad', title: '이차방정식', icon: '🟰' },
        { id: 'm3-para', title: '이차함수와 그래프', icon: '⛲' },
        { id: 'm3-para2', title: '이차함수의 활용', icon: '🎢' },
      ] },
      { name: '2학기', units: [
        { id: 'm3-trig', title: '삼각비', icon: '📐' },
        { id: 'm3-triuse', title: '삼각비의 활용', icon: '🗼' },
        { id: 'm3-circle', title: '원과 직선', icon: '⭕' },
        { id: 'm3-angle', title: '원주각', icon: '🎯' },
        { id: 'm3-disp', title: '산포도', icon: '📊' },
        { id: 'm3-box', title: '상자그림과 산점도', icon: '📦' },
      ] },
    ],
  },
];
