'use client';

import { useState, useEffect } from 'react';

interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: string;
  remarks: string;
}

interface Employee {
  id: string;
  name: string;
}

export default function AttendancePage() {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // 查询条件
  const [empId, setEmpId] = useState('');
  const [date, setDate] = useState('');

  // 打卡弹窗
  const [showModal, setShowModal] = useState(false);
  const [clockInData, setClockInData] = useState({
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    checkIn: '',
    checkOut: '',
    status: '正常',
    remarks: ''
  });

  // 详情弹窗
  const [showDetail, setShowDetail] = useState(false);
  const [detailRecord, setDetailRecord] = useState<Attendance | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (empId) params.set('employeeId', empId);
      if (date) params.set('date', date);

      const [attRes, empRes] = await Promise.all([
        fetch(`/api/attendance?${params}`),
        fetch('/api/employees-mini')
      ]);

      const atts = await attRes.json();
      const emps = await empRes.json();

      setRecords(atts);
      setEmployees(emps);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function openClockModal() {
    setClockInData({
      employeeId: '',
      date: new Date().toISOString().split('T')[0],
      checkIn: '',
      checkOut: '',
      status: '正常',
      remarks: ''
    });
    setShowModal(true);
  }

  function openDetail(record: Attendance) {
    setDetailRecord(record);
    setShowDetail(true);
  }

  async function saveClockIn() {
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clockInData)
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
      await fetch(`/api/attendance?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">考勤管理</h1>
        <button onClick={openClockModal} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + 打卡
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">考勤记录</div>
          <div className="text-2xl font-bold">{records.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">正常</div>
          <div className="text-2xl font-bold text-green-600">
            {records.filter(r => r.status === '正常').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">迟到</div>
          <div className="text-2xl font-bold text-yellow-600">
            {records.filter(r => r.status === '迟到').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">缺勤</div>
          <div className="text-2xl font-bold text-red-600">
            {records.filter(r => r.status === '缺勤').length}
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
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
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
                <th className="text-left py-3 px-4">日期</th>
                <th className="text-left py-3 px-4">签到</th>
                <th className="text-left py-3 px-4">签退</th>
                <th className="text-left py-3 px-4">状态</th>
                <th className="text-left py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {records.length > 0 ? records.map(r => (
                <tr key={r.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{r.employeeName}</td>
                  <td className="py-3 px-4">{r.date}</td>
                  <td className="py-3 px-4">{r.checkIn || '-'}</td>
                  <td className="py-3 px-4">{r.checkOut || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-sm ${
                      r.status === '正常' ? 'bg-green-100 text-green-800' : 
                      r.status === '迟到' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-red-100 text-red-800'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => openDetail(r)} className="text-blue-600 hover:underline mr-3">详情</button>
                    <button onClick={() => deleteRecord(r.id)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    暂无考勤记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* 打卡弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">考勤打卡</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">员工</label>
                <select
                  value={clockInData.employeeId}
                  onChange={(e) => setClockInData({...clockInData, employeeId: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">选择员工</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">日期</label>
                <input
                  type="date"
                  value={clockInData.date}
                  onChange={(e) => setClockInData({...clockInData, date: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">签到时间</label>
                  <input
                    type="time"
                    value={clockInData.checkIn}
                    onChange={(e) => setClockInData({...clockInData, checkIn: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">签退时间</label>
                  <input
                    type="time"
                    value={clockInData.checkOut}
                    onChange={(e) => setClockInData({...clockInData, checkOut: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">状态</label>
                <select
                  value={clockInData.status}
                  onChange={(e) => setClockInData({...clockInData, status: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="正常">正常</option>
                  <option value="迟到">迟到</option>
                  <option value="缺勤">缺勤</option>
                  <option value="早退">早退</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">备注</label>
                <textarea
                  value={clockInData.remarks}
                  onChange={(e) => setClockInData({...clockInData, remarks: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">取消</button>
              <button onClick={saveClockIn} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
            </div>
          </div>
        </div>
      )}

      {/* 详情弹窗 */}
      {showDetail && detailRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">考勤详情</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">员工：</span>{detailRecord.employeeName}</div>
              <div><span className="text-gray-500">日期：</span>{detailRecord.date}</div>
              <div><span className="text-gray-500">签到时间：</span>{detailRecord.checkIn || '-'}</div>
              <div><span className="text-gray-500">签退时间：</span>{detailRecord.checkOut || '-'}</div>
              <div><span className="text-gray-500">状态：</span>{detailRecord.status}</div>
              <div><span className="text-gray-500">备注：</span>{detailRecord.remarks || '-'}</div>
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
