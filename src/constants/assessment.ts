import { AssessmentQuestion, Member, SleepInterpretation } from '../types/sleep';

export const SPREADSHEET_ID = '1Fg-IkIfElGwTjCwgIk5iqbcZpMenNDU_cVmkPO8IW38';
export const MEMBER_SHEET_NAME = 'member';
export const ASSESSMENT_LOG_SHEET_NAME = 'ASSESSMENT_LOG';

export const MEMBER_HEADERS = [
  'st_id',
  'prefix',
  'name',
  'lname',
  'dob',
  'email',
  'course',
];

export const ASSESSMENT_LOG_HEADERS = [
  'log_id',
  'st_id',
  'date_time',
  'q1',
  'q2',
  'q3',
  'q4',
  'q5',
  'q6',
  'q7',
  'total_score',
  'result_text',
];

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'q1',
    number: 1,
    title: 'คุณหลับยากหรือไม่',
    helperText: 'ความยากลำบากในการเริ่มเข้านอนในช่วง 2 สัปดาห์ที่ผ่านมา',
  },
  {
    id: 'q2',
    number: 2,
    title: 'นอนหลับ ๆ ตื่น ๆ หรือไม่',
    helperText: 'การตื่นขึ้นมากลางดึกบ่อยครั้งหรือไม่สามารถนอนหลับได้อย่างต่อเนื่อง',
  },
  {
    id: 'q3',
    number: 3,
    title: 'คุณตื่นเช้ากว่าที่ต้องการไหม',
    helperText: 'การตื่นนอนเร็วกว่าเวลาที่ตั้งใจไว้แล้วไม่สามารถหลับต่อได้',
  },
  {
    id: 'q4',
    number: 4,
    title: 'คุณพอใจการนอนหลับของคุณมากแค่ไหน',
    helperText: 'ระดับความไม่พึงพอใจต่อคุณภาพและระยะเวลาการนอนหลับโดยรวม',
  },
  {
    id: 'q5',
    number: 5,
    title: 'คิดว่าคนอื่นสังเกตเห็นไหมว่าคุณมีปัญหาการนอน',
    helperText: 'เช่น คนรอบข้างทักว่าดูอ่อนเพลีย ง่วงซึม หรือขาดสมาธิระหว่างวัน',
  },
  {
    id: 'q6',
    number: 6,
    title: 'คุณกังวลเรื่องการนอนมากแค่ไหน',
    helperText: 'ความรู้สึกเครียด กังวล หรือไม่สบายใจเกี่ยวกับปัญหาการนอนหลับ',
  },
  {
    id: 'q7',
    number: 7,
    title: 'คุณรู้สึกว่าปัญหาการนอนกระทบต่อชีวิตประจำวันมากแค่ไหน',
    helperText: 'ผลกระทบต่อการเรียน การทำงาน ความจำ อารมณ์ และการใช้ชีวิตประจำวัน',
  },
];

export const RATING_OPTIONS = [
  { value: 0, label: '0 — ไม่มีปัญหา / ไม่รุนแรง / พอใจมาก', shortLabel: 'ไม่มีปัญหา / พอใจมาก' },
  { value: 1, label: '1 — เล็กน้อย', shortLabel: 'เล็กน้อย' },
  { value: 2, label: '2 — ปานกลาง', shortLabel: 'ปานกลาง' },
  { value: 3, label: '3 — รุนแรง', shortLabel: 'รุนแรง' },
  { value: 4, label: '4 — รุนแรงมาก', shortLabel: 'รุนแรงมาก' },
];

export const PREFIX_OPTIONS = ['นาย', 'นางสาว', 'นาง', 'อื่น ๆ'];

