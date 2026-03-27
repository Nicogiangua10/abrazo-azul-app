import React, { useState, useEffect, useMemo } from 'react';
import { collection, query, onSnapshot, setDoc, getDocs, doc } from 'firebase/firestore';
import { ShieldCheck, ChevronDown, Briefcase, HeartHandshake, School, MessageCircle, Mic, Star } from 'lucide-react';
import Card from './Card';
import Button from './Button';

// --- Lista de especialidades predefinidas con sus íconos ---
const predefinedSpecialties = [
    { name: 'Acompañante Terapéutico', icon: <HeartHandshake className="text-pink-500" /> },
    { name: 'Abogado/a', icon: <Briefcase className="text-gray-700" /> },
    { name: 'Centro Educativo Terapéutico', icon: <School className="text-green-500" /> },
    { name: 'Fonoaudiólogo/a', icon: <Mic className="text-blue-500" /> },
    { name: 'Psicólogo/a', icon: <MessageCircle className="text-purple-500" /> },
    { name: 'Terapista Ocupacional', icon: <Star className="text-yellow-500" /> }
];


const Directorio = ({ db, appId }) => {
    const [professionals, setProfessionals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openCategory, setOpenCategory] = useState(null);

    useEffect(() => {
        if (!db) return;
        const professionalsCollectionPath = `artifacts/${appId}/public/data/professionals`;
        const q = query(collection(db, professionalsCollectionPath));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            setProfessionals(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        }, (error) => { 
            console.error("Error al obtener profesionales: ", error); 
            setLoading(false); 
        });

        return () => unsubscribe();
    }, [db, appId]);

    const groupedProfessionals = useMemo(() => {
        return professionals.reduce((acc, prof) => {
            const specialty = prof.especialidad || 'Otros';
            if (!acc[specialty]) {
                acc[specialty] = [];
            }
            acc[specialty].push(prof);
            return acc;
        }, {});
    }, [professionals]);

    const handleCategoryClick = (category) => {
        setOpenCategory(openCategory === category ? null : category);
    };

    // --- Componente para la llamada a la acción ---
    const CallToActionCard = () => (
        <Card className="bg-gradient-to-tr from-blue-500 to-blue-600 text-white text-center mt-8 shadow-2xl shadow-blue-200/50">
            <h3 className="text-xl font-bold">¿Eres un profesional o representas un centro?</h3>
            <p className="mt-2 mb-4 opacity-90">Únete a nuestra red de profesionales verificados y ayuda a más familias a encontrarte.</p>
            <a 
                // --- CAMBIO CLAVE: Email actualizado ---
                href="mailto:abrazarapp@gmail.com?subject=Solicitud de Inclusión en el Directorio de Abrazo Azul"
                className="inline-block bg-white text-blue-600 font-semibold px-6 py-2 rounded-lg shadow-md hover:bg-gray-100 transition-all"
            >
                Quiero aparecer aquí
            </a>
        </Card>
    );

    return (
        <div className="p-4 sm:p-6">
            <p className="text-gray-600 mb-6 text-center">Encuentra profesionales y servicios verificados por especialidad. Nuestra red está en constante crecimiento.</p>

            {loading ? (
                <p className="text-center text-gray-500 py-10">Cargando directorio...</p>
            ) : professionals.length === 0 ? (
                // --- Estado Vacío con valor ---
                <div>
                    <Card>
                        <h3 className="text-center font-semibold text-gray-700 mb-4">Especialidades Disponibles</h3>
                        <div className="space-y-3">
                            {predefinedSpecialties.map(spec => (
                                <div key={spec.name} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg border">
                                    {spec.icon}
                                    <span className="text-gray-600 font-medium">{spec.name}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-center text-xs text-gray-400 mt-4">Pronto añadiremos profesionales verificados a nuestra red.</p>
                    </Card>
                    <CallToActionCard />
                </div>
            ) : (
                // --- Vista cuando SÍ hay profesionales (sin cambios) ---
                <div className="rounded-lg border border-gray-200/80 overflow-hidden bg-white shadow-lg shadow-gray-200/40">
                    {Object.keys(groupedProfessionals).sort().map(specialty => (
                        <div key={specialty} className="border-b border-gray-200/80 last:border-b-0">
                            <button
                                onClick={() => handleCategoryClick(specialty)}
                                className="w-full flex justify-between items-center p-4 text-left font-semibold text-gray-700 bg-gray-50/50 hover:bg-gray-100"
                            >
                                <span>{specialty}</span>
                                <ChevronDown className={`transform transition-transform duration-300 ${openCategory === specialty ? 'rotate-180' : ''}`} />
                            </button>
                            {openCategory === specialty && (
                                <div className="p-4 bg-white space-y-3">
                                    {groupedProfessionals[specialty].map(prof => (
                                        <div key={prof.id} className="bg-white p-4 rounded-lg border border-gray-200/60 flex items-center justify-between">
                                            <div>
                                                <h3 className="text-md font-bold text-gray-800">{prof.nombre}</h3>
                                                <p className="text-gray-600 font-medium text-sm">{prof.ciudad}</p>
                                                <p className="text-xs text-gray-500 mt-1">{prof.contacto}</p>
                                            </div>
                                            {prof.verificado && (
                                                <div className="flex-shrink-0 ml-4 flex flex-col items-center gap-1">
                                                    <div className="bg-blue-100 text-blue-600 rounded-full w-9 h-9 flex items-center justify-center">
                                                         <ShieldCheck size={20} />
                                                    </div>
                                                    <span className="font-semibold text-xs text-blue-700">Verificado</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Directorio;