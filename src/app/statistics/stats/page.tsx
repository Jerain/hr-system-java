"use client";

import { useEffect, useState } from "react";

type StatsType = 'overview' | 'employee' | 'attendance' | 'salary' | 'recruitment' | 'training';

interface StatsData {
  overview?: any;
  employeeByDepartment?: any[];
  employeeByPosition?: any[];
  attendanceSummary?: any;
  salarySummary?: any;
  salaryByDepartment?: any[];
  recruitmentSummary?: any;
  trainingSummary?: any;
}

export default function StatsPage() {
  const [activeTab, setActiveTab] = useState<StatsType>('overview');
  const [data, setData] = useState<StatsData>({});
  const [loading, setLoading] = useState(false);

  const fetchStats = async (type: StatsType) => {
    setLoading(true);
    try {
      let endpoint = '/api/stats?type=';
      switch (type) {
        case 'overview':
          endpoint += 'overview';
          break;
        case 'employee':
          // 员工统计需要多个数据
          const [byDept, byPos] = await Promise.all([
            fetch('/api/stats?type=employeeByDepartment').then(r => r.json()),
            fetch('/api/stats?type=employeeByPosition').then(r => r.json()),
          ]);
          setData(prev => ({ ...prev, employeeByDepartment: byDept, employeeByPosition: byPos }));
          setLoading(false);
          return;
        case 'attendance':
          endpoint += 'attendanceSummary';
          break;
        case 'salary':
          const [salarySum, salaryByDept] = await Promise.all([
            fetch('/api/stats?type=salarySummary').then(r => r.json()),
            fetch('/api/stats?type=salaryByDepartment').then(r => r.json()),
          ]);
          setData(prev => ({ ...prev, salarySummary: salarySum, salaryByDepartment: salaryByDept }));
          setLoading(false);
          return;
        case 'recruitment':
          endpoint += 'recruitmentSummary';
          break;
        case 'training':
          endpoint += 'trainingSummary';
          break;
      }
      const res = await fetch(endpoint);
      const json = await res.json();
      setData(prev => ({ ...prev, [type === 'overview' ? 'overview' : type + 'Summary']: json }));
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats(activeTab);
  }, [activeTab]);

  const tabs = [
    { key: 'overview', label: '概览' },
    { key: 'employee', label: '员工统计' },
    { key: 'attendance', label: '考勤统计' },
    { key: 'salary', label: '薪资统计' },
    { key: 'recruitment', label: '招聘统计' },
    { key: 'training', label: '培训统计' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">数据统计报表</h1>
        <p className="text-gray-600">查看系统各项数据统计与分析</p>
      </div>

      {/* Tab 导航 */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as StatsType)}
              className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">加载中...</div>
        </div>
      ) : (
        <>
          {/* 概览 */}
          {activeTab === 'overview' && data.overview && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">员工总数</div>
                <div className="text-3xl font-bold text-blue-600 mt-2">{data.overview.employees}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">部门数量</div>
                <div className="text-3xl font-bold text-green-600 mt-2">{data.overview.departments}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">招聘岗位</div>
                <div className="text-3xl font-bold text-purple-600 mt-2">{data.overview.recruitments}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">职位数量</div>
                <div className="text-3xl font-bold text-orange-600 mt-2">{data.overview.positions}</div>
              </div>
            </div>
          )}

          {/* 员工统计 */}
          {activeTab === 'employee' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">部门人员分布</h3>
                <div className="space-y-3">
                  {data.employeeByDepartment?.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-gray-600">{item.department}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-blue-500 h-2 rounded-full" 
                            style={{ width: `${Math.min(100, (item.count / (data.employeeByDepartment?.[0]?.count || 1)) * 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{item.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">职位人员分布</h3>
                <div className="space-y-3">
                  {data.employeeByPosition?.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-gray-600">{item.position}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${Math.min(100, (item.count / (data.employeeByPosition?.[0]?.count || 1)) * 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{item.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 考勤统计 */}
          {activeTab === 'attendance' && data.attendanceSummary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">本月考勤总数</div>
                <div className="text-3xl font-bold text-blue-600 mt-2">{data.attendanceSummary.total}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">正常</div>
                <div className="text-3xl font-bold text-green-600 mt-2">{data.attendanceSummary.normal}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">迟到</div>
                <div className="text-3xl font-bold text-orange-600 mt-2">{data.attendanceSummary.late}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">缺卡</div>
                <div className="text-3xl font-bold text-red-600 mt-2">{data.attendanceSummary.missing}</div>
              </div>
            </div>
          )}

          {/* 薪资统计 */}
          {activeTab === 'salary' && (
            <div className="space-y-6">
              {data.salarySummary && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-sm text-gray-500">薪资发放记录</div>
                    <div className="text-3xl font-bold text-blue-600 mt-2">{data.salarySummary.total}</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-sm text-gray-500">平均工资</div>
                    <div className="text-3xl font-bold text-green-600 mt-2">¥{Number(data.salarySummary.avgSalary || 0).toFixed(2)}</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="text-sm text-gray-500">薪资总支出</div>
                    <div className="text-3xl font-bold text-purple-600 mt-2">¥{Number(data.salarySummary.totalSalary || 0).toFixed(2)}</div>
                  </div>
                </div>
              )}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">部门平均薪资</h3>
                <div className="space-y-3">
                  {data.salaryByDepartment?.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-gray-600">{item.department}</span>
                      <div className="flex items-center">
                        <div className="w-48 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-purple-500 h-2 rounded-full" 
                            style={{ width: `${Math.min(100, (item.avgSalary / (data.salaryByDepartment?.[0]?.avgSalary || 1)) * 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">¥{Number(item.avgSalary || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 招聘统计 */}
          {activeTab === 'recruitment' && data.recruitmentSummary && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">招聘岗位</div>
                <div className="text-3xl font-bold text-blue-600 mt-2">{data.recruitmentSummary.total}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">招聘人数</div>
                <div className="text-3xl font-bold text-green-600 mt-2">{data.recruitmentSummary.totalHeadcount}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">进行中</div>
                <div className="text-3xl font-bold text-purple-600 mt-2">{data.recruitmentSummary.ongoing}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">简历数</div>
                <div className="text-3xl font-bold text-orange-600 mt-2">{data.recruitmentSummary.resumes}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">已完成</div>
                <div className="text-3xl font-bold text-gray-600 mt-2">{data.recruitmentSummary.completed}</div>
              </div>
            </div>
          )}

          {/* 培训统计 */}
          {activeTab === 'training' && data.trainingSummary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">培训计划总数</div>
                <div className="text-3xl font-bold text-blue-600 mt-2">{data.trainingSummary.total}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">进行中</div>
                <div className="text-3xl font-bold text-green-600 mt-2">{data.trainingSummary.ongoing}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">待开始</div>
                <div className="text-3xl font-bold text-orange-600 mt-2">{data.trainingSummary.upcoming}</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-sm text-gray-500">已完成</div>
                <div className="text-3xl font-bold text-gray-600 mt-2">{data.trainingSummary.completed}</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
