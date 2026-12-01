import {
  ASSESSMENT_LOG_HEADERS,
  ASSESSMENT_LOG_SHEET_NAME,
  MEMBER_HEADERS,
  MEMBER_SHEET_NAME,
  SPREADSHEET_ID,
} from '../constants/assessment';
import { AssessmentLog, Member } from '../types/sleep';

const SHEETS_BASE_URL = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}`;

export class SheetsApiError extends Error {
  status: number;
  requiresReauth: boolean;

  constructor(message: string, status: number, requiresReauth = false) {
    super(message);
    this.name = 'SheetsApiError';
    this.status = status;
    this.requiresReauth = requiresReauth;
  }
}

interface SpreadsheetMetadata {
  properties?: { title?: string };
  sheets?: Array<{
    properties?: {
      sheetId?: number;
      title?: string;
    };
  }>;
}

interface SheetNamesResolved {
  spreadsheetTitle: string;
  memberSheet: string;
  assessmentSheet: string;
}

async function sheetsFetch<T>(
  url: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    let apiMessage = '';
    try {
      const errBody = await response.json();
      apiMessage = errBody?.error?.message || '';
    } catch {
      apiMessage = '';
    }

    if (response.status === 401) {
      throw new SheetsApiError(
        'สิทธิ์การเชื่อมต่อ Google Sheets หมดอายุ กรุณาเข้าสู่ระบบด้วย Google ใหม่อีกครั้ง',
        401,
        true
      );
    }

    if (response.status === 403) {
      throw new SheetsApiError(
        'บัญชี Google ของคุณไม่มีสิทธิ์อ่านหรือแก้ไข Google Sheets นี้ กรุณาตรวจสอบสิทธิ์การแชร์สเปรดชีต',
        403,
        false
      );
    }

    if (response.status === 404) {
      throw new SheetsApiError(
        'ไม่พบ Google Sheets ID ที่กำหนด กรุณาตรวจสอบรหัสสเปรดชีต',
        404,
        false
      );
    }

    throw new SheetsApiError(
      apiMessage || `เกิดข้อผิดพลาดในการเชื่อมต่อ Google Sheets (รหัส ${response.status})`,
      response.status,
      false
    );
  }

  return response.json() as Promise<T>;
}

function encodeSheetRange(sheetTitle: string, range: string): string {
  const escaped = sheetTitle.replace(/'/g, "''");
  return encodeURIComponent(`'${escaped}'!${range}`);
}

export async function ensureSheetsInitialized(
  accessToken: string
): Promise<SheetNamesResolved> {
  const meta = await sheetsFetch<SpreadsheetMetadata>(
    `${SHEETS_BASE_URL}?fields=properties.title,sheets.properties`,
    accessToken
  );

  const existingSheets = (meta.sheets || [])
    .map((s) => s.properties?.title || '')
    .filter(Boolean);

  const findCaseInsensitive = (target: string) =>
    existingSheets.find((title) => title.toLowerCase() === target.toLowerCase());

  let memberSheet = findCaseInsensitive(MEMBER_SHEET_NAME);
  let assessmentSheet = findCaseInsensitive(ASSESSMENT_LOG_SHEET_NAME);

  const requests: Array<{ addSheet: { properties: { title: string } } }> = [];
  if (!memberSheet) {
    memberSheet = MEMBER_SHEET_NAME;
    requests.push({ addSheet: { properties: { title: MEMBER_SHEET_NAME } } });
  }
  if (!assessmentSheet) {
    assessmentSheet = ASSESSMENT_LOG_SHEET_NAME;
    requests.push({ addSheet: { properties: { title: ASSESSMENT_LOG_SHEET_NAME } } });
  }

  if (requests.length > 0) {
    await sheetsFetch(`${SHEETS_BASE_URL}:batchUpdate`, accessToken, {
      method: 'POST',
      body: JSON.stringify({ requests }),
    });
  }

  await ensureHeaderRow(accessToken, memberSheet, MEMBER_HEADERS);
  await ensureHeaderRow(accessToken, assessmentSheet, ASSESSMENT_LOG_HEADERS);

  return {
    spreadsheetTitle: meta.properties?.title || 'Google Sheets',
    memberSheet,
    assessmentSheet,
  };
}

async function ensureHeaderRow(
  accessToken: string,
  sheetTitle: string,
  headers: string[]
): Promise<void> {
  const range = encodeSheetRange(sheetTitle, 'A1:Z1');
  const res = await sheetsFetch<{ values?: string[][] }>(
    `${SHEETS_BASE_URL}/values/${range}`,
    accessToken
  );

  const firstRow = res.values?.[0] || [];
  if (firstRow.length === 0) {
    const endCol = String.fromCharCode(64 + headers.length);
    const writeRange = encodeSheetRange(sheetTitle, `A1:${endCol}1`);
    await sheetsFetch(
      `${SHEETS_BASE_URL}/values/${writeRange}?valueInputOption=RAW`,
      accessToken,
      {
        method: 'PUT',
        body: JSON.stringify({
          values: [headers],
        }),
      }
    );
  }
}

export async function fetchMembers(
  accessToken: string,
  memberSheetTitle = MEMBER_SHEET_NAME
): Promise<Member[]> {
  const range = encodeSheetRange(memberSheetTitle, 'A2:G');
  const data = await sheetsFetch<{ values?: string[][] }>(
    `${SHEETS_BASE_URL}/values/${range}`,
    accessToken
  );

  const rows = data.values || [];
  return rows
    .filter((row) => row.length > 0 && String(row[0] || '').trim() !== '')
    .map((row) => ({
      st_id: String(row[0] ?? '').trim(),
      prefix: String(row[1] ?? '').trim(),
      name: String(row[2] ?? '').trim(),
      lname: String(row[3] ?? '').trim(),
      dob: String(row[4] ?? '').trim(),
      email: String(row[5] ?? '').trim(),
      course: String(row[6] ?? '').trim(),
    }));
}

export async function registerMemberInSheet(
  accessToken: string,
  newMember: Member,
  memberSheetTitle = MEMBER_SHEET_NAME
): Promise<Member> {
  const existing = await fetchMembers(accessToken, memberSheetTitle);
  const cleanId = newMember.st_id.trim();

  if (existing.some((m) => m.st_id.toLowerCase() === cleanId.toLowerCase())) {
    throw new Error(`รหัสนักศึกษา "${cleanId}" มีอยู่ในระบบแล้ว กรุณาเข้าสู่ระบบหรือตรวจสอบรหัสอีกครั้ง`);
  }

  const normalized: Member = {
    st_id: cleanId,
    prefix: newMember.prefix.trim(),
    name: newMember.name.trim(),
    lname: newMember.lname.trim(),
    dob: newMember.dob.trim(),
    email: newMember.email.trim(),
    course: newMember.course.trim(),
  };

  const range = encodeSheetRange(memberSheetTitle, 'A:G');
  await sheetsFetch(
    `${SHEETS_BASE_URL}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: [
          [
            normalized.st_id,
            normalized.prefix,
            normalized.name,
            normalized.lname,
            normalized.dob,
            normalized.email,
            normalized.course,
          ],
        ],
      }),
    }
  );

  return normalized;
}

