import React, { useState, useCallback } from 'react';
import { ChevronDown, Loader2, Search, X, Clock } from 'lucide-react';

// --- CAMBIO 3: Añadimos la nueva categoría "El Tiempo" ---
const pictogramCategories = [
    { 
        category: 'El Tiempo', 
        keywords: [
            {n:'Esperar', k:'esperar'}, 
            {n:'Ahora', k:'ahora'}, 
            {n:'Después', k:'después'}, 
            {n:'Hoy no', k:'hoy no'}, 
            {n:'5 Minutos', k:'cinco minutos'}, 
            {n:'10 Minutos', k:'diez minutos'}, 
            {n:'30 Minutos', k:'media hora'}, 
            {n:'1 Hora', k:'hora'}
        ] 
    },
    { category: 'Rutina de Higiene Personal', keywords: [{n:'Levantarse', k:'levantarse'}, {n:'Ducharse', k:'ducha'}, {n:'Lavarse manos', k:'lavar manos'}, {n:'Cepillarse dientes', k:'lavar dientes'}, {n:'Ir al baño', k:'baño'}, {n:'Usar papel', k:'papel higiénico'}, {n:'Desodorante', k:'desodorante'}, {n:'Lavarse la cara', k:'lavar cara'}, {n:'Secarse', k:'secar'}, {n:'Peinarse', k:'peinarse'}, {n:'Vestirse', k:'vestirse'}] },
    { category: 'Rutina de Alimentación', keywords: [{n:'Desayunar', k:'desayunar'}, {n:'Almorzar', k:'almorzar'}, {n:'Merendar', k:'merendar'}, {n:'Cenar', k:'cenar'}, {n:'Beber', k:'beber'}, {n:'Comer fruta', k:'fruta'}, {n:'Postre', k:'postre'}, {n:'Poner la mesa', k:'poner la mesa'}, {n:'Lavarse antes de comer', k:'lavarse'}] },
    { category: 'Rutina Escolar', keywords: [{n:'Preparar mochila', k:'mochila'}, {n:'Ir al colegio', k:'ir al colegio'}, {n:'Llegar al colegio', k:'colegio'}, {n:'Clase / estudiar', k:'estudiar'}, {n:'Hacer la tarea', k:'deberes'}, {n:'Escribir', k:'escribir'}, {n:'Leer', k:'leer'}, {n:'Actividad artística', k:'pintar'}, {n:'Recreo / jugar', k:'jugar'}, {n:'Educación física', k:'deporte'}, {n:'Volver a casa', k:'autobús'}] },
    { category: 'Estados Emocionales', keywords: [{n:'Feliz', k:'feliz'}, {n:'Enojado', k:'enfadado'}, {n:'Triste', k:'triste'}, {n:'Miedo', k:'miedo'}, {n:'Tranquilo', k:'tranquilo'}, {n:'Abrazo', k:'abrazo'}, {n:'Frustrado', k:'frustrado'}, {n:'Molesto', k:'molesto'}] },
];

const PictoModal = ({ picto, onClose }) => {
    // ... (Componente sin cambios)
    if (!picto) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white rounded-2xl p-8 flex flex-col items-center text-center max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
                <img src={picto.url} alt={picto.name} className="w-64 h-64 object-contain mb-4" />
                <h2 className="text-3xl font-bold text-gray-800">{picto.name}</h2>
            </div>
        </div>
    );
};

