// Sample data for the 1st Half 2027 rating period (January to June).
// Based on the real MSUN OPCR / IPCR forms. Names marked "sample" are made up.
import type {
  ApcrTask,
  Appeal,
  Dept,
  FileRef,
  Grade,
  IpcrForm,
  IpcrTask,
  Office,
  OpcrForm,
  OpcrTask,
  Section,
  State,
  User,
} from "./types";

const T = (d: string, time = "09:00") =>
  new Date(`${d}T${time}:00+08:00`).toISOString();
const G = (q: number | null, e: number | null, t: number | null): Grade => ({
  q,
  e,
  t,
});
const NG: Grade = { q: null, e: null, t: null };
let fid = 0;
const F = (name: string, at: string, by: string, size = "420 KB"): FileRef => ({
  id: `f${++fid}`,
  name,
  size,
  uploadedAt: at,
  by,
});

// ---------------------------------------------------------------- people
export const USERS: User[] = [
  {
    id: "ohrm",
    empId: "20249001",
    password: "ohrm123",
    name: "OHRM Admin",
    last: "Admin",
    initials: "OH",
    role: "ohrm",
    office: "OHRM",
    position: "Administrator",
  },
  {
    id: "ome",
    empId: "20249002",
    password: "ome123",
    name: "Albert A. Alonzo, LPT, DBM",
    last: "Alonzo",
    initials: "AA",
    role: "ome",
    office: "OME",
    position: "Director, OME",
  },
  // college deans (real names given by Ken)
  {
    id: "coronel",
    empId: "20249010",
    password: "dean123",
    name: "Lilibeth P. Coronel, DIT",
    last: "Coronel",
    initials: "LC",
    role: "dean",
    office: "CBIT",
    position: "Dean",
  },
  {
    id: "arriesgado",
    empId: "20249013",
    password: "dean123",
    name: "Dan M. Arriesgado, Ph.D.",
    last: "Arriesgado",
    initials: "DA",
    role: "dean",
    office: "CFMS",
    position: "Dean",
  },
  {
    id: "aspe",
    empId: "20249014",
    password: "dean123",
    name: "Nonillon M. Aspe, Ph.D.",
    last: "Aspe",
    initials: "NA",
    role: "dean",
    office: "CELS",
    position: "Dean",
  },
  {
    id: "emperador",
    empId: "20249015",
    password: "dean123",
    name: "Emmylou A. Emperador, Ph.D.",
    last: "Emperador",
    initials: "EE",
    role: "dean",
    office: "CESS",
    position: "Dean",
  },
  // CBIT chairpersons and faculty (sample)
  {
    id: "jehanie",
    empId: "20249011",
    password: "chair123",
    name: "Jehanie",
    last: "Jehanie",
    initials: "JE",
    role: "chair",
    office: "CBIT",
    dept: "BSIT",
    position: "Chairperson",
  },
  {
    id: "mendoza",
    empId: "20249012",
    password: "chair123",
    name: "Carlo Mendoza",
    last: "Mendoza",
    initials: "CM",
    role: "chair",
    office: "CBIT",
    dept: "MKTG",
    position: "Chairperson",
  },
  {
    id: "juan",
    empId: "20240001",
    password: "faculty123",
    name: "Juan Dela Cruz",
    last: "Dela Cruz",
    initials: "JD",
    role: "employee",
    office: "CBIT",
    dept: "BSIT",
    position: "Faculty",
  },
  {
    id: "ana",
    empId: "20240002",
    password: "faculty123",
    name: "Ana Reyes",
    last: "Reyes",
    initials: "AR",
    role: "employee",
    office: "CBIT",
    dept: "BSIT",
    position: "Faculty",
  },
  {
    id: "liza",
    empId: "20240003",
    password: "faculty123",
    name: "Liza Bautista",
    last: "Bautista",
    initials: "LB",
    role: "employee",
    office: "CBIT",
    dept: "MKTG",
    position: "Faculty",
  },
  {
    id: "mark",
    empId: "20240004",
    password: "faculty123",
    name: "Mark Villanueva",
    last: "Villanueva",
    initials: "MV",
    role: "employee",
    office: "CBIT",
    dept: "MKTG",
    position: "Faculty",
  },
  // faculty in the other colleges (sample)
  {
    id: "santiago",
    empId: "20240021",
    password: "faculty123",
    name: "Joy Santiago",
    last: "Santiago",
    initials: "JS",
    role: "employee",
    office: "CELS",
    position: "Faculty",
  },
  {
    id: "ortiz",
    empId: "20240022",
    password: "faculty123",
    name: "Ben Ortiz",
    last: "Ortiz",
    initials: "BO",
    role: "employee",
    office: "CELS",
    position: "Faculty",
  },
  {
    id: "navarro",
    empId: "20240023",
    password: "faculty123",
    name: "Leo Navarro",
    last: "Navarro",
    initials: "LN",
    role: "employee",
    office: "CFMS",
    position: "Faculty",
  },
  {
    id: "flores",
    empId: "20240024",
    password: "faculty123",
    name: "Rina Flores",
    last: "Flores",
    initials: "RF",
    role: "employee",
    office: "CFMS",
    position: "Faculty",
  },
  {
    id: "torres",
    empId: "20240025",
    password: "faculty123",
    name: "Mae Torres",
    last: "Torres",
    initials: "MT",
    role: "employee",
    office: "CESS",
    position: "Faculty",
  },
  {
    id: "garcia",
    empId: "20240026",
    password: "faculty123",
    name: "Paul Garcia",
    last: "Garcia",
    initials: "PG",
    role: "employee",
    office: "CESS",
    position: "Faculty",
  },
  // OHRM (non-teaching office, sample)
  {
    id: "gonzales",
    empId: "20249020",
    password: "head123",
    name: "Rosa Gonzales",
    last: "Gonzales",
    initials: "RG",
    role: "head",
    office: "OHRM",
    position: "Head",
  },
  {
    id: "paolo",
    empId: "20240010",
    password: "staff123",
    name: "Paolo Ramos",
    last: "Ramos",
    initials: "PR",
    role: "employee",
    office: "OHRM",
    position: "Staff",
  },
  {
    id: "grace",
    empId: "20240011",
    password: "staff123",
    name: "Grace Lim",
    last: "Lim",
    initials: "GL",
    role: "employee",
    office: "OHRM",
    position: "Staff",
  },
  // Vice Chancellor (OVCAA)
  {
    id: "aquino",
    empId: "20249030",
    password: "ovcaa123",
    name: "Dr. Ramon Aquino",
    last: "Aquino",
    initials: "RA",
    role: "ovcaa",
    office: "OVCAA",
    position: "VC, Academic Affairs",
  },
];

