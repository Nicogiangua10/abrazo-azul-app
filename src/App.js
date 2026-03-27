import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    onAuthStateChanged, 
    GoogleAuthProvider, 
    signInWithPopup, 
    signOut,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";
import { Home, MessageSquare, FolderKanban, Calendar, HeartHandshake, LogOut, Mail, Lock, AlertTriangle } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

// Importa los componentes de tu carpeta local
import AppHeader from './components/AppHeader';
import BottomNavItem from './components/BottomNavItem';
import Dashboard from './components/Dashboard';
import Diario from './components/Diario';
import Pictogramas from './components/Pictogramas';
import Directorio from './components/Directorio';
import Foro from './components/Foro';
import MiUsuario from './components/MiUsuario';
import Agenda from './components/Agenda';
import MiCUD from './components/MiCUD';
import TemporizadorVisual from './components/TemporizadorVisual';
import Recursos from './components/Recursos';
import PerfilMedico from './components/PerfilMedico';
import EquipoTerapeutico from './components/EquipoTerapeutico'; // <-- Nuevo import

// --- CONFIGURACIÓN DE FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyBbUM52IYkVrF5dHq9i5pET4Dyrn5ZFZ6w",
  authDomain: "abrazo-azul.firebaseapp.com",
  projectId: "abrazo-azul",
  storageBucket: "abrazo-azul.appspot.com",
  messagingSenderId: "688075481328",
  appId: "1:688075481328:web:d15e65b833f1a3bc3ae235",
  measurementId: "G-0Z80MN81CK"
};

const appId = firebaseConfig.projectId || 'default-app-id';

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const authInstance = getAuth(app);
const dbInstance = getFirestore(app);

