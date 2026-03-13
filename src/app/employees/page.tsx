'use client';

import { useState, useEffect } from 'react';

interface Employee {
  id: string;
  name: string;
  gender: string;
  phone: string;
  email: string;
  idCard: string;
  department: string;
  position: string;
  entryDate: string;
  status: string;
}

interface Department {
  id: string;
  name: string;
}

interface Position {
  id: string;
  name: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);

  // 查询条件
  const [name, setName] = useState('');
  const [dept, setDept] = useState('');
  const [empStatus, setEmpStatus] = useState('');

  // 新增/编辑弹窗
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: '', gender: '男', phone: '', email: '', idCard: '',
    department: '', position: '', entryDate: '', status: '在职'
  });

  // 详情弹窗
  const [showDetail, setShowDetail] = useState(false);
  const [detailEmployee, setDetailEmployee] = useState<Employee | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (name) params.set('name', name);
      if (dept) params.set('department', dept);
      if (empStatus) params.set('status', empStatus);

      const [empRes, deptRes, posRes] = await Promise.all([
        fetch(`/api/employees?${params}`),
        fetch('/api/departments'),
        fetch('/api/positions')
      ]);

      const emps = await empRes.json();
      const depts = await deptRes.json();
      const poss = await posRes.json();

      setEmployees(emps);
      setDepartments(depts);
      setPositions(poss);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function openAddModal() {
    setEditingEmployee(null);
    setFormData({
      name: '', gender: '男', phone: '', email: '', idCard: '',
      department: '', position: '', entryDate: '', status: '在职'
    });
    setShowModal(true);
  }

  function openEditModal(emp: Employee) {
    setEditingEmployee(emp);
    setFormData({
      name: emp.name,
      gender: emp.gender,
      phone: emp.phone,
      email: emp.email,
      idCard: emp.idCard,
      department: emp.department,
      position: emp.position,
      entryDate: emp.entryDate,
      status: emp.status
    });
    setShowModal(true);
  }

  function openDetail(emp: Employee) {
    setDetailEmployee(emp);
    setShowDetail(true);
  }

  async function saveEmployee() {
    try {
      const method = editingEmployee ? 'PUT' : 'POST';
      const body = editingEmployee 
        ? { ...formData, id: editingEmployee.id }
        : formData;

      const res = await fetch('/api/employees', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        setShowModal(false);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function deleteEmployee(id: string) {
    if (!confirm('确定要删除该员工吗？')) return;
    try {
      await fetch(`/api/employees?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">员工管理</h1>
        <button onClick={openAddModal} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + 新增员工
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4 flex gap-4">
          <input
            type="text"
            placeholder="搜索姓名..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded-lg px-4 py-2"
          />
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="border rounded-lg px-4 py-2"
          >
            <option value="">全部部门</option>
            {departments.map(d => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
          <select
            value={empStatus}
            onChange={(e) => setEmpStatus(e.target.value)}
            className="border rounded-lg px-4 py-2"
          >
            <option value="">全部状态</option>
            <option value="在职">在职</option>
            <option value="离职">离职</option>
            <option value="试用期">试用期</option>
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
                <th className="text-left py-3 px-4">姓名</th>
                <th className="text-left py-3 px-4">性别</th>
                <th className="text-left py-3 px-4">部门</th>
                <th className="text-left py-3 px-4">岗位</th>
                <th className="text-left py-3 px-4">入职日期</th>
                <th className="text-left py-3 px-4">状态</th>
                <th className="text-left py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {employees.length > 0 ? employees.map(e => (
                <tr key={e.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{e.name}</td>
                  <td className="py-3 px-4">{e.gender}</td>
                  <td className="py-3 px-4">{e.department}</td>
                  <td className="py-3 px-4">{e.position}</td>
                  <td className="py-3 px-4">{e.entryDate}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-sm ${
                      e.status === '在职' ? 'bg-green-100 text-green-800' : 
                      e.status === '离职' ? 'bg-red-100 text-red-800' : 
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => openDetail(e)} className="text-blue-600 hover:underline mr-3">详情</button>
                    <button onClick={() => openEditModal(e)} className="text-green-600 hover:underline mr-3">编辑</button>
                    <button onClick={() => deleteEmployee(e.id)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    暂无员工数据
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* 新增/编辑弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingEmployee ? '编辑员工' : '新增员工'}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">姓名</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">性别</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">手机号</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">邮箱</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">身份证号</label>
                <input
                  type="text"
                  value={formData.idCard}
                  onChange={(e) => setFormData({...formData, idCard: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">部门</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">选择部门</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">岗位</label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({...formData, position: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="">选择岗位</option>
                  {positions.map(p => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">入职日期</label>
                <input
                  type="date"
                  value={formData.entryDate}
                  onChange={(e) => setFormData({...formData, entryDate: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">状态</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="在职">在职</option>
                  <option value="试用期">试用期</option>
                  <option value="离职">离职</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">取消</button>
              <button onClick={saveEmployee} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
            </div>
          </div>
        </div>
      )}

      {/* 详情弹窗 */}
      {showDetail && detailEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">员工详情</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">姓名：</span>{detailEmployee.name}</div>
              <div><span className="text-gray-500">性别：</span>{detailEmployee.gender}</div>
              <div><span className="text-gray-500">手机号：</span>{detailEmployee.phone}</div>
              <div><span className="text-gray-500">邮箱：</span>{detailEmployee.email}</div>
              <div><span className="text-gray-500">身份证号：</span>{detailEmployee.idCard}</div>
              <div><span className="text-gray-500">部门：</span>{detailEmployee.department}</div>
              <div><span className="text-gray-500">岗位：</span>{detailEmployee.position}</div>
              <div><span className="text-gray-500">入职日期：</span>{detailEmployee.entryDate}</div>
              <div><span className="text-gray-500">状态：</span>{detailEmployee.status}</div>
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
