-- CreateTable
CREATE TABLE "TDepartment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "parentId" TEXT,
    "managerId" TEXT,
    "status" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TPosition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "description" TEXT,
    "level" INTEGER NOT NULL DEFAULT 1,
    "status" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TPosition_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "TDepartment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TEmployee" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeNo" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gender" TEXT,
    "birthday" DATETIME,
    "idCard" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "departmentId" TEXT,
    "positionId" TEXT,
    "entryDate" DATETIME,
    "contractStart" DATETIME,
    "contractEnd" DATETIME,
    "status" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TEmployee_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "TDepartment" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "TEmployee_positionId_fkey" FOREIGN KEY ("positionId") REFERENCES "TPosition" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TEmployeeArchive" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "education" TEXT,
    "graduateSchool" TEXT,
    "major" TEXT,
    "degree" TEXT,
    "emergencyContact" TEXT,
    "emergencyPhone" TEXT,
    "bankAccount" TEXT,
    "resume" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TEmployeeArchive_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TAttendanceRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "checkInTime" TEXT NOT NULL,
    "checkOutTime" TEXT NOT NULL,
    "lateMinutes" INTEGER NOT NULL DEFAULT 15,
    "earlyMinutes" INTEGER NOT NULL DEFAULT 15,
    "workDays" TEXT NOT NULL DEFAULT '1,2,3,4,5',
    "status" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TAttendanceRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "checkInTime" TEXT,
    "checkOutTime" TEXT,
    "checkInStatus" INTEGER NOT NULL DEFAULT 1,
    "checkOutStatus" INTEGER NOT NULL DEFAULT 1,
    "workHours" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TAttendanceRecord_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TLeaveType" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "daysPerYear" INTEGER NOT NULL DEFAULT 0,
    "needApproval" INTEGER NOT NULL DEFAULT 1,
    "status" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TLeaveApply" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "leaveTypeId" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "days" REAL NOT NULL,
    "reason" TEXT,
    "status" INTEGER NOT NULL DEFAULT 0,
    "approver" TEXT,
    "approveTime" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TLeaveApply_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TLeaveApply_leaveTypeId_fkey" FOREIGN KEY ("leaveTypeId") REFERENCES "TLeaveType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TOvertimeApply" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "hours" REAL NOT NULL,
    "reason" TEXT,
    "status" INTEGER NOT NULL DEFAULT 0,
    "approver" TEXT,
    "approveTime" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TOvertimeApply_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TSalary" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "baseSalary" REAL NOT NULL,
    "positionSalary" REAL NOT NULL,
    "performanceBonus" REAL NOT NULL,
    "overtimePay" REAL NOT NULL,
    "deductions" REAL NOT NULL DEFAULT 0,
    "tax" REAL NOT NULL DEFAULT 0,
    "netSalary" REAL NOT NULL,
    "status" INTEGER NOT NULL DEFAULT 0,
    "releaseDate" DATETIME,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TSalary_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TSocialSecurity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "pension" REAL NOT NULL,
    "medical" REAL NOT NULL,
    "unemployment" REAL NOT NULL,
    "workInjury" REAL NOT NULL,
    "housingFund" REAL NOT NULL,
    "companyPension" REAL NOT NULL,
    "companyMedical" REAL NOT NULL,
    "companyUnemployment" REAL NOT NULL,
    "companyWorkInjury" REAL NOT NULL,
    "companyHousing" REAL NOT NULL,
    "status" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TSocialSecurity_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TRecruitment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "location" TEXT,
    "salaryRange" TEXT,
    "description" TEXT,
    "requirements" TEXT,
    "headCount" INTEGER NOT NULL DEFAULT 1,
    "status" INTEGER NOT NULL DEFAULT 1,
    "publishDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TResume" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "recruitmentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "gender" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "education" TEXT,
    "major" TEXT,
    "graduateSchool" TEXT,
    "workYears" INTEGER,
    "resumeUrl" TEXT,
    "status" INTEGER NOT NULL DEFAULT 0,
    "interviewDate" DATETIME,
    "interviewer" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TResume_recruitmentId_fkey" FOREIGN KEY ("recruitmentId") REFERENCES "TRecruitment" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TTrainingPlan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "trainer" TEXT,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "location" TEXT,
    "targetAudience" TEXT,
    "content" TEXT,
    "status" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TTrainingRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trainingPlanId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "attendance" INTEGER NOT NULL DEFAULT 1,
    "score" REAL,
    "evaluation" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TTrainingRecord_trainingPlanId_fkey" FOREIGN KEY ("trainingPlanId") REFERENCES "TTrainingPlan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TTrainingRecord_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "TDepartment_code_key" ON "TDepartment"("code");

-- CreateIndex
CREATE UNIQUE INDEX "TPosition_code_key" ON "TPosition"("code");

-- CreateIndex
CREATE UNIQUE INDEX "TEmployee_employeeNo_key" ON "TEmployee"("employeeNo");

-- CreateIndex
CREATE UNIQUE INDEX "TEmployeeArchive_employeeId_key" ON "TEmployeeArchive"("employeeId");

-- CreateIndex
CREATE UNIQUE INDEX "TLeaveType_code_key" ON "TLeaveType"("code");