// Campus email for each account (used for "Forgot password" codes)
const clean = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "");
const mail = (u: User) => {
  const first = clean(u.name.replace(/^(Dr\.|Engr\.)\s*/, "").split(/\s+/)[0]);
  const last = clean(u.last);
  return `${first === last ? first : `${first}.${last}`}@msunaawan.edu.ph`;
};
USERS.forEach((u) => {
  u.email = u.id === "ohrm" ? "ohrm@msunaawan.edu.ph" : mail(u);
});

// Campus HR list: employees who do not have a MyPerf account yet (OHRM adds them in "Add account")
const DIRECTORY = [
  {
    empId: "20240031",
    name: "Maria Santos",
    position: "Faculty",
    office: "CBIT",
    dept: "BSIT",
    email: "maria.santos@msunaawan.edu.ph",
  },
  {
    empId: "20240032",
    name: "Nina Cruz",
    position: "Faculty",
    office: "CBIT",
    dept: "MKTG",
    email: "nina.cruz@msunaawan.edu.ph",
  },
  {
    empId: "20240033",
    name: "Carla Mendez",
    position: "Staff",
    office: "OHRM",
    email: "carla.mendez@msunaawan.edu.ph",
  },
  {
    empId: "20240034",
    name: "Ramil Ocampo",
    position: "Faculty",
    office: "CFMS",
    email: "ramil.ocampo@msunaawan.edu.ph",
  },
  {
    empId: "20240035",
    name: "Leah Gomez",
    position: "Faculty",
    office: "CELS",
    email: "leah.gomez@msunaawan.edu.ph",
  },
  {
    empId: "20240036",
    name: "Ivan Reyes",
    position: "Faculty",
    office: "CESS",
    email: "ivan.reyes@msunaawan.edu.ph",
  },
];

export const OFFICES: Office[] = [
  {
    code: "CBIT",
    name: "College of Business and Information Technology",
    kind: "college",
    headId: "coronel",
    checker: "ovcaa",
  },
  {
    code: "CFMS",
    name: "College of Fisheries and Marine Sciences",
    kind: "college",
    headId: "arriesgado",
    checker: "ovcaa",
  },
  {
    code: "CELS",
    name: "College of Environment and Life Sciences",
    kind: "college",
    headId: "aspe",
    checker: "ovcaa",
  },
  {
    code: "CESS",
    name: "College of Education and Social Sciences",
    kind: "college",
    headId: "emperador",
    checker: "ovcaa",
  },
  {
    code: "OHRM",
    name: "Office of Human Resource Management",
    kind: "office",
    headId: "gonzales",
    checker: "ovcaa",
  },
];

export const DEPTS: Dept[] = [
  {
    code: "BSIT",
    name: "BS Information Technology",
    office: "CBIT",
    chairId: "jehanie",
  },
  { code: "MKTG", name: "Marketing", office: "CBIT", chairId: "mendoza" },
];

// ---------------------------------------------------------------- APCR
const COLLEGES = ["CBIT", "CFMS", "CELS", "CESS"];
const A = (
  id: string,
  section: Section,
  mfo: string,
  pap: string,
  measure: string,
  target: string,
  divisions: string[]
): ApcrTask => ({ id, section, mfo, pap, measure, target, divisions });

