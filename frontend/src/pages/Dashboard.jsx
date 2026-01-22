import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { socket } from '../utils/socket';
import {
    LogOut, Settings, MessageSquare, Trash2, Camera,
    Send, User as UserIcon, MoreVertical, X, Check, Lock, ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
    const { user, logout, API_URL, setUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [showSettings, setShowSettings] = useState(false);

    // Settings state
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [settingsError, setSettingsError] = useState('');
    const [settingsSuccess, setSettingsSuccess] = useState('');

    const messagesEndRef = useRef(null);
    const socketConnected = useRef(false);

    useEffect(() => {
        fetchUsers();
        if (user) {
            socket.connect();
            socket.emit('join', user._id);
            socketConnected.current = true;

            socket.on('receiveMessage', (message) => {
                setMessages((prev) => [...prev, message]);
                scrollToBottom();
            });

            return () => {
                socket.off('receiveMessage');
                socket.disconnect();
                socketConnected.current = false;
            };
        }
    }, [user]);

    useEffect(() => {
        if (selectedUser) {
            fetchChatHistory(selectedUser._id);
        }
    }, [selectedUser]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/all_users`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchChatHistory = async (receiverId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/chat_history/${receiverId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(response.data.data);
            setTimeout(scrollToBottom, 100);
        } catch (error) {
            console.error('Error fetching chat history:', error);
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser) return;

        const messageData = {
            sender: user._id,
            receiver: selectedUser._id,
            message: newMessage
        };

        socket.emit('sendMessage', messageData);
        setNewMessage('');
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setSettingsError('');
        setSettingsSuccess('');
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/Reset_password`, { oldPassword, newPassword, confirmPassword }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSettingsSuccess('Password changed successfully');
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            setSettingsError(error.response?.data?.message || 'Error changing password');
        }
    };

    const handleChangeProfilePhoto = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profile', file);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_URL}/change_profile`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            // Update local user state if needed or just re-fetch profile
            alert('Profile picture changed! Please re-login to see changes (in this simple implementation).');
        } catch (error) {
            alert('Error changing profile photo');
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_URL}/delete_account`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            logout();
        } catch (error) {
            alert('Error deleting account');
        }
    };

    return (
        <div className="flex h-screen bg-black overflow-hidden">
            {/* Sidebar */}
            <div className={`sidebar flex flex-col transition-all duration-300 ${selectedUser ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-6 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
                    <h2 className="text-primary font-bold flex items-center gap-2">
                        <MessageSquare size={20} />
                        Chats
                    </h2>
                    <button onClick={() => setShowSettings(true)} className="p-2 hover:bg-surface-light rounded-lg transition-colors">
                        <Settings size={20} className="text-dim hover:text-white" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {users.map((u) => (
                        <button
                            key={u._id}
                            onClick={() => setSelectedUser(u)}
                            className={`w-full p-4 flex items-center gap-4 transition-all ${selectedUser?._id === u._id ? 'bg-surface-light' : 'hover:bg-surface-light/50'}`}
                            style={{ borderBottom: '1px solid var(--border)', borderRight: selectedUser?._id === u._id ? '3px solid var(--primary)' : 'none' }}
                        >
                            <div className="h-12 w-12 rounded-full overflow-hidden bg-surface-lighter flex items-center justify-center border border-border">
                                {u.profilePicture ? (
                                    <img src={u.profilePicture} alt={u.username} className="h-full w-full object-cover" />
                                ) : <div className="text-primary font-bold">{u.username[0].toUpperCase()}</div>}
                            </div>
                            <div className="text-left flex-1 overflow-hidden">
                                <div className="font-bold truncate">{u.fullname}</div>
                                <div className="text-xs text-dim truncate">@{u.username}</div>
                            </div>
                        </button>
                    ))}
                </div>

                <div className="p-4 bg-surface-light/30 flex items-center gap-3" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="relative">
                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                            {user.profilePicture ? (
                                <img src={user.profilePicture} alt="Me" className="h-full w-full rounded-full object-cover" />
                            ) : <UserIcon size={18} className="text-primary" />}
                        </div>
                        <div className="absolute bottom-0 right-0 h-3 w-3 bg-success rounded-full border-2 border-black"></div>
                    </div>
                    <div className="flex-1 font-bold text-sm truncate">{user.fullname}</div>
                    <button onClick={logout} className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors">
                        <LogOut size={18} />
                    </button>
                </div>
            </div>

            {/* Main Chat Area */}
            <div className={`flex-1 flex flex-col relative transition-all duration-300 ${!selectedUser ? 'hidden md:flex' : 'flex'}`} style={{ background: 'var(--surface)' }}>
                {selectedUser ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 bg-black flex items-center gap-4" style={{ borderBottom: '1px solid var(--border)' }}>
                            <button onClick={() => setSelectedUser(null)} className="md:hidden p-2 text-dim hover:text-white">
                                <ChevronLeft size={24} />
                            </button>
                            <div className="h-10 w-10 rounded-full overflow-hidden bg-surface-light flex items-center justify-center border border-border">
                                {selectedUser.profilePicture ? (
                                    <img src={selectedUser.profilePicture} alt={selectedUser.username} className="h-full w-full object-cover" />
                                ) : <div className="text-primary font-bold">{selectedUser.username[0].toUpperCase()}</div>}
                            </div>
                            <div className="flex-1">
                                <div className="font-bold">{selectedUser.fullname}</div>
                                <div className="text-xs text-dim">Active now</div>
                            </div>
                            <button className="p-2 text-dim hover:text-white"><MoreVertical size={20} /></button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-6 flex flex-col">
                            {messages.map((msg, idx) => (
                                <div
                                    key={msg._id || idx}
                                    className={`flex w-full ${msg.sender === user._id ? 'justify-end' : ''}`}
                                >
                                    <div className={`chat-bubble ${msg.sender === user._id ? 'sender-mine' : 'sender-other'}`} style={{ maxWidth: '75%' }}>
                                        <div>{msg.message}</div>
                                        <div className="chat-time text-right">
                                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-black" style={{ borderTop: '1px solid var(--border)' }}>
                            <form onSubmit={handleSendMessage} className="flex gap-4 items-center">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 input-field"
                                    style={{ borderRadius: '24px' }}
                                />
                                <button type="submit" disabled={!newMessage.trim()} className="btn-primary" style={{ width: '50px', height: '50px', borderRadius: '50%', padding: '0' }}>
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-dim bg-black relative">
                        <div className="blur-bg" style={{ opacity: 0.05 }}></div>
                        <MessageSquare size={80} className="mb-6 opacity-10" />
                        <h2 className="text-3xl font-bold text-white mb-2">Welcome</h2>
                        <p>Choose a friend from the left to start talking.</p>
                    </div>
                )}
            </div>

            {/* Settings Modal Overlay */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="w-full max-w-lg glass rounded-3xl overflow-hidden shadow-2xl flex flex-col"
                        >
                            <div className="p-6 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.5)' }}>
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Settings size={24} className="text-primary" />
                                    Account Settings
                                </h3>
                                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-surface-light rounded-lg transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-8 overflow-y-auto space-y-8 max-h-[70vh]">
                                {/* Profile Photo Section */}
                                <section>
                                    <h4 className="text-sm font-bold text-primary mb-4 uppercase tracking-wider">Profile Photo</h4>
                                    <div className="flex items-center gap-6">
                                        <div className="h-20 w-20 rounded-full bg-surface-light border-2 border-primary/30 overflow-hidden">
                                            {user.profilePicture ? (
                                                <img src={user.profilePicture} alt="Me" className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center text-primary text-2xl font-bold">
                                                    {user.username[0].toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label className="btn-primary py-2 px-4 cursor-pointer text-sm mb-2 inline-block">
                                                <Camera className="h-4 w-4 inline mr-2" />
                                                Change Photo
                                                <input type="file" className="hidden" onChange={handleChangeProfilePhoto} accept="image/*" />
                                            </label>
                                            <p className="text-xs text-text-dim">JPG, PNG or GIF. Max size 2MB.</p>
                                        </div>
                                    </div>
                                </section>

                                {/* Password Section */}
                                <section>
                                    <h4 className="text-sm font-bold text-primary mb-4 uppercase tracking-wider">Change Password</h4>
                                    {settingsError && <div className="mb-4 text-xs text-error p-2 bg-error/10 border border-error/20 rounded">{settingsError}</div>}
                                    {settingsSuccess && <div className="mb-4 text-xs text-success p-2 bg-success/10 border border-success/20 rounded">{settingsSuccess}</div>}
                                    <form onSubmit={handleChangePassword} className="space-y-4">
                                        <div>
                                            <label className="block text-xs text-text-dim mb-1">Old Password</label>
                                            <input
                                                type="password"
                                                className="input-field py-2"
                                                value={oldPassword}
                                                onChange={(e) => setOldPassword(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs text-text-dim mb-1">New Password</label>
                                                <input
                                                    type="password"
                                                    className="input-field py-2"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-text-dim mb-1">Confirm New</label>
                                                <input
                                                    type="password"
                                                    className="input-field py-2"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <button type="submit" className="btn-primary py-2">Update Password</button>
                                    </form>
                                </section>

                                {/* Danger Zone */}
                                <section className="pt-6" style={{ borderTop: '1px solid var(--border)' }}>
                                    <h4 className="text-xs font-bold text-error mb-4 uppercase tracking-widest">Danger Zone</h4>
                                    <div className="bg-error/5 p-4 rounded-xl flex items-center justify-between" style={{ border: '1px solid rgba(255,0,0,0.1)' }}>
                                        <div>
                                            <div className="font-bold text-error">Delete Account</div>
                                            <div className="text-xs text-dim">Permanently remove all your data.</div>
                                        </div>
                                        <button onClick={handleDeleteAccount} className="p-3 bg-error/10 hover:bg-error/20 text-error rounded-xl transition-colors">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </section>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
