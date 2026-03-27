import React, { useState } from 'react';
import { BookHeart, Users, LifeBuoy, ChevronDown, Landmark, Clock, Link2, Share2 } from 'lucide-react';
import Card from './Card';

const legislacionesData = [
    {
        category: 'Salud y Obras Sociales',
        icon: <Landmark size={20} className="text-azul-600" />,
        summary: 'La Ley 24.901 establece la cobertura del 100% de las prestaciones (terapias, medicamentos, transporte) por parte de Obras Sociales y Prepagas para personas con discapacidad.',
        officialLink: 'http://servicios.infoleg.gob.ar/infolegInternet/anexos/45000-49999/47899/norma.htm',
        shareText: 'Conoce tus derechos sobre la cobertura al 100% de salud (Ley 24.901) en Abrazo Azul.'
    },
    {
        category: 'Abordaje Integral de TEA',
        icon: <Landmark size={20} className="text-azul-600" />,
        summary: 'La Ley 27.043 declara de interés nacional el abordaje integral de TEA, garantizando el derecho a un diagnóstico temprano, tratamiento y acceso a la educación y salud.',
        officialLink: 'http://servicios.infoleg.gob.ar/infolegInternet/anexos/235000-239999/239949/norma.htm',
        shareText: 'Infórmate sobre la Ley Nacional de Autismo (27.043) en Abrazo Azul.'
    },
    {
        category: 'Certificado Único de Discapacidad (CUD)',
        icon: <Landmark size={20} className="text-azul-600" />,
        summary: 'El CUD es el documento gratuito que prueba la discapacidad en todo el país. Es la "llave" para acceder a los derechos y prestaciones de las leyes de salud, transporte y más.',
        officialLink: 'https://www.argentina.gob.ar/servicio/solicitar-el-certificado-unico-de-discapacidad-cud',
        shareText: '¿Qué es y para qué sirve el Certificado Único de Discapacidad (CUD)? Descúbrelo en Abrazo Azul.'
    },
    {
        category: 'Transporte Público',
        icon: <Landmark size={20} className="text-azul-600" />,
        summary: 'Las personas con CUD tienen derecho a viajar gratis en transportes públicos de jurisdicción nacional (corta, media y larga distancia), extensible a un acompañante si el CUD lo indica.',
        officialLink: 'https://www.argentina.gob.ar/servicio/gestionar-el-pase-de-transporte-publico-para-personas-con-discapacidad-y-o-trasplantadas',
        shareText: 'Conoce cómo funciona el pase libre en el transporte público para personas con CUD en Abrazo Azul.'
    }
];

