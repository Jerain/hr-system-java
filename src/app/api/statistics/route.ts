import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import Database from 'better-sqlite3';

const db = new Database('./prisma/dev.db');

// 认证检查辅助函数
async function checkAuth(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value;
  if (!token) {
    return { authorized: false, error: '未登录' };
  }
  
  const user = await prisma.tUser.findUnique({
    where: { id: token },
    include: { employee: true }
  });
  
  if (!user || user.status === 0) {
    return { authorized: false, error: '无效用户' };
  }
  
  return { authorized: true, user };
}

// 员工统计
async function getEmployeeStats() {
  const total = await prisma.tEmployee.count();
  const active = await prisma.tEmployee.count({ where: { status: 1 } });
  const inactive = await prisma.tEmployee.count({ where: { status: 0 } });
  
  // 部门分布
  const deptStats = await prisma.tEmployee.groupBy({
    by: ['departmentId'],
    _count: true,
    where: { status: 1 }
  });
  
  const departments = await prisma.tDepartment.findMany();
  const deptMap = new Map(departments.map(d => [d.id, d.name]));
  
  const deptDistribution = deptStats.map(d => ({
    department: deptMap.get(d.departmentId || '') || '未分配',
    count: d._count
  }));
  
  return {
    total,
    active,
    inactive,
    deptDistribution
  };
}

// 考勤统计
async function getAttendanceStats(year?: number, month?: number) {
  const currentYear = year || new Date().getFullYear();
  const currentMonth = month || new Date().getMonth() + 1;
  
  const monthStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
  
  // 本月考勤统计
  const attendanceRecords = db.prepare(`
    SELECT checkInStatus, COUNT(*) as count 
    FROM TAttendanceRecord 
    WHERE date LIKE ?
    GROUP BY checkInStatus
  `).all(`${monthStr}%`);
  
  return {
    year: currentYear,
    month: currentMonth,
    records: attendanceRecords
  };
}

// 薪资统计
async function getSalaryStats(year?: number) {
  const currentYear = year || new Date().getFullYear();
  
  const salaryRecords = db.prepare(`
    SELECT year, month, COUNT(*) as count, SUM(netSalary) as total
    FROM TSalary 
    WHERE year = ?
    GROUP BY year, month
    ORDER BY year DESC, month DESC
  `).all(currentYear);
  
  // 年度总支出
  const yearTotal = db.prepare(`
    SELECT SUM(netSalary) as total FROM TSalary WHERE year = ?
  `).get(currentYear) as any;
  
  // 部门薪资分布（通过员工关联）
  const deptSalary = db.prepare(`
    SELECT e.departmentId, d.name as deptName, COUNT(*) as count, AVG(s.netSalary) as avgSalary
    FROM TSalary s
    LEFT JOIN TEmployee e ON s.employeeId = e.id
    LEFT JOIN TDepartment d ON e.departmentId = d.id
    WHERE s.year = ?
    GROUP BY e.departmentId
  `).all(currentYear);
  
  return {
    year: currentYear,
    monthlyRecords: salaryRecords,
    yearTotal: yearTotal?.total || 0,
    deptSalary
  };
}

// 招聘统计
async function getRecruitmentStats() {
  const total = await prisma.tRecruitment.count();
  const active = await prisma.tRecruitment.count({ where: { status: 1 } });
  const paused = await prisma.tRecruitment.count({ where: { status: 0 } });
  const completed = await prisma.tRecruitment.count({ where: { status: 2 } });
  
  return { total, active, paused, completed };
}

// 培训统计
async function getTrainingStats() {
  const total = await prisma.tTrainingPlan.count();
  const upcoming = await prisma.tTrainingPlan.count({ where: { status: 1 } });
  const ongoing = await prisma.tTrainingPlan.count({ where: { status: 2 } });
  const completed = await prisma.tTrainingPlan.count({ where: { status: 3 } });
  
  return { total, upcoming, ongoing, completed };
}

export async function GET(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // employee, attendance, salary, recruitment, training, all
  const year = searchParams.get('year') ? parseInt(searchParams.get('year')!) : undefined;
  const month = searchParams.get('month') ? parseInt(searchParams.get('month')!) : undefined;
  
  try {
    let result: any = {};
    
    if (type === 'employee' || type === 'all') {
      result.employee = await getEmployeeStats();
    }
    
    if (type === 'attendance' || type === 'all') {
      result.attendance = await getAttendanceStats(year, month);
    }
    
    if (type === 'salary' || type === 'all') {
      result.salary = await getSalaryStats(year);
    }
    
    if (type === 'recruitment' || type === 'all') {
      result.recruitment = await getRecruitmentStats();
    }
    
    if (type === 'training' || type === 'all') {
      result.training = await getTrainingStats();
    }
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Statistics error:', error);
    return NextResponse.json({ error: '获取统计数据失败' }, { status: 500 });
  }
}
