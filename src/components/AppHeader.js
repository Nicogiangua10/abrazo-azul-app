import React from 'react';
import { User, ArrowLeft } from 'lucide-react'; // Importamos el ícono de la flecha

const AppHeader = ({ title, onUserClick, showBackButton, onBackClick }) => (
    <header className="bg-white/80 backdrop-blur-lg sticky top-0 z-10 p-4 border-b border-gray-200/80 flex items-center justify-between">
        <div className="w-10">
            {/* Lógica para mostrar el botón de "Atrás" */}
            {showBackButton && (
                <button onClick={onBackClick} className="text-gray-600 hover:text-azul-500 p-2 rounded-full transition-colors duration-200">
                    <ArrowLeft />
                </button>
            )}
        </div>
        
        <h1 className="text-xl font-bold text-gray-800 text-center">{title}</h1>
        
        <div className="w-10 flex justify-end">
            <button onClick={onUserClick} className="text-gray-600 hover:text-azul-500 p-2 rounded-full transition-colors duration-200">
                <User />
            </button>
        </div>
    </header>
);

export default AppHeader;