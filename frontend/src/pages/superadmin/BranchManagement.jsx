// BranchManagement.jsx
import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit2, ToggleLeft } from 'lucide-react';
import { branchAPI } from '../../services/api';
import BranchFormModal from '../../components/superadmin/BranchFormModal';

export default function BranchManagement() {
  const [branches, setBranches] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    branchAPI.getAll()
      .then(({ data }) => setBranches(data.branches || []))
      .catch(() => setBranches([]));
  }, []);

  const filtered = branches.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-gray-900">Branch Management</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Branch
        </button>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search branches..."
          className="input-field pl-11 max-w-md" />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(branch => (
          <div key={branch._id} className="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center text-2xl">🎂</div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${branch.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                {branch.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <h3 className="font-semibold text-gray-900">{branch.name}</h3>
            <p className="text-gray-500 text-sm mt-1">{branch.location}</p>
            <p className="text-gray-400 text-xs mt-0.5">{branch.email}</p>
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
              <div className="text-gray-500">
                <span className="font-semibold text-gray-900">{branch.totalOrders || 0}</span> orders
              </div>
              <div className="flex gap-2">
                <button className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Edit2 size={15} /></button>
                <button className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"><ToggleLeft size={15} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && <BranchFormModal onClose={() => setShowModal(false)} onSuccess={() => branchAPI.getAll().then(({ data }) => setBranches(data.branches || []))} />}
    </div>
  );
}
