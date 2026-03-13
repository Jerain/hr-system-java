'use client';

import { useState, useEffect } from 'react';

interface Overtime {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  reason: string;
  status: string;
}

interface Employee {
  id: string;
  name: string;
}

export default function OvertimePage() {
  const [overtimes, setOvertimes] = useState<Overtime[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // 查询条件
  const [empId, setEmpId] = useState('');
  const [status, setStatus] = useState('');

  // 加班申请弹窗
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    date: '',
    startTime: '',
    endTime: '',
    hours: 0,
    reason: '',
    status: '待审批'
  });

  // 详情弹窗
  const [showDetail, setShowDetail] = useState(false);
  const [detailOvertime, setDetailOvertime] = useState<Overtime | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (empId) params.set('employeeId', empId);
      if (status) params.set('status', status);

      const [overRes, empRes] = await Promise.all([
        fetch(`/api/overtime?${params}`),
        fetch('/api/employees-mini')
      ]);

      const overs = await overRes.json();
      const emps = await empRes.json();

      setOvertimes(overs);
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
      date: '',
      startTime: '',
      endTime: '',
      hours: 0,
      reason: '',
      status: '待审批'
    });
    setShowModal(true);
  }

  function openDetail(over: Overtime) {
    setDetailOvertime(over);
    setShowDetail(true);
  }

  async function saveOvertime() {
    try {
      const res = await fetch('/api/overtime', {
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

  async function deleteOvertime(id: string) {
    if (!confirm('确定要删除该加班记录吗？')) return;
    try {
      await fetch(`/api/overtime?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">加班管理</h1>
        <button onClick={openAddModal} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + 加班申请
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
                <th className="text-left py-3 px-4">加班日期</th>
                <th className="text-left py-3 px-4">开始时间</th>
                <th className="text-left py-3 px-4">结束时间</th>
                <th className="text-left py-3 px-4">时长(小时)</th>
                <th className="text-left py-3 px-4">状态</th>
                <th className="text-left py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {overtimes.length > 0 ? overtimes.map(o => (
                <tr key={o.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{o.employeeName}</td>
                  <td className="py-3 px-4">{o.date}</td>
                  <td className="py-3 px-4">{o.startTime}</td>
                  <td className="py-3 px-4">{o.endTime}</td>
                  <td className="py-3 px-4">{o.hours}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-sm ${
                      o.status === '已同意' ? 'bg-green-100 text-green-800' : 
                      o.status === '已驳回' ? 'bg-red-100 text-red-800' : 
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {o.status || '待审批'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => openDetail(o)} className="text-blue-600 hover:underline mr-3">详情</button>
                    <button onClick={() => deleteOvertime(o.id)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    暂无加班申请
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* 加班申请弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">加班申请</h2>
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
                <label className="block text-sm font-medium mb-1">加班日期</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">开始时间</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">结束时间</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">加班时长(小时)</label>
                <input
                  type="number"
                  value={formData.hours}
                  onChange={(e) => setFormData({...formData, hours: parseFloat(e.target.value) || 0})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">加班原因</label>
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
              <button onClick={saveOvertime} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">提交</button>
            </div>
          </div>
        </div>
      )}

      {/* 详情弹窗 */}
      {showDetail && detailOvertime && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">加班详情</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">申请人：</span>{detailOvertime.employeeName}</div>
              <div><span className="text-gray-500">加班日期：</span>{detailOvertime.date}</div>
              <div><span className="text-gray-500">开始时间：</span>{detailOvertime.startTime}</div>
              <div><span className="text-gray-500">结束时间：</span>{detailOvertime.endTime}</div>
              <div><span className="text-gray-500">加班时长：</span>{detailOvertime.hours}小时</div>
              <div><span className="text-gray-500">状态：</span>{detailOvertime.status}</div>
              <div className="col-span-2"><span className="text-gray-500">加班原因：</span>{detailOvertime.reason || '-'}</div>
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
