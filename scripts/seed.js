const Database = require('better-sqlite3');
const db = new Database('./prisma/dev.db');

console.log('插入模拟数据...\n');

// 1. 部门
const departments = [
  { id: 'dept01', name: '技术部', code: 'TECH', description: '技术研发部门' },
  { id: 'dept02', name: '市场部', code: 'MKT', description: '市场推广部门' },
  { id: 'dept03', name: '人力资源部', code: 'HR', description: '人力资源部门' },
  { id: 'dept04', name: '产品部', code: 'PM', description: '产品部门' },
  { id: 'dept05', name: '设计部', code: 'DESIGN', description: '设计部门' },
];

const deptStmt = db.prepare(`
  INSERT OR REPLACE INTO TDepartment (id, name, code, description, status, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, 1, datetime('now'), datetime('now'))
`);
departments.forEach(d => deptStmt.run(d.id, d.name, d.code, d.description));
console.log(`✓ 部门: ${departments.length}条`);

// 2. 岗位
const positions = [
  { id: 'pos01', name: '前端工程师', code: 'FE001', departmentId: 'dept01' },
  { id: 'pos02', name: '后端工程师', code: 'BE001', departmentId: 'dept01' },
  { id: 'pos03', name: '市场经理', code: 'MKT001', departmentId: 'dept02' },
  { id: 'pos04', name: 'HR专员', code: 'HR001', departmentId: 'dept03' },
  { id: 'pos05', name: '测试工程师', code: 'QA001', departmentId: 'dept01' },
  { id: 'pos06', name: '产品经理', code: 'PM001', departmentId: 'dept04' },
  { id: 'pos07', name: 'UI设计师', code: 'UI001', departmentId: 'dept05' },
];

const posStmt = db.prepare(`
  INSERT OR REPLACE INTO TPosition (id, name, code, departmentId, status, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, 1, datetime('now'), datetime('now'))
`);
positions.forEach(p => posStmt.run(p.id, p.name, p.code, p.departmentId));
console.log(`✓ 岗位: ${positions.length}条`);

// 3. 员工 (5个)
const employees = [
  { id: 'emp001', employeeNo: 'EMP001', name: '张三', gender: '男', phone: '13800138001', departmentId: 'dept01', positionId: 'pos01', status: 1, department: '技术部', position: '前端工程师' },
  { id: 'emp002', employeeNo: 'EMP002', name: '李四', gender: '女', phone: '13800138002', departmentId: 'dept01', positionId: 'pos02', status: 1, department: '技术部', position: '后端工程师' },
  { id: 'emp003', employeeNo: 'EMP003', name: '王五', gender: '男', phone: '13800138003', departmentId: 'dept02', positionId: 'pos03', status: 1, department: '市场部', position: '市场经理' },
  { id: 'emp004', employeeNo: 'EMP004', name: '赵六', gender: '女', phone: '13800138004', departmentId: 'dept03', positionId: 'pos04', status: 1, department: '人力资源部', position: 'HR专员' },
  { id: 'emp005', employeeNo: 'EMP005', name: '钱七', gender: '男', phone: '13800138005', departmentId: 'dept01', positionId: 'pos05', status: 1, department: '技术部', position: '测试工程师' },
];

const empStmt = db.prepare(`
  INSERT OR REPLACE INTO TEmployee (id, employeeNo, name, gender, phone, departmentId, positionId, status, department, position, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`);
employees.forEach(e => empStmt.run(e.id, e.employeeNo, e.name, e.gender, e.phone, e.departmentId, e.positionId, e.status, e.department, e.position));
console.log(`✓ 员工: ${employees.length}条`);

// 4. 招聘信息 (4条)
const recruitments = [
  { id: 'rec001', title: '高级前端工程师', department: '技术部', location: '北京', salaryRange: '20k-35k', headCount: 2, description: '负责公司前端架构设计', requirements: '5年以上经验', status: 1 },
  { id: 'rec002', title: 'Java后端开发', department: '技术部', location: '上海', salaryRange: '18k-30k', headCount: 3, description: '负责业务后端开发', requirements: '3年以上Java经验', status: 1 },
  { id: 'rec003', title: '产品经理', department: '产品部', location: '北京', salaryRange: '25k-40k', headCount: 1, description: '负责产品规划', requirements: '5年以上经验', status: 1 },
  { id: 'rec004', title: 'UI设计师', department: '设计部', location: '深圳', salaryRange: '15k-25k', headCount: 2, description: '负责UI设计', requirements: '3年以上经验', status: 1 },
];

