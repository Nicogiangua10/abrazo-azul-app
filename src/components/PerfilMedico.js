import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { User, Activity, AlertCircle, Heart, Phone, Save, Download, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { createRoot } from 'react-dom/client';
import Card from './Card';
import Button from './Button';

// --- PLANTILLA OCULTA PARA EL PDF ---
const PerfilMedicoExportable = ({ data }) => (
    <div style={{ position: 'absolute', left: '-9999px', top: 'auto', width: '210mm', padding: '40px', backgroundColor: 'white', fontFamily: 'sans-serif', color: '#333' }}>
        <div style={{ borderBottom: '2px solid #0f766e', paddingBottom: '10px', marginBottom: '20px', textAlign: 'center' }}>
            <h1 style={{ color: '#0f766e', fontSize: '28px', margin: '0' }}>Ficha Médica del Paciente</h1>
            <p style={{ color: '#666', margin: '5px 0 0 0' }}>Generado desde Abrazo Azul - {new Date().toLocaleDateString('es-ES')}</p>
        </div>
        
        <div style={{ marginBottom: '20px' }}>
            <h2 style={{ color: '#0f766e', fontSize: '18px', borderBottom: '1px solid #ccc', paddingBottom: '5px' }}>Datos Personales</h2>
            <p><strong>Nombre Completo:</strong> {data.nombreCompleto || 'No especificado'}</p>
            <p><strong>Fecha de Nacimiento:</strong> {data.fechaNacimiento || 'No especificada'}</p>
            <p><strong>Tipo de Sangre:</strong> {data.tipoSangre || 'No especificado'}</p>
        </div>

        <div style={{ marginBottom: '20px' }}>
            <h2 style={{ color: '#0f766e', fontSize: '18px', borderBottom: '1px solid #ccc', paddingBottom: '5px' }}>Información Clínica</h2>
            <p><strong>Diagnóstico Principal:</strong> {data.diagnostico || 'No especificado'}</p>
            <p><strong>Obra Social / Prepaga:</strong> {data.obraSocial || 'No especificada'} (Afiliado N°: {data.numeroAfiliado || 'N/A'})</p>
            <p><strong>Medicación Actual y Dosis:</strong> <br/>{data.medicacion || 'Ninguna'}</p>
            <p><strong>Alergias:</strong> <br/>{data.alergias || 'Ninguna conocida'}</p>
        </div>

        <div style={{ marginBottom: '20px' }}>
            <h2 style={{ color: '#0f766e', fontSize: '18px', borderBottom: '1px solid #ccc', paddingBottom: '5px' }}>Contacto de Emergencia</h2>
            <p><strong>Nombre:</strong> {data.contactoEmergenciaNombre || 'No especificado'}</p>
            <p><strong>Teléfono:</strong> {data.contactoEmergenciaTelefono || 'No especificado'}</p>
        </div>
    </div>
);

// --- COMPONENTE INPUT ---
const InputField = ({ label, name, type = "text", placeholder, icon, value, onChange }) => (
    <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
            {icon} {label}
        </label>
        {type === 'textarea' ? (
            <textarea name={name} value={value || ''} onChange={onChange} placeholder={placeholder} rows="2" className="w-full p-2 border border-gray-300 rounded-md bg-gray-50/80 focus:ring-2 focus:ring-teal-500 outline-none" />
        ) : (
            <input type={type} name={name} value={value || ''} onChange={onChange} placeholder={placeholder} className="w-full p-2 border border-gray-300 rounded-md bg-gray-50/80 focus:ring-2 focus:ring-teal-500 outline-none" />
        )}
    </div>
);

// --- COMPONENTE PRINCIPAL ---
const PerfilMedico = ({ db, userId }) => {
    const [profileData, setProfileData] = useState({
        nombreCompleto: '', fechaNacimiento: '', diagnostico: '', tipoSangre: '',
        obraSocial: '', numeroAfiliado: '', medicacion: '', alergias: '',
        contactoEmergenciaNombre: '', contactoEmergenciaTelefono: ''
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!db || !userId) return;
            try {
                const docRef = doc(db, `users/${userId}/privateData`, 'perfilMedico');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setProfileData(prev => ({ ...prev, ...docSnap.data() }));
                }
            } catch (error) {
                console.error("Error al cargar el perfil médico:", error);
                toast.error("No se pudieron cargar los datos.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, [db, userId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const docRef = doc(db, `users/${userId}/privateData`, 'perfilMedico');
            await setDoc(docRef, profileData, { merge: true });
            toast.success('¡Perfil médico guardado con éxito!');
        } catch (error) {
            console.error("Error al guardar:", error);
            toast.error("Hubo un error al guardar los datos.");
        } finally {
            setIsSaving(false);
        }
    };

    // FUNCIÓN UNIFICADA PARA DESCARGAR O COMPARTIR EL PDF
    const handlePDFAction = async (actionType) => {
        setIsExporting(true);
        toast.loading(actionType === 'share' ? 'Preparando archivo para compartir...' : 'Generando ficha médica...', { id: 'pdf-action' });

        const exportContainer = document.createElement('div');
        document.body.appendChild(exportContainer);
        const root = createRoot(exportContainer);
        
        try {
            root.render(<PerfilMedicoExportable data={profileData} />);
            await new Promise(resolve => setTimeout(resolve, 150)); 
            
            const canvas = await html2canvas(exportContainer.firstChild, { scale: 2, logging: false });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
            
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            const fileName = `Ficha_Medica_${profileData.nombreCompleto?.replace(/\s+/g, '_') || 'Paciente'}.pdf`;
            
            if (actionType === 'share') {
                const pdfBlob = pdf.output('blob');
                const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
                
                toast.dismiss('pdf-action'); // Quitamos el cartel de carga antes de abrir el menú del celular

                // Verifica si el dispositivo soporta compartir archivos nativamente
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        title: 'Ficha Médica - Abrazo Azul',
                        text: `Hola, te comparto la ficha médica actualizada de ${profileData.nombreCompleto || 'mi hijo/a'}.`,
                        files: [file]
                    });
                } else {
                    // Si el navegador de PC no lo soporta, lo descarga automáticamente
                    pdf.save(fileName);
                    toast.success('Tu navegador no soporta compartir directo. El archivo fue descargado.', { duration: 4000 });
                }
            } else {
                pdf.save(fileName);
                toast.success('¡PDF descargado con éxito!', { id: 'pdf-action' });
            }

        } catch (error) {
            console.error("Error al procesar el PDF:", error);
            toast.error("Ocurrió un error con el documento.", { id: 'pdf-action' });
        } finally {
            root.unmount();
            document.body.removeChild(exportContainer);
            setIsExporting(false);
        }
    };

    if (isLoading) return <div className="p-6 text-center text-gray-500">Cargando perfil médico...</div>;

    return (
        <div className="p-4 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-2">
                <div>
                    <h2 className="text-2xl font-bold text-teal-700">Perfil Médico</h2>
                    <p className="text-gray-500 text-sm mt-1">Información vital siempre a mano.</p>
                </div>
                
                {/* --- BOTONES DE ACCIÓN --- */}
                <div className="flex gap-2">
                    <Button 
                        onClick={() => handlePDFAction('download')} 
                        disabled={isExporting} 
                        className="!bg-white !text-teal-700 border border-teal-200 hover:!bg-teal-50 !px-3 !py-2 !text-sm whitespace-nowrap"
                        title="Descargar PDF"
                    >
                        {isExporting ? '...' : <Download size={18}/>}
                    </Button>
                    <Button 
                        onClick={() => handlePDFAction('share')} 
                        disabled={isExporting} 
                        className="!bg-teal-600 hover:!bg-teal-700 !px-4 !py-2 !text-sm whitespace-nowrap w-full sm:w-auto"
                    >
                        {isExporting ? 'Procesando...' : <><Share2 size={16}/> Compartir</>}
                    </Button>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
                <Card>
                    <h3 className="font-semibold text-gray-800 border-b pb-2 mb-4">Datos del Paciente</h3>
                    <InputField label="Nombre Completo" name="nombreCompleto" placeholder="Ej: Juan Pérez" icon={<User size={16} className="text-teal-500"/>} value={profileData.nombreCompleto} onChange={handleChange} />
                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="Fecha de Nacimiento" name="fechaNacimiento" type="date" icon={<User size={16} className="text-teal-500"/>} value={profileData.fechaNacimiento} onChange={handleChange} />
                        <InputField label="Tipo de Sangre" name="tipoSangre" placeholder="Ej: O+" icon={<Heart size={16} className="text-red-500"/>} value={profileData.tipoSangre} onChange={handleChange} />
                    </div>
                </Card>

                <Card>
                    <h3 className="font-semibold text-gray-800 border-b pb-2 mb-4">Información Clínica</h3>
                    <InputField label="Diagnóstico Principal" name="diagnostico" placeholder="Ej: TEA Nivel 1" icon={<Activity size={16} className="text-blue-500"/>} value={profileData.diagnostico} onChange={handleChange} />
                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="Obra Social / Prepaga" name="obraSocial" placeholder="Ej: OSDE" value={profileData.obraSocial} onChange={handleChange} />
                        <InputField label="N° de Afiliado" name="numeroAfiliado" placeholder="Ej: 12345678" value={profileData.numeroAfiliado} onChange={handleChange} />
                    </div>
                    <InputField label="Medicación Actual y Dosis" name="medicacion" type="textarea" placeholder="Ej: Risperidona 1mg c/12hs" icon={<AlertCircle size={16} className="text-amber-500"/>} value={profileData.medicacion} onChange={handleChange} />
                    <InputField label="Alergias" name="alergias" type="textarea" placeholder="Ej: Penicilina, Maní" icon={<AlertCircle size={16} className="text-red-500"/>} value={profileData.alergias} onChange={handleChange} />
                </Card>

                <Card>
                    <h3 className="font-semibold text-gray-800 border-b pb-2 mb-4">Contacto de Emergencia</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField label="Nombre del Contacto" name="contactoEmergenciaNombre" placeholder="Ej: María (Madre)" icon={<Phone size={16} className="text-green-500"/>} value={profileData.contactoEmergenciaNombre} onChange={handleChange} />
                        <InputField label="Teléfono" name="contactoEmergenciaTelefono" type="tel" placeholder="Ej: +54 9 11 1234 5678" value={profileData.contactoEmergenciaTelefono} onChange={handleChange} />
                    </div>
                </Card>

                <Button type="submit" className="w-full !bg-teal-600 hover:!bg-teal-700 py-3" disabled={isSaving}>
                    <Save size={20} /> {isSaving ? 'Guardando...' : 'Guardar Perfil Médico'}
                </Button>
            </form>
        </div>
    );
};

export default PerfilMedico;