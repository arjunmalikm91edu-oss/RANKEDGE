// Centralized AKTU 10-point grading logic and analytics helpers

export const TOTAL_DEGREE_CREDITS = 160;

export const AKTU_GRADE_POINTS = {
  'A+': 10,
  'A': 9,
  'B+': 8,
  'B': 7,
  'C': 6,
  'D': 5,
  'E': 4,
  'F': 0
};

export const GRADE_LIST = ['A+', 'A', 'B+', 'B', 'C', 'D', 'E', 'F'];

export function getPoints(grade) {
  return AKTU_GRADE_POINTS[grade] !== undefined ? AKTU_GRADE_POINTS[grade] : 0;
}

// Compute GPA, attempted credits, earned credits (excluding F), and total grade points
export function computeSummary(courses) {
  let attemptedCredits = 0;
  let earnedCredits = 0;
  let totalPoints = 0;
  let backlogCount = 0;

  courses.forEach((c) => {
    const cr = Number(c.credits) || 0;
    const pts = getPoints(c.grade);
    attemptedCredits += cr;
    totalPoints += cr * pts;
    if (c.grade === 'F') {
      backlogCount += 1;
    } else {
      earnedCredits += cr;
    }
  });

  const gpa = attemptedCredits > 0 ? totalPoints / attemptedCredits : 0;
  const percentage = gpa > 0 ? Math.max(0, (gpa - 0.75) * 10) : 0;

  return {
    gpa,
    percentage,
    attemptedCredits,
    earnedCredits,
    totalPoints,
    backlogCount
  };
}

// Compute SGPA for each semester that has at least 1 saved subject
export function getSemesterBreakdown(courses) {
  const result = [];
  for (let sem = 1; sem <= 8; sem++) {
    const semCourses = courses.filter((c) => Number(c.semester) === sem);
    if (semCourses.length > 0) {
      const stats = computeSummary(semCourses);
      result.push({
        semester: sem,
        count: semCourses.length,
        sgpa: stats.gpa,
        attemptedCredits: stats.attemptedCredits,
        earnedCredits: stats.earnedCredits,
        backlogCount: stats.backlogCount
      });
    }
  }
  return result;
}

// Compute AKTU Yearly GPA (YGPA) for Year 1 (Sem 1-2) through Year 4 (Sem 7-8)
export function getYearlyYGPA(courses) {
  const years = [];
  for (let year = 1; year <= 4; year++) {
    const oddSem = year * 2 - 1;
    const evenSem = year * 2;
    const yearCourses = courses.filter(
      (c) => Number(c.semester) === oddSem || Number(c.semester) === evenSem
    );
    if (yearCourses.length > 0) {
      const stats = computeSummary(yearCourses);
      years.push({
        year,
        label: `Year ${year} (Sem ${oddSem} & ${evenSem})`,
        ygpa: stats.gpa,
        earnedCredits: stats.earnedCredits,
        backlogCount: stats.backlogCount
      });
    }
  }
  return years;
}

// Compare Theory (3-4 credits) vs Lab/Practical (1-2 credits)
export function getTheoryVsLab(courses) {
  const theory = courses.filter((c) => Number(c.credits) >= 3);
  const labs = courses.filter((c) => Number(c.credits) <= 2);

  return {
    theoryAvg: computeSummary(theory).gpa,
    theoryCount: theory.length,
    labAvg: computeSummary(labs).gpa,
    labCount: labs.length
  };
}

// Count occurrences of each AKTU grade
export function getGradeDistribution(courses) {
  const counts = {};
  GRADE_LIST.forEach((g) => {
    counts[g] = 0;
  });
  courses.forEach((c) => {
    if (counts[c.grade] !== undefined) {
      counts[c.grade] += 1;
    }
  });
  return GRADE_LIST.map((grade) => ({
    grade,
    count: counts[grade],
    percent: courses.length > 0 ? Math.round((counts[grade] / courses.length) * 100) : 0
  }));
}

// AKTU Promotion & Carry-Over Safety Status
export function getPromotionStatus(cgpa, backlogCount, totalCourses) {
  if (totalCourses === 0) {
    return { status: 'neutral', title: 'No Grades Added', detail: 'Load a semester preset to evaluate academic standing.' };
  }
  if (cgpa < 5.0) {
    return { status: 'danger', title: 'Academic Risk (Below 5.0)', detail: 'Minimum 5.0 CGPA is required for regular B.Tech standing.' };
  }
  if (backlogCount > 0) {
    return {
      status: 'warning',
      title: `Carry-Over Alert (${backlogCount} Active)`,
      detail: `Clear ${backlogCount} pending F paper${backlogCount > 1 ? 's' : ''} to unlock Honours and top placement cutoffs.`
    };
  }
  return { status: 'safe', title: 'Safe Standing (0 Backlogs)', detail: 'All attempted papers cleared with regular promotion eligibility.' };
}

// Automated Placement & AKTU Honours Eligibility Engine
export function getPlacementTiers(cgpa, backlogCount) {
  const tiers = [
    { name: 'Base / Mass Recruiters', minCgpa: 6.5, requireZeroBacklogs: false },
    { name: 'Service / Analytics & AKTU Honours', minCgpa: 7.5, requireZeroBacklogs: true },
    { name: 'Product-Based Companies', minCgpa: 8.0, requireZeroBacklogs: true },
    { name: 'Top Tier / Distinction Cutoff', minCgpa: 8.5, requireZeroBacklogs: true }
  ];

  return tiers.map((tier) => {
    const cgpaOk = cgpa >= tier.minCgpa;
    const backlogOk = !tier.requireZeroBacklogs || backlogCount === 0;
    const eligible = cgpaOk && backlogOk;
    const gap = Math.max(0, tier.minCgpa - cgpa);

    let note = 'Eligible';
    if (!cgpaOk && !backlogOk) {
      note = `Need +${gap.toFixed(2)} CGPA & clear ${backlogCount} F`;
    } else if (!cgpaOk) {
      note = `Need +${gap.toFixed(2)} CGPA`;
    } else if (!backlogOk) {
      note = `Blocked by ${backlogCount} active F`;
    }

    return { ...tier, eligible, note };
  });
}

