import React, { useState, useEffect } from 'react';
import { Star, Play, CheckCircle, RotateCcw } from 'lucide-react';
import Card from './Card';
import Button from './Button';

const TemporizadorVisual = () => {
    const [duration, setDuration] = useState(0); // Duración total en segundos
    const [timeLeft, setTimeLeft] = useState(0); // Tiempo restante en segundos
    const [isActive, setIsActive] = useState(false);
    
    const ICONS_COUNT = 12; // Mostraremos siempre 12 íconos

    useEffect(() => {
        if (!isActive || timeLeft <= 0) {
            if (timeLeft <= 0) setIsActive(false);
            return;
        }

        const interval = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const startTimer = (minutes) => {
        const seconds = minutes * 60;
        setDuration(seconds);
        setTimeLeft(seconds);
        setIsActive(true);
    };

    const resetTimer = () => {
        setIsActive(false);
        setDuration(0);
        setTimeLeft(0);
    };

    // Calculamos el progreso para la barra (0 a 100)
    const progressPercentage = duration > 0 ? (timeLeft / duration) * 100 : 0;
    // Calculamos cuántos íconos deben seguir visibles
    const visibleIcons = duration > 0 ? Math.ceil((timeLeft / duration) * ICONS_COUNT) : 0;

    // Si el temporizador no ha empezado, mostramos las opciones
    if (!isActive && duration === 0) {
        return (
            <div className="p-4 sm:p-6 text-center">
                <Card>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Temporizador Visual</h2>
                    <p className="text-gray-600 mb-6">Elige una duración para ayudar a visualizar el paso del tiempo.</p>
                    <div className="grid grid-cols-2 gap-4">
                        <Button onClick={() => startTimer(1)}><Play size={18}/> 1 Minuto</Button>
                        <Button onClick={() => startTimer(5)}><Play size={18}/> 5 Minutos</Button>
                        <Button onClick={() => startTimer(10)}><Play size={18}/> 10 Minutos</Button>
                        <Button onClick={() => startTimer(15)}><Play size={18}/> 15 Minutos</Button>
                        <Button onClick={() => startTimer(30)}><Play size={18}/> 30 Minutos</Button>
                        <Button onClick={() => startTimer(60)}><Play size={18}/> 60 Minutos</Button>
                    </div>
                </Card>
            </div>
        );
    }

    // Si el temporizador está corriendo o ha terminado
    return (
        <div className="p-4 sm:p-6 text-center">
            <Card>
                {timeLeft > 0 ? (
                    <>
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">¡Esperamos un poquito!</h2>
                        
                        {/* --- NUEVA BARRA DE PROGRESO --- */}
                        <div className="w-full bg-gray-200 rounded-full h-4 my-6">
                            <div 
                                className="bg-azul-500 h-4 rounded-full transition-all duration-1000 linear"
                                style={{ width: `${progressPercentage}%` }}
                            ></div>
                        </div>

                        <div className="grid grid-cols-4 gap-4 my-8">
                            {[...Array(ICONS_COUNT)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={48}
                                    className={`mx-auto transition-colors duration-500 ${i < visibleIcons ? 'text-yellow-400' : 'text-gray-200'}`}
                                    fill={i < visibleIcons ? 'currentColor' : 'none'}
                                />
                            ))}
                        </div>
                        <p className="text-lg text-gray-500 font-semibold">
                            {timeLeft > 60 ? `Faltan ${Math.ceil(timeLeft / 60)} minutos aprox.` : `Falta menos de 1 minuto...`}
                        </p>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center my-8">
                        <CheckCircle size={80} className="text-green-500" />
                        <h2 className="text-3xl font-bold text-gray-800 mt-6">¡Listo! Tiempo cumplido</h2>
                    </div>
                )}
                <Button onClick={resetTimer} className="w-full mt-8 !bg-gray-500 hover:!bg-gray-600">
                    <RotateCcw size={20}/> Reiniciar
                </Button>
            </Card>
        </div>
    );
};

export default TemporizadorVisual;