import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, doc, updateDoc, arrayUnion, serverTimestamp, deleteDoc, getDoc } from 'firebase/firestore';
import { User, Send, MessageSquare, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from './Card';
import Button from './Button';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale/es';

// --- Configuración del Administrador ---
// Tu ID de usuario anónimo ya está integrado.
const ADMIN_UID = "7ddGlmJnc3ZCafWaWLydofLgqLF2";

// --- Función de Utilidad para generar un color consistente basado en el ID ---
const colorPalette = [
    'bg-red-200 text-red-800', 'bg-blue-200 text-blue-800', 'bg-green-200 text-green-800',
    'bg-yellow-200 text-yellow-800', 'bg-purple-200 text-purple-800', 'bg-pink-200 text-pink-800',
    'bg-indigo-200 text-indigo-800', 'bg-teal-200 text-teal-800'
];
const generateUserColor = (userId) => {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
        hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colorPalette[Math.abs(hash % colorPalette.length)];
};

// --- Sub-componente para mostrar la información del autor ---
const AuthorInfo = ({ userId, timestamp }) => {
    const colorClasses = generateUserColor(userId);
    const timeAgo = timestamp ? formatDistanceToNow(timestamp, { addSuffix: true, locale: es }) : 'justo ahora';

    return (
        <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${colorClasses}`}>
                <User size={20} />
            </div>
            <div>
                <p className="font-semibold text-sm text-gray-800">Anónimo</p>
                <p className="text-xs text-gray-400">ID: ...{userId.slice(-6)}</p>
                <p className="text-xs text-gray-500 mt-0.5">{timeAgo}</p>
            </div>
        </div>
    );
};

// --- Sub-componente para el Esqueleto de Carga ---
const SkeletonPostCard = () => (
    <div className="bg-white rounded-xl border border-gray-200 p-4 w-full">
        <div className="animate-pulse">
            <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-slate-200"></div>
                <div className="flex-1 space-y-2">
                    <div className="h-4 w-24 bg-slate-200 rounded"></div>
                    <div className="h-3 w-32 bg-slate-200 rounded"></div>
                </div>
            </div>
            <div className="mt-4 space-y-2 ml-[52px]">
                <div className="h-4 w-full bg-slate-200 rounded"></div>
                <div className="h-4 w-3/4 bg-slate-200 rounded"></div>
            </div>
        </div>
    </div>
);


// --- Componente Principal del Foro ---
const Foro = ({ db, user, appId }) => {
    const [posts, setPosts] = useState([]);
    const [newPost, setNewPost] = useState('');
    const [newReply, setNewReply] = useState({});
    const [loading, setLoading] = useState(true);
    const [isPosting, setIsPosting] = useState(false);
    const forumCollectionPath = `artifacts/${appId}/public/data/forumPosts`;
    const isAdmin = user.uid === ADMIN_UID;

    useEffect(() => {
        if (!db) return;
        setLoading(true);
        const q = query(collection(db, forumCollectionPath));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const postsData = querySnapshot.docs.map(doc => ({ 
                id: doc.id, 
                ...doc.data(), 
                createdAt: doc.data().createdAt?.toDate(),
                lastReplyAt: doc.data().lastReplyAt?.toDate()
            })).sort((a,b) => (b.lastReplyAt || b.createdAt) - (a.lastReplyAt || a.createdAt));
            setPosts(postsData);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [db, appId]);

    const handlePostSubmit = async (e) => {
        e.preventDefault();
        if (!newPost.trim() || isPosting) return;
        setIsPosting(true);
        try {
            await addDoc(collection(db, forumCollectionPath), {
                content: newPost, authorId: user.uid, createdAt: serverTimestamp(), lastReplyAt: serverTimestamp(), replies: []
            });
            setNewPost('');
            toast.success('¡Publicado en la comunidad!');
        } catch (error) {
            toast.error('No se pudo publicar.');
        } finally {
            setIsPosting(false);
        }
    };

    const handleReplySubmit = async (postId) => {
        if (!newReply[postId]?.trim()) return;
        const replyContent = newReply[postId];
        setNewReply(prev => ({ ...prev, [postId]: '' }));
        const reply = { content: replyContent, authorId: user.uid, createdAt: new Date() };
        try {
            await updateDoc(doc(db, forumCollectionPath, postId), { 
                replies: arrayUnion(reply), lastReplyAt: serverTimestamp() 
            });
            toast.success('¡Respuesta enviada!');
        } catch (error) {
            toast.error('No se pudo enviar la respuesta.');
        }
    };

    const handleDeletePost = async (postId) => {
        if (window.confirm("¿Estás seguro de que quieres borrar esta conversación completa? Esta acción no se puede deshacer.")) {
            try {
                await deleteDoc(doc(db, forumCollectionPath, postId));
                toast.success('Conversación borrada.');
            } catch (error) {
                toast.error('No se pudo borrar la conversación.');
                console.error("Error deleting post: ", error);
            }
        }
    };

    const handleDeleteReply = async (postId, replyToDelete) => {
        if (window.confirm("¿Estás seguro de que quieres borrar esta respuesta?")) {
            try {
                const postRef = doc(db, forumCollectionPath, postId);
                const postSnap = await getDoc(postRef);
                if (postSnap.exists()) {
                    const postData = postSnap.data();
                    const updatedReplies = postData.replies.filter(reply => 
                        reply.createdAt.toMillis() !== replyToDelete.createdAt.getTime() || reply.authorId !== replyToDelete.authorId
                    );
                    await updateDoc(postRef, { replies: updatedReplies });
                    toast.success('Respuesta borrada.');
                }
            } catch (error) {
                toast.error('No se pudo borrar la respuesta.');
                console.error("Error deleting reply: ", error);
            }
        }
    };

    return (
        <div className="p-4 sm:p-6 space-y-6">
            <Card>
                <h2 className="text-lg font-semibold text-gray-800 mb-1">Iniciar una conversación</h2>
                <p className="text-sm text-gray-500 mb-4">Tu identidad es siempre anónima.</p>
                <form onSubmit={handlePostSubmit} className="space-y-3">
                    <textarea 
                        value={newPost} 
                        onChange={(e) => setNewPost(e.target.value)} 
                        placeholder="Comparte una experiencia, haz una pregunta..." 
                        className="w-full p-2 border rounded-lg bg-gray-50/80 focus:ring-2 focus:ring-blue-500 outline-none"
                        rows="3"
                    />
                    <Button type="submit" className="w-full" disabled={isPosting}>
                        {isPosting ? 'Publicando...' : 'Publicar en la comunidad'}
                    </Button>
                </form>
            </Card>

            <div className="space-y-6">
                {loading ? (
                    <>
                        <SkeletonPostCard />
                        <SkeletonPostCard />
                    </>
                ) : posts.length > 0 ? (
                    posts.map(post => (
                        <Card key={post.id} className="!p-0 overflow-hidden">
                            <div className="p-4 relative">
                                <AuthorInfo userId={post.authorId} timestamp={post.createdAt} />
                                <p className="mt-3 text-gray-700 ml-[52px]">{post.content}</p>
                                {isAdmin && (
                                    <button onClick={() => handleDeletePost(post.id)} className="absolute top-2 right-2 p-2 text-red-400 hover:text-red-600 hover:bg-red-100 rounded-full transition-colors">
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                            {post.replies?.length > 0 && (
                                <div className="bg-slate-50/70 py-3 space-y-3">
                                    {post.replies.map((reply, index) => {
                                        const replyWithDate = {...reply, createdAt: reply.createdAt.toDate ? reply.createdAt.toDate() : new Date(reply.createdAt)};
                                        return (
                                            <div key={index} className="px-4 relative group">
                                                <AuthorInfo userId={replyWithDate.authorId} timestamp={replyWithDate.createdAt} />
                                                <p className="mt-2 text-gray-600 ml-[52px] text-sm">{replyWithDate.content}</p>
                                                {isAdmin && (
                                                    <button onClick={() => handleDeleteReply(post.id, replyWithDate)} className="absolute top-1 right-2 p-2 text-red-400 hover:text-red-600 hover:bg-red-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            <div className="p-4 bg-gray-100 border-t border-gray-200">
                                <form onSubmit={(e) => { e.preventDefault(); handleReplySubmit(post.id); }} className="flex items-center gap-2">
                                     <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center font-bold ${generateUserColor(user.uid)}`}>
                                        <User size={18} />
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="Escribe una respuesta..." 
                                        value={newReply[post.id] || ''} 
                                        onChange={(e) => setNewReply(prev => ({...prev, [post.id]: e.target.value}))} 
                                        className="flex-grow p-2 border rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                                    />
                                    <Button type="submit" className="!px-3 !py-2 !rounded-lg">
                                        <Send size={16}/>
                                    </Button>
                                </form>
                            </div>
                        </Card>
                    ))
                ) : (
                    <div className="text-center py-10 text-gray-500">
                        <MessageSquare className="mx-auto h-12 w-12" />
                        <p className="mt-2 font-semibold">La comunidad está silenciosa.</p>
                        <p className="text-sm">¡Sé el primero en iniciar una conversación!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Foro;