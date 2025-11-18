import React from 'react';
import { Ticket, TicketStatus } from '../types';
import { User, CheckCircle2 } from 'lucide-react';

interface GridProps {
  tickets: Ticket[];
  onTicketClick: (ticket: Ticket) => void;
  readOnly: boolean;
}

// Helper to generate a consistent, vibrant color class based on seller name
const getSellerColorClass = (name: string = '') => {
  const colors = [
    'bg-red-500 border-red-600 text-white',
    'bg-blue-500 border-blue-600 text-white',
    'bg-green-500 border-green-600 text-white',
    'bg-purple-500 border-purple-600 text-white',
    'bg-orange-500 border-orange-600 text-white',
    'bg-pink-500 border-pink-600 text-white',
    'bg-teal-500 border-teal-600 text-white',
    'bg-indigo-500 border-indigo-600 text-white',
    'bg-yellow-500 border-yellow-600 text-white',
    'bg-cyan-500 border-cyan-600 text-white',
  ];
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const Grid: React.FC<GridProps> = ({ tickets, onTicketClick, readOnly }) => {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2 sm:gap-3 p-2 sm:p-4">
      {tickets.map((ticket) => {
        const isSold = ticket.status === TicketStatus.SOLD;
        
        // If sold, use the solid seller color. If not, use standard white/green style.
        const colorClass = isSold 
            ? getSellerColorClass(ticket.sellerName) 
            : 'bg-white border-emerald-100 text-emerald-600 hover:border-emerald-400 hover:shadow-md hover:-translate-y-1';
        
        return (
          <button
            key={ticket.number}
            onClick={() => onTicketClick(ticket)}
            disabled={readOnly && !isSold}
            className={`
              relative group aspect-square flex flex-col items-center justify-center rounded-xl border-2 transition-all duration-200 overflow-hidden shadow-sm
              ${colorClass}
              ${readOnly && !isSold ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <span className={`text-xl sm:text-2xl font-black ${isSold ? 'opacity-100 drop-shadow-md' : ''}`}>
              {ticket.number}
            </span>
            
            {isSold && (
              <>
                {/* Seller indicator badge */}
                <div className="absolute top-0 right-0 p-1 bg-black/20 rounded-bl-lg backdrop-blur-sm">
                   <CheckCircle2 size={12} className="text-white" />
                </div>
                
                {/* Content Overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-black/20 p-1 text-center backdrop-blur-[1px]">
                   <div className="text-[9px] uppercase tracking-wider opacity-80 text-white">Vendido por:</div>
                   <div className="text-[10px] font-bold truncate text-white px-1">
                     {ticket.sellerName}
                   </div>
                </div>
              </>
            )}

            {!isSold && (
                 <div className="absolute bottom-1 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-medium text-emerald-400">
                    Libre
                 </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Grid;