export async function verifyMemberLoginInSheet(
  accessToken: string,
  stId: string,
  dob: string,
  memberSheetTitle = MEMBER_SHEET_NAME
): Promise<Member> {
  const cleanId = stId.trim();
  const cleanDob = dob.trim();

  const members = await fetchMembers(accessToken, memberSheetTitle);
  const found = members.find((m) => m.st_id.toLowerCase() === cleanId.toLowerCase());

  if (!found) {
    throw new Error(`ไม่พบรหัสนักศึกษา "${cleanId}" ในระบบ กรุณาสมัครสมาชิกก่อนเข้าใช้งาน`);
  }

  if (found.dob !== cleanDob) {
    throw new Error('วันเดือนปีเกิด (รหัสผ่าน 8 หลัก) ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
  }

  return found;
}

export async function fetchAssessmentLogs(
  accessToken: string,
  assessmentSheetTitle = ASSESSMENT_LOG_SHEET_NAME
): Promise<AssessmentLog[]> {
  const range = encodeSheetRange(assessmentSheetTitle, 'A2:L');
  const data = await sheetsFetch<{ values?: string[][] }>(
    `${SHEETS_BASE_URL}/values/${range}`,
    accessToken
  );

  const rows = data.values || [];
  const parsed: AssessmentLog[] = rows
    .filter((row) => row.length > 0 && String(row[0] || '').trim() !== '')
    .map((row) => {
      const q1 = Number(row[3] ?? 0);
      const q2 = Number(row[4] ?? 0);
      const q3 = Number(row[5] ?? 0);
      const q4 = Number(row[6] ?? 0);
      const q5 = Number(row[7] ?? 0);
      const q6 = Number(row[8] ?? 0);
      const q7 = Number(row[9] ?? 0);
      const computedSum = q1 + q2 + q3 + q4 + q5 + q6 + q7;
      const totalScore = Number.isFinite(Number(row[10])) && row[10] !== '' ? Number(row[10]) : computedSum;

      return {
        log_id: String(row[0] ?? '').trim(),
        st_id: String(row[1] ?? '').trim(),
        date_time: String(row[2] ?? '').trim(),
        q1,
        q2,
        q3,
        q4,
        q5,
        q6,
        q7,
        total_score: totalScore,
        result_text: String(row[11] ?? '').trim(),
      };
    });

  return parsed.sort((a, b) => b.date_time.localeCompare(a.date_time));
}

export async function saveAssessmentLogToSheet(
  accessToken: string,
  log: AssessmentLog,
  assessmentSheetTitle = ASSESSMENT_LOG_SHEET_NAME
): Promise<AssessmentLog> {
  const range = encodeSheetRange(assessmentSheetTitle, 'A:L');
  await sheetsFetch(
    `${SHEETS_BASE_URL}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: [
          [
            log.log_id,
            log.st_id,
            log.date_time,
            log.q1,
            log.q2,
            log.q3,
            log.q4,
            log.q5,
            log.q6,
            log.q7,
            log.total_score,
            log.result_text,
          ],
        ],
      }),
    }
  );

  return log;
}
