import React from 'react';
import Card from './Card';
import Button from './Button';
import { User, ShieldCheck, LogOut } from 'lucide-react';

const colorPalette = [
    'bg-red-200 text-red-800', 'bg-blue-200 text-blue-800', 'bg-green-200 text-green-800',
    'bg-yellow-200 text-yellow-800', 'bg-purple-200 text-purple-800', 'bg-pink-200 text-pink-800',
    'bg-indigo-200 text-indigo-800', 'bg-teal-200 text-teal-800'
];

const generateUserColor = (userId) => {
    let hash = 0;
    if (!userId) return colorPalette[0];
    for (let i = 0; i < userId.length; i++) {
        hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colorPalette[Math.abs(hash % colorPalette.length)];
};

const MiUsuario = ({ user, onSignOut }) => {
    
    const userColor = generateUserColor(user?.uid);
    // Mostrar el nombre de Google, o el correo, o 'Usuario' por defecto
    const displayName = user?.displayName || user?.email || 'Usuario de Abrazo Azul';

    return (
        <div className="p-4 sm:p-6 space-y-6">
            
            {/* Tarjeta de Información de Usuario */}
            <Card>
                <div className="flex items-center space-x-4">
                    <div className={`w-16 h-16 flex-shrink-0 rounded-full flex items-center justify-center font-bold ${userColor}`}>
                        <User size={32} />
                    </div>
                    <div className="overflow-hidden">
                        <h2 className="text-xl font-bold text-gray-800 truncate">{displayName}</h2>
                        <p className="text-xs text-gray-500 mt-1 truncate">ID: {user?.uid}</p>
                    </div>
                </div>
            </Card>

            {/* Tarjeta de Seguridad y Privacidad */}
            <Card>
                <div className="flex items-start space-x-3">
                    <div className="text-teal-600 mt-1 flex-shrink-0">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-800">Tu cuenta está segura</h3>
                        <p className="text-sm text-gray-600 mt-2">
                            Tus datos de la agenda, los registros del diario y tus configuraciones están respaldados de forma segura en tu cuenta personal. Solo tú tienes acceso a esta información.
                        </p>
                    </div>
                </div>
            </Card>

            {/* Tarjeta para Cerrar Sesión */}
            <Card>
                 <div className="flex items-start space-x-3">
                    <div className="text-gray-500 mt-1 flex-shrink-0">
                        <LogOut size={24} />
                    </div>
                    <div className="w-full">
                        <h3 className="font-semibold text-gray-800">Cerrar Sesión</h3>
                        <p className="text-sm text-gray-600 mt-2 mb-4">
                            Puedes cerrar sesión de forma segura. Tus datos te estarán esperando la próxima vez que ingreses.
                        </p>
                        <Button 
                            onClick={onSignOut}
                            className="w-full !bg-gray-100 !text-gray-700 hover:!bg-gray-200 border border-gray-300"
                        >
                            Cerrar Sesión
                        </Button>
                    </div>
                </div>
            </Card>

        </div>
    );
};

export default MiUsuario;