import React, { useState } from 'react';
import { Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { SupabaseClient } from '@supabase/supabase-js';

const ImportForm: React.FC<{ userId: string, supabaseClient: SupabaseClient, onComplete: () => void }> = ({ userId, supabaseClient, onComplete }) => {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const text = event.target?.result as string;
                const rows = text.split('\n').filter(r => r.trim()).slice(1);

                const entries = rows.map(row => {
                    const parts = row.split(',');
                    const name = parts[0]?.replace(/"/g, '');
                    const url = parts[1]?.replace(/"/g, '');
                    const username = parts[2]?.replace(/"/g, '');
                    const password = parts[3]?.replace(/"/g, '');

                    if (!name || !password) return null;
                    return {
                        user_id: userId,
                        site_name: name.trim(),
                        site_url: url ? url.trim() : null,
                        username: username ? username.trim() : '',
                        password: password.trim(),
                        iv: 'plain'
                    };
                }).filter(Boolean);

                if (entries.length > 0) {
                    const { error } = await supabaseClient.from('credentials').insert(entries);
                    if (error) throw error;
                    setStatus({ type: 'success', message: `Successfully imported ${entries.length} passwords.` });
                    setTimeout(onComplete, 2000);
                } else {
                    throw new Error('No valid entries found in CSV.');
                }
            } catch (err: any) {
                setStatus({ type: 'error', message: err.message });
            } finally {
                setLoading(false);
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="card">
            <h3 className="text-md font-semibold mb-2">Import from Chrome</h3>
            <p className="text-xs text-muted mb-4">Select the CSV file exported from Chrome Settings.</p>

            <label className="btn btn-primary cursor-pointer">
                <Upload size={18} />
                {loading ? 'Processing...' : 'Choose File'}
                <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} disabled={loading} hidden />
            </label>

            {status && (
                <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 text-xs ${status.type === 'success' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                    {status.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                    {status.message}
                </div>
            )}
        </div>
    );
};

export default ImportForm;
