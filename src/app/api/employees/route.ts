import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '../auth/me/route';

// 获取员工列表
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name');
    const departmentId = searchParams.get('departmentId');
    const status = searchParams.get('status');

    const where: any = {};
    
    if (name) {
      where.name = { contains: name };
    }
    if (departmentId) {
      where.departmentId = departmentId;
    }
    if (status) {
      where.status = parseInt(status);
    }

    const employees = await prisma.tEmployee.findMany({
      where,
      include: {
        department: true,
        position: true
      },
      orderBy: { createdAt: 'desc' }
    });

    // 格式化返回
    const statusMap: any = { 1: '在职', 0: '离职' };
    const formatted = employees.map(e => ({
      id: e.id,
      employeeNo: e.employeeNo,
      name: e.name,
      gender: e.gender,
      phone: e.phone,
      email: e.email,
      department: e.department?.name || '-',
      departmentId: e.departmentId,
      position: e.position?.name || '-',
      positionId: e.positionId,
      entryDate: e.entryDate,
      status: statusMap[e.status] || e.status,
      statusValue: e.status
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Get employees error:', error);
    return NextResponse.json({ error: '获取员工列表失败' }, { status: 500 });
  }
}

// 创建员工
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const body = await request.json();

    // 生成员工编号
    const count = await prisma.tEmployee.count();
    const employeeNo = `EMP${String(count + 1).padStart(4, '0')}`;

    const employee = await prisma.tEmployee.create({
      data: {
        employeeNo,
        name: body.name,
        gender: body.gender,
        phone: body.phone,
        email: body.email,
        idCard: body.idCard,
        departmentId: body.departmentId || null,
        positionId: body.positionId || null,
        entryDate: body.entryDate ? new Date(body.entryDate) : null,
        status: body.status || 1
      }
    });

    return NextResponse.json({
      id: employee.id,
      employeeNo: employee.employeeNo,
      name: employee.name
    });
  } catch (error) {
    console.error('Create employee error:', error);
    return NextResponse.json({ error: '创建员工失败' }, { status: 500 });
  }
}

// 更新员工
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const body = await request.json();

    await prisma.tEmployee.update({
      where: { id: body.id },
      data: {
        name: body.name,
        gender: body.gender,
        phone: body.phone,
        email: body.email,
        idCard: body.idCard,
        departmentId: body.departmentId || null,
        positionId: body.positionId || null,
        entryDate: body.entryDate ? new Date(body.entryDate) : null,
        status: body.status
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update employee error:', error);
    return NextResponse.json({ error: '更新员工失败' }, { status: 500 });
  }
}

// 删除员工
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: '缺少员工ID' }, { status: 400 });
    }

    // 软删除（改为离职状态）
    await prisma.tEmployee.update({
      where: { id },
      data: { status: 0 }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete employee error:', error);
    return NextResponse.json({ error: '删除员工失败' }, { status: 500 });
  }
}
