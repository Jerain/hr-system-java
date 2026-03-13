'use client';

import { useState, useEffect } from 'react';

interface Recruitment {
  id: string;
  title: string;
  department: string;
  location: string;
  salaryRange: string;
  headCount: number;
  description: string;
  requirements: string;
  status: string;
}

export default function RecruitmentPage() {
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);
  const [loading, setLoading] = useState(true);

  // 查询条件
  const [dept, setDept] = useState('');
  const [status, setStatus] = useState('');

  // 发布职位弹窗
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    salaryRange: '',
    headCount: 1,
    description: '',
    requirements: '',
    status: '进行中'
  });

  // 详情弹窗
  const [showDetail, setShowDetail] = useState(false);
  const [detailJob, setDetailJob] = useState<Recruitment | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dept) params.set('department', dept);
      if (status) params.set('status', status);

      const res = await fetch(`/api/recruitment?${params}`);
      const data = await res.json();
      setRecruitments(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function openAddModal() {
    setFormData({
      title: '',
      department: '',
      location: '',
      salaryRange: '',
      headCount: 1,
      description: '',
      requirements: '',
      status: '进行中'
    });
    setShowModal(true);
  }

  function openDetail(job: Recruitment) {
    setDetailJob(job);
    setShowDetail(true);
  }

  async function saveJob() {
    try {
      const res = await fetch('/api/recruitment', {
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

  async function deleteJob(id: string) {
    if (!confirm('确定要删除该职位吗？')) return;
    try {
      await fetch(`/api/recruitment?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  }

  const totalPositions = recruitments.reduce((sum, r) => sum + (r.headCount || 0), 0);
  const openPositions = recruitments.filter(r => r.status === '进行中').reduce((sum, r) => sum + (r.headCount || 0), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">招聘管理</h1>
        <button onClick={openAddModal} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + 发布职位
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">招聘岗位数</div>
          <div className="text-2xl font-bold">{recruitments.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">招聘总人数</div>
          <div className="text-2xl font-bold text-green-600">{totalPositions}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">进行中</div>
          <div className="text-2xl font-bold text-blue-600">{openPositions}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">已结束</div>
          <div className="text-2xl font-bold text-gray-600">{recruitments.length - openPositions}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4 flex gap-4">
          <input
            type="text"
            placeholder="搜索部门..."
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="border rounded-lg px-4 py-2 flex-1"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border rounded-lg px-4 py-2"
          >
            <option value="">全部状态</option>
            <option value="进行中">进行中</option>
            <option value="已结束">已结束</option>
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
                <th className="text-left py-3 px-4">职位名称</th>
                <th className="text-left py-3 px-4">部门</th>
                <th className="text-left py-3 px-4">招聘人数</th>
                <th className="text-left py-3 px-4">薪资范围</th>
                <th className="text-left py-3 px-4">工作地点</th>
                <th className="text-left py-3 px-4">状态</th>
                <th className="text-left py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {recruitments.length > 0 ? recruitments.map(j => (
                <tr key={j.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium">{j.title}</td>
                  <td className="py-3 px-4">{j.department || '-'}</td>
                  <td className="py-3 px-4">{j.headCount || 0}</td>
                  <td className="py-3 px-4">{j.salaryRange || '-'}</td>
                  <td className="py-3 px-4">{j.location || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-sm ${
                      j.status === '进行中' ? 'bg-green-100 text-green-800' : 
                      j.status === '已结束' ? 'bg-gray-100 text-gray-800' : 
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {j.status || '草稿'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => openDetail(j)} className="text-blue-600 hover:underline mr-3">详情</button>
                    <button onClick={() => deleteJob(j.id)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    暂无招聘岗位
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* 发布职位弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">发布职位</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">职位名称</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="如：高级前端工程师"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">部门</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="如：技术部"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">工作地点</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="如：北京"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">薪资范围</label>
                  <input
                    type="text"
                    value={formData.salaryRange}
                    onChange={(e) => setFormData({...formData, salaryRange: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="如：20K-35K"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">招聘人数</label>
                  <input
                    type="number"
                    value={formData.headCount}
                    onChange={(e) => setFormData({...formData, headCount: parseInt(e.target.value) || 1})}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">职位描述</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                  rows={3}
                  placeholder="描述岗位职责和工作内容"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">任职要求</label>
                <textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({...formData, requirements: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                  rows={3}
                  placeholder="描述任职要求"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">状态</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  <option value="进行中">进行中</option>
                  <option value="已结束">已结束</option>
                  <option value="草稿">草稿</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">取消</button>
              <button onClick={saveJob} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">发布</button>
            </div>
          </div>
        </div>
      )}

      {/* 详情弹窗 */}
      {showDetail && detailJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">职位详情</h2>
            <div className="space-y-3 text-sm">
              <div><span className="text-gray-500">职位名称：</span>{detailJob.title}</div>
              <div><span className="text-gray-500">部门：</span>{detailJob.department || '-'}</div>
              <div><span className="text-gray-500">招聘人数：</span>{detailJob.headCount || 0}</div>
              <div><span className="text-gray-500">薪资范围：</span>{detailJob.salaryRange || '-'}</div>
              <div><span className="text-gray-500">工作地点：</span>{detailJob.location || '-'}</div>
              <div><span className="text-gray-500">职位描述：</span>{detailJob.description || '-'}</div>
              <div><span className="text-gray-500">任职要求：</span>{detailJob.requirements || '-'}</div>
              <div><span className="text-gray-500">状态：</span>{detailJob.status}</div>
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
