import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await login(email, password);
            if (result.success) {
                navigate('/');
            } else {
                setError(result.message);
            }
        } catch (err) {
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center relative bg-black overflow-hidden">
            {/* Background Blurs */}
            <div className="blur-bg" style={{ top: '10%', left: '10%' }}></div>
            <div className="blur-bg" style={{ bottom: '10%', right: '10%', opacity: 0.05 }}></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-3xl flex overflow-hidden shadow-2xl"
                style={{ width: '90%', maxWidth: '1000px', height: '600px' }}
            >
                {/* Left Side - Visual */}
                <div className="hidden md:flex relative flex-1" style={{ background: '#050505', borderRight: '1px solid var(--border)' }}>
                    <div className="absolute inset-0 p-12 flex flex-col justify-center gap-8">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-4 w-3/4 bg-primary rounded-full opacity-20" style={{ filter: 'blur(10px)', transform: `rotate(${-15 + i * 5}deg)` }}></div>
                        ))}
                    </div>
                </div>

                {/* Right Side - Form */}
                <div className="flex flex-col justify-center p-8 md:p-12" style={{ width: '100%', maxWidth: '500px' }}>
                    <div className="mb-10 text-right">
                        <div className="inline-block p-1 border-2 border-primary rounded-lg rotate-12">
                            <div className="h-6 w-6 bg-primary rounded-sm"></div>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold mb-2">Welcome back</h1>
                        <p className="text-dim">Please enter your details.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-3 rounded-lg text-sm text-error" style={{ background: 'rgba(255,0,0,0.1)', border: '1px solid rgba(255,0,0,0.2)' }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-dim">E-mail</label>
                            <div className="input-container">
                                <div className="input-icon">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value.toLowerCase())}
                                    placeholder="Enter your e-mail"
                                    className="input-field input-with-icon"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-dim">Password</label>
                            <div className="input-container">
                                <div className="input-icon">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-field input-with-icon"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 text-dim hover:text-white"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-dim cursor-pointer">
                                <input type="checkbox" style={{ accentColor: 'var(--primary)' }} />
                                <span>Remember me</span>
                            </label>
                            <Link to="#" className="text-primary font-bold hover:underline">
                                Forget the password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary"
                        >
                            <span>{loading ? "Logging in..." : "Log in"}</span>
                            {!loading && <LogIn size={18} />}
                        </button>
                    </form>

                    <p className="mt-10 text-center text-sm text-dim">
                        Don't have an account? {' '}
                        <Link to="/register" className="text-primary font-bold hover:underline">
                            Register here
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
