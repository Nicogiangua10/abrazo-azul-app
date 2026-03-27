import React, { useState, useEffect, useMemo } from 'react';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { format, isSameDay, addWeeks, addMonths, startOfMonth, endOfMonth, isWithinInterval, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { Plus, Trash2, Calendar as CalendarIcon, Repeat, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import Card from './Card';
import Button from './Button';

const DeleteConfirmationModal = ({ eventTitle, onDeleteSingle, onDeleteFuture, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-sm mx-4">
            <h3 className="text-lg font-bold text-gray-800">Borrar evento recurrente</h3>
            <p className="text-gray-600 my-4">El evento <span className="font-semibold">"{eventTitle}"</span> es un evento que se repite.</p>
            <div className="space-y-3">
                <Button onClick={onDeleteSingle} className="w-full !bg-yellow-500 hover:!bg-yellow-600">Borrar solo esta vez</Button>
                <Button onClick={onDeleteFuture} className="w-full !bg-red-500 hover:!bg-red-600">Borrar este y todos los futuros</Button>
                <Button onClick={onClose} className="w-full !bg-gray-500 hover:!bg-gray-600">Cancelar</Button>
            </div>
        </div>
    </div>
);

const EventModal = ({ isOpen, onClose, onSave, selectedDate }) => {
    const [newEvent, setNewEvent] = useState({ title: '', time: '10:00', repetition: 'none' });

    useEffect(() => {
        if (isOpen) {
            setNewEvent({ title: '', time: '10:00', repetition: 'none' });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newEvent.title.trim()) {
            toast.error("Por favor, escribe un nombre para el evento.");
            return;
        }
        onSave(newEvent);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-800">Añadir evento para el {format(selectedDate, 'd MMMM', { locale: es })}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-200"><X size={20}/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del evento</label>
                        <input type="text" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} placeholder="Ej: Terapia Ocupacional" className="w-full p-2 border rounded-md bg-gray-50/80 focus:ring-2 focus:ring-blue-500 outline-none"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hora</label>
                        <input type="time" value={newEvent.time} onChange={e => setNewEvent({...newEvent, time: e.target.value})} className="w-full p-2 border rounded-md bg-gray-50/80 focus:ring-2 focus:ring-blue-500 outline-none"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Repetir</label>
                        <select value={newEvent.repetition} onChange={e => setNewEvent({...newEvent, repetition: e.target.value})} className="w-full p-2 border rounded-md bg-gray-50/80 focus:ring-2 focus:ring-blue-500 outline-none">
                            <option value="none">No repetir</option>
                            <option value="weekly">Cada semana</option>
                            <option value="monthly">Cada mes</option>
                        </select>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <Button type="submit" className="w-full"><Plus size={20}/> Guardar</Button>
                        <Button onClick={onClose} type="button" className="w-full !bg-gray-500 hover:!bg-gray-600">Cancelar</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Agenda = ({ db, userId, appId }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [activeMonth, setActiveMonth] = useState(new Date());
    const [deletingEvent, setDeletingEvent] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (!db || !userId) return;
        const q = query(collection(db, `artifacts/${appId}/users/${userId}/events`));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setEvents(snapshot.docs.map(d => ({ id: d.id, ...d.data(), date: new Date(d.data().date) })));
            setLoading(false);
        });
        return () => unsubscribe();
    }, [db, userId, appId]);

    const allVisibleEvents = useMemo(() => {
        const generatedEvents = [];
        const monthInterval = { start: startOfMonth(activeMonth), end: endOfMonth(activeMonth) };

        events.forEach(event => {
            if (isWithinInterval(event.date, monthInterval)) {
                generatedEvents.push(event);
            }

            if (event.repetition) {
                let currentDate = event.date;
                const endDate = event.endDate ? new Date(event.endDate) : null;
                const exceptions = event.exceptionDates?.map(d => format(new Date(d), 'yyyy-MM-dd')) || [];
                let nextDateFunc = event.repetition === 'weekly' ? addWeeks : addMonths;
                let nextDate = nextDateFunc(currentDate, 1);
                
                while (nextDate <= monthInterval.end) {
                    if (endDate && nextDate >= endDate) break;
                    if (!exceptions.includes(format(nextDate, 'yyyy-MM-dd'))) {
                        generatedEvents.push({ ...event, date: new Date(nextDate), isRecurringInstance: true });
                    }
                    nextDate = nextDateFunc(nextDate, 1);
                }
            }
        });
        return generatedEvents.filter(e => isWithinInterval(e.date, monthInterval));
    }, [events, activeMonth]);

    const eventDates = useMemo(() => new Set(allVisibleEvents.map(event => format(event.date, 'yyyy-MM-dd'))), [allVisibleEvents]);

    const handleAddEvent = async (newEventData) => {
        try {
            const [hours, minutes] = newEventData.time.split(':');
            const eventDate = new Date(selectedDate);
            eventDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

            const eventToSave = { 
                title: newEventData.title, 
                date: eventDate.toISOString(), 
                repetition: newEventData.repetition 
            };
            if (eventToSave.repetition === 'none') delete eventToSave.repetition;

            await addDoc(collection(db, `artifacts/${appId}/users/${userId}/events`), eventToSave);
            setIsModalOpen(false);
            toast.success('¡Evento añadido a la agenda!');
        } catch (error) {
            console.error("Error al guardar el evento:", error);
            toast.error("No se pudo guardar el evento.");
        }
    };
    
    const handleDeleteEvent = (eventToDelete) => {
        if (eventToDelete.repetition || eventToDelete.isRecurringInstance) {
            setDeletingEvent(eventToDelete);
        } else {
            if (window.confirm(`¿Estás seguro de que quieres borrar el evento "${eventToDelete.title}"?`)) {
                const eventRef = doc(db, `artifacts/${appId}/users/${userId}/events`, eventToDelete.id);
                deleteDoc(eventRef).then(() => {
                    toast.success('Evento borrado.');
                }).catch(() => {
                    toast.error('No se pudo borrar el evento.');
                });
            }
        }
    };

    const handleDeleteSingleInstance = async () => {
        if (!deletingEvent) return;
        const eventRef = doc(db, `artifacts/${appId}/users/${userId}/events`, deletingEvent.id);
        try {
            await updateDoc(eventRef, {
                exceptionDates: arrayUnion(startOfDay(deletingEvent.date).toISOString())
            });
            toast.success('Ocurrencia del evento borrada.');
        } catch (error) {
            toast.error('No se pudo borrar la ocurrencia.');
        } finally {
            setDeletingEvent(null);
        }
    };

    const handleDeleteFutureInstances = async () => {
        if (!deletingEvent) return;
        const eventRef = doc(db, `artifacts/${appId}/users/${userId}/events`, deletingEvent.id);
        try {
            await updateDoc(eventRef, {
                endDate: startOfDay(deletingEvent.date).toISOString()
            });
            toast.success('Eventos futuros borrados.');
        } catch (error) {
            toast.error('No se pudieron borrar los eventos.');
        } finally {
            setDeletingEvent(null);
        }
    };

    const eventsForSelectedDay = allVisibleEvents
        .filter(event => isSameDay(event.date, selectedDate))
        .sort((a, b) => a.date - b.date);

    return (
        <div className="p-4 sm:p-6">
            {deletingEvent && (<DeleteConfirmationModal eventTitle={deletingEvent.title} onClose={() => setDeletingEvent(null)} onDeleteSingle={handleDeleteSingleInstance} onDeleteFuture={handleDeleteFutureInstances}/>)}
            
            <EventModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleAddEvent}
                selectedDate={selectedDate}
            />

            <Card className="!p-0 overflow-hidden">
                <div className="md:grid md:grid-cols-2">
                    <div className="p-4 border-b md:border-b-0 md:border-r border-gray-200/80">
                        <Calendar 
                            onChange={setSelectedDate} 
                            value={selectedDate} 
                            locale="es-ES" 
                            tileContent={({ date, view }) => view === 'month' && eventDates.has(format(date, 'yyyy-MM-dd')) ? <div className="event-marker-container"><div className="event-marker"></div></div> : null}
                            onActiveStartDateChange={({ activeStartDate }) => setActiveMonth(activeStartDate)}
                        />
                    </div>
                    <div className="p-4 flex flex-col">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Eventos para el {format(selectedDate, 'eeee d', { locale: es })}</h2>
                        
                        <div className="space-y-3 mb-4 flex-grow min-h-[150px]">
                            {loading ? <p>Cargando...</p> : eventsForSelectedDay.length > 0 ? (
                                eventsForSelectedDay.map((event, index) => (
                                    <div key={`${event.id}-${index}`} className="flex items-center justify-between bg-blue-50 p-3 rounded-lg text-sm">
                                        <div className="flex items-center gap-2">
                                            {event.repetition && <Repeat size={14} className="text-blue-500 flex-shrink-0" title="Evento recurrente"/>}
                                            <div>
                                                <p className="font-semibold text-gray-800">{event.title}</p>
                                                <p className="text-blue-600">{format(event.date, 'HH:mm')}</p>
                                            </div>
                                        </div>
                                        <button onClick={() => handleDeleteEvent(event)} className="text-red-400 hover:text-red-600 p-2 rounded-full"><Trash2 size={16} /></button>
                                    </div>
                                ))
                            ) : (
                                // --- CAMBIO CLAVE: Mensaje de Estado Vacío Mejorado ---
                                <div className="text-center text-gray-400 py-4 flex flex-col items-center justify-center h-full">
                                    <CalendarIcon size={32} className="mx-auto" />
                                    <p className="mt-2 font-semibold text-gray-500">No tienes eventos programados.</p>
                                    <p className="text-sm">Usa el botón "Añadir Evento" para empezar a organizarte.</p>
                                </div>
                            )}
                        </div>
                        
                        <Button onClick={() => setIsModalOpen(true)} className="w-full mt-auto">
                            <Plus size={20}/> Añadir Evento
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default Agenda;