export const APCR: ApcrTask[] = [
  A(
    "a1",
    "Strategic",
    "Raise board/licensure exam passing rate",
    "Board exam review program",
    "Passing rate",
    "80%",
    COLLEGES
  ),
  A(
    "a2",
    "Strategic",
    "Publish research in indexed journals",
    "Research publication",
    "Papers published",
    "5",
    COLLEGES
  ),
  A(
    "a3",
    "Strategic",
    "Run extension programs with partner schools",
    "Extension services",
    "Programs run",
    "4",
    COLLEGES
  ),
  A(
    "a4",
    "Strategic",
    "Prepare programs for accreditation",
    "Accreditation",
    "Programs at Level II or higher",
    "2",
    COLLEGES
  ),
  A(
    "a5",
    "Core",
    "Graduate students within normal length",
    "Instruction",
    "Graduation rate",
    "75%",
    COLLEGES
  ),
  A(
    "a6",
    "Core",
    "Teach all classes as scheduled",
    "Instruction",
    "Classes held as scheduled",
    "98%",
    COLLEGES
  ),
  A(
    "a7",
    "Core",
    "Submit grades within the deadline",
    "Instruction",
    "Grade sheets on time",
    "100%",
    COLLEGES
  ),
  A(
    "a8",
    "Core",
    "Place students in internships",
    "Student services",
    "Students placed",
    "95%",
    COLLEGES
  ),
  A(
    "a9",
    "Support",
    "Submit SALN on time",
    "Regulatory reporting",
    "SALN on time",
    "100%",
    [...COLLEGES, "OHRM"]
  ),
  A(
    "a10",
    "Support",
    "Hold faculty development seminar",
    "Faculty development",
    "Seminars held",
    "1",
    COLLEGES
  ),
  A(
    "a11",
    "Strategic",
    "Implement the PRAISE awards scheme",
    "PRAISE",
    "Awards cycle completed",
    "1",
    ["OHRM"]
  ),
  A(
    "a12",
    "Strategic",
    "Consolidate OPCRs and IPCRs of all offices",
    "SPMS",
    "Offices consolidated",
    "100%",
    ["OHRM"]
  ),
  A(
    "a13",
    "Strategic",
    "Hold gender audit orientation",
    "GAD",
    "Orientations held",
    "1",
    ["OHRM"]
  ),
  A(
    "a14",
    "Strategic",
    "Document HR processes",
    "HR systems",
    "Processes documented",
    "5",
    ["OHRM"]
  ),
  A(
    "a15",
    "Core",
    "Update personnel 201 files",
    "HR records",
    "201 files complete",
    "90%",
    ["OHRM"]
  ),
  A(
    "a16",
    "Core",
    "Process leave applications within 3 days",
    "HR services",
    "Processed on time",
    "95%",
    ["OHRM"]
  ),
  A(
    "a17",
    "Core",
    "Fill vacancies within 60 days",
    "Talent acquisition",
    "Vacancies filled on time",
    "80%",
    ["OHRM"]
  ),
  A(
    "a18",
    "Core",
    "Run learning and development sessions",
    "Learning and development",
    "Sessions held",
    "4",
    ["OHRM"]
  ),
  A(
    "a19",
    "Support",
    "Conduct SPMS orientation",
    "SPMS",
    "Orientations held",
    "2",
    ["OHRM"]
  ),
];

// ---------------------------------------------------------------- OPCR tasks (from the APCR)
const DEADLINES: Record<string, string> = {
  a1: "2027-06-15",
  a2: "2027-06-30",
  a3: "2027-05-31",
  a4: "2027-06-30",
  a5: "2027-06-30",
  a6: "2027-06-15",
  a7: "2027-06-25",
  a8: "2027-06-10",
  a9: "2027-04-30",
  a10: "2027-05-31",
  a11: "2027-06-30",
  a12: "2027-06-30",
  a13: "2027-03-31",
  a14: "2027-06-30",
  a15: "2027-06-30",
  a16: "2027-06-30",
  a17: "2027-06-30",
  a18: "2027-06-30",
  a19: "2027-03-31",
};

function buildOpcr(): OpcrTask[] {
  const out: OpcrTask[] = [];
  for (const a of APCR) {
    for (const office of a.divisions) {
      out.push({
        id: `${office}-${a.id}`,
        office,
        apcrId: a.id,
        section: a.section,
        task: a.mfo,
        measure: a.measure,
        target: a.target,
        deadline: DEADLINES[a.id],
        weight: 10,
        assignees: [],
        evidence: [],
        grade: { ...NG },
      });
    }
  }
  return out;
}

const OPCR = buildOpcr();
const op = (id: string) => OPCR.find((t) => t.id === id)!;

// Actual accomplishments typed by the Dean (only on OPCRs already submitted)
const ACTUAL: Record<string, string> = {
  "80%": "84%",
  "5": "6",
  "4": "4",
  "2": "2",
  "75%": "78%",
  "98%": "99%",
  "100%": "100%",
  "95%": "96%",
  "1": "1",
  "90%": "92%",
};
const actualOf = (target: string) => ACTUAL[target] ?? target;

// CBIT: departments assigned + office evidence (9 of 10)
const cbitAssign: Record<string, string[]> = {
  a1: ["BSIT"],
  a2: ["BSIT", "MKTG"],
  a3: ["BSIT"],
  a4: ["BSIT", "MKTG"],
  a5: ["BSIT", "MKTG"],
  a6: ["BSIT", "MKTG"],
  a7: ["BSIT", "MKTG"],
  a8: ["MKTG"],
  a9: ["BSIT", "MKTG"],
  a10: ["MKTG"],
};
Object.entries(cbitAssign).forEach(([a, d]) => (op(`CBIT-${a}`).assignees = d));
const cbitFiles: Record<string, string> = {
  a1: "board-exam-summary.pdf",
  a2: "publications-list.pdf",
  a3: "extension-report.pdf",
  a4: "accreditation-status.pdf",
  a5: "graduates-list.pdf",
  a6: "class-monitoring.pdf",
  a7: "grade-sheets.pdf",
  a8: "ojt-placements.pdf",
  a9: "saln-receipts.pdf",
};
Object.entries(cbitFiles).forEach(
  ([a, n], i) =>
    (op(`CBIT-${a}`).evidence = [
      F(n, T("2027-07-0" + (1 + (i % 6)), "10:15"), "coronel"),
    ])
);

// OHRM: staff assigned + office evidence (9 of 10)
const ohrmAssign: Record<string, string[]> = {
  a11: [],
  a12: ["grace"],
  a13: ["paolo"],
  a14: [],
  a15: ["paolo"],
  a16: [],
  a17: ["grace"],
  a18: ["grace"],
  a9: ["paolo", "grace"],
  a19: ["grace"],
};
Object.entries(ohrmAssign).forEach(([a, s]) => (op(`OHRM-${a}`).assignees = s));
const ohrmFiles: Record<string, string> = {
  a11: "praise-awards-report.pdf",
  a12: "spms-consolidation.xlsx",
  a13: "gad-orientation.pdf",
  a14: "hr-process-manual.pdf",
  a15: "201-files-audit.pdf",
  a16: "leave-log-jan-jun.pdf",
  a17: "recruitment-report.pdf",
  a18: "l-and-d-report.pdf",
  a9: "saln-ohrm.pdf",
};
Object.entries(ohrmFiles).forEach(
  ([a, n], i) =>
    (op(`OHRM-${a}`).evidence = [
      F(n, T("2027-07-0" + (1 + (i % 6)), "14:20"), "gonzales"),
    ])
);

