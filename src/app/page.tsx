"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// 获取数据的通用函数
async function fetchData(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function Home() {
  const router = useRouter();
  const [stats, setStats] = useState({
    employees: 0,
    departments: 0,
    recruitments: 0,
    trainingPlans: 0,
  });
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        // 获取当前用户
        const userRes = await fetch("/api/auth/me");
        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData);
        }

        const [employees, departments, recruitments, training] = await Promise.all([
          fetchData("/api/employees"),
          fetchData("/api/departments"),
          fetchData("/api/recruitment"),
          fetchData("/api/training"),
        ]);
        setStats({
          employees: employees.length,
          departments: departments.length,
          recruitments: recruitments.filter((r: any) => r.status === '进行中').length,
          trainingPlans: training.length,
        });
      } catch (error) {
        console.error("Failed to load stats:", error);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const handleLogout = async () => {
    // 清除 cookie（通过设置过期时间为过去）
    document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    router.push('/auth/login');
  };

  const cards = [
    { title: "员工总数", value: stats.employees, color: "bg-blue-500", href: "/employees" },
    { title: "部门数量", value: stats.departments, color: "bg-green-500", href: "/employees" },
    { title: "招聘岗位", value: stats.recruitments, color: "bg-purple-500", href: "/recruitment" },
    { title: "培训计划", value: stats.trainingPlans, color: "bg-orange-500", href: "/training" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800">欢迎使用人力资源管理系统</h2>
        <p className="text-gray-600 mt-2">一个全面的人力资源管理平台</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">加载中...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card) => (
            <a
              key={card.title}
              href={card.href}
              className={`${card.color} rounded-lg shadow-md p-6 text-white hover:opacity-90 transition-opacity`}
            >
              <div className="text-sm opacity-80">{card.title}</div>
              <div className="text-3xl font-bold mt-2">{card.value}</div>
            </a>
          ))}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">系统功能</h3>
          <ul className="space-y-3">
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
              员工信息管理 - 员工CRUD、档案管理、部门岗位管理
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              考勤与假期管理 - 考勤记录、请假管理、加班管理
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
              薪酬与福利管理 - 薪酬核算、社保公积金
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
              招聘与培训管理 - 岗位发布、简历管理、培训计划
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">快速操作</h3>
          <div className="grid grid-cols-2 gap-3">
            <a href="/employees" className="p-3 bg-blue-50 text-blue-600 rounded-lg text-center hover:bg-blue-100">
              添加员工
            </a>
            <a href="/attendance" className="p-3 bg-green-50 text-green-600 rounded-lg text-center hover:bg-green-100">
              考勤打卡
            </a>
            <a href="/leave" className="p-3 bg-purple-50 text-purple-600 rounded-lg text-center hover:bg-purple-100">
              请假申请
            </a>
            <a href="/recruitment" className="p-3 bg-orange-50 text-orange-600 rounded-lg text-center hover:bg-orange-100">
              发布职位
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
