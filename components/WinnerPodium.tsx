import React from 'react';
import { Winner } from '../types';
import { Trophy, Medal, Sparkles } from 'lucide-react';

interface WinnerPodiumProps {
  winners: Winner[];
  story?: string;
}

const WinnerCard: React.FC<{ winner: Winner; color: string; icon: React.ReactNode; size: 'lg' | 'md' }> = ({ winner, color, icon, size }) => (
  <div className={`flex flex-col items-center ${size === 'lg' ? '-mt-8 z-10' : ''}`}>
    <div className={`rounded-full p-4 shadow-xl border-4 border-white mb-4 ${color} text-white relative`}>
      {icon}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-bold px-2 py-0.5 rounded-full border border-white">
        #{winner.ticket.number}
      </div>
    </div>
    <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg text-center w-full max-w-[180px] border border-gray-100">
      <p className={`font-bold text-gray-800 truncate ${size === 'lg' ? 'text-xl' : 'text-lg'}`}>
        {winner.ticket.ownerName}
      </p>
      <p className="text-xs text-gray-500 uppercase tracking-wider mt-1 font-semibold">
        {winner.position === 1 ? '1er Lugar' : winner.position === 2 ? '2do Lugar' : '3er Lugar'}
      </p>
    </div>
  </div>
);

const WinnerPodium: React.FC<WinnerPodiumProps> = ({ winners, story }) => {
  const first = winners.find(w => w.position === 1);
  const second = winners.find(w => w.position === 2);
  const third = winners.find(w => w.position === 3);

  if (!first || !second || !third) return null;

  return (
    <div className="w-full bg-gradient-to-b from-indigo-900 to-purple-900 rounded-3xl p-8 text-white shadow-2xl mb-8 overflow-hidden relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
         <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-400 rounded-full blur-3xl"></div>
         <div className="absolute bottom-10 right-10 w-64 h-64 bg-pink-500 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-100 to-yellow-200 drop-shadow-sm">
            ¡Ganadores del Sorteo!
          </h2>
          <p className="text-indigo-200 mt-2 font-medium">La suerte está echada</p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-end gap-4 sm:gap-8 mb-12 pb-4">
          <WinnerCard 
            winner={second} 
            size="md"
            color="bg-gray-400" 
            icon={<Medal size={32} />} 
          />
          <WinnerCard 
            winner={first} 
            size="lg"
            color="bg-yellow-500" 
            icon={<Trophy size={48} />} 
          />
          <WinnerCard 
            winner={third} 
            size="md"
            color="bg-orange-700" 
            icon={<Medal size={32} />} 
          />
        </div>

        {story && (
          <div className="max-w-3xl mx-auto bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center gap-2 mb-3 text-yellow-300">
              <Sparkles size={20} />
              <span className="font-bold text-sm uppercase tracking-wider">Crónica del Sorteo (IA)</span>
            </div>
            <p className="text-indigo-50 leading-relaxed italic text-lg">
              "{story}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WinnerPodium;