export function interpretSleepScore(totalScore: number): SleepInterpretation {
  if (totalScore <= 7) {
    return {
      key: 'normal',
      label: 'ไม่มีความผิดปกติของการนอนหลับ (ระดับปกติ)',
      shortLabel: 'ระดับปกติ',
      resultText: 'ไม่มีความผิดปกติของการนอนหลับ (ระดับปกติ)',
      scoreRange: '0–7 คะแนน',
      emoji: '😴',
      secondaryEmojis: ['🌙', '✨'],
      summary:
        'คุณภาพการนอนหลับของคุณอยู่ในเกณฑ์ปกติ ไม่พบสัญญาณของภาวะนอนไม่หลับที่รบกวนการใช้ชีวิตประจำวัน',
      recommendations: [
        'รักษาวินัยเวลาเข้านอนและตื่นนอนให้สม่ำเสมอทุกวัน แม้ในวันหยุด',
        'หลีกเลี่ยงเครื่องดื่มที่มีคาเฟอีนหรือน้ำตาลสูงในช่วง 6 ชั่วโมงก่อนเข้านอน',
        'จัดสภาพแวดล้อมห้องนอนให้มืด เงียบ และมีอุณหภูมิที่เหมาะสมต่อการพักผ่อน',
        'ออกกำลังกายอย่างสม่ำเสมอในช่วงเช้าหรือบ่าย เพื่อช่วยเสริมคุณภาพการหลับลึก',
      ],
      badgeBgClass: 'bg-emerald-50',
      badgeTextClass: 'text-emerald-800',
      borderClass: 'border-emerald-200',
      barColorHex: '#16A34A',
      ringColorHex: '#16A34A',
      surfaceBgClass: 'bg-emerald-50/60',
    };
  }

  if (totalScore <= 14) {
    return {
      key: 'mild',
      label: 'มีความผิดปกติของการนอนหลับเล็กน้อย',
      shortLabel: 'ผิดปกติเล็กน้อย',
      resultText: 'มีความผิดปกติของการนอนหลับเล็กน้อย',
      scoreRange: '8–14 คะแนน',
      emoji: '🥱',
      secondaryEmojis: ['☁️', '🕯️'],
      summary:
        'คุณเริ่มมีอาการรบกวนการนอนหลับในระดับเล็กน้อย ซึ่งอาจส่งผลต่อความสดชื่นในตอนกลางวันได้บ้าง',
      recommendations: [
        'งดใช้อุปกรณ์หน้าจอมือถือ แท็บเล็ต หรือคอมพิวเตอร์อย่างน้อย 30–60 นาทีก่อนนอน',
        'ฝึกเทคนิคผ่อนคลายก่อนเข้านอน เช่น การหายใจเข้า-ออกลึก ๆ หรือฟังเสียงธรรมชาติ',
        'หลีกเลี่ยงการงีบหลับในช่วงบ่ายหรือเย็นเกิน 20–30 นาที',
        'ทำแบบประเมินติดตามผลอีกครั้งใน 2 สัปดาห์ เพื่อดูแนวโน้มการเปลี่ยนแปลง',
      ],
      badgeBgClass: 'bg-sky-50',
      badgeTextClass: 'text-sky-800',
      borderClass: 'border-sky-200',
      barColorHex: '#0284C7',
      ringColorHex: '#0284C7',
      surfaceBgClass: 'bg-sky-50/60',
    };
  }

  if (totalScore <= 21) {
    return {
      key: 'moderate',
      label: 'มีความผิดปกติของการนอนหลับระดับปานกลาง ควรปรึกษาแพทย์',
      shortLabel: 'ระดับปานกลาง',
      resultText: 'มีความผิดปกติของการนอนหลับระดับปานกลาง ควรปรึกษาแพทย์',
      scoreRange: '15–21 คะแนน',
      emoji: '😵‍💫',
      secondaryEmojis: ['⏰', '🩺'],
      summary:
        'ปัญหาการนอนหลับของคุณอยู่ในระดับปานกลาง และเริ่มส่งผลกระทบต่อสมาธิ อารมณ์ หรือกิจวัตรประจำวันอย่างชัดเจน',
      recommendations: [
        'ควรปรึกษาแพทย์ พยาบาล หรือศูนย์ให้คำปรึกษาสุขภาพของสถานศึกษาเพื่อประเมินสาเหตุ',
        'ปรับพฤติกรรมการนอนอย่างจริงจัง ใช้เตียงนอนเฉพาะเพื่อการนอนหลับเท่านั้น (ไม่ทำงานหรืออ่านหนังสือบนเตียง)',
        'หากเข้านอนแล้วไม่หลับภายใน 20 นาที ให้ลุกมาทำกิจกรรมเบา ๆ ในแสงสลัวแล้วค่อยกลับไปนอนเมื่อเริ่มง่วง',
        'หลีกเลี่ยงแอลกอฮอล์ บุหรี่ และอาหารมื้อหนักก่อนเข้านอนอย่างน้อย 3 ชั่วโมง',
      ],
      badgeBgClass: 'bg-amber-50',
      badgeTextClass: 'text-amber-800',
      borderClass: 'border-amber-200',
      barColorHex: '#D97706',
      ringColorHex: '#D97706',
      surfaceBgClass: 'bg-amber-50/60',
    };
  }

  return {
    key: 'severe',
    label: 'มีความผิดปกติของการนอนหลับระดับรุนแรง ควรพบแพทย์เพื่อรับการรักษา',
    shortLabel: 'ระดับรุนแรง',
    resultText: 'มีความผิดปกติของการนอนหลับระดับรุนแรง ควรพบแพทย์เพื่อรับการรักษา',
    scoreRange: '22–28 คะแนน',
    emoji: '🚨',
    secondaryEmojis: ['🛌', '🏥'],
    summary:
      'พบความผิดปกติของการนอนหลับในระดับรุนแรง ซึ่งอาจกระทบต่อสุขภาพกาย สุขภาพจิต และประสิทธิภาพการเรียนอย่างมีนัยสำคัญ',
    recommendations: [
      'แนะนำให้เข้าพบแพทย์หรือแพทย์เฉพาะทางด้านการนอนหลับโดยเร็วเพื่อรับการตรวจวินิจฉัยและการรักษาที่เหมาะสม',
      'บันทึกตารางเวลาเข้านอน-ตื่นนอน และอาการระหว่างวันเป็นเวลา 1 สัปดาห์เพื่อนำไปปรึกษาแพทย์',
      'ไม่ควรซื้อยานอนหลับมารับประทานเองโดยไม่ได้รับคำแนะนำจากแพทย์หรือเภสัชกร',
      'หากมีภาวะเครียดสะสมหรืออารมณ์เศร้าร่วมด้วย ควรขอรับคำปรึกษาจากผู้เชี่ยวชาญด้านสุขภาพจิตควบคู่กัน',
    ],
    badgeBgClass: 'bg-rose-50',
    badgeTextClass: 'text-rose-800',
    borderClass: 'border-rose-200',
    barColorHex: '#DC2626',
    ringColorHex: '#DC2626',
    surfaceBgClass: 'bg-rose-50/60',
  };
}

