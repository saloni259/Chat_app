import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, UserCheck, Camera, ArrowRight, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Register = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Details
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [fullname, setFullname] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [profile, setProfile] = useState(null);
    const [preview, setPreview] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const { API_URL, setUser } = useAuth();

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axios.post(`${API_URL}/send_registrationotp_viamail`, { email });
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('email', email);
        formData.append('otp', otp);
        formData.append('fullname', fullname);
        formData.append('username', username);
        formData.append('password', password);
        if (profile) {
            formData.append('profile', profile);
        }

        try {
            const response = await axios.post(`${API_URL}/verify_registrationotpand_register`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const { accessToken, User: userData } = response.data.data;
            localStorage.setItem('token', accessToken);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center relative bg-black overflow-hidden">
            <div className="blur-bg" style={{ top: '5%', left: '5%' }}></div>
            <div className="blur-bg" style={{ bottom: '5%', right: '5%', opacity: 0.05 }}></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden"
                style={{ width: '90%', maxWidth: '600px' }}
            >
                <div className="absolute top-0 right-0 p-8">
                    <div className="h-12 w-12 border-2 border-primary/20 rounded-full flex items-center justify-center">
                        <span className="text-primary font-bold text-xl">{step}/3</span>
                    </div>
                </div>

                <div className="mb-10">
                    <h1 className="text-3xl font-bold mb-2">Create Account</h1>
                    <p className="text-dim">Join our community today.</p>
                </div>

                {error && (
                    <div className="mb-6 p-3 rounded-lg text-sm text-error" style={{ background: 'rgba(255,0,0,0.1)', border: '1px solid rgba(255,0,0,0.2)' }}>
                        {error}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.form
                            key="step1"
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            onSubmit={handleSendOtp}
                            className="flex flex-col gap-6"
                        >
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-dim">E-mail Address</label>
                                <div className="input-container">
                                    <div className="input-icon">
                                        <Mail size={18} />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value.toLowerCase())}
                                        placeholder="your@email.com"
                                        className="input-field input-with-icon"
                                        required
                                    />
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="btn-primary">
                                <span>{loading ? "Sending OTP..." : "Verify Email"}</span>
                                {loading ? <Loader size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                            </button>
                        </motion.form>
                    )}

                    {step === 2 && (
                        <motion.form
                            key="step2"
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            onSubmit={(e) => { e.preventDefault(); setStep(3); }}
                            className="flex flex-col gap-6"
                        >
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-medium text-dim">Enter OTP</label>
                                <div className="input-container">
                                    <div className="input-icon">
                                        <UserCheck size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        placeholder="Verification Code"
                                        className="input-field input-with-icon"
                                        style={{ letterSpacing: '0.2rem', fontWeight: '700' }}
                                        required
                                    />
                                </div>
                                <p className="text-xs text-dim">Check your email for the code.</p>
                            </div>
                            <button type="submit" className="btn-primary">Next Step</button>
                            <button type="button" onClick={() => setStep(1)} className="text-center text-sm text-dim hover:text-white">Back</button>
                        </motion.form>
                    )}

                    {step === 3 && (
                        <motion.form
                            key="step3"
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            onSubmit={handleRegister}
                            className="flex flex-col gap-6"
                        >
                            <div className="flex flex-col items-center mb-4">
                                <div className="relative">
                                    <div className="h-24 w-24 rounded-full border-2 border-primary bg-surface-light overflow-hidden flex items-center justify-center">
                                        {preview ? (
                                            <img src={preview} alt="Preview" className="h-full w-full object-cover" />
                                        ) : (
                                            <Camera size={24} className="text-dim" />
                                        )}
                                    </div>
                                    <label className="absolute bottom-0 right-0 h-8 w-8 bg-primary rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:scale-110 transition-all">
                                        <Camera size={14} className="text-black" />
                                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                    </label>
                                </div>
                                <span className="mt-2 text-xs text-dim">Profile Photo (Optional)</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-dim">Full Name</label>
                                    <input
                                        type="text"
                                        value={fullname}
                                        onChange={(e) => setFullname(e.target.value)}
                                        className="input-field"
                                        required
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-medium text-dim">Username</label>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="input-field"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-dim">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input-field"
                                    required
                                />
                            </div>

                            <button type="submit" disabled={loading} className="btn-primary">
                                <span>{loading ? "Creating Account..." : "Complete Registration"}</span>
                                {loading && <Loader size={18} className="animate-spin" />}
                            </button>
                        </motion.form>
                    )}
                </AnimatePresence>

                <p className="mt-10 text-center text-sm text-dim">
                    Already have an account? {' '}
                    <Link to="/login" className="text-primary font-bold hover:underline">
                        Log in
                    </Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Register;
