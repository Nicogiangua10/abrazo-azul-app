import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { Plus, Trash2, User, Mail, Phone, Briefcase, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from './Card';
import Button from './Button';

const ProfesionalModal = ({ isOpen, onClose, onSave, isSaving }) => {
    const [nuevoProfesional, setNuevoProfesional] = useState({
        nombre: '',
        especialidad: 'Fonoaudiología',
        email: '',
        telefono: ''
    });

    useEffect(() => {
        if (isOpen) {
            setNuevoProfesional({ nombre: '', especialidad: 'Fonoaudiología', email: '', telefono: '' });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!nuevoProfesional.nombre.trim()) {
            toast.error("Por favor, escribe el nombre del profesional.");
            return;
        }
        onSave(nuevoProfesional);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-800">Añadir Profesional</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-200"><X size={20}/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                        <input type="text" required value={nuevoProfesional.nombre} onChange={e => setNuevoProfesional({...nuevoProfesional, nombre: e.target.value})} placeholder="Ej: Lic. Ana Gómez" className="w-full p-2 border rounded-md bg-gray-50/80 focus:ring-2 focus:ring-indigo-500 outline-none"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Especialidad</label>
                        <select value={nuevoProfesional.especialidad} onChange={e => setNuevoProfesional({...nuevoProfesional, especialidad: e.target.value})} className="w-full p-2 border rounded-md bg-gray-50/80 focus:ring-2 focus:ring-indigo-500 outline-none">
                            <option value="Fonoaudiología">Fonoaudiología</option>
                            <option value="Psicología">Psicología</option>
                            <option value="Terapia Ocupacional">Terapia Ocupacional</option>
                            <option value="Psicopedagogía">Psicopedagogía</option>
                            <option value="Psicomotricidad">Psicomotricidad</option>
                            <option value="Médico Tratante (Neurología/Pediatría)">Médico Tratante</option>
                            <option value="Acompañante Terapéutico">Acompañante Terapéutico</option>
                            <option value="Centro Educativo / Maestra">Centro Educativo / Maestra</option>
                            <option value="Otro">Otro</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                        <input type="email" value={nuevoProfesional.email} onChange={e => setNuevoProfesional({...nuevoProfesional, email: e.target.value})} placeholder="Ej: ana.terapia@email.com" className="w-full p-2 border rounded-md bg-gray-50/80 focus:ring-2 focus:ring-indigo-500 outline-none"/>
                        <p className="text-xs text-gray-500 mt-1">Lo usaremos para enviar los reportes mensuales.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono (Opcional)</label>
                        <input type="tel" value={nuevoProfesional.telefono} onChange={e => setNuevoProfesional({...nuevoProfesional, telefono: e.target.value})} placeholder="Ej: +54 9 11 1234 5678" className="w-full p-2 border rounded-md bg-gray-50/80 focus:ring-2 focus:ring-indigo-500 outline-none"/>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <Button type="submit" className="w-full !bg-indigo-600 hover:!bg-indigo-700" disabled={isSaving}>
                            {isSaving ? 'Guardando...' : 'Guardar Profesional'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const EquipoTerapeutico = ({ db, userId }) => {
    const [profesionales, setProfesionales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!db || !userId) return;
        const q = query(collection(db, `users/${userId}/equipoProfesionales`));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setProfesionales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        });
        return () => unsubscribe();
    }, [db, userId]);

    const handleAddProfesional = async (nuevoProfesional) => {
        setIsSaving(true);
        try {
            await addDoc(collection(db, `users/${userId}/equipoProfesionales`), nuevoProfesional);
            setIsModalOpen(false);
            toast.success('¡Profesional añadido al equipo!');
        } catch (error) {
            console.error("Error al guardar:", error);
            toast.error("No se pudo guardar el profesional.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteProfesional = async (profesional) => {
        if (window.confirm(`¿Seguro que deseas eliminar a ${profesional.nombre} de tu equipo?`)) {
            try {
                await deleteDoc(doc(db, `users/${userId}/equipoProfesionales`, profesional.id));
                toast.success('Profesional eliminado.');
            } catch (error) {
                toast.error('No se pudo eliminar el profesional.');
            }
        }
    };

    return (
        <div className="p-4 sm:p-6 space-y-6">
            <ProfesionalModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSave={handleAddProfesional}
                isSaving={isSaving}
            />

            <div className="text-center mb-6">
                <Users className="mx-auto h-12 w-12 text-indigo-500 mb-2" />
                <h2 className="text-2xl font-bold text-indigo-700">Mi Equipo Terapéutico</h2>
                <p className="text-gray-500 text-sm mt-1">Guarda los contactos de tus especialistas para enviarles reportes fácilmente.</p>
            </div>

            <Button onClick={() => setIsModalOpen(true)} className="w-full !bg-indigo-600 hover:!bg-indigo-700 mb-6 py-3">
                <Plus size={20}/> Añadir Nuevo Profesional
            </Button>

            {loading ? (
                <p className="text-center text-gray-500 py-10">Cargando equipo...</p>
            ) : profesionales.length === 0 ? (
                <div className="text-center bg-indigo-50 rounded-xl p-8 border border-indigo-100">
                    <Briefcase className="mx-auto h-12 w-12 text-indigo-300 mb-3" />
                    <h3 className="text-lg font-bold text-indigo-800">Aún no hay profesionales</h3>
                    <p className="text-sm text-indigo-600 mt-2">Añade a tu fonoaudiólogo, psicólogo o médico para tener sus contactos organizados.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {profesionales.map(prof => (
                        <Card key={prof.id} className="!p-0 overflow-hidden border-l-4 border-l-indigo-500">
                            <div className="p-4 flex justify-between items-start">
                                <div className="space-y-2 flex-grow pr-4">
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-lg">{prof.nombre}</h3>
                                        <span className="inline-block bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full font-medium mt-1">
                                            {prof.especialidad}
                                        </span>
                                    </div>
                                    
                                    {prof.email && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Mail size={16} className="mr-2 text-gray-400" />
                                            {prof.email}
                                        </div>
                                    )}
                                    {prof.telefono && (
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Phone size={16} className="mr-2 text-gray-400" />
                                            {prof.telefono}
                                        </div>
                                    )}
                                </div>
                                <button 
                                    onClick={() => handleDeleteProfesional(prof)} 
                                    className="text-red-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors flex-shrink-0"
                                    title="Eliminar profesional"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EquipoTerapeutico;