const Herramientas = ({ setPage }) => {
    const [recursosOpen, setRecursosOpen] = useState(false);
    const [openLegislation, setOpenLegislation] = useState(null);

    const handleShare = async (title, text, url) => {
        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
            } catch (error) {
                console.error('Error al compartir:', error);
            }
        } else {
            navigator.clipboard.writeText(url);
            alert('¡Enlace copiado al portapapeles!');
        }
    };

    const ArticulosInformativos = () => (
        <div className="border-t border-gray-200/80">
            <div className="p-4 space-y-4 text-gray-700">
                <div className="border-b border-gray-100 pb-3">
                    <h4 className="font-semibold text-gray-800">Entendiendo las Crisis (Meltdowns)</h4>
                    <p className="text-sm mt-1">Una crisis o "meltdown" no es un berrinche intencional. Es una reacción intensa a una sobrecarga sensorial o emocional. La clave es identificar los detonantes y ofrecer un espacio seguro para calmarse.</p>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-800">La Importancia de los Horarios Visuales</h4>
                    <p className="text-sm mt-1">Los horarios visuales son una herramienta poderosa. Proporcionan estructura y previsibilidad, reduciendo la ansiedad. Usa pictogramas para representar cada actividad del día. Ayuda a tu hijo/a a entender qué va a pasar después.</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-4 sm:p-6">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-azul-700">Caja de Herramientas</h2>
                <p className="text-gray-600 mt-2">Recursos prácticos para el día a día.</p>
            </div>

            <div className="space-y-4">
                <button onClick={() => setPage('temporizador')} className="bg-white rounded-xl border border-gray-200/80 shadow-lg shadow-gray-200/40 p-4 w-full text-left transition-all duration-200 hover:border-azul-400 hover:bg-white flex items-center gap-4">
                    <div className="bg-azul-100 p-3 rounded-lg"><Clock className="w-6 h-6 text-azul-600" /></div>
                    <div><h4 className="font-semibold text-gray-800">Temporizador Visual</h4><p className="text-sm text-gray-500">Una ayuda visual para gestionar la espera.</p></div>
                </button>

                <button onClick={() => setPage('pictogramas')} className="bg-white rounded-xl border border-gray-200/80 shadow-lg shadow-gray-200/40 p-4 w-full text-left transition-all duration-200 hover:border-azul-400 hover:bg-white flex items-center gap-4"><div className="bg-azul-100 p-3 rounded-lg"><BookHeart className="w-6 h-6 text-azul-600" /></div><div><h4 className="font-semibold text-gray-800">Pictogramas ARASAAC</h4><p className="text-sm text-gray-500">Buscador de pictogramas para la comunicación.</p></div></button>
                <button onClick={() => setPage('directorio')} className="bg-white rounded-xl border border-gray-200/80 shadow-lg shadow-gray-200/40 p-4 w-full text-left transition-all duration-200 hover:border-azul-400 hover:bg-white flex items-center gap-4"><div className="bg-azul-100 p-3 rounded-lg"><Users className="w-6 h-6 text-azul-600" /></div><div><h4 className="font-semibold text-gray-800">Directorio Profesional</h4><p className="text-sm text-gray-500">Encuentra especialistas y centros de apoyo.</p></div></button>
                
                <Card className="!p-0 overflow-hidden">
                    <button onClick={() => setRecursosOpen(!recursosOpen)} className="w-full flex justify-between items-center p-4 text-left">
                        <div className="flex items-center gap-4"><div className="bg-azul-100 p-3 rounded-lg"><LifeBuoy className="w-6 h-6 text-azul-600" /></div><div><h4 className="font-semibold text-gray-800">Artículos y Guías</h4><p className="text-sm text-gray-500">Información útil y consejos prácticos.</p></div></div>
                        <ChevronDown className={`transform transition-transform duration-300 ${recursosOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {recursosOpen && <ArticulosInformativos />}
                </Card>
            
                <div className="pt-4">
                     <h3 className="text-lg font-semibold text-gray-700 mb-2 px-1">Leyes y Derechos</h3>
                    <div className="rounded-lg border border-gray-200/80 overflow-hidden bg-white shadow-lg shadow-gray-200/40">
                        {legislacionesData.map((item, index) => (
                            <div key={item.category} className="border-b border-gray-200/80 last:border-b-0">
                                <button onClick={() => setOpenLegislation(openLegislation === index ? null : index)} className="w-full flex justify-between items-center p-4 text-left font-semibold text-gray-700 bg-gray-50/50 hover:bg-gray-100">
                                    <span className="flex-1 pr-4">{item.category}</span>
                                    <ChevronDown className={`transform transition-transform duration-300 ${openLegislation === index ? 'rotate-180' : ''}`} />
                                </button>
                                {openLegislation === index && (
                                    <div className="p-4 bg-white text-gray-700 space-y-4">
                                        <p className="text-sm">{item.summary}</p>
                                        <div className="flex flex-col sm:flex-row gap-2">
                                            <a href={item.officialLink} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-azul-600 bg-azul-100 hover:bg-azul-200 rounded-lg transition-colors"><Link2 size={16} /> Ver Ley Completa</a>
                                            <button onClick={() => handleShare(item.category, item.shareText, item.officialLink)} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"><Share2 size={16} /> Compartir</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Herramientas;