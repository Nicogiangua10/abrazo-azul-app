import React from 'react';
import { 
    FolderKanban, 
    Calendar, 
    Palette,
    BadgeInfo, 
    MessageSquare, 
    Sparkles, 
    Timer, 
    ShieldCheck,
    Library,
    Activity,
    Users // <-- Agregamos el icono de usuarios
} from 'lucide-react';

const Dashboard = ({ setPage }) => (
    <div className="p-4 sm:p-6 space-y-8">
        <div className="text-center">
            <Sparkles className="mx-auto h-12 w-12 text-amber-500" strokeWidth={1.5} />
            <h2 className="text-3xl font-bold text-slate-800 mt-2">Bienvenido/a a tu espacio</h2>
            <p className="text-slate-500 mt-1">Abrazo Azul está aquí para acompañarte.</p>
        </div>

        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-700 px-1">Tus actividades diarias</h3>
            <button onClick={() => setPage('diario')} className="group w-full p-5 text-left bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 transition-all duration-300 hover:bg-blue-700 hover:-translate-y-1">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-lg"><FolderKanban className="w-7 h-7" /></div>
                    <div><h4 className="text-lg font-bold">Registra en tu Diario</h4><p className="text-sm text-blue-100 opacity-90">Sigue eventos, descubre patrones y avances.</p></div>
                </div>
            </button>
            <button onClick={() => setPage('agenda')} className="group w-full p-5 text-left bg-purple-600 text-white rounded-xl shadow-lg shadow-purple-200 transition-all duration-300 hover:bg-purple-700 hover:-translate-y-1">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 p-3 rounded-lg"><Calendar className="w-7 h-7" /></div>
                    <div><h4 className="text-lg font-bold">Organiza tu Agenda</h4><p className="text-sm text-purple-100 opacity-90">Gestiona terapias, turnos y rutinas.</p></div>
                </div>
            </button>
        </div>

        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-700 px-1">Tu caja de herramientas</h3>
            <div className="grid grid-cols-2 gap-4">
                <ToolCard title="Perfil Médico" description="Ficha clínica completa" icon={<Activity className="w-6 h-6 text-rose-600" />} bgColor="bg-rose-100" onClick={() => setPage('perfil-medico')} />
                
                {/* --- NUEVO BOTÓN DE EQUIPO TERAPÉUTICO --- */}
                <ToolCard title="Mi Equipo" description="Tus profesionales" icon={<Users className="w-6 h-6 text-indigo-600" />} bgColor="bg-indigo-100" onClick={() => setPage('equipo')} />
                
                <ToolCard title="Mi CUD Digital" description="Credencial a mano" icon={<BadgeInfo className="w-6 h-6 text-red-600" />} bgColor="bg-red-100" onClick={() => setPage('mi-cud')} />
                <ToolCard title="Pictogramas" description="Comunicación visual" icon={<Palette className="w-6 h-6 text-green-600" />} bgColor="bg-green-100" onClick={() => setPage('pictogramas')} />
                <ToolCard title="Temporizador" description="Gestiona el tiempo" icon={<Timer className="w-6 h-6 text-orange-600" />} bgColor="bg-orange-100" onClick={() => setPage('temporizador')} />
                <ToolCard title="Directorio" description="Busca profesionales" icon={<ShieldCheck className="w-6 h-6 text-sky-600" />} bgColor="bg-sky-100" onClick={() => setPage('directorio')} />
            </div>
        </div>

        <div className="space-y-4">
             <h3 className="text-lg font-semibold text-slate-700 px-1">Biblioteca de Recursos</h3>
            <button onClick={() => setPage('recursos')} className="group w-full p-5 text-left bg-teal-600 text-white rounded-xl shadow-lg shadow-teal-200 transition-all duration-300 hover:bg-teal-700 hover:-translate-y-1 flex items-center gap-4">
                <div className="bg-white/20 p-3 rounded-lg"><Library className="w-7 h-7" /></div>
                <div><h4 className="text-lg font-bold">Información y Leyes</h4><p className="text-sm text-teal-100 opacity-90">Artículos, guías y datos legales importantes.</p></div>
            </button>
        </div>

        <div className="space-y-4">
             <h3 className="text-lg font-semibold text-slate-700 px-1">Conecta y comparte</h3>
            <button onClick={() => setPage('foro')} className="group w-full p-5 text-left bg-slate-700 text-white rounded-xl shadow-lg shadow-slate-200 transition-all duration-300 hover:bg-slate-800 hover:-translate-y-1 flex items-center gap-4">
                <div className="bg-white/20 p-3 rounded-lg"><MessageSquare className="w-7 h-7" /></div>
                <div><h4 className="text-lg font-bold">Únete a la Comunidad</h4><p className="text-sm text-slate-200 opacity-90">No estás solo/a. Comparte experiencias.</p></div>
            </button>
        </div>
    </div>
);

const ToolCard = ({ title, description, icon, bgColor, onClick }) => (
    <button onClick={onClick} className="group bg-white rounded-xl border border-gray-200/80 shadow-lg shadow-gray-200/40 p-4 text-left transition-all duration-300 hover:border-blue-400 hover:shadow-xl hover:-translate-y-1">
        <div className={`p-3 rounded-lg inline-block ${bgColor}`}>{icon}</div>
        <h4 className="font-semibold text-gray-800 mt-3">{title}</h4>
        <p className="text-sm text-gray-500">{description}</p>
    </button>
);

export default Dashboard;