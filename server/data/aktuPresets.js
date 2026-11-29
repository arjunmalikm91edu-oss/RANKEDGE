const AKTU_PRESETS = {
  1: [
    { code: 'BAS101', name: 'Engineering Physics', credits: 4, defaultGrade: 'B+' },
    { code: 'BAS103', name: 'Engineering Mathematics I', credits: 4, defaultGrade: 'A' },
    { code: 'BEE101', name: 'Fundamentals of Electrical Engineering', credits: 3, defaultGrade: 'B' },
    { code: 'BCS101', name: 'Programming for Problem Solving', credits: 3, defaultGrade: 'A' },
    { code: 'BAS104', name: 'Environment and Ecology', credits: 3, defaultGrade: 'B+' },
    { code: 'BAS151', name: 'Engineering Physics Lab', credits: 1, defaultGrade: 'A+' },
    { code: 'BEE151', name: 'Basic Electrical Engineering Lab', credits: 1, defaultGrade: 'A' },
    { code: 'BCS151', name: 'Programming for Problem Solving Lab', credits: 1, defaultGrade: 'A+' },
    { code: 'BCE151', name: 'Engineering Graphics and Design Lab', credits: 2, defaultGrade: 'A' }
  ],
  2: [
    { code: 'BAS202', name: 'Engineering Chemistry', credits: 4, defaultGrade: 'B+' },
    { code: 'BAS203', name: 'Engineering Mathematics II', credits: 4, defaultGrade: 'B+' },
    { code: 'BEC201', name: 'Fundamentals of Electronics Engineering', credits: 3, defaultGrade: 'B' },
    { code: 'BME201', name: 'Fundamentals of Mechanical Engineering', credits: 3, defaultGrade: 'B+' },
    { code: 'BAS205', name: 'Soft Skills', credits: 3, defaultGrade: 'A' },
    { code: 'BAS252', name: 'Engineering Chemistry Lab', credits: 1, defaultGrade: 'A' },
    { code: 'BEC251', name: 'Basic Electronics Engineering Lab', credits: 1, defaultGrade: 'A+' },
    { code: 'BAS255', name: 'English Language Lab', credits: 1, defaultGrade: 'A+' },
    { code: 'BWS251', name: 'Workshop Practice Lab', credits: 2, defaultGrade: 'A' }
  ],
  3: [
    { code: 'BAS303', name: 'Mathematics IV', credits: 4, defaultGrade: 'B+' },
    { code: 'BCS301', name: 'Data Structures', credits: 4, defaultGrade: 'A' },
    { code: 'BCS302', name: 'Computer Organization and Architecture', credits: 4, defaultGrade: 'B' },
    { code: 'BCS303', name: 'Discrete Structures and Theory of Logic', credits: 3, defaultGrade: 'B+' },
    { code: 'BOE304', name: 'Energy Science / Open Elective', credits: 3, defaultGrade: 'B+' },
    { code: 'BCC302', name: 'Python Programming', credits: 2, defaultGrade: 'A' },
    { code: 'BCS351', name: 'Data Structures Lab', credits: 1, defaultGrade: 'A+' },
    { code: 'BCS352', name: 'Computer Organization Lab', credits: 1, defaultGrade: 'A' },
    { code: 'BCS353', name: 'Web Designing Workshop', credits: 1, defaultGrade: 'A+' },
    { code: 'BCC351', name: 'Mini Project / Internship Assessment', credits: 2, defaultGrade: 'A' }
  ],
  4: [
    { code: 'BCS401', name: 'Operating Systems', credits: 4, defaultGrade: 'B+' },
    { code: 'BCS402', name: 'Theory of Automata and Formal Languages', credits: 4, defaultGrade: 'B+' },
    { code: 'BCS403', name: 'Object Oriented Programming with Java', credits: 3, defaultGrade: 'A' },
    { code: 'BVE401', name: 'Universal Human Values', credits: 3, defaultGrade: 'A' },
    { code: 'BOE410', name: 'Digital Electronics / Science Elective', credits: 4, defaultGrade: 'B' },
    { code: 'BCC401', name: 'Cyber Security', credits: 2, defaultGrade: 'A' },
    { code: 'BCS451', name: 'Operating Systems Lab', credits: 1, defaultGrade: 'A+' },
    { code: 'BCS452', name: 'Java Programming Lab', credits: 1, defaultGrade: 'A+' },
    { code: 'BCS453', name: 'Mini Project / Data Science Lab', credits: 1, defaultGrade: 'A' }
  ]
};

const VALID_GRADES = ['A+', 'A', 'B+', 'B', 'C', 'D', 'E', 'F'];
const VALID_BRANCHES = ['CSE-DS', 'CSE', 'IT', 'ECE', 'ME'];

module.exports = { AKTU_PRESETS, VALID_GRADES, VALID_BRANCHES };
