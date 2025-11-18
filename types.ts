export interface Operator {
  id: string;
  name: string;
  role: string;
}

export type Base = 'Linha Amarela' | 'Trator de Pneus Leves' | 'Pesados' | 'Veículos';

export interface Refueling {
  id?: number;
  date: string;
  base: Base;
  operatorId: string;
  equipment: string;
  meterReading: number;
  quantity: number;
  observation?: string;
  createdAt: Date;
}

export interface DieselIntake {
  id?: number;
  invoiceNumber: string;
  supplier: string;
  quantity: number;
  date: string;
  createdAt: Date;
}

export interface MonthlyBalance {
  id: string; // Format: 'YYYY-MM'
  balance: number;
}