// CELS: submitted and graded by the OVCAA (4.33)
const celsGrades: [number, number, number][] = [
  [5, 4, 5],
  [4, 4, 4],
  [5, 5, 4],
  [4, 4, 5],
  [4, 5, 4],
  [5, 5, 5],
  [4, 4, 4],
  [5, 4, 4],
  [5, 5, 4],
  [4, 4, 4],
];
OPCR.filter((t) => t.office === "CELS").forEach((t, i) => {
  t.evidence = [
    F(`cels-${t.apcrId}-report.pdf`, T("2027-06-28", "11:00"), "aspe"),
  ];
  t.grade = G(...celsGrades[i]);
  t.actual = actualOf(t.target);
});
// CFMS: submitted, waiting for the OVCAA
OPCR.filter((t) => t.office === "CFMS").forEach((t) => {
  t.evidence = [
    F(`cfms-${t.apcrId}-report.pdf`, T("2027-07-05", "15:30"), "arriesgado"),
  ];
  t.actual = actualOf(t.target);
});
// CESS: a few files so far
OPCR.filter((t) => t.office === "CESS")
  .slice(0, 4)
  .forEach(
    (t) =>
      (t.evidence = [
        F(`cess-${t.apcrId}.pdf`, T("2027-06-20", "09:30"), "emperador"),
      ])
  );

// ---------------------------------------------------------------- IPCR tasks
let iid = 0;
type Row = [Section, string, string, string, string, string, number, string?];
function ipcr(
  owner: string,
  from: string,
  rows: (Row & any)[],
  extra: (t: IpcrTask, i: number) => void = () => {}
): IpcrTask[] {
  return rows.map((r, i) => {
    const t: IpcrTask = {
      id: `i${++iid}`,
      ownerId: owner,
      opcrTaskId: r[7],
      section: r[0],
      task: r[1],
      pap: r[2],
      measure: r[3],
      target: r[4],
      actual: r[5],
      weight: r[6],
      deadline: (r[7] && DEADLINES[r[7].split("-")[1]]) || "2027-06-30",
      fromId: from,
      noEvidence: false,
      done: false,
      evidence: [],
      grade: { ...NG },
    };
    extra(t, i);
    return t;
  });
}

// Juan Dela Cruz (BSIT): 13 tasks, 11 done, not submitted yet
const juanRows: Row[] = [
  [
    "Strategic",
    "Raise board/licensure exam passing rate",
    "Board exam review program",
    "Passing rate of first-time takers",
    "80%",
    "85%",
    10,
    "CBIT-a1",
  ],
  [
    "Strategic",
    "Publish research in indexed journals",
    "Research publication",
    "Papers published",
    "1",
    "1",
    10,
    "CBIT-a2",
  ],
  [
    "Strategic",
    "Submit a research proposal for funding",
    "Research and development",
    "Proposals submitted",
    "1",
    "1",
    10,
  ],
  [
    "Strategic",
    "Conduct extension training for partner schools",
    "Extension services",
    "Trainings conducted",
    "2",
    "2",
    10,
    "CBIT-a3",
  ],
  [
    "Core",
    "Teach assigned classes",
    "Instruction",
    "Classes handled per load",
    "6",
    "6",
    10,
    "CBIT-a6",
  ],
  [
    "Core",
    "Submit course syllabi before classes start",
    "Instruction",
    "Syllabi submitted on time",
    "100%",
    "100%",
    5,
  ],
  [
    "Core",
    "Submit class records on time",
    "Class records",
    "Class records on time",
    "100%",
    "100%",
    5,
  ],
  [
    "Core",
    "Submit grades within the deadline",
    "Grades",
    "Grade sheets on time",
    "100%",
    "100%",
    10,
    "CBIT-a7",
  ],
  [
    "Core",
    "Advise capstone groups to final defense",
    "Student advising",
    "Groups advised to defense",
    "3",
    "3",
    10,
  ],
  [
    "Support",
    "Submit SALN on time",
    "Regulatory reporting",
    "SALN on time",
    "100%",
    "100%",
    5,
    "CBIT-a9",
  ],
  [
    "Support",
    "Attend SPMS orientation",
    "SPMS orientation",
    "Orientations attended",
    "1",
    "1",
    5,
  ],
  [
    "Support",
    "Serve in college committees",
    "Committee work",
    "Committee tasks done",
    "2",
    "",
    5,
  ],
  [
    "Support",
    "Attend flag ceremonies and college assemblies",
    "Institutional activities",
    "Attendance rate",
    "90%",
    "",
    5,
  ],
];
const juanFiles: (string[] | null)[] = [
  ["board-exam-results.pdf"],
  ["journal-acceptance.pdf"],
  ["proposal-receipt.pdf"],
  ["extension-photos.jpg", "attendance.pdf", "program.pdf"],
  ["teaching-load.pdf"],
  ["syllabi-set.pdf"],
  ["class-records-sem1.pdf", "grade-sheet-photo.jpg"],
  ["grade-sheets.pdf"],
  ["capstone-endorsement.pdf"],
  ["saln-receipt.jpg"],
  null,
  null,
  null,
];
const juanDates = [
  "2027-06-10",
  "2027-06-02",
  "2027-03-28",
  "2027-05-29",
  "2027-01-12",
  "2027-01-18",
  "2027-06-25",
  "2027-06-26",
  "2027-06-08",
  "2027-05-02",
];
const JUAN = ipcr("juan", "jehanie", juanRows, (t, i) => {
  const deadlines = [
    "2027-06-15",
    "2027-06-30",
    "2027-03-31",
    "2027-05-31",
    "2027-06-15",
    "2027-01-20",
    "2027-06-30",
    "2027-06-25",
    "2027-06-10",
    "2027-04-30",
    "2027-03-31",
    "2027-06-30",
    "2027-06-30",
  ];
  t.deadline = deadlines[i];
  const files = juanFiles[i];
  if (files)
    t.evidence = files.map((n) => F(n, T(juanDates[i], "14:15"), "juan"));
  if (i === 10) t.done = true; // Attend SPMS orientation: marked as done, no file
});

