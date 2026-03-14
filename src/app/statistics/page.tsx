'use client';

import { useState, useEffect } from 'react';

interface EmployeeStats {
  total: number;
  active: number;
  inactive: number;
  deptDistribution: { department: string; count: number }[];
}

interface AttendanceStats {
  year: number;
  month: number;
  records: { checkInStatus: string; count: number }[];
}

interface SalaryStats {
  year: number;
  monthlyRecords: { year: number; month: number; count: number; total: number }[];
  yearTotal: number;
  deptSalary: { deptName: string; count: number; avgSalary: number }[];
}

interface RecruitmentStats {
  total: number;
  active: number;
  paused: number;
  completed: number;
}

interface TrainingStats {
  total: number;
  upcoming: number;
  ongoing: number;
  completed: number;
}

export default function StatisticsPage() {
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [stats, setStats] = useState<{
    employee?: EmployeeStats;
    attendance?: AttendanceStats;
    salary?: SalaryStats;
    recruitment?: RecruitmentStats;
    training?: TrainingStats;
  }>({});

  useEffect(() => {
    loadStats();
  }, [year, month]);

  async function loadStats() {
    setLoading(true);
    try {
      const res = await fetch(`/api/statistics?type=all&year=${year}&month=${month}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">数据统计报表</h1>
        <p className="text-gray-600 mt-2">查看系统各项数据统计</p>
      </div>

      {/* 时间筛选 */}
      <div className="mb-6 flex gap-4 items-center">
        <label className="text-gray-700">统计年份：</label>
        <select
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value))}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {[2024, 2025, 2026, 2027].map(y => (
            <option key={y} value={y}>{y}年</option>
          ))}
        </select>
        <label className="text-gray-700 ml-4">统计月份：</label>
        <select
          value={month}
          onChange={(e) => setMonth(parseInt(e.target.value))}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
            <option key={m} value={m}>{m}月</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">加载中...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 员工统计 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">👥 员工统计</h2>
            {stats.employee && (
              <div>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{stats.employee.total}</div>
                    <div className="text-sm text-gray-600">总人数</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{stats.employee.active}</div>
                    <div className="text-sm text-gray-600">在职</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{stats.employee.inactive}</div>
                    <div className="text-sm text-gray-600">离职</div>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">部门分布</h3>
                  <div className="space-y-2">
                    {stats.employee.deptDistribution.map((dept, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-gray-600">{dept.department}</span>
                        <span className="font-medium">{dept.count}人</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 考勤统计 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">📅 考勤统计</h2>
            {stats.attendance && (
              <div>
                <div className="text-sm text-gray-600 mb-4">
                  {stats.attendance.year}年{stats.attendance.month}月
                </div>
                <div className="space-y-2">
                  {stats.attendance.records.length > 0 ? (
                    stats.attendance.records.map((record, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-gray-700">{record.checkInStatus || '未知'}</span>
                        <span className="font-medium">{record.count}次</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 text-center py-4">暂无考勤记录</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 薪资统计 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">💰 薪资统计</h2>
            {stats.salary && (
              <div>
                <div className="mb-4 p-4 bg-green-50 rounded-lg">
                  <div className="text-sm text-gray-600">{stats.salary.year}年度薪资支出</div>
                  <div className="text-2xl font-bold text-green-600">
                    ¥{stats.salary.yearTotal?.toLocaleString() || 0}
                  </div>
                </div>
                {stats.salary.deptSalary && stats.salary.deptSalary.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">部门平均薪资</h3>
                    <div className="space-y-2">
                      {stats.salary.deptSalary.map((dept, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <span className="text-gray-600">{dept.deptName || '未分配'}</span>
                          <span className="font-medium">¥{Math.round(dept.avgSalary || 0).toLocaleString()}/月</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 招聘统计 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">📋 招聘统计</h2>
            {stats.recruitment && (
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{stats.recruitment.total}</div>
                  <div className="text-sm text-gray-600">总岗位</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{stats.recruitment.active}</div>
                  <div className="text-sm text-gray-600">进行中</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{stats.recruitment.paused}</div>
                  <div className="text-sm text-gray-600">已暂停</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{stats.recruitment.completed}</div>
                  <div className="text-sm text-gray-600">已完成</div>
                </div>
              </div>
            )}
          </div>

          {/* 培训统计 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">📚 培训统计</h2>
            {stats.training && (
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{stats.training.total}</div>
                  <div className="text-sm text-gray-600">总计划</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{stats.training.upcoming}</div>
                  <div className="text-sm text-gray-600">待开始</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{stats.training.ongoing}</div>
                  <div className="text-sm text-gray-600">进行中</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">{stats.training.completed}</div>
                  <div className="text-sm text-gray-600">已完成</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
