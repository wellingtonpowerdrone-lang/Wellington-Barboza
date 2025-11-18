import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Screen } from '../App';
import Header from './Header';
import { db } from '../services/db';
import { MONTHS } from '../constants';
import { Base } from '../types';

const DashboardScreen: React.FC<{ navigateTo: (screen: Screen) => void }> = ({ navigateTo }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const selectedMonth = selectedDate.getMonth();
    const selectedYear = selectedDate.getFullYear();
    const monthId = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`;

    const refuelings = useLiveQuery(() => db.refuelings.toArray(), []);
    const intakes = useLiveQuery(() => db.dieselIntakes.toArray(), []);
    const balance = useLiveQuery(() => db.monthlyBalances.get(monthId), [monthId]);

    const stats = useMemo(() => {
        const refuelingsThisMonth = refuelings?.filter(r => r.date.startsWith(monthId)) || [];
        const intakesThisMonth = intakes?.filter(i => i.date.startsWith(monthId)) || [];
        
        const totalConsumed = refuelingsThisMonth.reduce((sum, r) => sum + Number(r.quantity), 0);
        const totalReceived = intakesThisMonth.reduce((sum, i) => sum + Number(i.quantity), 0);
        const initialBalance = Number(balance?.balance || 0);
        const currentStock = initialBalance + totalReceived - totalConsumed;

        const consumptionByEquipment = refuelingsThisMonth.reduce((acc, r) => {
            acc[r.equipment] = (acc[r.equipment] || 0) + Number(r.quantity);
            return acc;
        }, {} as Record<string, number>);

        const barChartData = Object.entries(consumptionByEquipment)
            .map(([name, consumo]) => ({ name, consumo }))
            .sort((a,b) => Number(b.consumo) - Number(a.consumo));
            
        const consumptionByBase = refuelingsThisMonth.reduce((acc, r) => {
            acc[r.base] = (acc[r.base] || 0) + Number(r.quantity);
            return acc;
        }, {} as Record<Base, number>);

        const pieChartData = Object.entries(consumptionByBase)
            .map(([name, value]) => ({ name, value }));

        return { totalConsumed, totalReceived, initialBalance, currentStock, barChartData, pieChartData };
    }, [refuelings, intakes, balance, monthId]);

    const StatCard: React.FC<{ title: string; value: string; color: string }> = ({ title, value, color }) => (
        <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">{title}</h3>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
        </div>
    );
    
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    return (
        <div>
            <Header title="Dashboard" onBack={() => navigateTo('HOME')} />
            
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Filtro de Data</h3>
                <div className="flex items-center space-x-2">
                    <select value={selectedMonth} onChange={e => setSelectedDate(new Date(selectedYear, Number(e.target.value)))} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                        {MONTHS.map((month, index) => <option key={index} value={index}>{month}</option>)}
                    </select>
                    <input type="number" value={selectedYear} onChange={e => setSelectedDate(new Date(Number(e.target.value), selectedMonth))} className="mt-1 block w-28 px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <StatCard title="Estoque Atual (L)" value={stats.currentStock.toFixed(2)} color="text-blue-600" />
                <StatCard title="Consumido no Mês (L)" value={stats.totalConsumed.toFixed(2)} color="text-red-500" />
                <StatCard title="Recebido no Mês (L)" value={stats.totalReceived.toFixed(2)} color="text-green-500" />
                <StatCard title="Saldo Inicial (L)" value={stats.initialBalance.toFixed(2)} color="text-gray-600" />
            </div>

            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Consumo por Base ({MONTHS[selectedMonth]})</h3>
                {stats.pieChartData.length > 0 ? (
                     <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={stats.pieChartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    nameKey="name"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {stats.pieChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => `${value.toFixed(2)} L`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-8">Nenhum dado de consumo este mês.</p>
                )}
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Consumo por Equipamento ({MONTHS[selectedMonth]})</h3>
                {stats.barChartData.length > 0 ? (
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={stats.barChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} interval={0} fontSize="10px" />
                                <YAxis />
                                <Tooltip formatter={(value: number) => `${value.toFixed(2)} L`} />
                                <Legend />
                                <Bar dataKey="consumo" fill="#3B82F6" name="Consumo (L)" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-8">Nenhum dado de consumo este mês.</p>
                )}
            </div>
        </div>
    );
};

export default DashboardScreen;