// Ana Reyes (BSIT): submitted, waiting for the Dean
const ANA = ipcr(
  "ana",
  "jehanie",
  [
    [
      "Strategic",
      "Raise board/licensure exam passing rate",
      "Board exam review program",
      "Review sessions held",
      "10",
      "12",
      25,
      "CBIT-a1",
    ],
    [
      "Core",
      "Teach assigned classes",
      "Instruction",
      "Classes handled per load",
      "5",
      "5",
      25,
      "CBIT-a6",
    ],
    [
      "Core",
      "Submit grades within the deadline",
      "Grades",
      "Grade sheets on time",
      "100%",
      "100%",
      30,
      "CBIT-a7",
    ],
    [
      "Support",
      "Submit SALN on time",
      "Regulatory reporting",
      "SALN on time",
      "100%",
      "100%",
      20,
      "CBIT-a9",
    ],
  ],
  (t, i) =>
    (t.evidence = [
      F(
        [
          "review-attendance.pdf",
          "teaching-load-reyes.pdf",
          "grades-reyes.pdf",
          "saln-reyes.pdf",
        ][i],
        T("2027-04-2" + (3 + i), "10:05"),
        "ana"
      ),
    ])
);

// Liza Bautista (Marketing): graded 4.05, she appealed
const LIZA = ipcr(
  "liza",
  "mendoza",
  [
    [
      "Strategic",
      "Publish research in indexed journals",
      "Research publication",
      "Papers published",
      "1",
      "1",
      20,
      "CBIT-a2",
    ],
    [
      "Strategic",
      "Prepare programs for accreditation",
      "Accreditation",
      "Documents completed",
      "100%",
      "90%",
      20,
      "CBIT-a4",
    ],
    [
      "Core",
      "Place students in internships",
      "Student services",
      "Students placed",
      "95%",
      "96%",
      30,
      "CBIT-a8",
    ],
    [
      "Core",
      "Submit grades within the deadline",
      "Grades",
      "Grade sheets on time",
      "100%",
      "100%",
      20,
      "CBIT-a7",
    ],
    [
      "Support",
      "Submit SALN on time",
      "Regulatory reporting",
      "SALN on time",
      "100%",
      "100%",
      10,
      "CBIT-a9",
    ],
  ],
  (t, i) => {
    t.evidence = [
      F(
        [
          "paper-bautista.pdf",
          "accreditation-docs.pdf",
          "ojt-list.pdf",
          "grades-bautista.pdf",
          "saln-bautista.pdf",
        ][i],
        T("2027-04-1" + i, "16:05"),
        "liza"
      ),
    ];
    t.grade = [G(4, 4, 4), G(4, 3, 4), G(5, 4, 4), G(4, 4, 3), G(5, 4, 3)][i];
  }
);

// Mark Villanueva (Marketing): graded, has not agreed or appealed yet
const MARK = ipcr(
  "mark",
  "mendoza",
  [
    [
      "Strategic",
      "Run extension programs with partner schools",
      "Extension services",
      "Programs run",
      "1",
      "1",
      25,
    ],
    [
      "Core",
      "Teach all classes as scheduled",
      "Instruction",
      "Classes held as scheduled",
      "98%",
      "99%",
      25,
      "CBIT-a6",
    ],
    [
      "Core",
      "Submit grades within the deadline",
      "Grades",
      "Grade sheets on time",
      "100%",
      "100%",
      30,
      "CBIT-a7",
    ],
    [
      "Support",
      "Submit SALN on time",
      "Regulatory reporting",
      "SALN on time",
      "100%",
      "100%",
      20,
      "CBIT-a9",
    ],
  ],
  (t, i) => {
    t.evidence = [
      F(
        [
          "extension-villanueva.pdf",
          "class-log-villanueva.pdf",
          "grades-villanueva.pdf",
          "saln-villanueva.pdf",
        ][i],
        T("2027-04-1" + (5 + i), "09:40"),
        "mark"
      ),
    ];
    t.grade = [G(5, 5, 4), G(5, 4, 5), G(4, 4, 4), G(5, 5, 5)][i];
  }
);

// Jehanie (BSIT chair): tasks from the Dean, 3 of 4 done
const JEHANIE = ipcr(
  "jehanie",
  "coronel",
  [
    [
      "Strategic",
      "Prepare programs for accreditation",
      "Accreditation",
      "Program documents ready",
      "1",
      "1",
      30,
      "CBIT-a4",
    ],
    [
      "Core",
      "Graduate students within normal length",
      "Instruction",
      "Graduation rate",
      "75%",
      "78%",
      30,
      "CBIT-a5",
    ],
    [
      "Core",
      "Teach all classes as scheduled",
      "Instruction",
      "Classes held as scheduled",
      "98%",
      "",
      20,
      "CBIT-a6",
    ],
    [
      "Support",
      "Submit SALN on time",
      "Regulatory reporting",
      "SALN on time",
      "100%",
      "100%",
      20,
      "CBIT-a9",
    ],
  ],
  (t, i) => {
    if (i !== 2)
      t.evidence = [
        F(
          [
            "bsit-accreditation.pdf",
            "bsit-graduates.pdf",
            "",
            "saln-jehanie.pdf",
          ][i],
          T("2027-04-2" + (2 + i), "11:20"),
          "jehanie"
        ),
      ];
  }
);

