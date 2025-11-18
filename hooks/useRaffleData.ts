import { useState, useEffect, useCallback } from 'react';
import { Ticket, TicketStatus, RaffleState, Winner } from '../types';
import { TOTAL_TICKETS, STORAGE_KEY } from '../constants';

const getInitialState = (): RaffleState => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Error parsing local storage", e);
    }
  }
  
  // Initialize 1-200 tickets
  const initialTickets: Ticket[] = Array.from({ length: TOTAL_TICKETS }, (_, i) => ({
    number: i + 1,
    ownerName: '',
    status: TicketStatus.AVAILABLE
  }));

  return {
    tickets: initialTickets,
    winners: [],
    isFinished: false
  };
};

export const useRaffleData = () => {
  const [state, setState] = useState<RaffleState>(getInitialState);

  // Persist state whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Listen for storage changes (multi-tab support - event based)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setState(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Polling mechanism: Force refresh every 2 seconds to ensure visual sync 
  // even if storage event implies background throttling on some browsers.
  useEffect(() => {
    const interval = setInterval(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            // Only update if different to avoid unnecessary re-renders
            setState(prev => {
                if (JSON.stringify(prev) !== stored) {
                    return parsed;
                }
                return prev;
            });
        }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const sellTicket = useCallback((number: number, ownerName: string, sellerName: string) => {
    // CRITICAL: Read fresh from storage before committing to prevent race conditions
    const stored = localStorage.getItem(STORAGE_KEY);
    let currentTickets = state.tickets;
    
    if (stored) {
        const parsedState = JSON.parse(stored) as RaffleState;
        currentTickets = parsedState.tickets;
    }

    const targetTicket = currentTickets.find(t => t.number === number);

    // If it's already sold in the database (localStorage), reject the action
    if (targetTicket?.status === TicketStatus.SOLD) {
        // Force update local state to match reality
        setState(prev => {
            if (stored) return JSON.parse(stored);
            return prev;
        });
        alert(`¡El número ${number} YA fue vendido por ${targetTicket.sellerName} hace unos instantes!`);
        return false; // Return false indicating failure
    }

    // If available, proceed to update
    setState(prev => {
      const newTickets = prev.tickets.map(t => 
        t.number === number 
          ? { ...t, ownerName, sellerName, status: TicketStatus.SOLD, soldAt: new Date().toISOString() } 
          : t
      );
      return { ...prev, tickets: newTickets };
    });
    return true; // Success
  }, [state.tickets]);

  const returnTicket = useCallback((number: number) => {
    setState(prev => {
      const newTickets = prev.tickets.map(t => 
        t.number === number 
          ? { ...t, ownerName: '', sellerName: undefined, status: TicketStatus.AVAILABLE, soldAt: undefined } 
          : t
      );
      return { ...prev, tickets: newTickets };
    });
  }, []);

  const setWinners = useCallback((winners: Winner[], story?: string) => {
    setState(prev => ({
      ...prev,
      winners,
      isFinished: true,
      aiStory: story
    }));
  }, []);

  const resetRaffle = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getInitialState());
  }, []);

  return {
    state,
    sellTicket,
    returnTicket,
    setWinners,
    resetRaffle
  };
};