export function formatCurrentDateTime(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = now.getFullYear();
  const month = pad(now.getMonth() + 1);
  const day = pad(now.getDate());
  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());
  const seconds = pad(now.getSeconds());
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export function generateLogId(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(
    now.getHours()
  )}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `LOG-${stamp}-${rand}`;
}

export function validateDob8Digits(dob: string): string | null {
  const clean = dob.trim();
  if (!/^\d{8}$/.test(clean)) {
    return 'กรุณาระบุวันเดือนปีเกิดเป็นตัวเลข 8 หลัก (ววดดปปปป เช่น 29102534)';
  }
  const day = Number(clean.slice(0, 2));
  const month = Number(clean.slice(2, 4));
  const year = Number(clean.slice(4, 8));

  if (month < 1 || month > 12) {
    return 'เดือนเกิดไม่ถูกต้อง (ต้องอยู่ระหว่าง 01 ถึง 12)';
  }
  if (day < 1 || day > 31) {
    return 'วันเกิดไม่ถูกต้อง (ต้องอยู่ระหว่าง 01 ถึง 31)';
  }
  const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day > daysInMonth[month - 1]) {
    return 'จำนวนวันไม่สอดคล้องกับเดือนที่ระบุ';
  }
  if (year < 1920 || year > 2600) {
    return 'ปีเกิดไม่ถูกต้อง (ระบุ พ.ศ. เช่น 2548 หรือ ค.ศ. เช่น 2005)';
  }
  return null;
}

export function validateMemberInput(input: Member): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.st_id.trim()) {
    errors.st_id = 'กรุณากรอกรหัสนักศึกษา';
  } else if (!/^[A-Za-z0-9-]{4,20}$/.test(input.st_id.trim())) {
    errors.st_id = 'รหัสนักศึกษาควรเป็นตัวเลขหรือตัวอักษร 4–20 หลัก';
  }

  if (!input.prefix.trim()) {
    errors.prefix = 'กรุณาเลือกคำนำหน้าชื่อ';
  }

  if (!input.name.trim()) {
    errors.name = 'กรุณากรอกชื่อนักศึกษา';
  }

  if (!input.lname.trim()) {
    errors.lname = 'กรุณากรอกนามสกุลนักศึกษา';
  }

  const dobError = validateDob8Digits(input.dob);
  if (dobError) {
    errors.dob = dobError;
  }

  if (!input.email.trim()) {
    errors.email = 'กรุณากรอกอีเมล';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'รูปแบบอีเมลไม่ถูกต้อง';
  }

  if (!input.course.trim()) {
    errors.course = 'กรุณาระบุหลักสูตร / สาขาวิชา';
  }

  return errors;
}
