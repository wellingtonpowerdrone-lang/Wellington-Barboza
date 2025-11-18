
import React from 'react';
import { Screen } from '../App';

interface HeaderProps {
  title: string;
  onBack: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, onBack }) => {
  return (
    <header className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
      <button
        onClick={onBack}
        className="p-2 rounded-full hover:bg-gray-200 transition-colors"
        aria-label="Voltar para a tela inicial"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 className="text-2xl font-bold text-gray-700">{title}</h1>
      <div className="w-8"></div> {/* Spacer */}
    </header>
  );
};

export default Header;