// Carlo Mendoza (Marketing chair): submitted
const MENDOZA = ipcr(
  "mendoza",
  "coronel",
  [
    [
      "Strategic",
      "Prepare programs for accreditation",
      "Accreditation",
      "Program documents ready",
      "1",
      "1",
      40,
      "CBIT-a4",
    ],
    [
      "Core",
      "Place students in internships",
      "Student services",
      "Students placed",
      "95%",
      "97%",
      40,
      "CBIT-a8",
    ],
    [
      "Support",
      "Hold faculty development seminar",
      "Faculty development",
      "Seminars held",
      "1",
      "1",
      20,
      "CBIT-a10",
    ],
  ],
  (t, i) =>
    (t.evidence = [
      F(
        ["mktg-accreditation.pdf", "mktg-ojt.pdf", "seminar-photos.jpg"][i],
        T("2027-05-2" + i, "13:10"),
        "mendoza"
      ),
    ])
);

// Paolo Ramos (OHRM staff): submitted
const PAOLO = ipcr(
  "paolo",
  "gonzales",
  [
    [
      "Strategic",
      "Hold gender audit orientation",
      "GAD",
      "Orientations held",
      "1",
      "1",
      30,
      "OHRM-a13",
    ],
    [
      "Core",
      "Update personnel 201 files",
      "HR records",
      "201 files complete",
      "90%",
      "92%",
      50,
      "OHRM-a15",
    ],
    [
      "Support",
      "Submit SALN on time",
      "Regulatory reporting",
      "SALN on time",
      "100%",
      "100%",
      20,
      "OHRM-a9",
    ],
  ],
  (t, i) =>
    (t.evidence = [
      F(
        ["gad-attendance.pdf", "201-checklist.xlsx", "saln-paolo.pdf"][i],
        T("2027-03-2" + (3 + i), "14:11"),
        "paolo"
      ),
    ])
);

// Grace Lim (OHRM staff): 2 of 3 done
const GRACE = ipcr(
  "grace",
  "gonzales",
  [
    [
      "Strategic",
      "Consolidate OPCRs and IPCRs of all offices",
      "SPMS",
      "Offices consolidated",
      "100%",
      "100%",
      40,
      "OHRM-a12",
    ],
    [
      "Core",
      "Fill vacancies within 60 days",
      "Talent acquisition",
      "Vacancies filled on time",
      "80%",
      "",
      40,
      "OHRM-a17",
    ],
    [
      "Support",
      "Submit SALN on time",
      "Regulatory reporting",
      "SALN on time",
      "100%",
      "100%",
      20,
      "OHRM-a9",
    ],
  ],
  (t, i) => {
    if (i !== 1)
      t.evidence = [
        F(
          ["consolidation-tracker.xlsx", "", "saln-grace.pdf"][i],
          T("2027-04-18", "10:30"),
          "grace"
        ),
      ];
  }
);

// simple 3-task IPCRs for the other colleges
function simple(
  owner: string,
  dean: string,
  office: string,
  grades: [number, number, number][] | null
): IpcrTask[] {
  return ipcr(
    owner,
    dean,
    [
      [
        "Strategic",
        "Publish research in indexed journals",
        "Research publication",
        "Papers published",
        "1",
        "1",
        40,
        `${office}-a2`,
      ],
      [
        "Core",
        "Teach all classes as scheduled",
        "Instruction",
        "Classes held as scheduled",
        "98%",
        "99%",
        40,
        `${office}-a6`,
      ],
      [
        "Support",
        "Submit SALN on time",
        "Regulatory reporting",
        "SALN on time",
        "100%",
        "100%",
        20,
        `${office}-a9`,
      ],
    ],
    (t, i) => {
      t.evidence = [
        F(
          `${owner}-${["paper", "class-log", "saln"][i]}.pdf`,
          T("2027-04-2" + i, "10:00"),
          owner
        ),
      ];
      if (grades) t.grade = G(...grades[i]);
    }
  );
}
const OTHERS = [
  ...simple("santiago", "aspe", "CELS", [
    [5, 5, 5],
    [5, 5, 4],
    [5, 5, 4],
  ]),
  ...simple("ortiz", "aspe", "CELS", [
    [4, 4, 4],
    [5, 4, 4],
    [4, 4, 5],
  ]),
  ...simple("navarro", "arriesgado", "CFMS", [
    [5, 4, 4],
    [5, 5, 4],
    [4, 4, 4],
  ]),
  ...simple("flores", "arriesgado", "CFMS", null),
  ...simple("torres", "emperador", "CESS", [
    [4, 4, 5],
    [5, 4, 4],
    [4, 4, 4],
  ]),
  ...simple("garcia", "emperador", "CESS", null),
];

const IPCR: IpcrTask[] = [
  ...JUAN,
  ...ANA,
  ...LIZA,
  ...MARK,
  ...JEHANIE,
  ...MENDOZA,
  ...PAOLO,
  ...GRACE,
  ...OTHERS,
];

