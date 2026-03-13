'use client';

import { useState, useEffect } from 'react';

interface Training {
  id: string;
  name: string;
  type: string;
  trainer: string;
  startDate: string;
  endDate: string;
  location: string;
  targetAudience: string;
  content: string;
  status: string;
}

export default function TrainingPage() {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);

  const [type, setType] = useState('');
  const [status, setStatus] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    trainer: '',
    startDate: '',
    endDate: '',
    location: '',
    targetAudience: '',
    content: '',
    status: '待开始'
  });

  const [showDetail, setShowDetail] = useState(false);
  const [detailTraining, setDetailTraining] = useState<Training | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (type) params.set('type', type);
      if (status) params.set('status', status);

      const res = await fetch(`/api/training?${params}`);
      const data = await res.json();
      setTrainings(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  function openAddModal() {
    setFormData({
      name: '', type: '', trainer: '', startDate: '', endDate: '',
      location: '', targetAudience: '', content: '', status: '待开始'
    });
    setShowModal(true);
  }

  function openDetail(training: Training) {
    setDetailTraining(training);
    setShowDetail(true);
  }

  async function saveTraining() {
    try {
      const res = await fetch('/api/training', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) { setShowModal(false); fetchData(); }
    } catch (e) { console.error(e); }
  }

  async function deleteTraining(id: string) {
    if (!confirm('确定删除？')) return;
    try {
      await fetch(`/api/training?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) { console.error(e); }
  }

  const totalTrained = trainings.reduce((sum, t) => sum + (t.targetAudience?.split(',').length || 0), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">培训管理</h1>
        <button onClick={openAddModal} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + 创建培训计划
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">培训计划数</div>
          <div className="text-2xl font-bold">{trainings.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">培训总人次</div>
          <div className="text-2xl font-bold text-green-600">{totalTrained}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">进行中</div>
          <div className="text-2xl font-bold text-blue-600">{trainings.filter(t => t.status === '进行中').length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-gray-500 text-sm">已完成</div>
          <div className="text-2xl font-bold text-gray-600">{trainings.filter(t => t.status === '已完成').length}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4 flex gap-4">
          <input type="text" placeholder="搜索培训类型..." value={type} onChange={(e) => setType(e.target.value)} className="border rounded-lg px-4 py-2 flex-1" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded-lg px-4 py-2">
            <option value="">全部状态</option>
            <option value="进行中">进行中</option>
            <option value="已完成">已完成</option>
            <option value="待开始">待开始</option>
          </select>
          <button onClick={fetchData} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">查询</button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">加载中...</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">培训主题</th>
                <th className="text-left py-3 px-4">培训类型</th>
                <th className="text-left py-3 px-4">培训时间</th>
                <th className="text-left py-3 px-4">讲师</th>
                <th className="text-left py-3 px-4">地点</th>
                <th className="text-left py-3 px-4">状态</th>
                <th className="text-left py-3 px-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {trainings.length > 0 ? trainings.map(t => (
                <tr key={t.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium">{t.name}</td>
                  <td className="py-3 px-4">{t.type || '-'}</td>
                  <td className="py-3 px-4">{t.startDate} ~ {t.endDate}</td>
                  <td className="py-3 px-4">{t.trainer || '-'}</td>
                  <td className="py-3 px-4">{t.location || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-sm ${
                      t.status === '进行中' ? 'bg-green-100 text-green-800' : 
                      t.status === '已完成' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>{t.status || '待开始'}</span>
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => openDetail(t)} className="text-blue-600 hover:underline mr-3">详情</button>
                    <button onClick={() => deleteTraining(t.id)} className="text-red-600 hover:underline">删除</button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={7} className="text-center py-8 text-gray-500">暂无培训计划</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">创建培训计划</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">培训主题</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="如：新人入职培训" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">培训类型</label>
                  <input type="text" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="如：内部培训" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">讲师</label>
                  <input type="text" value={formData.trainer} onChange={(e) => setFormData({...formData, trainer: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="如：王五" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">开始日期</label>
                  <input type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">结束日期</label>
                  <input type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">培训地点</label>
                  <input type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="如：会议室A" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">目标受众</label>
                  <input type="text" value={formData.targetAudience} onChange={(e) => setFormData({...formData, targetAudience: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="如：新员工" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">培训内容</label>
                <textarea value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} className="w-full border rounded-lg px-3 py-2" rows={3} placeholder="描述培训内容" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">状态</label>
                <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                  <option value="待开始">待开始</option>
                  <option value="进行中">进行中</option>
                  <option value="已完成">已完成</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">取消</button>
              <button onClick={saveTraining} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
            </div>
          </div>
        </div>
      )}

      {showDetail && detailTraining && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">培训详情</h2>
            <div className="space-y-3 text-sm">
              <div><span className="text-gray-500">培训主题：</span>{detailTraining.name}</div>
              <div><span className="text-gray-500">培训类型：</span>{detailTraining.type || '-'}</div>
              <div><span className="text-gray-500">讲师：</span>{detailTraining.trainer || '-'}</div>
              <div><span className="text-gray-500">培训时间：</span>{detailTraining.startDate} ~ {detailTraining.endDate}</div>
              <div><span className="text-gray-500">培训地点：</span>{detailTraining.location || '-'}</div>
              <div><span className="text-gray-500">目标受众：</span>{detailTraining.targetAudience || '-'}</div>
              <div><span className="text-gray-500">培训内容：</span>{detailTraining.content || '-'}</div>
              <div><span className="text-gray-500">状态：</span>{detailTraining.status}</div>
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