// Find active F backlogs and top 2 high-ROI subjects where upgrading boosts CGPA the most
export function getRoiInsights(courses) {
  const summary = computeSummary(courses);
  if (summary.attemptedCredits === 0) {
    return { backlogs: [], topUpgrades: [] };
  }

  const backlogs = courses
    .filter((c) => c.grade === 'F')
    .map((c) => {
      const gainToBPlus = (8 * Number(c.credits)) / summary.attemptedCredits;
      return {
        ...c,
        projectedCgpa: summary.gpa + gainToBPlus,
        cgpaGain: gainToBPlus
      };
    });

  const topUpgrades = courses
    .filter((c) => c.grade !== 'F' && c.grade !== 'A+')
    .map((c) => {
      const currentPts = getPoints(c.grade);
      const targetGrade = currentPts < 9 ? 'A' : 'A+';
      const targetPts = getPoints(targetGrade);
      const gain = ((targetPts - currentPts) * Number(c.credits)) / summary.attemptedCredits;
      return {
        ...c,
        targetGrade,
        cgpaGain: gain,
        projectedCgpa: summary.gpa + gain
      };
    })
    .sort((a, b) => b.cgpaGain - a.cgpaGain)
    .slice(0, 2);

  return { backlogs, topUpgrades };
}

// Reverse Target CGPA Solver & Max Possible CGPA Ceiling
export function solveTargetCgpa(currentPoints, attemptedCredits, targetCgpa, remainingCredits) {
  const rem = Number(remainingCredits) || 0;
  if (rem <= 0) {
    return {
      requiredSgpa: 0,
      maxPossibleCgpa: attemptedCredits > 0 ? currentPoints / attemptedCredits : 0,
      feasibility: 'done',
      label: 'No remaining credits'
    };
  }

  const totalCredits = attemptedCredits + rem;
  const requiredPoints = targetCgpa * totalCredits - currentPoints;
  const requiredSgpa = requiredPoints / rem;
  const maxPossibleCgpa = (currentPoints + rem * 10) / totalCredits;

  let feasibility = 'comfortable';
  let label = 'Comfortable Target';

  if (requiredSgpa <= 0) {
    feasibility = 'comfortable';
    label = 'Already Achieved';
  } else if (requiredSgpa <= 8.0) {
    feasibility = 'comfortable';
    label = 'Comfortable Target';
  } else if (requiredSgpa <= 9.0) {
    feasibility = 'challenging';
    label = 'Challenging — Consistent Effort Needed';
  } else if (requiredSgpa <= 10.0) {
    feasibility = 'tough';
    label = 'Very Tough — Near Perfect Grades Needed';
  } else {
    feasibility = 'impossible';
    label = 'Mathematically Above 10.0 Scale';
  }

  return {
    requiredSgpa: Math.max(0, requiredSgpa),
    maxPossibleCgpa,
    feasibility,
    label
  };
}

// AKTU Internal (30) + External (70) Marks-to-Grade Helper
export function convertMarksToAktuGrade(internalMarks, externalMarks) {
  const internal = Number(internalMarks);
  const external = Number(externalMarks);
  const total = internal + external;

  if (isNaN(internal) || isNaN(external) || internal < 0 || internal > 30 || external < 0 || external > 70) {
    return { valid: false, message: 'Enter Internal (0-30) and External (0-70).' };
  }

  // AKTU pass rule: minimum 21/70 in external AND minimum 40/100 total
  if (external < 21) {
    return {
      valid: true,
      grade: 'F',
      points: 0,
      total,
      passed: false,
      reason: `Failed external minimum (need ${21 - external} more marks out of 70).`,
      nextTarget: `Need ${21 - external} more external marks to pass.`
    };
  }

  if (total < 40) {
    return {
      valid: true,
      grade: 'F',
      points: 0,
      total,
      passed: false,
      reason: `Failed combined minimum (need ${40 - total} more total marks).`,
      nextTarget: `Need ${40 - total} more marks to reach E grade (40).`
    };
  }

  const bands = [
    { min: 90, grade: 'A+', points: 10 },
    { min: 80, grade: 'A', points: 9 },
    { min: 70, grade: 'B+', points: 8 },
    { min: 60, grade: 'B', points: 7 },
    { min: 50, grade: 'C', points: 6 },
    { min: 45, grade: 'D', points: 5 },
    { min: 40, grade: 'E', points: 4 }
  ];

  const matchedIdx = bands.findIndex((b) => total >= b.min);
  const current = bands[matchedIdx];
  const higher = matchedIdx > 0 ? bands[matchedIdx - 1] : null;

  return {
    valid: true,
    grade: current.grade,
    points: current.points,
    total,
    passed: true,
    reason: 'Passed AKTU internal + external criteria.',
    nextTarget: higher
      ? `${higher.min - total} marks away from ${higher.grade} (${higher.min}/100)`
      : 'Highest grade band achieved (A+)'
  };
}
