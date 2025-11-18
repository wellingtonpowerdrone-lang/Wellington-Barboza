import Dexie, { Table } from 'dexie';
import { Refueling, DieselIntake, MonthlyBalance } from '../types';

export class AppDB extends Dexie {
  refuelings!: Table<Refueling, number>;
  dieselIntakes!: Table<DieselIntake, number>;
  monthlyBalances!: Table<MonthlyBalance, string>;

  constructor() {
    super('AbastecimentoDB');
    // FIX: Explicitly cast 'this' to Dexie to resolve a TypeScript type error where the 'version' method was not found on the extended class 'AppDB'.
    (this as Dexie).version(1).stores({
      refuelings: '++id, date, equipment, operatorId, createdAt',
      dieselIntakes: '++id, date, createdAt',
      monthlyBalances: '&id', // 'YYYY-MM' format
    });
  }
}

export const db = new AppDB();