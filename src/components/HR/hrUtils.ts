// Zambian HR & Employee Management Utilities and Data Models

export interface ExtendedProfile {
  id: string;
  employeeNo: string;
  status: 'Active' | 'Leave' | 'Suspended';
  department: string;
  employmentType?: 'Permanent' | 'Contract' | 'Fixed-Term';
  startDate?: string;
  manager?: string;
  phone?: string;
  email?: string;
  nrc?: string;
  tpin?: string;
  napsa?: string;
  nhima?: string;
  bankName?: string;
  bankAccount?: string;
  emergencyContact?: string;
  signature?: string;
  
  // Contract
  basicSalary?: number;
  housingAllowance?: number;
  transportAllowance?: number;
  foodAllowance?: number;
  medicalAllowance?: number;
  workingHours?: string;
  probation?: 'Completed' | 'Under Review' | 'Extended';
  contractExpiry?: string;
  
  // Attendance details
  todayClockIn?: string;
  todayClockOut?: string;
  todayWorked?: string;
  todayLate?: string;
  leaveDaysTaken?: number;
  leaveDaysRemaining?: number;
  
  // Performance
  performanceScore?: number;
  punctuality?: 'Excellent' | 'Good' | 'Average' | 'Needs Improvement';
  customerFeedback?: 'Excellent' | 'Good' | 'Fair';
  disciplinaryCases?: number;
  promotionEligibility?: 'Eligible' | 'Under Review' | 'Not Eligible';
  
  // Assets
  assets?: { name: string; issuedDate?: string; serial?: string; status: 'Issued' | 'Returned' }[];
  
  // Documents
  documents?: { name: string; type?: string; status: 'Verified' | 'Pending' | 'Expired'; dateUploaded: string }[];
  
  // Audit log
  auditLogs?: { timestamp?: string; action?: string; user: string }[];
}

export interface ZambianPayrollResult {
  basic?: number;
  allowances?: number;
  overtime?: number;
  bonus?: number;
  gross?: number;
  paye?: number;
  napsa?: number;
  nhima?: number;
  loans?: number;
  advances?: number;
  totalDeductions?: number;
  netPay?: number;
}

// 2026 Zambian PAYE & Pension Calculation
export function calculateZambianPayroll(
  basic: number,
  allowances: { housing?: number; transport?: number; food?: number; medical: number },
  overtime: number = 0,
  bonus: number = 0,
  loans: number = 0,
  advances: number = 0
): ZambianPayrollResult {
  const allowancesTotal = allowances.housing + allowances.transport + allowances.food + allowances.medical;
  const gross = basic + allowancesTotal + overtime + bonus;
  
  // NHIMA Levy is 1% of the basic salary
  const nhima = basic * 0.01;
  
  // NAPSA Pension contribution is 5% of gross salary, capped at a statutory ceiling of K1,348.40
  const napsa = Math.min(gross * 0.05, 1348.40);
  
  // Zambian PAYE (Pay As You Earn) Tax Brackets:
  // - First K5,100: 0% tax (Tax-free band)
  // - Next K2,000 (K5,101 to K7,100): 20%
  // - Next K2,100 (K7,101 to K9,200): 30%
  // - Above K9,200: 37%
  let paye = 0;
  if (gross > 5100) {
    const band2 = Math.min(gross - 5100, 2000);
    paye += band2 * 0.20;
    
    if (gross > 7100) {
      const band3 = Math.min(gross - 7100, 2100);
      paye += band3 * 0.30;
      
      if (gross > 9200) {
        const band4 = gross - 9200;
        paye += band4 * 0.37;
      }
    }
  }
  
  const totalDeductions = paye + napsa + nhima + loans + advances;
  const netPay = Math.max(0, gross - totalDeductions);
  
  return {
    basic,
    allowances: allowancesTotal,
    overtime,
    bonus,
    gross,
    paye,
    napsa,
    nhima,
    loans,
    advances,
    totalDeductions,
    netPay
  };
}

