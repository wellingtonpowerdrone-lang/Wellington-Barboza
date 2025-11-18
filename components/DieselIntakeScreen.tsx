
import React, { useState, useEffect } from 'react';
import { Screen } from '../App';
import Header from './Header';
import { db } from '../services/db';
import { DieselIntake, MonthlyBalance } from '../types';
import { MONTHS } from '../constants';
import { useLiveQuery } from 'dexie-react-hooks';

interface DieselIntakeScreenProps {
    navigateTo: (screen: Screen) => void;
    existingIntake: DieselIntake | null;
}

const DieselIntakeScreen: React.FC<DieselIntakeScreenProps> = ({ navigateTo, existingIntake }) => {
    const today = new Date();
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    
    const [initialBalance, setInitialBalance] = useState('');
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [supplier, setSupplier] = useState('');
    const [quantity, setQuantity] = useState('');
    const [date, setDate] = useState(today.toISOString().split('T')[0]);
    
    const [editingIntake, setEditingIntake] = useState<DieselIntake | null>(null);

    const monthId = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
    
    const monthlyBalance = useLiveQuery(() => db.monthlyBalances.get(monthId), [monthId]);
    const intakesThisMonth = useLiveQuery(() => 
        db.dieselIntakes
            .where('date')
            .startsWith(`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`)
            .sortBy('date'),
        [currentYear, currentMonth]
    );

    useEffect(() => {
        if (existingIntake) {
            const intakeDate = new Date(existingIntake.date);
            // Adjust for timezone offset to prevent date shifting
            intakeDate.setMinutes(intakeDate.getMinutes() + intakeDate.getTimezoneOffset());
            
            setCurrentMonth(intakeDate.getMonth());
            setCurrentYear(intakeDate.getFullYear());
            setEditingIntake(existingIntake);
        }
    }, [existingIntake]);
    
    useEffect(() => {
        if (editingIntake) {
            setInvoiceNumber(editingIntake.invoiceNumber);
            setSupplier(editingIntake.supplier);
            setQuantity(String(editingIntake.quantity));
            setDate(editingIntake.date);
        } else {
            setInvoiceNumber('');
            setSupplier('');
            setQuantity('');
            setDate(new Date().toISOString().split('T')[0]);
        }
    }, [editingIntake]);

    useEffect(() => {
        if (monthlyBalance) {
            setInitialBalance(String(monthlyBalance.balance));
        } else {
            setInitialBalance('');
        }
    }, [monthlyBalance]);

    const handleSaveBalance = async () => {
        const balanceValue = parseFloat(initialBalance);
        if (isNaN(balanceValue)) {
            alert('Por favor, insira um valor numérico para o saldo.');
            return;
        }
        
        const newBalance: MonthlyBalance = { id: monthId, balance: balanceValue };
        try {
            await db.monthlyBalances.put(newBalance);
            alert('Saldo inicial salvo com sucesso!');
        } catch (error) {
            console.error("Failed to save initial balance:", error);
            alert('Erro ao salvar o saldo inicial.');
        }
    };
    
    const handleAddOrUpdateIntake = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!invoiceNumber || !supplier || !quantity || !date) {
            alert('Preencha todos os campos da nova entrada.');
            return;
        }

        const intakeData: DieselIntake = {
            id: editingIntake?.id,
            invoiceNumber,
            supplier,
            quantity: parseFloat(quantity),
            date,
            createdAt: editingIntake ? editingIntake.createdAt : new Date(),
        };

        try {
            if (editingIntake) {
                await db.dieselIntakes.put(intakeData);
                alert('Entrada de diesel atualizada com sucesso!');
            } else {
                await db.dieselIntakes.add(intakeData);
                alert('Entrada de diesel salva com sucesso!');
            }
            setEditingIntake(null);
            if(existingIntake) navigateTo('HISTORY');

        } catch (error) {
            console.error("Failed to save diesel intake:", error);
            alert('Erro ao salvar a entrada de diesel.');
        }
    };

    const handleCancelEdit = () => {
        setEditingIntake(null);
        if(existingIntake) navigateTo('HISTORY');
    }

    return (
        <div>
            <Header title="Entrada de Diesel" onBack={() => navigateTo('HOME')} />

            <div className="bg-white p-4 rounded-lg shadow space-y-4">
                <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">Saldo do Mês</h2>
                
                <div className="flex items-center space-x-2">
                    <select value={currentMonth} onChange={e => setCurrentMonth(Number(e.target.value))} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        {MONTHS.map((month, index) => <option key={index} value={index}>{month}</option>)}
                    </select>
                    <input type="number" value={currentYear} onChange={e => setCurrentYear(Number(e.target.value))} className="mt-1 block w-28 px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>

                <div>
                    <label htmlFor="initialBalance" className="block text-sm font-medium text-gray-700">Saldo Inicial do Mês (L)</label>
                    <div className="flex items-center mt-1 space-x-2">
                        <input type="number" step="0.01" id="initialBalance" value={initialBalance} onChange={e => setInitialBalance(e.target.value)} placeholder="0.00" className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                        <button onClick={handleSaveBalance} className="px-4 py-2 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-700 transition-colors">Salvar</button>
                    </div>
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow space-y-4 mt-6">
                <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">{editingIntake ? "Editar Entrada" : "Nova Entrada"}</h2>
                <form onSubmit={handleAddOrUpdateIntake} className="space-y-4">
                     <div>
                        <label htmlFor="dateIntake" className="block text-sm font-medium text-gray-700">Data</label>
                        <input type="date" id="dateIntake" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                     <div>
                        <label htmlFor="invoiceNumber" className="block text-sm font-medium text-gray-700">Número da Nota Fiscal</label>
                        <input type="text" id="invoiceNumber" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                    <div>
                        <label htmlFor="supplier" className="block text-sm font-medium text-gray-700">Fornecedor</label>
                        <input type="text" id="supplier" value={supplier} onChange={e => setSupplier(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                    <div>
                        <label htmlFor="quantityIntake" className="block text-sm font-medium text-gray-700">Quantidade (L)</label>
                        <input type="number" step="0.01" id="quantityIntake" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="0.00" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                    </div>
                    <div className="flex space-x-2">
                        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 transition-colors">{editingIntake ? "Atualizar Entrada" : "Adicionar Entrada"}</button>
                        {editingIntake && (
                            <button type="button" onClick={handleCancelEdit} className="w-full bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-md hover:bg-gray-300 transition-colors">Cancelar</button>
                        )}
                    </div>
                </form>
            </div>

            <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Entradas em {MONTHS[currentMonth]} {currentYear}</h3>
                <ul className="bg-white p-4 rounded-lg shadow space-y-2">
                    {intakesThisMonth && intakesThisMonth.length > 0 ? (
                        intakesThisMonth.map(intake => (
                             <li key={intake.id} className="text-sm text-gray-600 p-2 border-b flex justify-between items-center">
                                <span>{new Date(intake.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}: {intake.quantity}L (NF: {intake.invoiceNumber})</span>
                                <button onClick={() => setEditingIntake(intake)} className="p-2 text-gray-500 hover:text-blue-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
                                </button>
                            </li>
                        ))
                    ) : (
                        <li className="text-sm text-gray-500">Nenhuma entrada este mês.</li>
                    )}
                </ul>
            </div>
        </div>
    );
};

export default DieselIntakeScreen;
