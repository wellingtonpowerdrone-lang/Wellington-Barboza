
import React from 'react';

interface IconCardProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  className?: string; // Allow passing custom classes like background color
}

const IconCard: React.FC<IconCardProps> = ({ icon, label, onClick, className }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-6 rounded-xl shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 ease-in-out h-36 text-white ${className}`}
    >
      <div className="mb-2">{icon}</div>
      <span className="text-lg font-bold text-center">{label}</span>
    </button>
  );
};

export default IconCard;