// chairperson assignments of department tasks (opcrTask|dept -> faculty)
const CHAIR: Record<string, string[]> = {
  "CBIT-a1|BSIT": ["juan", "ana"],
  "CBIT-a2|BSIT": ["juan"],
  "CBIT-a3|BSIT": ["juan"],
  "CBIT-a6|BSIT": ["juan", "ana"],
  "CBIT-a7|BSIT": ["juan", "ana"],
  "CBIT-a9|BSIT": ["juan", "ana"],
  "CBIT-a4|BSIT": [],
  "CBIT-a5|BSIT": [],
  "CBIT-a2|MKTG": ["liza"],
  "CBIT-a4|MKTG": ["liza"],
  "CBIT-a8|MKTG": ["liza"],
  "CBIT-a6|MKTG": ["mark"],
  "CBIT-a7|MKTG": ["liza", "mark"],
  "CBIT-a9|MKTG": ["liza", "mark"],
  "CBIT-a5|MKTG": [],
  "CBIT-a10|MKTG": [],
};

const IPCR_FORMS: IpcrForm[] = [
  { ownerId: "juan", status: "open", approvedByOme: T("2026-12-18") },
  {
    ownerId: "ana",
    status: "submitted",
    approvedByOme: T("2026-12-18"),
    submittedAt: T("2027-07-07", "10:05"),
  },
  {
    ownerId: "liza",
    status: "graded",
    approvedByOme: T("2026-12-18"),
    submittedAt: T("2027-06-29", "16:30"),
    gradedAt: T("2027-07-05", "15:00"),
    gradedBy: "coronel",
    comment:
      "Good work on internships. Send the accreditation documents earlier next time.",
    decision: "appealed",
    decidedAt: T("2027-07-06", "08:40"),
  },
  {
    ownerId: "mark",
    status: "graded",
    approvedByOme: T("2026-12-18"),
    submittedAt: T("2027-06-28", "11:00"),
    gradedAt: T("2027-07-06", "16:20"),
    gradedBy: "coronel",
    comment: "Strong extension work and complete class records.",
  },
  { ownerId: "jehanie", status: "open" }, // not approved by the OME yet
  {
    ownerId: "mendoza",
    status: "submitted",
    approvedByOme: T("2026-12-18"),
    submittedAt: T("2027-07-06", "13:10"),
  },
  {
    ownerId: "paolo",
    status: "submitted",
    approvedByOme: T("2026-12-17"),
    submittedAt: T("2027-07-07", "14:11"),
  },
  { ownerId: "grace", status: "open" }, // not approved by the OME yet
  {
    ownerId: "santiago",
    status: "graded",
    approvedByOme: T("2026-12-16"),
    submittedAt: T("2027-06-28"),
    gradedAt: T("2027-07-03"),
    gradedBy: "aspe",
    comment: "Excellent research output.",
    decision: "agreed",
    decidedAt: T("2027-07-04"),
  },
  {
    ownerId: "ortiz",
    status: "graded",
    approvedByOme: T("2026-12-16"),
    submittedAt: T("2027-06-29"),
    gradedAt: T("2027-07-03"),
    gradedBy: "aspe",
    comment: "Good, steady work.",
    decision: "agreed",
    decidedAt: T("2027-07-05"),
  },
  {
    ownerId: "navarro",
    status: "graded",
    approvedByOme: T("2026-12-16"),
    submittedAt: T("2027-06-30"),
    gradedAt: T("2027-07-05"),
    gradedBy: "arriesgado",
    comment: "Strong teaching record.",
  },
  {
    ownerId: "flores",
    status: "submitted",
    approvedByOme: T("2026-12-16"),
    submittedAt: T("2027-07-06", "11:30"),
  },
  {
    ownerId: "torres",
    status: "graded",
    approvedByOme: T("2026-12-19"),
    submittedAt: T("2027-07-01"),
    gradedAt: T("2027-07-06"),
    gradedBy: "emperador",
    comment: "Good work on SALN and classes.",
  },
  { ownerId: "garcia", status: "open" }, // not approved by the OME yet
];

const OPCR_FORMS: OpcrForm[] = [
  { office: "CBIT", status: "open" },
  {
    office: "CFMS",
    status: "submitted",
    approvedByOme: T("2026-12-15"),
    submittedAt: T("2027-07-06", "15:45"),
  },
  {
    office: "CELS",
    status: "graded",
    approvedByOme: T("2026-12-11"),
    submittedAt: T("2027-07-02", "14:40"),
    gradedAt: T("2027-07-05", "15:30"),
    gradedBy: "aquino",
    decision: "appealed",
    decidedAt: T("2027-07-06", "08:55"),
  },
  { office: "CESS", status: "open" },
  { office: "OHRM", status: "open" },
];

const lizaSaln = LIZA[4].id;
const celsTask = "CELS-a2";
const APPEALS: Appeal[] = [
  {
    id: "ap1",
    no: "AP-2027-001",
    form: "IPCR",
    filedBy: "liza",
    office: "CBIT",
    taskIds: [lizaSaln],
    reason:
      "I filed my SALN at the office on Apr 30, 2027, but the receipt shows May 2 because the receiving clerk was on leave. The office logbook shows my entry on Apr 30. Please review my Timeliness (T) grade for this task.",
    files: [F("logbook-apr30.jpg", T("2027-07-06", "08:40"), "liza")],
    filedAt: T("2027-07-06", "08:40"),
    sentTo: "coronel",
    status: "New",
    reminders: [],
  },
  {
    id: "ap2",
    no: "AP-2027-002",
    form: "OPCR",
    filedBy: "aspe",
    office: "CELS",
    taskIds: [celsTask],
    reason:
      "Two papers were accepted before Jun 30, 2027 but published in July. The acceptance letters with dates are attached. Please review the Timeliness (T) grade.",
    files: [F("acceptance-letters.pdf", T("2027-07-06", "08:55"), "aspe")],
    filedAt: T("2027-07-06", "08:55"),
    sentTo: "aquino",
    status: "Kept",
    reply:
      "The target counts papers published within the period. The rating stays.",
    decidedAt: T("2027-07-07", "15:00"),
    reminders: [],
  },
];

