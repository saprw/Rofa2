import React, { useState } from 'react';
import { AlertTriangle, Lock } from 'lucide-react';
import { RESET_PASSWORD } from '../constants';

interface ResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ResetModal: React.FC<ResetModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === RESET_PASSWORD) {
      onConfirm();
      setPassword('');
      onClose();
    } else {
      setError('Clave incorrecta');
      setPassword('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-red-100">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
            <AlertTriangle size={24} />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Reiniciar Rifa</h3>
          <p className="text-sm text-gray-500 mt-2">
            Esta acción borrará todos los tickets vendidos y los ganadores. Ingresa la clave de administrador.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition-all"
              placeholder="Clave de seguridad"
              autoFocus
            />
          </div>
          {error && <p className="text-red-500 text-xs text-center font-bold">{error}</p>}
          
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2 px-4 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
            >
              Reiniciar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetModal;