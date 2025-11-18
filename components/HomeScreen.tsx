
import React from 'react';
import { Screen } from '../App';
import IconCard from './IconCard';

interface HomeScreenProps {
  navigateTo: (screen: Screen) => void;
}

const GasPumpIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a2 2 0 01-2-2V5a2 2 0 012-2h4a2 2 0 012 2v14a2 2 0 01-2 2H7z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7v10a2 2 0 002 2h.01a2 2 0 001.99-2v-1" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7h4" />
    </svg>
);

const TrendUpIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
);

const HistoryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const DashboardIcon = () => (
   <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);


const HomeScreen: React.FC<HomeScreenProps> = ({ navigateTo }) => {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Controle de Combustível</h1>
        <p className="text-gray-500">Itajubá Serviços Ltda. • Diesel S-500</p>
      </header>
      <main className="grid grid-cols-2 gap-4">
        <IconCard icon={<GasPumpIcon />} label="Abastecimento" onClick={() => navigateTo('REFUELING')} className="bg-blue-600" />
        <IconCard icon={<TrendUpIcon />} label="Entradas" onClick={() => navigateTo('DIESEL_INTAKE')} className="bg-green-500" />
        <IconCard icon={<HistoryIcon />} label="Histórico" onClick={() => navigateTo('HISTORY')} className="bg-purple-600" />
        <IconCard icon={<DashboardIcon />} label="Dashboard" onClick={() => navigateTo('DASHBOARD')} className="bg-orange-500" />
      </main>
    </div>
  );
};

export default HomeScreen;