// The ratee has not typed the Actual yet on IPCRs that are still open (the box shows a hint only).
const OPEN_OWNERS = IPCR_FORMS.filter((f) => f.status === "open").map(
  (f) => f.ownerId
);
IPCR.forEach((t) => {
  if (OPEN_OWNERS.includes(t.ownerId)) t.actual = "";
});
// Already-graded forms: the rater's actual is filled in. Forms waiting for a rating show an empty box with a hint.
const GRADED_OWNERS = IPCR_FORMS.filter((f) => f.status === "graded").map(
  (f) => f.ownerId
);
IPCR.forEach((t) => {
  if (GRADED_OWNERS.includes(t.ownerId)) t.ratedActual = t.actual;
});
OPCR.forEach((t) => {
  if (t.office === "CELS") t.ratedActual = t.actual;
});

export function seedState(): State {
  return JSON.parse(
    JSON.stringify({
      users: USERS,
      offices: OFFICES,
      depts: DEPTS,
      apcr: {
        // Draft: the OME can still add, edit and delete rows, then press "Confirm APCR" to make it final.
        status: "draft",
        tasks: APCR,
        competencies: [
          {
            id: "c1",
            name: "Teamwork",
            indicator: "Works well with others to finish shared tasks",
          },
          {
            id: "c2",
            name: "Accountability",
            indicator: "Delivers on commitments and owns the results",
          },
        ],
      },
      opcrTasks: OPCR,
      chairAssign: CHAIR,
      drafts: {},
      // Not confirmed yet (to try it): APCR (OME), CBIT (Dean Coronel), BSIT (Chair Jehanie).
      locks: {
        // The APCR is still a draft (not assigned yet). OHRM office OPCR is final (example of a confirmed office).
        "opcr|CFMS": T("2026-12-09"),
        "opcr|CELS": T("2026-12-08"),
        "opcr|CESS": T("2026-12-10"),
        "opcr|OHRM": T("2026-12-09"),
        "chair|MKTG": T("2026-12-12"),
      },
      directory: DIRECTORY,
      ipcrTasks: IPCR,
      ipcrForms: IPCR_FORMS,
      opcrForms: OPCR_FORMS,
      appeals: APPEALS,
      notices: [
        {
          id: "n1",
          to: "coronel",
          text: "Liza Bautista filed an appeal on her IPCR (AP-2027-001).",
          at: T("2027-07-06", "08:40"),
          read: false,
          link: "/dean/appeals",
        },
        {
          id: "n2",
          to: "coronel",
          text: "Ana Reyes submitted her IPCR.",
          at: T("2027-07-07", "10:05"),
          read: false,
          link: "/dean/grade",
        },
        {
          id: "n3",
          to: "coronel",
          text: "Carlo Mendoza submitted his IPCR.",
          at: T("2027-07-06", "13:10"),
          read: true,
          link: "/dean/grade",
        },
        {
          id: "n4",
          to: "juan",
          text: "Reminder: the final IPCR is due Jul 10, 2027.",
          at: T("2027-07-03", "08:00"),
          read: false,
          link: "/employee/my-ipcr",
        },
        {
          id: "n5",
          to: "juan",
          text: "Jehanie sent you a new task: Submit SALN on time.",
          at: T("2026-12-20", "09:10"),
          read: true,
          link: "/employee/my-ipcr",
        },
        {
          id: "n6",
          to: "mark",
          text: "Dr. Coronel graded your IPCR. You can agree or appeal until Jul 16, 2027.",
          at: T("2027-07-06", "16:20"),
          read: false,
          link: "/employee/graded",
        },
        {
          id: "n7",
          to: "aquino",
          text: "CFMS submitted its office OPCR.",
          at: T("2027-07-06", "15:45"),
          read: false,
          link: "/ovcaa/grade",
        },
        {
          id: "n8",
          to: "ohrm",
          text: "Liza Bautista filed an appeal (AP-2027-001).",
          at: T("2027-07-06", "08:40"),
          read: false,
          link: "/ohrm/appeals",
        },
        {
          id: "n9",
          to: "gonzales",
          text: "Paolo Ramos submitted his IPCR.",
          at: T("2027-07-07", "14:11"),
          read: false,
          link: "/head/grade",
        },
        {
          id: "n10",
          to: "jehanie",
          text: "Dr. Coronel sent your department 2 new tasks.",
          at: T("2026-12-20", "09:00"),
          read: false,
          link: "/chair/tasks",
        },
      ],
      activity: [
        {
          id: "ac1",
          text: "Ana Reyes submitted her IPCR",
          at: T("2027-07-07", "10:05"),
        },
        {
          id: "ac2",
          text: "Paolo Ramos submitted his IPCR",
          at: T("2027-07-07", "14:11"),
        },
        {
          id: "ac3",
          text: "OVCAA decided the CELS appeal: rating kept",
          at: T("2027-07-07", "15:00"),
        },
        {
          id: "ac4",
          text: "CFMS submitted its office OPCR",
          at: T("2027-07-06", "15:45"),
        },
        {
          id: "ac5",
          text: "Liza Bautista filed an appeal (AP-2027-001)",
          at: T("2027-07-06", "08:40"),
        },
        {
          id: "ac6",
          text: "CELS submitted its office OPCR",
          at: T("2027-07-02", "14:40"),
        },
      ],
      deadlines: {
        period: "1st",
        ipcr: "2027-07-10",
        opcr: "2027-07-15",
        ratings: "2027-07-31",
        ipcrRem: 7,
        opcrRem: 7,
        ratingsRem: 7,
        lockAfter: true,
        reminders: true,
        lateWithReason: false,
      },
      templates: {
        opcr: {},
        ipcr: {},
      },
    })
  );
}
