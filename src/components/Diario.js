import React, { useState, useEffect, useMemo } from 'react';
import { collection, query, onSnapshot, addDoc } from 'firebase/firestore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Star, Plus, Download, Activity, History, PieChart } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from './Card';
import Button from './Button';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { createRoot } from 'react-dom/client';

// --- Sub-componente Esqueleto (sin cambios) ---
const SkeletonHistoryItem = () => (
    <div className="p-3 rounded-lg bg-white border border-gray-200 animate-pulse">
        <div className="flex justify-between items-center"><div className="h-4 bg-slate-200 rounded w-3/4"></div><div className="h-3 bg-slate-200 rounded w-10"></div></div>
        <div className="flex justify-between items-center mt-3"><div className="h-5 bg-slate-200 rounded w-24"></div><div className="h-4 bg-slate-200 rounded w-20"></div></div>
    </div>
);

// --- Sub-componentes de Vistas (RegistrarView, EstadisticasView - sin cambios) ---
const RegistrarView = ({ newEntry, categorias, handleSubmit, handleInputChange, handleRatingChange, isSaving }) => (
    <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label><select name="categoria" value={newEntry.categoria} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md bg-gray-50/80 focus:ring-2 focus:ring-blue-500 outline-none">{categorias.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}</select></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Intensidad</label><div className="flex items-center space-x-1">{[1, 2, 3, 4, 5].map(star => (<button key={star} type="button" onClick={() => handleRatingChange(star)}><Star className={`w-8 h-8 transition-colors ${star <= newEntry.intensidad ? 'text-amber-400' : 'text-gray-300'}`} fill={star <= newEntry.intensidad ? 'currentColor' : 'none'} /></button>))}</div></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Notas (Opcional)</label><textarea name="notas" value={newEntry.notas} onChange={handleInputChange} rows="4" className="w-full p-2 border border-gray-300 rounded-md bg-gray-50/80 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="¿Qué sucedió? ¿Cuál fue el detonante? ¿Cómo reaccionó?"></textarea></div>
        <Button type="submit" className="w-full" disabled={isSaving}>{isSaving ? 'Guardando...' : <><Plus size={20}/> Guardar Registro</>}</Button>
    </form>
);
const EstadisticasView = ({ loading, entries, categorias }) => {
    const chartData = useMemo(() => {
        const data = categorias.map(cat => ({ name: cat.name, Cantidad: 0, fill: cat.colorHex }));
        entries.forEach(entry => {
            const category = data.find(d => d.name === entry.categoria);
            if (category) category.Cantidad++;
        });
        return data.filter(d => d.Cantidad > 0);
    }, [entries, categorias]);
    if (loading) return <p className="text-center text-gray-500">Cargando datos...</p>;
    return entries.length === 0 ? (<div className="text-center py-10 text-gray-500"><PieChart className="mx-auto h-12 w-12" /><p className="mt-2">Aún no hay registros para mostrar estadísticas.</p><p className="text-sm">¡Comienza añadiendo una entrada en la pestaña "Registrar"!</p></div>) : (<div className="w-full h-64"><ResponsiveContainer><BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={100} fontSize={12} /><Tooltip cursor={{fill: 'rgba(230, 230, 230, 0.5)'}}/><Bar dataKey="Cantidad" barSize={20} /></BarChart></ResponsiveContainer></div>);
};

