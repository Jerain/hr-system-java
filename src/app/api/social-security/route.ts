import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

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

// 获取社保记录
export async function GET(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get("employeeId");
    const year = searchParams.get("year");
    const month = searchParams.get("month");
    
    const where: any = {};
    if (employeeId) where.employeeId = employeeId;
    if (year) where.year = parseInt(year);
    if (month) where.month = parseInt(month);
    
    const socialSecurities = await prisma.tSocialSecurity.findMany({
      where,
      include: { employee: true },
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });
    return NextResponse.json(socialSecurities);
  } catch (error) {
    return NextResponse.json({ error: "获取社保数据失败" }, { status: 500 });
  }
}

// 创建社保记录
export async function POST(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  try {
    const data = await request.json();
    const socialSecurity = await prisma.tSocialSecurity.create({
      data: {
        employeeId: data.employeeId,
        year: data.year,
        month: data.month,
        pension: data.pension ?? 0,
        medical: data.medical ?? 0,
        unemployment: data.unemployment ?? 0,
        workInjury: data.workInjury ?? 0,
        housingFund: data.housingFund ?? 0,
        companyPension: data.companyPension ?? 0,
        companyMedical: data.companyMedical ?? 0,
        companyUnemployment: data.companyUnemployment ?? 0,
        companyWorkInjury: data.companyWorkInjury ?? 0,
        companyHousing: data.companyHousing ?? 0,
        status: data.status ?? 0,
      },
    });
    return NextResponse.json(socialSecurity);
  } catch (error) {
    return NextResponse.json({ error: "创建社保记录失败" }, { status: 500 });
  }
}

// 更新社保记录
export async function PUT(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  try {
    const data = await request.json();
    const socialSecurity = await prisma.tSocialSecurity.update({
      where: { id: data.id },
      data: {
        pension: data.pension,
        medical: data.medical,
        unemployment: data.unemployment,
        workInjury: data.workInjury,
        housingFund: data.housingFund,
        companyPension: data.companyPension,
        companyMedical: data.companyMedical,
        companyUnemployment: data.companyUnemployment,
        companyWorkInjury: data.companyWorkInjury,
        companyHousing: data.companyHousing,
        status: data.status,
      },
    });
    return NextResponse.json(socialSecurity);
  } catch (error) {
    return NextResponse.json({ error: "更新社保记录失败" }, { status: 500 });
  }
}

// 删除社保记录
export async function DELETE(request: NextRequest) {
  // 认证检查
  const auth = await checkAuth(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "缺少ID" }, { status: 400 });
    
    await prisma.tSocialSecurity.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
