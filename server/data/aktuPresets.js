const VALID_BRANCHES = ['CSE-DS', 'CSE', 'IT', 'ECE', 'ME'];

const GRADE_POINTS = {
  'A+': 10,
  'A': 9,
  'B+': 8,
  'B': 7,
  'C': 6,
  'D': 5,
  'E': 4,
  'F': 0
};

const AKTU_PRESETS = {
  'CSE-DS': {
    1: [
      { code: 'BAS101', name: 'Engineering Physics', credits: 4, grade: 'A' },
      { code: 'BAS103', name: 'Engineering Mathematics-I', credits: 4, grade: 'A+' },
      { code: 'BEE101', name: 'Fundamentals of Electrical Engineering', credits: 3, grade: 'B+' },
      { code: 'BCS101', name: 'Programming for Problem Solving', credits: 3, grade: 'A+' },
      { code: 'BAS104', name: 'Environment and Ecology', credits: 3, grade: 'A' },
      { code: 'BCS151', name: 'Programming for Problem Solving Lab', credits: 1, grade: 'A+' },
      { code: 'BAS151', name: 'Engineering Physics Lab', credits: 1, grade: 'A' },
      { code: 'BCE151', name: 'Engineering Graphics & Design Lab', credits: 2, grade: 'A' }
    ],
    2: [
      { code: 'BAS202', name: 'Engineering Chemistry', credits: 4, grade: 'A' },
      { code: 'BAS203', name: 'Engineering Mathematics-II', credits: 4, grade: 'A' },
      { code: 'BEC201', name: 'Fundamentals of Electronics Engineering', credits: 3, grade: 'B+' },
      { code: 'BME201', name: 'Fundamentals of Mechanical Engineering', credits: 3, grade: 'B+' },
      { code: 'BAS205', name: 'Soft Skills', credits: 3, grade: 'A+' },
      { code: 'BAS252', name: 'Engineering Chemistry Lab', credits: 1, grade: 'A' },
      { code: 'BEC251', name: 'Basic Electronics Lab', credits: 1, grade: 'A' },
      { code: 'BWS251', name: 'Workshop Practice Lab', credits: 2, grade: 'A+' }
    ],
    3: [
      { code: 'BAS303', name: 'Mathematics-IV', credits: 4, grade: 'A' },
      { code: 'BCS301', name: 'Data Structures', credits: 4, grade: 'A+' },
      { code: 'BCS302', name: 'Computer Organization and Architecture', credits: 4, grade: 'A' },
      { code: 'BCS303', name: 'Discrete Structures & Theory of Logic', credits: 3, grade: 'B+' },
      { code: 'BVE301', name: 'Universal Human Values', credits: 3, grade: 'A+' },
      { code: 'BCS351', name: 'Data Structures Lab', credits: 1, grade: 'A+' },
      { code: 'BCS352', name: 'Computer Organization Lab', credits: 1, grade: 'A' },
      { code: 'BCS353', name: 'Web Designing Workshop', credits: 1, grade: 'A+' },
      { code: 'BCC301', name: 'Cyber Security', credits: 2, grade: 'A' }
    ],
    4: [
      { code: 'BOE410', name: 'Digital Electronics', credits: 4, grade: 'A' },
      { code: 'BCS401', name: 'Operating Systems', credits: 4, grade: 'A' },
      { code: 'BCS402', name: 'Theory of Automata and Formal Languages', credits: 4, grade: 'B+' },
      { code: 'BCS403', name: 'Object Oriented Programming with Java', credits: 3, grade: 'A+' },
      { code: 'BAS401', name: 'Technical Communication', credits: 3, grade: 'A' },
      { code: 'BCS451', name: 'Operating Systems Lab', credits: 1, grade: 'A+' },
      { code: 'BCS452', name: 'Java Programming Lab', credits: 1, grade: 'A+' },
      { code: 'BCC402', name: 'Python Programming', credits: 2, grade: 'A+' }
    ]
  },
  'CSE': {
    1: [
      { code: 'BAS101', name: 'Engineering Physics', credits: 4, grade: 'A' },
      { code: 'BAS103', name: 'Engineering Mathematics-I', credits: 4, grade: 'A' },
      { code: 'BEE101', name: 'Fundamentals of Electrical Engineering', credits: 3, grade: 'B+' },
      { code: 'BCS101', name: 'Programming for Problem Solving', credits: 3, grade: 'A+' },
      { code: 'BAS104', name: 'Environment and Ecology', credits: 3, grade: 'A' },
      { code: 'BCS151', name: 'Programming Lab', credits: 1, grade: 'A+' }
    ],
    2: [
      { code: 'BAS202', name: 'Engineering Chemistry', credits: 4, grade: 'A' },
      { code: 'BAS203', name: 'Engineering Mathematics-II', credits: 4, grade: 'A' },
      { code: 'BEC201', name: 'Fundamentals of Electronics Engineering', credits: 3, grade: 'B+' },
      { code: 'BME201', name: 'Fundamentals of Mechanical Engineering', credits: 3, grade: 'B+' },
      { code: 'BAS205', name: 'Soft Skills', credits: 3, grade: 'A+' }
    ],
    3: [
      { code: 'BAS303', name: 'Mathematics-IV', credits: 4, grade: 'A' },
      { code: 'BCS301', name: 'Data Structures', credits: 4, grade: 'A+' },
      { code: 'BCS302', name: 'Computer Organization and Architecture', credits: 4, grade: 'A' },
      { code: 'BCS303', name: 'Discrete Structures & Theory of Logic', credits: 3, grade: 'B+' },
      { code: 'BCS353', name: 'Web Designing Workshop', credits: 1, grade: 'A+' }
    ]
  },
  'IT': {
    1: [
      { code: 'BAS101', name: 'Engineering Physics', credits: 4, grade: 'A' },
      { code: 'BAS103', name: 'Engineering Mathematics-I', credits: 4, grade: 'A' },
      { code: 'BCS101', name: 'Programming for Problem Solving', credits: 3, grade: 'A+' },
      { code: 'BEE101', name: 'Fundamentals of Electrical Engineering', credits: 3, grade: 'B+' }
    ],
    2: [
      { code: 'BAS202', name: 'Engineering Chemistry', credits: 4, grade: 'A' },
      { code: 'BAS203', name: 'Engineering Mathematics-II', credits: 4, grade: 'A' },
      { code: 'BEC201', name: 'Fundamentals of Electronics Engineering', credits: 3, grade: 'B+' },
      { code: 'BAS205', name: 'Soft Skills', credits: 3, grade: 'A+' }
    ],
    3: [
      { code: 'BAS303', name: 'Mathematics-IV', credits: 4, grade: 'A' },
      { code: 'BCS301', name: 'Data Structures', credits: 4, grade: 'A+' },
      { code: 'BCS302', name: 'Computer Organization and Architecture', credits: 4, grade: 'A' },
      { code: 'BCS353', name: 'Web Designing Workshop', credits: 1, grade: 'A+' }
    ]
  },
  'ECE': {
    1: [
      { code: 'BAS101', name: 'Engineering Physics', credits: 4, grade: 'A' },
      { code: 'BAS103', name: 'Engineering Mathematics-I', credits: 4, grade: 'A' },
      { code: 'BEE101', name: 'Fundamentals of Electrical Engineering', credits: 3, grade: 'A' },
      { code: 'BCS101', name: 'Programming for Problem Solving', credits: 3, grade: 'B+' }
    ],
    2: [
      { code: 'BAS202', name: 'Engineering Chemistry', credits: 4, grade: 'A' },
      { code: 'BAS203', name: 'Engineering Mathematics-II', credits: 4, grade: 'A' },
      { code: 'BEC201', name: 'Fundamentals of Electronics Engineering', credits: 3, grade: 'A+' }
    ],
    3: [
      { code: 'BEC301', name: 'Electronic Devices', credits: 4, grade: 'A' },
      { code: 'BEC302', name: 'Digital System Design', credits: 4, grade: 'A+' },
      { code: 'BEC303', name: 'Network Analysis and Synthesis', credits: 3, grade: 'B+' }
    ]
  },
  'ME': {
    1: [
      { code: 'BAS101', name: 'Engineering Physics', credits: 4, grade: 'A' },
      { code: 'BAS103', name: 'Engineering Mathematics-I', credits: 4, grade: 'A' },
      { code: 'BME101', name: 'Fundamentals of Mechanical Engineering', credits: 3, grade: 'A+' }
    ],
    2: [
      { code: 'BAS202', name: 'Engineering Chemistry', credits: 4, grade: 'A' },
      { code: 'BAS203', name: 'Engineering Mathematics-II', credits: 4, grade: 'A' },
      { code: 'BEE201', name: 'Fundamentals of Electrical Engineering', credits: 3, grade: 'B+' }
    ],
    3: [
      { code: 'BME301', name: 'Thermodynamics', credits: 4, grade: 'A' },
      { code: 'BME302', name: 'Fluid Mechanics and Fluid Machines', credits: 4, grade: 'B+' },
      { code: 'BME303', name: 'Materials Engineering', credits: 3, grade: 'A' }
    ]
  }
};

function getPresetCourses(branch, semesterNumber) {
  const branchMap = AKTU_PRESETS[branch] || AKTU_PRESETS['CSE-DS'];
  if (branchMap[semesterNumber]) {
    return branchMap[semesterNumber];
  }
  return AKTU_PRESETS['CSE-DS'][semesterNumber] || [
    { code: `SUB${semesterNumber}01`, name: `Core Engineering Subject ${semesterNumber}.1`, credits: 4, grade: 'A' },
    { code: `SUB${semesterNumber}02`, name: `Core Engineering Subject ${semesterNumber}.2`, credits: 4, grade: 'B+' },
    { code: `SUB${semesterNumber}03`, name: `Department Elective ${semesterNumber}.3`, credits: 3, grade: 'A' },
    { code: `LAB${semesterNumber}51`, name: `Practical Lab ${semesterNumber}.1`, credits: 2, grade: 'A+' }
  ];
}

module.exports = { VALID_BRANCHES, GRADE_POINTS, AKTU_PRESETS, getPresetCourses };
