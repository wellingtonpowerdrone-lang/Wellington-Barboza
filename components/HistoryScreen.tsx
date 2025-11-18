import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Screen } from '../App';
import Header from './Header';
import Modal from './Modal';
import { db } from '../services/db';
import { OPERATORS } from '../constants';
import { Refueling, DieselIntake } from '../types';
import { exportToExcel } from '../utils/exportToExcel';

interface HistoryScreenProps {
  navigateTo: (screen: Screen) => void;
  onEditRefueling: (refueling: Refueling) => void;
  onEditDieselIntake: (intake: DieselIntake) => void;
}

const HistoryScreen: React.FC<HistoryScreenProps> = ({ navigateTo, onEditRefueling, onEditDieselIntake }) => {
  const [recordToDelete, setRecordToDelete] = useState<{ type: 'refueling' | 'intake'; id: number } | null>(null);

  const refuelings = useLiveQuery(() => db.refuelings.orderBy('date').reverse().toArray(), []);
  const dieselIntakes = useLiveQuery(() => db.dieselIntakes.orderBy('date').reverse().toArray(), []);
  
  const operatorMap = new Map(OPERATORS.map(op => [op.id, op.name]));

  const combinedHistory = [
    ...(refuelings || []).map(r => ({ ...r, type: 'Abastecimento' as const, sortDate: new Date(r.date) })),
    ...(dieselIntakes || []).map(i => ({ ...i, type: 'Entrada de Diesel' as const, sortDate: new Date(i.date) }))
  ].sort((a, b) => b.sortDate.getTime() - a.sortDate.getTime());

  const handleDelete = async () => {
    if (!recordToDelete) return;
    try {
      if (recordToDelete.type === 'refueling') {
        await db.refuelings.delete(recordToDelete.id);
      } else {
        await db.dieselIntakes.delete(recordToDelete.id);
      }
      alert('Registro excluído com sucesso!');
    } catch (error) {
      console.error("Failed to delete record:", error);
      alert('Erro ao excluir o registro.');
    } finally {
      setRecordToDelete(null);
    }
  };

  return (
    <div>
      <Header title="Histórico" onBack={() => navigateTo('HOME')} />
      <div className="mb-4 flex justify-end">
        <button
          onClick={exportToExcel}
          className="bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 transition-colors flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Exportar para Excel
        </button>
      </div>

      <div className="space-y-4">
        {combinedHistory.length > 0 ? (
          combinedHistory.map((item) => (
            <div key={`${item.type}-${item.id}`} className="bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div>
                  <p className={`font-bold ${item.type === 'Abastecimento' ? 'text-blue-600' : 'text-green-600'}`}>{item.type}</p>
                  <p className="text-sm text-gray-500">{new Date(item.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</p>
                  {item.type === 'Abastecimento' && (
                    <>
                      <p className="text-gray-700">Base: {item.base}</p>
                      <p className="text-gray-700">Operador: {operatorMap.get(item.operatorId) || 'N/A'}</p>
                      <p className="text-gray-700">Equipamento: {item.equipment}</p>
                      <p className="text-gray-700">Quantidade: {item.quantity.toFixed(1)} L</p>
                    </>
                  )}
                   {item.type === 'Entrada de Diesel' && (
                    <>
                      <p className="text-gray-700">Fornecedor: {item.supplier}</p>
                      <p className="text-gray-700">NF: {item.invoiceNumber}</p>
                      <p className="text-gray-700">Quantidade: {item.quantity} L</p>
                    </>
                  )}
                </div>
                <div className="flex space-x-2">
                  {item.type === 'Abastecimento' && (
                    <button onClick={() => onEditRefueling(item)} className="p-2 text-gray-500 hover:text-blue-600">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
                    </button>
                  )}
                  {item.type === 'Entrada de Diesel' && (
                    <button onClick={() => onEditDieselIntake(item)} className="p-2 text-gray-500 hover:text-blue-600">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
                    </button>
                  )}
                  <button onClick={() => setRecordToDelete({type: item.type === 'Abastecimento' ? 'refueling' : 'intake', id: item.id!})} className="p-2 text-gray-500 hover:text-red-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 mt-8">Nenhum registro encontrado.</p>
        )}
      </div>

      {recordToDelete && (
        <Modal
          title="Confirmar Exclusão"
          message="Você tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita."
          onConfirm={handleDelete}
          onCancel={() => setRecordToDelete(null)}
        />
      )}
    </div>
  );
};

export default HistoryScreen;