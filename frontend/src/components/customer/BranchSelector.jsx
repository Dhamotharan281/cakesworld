import { MapPin, X, ChevronRight, Clock, Star } from 'lucide-react';
import useCartStore from '../../store/cartStore';
import toast from 'react-hot-toast';

export default function BranchSelector({ branches, onClose }) {
  const { setSelectedBranch, selectedBranch } = useCartStore();

  const handleSelect = (branch) => {
    setSelectedBranch(branch);
    toast.success(`Switched to ${branch.name}!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl w-full max-w-md shadow-2xl animate-slide-up">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-gray-900">Select Branch</h2>
            <p className="text-gray-500 text-sm mt-0.5">Choose the branch near you</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto space-y-3">
          {branches.length > 0 ? branches.map(branch => (
            <button
              key={branch._id}
              onClick={() => handleSelect(branch)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left hover:shadow-md ${
                selectedBranch?._id === branch._id
                  ? 'border-rose-500 bg-rose-50'
                  : 'border-gray-100 hover:border-rose-200'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                selectedBranch?._id === branch._id ? 'bg-rose-500' : 'bg-rose-100'
              }`}>
                <MapPin size={20} className={selectedBranch?._id === branch._id ? 'text-white' : 'text-rose-500'} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">{branch.name}</p>
                <p className="text-gray-500 text-xs mt-0.5 truncate">{branch.location}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={11} /> {branch.openingTime} - {branch.closingTime}
                  </span>
                  {branch.rating > 0 && (
                    <span className="flex items-center gap-1 text-xs text-amber-500">
                      <Star size={11} className="fill-amber-400" /> {branch.rating}
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
            </button>
          )) : (
            /* Mock branches for preview */
            [
              { _id: 'b1', name: 'MA Cake - Chennai', location: 'Anna Nagar, Chennai', openingTime: '08:00', closingTime: '22:00', rating: 4.9 },
              { _id: 'b2', name: 'MA Cake - Bangalore', location: 'Koramangala, Bangalore', openingTime: '09:00', closingTime: '21:00', rating: 4.8 },
              { _id: 'b3', name: 'MA Cake - Mumbai', location: 'Bandra West, Mumbai', openingTime: '08:00', closingTime: '23:00', rating: 4.7 },
            ].map(branch => (
              <button
                key={branch._id}
                onClick={() => handleSelect(branch)}
                className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-gray-100 hover:border-rose-200 transition-all text-left hover:shadow-md"
              >
                <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center flex-shrink-0">
                  <MapPin size={20} className="text-rose-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-sm">{branch.name}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{branch.location}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={11} /> {branch.openingTime} - {branch.closingTime}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-amber-500">
                      <Star size={11} className="fill-amber-400" /> {branch.rating}
                    </span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