const AccordionItem = ({ category, pictos, isLoading, onClick, isOpen, onPictoClick }) => (
    // ... (Componente sin cambios)
    <div className="border-b border-gray-200">
        <button onClick={onClick} className="w-full flex justify-between items-center p-4 text-left font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100">
            <span>{category}</span>
            <ChevronDown className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {isOpen && (
            <div className="p-4 bg-white">
                {isLoading ? (
                    <div className="flex justify-center items-center h-24">
                        <Loader2 className="animate-spin text-azul-500" size={32} />
                    </div>
                ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                        {pictos.map((picto) => (
                            <div key={picto.id || picto.name} className="flex flex-col items-center justify-center cursor-pointer transform hover:scale-105 transition-transform" onClick={() => onPictoClick(picto)}>
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg flex items-center justify-center bg-gray-100 border">
                                    <img src={picto.url} alt={picto.name} className="w-full h-full object-contain p-2" onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/100x100/CCCCCC/FFFFFF?text=Error'; }}/>
                                </div>
                                <p className="font-semibold text-gray-700 text-center text-xs sm:text-sm mt-2">{picto.name}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}
    </div>
);

const Pictogramas = () => {
    // --- CAMBIO 2: Las categorías ahora inician cerradas (null) ---
    const [openAccordion, setOpenAccordion] = useState(null);
    const [selectedPicto, setSelectedPicto] = useState(null);
    const [pictogramData, setPictogramData] = useState({});
    const [loadingCategories, setLoadingCategories] = useState({});
    
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [noResults, setNoResults] = useState(false);

    const fetchPictosForCategory = useCallback(async (category, keywords) => {
        if (pictogramData[category]) return;
        setLoadingCategories(prev => ({ ...prev, [category]: true }));
        try {
            const pictoPromises = keywords.map(async (kw) => {
                const response = await fetch(`https://api.arasaac.org/api/pictograms/es/bestsearch/${encodeURIComponent(kw.k)}`);
                if (!response.ok) return null;
                const data = await response.json();
                if (data.length > 0) {
                    const pictoId = data[0]._id;
                    return { id: pictoId, name: kw.n, url: `https://api.arasaac.org/api/pictograms/${pictoId}` };
                }
                return null;
            });
            const resolvedPictos = (await Promise.all(pictoPromises)).filter(p => p !== null);
            setPictogramData(prev => ({ ...prev, [category]: resolvedPictos }));
        } catch (error) {
            console.error("Error fetching pictograms for category:", category, error);
        } finally {
            setLoadingCategories(prev => ({ ...prev, [category]: false }));
        }
    }, [pictogramData]);

    const handleSearch = async () => {
        // ... (Función sin cambios)
        if (!searchTerm.trim()) { setSearchResults([]); setNoResults(false); return; }
        setIsSearching(true);
        setNoResults(false);
        try {
            const response = await fetch(`https://api.arasaac.org/api/pictograms/es/search/${encodeURIComponent(searchTerm.trim())}`);
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            if (data.length > 0) {
                const results = data.map(picto => ({
                    id: picto._id,
                    name: picto.keywords[0]?.keyword || searchTerm,
                    url: `https://api.arasaac.org/api/pictograms/${picto._id}`
                }));
                setSearchResults(results);
            } else {
                setSearchResults([]);
                setNoResults(true);
            }
        } catch (error) {
            console.error("Error fetching search results:", error);
            setSearchResults([]);
            setNoResults(true);
        } finally {
            setIsSearching(false);
        }
    };

    const clearSearch = () => {
        setSearchTerm('');
        setSearchResults([]);
        setNoResults(false);
    };

    const handleAccordionClick = (category) => {
        const newOpenCategory = openAccordion === category ? null : category;
        setOpenAccordion(newOpenCategory);
        if (newOpenCategory && !pictogramData[newOpenCategory]) {
            const categoryData = pictogramCategories.find(c => c.category === newOpenCategory);
            if (categoryData) {
                fetchPictosForCategory(categoryData.category, categoryData.keywords);
            }
        }
    };
    
    // Este useEffect que abría la primera categoría por defecto se ha eliminado.

    return (
        <>
            <div className="p-4 sm:p-6">
                {/* --- CAMBIO 1: Texto explicativo añadido --- */}
                <div className="bg-azul-50 border-l-4 border-azul-400 text-azul-800 p-4 rounded-r-lg mb-6">
                    <h4 className="font-bold">¿Qué son los pictogramas?</h4>
                    <p className="text-sm mt-1">Son representaciones visuales que ayudan a comprender, estructurar información y facilitar la comunicación. Úsalos para anticipar rutinas, señalar objetos o expresar necesidades de forma clara y directa.</p>
                </div>

                <div className="mb-6">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            placeholder="Buscar pictograma (ej: pelota, comer...)"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-azul-500 focus:outline-none"
                        />
                        <button onClick={handleSearch} className="p-3 bg-azul-500 text-white rounded-lg hover:bg-azul-600 flex-shrink-0">
                            <Search />
                        </button>
                    </div>
                </div>

                {searchTerm.trim() === '' ? (
                    <>
                        <div className="rounded-lg border border-gray-200 overflow-hidden">
                            {pictogramCategories.map(group => (
                                <AccordionItem
                                    key={group.category}
                                    category={group.category}
                                    pictos={pictogramData[group.category] || []}
                                    isLoading={loadingCategories[group.category]}
                                    isOpen={openAccordion === group.category}
                                    onClick={() => handleAccordionClick(group.category)}
                                    onPictoClick={setSelectedPicto}
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                             <h2 className="text-lg font-semibold text-gray-800">Resultados para "{searchTerm}"</h2>
                             <button onClick={clearSearch} className="text-sm text-azul-600 hover:underline flex items-center gap-1">
                                <X size={16}/> Limpiar
                             </button>
                        </div>
                       
                        {isSearching ? (
                            <div className="flex justify-center items-center h-24"><Loader2 className="animate-spin text-azul-500" size={32} /></div>
                        ) : noResults ? (
                            <p className="text-center text-gray-500 py-8">No se encontraron pictogramas para "{searchTerm}".</p>
                        ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                                {searchResults.map((picto) => (
                                    <div key={picto.id} className="flex flex-col items-center justify-center cursor-pointer transform hover:scale-105 transition-transform" onClick={() => setSelectedPicto(picto)}>
                                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg flex items-center justify-center bg-gray-100 border">
                                            <img src={picto.url} alt={picto.name} className="w-full h-full object-contain p-2" onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/100x100/CCCCCC/FFFFFF?text=Error'; }}/>
                                        </div>
                                        <p className="font-semibold text-gray-700 text-center text-xs sm:text-sm mt-2">{picto.name}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
            <PictoModal picto={selectedPicto} onClose={() => setSelectedPicto(null)} />
        </>
    );
};

export default Pictogramas;