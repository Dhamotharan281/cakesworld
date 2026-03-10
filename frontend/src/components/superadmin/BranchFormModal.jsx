import { useState } from 'react';
import { X, GitBranch, User, MapPin, Phone, Mail, Lock } from 'lucide-react';
import { branchAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function BranchFormModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: '', branchCode: '', location: '', phone: '', email: '',
    address: { line1: '', city: '', state: '', pincode: '' },
    adminName: '', adminEmail: '', adminPassword: '',
    openingTime: '08:00', closingTime: '22:00',
    deliveryRadius: 10, minOrderAmount: 200, deliveryCharge: 50,
  });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setForm(f => ({ ...f, address: { ...f.address, [field]: value } }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await branchAPI.create(form);
      toast.success('Branch created successfully! 🎉');
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create branch');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl w-full max-w-lg shadow-2xl animate-fade-in max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
              <GitBranch size={20} className="text-rose-500" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-gray-900">Add New Branch</h2>
              <p className="text-gray-500 text-xs">Step {step} of 2</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Progress */}
        <div className="px-6 pt-4 flex-shrink-0">
          <div className="flex gap-2">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-rose-500' : 'bg-gray-200'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-rose-500' : 'bg-gray-200'}`} />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {step === 1 ? (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-4">
                <GitBranch size={16} className="text-rose-500" /> Branch Details
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Branch Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="MA Cake - Chennai"
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Branch Code</label>
                  <input
                    type="text"
                    name="branchCode"
                    value={form.branchCode}
                    onChange={handleChange}
                    placeholder="BR001"
                    required
                    maxLength={10}
                    className="input-field uppercase"
                  />
                </div>
              </div>

              {[
                { name: 'location', label: 'Location', placeholder: 'Anna Nagar, Chennai', icon: MapPin },
                { name: 'phone', label: 'Contact Number', placeholder: '+91 98765 43210', icon: Phone },
                { name: 'email', label: 'Branch Email', placeholder: 'chennai@macake.com', icon: Mail, type: 'email' },
              ].map(field => (
                <div key={field.name}>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{field.label}</label>
                  <div className="relative">
                    <field.icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={field.type || 'text'}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              ))}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Branch Address</label>
                <input
                  type="text"
                  name="address.line1"
                  value={form.address.line1}
                  onChange={handleChange}
                  placeholder="Street Address"
                  required
                  className="input-field mb-2"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    name="address.city"
                    value={form.address.city}
                    onChange={handleChange}
                    placeholder="City"
                    required
                    className="input-field"
                  />
                  <input
                    type="text"
                    name="address.state"
                    value={form.address.state}
                    onChange={handleChange}
                    placeholder="State"
                    required
                    className="input-field"
                  />
                  <input
                    type="text"
                    name="address.pincode"
                    value={form.address.pincode}
                    onChange={handleChange}
                    placeholder="Pincode"
                    required
                    maxLength={6}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: 'openingTime', label: 'Opening Time', type: 'time' },
                  { name: 'closingTime', label: 'Closing Time', type: 'time' },
                ].map(field => (
                  <div key={field.name}>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">{field.label}</label>
                    <input type={field.type} name={field.name} value={form[field.name]} onChange={handleChange} className="input-field" />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Delivery Radius (km)</label>
                <input
                  type="number"
                  name="deliveryRadius"
                  value={form.deliveryRadius}
                  onChange={handleChange}
                  min="1"
                  max="50"
                  className="input-field"
                />
              </div>

              <button type="button" onClick={() => setStep(2)} className="btn-primary w-full">
                Next: Admin Details →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-4">
                <User size={16} className="text-rose-500" /> Branch Admin Account
              </h3>
              {[
                { name: 'adminName', label: 'Admin Full Name', placeholder: 'Arjun Kumar', icon: User },
                { name: 'adminEmail', label: 'Admin Email', placeholder: 'arjun@macake.com', icon: Mail, type: 'email' },
                { name: 'adminPassword', label: 'Admin Password', placeholder: 'Min. 6 characters', icon: Lock, type: 'password' },
              ].map(field => (
                <div key={field.name}>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{field.label}</label>
                  <div className="relative">
                    <field.icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={field.type || 'text'}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              ))}

              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">
                  ← Back
                </button>
                <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {loading ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : '🎉 Create Branch'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
