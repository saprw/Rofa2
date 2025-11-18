import React, { useState, useMemo, useEffect } from 'react';
import { useRaffleData } from './hooks/useRaffleData';
import Grid from './components/Grid';
import TicketModal from './components/TicketModal';
import WinnerPodium from './components/WinnerPodium';
import ResetModal from './components/ResetModal';
import { Ticket, TicketStatus, Winner } from './types';
import { generateWinnerStory } from './services/geminiService';
import { Ticket as TicketIcon, Play, RotateCcw, Search, Loader2, Users, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const { state, sellTicket, returnTicket, setWinners, resetRaffle } = useRaffleData();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isProcessingDraw, setIsProcessingDraw] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Seller Identity State
  const [currentSeller, setCurrentSeller] = useState<string>('');
  const [tempSellerName, setTempSellerName] = useState('');

  // Check for existing session on mount
  useEffect(() => {
    const savedSeller = sessionStorage.getItem('rifa2_seller');
    if (savedSeller) {
        setCurrentSeller(savedSeller);
    }
  }, []);

  const handleSellerLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (tempSellerName.trim()) {
          const name = tempSellerName.trim();
          setCurrentSeller(name);
          sessionStorage.setItem('rifa2_seller', name);
      }
  };

  const handleLogout = () => {
      setCurrentSeller('');
      sessionStorage.removeItem('rifa2_seller');
      setTempSellerName('');
  };

  const soldCount = useMemo(() => state.tickets.filter(t => t.status === TicketStatus.SOLD).length, [state.tickets]);
  const progress = (soldCount / state.tickets.length) * 100;

  // Filter functionality for stats, though grid shows all
  const searchResultIds = useMemo(() => {
      if (!searchTerm) return new Set<number>();
      const term = searchTerm.toLowerCase();
      return new Set(state.tickets
          .filter(t => 
              (t.ownerName && t.ownerName.toLowerCase().includes(term)) || 
              (t.sellerName && t.sellerName.toLowerCase().includes(term)) ||
              t.number.toString().includes(term)
          )
          .map(t => t.number));
  }, [state.tickets, searchTerm]);


  const handleTicketClick = (ticket: Ticket) => {
    if (state.isFinished && ticket.status !== TicketStatus.SOLD) return; 
    // If sold, we can still view details
    setSelectedTicket(ticket);
  };

  const handleDraw = async () => {
    const soldTickets = state.tickets.filter(t => t.status === TicketStatus.SOLD);
    
    if (soldTickets.length < 3) {
      alert("Se necesitan al menos 3 tickets vendidos para realizar el sorteo.");
      return;
    }

    if (!confirm("¿Estás seguro de realizar el sorteo ahora? No se podrán vender más tickets.")) return;

    setIsProcessingDraw(true);

    // Shuffle mechanism simulation
    const shuffled = [...soldTickets].sort(() => 0.5 - Math.random());
    const selectedWinners = shuffled.slice(0, 3);

    const winners: Winner[] = [
      { position: 1, ticket: selectedWinners[0] },
      { position: 2, ticket: selectedWinners[1] },
      { position: 3, ticket: selectedWinners[2] },
    ];

    // Generate AI Story
    const story = await generateWinnerStory(winners);

    setWinners(winners, story);
    setIsProcessingDraw(false);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // LOGIN SCREEN
  if (!currentSeller) {
      return (
          <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-300">
                  <div className="text-center mb-8">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full text-indigo-600 mb-4">
                          <Users size={32} />
                      </div>
                      <h1 className="text-3xl font-black text-gray-900 mb-2">Rifa<span className="text-indigo-600">2</span></h1>
                      <p className="text-gray-500">Identifícate para comenzar a vender</p>
                  </div>
                  <form onSubmit={handleSellerLogin} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Vendedor</label>
                          <input 
                             type="text"
                             value={tempSellerName}
                             onChange={(e) => setTempSellerName(e.target.value)}
                             className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                             placeholder="Ej. Tu nombre"
                             autoFocus
                          />
                      </div>
                      <button 
                        type="submit"
                        disabled={!tempSellerName.trim()}
                        className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          Ingresar <ArrowRight size={18} />
                      </button>
                  </form>
                  <p className="mt-6 text-center text-xs text-gray-400">
                      Sistema multi-usuario sincronizado
                  </p>
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white sticky top-0 z-30 border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white hidden sm:block">
              <TicketIcon size={20} />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tighter text-gray-900">Rifa<span className="text-indigo-600">2</span></h1>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
             <div className="text-sm font-medium text-gray-500">
               Vendidos: <span className="text-gray-900 font-bold">{soldCount}</span> / {state.tickets.length}
             </div>
             <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
               <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${progress}%` }} />
             </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex flex-col items-end mr-2">
                <span className="text-xs text-gray-500 font-medium">Hola,</span>
                <button onClick={handleLogout} className="text-sm font-bold text-indigo-600 hover:underline">{currentSeller}</button>
            </div>

            {!state.isFinished ? (
               <button
                 onClick={handleDraw}
                 disabled={isProcessingDraw || soldCount < 3}
                 className={`
                   flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all
                   ${soldCount < 3 
                     ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                     : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
                   }
                 `}
               >
                 {isProcessingDraw ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} fill="currentColor" />}
                 <span className="hidden sm:inline">Sorteo</span>
               </button>
            ) : (
              <button
                onClick={() => setIsResetModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm bg-white border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
              >
                <RotateCcw size={16} />
                <span className="hidden sm:inline">Reiniciar</span>
              </button>
            )}
          </div>
        </div>
        
        {/* Mobile Progress Bar */}
        <div className="md:hidden h-1 w-full bg-gray-100">
           <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-8">
        
        {state.isFinished && (
          <div className="animate-in slide-in-from-top duration-500">
            <WinnerPodium winners={state.winners} story={state.aiStory} />
          </div>
        )}

        {/* Controls & Search */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 px-2">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
             <div className={`w-3 h-3 rounded-full ${state.isFinished ? 'bg-red-500' : 'bg-green-500'}`}></div>
             {state.isFinished ? 'Rifa Finalizada' : 'Panel de Venta'}
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Buscar comprador o vendedor..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
            />
          </div>
        </div>

        {/* Grid */}
        <div className={`bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden ${searchResultIds.size > 0 && searchTerm ? 'ring-2 ring-indigo-400' : ''}`}>
           <div className="p-4 bg-gray-50 border-b border-gray-100 text-xs text-gray-500 flex justify-between items-center">
              <span>Total: 200 Tickets</span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white border border-emerald-400"></span> Libre
                <span className="w-2 h-2 rounded-full bg-blue-200"></span> Vendido (Color por vendedor)
              </span>
           </div>
           <div className="relative">
             <Grid 
               tickets={state.tickets} 
               onTicketClick={handleTicketClick} 
               readOnly={state.isFinished}
             />
           </div>
        </div>

        <div className="mt-8 text-center text-gray-400 text-xs">
          <p>Rifa2 - Sistema Multi-Usuario</p>
          <p className="mt-1">Los tickets se actualizan en tiempo real entre pestañas.</p>
        </div>

      </main>

      {/* Modals */}
      <TicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        ticket={selectedTicket}
        currentSeller={currentSeller}
        onSell={sellTicket}
        onReturn={returnTicket}
      />

      <ResetModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={resetRaffle}
      />
    </div>
  );
};

export default App;