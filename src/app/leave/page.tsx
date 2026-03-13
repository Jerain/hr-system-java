'use client';

import { useState, useEffect } from 'react';

interface Leave {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
}

interface Employee {
  id: string;
  name: string;
}

export default function LeavePage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // 查询条件
  const [empId, setEmpId] = useState('');
  const [status, setStatus] = useState('');

  // 请假申请弹窗
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    leaveType: '年假',
    startDate: '',
    endDate: '',
    days: 1,
    reason: '',
    status: '待审批'
  });

  // 详情弹窗
  const [showDetail, setShowDetail] = useState(false);
  const [detailLeave, setDetailLeave] = useState<Leave | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (empId) params.set('employeeId', empId);
      if (status) params.set('status', status);

      const [leaveRes, empRes] = await Promise.all([
        fetch(`/api/leave?${params}`),
        fetch('/api/employees-mini')
      ]);

      const levs = await leaveRes.json();
      const emps = await empRes.json();

      setLeaves(levs);
      setEmployees(emps);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function openAddModal() {
    setFormData({
      employeeId: '',
      leaveType: '年假',
      startDate: '',
      endDate: '',
      days: 1,
      reason: '',
      status: '待审批'
    });
    setShowModal(true);
  }

  function openDetail(leave: Leave) {
    setDetailLeave(leave);
    setShowDetail(true);
  }

  async function saveLeave() {
    try {
      const res = await fetch('/api/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setShowModal(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function deleteLeave(id: string) {
    if (!confirm('确定要删除该请假记录吗？')) return;
    try {
      await fetch(`/api/leave?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">请假管理</h1>
        <button onClick={openAddModal} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + 请假申请
        </button>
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
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border rounded-lg px-4 py-2"
          >
            <option value="">全部状态</option>
            <option value="待审批">待审批</option>
            <option value="已同意">已同意</option>
            <option value="已驳回">已驳回</option>
          </select>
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
                <th className="text-left py-3 px-4">申请人</th>
                <th className="text-left py-3 px-4">请假类型</th>
                <th className="text-left py-3 px-4">开始日期</th>
                <th className="text-left py-3 px-4">结束日期</th>
                <th className="text-left py-3 px-4">天数</th>
                <th className="text-left py-3 px-4">状态</th>
                <th className="text-left py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {leaves.length > 0 ? leaves.map(l => (
                <tr key={l.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{l.employeeName}</td>
                  <td className="py-3 px-4">{l.leaveType}</td>
                  <td className="py-3 px-4">{l.startDate}</td>
                  <td className="py-3 px-4">{l.endDate}</td>
                  <td className="py-3 px-4">{l.days}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-sm ${
                      l.status === '已同意' ? 'bg-green-100 text-green-800' : 
                      l.status === '已驳回' ? 'bg-red-100 text-red-800' : 
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {l.status || '待审批'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => openDetail(l)} className="text-blue-600 hover:underline mr-3">详情</button>
                    <button onClick={() => deleteLeave(l.id)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    暂无请假记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* 请假申请弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">请假申请</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">员工</label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">选择员工</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">请假类型</label>
                <select
                  value={formData.leaveType}
                  onChange={(e) => setFormData({...formData, leaveType: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="年假">年假</option>
                  <option value="病假">病假</option>
                  <option value="事假">事假</option>
                  <option value="婚假">婚假</option>
                  <option value="产假">产假</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">开始日期</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">结束日期</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">请假天数</label>
                <input
                  type="number"
                  value={formData.days}
                  onChange={(e) => setFormData({...formData, days: parseFloat(e.target.value) || 1})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">请假原因</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">取消</button>
              <button onClick={saveLeave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">提交</button>
            </div>
          </div>
        </div>
      )}

      {/* 详情弹窗 */}
      {showDetail && detailLeave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">请假详情</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">申请人：</span>{detailLeave.employeeName}</div>
              <div><span className="text-gray-500">请假类型：</span>{detailLeave.leaveType}</div>
              <div><span className="text-gray-500">开始日期：</span>{detailLeave.startDate}</div>
              <div><span className="text-gray-500">结束日期：</span>{detailLeave.endDate}</div>
              <div><span className="text-gray-500">请假天数：</span>{detailLeave.days}</div>
              <div><span className="text-gray-500">状态：</span>{detailLeave.status}</div>
              <div className="col-span-2"><span className="text-gray-500">请假原因：</span>{detailLeave.reason || '-'}</div>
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