// Complete profile extensions for our main lodge employee set
export const defaultExtendedProfiles: Record<string, ExtendedProfile> = {
  S1: {
    id: 'S1',
    employeeNo: 'WH-EMP-0002',
    status: 'Active',
    department: 'Housekeeping',
    employmentType: 'Permanent',
    startDate: '2024-03-12',
    manager: 'Ruth Mwale',
    phone: '+260 97 4192038',
    email: 'mary.p@whitehouse.com',
    nrc: '294810/11/1',
    tpin: '1004928102',
    napsa: '55291038410',
    nhima: 'NH-928103-M',
    bankName: 'Zambia National Commercial Bank (ZANACO)',
    bankAccount: '10948201928',
    emergencyContact: 'George Phiri (Husband) - +260 96 3840192',
    signature: 'M. Phiri',
    basicSalary: 4500,
    housingAllowance: 1000,
    transportAllowance: 400,
    foodAllowance: 200,
    medicalAllowance: 300,
    workingHours: '48 hrs/week',
    probation: 'Completed',
    contractExpiry: 'N/A',
    todayClockIn: '07:05',
    todayClockOut: '16:00',
    todayWorked: '8h 55m',
    todayLate: '5 mins',
    leaveDaysTaken: 10,
    leaveDaysRemaining: 14,
    performanceScore: 95,
    punctuality: 'Good',
    customerFeedback: 'Excellent',
    disciplinaryCases: 0,
    promotionEligibility: 'Eligible',
    assets: [
      { name: 'Locker Key', issuedDate: '2024-03-12', serial: 'LK-102', status: 'Issued' },
      { name: 'Housekeeping Tablet', issuedDate: '2025-01-05', serial: 'TAB-HK-12', status: 'Issued' },
      { name: 'Staff Radio', issuedDate: '2024-06-10', serial: 'RAD-203', status: 'Issued' }
    ],
    documents: [
      { name: 'National NRC Copy', type: 'Identification', status: 'Verified', dateUploaded: '2024-03-12' },
      { name: 'Signed Employment Contract', type: 'Contract', status: 'Verified', dateUploaded: '2024-03-12' },
      { name: 'Academic Certificates', type: 'Qualification', status: 'Verified', dateUploaded: '2024-03-12' },
      { name: 'Zanaco Bank Disbursal Letter', type: 'Finance', status: 'Verified', dateUploaded: '2024-03-13' }
    ],
    auditLogs: [
      { timestamp: '2026-07-11 08:30', action: 'Biometric Gate Log Synced', user: 'system' },
      { timestamp: '2026-07-01 10:00', action: 'June Payslip Released', user: 'bwalya.s' }
    ]
  },
  S2: {
    id: 'S2',
    employeeNo: 'WH-EMP-0005',
    status: 'Active',
    department: 'Front Office',
    employmentType: 'Permanent',
    startDate: '2023-01-15',
    manager: 'Musole Chitoti',
    phone: '+260 96 5928103',
    email: 'chanda.k@whitehouse.com',
    nrc: '102938/88/1',
    tpin: '1002938102',
    napsa: '44102938410',
    nhima: 'NH-102938-C',
    bankName: 'Standard Chartered Bank Zambia',
    bankAccount: '01029384810',
    emergencyContact: 'Alice Kapwepwe (Wife) - +260 97 4920193',
    signature: 'C. Kapwepwe',
    basicSalary: 6800,
    housingAllowance: 1500,
    transportAllowance: 500,
    foodAllowance: 300,
    medicalAllowance: 400,
    workingHours: '45 hrs/week',
    probation: 'Completed',
    contractExpiry: 'N/A',
    todayClockIn: '08:00',
    todayClockOut: '17:00',
    todayWorked: '9h 00m',
    todayLate: '0 mins',
    leaveDaysTaken: 4,
    leaveDaysRemaining: 20,
    performanceScore: 92,
    punctuality: 'Excellent',
    customerFeedback: 'Excellent',
    disciplinaryCases: 0,
    promotionEligibility: 'Eligible',
    assets: [
      { name: 'Office Desk Master Keys', issuedDate: '2023-01-15', serial: 'KEY-FO-01', status: 'Issued' },
      { name: 'PMS Mobile Terminal', issuedDate: '2025-05-18', serial: 'TERM-PMS-03', status: 'Issued' }
    ],
    documents: [
      { name: 'National NRC Copy', type: 'Identification', status: 'Verified', dateUploaded: '2023-01-15' },
      { name: 'Employment Contract', type: 'Contract', status: 'Verified', dateUploaded: '2023-01-15' },
      { name: 'Diploma in Hospitality', type: 'Qualification', status: 'Verified', dateUploaded: '2023-01-15' },
      { name: 'Police Clearance Certificate', type: 'Background', status: 'Verified', dateUploaded: '2024-01-10' }
    ],
    auditLogs: [
      { timestamp: '2026-07-11 08:00', action: 'Clocked In', user: 'system' }
    ]
  },
  S3: {
    id: 'S3',
    employeeNo: 'WH-EMP-0006',
    status: 'Active',
    department: 'Maintenance',
    employmentType: 'Permanent',
    startDate: '2024-05-20',
    manager: 'Musole Chitoti',
    phone: '+260 97 8102938',
    email: 'michael.t@whitehouse.com',
    nrc: '401928/10/1',
    tpin: '1005928103',
    napsa: '33102938410',
    nhima: 'NH-401928-M',
    bankName: 'FNB Zambia',
    bankAccount: '62019283840',
    emergencyContact: 'Patricia Tembo (Sister) - +260 95 3810293',
    signature: 'M. Tembo',
    basicSalary: 5000,
    housingAllowance: 1200,
    transportAllowance: 400,
    foodAllowance: 200,
    medicalAllowance: 300,
    workingHours: '48 hrs/week',
    probation: 'Completed',
    contractExpiry: 'N/A',
    todayClockIn: '07:45',
    todayClockOut: 'On Shift',
    todayWorked: '8h',
    todayLate: '0 mins',
    leaveDaysTaken: 2,
    leaveDaysRemaining: 22,
    performanceScore: 88,
    punctuality: 'Good',
    customerFeedback: 'Good',
    disciplinaryCases: 0,
    promotionEligibility: 'Under Review',
    assets: [
      { name: 'Maintenance Workshop Master Key', issuedDate: '2024-05-20', serial: 'KEY-MT-01', status: 'Issued' },
      { name: 'Standard Tool Kit & Drill', issuedDate: '2024-05-20', serial: 'TL-KIT-48', status: 'Issued' }
    ],
    documents: [
      { name: 'NRC Copy', type: 'Identification', status: 'Verified', dateUploaded: '2024-05-20' },
      { name: 'Signed Contract', type: 'Contract', status: 'Verified', dateUploaded: '2024-05-20' }
    ],
    auditLogs: [
      { timestamp: '2026-07-11 07:45', action: 'Clocked In', user: 'system' }
    ]
  },
  S4: {
    id: 'S4',
    employeeNo: 'WH-EMP-0007',
    status: 'Active',
    department: 'Housekeeping',
    employmentType: 'Fixed-Term',
    startDate: '2025-02-10',
    manager: 'Ruth Mwale',
    phone: '+260 95 3019283',
    email: 'evelyn.m@whitehouse.com',
    nrc: '501928/11/1',
    tpin: '1008102938',
    napsa: '22102938410',
    nhima: 'NH-501928-E',
    bankName: 'ABSA Bank Zambia',
    bankAccount: '00192838192',
    emergencyContact: 'John Mwansa (Brother) - +260 97 1029384',
    signature: 'E. Mwansa',
    basicSalary: 3200,
    housingAllowance: 800,
    transportAllowance: 300,
    foodAllowance: 200,
    medicalAllowance: 200,
    workingHours: '48 hrs/week',
    probation: 'Completed',
    contractExpiry: '2027-02-09',
    todayClockIn: 'Absent',
    todayClockOut: 'Absent',
    todayWorked: '0h',
    todayLate: '0',
    leaveDaysTaken: 1,
    leaveDaysRemaining: 23,
    performanceScore: 82,
    punctuality: 'Average',
    customerFeedback: 'Fair',
    disciplinaryCases: 1,
    promotionEligibility: 'Not Eligible',
    assets: [
      { name: 'Staff Uniform Roster Set', issuedDate: '2025-02-10', serial: 'UNI-HK-09', status: 'Issued' },
      { name: 'Locker Key', issuedDate: '2025-02-10', serial: 'LK-114', status: 'Issued' }
    ],
    documents: [
      { name: 'NRC Copy', type: 'Identification', status: 'Verified', dateUploaded: '2025-02-10' },
      { name: 'Contract Agreement', type: 'Contract', status: 'Verified', dateUploaded: '2025-02-10' }
    ],
    auditLogs: []
  },
  S5: {
    id: 'S5',
    employeeNo: 'WH-EMP-0008',
    status: 'Active',
    department: 'Food & Beverage',
    employmentType: 'Permanent',
    startDate: '2022-11-01',
    manager: 'Musole Chitoti',
    phone: '+260 97 1029384',
    email: 'brighton.z@whitehouse.com',
    nrc: '902198/88/1',
    tpin: '1009021982',
    napsa: '11902198410',
    nhima: 'NH-902198-B',
    bankName: 'Zambia National Commercial Bank (ZANACO)',
    bankAccount: '10928381928',
    emergencyContact: 'Sarah Zulu (Wife) - +260 96 9021829',
    signature: 'B. Zulu',
    basicSalary: 7500,
    housingAllowance: 1500,
    transportAllowance: 500,
    foodAllowance: 400,
    medicalAllowance: 400,
    workingHours: '45 hrs/week',
    probation: 'Completed',
    contractExpiry: 'N/A',
    todayClockIn: '06:45',
    todayClockOut: '15:15',
    todayWorked: '8h 30m',
    todayLate: '0 mins',
    leaveDaysTaken: 8,
    leaveDaysRemaining: 16,
    performanceScore: 94,
    punctuality: 'Excellent',
    customerFeedback: 'Excellent',
    disciplinaryCases: 0,
    promotionEligibility: 'Eligible',
    assets: [
      { name: 'Kitchen Pantry Master Keys', issuedDate: '2022-11-01', serial: 'KEY-FB-CHEF', status: 'Issued' }
    ],
    documents: [
      { name: 'NRC Copy', type: 'Identification', status: 'Verified', dateUploaded: '2022-11-01' },
      { name: 'Employment Contract', type: 'Contract', status: 'Verified', dateUploaded: '2022-11-01' },
      { name: 'Culinary Arts Degree', type: 'Qualification', status: 'Verified', dateUploaded: '2022-11-01' }
    ],
    auditLogs: []
  },
  S6: {
    id: 'S6',
    employeeNo: 'WH-EMP-0001',
    status: 'Active',
    department: 'HR', // Will render under Management / Admin
    employmentType: 'Permanent',
    startDate: '2024-01-01',
    manager: 'Board of Directors',
    phone: '+260 97 7000001',
    email: 'musole.c@whitehouse.com',
    nrc: '101010/10/1',
    tpin: '1001010101',
    napsa: '10101010101',
    nhima: 'NH-101010-G',
    bankName: 'Zambia National Commercial Bank (ZANACO)',
    bankAccount: '10000000001',
    emergencyContact: 'Grace Chitoti (Wife) - +260 96 7000002',
    signature: 'M. Chitoti',
    basicSalary: 18000,
    housingAllowance: 2000,
    transportAllowance: 800,
    foodAllowance: 500,
    medicalAllowance: 500,
    workingHours: '40 hrs/week',
    probation: 'Completed',
    contractExpiry: 'N/A',
    todayClockIn: '08:02',
    todayClockOut: '17:03',
    todayWorked: '8h 51m',
    todayLate: '2 mins',
    leaveDaysTaken: 2,
    leaveDaysRemaining: 22,
    performanceScore: 98,
    punctuality: 'Excellent',
    customerFeedback: 'Excellent',
    disciplinaryCases: 0,
    promotionEligibility: 'Eligible',
    assets: [
      { name: 'Lodge Laptop (ThinkPad X1)', issuedDate: '2024-01-01', serial: 'LP-WH-01', status: 'Issued' },
      { name: 'Lodge Main Safe Master Keys', issuedDate: '2024-01-01', serial: 'KEY-SAFE-01', status: 'Issued' }
    ],
    documents: [
      { name: 'NRC Passport Scan', type: 'Identification', status: 'Verified', dateUploaded: '2024-01-01' },
      { name: 'Signed Executive Contract', type: 'Contract', status: 'Verified', dateUploaded: '2024-01-01' },
      { name: 'Post-Grad Business Degree', type: 'Qualification', status: 'Verified', dateUploaded: '2024-01-01' }
    ],
    auditLogs: []
  },
  S7: {
    id: 'S7',
    employeeNo: 'WH-EMP-0003',
    status: 'Leave',
    department: 'Food & Beverage',
    employmentType: 'Permanent',
    startDate: '2023-11-15',
    manager: 'Brighton Zulu',
    phone: '+260 97 4920192',
    email: 'john.b@whitehouse.com',
    nrc: '301928/11/1',
    tpin: '1003019283',
    napsa: '55102938410',
    nhima: 'NH-301928-J',
    bankName: 'Atlas Mara Zambia',
    bankAccount: '00301928381',
    emergencyContact: 'Moses Banda (Father) - +260 95 4920192',
    signature: 'J. Banda',
    basicSalary: 5800,
    housingAllowance: 1200,
    transportAllowance: 400,
    foodAllowance: 300,
    medicalAllowance: 300,
    workingHours: '48 hrs/week',
    probation: 'Completed',
    contractExpiry: 'N/A',
    todayClockIn: 'Leave',
    todayClockOut: 'Leave',
    todayWorked: '0h',
    todayLate: '0',
    leaveDaysTaken: 14,
    leaveDaysRemaining: 10,
    performanceScore: 90,
    punctuality: 'Good',
    customerFeedback: 'Excellent',
    disciplinaryCases: 0,
    promotionEligibility: 'Eligible',
    assets: [
      { name: 'Professional Knife Roll Set', issuedDate: '2023-11-15', serial: 'KN-SET-08', status: 'Issued' }
    ],
    documents: [
      { name: 'NRC Copy', type: 'Identification', status: 'Verified', dateUploaded: '2023-11-15' },
      { name: 'Signed Contract', type: 'Contract', status: 'Verified', dateUploaded: '2023-11-15' }
    ],
    auditLogs: []
  },
  S8: {
    id: 'S8',
    employeeNo: 'WH-EMP-0004',
    status: 'Active',
    department: 'Housekeeping',
    employmentType: 'Permanent',
    startDate: '2024-06-01',
    manager: 'Chanda Kapwepwe',
    phone: '+260 95 4910293',
    email: 'ruth.m@whitehouse.com',
    nrc: '402910/11/1',
    tpin: '1004029102',
    napsa: '44102938102',
    nhima: 'NH-402910-R',
    bankName: 'Ecobank Zambia',
    bankAccount: '00402910391',
    emergencyContact: 'Thomas Mwale (Husband) - +260 97 4029102',
    signature: 'R. Mwale',
    basicSalary: 4200,
    housingAllowance: 1000,
    transportAllowance: 400,
    foodAllowance: 200,
    medicalAllowance: 300,
    workingHours: '48 hrs/week',
    probation: 'Completed',
    contractExpiry: 'N/A',
    todayClockIn: '07:12',
    todayClockOut: '16:05',
    todayWorked: '8h 53m',
    todayLate: '12 mins',
    leaveDaysTaken: 6,
    leaveDaysRemaining: 18,
    performanceScore: 91,
    punctuality: 'Excellent',
    customerFeedback: 'Good',
    disciplinaryCases: 0,
    promotionEligibility: 'Eligible',
    assets: [
      { name: 'Master Housekeeping Keycard', issuedDate: '2024-06-01', serial: 'KC-WH-HK01', status: 'Issued' },
      { name: 'Housekeeping Radio Unit', issuedDate: '2024-06-01', serial: 'RAD-008', status: 'Issued' }
    ],
    documents: [
      { name: 'NRC Copy', type: 'Identification', status: 'Verified', dateUploaded: '2024-06-01' },
      { name: 'Signed Contract', type: 'Contract', status: 'Verified', dateUploaded: '2024-06-01' }
    ],
    auditLogs: []
  }
};
