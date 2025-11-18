export interface Ticket {
  number: number;
  ownerName: string;
  sellerName?: string; // The name of the seller who sold this ticket
  status: TicketStatus;
  soldAt?: string; // ISO Date string
}

export enum TicketStatus {
  AVAILABLE = 'AVAILABLE',
  SOLD = 'SOLD',
}

export interface Winner {
  position: 1 | 2 | 3;
  ticket: Ticket;
}

export interface RaffleState {
  tickets: Ticket[];
  winners: Winner[];
  isFinished: boolean;
  aiStory?: string;
}