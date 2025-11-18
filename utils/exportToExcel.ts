import { db } from '../services/db';
import { OPERATORS } from '../constants';
import { Refueling, DieselIntake, MonthlyBalance } from '../types';

declare const XLSX: any;

export const exportToExcel = async () => {
    try {
        const refuelings: Refueling[] = await db.refuelings.toArray();
        const dieselIntakes: DieselIntake[] = await db.dieselIntakes.toArray();
        const monthlyBalances: MonthlyBalance[] = await db.monthlyBalances.toArray();

        const operatorMap = new Map(OPERATORS.map(op => [op.id, op.name]));

        const refuelingData = refuelings.map(r => ({
            'Data': new Date(r.date).toLocaleDateString('pt-BR'),
            'Base': r.base,
            'Operador/Motorista': operatorMap.get(r.operatorId) || 'Desconhecido',
            'Equipamento': r.equipment,
            'Km/Horímetro': r.meterReading.toFixed(1),
            'Quantidade Abastecida (L)': r.quantity.toFixed(1),
            'Observação': r.observation || '',
            'Data Registro': r.createdAt.toLocaleString('pt-BR'),
        }));

        const intakeData = dieselIntakes.map(i => ({
            'Data Entrada': new Date(i.date).toLocaleDateString('pt-BR'),
            'Nº Nota Fiscal': i.invoiceNumber,
            'Fornecedor': i.supplier,
            'Quantidade (L)': i.quantity,
            'Data Registro': i.createdAt.toLocaleString('pt-BR'),
        }));
        
        const balanceData = monthlyBalances.map(b => ({
            'Mês/Ano': b.id,
            'Saldo Inicial': b.balance
        }));

        const wb = XLSX.utils.book_new();

        const wsRefuelings = XLSX.utils.json_to_sheet(refuelingData);
        XLSX.utils.book_append_sheet(wb, wsRefuelings, 'Abastecimentos');

        const wsIntakes = XLSX.utils.json_to_sheet(intakeData);
        XLSX.utils.book_append_sheet(wb, wsIntakes, 'Entradas de Diesel');
        
        const wsBalances = XLSX.utils.json_to_sheet(balanceData);
        XLSX.utils.book_append_sheet(wb, wsBalances, 'Saldos Iniciais');

        XLSX.writeFile(wb, 'Controle_Abastecimento.xlsx');
        
    } catch (error) {
        console.error("Failed to export data to Excel:", error);
        alert("Ocorreu um erro ao exportar os dados para o Excel.");
    }
};