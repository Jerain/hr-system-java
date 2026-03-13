import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// 获取简历列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruitmentId = searchParams.get("recruitmentId");
    const status = searchParams.get("status");
    
    const where: any = {};
    if (recruitmentId) where.recruitmentId = recruitmentId;
    if (status) where.status = parseInt(status);
    
    const resumes = await prisma.tResume.findMany({
      where,
      include: { recruitment: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(resumes);
  } catch (error) {
    return NextResponse.json({ error: "获取简历失败" }, { status: 500 });
  }
}

// 创建简历
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const resume = await prisma.tResume.create({
      data: {
        recruitmentId: data.recruitmentId,
        name: data.name,
        gender: data.gender,
        phone: data.phone,
        email: data.email,
        education: data.education,
        major: data.major,
        graduateSchool: data.graduateSchool,
        workYears: data.workYears,
        resumeUrl: data.resumeUrl,
        status: 0, // 待筛选
      },
    });
    return NextResponse.json(resume);
  } catch (error) {
    return NextResponse.json({ error: "创建简历失败" }, { status: 500 });
  }
}

// 更新简历/筛选
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json();
    const resume = await prisma.tResume.update({
      where: { id: data.id },
      data: {
        status: data.status,
        interviewDate: data.interviewDate ? new Date(data.interviewDate) : null,
        interviewer: data.interviewer,
        notes: data.notes,
      },
    });
    return NextResponse.json(resume);
  } catch (error) {
    return NextResponse.json({ error: "更新简历失败" }, { status: 500 });
  }
}

// 删除简历
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "缺少ID" }, { status: 400 });
    
    await prisma.tResume.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}
