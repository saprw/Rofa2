import React, { useState, useEffect } from 'react';
import { Ticket, TicketStatus } from '../types';
import { X, UserPlus, Trash2, Tag } from 'lucide-react';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket | null;
  currentSeller: string;
  onSell: (number: number, ownerName: string, sellerName: string) => void;
  onReturn: (number: number) => void;
}

const TicketModal: React.FC<TicketModalProps> = ({ isOpen, onClose, ticket, currentSeller, onSell, onReturn }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && ticket) {
      setName(ticket.ownerName || '');
      setError('');
    }
  }, [isOpen, ticket]);

  if (!isOpen || !ticket) return null;

  const isSold = ticket.status === TicketStatus.SOLD;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    onSell(ticket.number, name.trim(), currentSeller);
    onClose();
  };

  const handleReturn = () => {
    if (confirm(`¿Seguro que deseas liberar el número ${ticket.number}?`)) {
      onReturn(ticket.number);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="text-xl font-bold text-gray-800">
            Ticket #{ticket.number}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {isSold ? (
            <div className="space-y-4">
               <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 relative overflow-hidden">
                 <div className="relative z-10">
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Comprador</p>
                    <p className="text-2xl font-bold text-gray-900">{ticket.ownerName}</p>
                    
                    <div className="mt-4 pt-4 border-t border-gray-200 flex items-center gap-2">
                        <Tag size={14} className="text-indigo-500" />
                        <p className="text-sm text-gray-600">
                            Vendido por: <span className="font-bold text-indigo-700">{ticket.sellerName || 'Desconocido'}</span>
                        </p>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Fecha: {new Date(ticket.soldAt!).toLocaleString()}</p>
                 </div>
               </div>
               
               {/* Only allow return if not finished logic handled in parent, but here we act as admin/seller */}
               <button 
                 onClick={handleReturn}
                 className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white border-2 border-red-100 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition-colors"
               >
                 <Trash2 size={18} />
                 Liberar Número
               </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-indigo-50 p-3 rounded-lg mb-4 border border-indigo-100">
                <p className="text-xs text-indigo-600 font-semibold flex items-center gap-2">
                   <UserPlus size={14} />
                   Vendedor actual: <span className="font-bold">{currentSeller}</span>
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Comprador</label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                    placeholder="Ej. Juan Pérez"
                    autoFocus
                  />
                </div>
                {error && <p className="text-red-500 text-xs mt-1 ml-1">{error}</p>}
              </div>
              <button
                type="submit"
                className="w-full py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all transform active:scale-95"
              >
                Vender Ticket
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketModal;