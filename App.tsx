
import React, { useState, useCallback } from 'react';
import HomeScreen from './components/HomeScreen';
import RefuelingScreen from './components/RefuelingScreen';
import DieselIntakeScreen from './components/DieselIntakeScreen';
import HistoryScreen from './components/HistoryScreen';
import DashboardScreen from './components/DashboardScreen';
import { Refueling, DieselIntake } from './types';

export type Screen = 'HOME' | 'REFUELING' | 'DIESEL_INTAKE' | 'HISTORY' | 'DASHBOARD';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('HOME');
  const [editingRefueling, setEditingRefueling] = useState<Refueling | null>(null);
  const [editingDieselIntake, setEditingDieselIntake] = useState<DieselIntake | null>(null);

  const navigateTo = (screen: Screen) => {
    setEditingRefueling(null);
    setEditingDieselIntake(null);
    setCurrentScreen(screen);
  };

  const handleEditRefueling = useCallback((refueling: Refueling) => {
    setEditingRefueling(refueling);
    setCurrentScreen('REFUELING');
  }, []);

  const handleEditDieselIntake = useCallback((intake: DieselIntake) => {
    setEditingDieselIntake(intake);
    setCurrentScreen('DIESEL_INTAKE');
  }, []);


  const renderScreen = () => {
    switch (currentScreen) {
      case 'HOME':
        return <HomeScreen navigateTo={navigateTo} />;
      case 'REFUELING':
        return <RefuelingScreen navigateTo={navigateTo} existingRefueling={editingRefueling} />;
      case 'DIESEL_INTAKE':
        return <DieselIntakeScreen navigateTo={navigateTo} existingIntake={editingDieselIntake} />;
      case 'HISTORY':
        return <HistoryScreen navigateTo={navigateTo} onEditRefueling={handleEditRefueling} onEditDieselIntake={handleEditDieselIntake} />;
      case 'DASHBOARD':
        return <DashboardScreen navigateTo={navigateTo} />;
      default:
        return <HomeScreen navigateTo={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div className="container mx-auto max-w-lg p-4">
        {renderScreen()}
      </div>
       <footer className="text-center p-4 text-xs text-gray-400">
          <p>Funciona offline. Os dados são salvos no seu dispositivo.</p>
          <p>Sincronização automática quando online (simulado).</p>
        </footer>
    </div>
  );
};

export default App;