const recStmt = db.prepare(`
  INSERT OR REPLACE INTO TRecruitment (id, title, department, location, salaryRange, headCount, description, requirements, status, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`);
recruitments.forEach(r => recStmt.run(r.id, r.title, r.department, r.location, r.salaryRange, r.headCount, r.description, r.requirements, r.status));
console.log(`✓ 招聘信息: ${recruitments.length}条`);

// 5. 考勤记录 (10条)
const dates = ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12'];
const statuses = [
  { in: '09:00', out: '18:00', inStatus: 1, outStatus: 1 },
  { in: '09:15', out: '18:00', inStatus: 2, outStatus: 1 },
  { in: '09:00', out: '17:30', inStatus: 1, outStatus: 2 },
  { in: '09:00', out: '18:00', inStatus: 1, outStatus: 1 },
  { in: '09:00', out: '18:00', inStatus: 1, outStatus: 1 },
];

const attStmt = db.prepare(`
  INSERT OR REPLACE INTO TAttendanceRecord (id, employeeId, date, checkInTime, checkOutTime, checkInStatus, checkOutStatus, workHours, createdAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
`);
for (let i = 0; i < 10; i++) {
  const emp = employees[i % 5];
  const date = dates[i % dates.length];
  const status = statuses[i % statuses.length];
  attStmt.run(`att${String(i+1).padStart(3, '0')}`, emp.id, date, status.in, status.out, status.inStatus, status.outStatus, 8.5);
}
console.log(`✓ 考勤记录: 10条`);

// 6. 薪资记录 (5条)
const salaries = [
  { id: 'sal001', employeeId: 'emp001', year: 2026, month: 2, baseSalary: 15000, positionSalary: 5000, performanceBonus: 3000, overtimePay: 500, deductions: 500, tax: 1200, netSalary: 21800 },
  { id: 'sal002', employeeId: 'emp002', year: 2026, month: 2, baseSalary: 12000, positionSalary: 4000, performanceBonus: 2500, overtimePay: 0, deductions: 300, tax: 900, netSalary: 17300 },
  { id: 'sal003', employeeId: 'emp003', year: 2026, month: 2, baseSalary: 18000, positionSalary: 7000, performanceBonus: 5000, overtimePay: 0, deductions: 800, tax: 2800, netSalary: 26400 },
  { id: 'sal004', employeeId: 'emp004', year: 2026, month: 2, baseSalary: 8000, positionSalary: 2000, performanceBonus: 1500, overtimePay: 200, deductions: 200, tax: 500, netSalary: 11000 },
  { id: 'sal005', employeeId: 'emp005', year: 2026, month: 2, baseSalary: 10000, positionSalary: 3000, performanceBonus: 2000, overtimePay: 300, deductions: 300, tax: 700, netSalary: 14300 },
];

const salStmt = db.prepare(`
  INSERT OR REPLACE INTO TSalary (id, employeeId, year, month, baseSalary, positionSalary, performanceBonus, overtimePay, deductions, tax, netSalary, status, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))
`);
salaries.forEach(s => salStmt.run(s.id, s.employeeId, s.year, s.month, s.baseSalary, s.positionSalary, s.performanceBonus, s.overtimePay, s.deductions, s.tax, s.netSalary));
console.log(`✓ 薪资记录: ${salaries.length}条`);

// 7. 培训计划 (3条)
const trainings = [
  { id: 'tra001', name: '新人入职培训', type: '内部培训', trainer: '赵六', startDate: '2026-03-15', endDate: '2026-03-17', location: '会议室A', targetAudience: '新入职员工', content: '公司文化、制度、流程', status: 1 },
  { id: 'tra002', name: '技术分享会', type: '技术培训', trainer: '张三', startDate: '2026-03-20', endDate: '2026-03-20', location: '会议室B', targetAudience: '技术部', content: 'React新特性分享', status: 1 },
  { id: 'tra003', name: '项目管理培训', type: '管理培训', trainer: '王五', startDate: '2026-04-01', endDate: '2026-04-02', location: '会议室A', targetAudience: '项目经理', content: '敏捷开发实践', status: 1 },
];

const traStmt = db.prepare(`
  INSERT OR REPLACE INTO TTrainingPlan (id, name, type, trainer, startDate, endDate, location, targetAudience, content, status, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`);
trainings.forEach(t => traStmt.run(t.id, t.name, t.type, t.trainer, t.startDate, t.endDate, t.location, t.targetAudience, t.content, t.status));
console.log(`✓ 培训计划: ${trainings.length}条`);

console.log('\n✅ 模拟数据插入完成!');
