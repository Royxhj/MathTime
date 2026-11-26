// 학년별 단원 목록 (교과서 단원 구성 참고). id가 있는 단원은 개념 설명과 문제가 준비된 단원이다.
MT.curriculum = [
  {
    grade: 2, color: '#ff8787', icon: '🐣',
    semesters: [
      { name: '1학기', units: [
        { title: '세 자리 수', icon: '💯' },
        { title: '여러 가지 도형', icon: '🔺' },
        { id: 'g2-addsub', title: '덧셈과 뺄셈', icon: '➕' },
        { title: '길이 재기', icon: '📏' },
        { title: '분류하기', icon: '🗂️' },
        { title: '곱셈', icon: '✖️' },
      ] },
      { name: '2학기', units: [
        { title: '네 자리 수', icon: '🔢' },
        { id: 'g2-mul', title: '곱셈구구', icon: '🍬' },
        { title: '길이 재기', icon: '📐' },
        { title: '시각과 시간', icon: '⏰' },
        { title: '표와 그래프', icon: '📊' },
        { title: '규칙 찾기', icon: '🧩' },
      ] },
    ],
  },
  {
    grade: 3, color: '#ffa94d', icon: '🐥',
    semesters: [
      { name: '1학기', units: [
        { title: '덧셈과 뺄셈', icon: '➕' },
        { title: '평면도형', icon: '⬛' },
        { id: 'g3-div', title: '나눗셈', icon: '🍪' },
        { title: '곱셈', icon: '✖️' },
        { title: '길이와 시간', icon: '⏱️' },
        { id: 'g3-frac', title: '분수와 소수', icon: '🍕' },
      ] },
      { name: '2학기', units: [
        { title: '곱셈', icon: '✖️' },
        { title: '나눗셈', icon: '➗' },
        { title: '원', icon: '⭕' },
        { title: '분수', icon: '🥧' },
        { title: '들이와 무게', icon: '⚖️' },
        { title: '자료의 정리', icon: '📋' },
      ] },
    ],
  },
  {
    grade: 4, color: '#69db7c', icon: '🐸',
    semesters: [
      { name: '1학기', units: [
        { title: '큰 수', icon: '🔢' },
        { id: 'g4-angle', title: '각도', icon: '📐' },
        { title: '곱셈과 나눗셈', icon: '✖️' },
        { title: '평면도형의 이동', icon: '🔄' },
        { title: '막대그래프', icon: '📊' },
        { title: '규칙 찾기', icon: '🧩' },
      ] },
      { name: '2학기', units: [
        { id: 'g4-fracadd', title: '분수의 덧셈과 뺄셈', icon: '🍫' },
        { title: '삼각형', icon: '🔺' },
        { title: '소수의 덧셈과 뺄셈', icon: '🔟' },
        { title: '사각형', icon: '⬜' },
        { title: '꺾은선그래프', icon: '📈' },
        { title: '다각형', icon: '⬟' },
      ] },
    ],
  },
  {
    grade: 5, color: '#4dabf7', icon: '🐬',
    semesters: [
      { name: '1학기', units: [
        { title: '자연수의 혼합 계산', icon: '🧮' },
        { id: 'g5-divisor', title: '약수와 배수', icon: '🔗' },
        { title: '규칙과 대응', icon: '🧩' },
        { title: '약분과 통분', icon: '🍰' },
        { title: '분수의 덧셈과 뺄셈', icon: '➕' },
        { id: 'g5-area', title: '다각형의 둘레와 넓이', icon: '🟦' },
      ] },
      { name: '2학기', units: [
        { title: '수의 범위와 어림하기', icon: '🎯' },
        { title: '분수의 곱셈', icon: '✖️' },
        { title: '합동과 대칭', icon: '🦋' },
        { title: '소수의 곱셈', icon: '🔟' },
        { title: '직육면체', icon: '📦' },
        { title: '평균과 가능성', icon: '🎲' },
      ] },
    ],
  },
  {
    grade: 6, color: '#b197fc', icon: '🦄',
    semesters: [
      { name: '1학기', units: [
        { title: '분수의 나눗셈', icon: '➗' },
        { title: '각기둥과 각뿔', icon: '🔷' },
        { title: '소수의 나눗셈', icon: '🔟' },
        { id: 'g6-ratio', title: '비와 비율', icon: '⚖️' },
        { title: '여러 가지 그래프', icon: '🥧' },
        { title: '직육면체의 부피와 겉넓이', icon: '📦' },
      ] },
      { name: '2학기', units: [
        { title: '분수의 나눗셈', icon: '➗' },
        { title: '소수의 나눗셈', icon: '🔟' },
        { title: '공간과 입체', icon: '🧊' },
        { title: '비례식과 비례배분', icon: '🔀' },
        { id: 'g6-circle', title: '원의 넓이', icon: '⭕' },
        { title: '원기둥, 원뿔, 구', icon: '🥫' },
      ] },
    ],
  },
];
