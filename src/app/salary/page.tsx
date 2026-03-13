'use client';

import { useState, useEffect } from 'react';

interface Salary {
  id: string;
  employeeId: string;
  year: number;
  month: number;
  baseSalary: number;
  performanceBonus: number;
  overtimePay: number;
  deductions: number;
  tax: number;
  netSalary: number;
  status: string;
}

interface Employee {
  id: string;
  name: string;
}

export default function SalaryPage() {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // 查询条件
  const [empId, setEmpId] = useState('');
  const [month, setMonth] = useState('');

  // 核算弹窗
  const [showModal, setShowModal] = useState(false);
  const [calcData, setCalcData] = useState({
    employeeId: '',
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    baseSalary: 0,
    performanceBonus: 0,
    overtimePay: 0,
    deductions: 0,
    tax: 0,
    status: '已发放'
  });

  // 详情弹窗
  const [showDetail, setShowDetail] = useState(false);
  const [detailSalary, setDetailSalary] = useState<Salary | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (empId) params.set('employeeId', empId);
      if (month) params.set('month', month);

      const [salaryRes, empRes] = await Promise.all([
        fetch(`/api/salary?${params}`),
        fetch('/api/employees-mini')
      ]);

      const sals = await salaryRes.json();
      const emps = await empRes.json();

      setSalaries(sals);
      setEmployees(emps);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function openCalcModal() {
    setCalcData({
      employeeId: '',
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      baseSalary: 0,
      performanceBonus: 0,
      overtimePay: 0,
      deductions: 0,
      tax: 0,
      status: '已发放'
    });
    setShowModal(true);
  }

  function openDetail(record: Salary) {
    setDetailSalary(record);
    setShowDetail(true);
  }

  const netSalary = calcData.baseSalary + calcData.performanceBonus + calcData.overtimePay - calcData.deductions - calcData.tax;

  async function saveSalary() {
    try {
      const data = { ...calcData, netSalary };
      const res = await fetch('/api/salary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (res.ok) {
        setShowModal(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function deleteRecord(id: string) {
    if (!confirm('确定要删除该记录吗？')) return;
    try {
      await fetch(`/api/salary?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  const totalSalary = salaries.reduce((sum, s) => sum + (s.netSalary || 0), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">薪酬管理</h1>
        <button onClick={openCalcModal} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + 薪酬核算
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">员工总数</div>
          <div className="text-2xl font-bold">{employees.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">本月发放人数</div>
          <div className="text-2xl font-bold text-green-600">{salaries.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">薪酬总额</div>
          <div className="text-2xl font-bold text-blue-600">¥{totalSalary.toLocaleString()}</div>
        CRUD
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">人均工资</div>
          <div className="text-2xl font-bold text-purple-600">
            ¥{salaries.length > 0 ? Math.round(totalSalary / salaries.length).toLocaleString() : 0}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4 flex gap-4">
          <select
            value={empId}
            onChange={(e) => setEmpId(e.target.value)}
            className="border rounded-lg px-4 py-2"
          >
            <option value="">全部员工</option>
            {employees.map(e => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border rounded-lg px-4 py-2"
          />
          <button
            onClick={fetchData}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            查询
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">加载中...</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">员工</th>
                <th className="text-left py-3 px-4">月份</th>
                <th className="text-left py-3 px-4">基本工资</th>
                <th className="text-left py-3 px-4">绩效奖金</th>
                <th className="text-left py-3 px-4">加班费</th>
                <th className="text-left py-3 px-4">扣除</th>
                <th className="text-left py-3 px-4">实发工资</th>
                <th className="text-left py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {salaries.length > 0 ? salaries.map(s => (
                <tr key={s.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{employees.find(e => e.id === s.employeeId)?.name || '-'}</td>
                  <td className="py-3 px-4">{s.year}-{String(s.month).padStart(2, '0')}</td>
                  <td className="py-3 px-4">¥{s.baseSalary || 0}</td>
                  <td className="py-3 px-4">¥{s.performanceBonus || 0}</td>
                  <td className="py-3 px-4">¥{s.overtimePay || 0}</td>
                  <td className="py-3 px-4">¥{(s.deductions || 0) + (s.tax || 0)}</td>
                  <td className="py-3 px-4 font-bold text-green-600">¥{s.netSalary || 0}</td>
                  <td className="py-3 px-4">
                    <button onClick={() => openDetail(s)} className="text-blue-600 hover:underline mr-3">详情</button>
                    <button onClick={() => deleteRecord(s.id)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    暂无薪酬数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* 核算弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">薪酬核算</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">员工</label>
                <select
                  value={calcData.employeeId}
                  onChange={(e) => setCalcData({...calcData, employeeId: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">选择员工</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">年份</label>
                  <input
                    type="number"
                    value={calcData.year}
                    onChange={(e) => setCalcData({...calcData, year: parseInt(e.target.value)})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">月份</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={calcData.month}
                    onChange={(e) => setCalcData({...calcData, month: parseInt(e.target.value)})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">基本工资</label>
                  <input
                    type="number"
                    value={calcData.baseSalary}
                    onChange={(e) => setCalcData({...calcData, baseSalary: parseFloat(e.target.value) || 0})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">绩效奖金</label>
                  <input
                    type="number"
                    value={calcData.performanceBonus}
                    onChange={(e) => setCalcData({...calcData, performanceBonus: parseFloat(e.target.value) || 0})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">加班费</label>
                  <input
                    type="number"
                    value={calcData.overtimePay}
                    onChange={(e) => setCalcData({...calcData, overtimePay: parseFloat(e.target.value) || 0})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">扣除</label>
                  <input
                    type="number"
                    value={calcData.deductions}
                    onChange={(e) => setCalcData({...calcData, deductions: parseFloat(e.target.value) || 0})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">税金</label>
                <input
                  type="number"
                  value={calcData.tax}
                  onChange={(e) => setCalcData({...calcData, tax: parseFloat(e.target.value) || 0})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="bg-gray-100 p-4 rounded-lg">
                <div className="text-lg font-bold text-right">
                  实发工资: ¥{netSalary.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">取消</button>
              <button onClick={saveSalary} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
            </div>
          </div>
        </div>
      )}

      {/* 详情弹窗 */}
      {showDetail && detailSalary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">薪酬详情</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">员工：</span>{employees.find(e => e.id === detailSalary.employeeId)?.name || '-'}</div>
              <div><span className="text-gray-500">月份：</span>{detailSalary.year}-{String(detailSalary.month).padStart(2, '0')}</div>
              <div><span className="text-gray-500">基本工资：</span>¥{detailSalary.baseSalary || 0}</div>
              <div><span className="text-gray-500">绩效奖金：</span>¥{detailSalary.performanceBonus || 0}</div>
              <div><span className="text-gray-500">加班费：</span>¥{detailSalary.overtimePay || 0}</div>
              <div><span className="text-gray-500">扣除：</span>¥{detailSalary.deductions || 0}</div>
              <div><span className="text-gray-500">税金：</span>¥{detailSalary.tax || 0}</div>
              <div className="col-span-2 text-lg font-bold text-green-600">
                实发工资: ¥{detailSalary.netSalary || 0}
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button onClick={() => setShowDetail(false)} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
