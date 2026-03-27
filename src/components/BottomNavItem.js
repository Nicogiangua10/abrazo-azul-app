import React from 'react';

const BottomNavItem = ({ icon, label, onClick, isActive }) => {
  // Definimos los estilos aquí para que el código sea más legible
  const containerClasses = isActive ? 'bg-azul-100' : 'bg-transparent';
  const iconClasses = isActive ? 'text-azul-600' : 'text-gray-500';
  const labelClasses = isActive ? 'text-azul-700 font-semibold' : 'text-gray-600 font-medium';

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center w-full h-full pt-2 pb-1 focus:outline-none"
    >
      {/* Este div crea el efecto de "píldora" de fondo */}
      <div className={`p-2 rounded-full transition-colors duration-200 ${containerClasses}`}>
        {/*
          React.cloneElement nos permite añadirle propiedades (en este caso, la clase de color)
          al elemento 'icon' que nos pasan desde App.js.
        */}
        {React.cloneElement(icon, { className: `w-6 h-6 transition-colors duration-200 ${iconClasses}` })}
      </div>

      <span className={`text-xs mt-1 transition-colors duration-200 ${labelClasses}`}>
        {label}
      </span>
    </button>
  );
};

export default BottomNavItem;