import React, { useState } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
import { generateSalt } from '../lib/crypto';
import { UserPlus, LogIn, ShieldCheck } from 'lucide-react';

interface AuthFormProps {
    supabaseClient: SupabaseClient;
}

const AuthForm: React.FC<AuthFormProps> = ({ supabaseClient }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
                if (error) throw error;
            } else {
                const { data, error } = await supabaseClient.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;

                if (data.user) {
                    const salt = generateSalt();
                    const { error: profileError } = await supabaseClient
                        .from('profiles')
                        .insert([{ id: data.user.id, master_password_salt: salt }]);
                    if (profileError) console.error('Error creating profile:', profileError);
                }
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold m-0">{isLogin ? 'Welcome Back' : 'Get Started'}</h2>
                <ShieldCheck className="text-primary" size={24} />
            </div>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label className="label">Email Address</label>
                    <input
                        type="email"
                        className="input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="input-group">
                    <label className="label">Master Password</label>
                    <input
                        type="password"
                        className="input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {error && <p className="text-danger text-sm mb-4">{error}</p>}

                <button className="btn btn-primary" disabled={loading}>
                    {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
                    {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
                </button>
            </form>

            <p className="text-center text-sm mt-4 text-muted">
                {isLogin ? "New to Senhas? " : "Already have an account? "}
                <button
                    className="text-primary font-medium bg-transparent border-none cursor-pointer p-0"
                    onClick={() => setIsLogin(!isLogin)}
                >
                    {isLogin ? 'Sign Up' : 'Log In'}
                </button>
            </p>
        </div>
    );
};

export default AuthForm;
