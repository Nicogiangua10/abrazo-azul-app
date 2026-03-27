import React from 'react';
import { FileText, BadgeInfo, GraduationCap, ArrowRight, Landmark, HeartPulse } from 'lucide-react';
import Card from './Card';

// Sub-componente para cada ítem de la lista de recursos, para mantener el código limpio.
const ResourceItem = ({ icon, title, description, href = "#" }) => (
    <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block p-4 rounded-lg bg-white border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
    >
        <div className="flex items-start gap-4">
            <div className="flex-shrink-0 text-blue-600 mt-1">
                {icon}
            </div>
            <div className="flex-1">
                <h3 className="font-semibold text-gray-800 group-hover:text-blue-700">{title}</h3>
                <p className="text-sm text-gray-600 mt-1">{description}</p>
            </div>
            <div className="flex-shrink-0 text-gray-400 group-hover:text-blue-600 transition-transform duration-200 group-hover:translate-x-1">
                <ArrowRight size={20} />
            </div>
        </div>
    </a>
);


const Recursos = () => {
    const resourceList = [
        {
            icon: <FileText />,
            title: 'Ley Nacional de Autismo 27.043',
            description: 'Conoce el marco normativo que garantiza el abordaje integral e interdisciplinario.',
            href: 'http://servicios.infoleg.gob.ar/infolegInternet/anexos/240000-244999/240423/norma.htm'
        },
        {
            icon: <BadgeInfo />,
            title: 'Guía sobre el Certificado Único de Discapacidad (CUD)',
            description: 'Pasos, beneficios y documentación necesaria para obtener el CUD en Argentina.',
            href: 'https://www.argentina.gob.ar/servicio/como-obtener-el-certificado-unico-de-discapacidad-cud' 
        },
        {
            icon: <GraduationCap />,
            title: 'Derechos en la Educación Inclusiva',
            description: 'Documentos y recursos sobre la inclusión en el ámbito educativo.',
            href: 'https://www.argentina.gob.ar/educacion/educacion-inclusiva-iniciativas-y-programas/documentos-y-recursos-educativos'
        },
        // --- NUEVOS RECURSOS ---
        {
            icon: <Landmark />,
            title: 'Pensión No Contributiva por Invalidez',
            description: 'Información oficial de ANDIS para solicitar el apoyo económico del Estado.',
            href: 'https://www.argentina.gob.ar/andis/solicitar-una-pension-no-contributiva'
        },
        {
            icon: <HeartPulse />,
            title: 'Acceso a Obra Social (Monotributo Social)',
            description: 'Guía de AFIP para inscribirse y garantizar la cobertura de salud para el grupo familiar.',
            href: 'https://www.afip.gob.ar/monotributo/ayuda/obra-social.asp'
        }
    ];

    return (
        <div className="p-4 sm:p-6">
            <Card>
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Centro de Información y Apoyo</h2>
                    <p className="text-gray-500 mt-2">Recursos, guías y legislación vigente para acompañarte.</p>
                </div>

                <div className="space-y-4">
                    {resourceList.map((item, index) => (
                        <ResourceItem 
                            key={index}
                            icon={item.icon}
                            title={item.title}
                            description={item.description}
                            href={item.href}
                        />
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default Recursos;