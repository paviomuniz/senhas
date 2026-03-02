import React, { useState } from 'react';
import { setSupabaseConfig } from '../lib/supabase';
import { Database, ShieldCheck, ArrowRight, ExternalLink } from 'lucide-react';

const Setup: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [url, setUrl] = useState('');
    const [anonKey, setAnonKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Basic validation
            if (!url.startsWith('https://')) throw new Error('Invalid Supabase URL');
            if (anonKey.length < 20) throw new Error('Invalid Anon Key');

            await setSupabaseConfig(url, anonKey);
            onComplete();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold m-0">Setup Your Storage</h2>
                <Database className="text-primary" size={24} />
            </div>

            <p className="text-sm text-muted mb-6">
                Senhas uses your own Supabase project. This ensures you have 100% control over your data.
            </p>

            <form onSubmit={handleSave}>
                <div className="input-group">
                    <label className="label">Project URL</label>
                    <input
                        type="text"
                        className="input"
                        placeholder="https://your-project.supabase.co"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        required
                    />
                </div>
                <div className="input-group">
                    <label className="label">API Key (anon/public)</label>
                    <input
                        type="password"
                        className="input"
                        placeholder="eyJhbGciOiJIUzI1Ni..."
                        value={anonKey}
                        onChange={(e) => setAnonKey(e.target.value)}
                        required
                    />
                </div>

                {error && <p className="text-danger text-sm mb-4">{error}</p>}

                <button className="btn btn-primary" disabled={loading}>
                    {loading ? 'Validating...' : 'Connect Storage'}
                    <ArrowRight size={18} />
                </button>
            </form>

            <div className="mt-8 p-4 bg-bg rounded-lg border border-border">
                <div className="flex items-start gap-3">
                    <ShieldCheck className="text-success shrink-0" size={18} />
                    <div>
                        <h4 className="text-xs font-semibold mb-1">New to Supabase?</h4>
                        <p className="text-[10px] text-muted mb-2">Create a free account and a new project to get started.</p>
                        <a
                            href="https://supabase.com"
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-primary flex items-center gap-1 hover:underline"
                        >
                            Go to Supabase.com <ExternalLink size={10} />
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Setup;