export default function App() {
    const [page, setPage] = useState('dashboard');
    const [user, setUser] = useState(null);
    const [db, setDb] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(null);

    const [isLoginMode, setIsLoginMode] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    useEffect(() => {
        setDb(dbInstance);
        const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
            if (currentUser && !currentUser.isAnonymous) {
                setUser(currentUser);
                setAuthError(null);
            } else {
                setUser(null);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleGoogleLogin = async () => {
        setLoading(true);
        setAuthError(null);
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(authInstance, provider);
            toast.success('Sesión iniciada correctamente');
        } catch (error) {
            setAuthError("No se pudo iniciar sesión con Google.");
            toast.error('Error al iniciar sesión');
            setLoading(false);
        }
    };

    const handleEmailAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAuthError(null);

        try {
            if (isLoginMode) {
                await signInWithEmailAndPassword(authInstance, email, password);
                toast.success('¡Bienvenido de nuevo!');
            } else {
                await createUserWithEmailAndPassword(authInstance, email, password);
                toast.success('Cuenta creada exitosamente');
            }
        } catch (error) {
            if (error.code === 'auth/email-already-in-use') {
                setAuthError("Este correo ya está registrado. Intenta iniciar sesión.");
            } else if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                setAuthError("Correo o contraseña incorrectos.");
            } else if (error.code === 'auth/weak-password') {
                setAuthError("La contraseña debe tener al menos 6 caracteres.");
            } else {
                setAuthError("Hubo un error al autenticar. Verifica tus datos.");
            }
            setLoading(false);
        }
    };

    const handleSignOut = () => {
        const confirmationText = "¿Estás seguro de que quieres cerrar tu sesión?";
        if (window.confirm(confirmationText)) {
            signOut(authInstance)
                .then(() => {
                    setPage('dashboard');
                    toast.success('Has cerrado sesión correctamente.');
                })
                .catch((error) => {
                    toast.error('No se pudo cerrar la sesión.');
                });
        }
    };

    const navItems = [
        { id: 'dashboard', icon: <Home />, label: 'Inicio' },
        { id: 'agenda', icon: <Calendar />, label: 'Agenda' },
        { id: 'diario', icon: <FolderKanban />, label: 'Diario' },
        { id: 'foro', icon: <MessageSquare />, label: 'Comunidad' },
    ];

    // <-- Agregamos 'equipo'
    const subPages = ['pictogramas', 'directorio', 'mi-cud', 'temporizador', 'recursos', 'perfil-medico', 'equipo'];
    const isSubPage = subPages.includes(page);
    const handleBackClick = () => { setPage('dashboard'); };

    let currentPageTitle = 'Abrazo Azul';
    if (page === 'usuario') {
        currentPageTitle = 'Mi Cuenta';
    } else if (isSubPage) {
        if (page === 'pictogramas') currentPageTitle = 'Pictogramas';
        if (page === 'directorio') currentPageTitle = 'Directorio';
        if (page === 'mi-cud') currentPageTitle = 'Mi CUD Digital';
        if (page === 'temporizador') currentPageTitle = 'Temporizador Visual';
        if (page === 'recursos') currentPageTitle = 'Biblioteca de Recursos';
        if (page === 'perfil-medico') currentPageTitle = 'Perfil Médico';
        if (page === 'equipo') currentPageTitle = 'Mi Equipo Terapéutico'; // <-- Título
    } else {
        const currentNavItem = navItems.find(item => item.id === page);
        if (currentNavItem) {
            currentPageTitle = currentNavItem.label;
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-screen bg-teal-50">
                <HeartHandshake className="w-16 h-16 text-teal-500 animate-pulse mb-4" />
                <p className="text-teal-700 font-medium">Conectando a Abrazo Azul...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-b from-teal-50 to-white p-4 sm:p-6 text-center">
                <Toaster position="top-center" />
                <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl max-w-sm w-full border border-teal-100">
                    <HeartHandshake className="w-16 h-16 text-teal-600 mx-auto mb-4" />
                    <h1 className="text-2xl font-extrabold text-gray-800 mb-2">Abrazo Azul</h1>
                    <p className="text-gray-500 mb-6 text-sm">Inicia sesión para proteger tu información médica de forma segura.</p>
                    
                    {authError && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2 text-left">
                            <AlertTriangle size={16} className="flex-shrink-0" />
                            <p>{authError}</p>
                        </div>
                    )}

                    <form onSubmit={handleEmailAuth} className="space-y-4 mb-6">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-gray-50"
                                placeholder="Correo electrónico"
                            />
                        </div>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-gray-50"
                                placeholder="Contraseña"
                            />
                        </div>
                        <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2.5 px-4 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all">
                            {isLoginMode ? 'Iniciar Sesión' : 'Crear Cuenta'}
                        </button>
                    </form>

                    <div className="relative mb-6">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                        <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-400">O continuar con</span></div>
                    </div>

                    <button onClick={handleGoogleLogin} type="button" className="w-full bg-white border border-gray-300 text-gray-700 font-semibold py-2.5 px-4 rounded-xl shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all flex items-center justify-center gap-3 mb-4">
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Google
                    </button>
                    
                    <button onClick={() => { setIsLoginMode(!isLoginMode); setAuthError(null); }} className="text-sm text-teal-600 hover:text-teal-800 font-medium">
                        {isLoginMode ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes cuenta? Inicia sesión'}
                    </button>
                </div>
            </div>
        );
    }

    const renderPage = () => {
        switch (page) {
            case 'dashboard': return <Dashboard user={user} setPage={setPage} />;
            case 'agenda': return <Agenda db={db} userId={user.uid} appId={appId} />;
            case 'diario': return <Diario db={db} userId={user.uid} appId={appId} />;
            case 'foro': return <Foro db={db} user={user} appId={appId} />;
            case 'usuario': return <MiUsuario user={user} setPage={setPage} onSignOut={handleSignOut} />;
            case 'pictogramas': return <Pictogramas />;
            case 'directorio': return <Directorio db={db} appId={appId} />;
            case 'mi-cud': return <MiCUD db={db} userId={user.uid} />;
            case 'temporizador': return <TemporizadorVisual />;
            case 'recursos': return <Recursos />;
            case 'perfil-medico': return <PerfilMedico db={db} userId={user.uid} />;
            case 'equipo': return <EquipoTerapeutico db={db} userId={user.uid} />; // <-- Nueva ruta
            default: return <Dashboard user={user} setPage={setPage} />;
        }
    };

    const showNavBar = navItems.some(item => item.id === page);

    return (
        <div className="bg-slate-50 min-h-screen font-sans">
            <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
            <div className="max-w-2xl mx-auto bg-white min-h-screen flex flex-col shadow-2xl shadow-gray-300/60">
                <AppHeader
                    title={currentPageTitle}
                    onUserClick={() => setPage('usuario')}
                    showBackButton={isSubPage || page === 'usuario'}
                    onBackClick={handleBackClick}
                    user={user}
                />
                <main className="flex-1 overflow-y-auto pb-20">
                    {renderPage()}
                </main>
                {showNavBar && (
                    <nav className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto h-20 bg-white/90 backdrop-blur-lg border-t border-gray-200/80 flex justify-around z-20">
                        {navItems.map(item => (
                            <BottomNavItem
                                key={item.id}
                                icon={item.icon}
                                label={item.label}
                                isActive={page === item.id}
                                onClick={() => setPage(item.id)}
                            />
                        ))}
                    </nav>
                )}
            </div>
        </div>
    );
}