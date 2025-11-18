import React, { useState, useEffect } from 'react';
import { Screen } from '../App';
import Header from './Header';
import { db } from '../services/db';
import { Refueling, Base } from '../types';
import { OPERATORS, EQUIPMENT_BY_BASE, BASE_LIST } from '../constants';

interface RefuelingScreenProps {
  navigateTo: (screen: Screen) => void;
  existingRefueling: Refueling | null;
}

const RefuelingScreen: React.FC<RefuelingScreenProps> = ({ navigateTo, existingRefueling }) => {
    const today = new Date().toISOString().split('T')[0];

    const [date, setDate] = useState(today);
    const [base, setBase] = useState<Base | ''>('');
    const [operatorId, setOperatorId] = useState('');
    const [equipment, setEquipment] = useState('');
    const [availableEquipment, setAvailableEquipment] = useState<string[]>([]);
    const [meterReading, setMeterReading] = useState('');
    const [quantity, setQuantity] = useState('');
    const [observation, setObservation] = useState('');
    const [selectedOperatorRole, setSelectedOperatorRole] = useState('');

    useEffect(() => {
        if (existingRefueling) {
            setDate(existingRefueling.date);
            setBase(existingRefueling.base);
            setOperatorId(existingRefueling.operatorId);
            setEquipment(existingRefueling.equipment);
            setMeterReading(String(existingRefueling.meterReading));
            setQuantity(String(existingRefueling.quantity));
            setObservation(existingRefueling.observation || '');
            const operator = OPERATORS.find(op => op.id === existingRefueling.operatorId);
            setSelectedOperatorRole(operator?.role || '');
        }
    }, [existingRefueling]);
    
    useEffect(() => {
        if (base && base in EQUIPMENT_BY_BASE) {
            setAvailableEquipment(EQUIPMENT_BY_BASE[base as Base]);
        } else {
            setAvailableEquipment([]);
        }
    }, [base]);

    useEffect(() => {
        const operator = OPERATORS.find(op => op.id === operatorId);
        setSelectedOperatorRole(operator?.role || '');
    }, [operatorId]);

    const handleBaseChange = (newBase: Base | '') => {
        setBase(newBase);
        setEquipment('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !base || !operatorId || !equipment || !meterReading || !quantity) {
            alert('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        const newRefueling: Refueling = {
            id: existingRefueling?.id,
            date,
            base: base as Base,
            operatorId,
            equipment,
            meterReading: parseFloat(meterReading),
            quantity: parseFloat(quantity),
            observation,
            createdAt: existingRefueling ? existingRefueling.createdAt : new Date(),
        };

        try {
            if (existingRefueling) {
                await db.refuelings.put(newRefueling);
                alert('Abastecimento atualizado com sucesso!');
            } else {
                await db.refuelings.add(newRefueling);
                alert('Abastecimento salvo com sucesso!');
            }
            navigateTo('HOME');
        } catch (error) {
            console.error('Failed to save refueling record:', error);
            alert('Erro ao salvar o registro. Tente novamente.');
        }
    };

    return (
        <div>
            <Header title={existingRefueling ? "Editar Abastecimento" : "Novo Abastecimento"} onBack={() => navigateTo('HOME')} />
            <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Data */}
                <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-700">Data</label>
                    <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>

                {/* Operador / Motorista */}
                <div>
                    <label htmlFor="operator" className="block text-sm font-medium text-gray-700">Operador / Motorista</label>
                    <select id="operator" value={operatorId} onChange={e => setOperatorId(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        <option value="" disabled>Selecione um operador</option>
                        {OPERATORS.map(op => <option key={op.id} value={op.id}>{op.name}</option>)}
                    </select>
                    {selectedOperatorRole && <p className="mt-1 text-xs text-gray-500">{selectedOperatorRole}</p>}
                </div>

                {/* Base */}
                <div>
                     <label htmlFor="base" className="block text-sm font-medium text-gray-700">Base</label>
                     <select id="base" value={base} onChange={e => handleBaseChange(e.target.value as Base)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        <option value="" disabled>Selecione uma base</option>
                        {BASE_LIST.map(b => <option key={b} value={b}>{b}</option>)}
                     </select>
                </div>
                
                {/* Equipamento */}
                <div>
                     <label htmlFor="equipment" className="block text-sm font-medium text-gray-700">Equipamento</label>
                     <select 
                        id="equipment" 
                        value={equipment} 
                        onChange={e => setEquipment(e.target.value)} 
                        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                        disabled={!base}
                    >
                        <option value="" disabled>Selecione um equipamento</option>
                        {availableEquipment.map(eq => <option key={eq} value={eq}>{eq}</option>)}
                     </select>
                     {!base && <p className="mt-1 text-xs text-gray-500">Selecione uma base para ver os equipamentos.</p>}
                </div>

                {/* KM / Horímetro */}
                <div>
                    <label htmlFor="meterReading" className="block text-sm font-medium text-gray-700">KM / Horímetro</label>
                    <input type="number" step="0.1" id="meterReading" value={meterReading} onChange={e => setMeterReading(e.target.value)} placeholder="Ex: 12345.6" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>

                {/* Quantidade Abastecida */}
                <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantidade Abastecida (L)</label>
                    <input type="number" step="0.1" id="quantity" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="Ex: 50.5" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>

                {/* Observação */}
                <div>
                    <label htmlFor="observation" className="block text-sm font-medium text-gray-700">Observação</label>
                    <textarea id="observation" value={observation} onChange={e => setObservation(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
                </div>
                
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                    {existingRefueling ? "Atualizar" : "Salvar"}
                </button>
            </form>
        </div>
    );
};

export default RefuelingScreen;