// --- Sub-componente HistorialView (MODIFICADO) ---
const HistorialView = ({ loading, entries, categorias, handleExportPDF, isExporting }) => {
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-700">Registros Anteriores</h3>
                <Button onClick={handleExportPDF} disabled={isExporting || entries.length === 0} className="!px-4 !py-2 !text-sm">
                    {isExporting ? 'Exportando...' : <><Download size={16}/> Exportar a PDF</>}
                </Button>
            </div>
            {loading ? (
                <div className="space-y-3"><SkeletonHistoryItem /><SkeletonHistoryItem /><SkeletonHistoryItem /></div>
            ) : entries.length === 0 ? (
                <div className="text-center py-10 text-gray-500"><History className="mx-auto h-12 w-12" /><p className="mt-2">Tu historial está vacío.</p></div>
            ) : (
                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                    {entries.map(entry => {
                        const categoriaInfo = categorias.find(c => c.name === entry.categoria);
                        return (
                            <div key={entry.id} className="p-3 rounded-lg bg-white border border-l-4" style={{ borderLeftColor: categoriaInfo?.colorHex || '#ccc' }}>
                                <div className="flex justify-between items-start"><p className="text-gray-700 text-sm">{entry.notas || "Sin notas."}</p><span className="text-xs text-gray-500 flex-shrink-0 ml-2 text-right">{entry.fecha.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}</span></div>
                                <div className="flex items-center justify-between mt-2"><span className={`px-2 py-0.5 text-xs font-semibold text-white rounded-full ${categoriaInfo?.color || 'bg-gray-400'}`}>{entry.categoria}</span><div className="flex items-center">{[...Array(5)].map((_, i) => (<Star key={i} size={14} className={i < entry.intensidad ? 'text-amber-400' : 'text-gray-300'} fill="currentColor" />))}</div></div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

// --- Componente para la Exportación (RESTAURADO) ---
const DiarioExportable = ({ entries, categorias }) => (
    <div style={{ position: 'absolute', left: '-9999px', top: 'auto', width: '210mm' }}>
        <div className="p-8 bg-white">
            <h1 className="text-3xl font-bold text-center mb-2 text-blue-700">Reporte de Diario - Abrazo Azul</h1>
            <p className="text-center text-gray-500 mb-8">Fecha de generación: {new Date().toLocaleDateString('es-ES')}</p>
            <div className="space-y-4">
                {entries.map(entry => {
                    const categoriaInfo = categorias.find(c => c.name === entry.categoria) || { color: 'bg-gray-400' };
                    return (
                        <div key={entry.id} className="p-4 rounded-lg border border-gray-300 break-inside-avoid">
                            <div className="flex justify-between items-start mb-2"><span className={`px-3 py-1 text-sm font-semibold text-white rounded-full ${categoriaInfo.color}`}>{entry.categoria}</span><span className="text-sm text-gray-600 font-medium">{entry.fecha.toLocaleString('es-ES')}</span></div>
                            <div className="flex items-center mb-3"><span className="font-semibold mr-2">Intensidad:</span><div className="flex items-center">{[...Array(5)].map((_, i) => (<Star key={i} size={18} className={i < entry.intensidad ? 'text-yellow-400' : 'text-gray-300'} fill={i < entry.intensidad ? 'currentColor' : 'none'} />))}</div></div>
                            <p className="text-gray-800 bg-gray-50 p-3 rounded-md">{entry.notas}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    </div>
);


// --- Componente Principal del Diario ---
const Diario = ({ db, userId, appId }) => {
    const [entries, setEntries] = useState([]);
    const [newEntry, setNewEntry] = useState({ categoria: 'Neutro', intensidad: 3, notas: '' });
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isExporting, setIsExporting] = useState(false); // <-- Estado restaurado
    const [activeTab, setActiveTab] = useState('registrar');
    
    const categorias = useMemo(() => [
        { name: 'Logro Positivo', color: 'bg-green-500', colorHex: '#22c55e' },
        { name: 'Conducta Desafiante', color: 'bg-yellow-500', colorHex: '#eab308' },
        { name: 'Crisis', color: 'bg-red-500', colorHex: '#ef4444' },
        { name: 'Interacción Social', color: 'bg-blue-500', colorHex: '#3b82f6' },
        { name: 'Control de Esfínteres', color: 'bg-purple-500', colorHex: '#8b5cf6' },
        { name: 'Neutro', color: 'bg-gray-500', colorHex: '#6b7280' }
    ], []);

    useEffect(() => {
        if (!db || !userId) return;
        setLoading(true);
        const q = query(collection(db, `artifacts/${appId}/users/${userId}/diaryEntries`));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const fetchedEntries = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data(), fecha: doc.data().fecha.toDate() })).sort((a, b) => b.fecha - a.fecha);
            setEntries(fetchedEntries);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [db, userId, appId]);

    // Lógica para exportar a PDF (RESTAURADA)
    const handleExportPDF = async () => {
        if (entries.length === 0) {
            toast.error("No hay registros para exportar.");
            return;
        }
        setIsExporting(true);
        toast.loading('Generando PDF...', { id: 'pdf-export' });

        const exportContainer = document.createElement('div');
        document.body.appendChild(exportContainer);
        const root = createRoot(exportContainer);
        
        try {
            root.render(<DiarioExportable entries={[...entries].reverse()} categorias={categorias} />); // Se revierte para orden cronológico
            await new Promise(resolve => setTimeout(resolve, 50));
            
            const canvas = await html2canvas(exportContainer.firstChild, { scale: 2, logging: false, useCORS: true });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
            const pageHeight = pdf.internal.pageSize.getHeight();
            const imgHeight = canvas.height * pdf.internal.pageSize.getWidth() / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;
            pdf.addImage(imgData, 'PNG', 0, position, pdf.internal.pageSize.getWidth(), imgHeight);
            heightLeft -= pageHeight;
            while (heightLeft > 0) {
                position = -heightLeft;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdf.internal.pageSize.getWidth(), imgHeight);
                heightLeft -= pageHeight;
            }
            pdf.save('Diario-Abrazo-Azul.pdf');
            toast.success('¡PDF generado con éxito!', { id: 'pdf-export' });
        } catch (error) {
            console.error("Error al exportar a PDF:", error);
            toast.error("Ocurrió un error al generar el PDF.", { id: 'pdf-export' });
        } finally {
            root.unmount();
            document.body.removeChild(exportContainer);
            setIsExporting(false);
        }
    };

    const handleInputChange = (e) => { const { name, value } = e.target; setNewEntry(prev => ({ ...prev, [name]: value })); };
    const handleRatingChange = (newRating) => { setNewEntry(prev => ({...prev, intensidad: newRating})); };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!db || !userId) { toast.error("Error de conexión. Revisa tu internet."); return; }
        setIsSaving(true);
        try {
            await addDoc(collection(db, `artifacts/${appId}/users/${userId}/diaryEntries`), { ...newEntry, fecha: new Date() });
            setNewEntry({ categoria: 'Neutro', intensidad: 3, notas: '' });
            toast.success('¡Registro guardado!');
        } catch (error) { console.error("Error al añadir entrada:", error); toast.error("Hubo un error al guardar el registro."); } finally { setIsSaving(false); }
    };
    
    const TabButton = ({ id, icon, label }) => {
        const isActive = activeTab === id;
        return (<button onClick={() => setActiveTab(id)} className={`flex-1 flex items-center justify-center gap-2 p-3 text-sm font-semibold transition-colors ${isActive ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}>
            {icon} {label}
        </button>);
    };

    return (
        <div className="p-4 sm:p-6">
            <Card>
                <div className="mb-4 flex border-b border-gray-200">
                    <TabButton id="registrar" icon={<Activity />} label="Registrar" />
                    <TabButton id="estadisticas" icon={<PieChart />} label="Estadísticas" />
                    <TabButton id="historial" icon={<History />} label="Historial" />
                </div>
                <div className="py-2">
                    {activeTab === 'registrar' && <RegistrarView newEntry={newEntry} categorias={categorias} handleSubmit={handleSubmit} handleInputChange={handleInputChange} handleRatingChange={handleRatingChange} isSaving={isSaving} />}
                    {activeTab === 'estadisticas' && <EstadisticasView loading={loading} entries={entries} categorias={categorias} />}
                    {activeTab === 'historial' && <HistorialView loading={loading} entries={entries} categorias={categorias} handleExportPDF={handleExportPDF} isExporting={isExporting} />}
                </div>
            </Card>
        </div>
    );
};

export default Diario;