import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { format } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { ShieldCheck, UploadCloud, AlertTriangle, Calendar as CalendarIcon } from 'lucide-react';
import toast from 'react-hot-toast'; // <-- Se importa toast
import Card from './Card';
import Button from './Button';

const MiCUD = ({ db, userId }) => {
    const [cudFrenteUrl, setCudFrenteUrl] = useState(null);
    const [cudDorsoUrl, setCudDorsoUrl] = useState(null);
    const [fechaVencimiento, setFechaVencimiento] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [reminderMessage, setReminderMessage] = useState(null);

    useEffect(() => {
        if (!fechaVencimiento) {
            setReminderMessage(null);
            return;
        }

        const hoy = new Date();
        const fechaVence = new Date(fechaVencimiento);
        
        // Creamos una copia para no modificar la fecha original al calcular
        const fechaVenceClonada = new Date(fechaVence);
        
        const seisMesesAntes = new Date(new Date(fechaVenceClonada).setMonth(fechaVenceClonada.getMonth() - 6));
        const tresMesesAntes = new Date(new Date(fechaVenceClonada).setMonth(fechaVenceClonada.getMonth() - 3));
        const unMesAntes = new Date(new Date(fechaVenceClonada).setMonth(fechaVenceClonada.getMonth() - 1));

        let message = null;

        if (hoy >= seisMesesAntes && hoy < tresMesesAntes) {
            message = `Tu CUD vence en menos de 6 meses. Es un buen momento para empezar a averiguar sobre la renovación.`;
        } else if (hoy >= tresMesesAntes && hoy < unMesAntes) {
            message = `Tu CUD vence en menos de 3 meses. Se recomienda iniciar el trámite de renovación.`;
        } else if (hoy >= unMesAntes && hoy <= fechaVence) {
            message = `¡Atención! Tu CUD vence en menos de un mes. ¡Recuerda iniciar el trámite!`;
        } else if (hoy > fechaVence) {
            message = `¡Urgente! Tu CUD ha vencido. Debes renovarlo lo antes posible.`;
        }

        setReminderMessage(message);

    }, [fechaVencimiento]);

    useEffect(() => {
        const fetchData = async () => {
            if (!db || !userId) {
                setIsLoading(false);
                return;
            }
            try {
                const cudDocRef = doc(db, `users/${userId}/privateData`, 'cud');
                const docSnap = await getDoc(cudDocRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setCudFrenteUrl(data.frenteUrl || null);
                    setCudDorsoUrl(data.dorsoUrl || null);
                    setFechaVencimiento(data.fechaVencimiento || '');
                }
            } catch (error) {
                console.error("Error al cargar datos del CUD:", error);
                toast.error("No se pudieron cargar los datos del CUD.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [db, userId]);

    const handleFileUpload = async (file, side) => {
        if (!file) return;
        setIsUploading(true);
        const storage = getStorage();
        const filePath = `users/${userId}/cud/${side}.jpg`;
        const storageRef = ref(storage, filePath);
        try {
            await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(storageRef);
            const cudDocRef = doc(db, `users/${userId}/privateData`, 'cud');
            await setDoc(cudDocRef, { [`${side}Url`]: downloadURL }, { merge: true });
            if (side === 'frente') setCudFrenteUrl(downloadURL);
            if (side === 'dorso') setCudDorsoUrl(downloadURL);
            toast.success(`¡Imagen del ${side} subida con éxito!`);
        } catch (error) {
            console.error("Error al subir archivo: ", error);
            toast.error("Hubo un error al subir la imagen.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDateSave = async () => {
        if (!fechaVencimiento) {
            toast.error("Por favor, selecciona una fecha.");
            return;
        }
        const cudDocRef = doc(db, `users/${userId}/privateData`, 'cud');
        try {
            await setDoc(cudDocRef, { fechaVencimiento }, { merge: true });
            toast.success("Fecha de vencimiento guardada.");
        } catch (error) {
            console.error("Error al guardar la fecha: ", error);
            toast.error("Hubo un error al guardar la fecha.");
        }
    };
    
    const ImageUploader = ({ side, imageUrl, onFileSelect }) => (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center flex flex-col items-center justify-center h-48 relative overflow-hidden">
            {imageUrl ? (<img src={imageUrl} alt={`CUD ${side}`} className="w-full h-full object-contain" />) : (<div className="text-gray-400"><UploadCloud size={40} className="mx-auto" /><p className="mt-2 text-sm font-semibold">Subir foto del {side}</p></div>)}
            <input type="file" accept="image/*" onChange={(e) => onFileSelect(e.target.files[0], side)} className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer" disabled={isUploading}/>
        </div>
    );

    if (isLoading) {
        return <div className="p-6 text-center">Cargando datos...</div>;
    }

    return (
        <div className="p-4 sm:p-6">
            {reminderMessage && (
                 <div className={`mb-6 p-4 rounded-r-lg flex gap-3 ${new Date() > new Date(fechaVencimiento) ? 'bg-red-50 border-l-4 border-red-400 text-red-800' : 'bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800'}`}>
                    <AlertTriangle className="w-8 h-8 flex-shrink-0" />
                    <div>
                        <h4 className="font-bold">Recordatorio de Renovación</h4>
                        <p className="text-sm mt-1">
                            {reminderMessage}
                        </p>
                    </div>
                </div>
            )}

            <Card>
                <h2 className="text-xl font-bold text-gray-800 mb-4">Mi CUD Digital</h2>
                {isUploading && <div className="text-center text-blue-600 font-semibold mb-4">Subiendo imagen...</div>}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <ImageUploader side="frente" imageUrl={cudFrenteUrl} onFileSelect={handleFileUpload} />
                    <ImageUploader side="dorso" imageUrl={cudDorsoUrl} onFileSelect={handleFileUpload} />
                </div>
                <div className="space-y-3 pt-4 border-t">
                     <h3 className="font-semibold text-gray-700">Fecha de Vencimiento</h3>
                     <div className="flex gap-2">
                        <input type="date" value={fechaVencimiento} onChange={(e) => setFechaVencimiento(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-gray-50/80 focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none"/>
                        <Button onClick={handleDateSave} className="!px-4"><CalendarIcon size={20}/> Guardar</Button>
                     </div>
                </div>
            </Card>

            <div className="mt-6 bg-green-50 border-l-4 border-green-400 text-green-800 p-4 rounded-r-lg flex gap-3">
                <ShieldCheck className="w-8 h-8 flex-shrink-0" />
                <div>
                    <h4 className="font-bold">Tu Privacidad es Importante</h4>
                    <p className="text-sm mt-1">Las imágenes y datos de tu CUD se guardan de forma segura y privada en tu cuenta. Nadie más puede ver esta información.</p>
                </div>
            </div>
        </div>
    );
};

export default MiCUD;