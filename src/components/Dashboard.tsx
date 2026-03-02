import React, { useState, useEffect } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
import { Plus, Search, LogOut, Key, FileInput, Share2, Shield, Copy, ExternalLink, RefreshCw, Settings } from 'lucide-react';
import Generator from './Generator';
import ImportForm from './ImportForm';
import SharedArea from './SharedArea';

interface DashboardProps {
    user: any;
    masterKey: string;
    supabaseClient: SupabaseClient;
    onLock: () => void;
    onResetConfig: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, supabaseClient, onLock, onResetConfig }) => {
    const [credentials, setCredentials] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [activeTab, setActiveTab] = useState<'vault' | 'shared' | 'import' | 'generator' | 'settings'>('vault');

    const [newEntry, setNewEntry] = useState({
        siteName: '',
        url: '',
        username: '',
        password: '',
        notes: ''
    });

    useEffect(() => {
        if (activeTab === 'vault') fetchCredentials();
    }, [activeTab]);

    const fetchCredentials = async () => {
        setLoading(true);
        const { data, error } = await supabaseClient
            .from('credentials')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error) setCredentials(data || []);
        setLoading(false);
    };

    const handleAddCredential = async (e: React.FormEvent) => {
        e.preventDefault();
        const { error } = await supabaseClient.from('credentials').insert([{
            site_name: newEntry.siteName,
            username: newEntry.username,
            password: newEntry.password,
            site_url: newEntry.url,
            user_id: user.id,
            iv: 'plain'
        }]);
        if (!error) {
            setIsAdding(false);
            fetchCredentials();
            setNewEntry({ siteName: '', url: '', username: '', password: '', notes: '' });
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'generator': return <Generator />;
            case 'import': return <ImportForm userId={user.id} supabaseClient={supabaseClient} onComplete={() => setActiveTab('vault')} />;
            case 'shared': return <SharedArea />;
            case 'settings':
                return (
                    <div className="card">
                        <h3 className="text-md font-semibold mb-3">Settings</h3>
                        <p className="text-xs text-muted mb-4">Current User: <span className="text-white">{user.email}</span></p>
                        <button className="btn bg-danger/10 text-danger border border-danger/20 mb-3" onClick={onResetConfig}>
                            Change Supabase Project
                        </button>
                        <p className="text-[10px] text-muted text-center">Warning: Changing the project will log you out and require new credentials.</p>
                    </div>
                );
            default:
                return (
                    <>
                        {isAdding ? (
                            <form className="card mb-4" onSubmit={handleAddCredential}>
                                <h3 className="text-md font-semibold mb-3">Add Entry</h3>
                                <input placeholder="Site Name" className="input mb-2" value={newEntry.siteName} onChange={e => setNewEntry({ ...newEntry, siteName: e.target.value })} required />
                                <input placeholder="Username" className="input mb-2" value={newEntry.username} onChange={e => setNewEntry({ ...newEntry, username: e.target.value })} required />
                                <input placeholder="Password" type="password" className="input mb-3" value={newEntry.password} onChange={e => setNewEntry({ ...newEntry, password: e.target.value })} required />
                                <div className="flex gap-2">
                                    <button type="submit" className="btn btn-primary">Save</button>
                                    <button type="button" className="btn bg-transparent border border-border" onClick={() => setIsAdding(false)}>Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <div className="mb-4 relative">
                                <Search className="absolute left-3 top-3 text-muted" size={16} />
                                <input className="input pl-9" placeholder="Search vault..." value={search} onChange={e => setSearch(e.target.value)} />
                            </div>
                        )}

                        <div className="space-y-2 overflow-y-auto max-h-[250px]">
                            {loading ? <p className="text-center py-4">Loading...</p> :
                                credentials.filter(c => c.site_name.toLowerCase().includes(search.toLowerCase())).map(card => (
                                    <div key={card.id} className="card p-3 flex justify-between items-center hover:border-primary transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-primary/20 rounded flex items-center justify-center text-primary"><Shield size={16} /></div>
                                            <div>
                                                <div className="font-medium text-sm">{card.site_name}</div>
                                                <div className="text-xs text-muted">{card.username}</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <button className="p-1 hover:text-white" title="Copy Password" onClick={() => navigator.clipboard.writeText(card.password)}><Copy size={14} /></button>
                                            <button className="p-1 hover:text-white" title="Open Site"><ExternalLink size={14} /></button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </>
                );
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-semibold m-0 text-muted uppercase tracking-wider">{activeTab}</h2>
                <div className="flex gap-2">
                    {activeTab === 'vault' && <button className="btn btn-primary p-2 w-auto" onClick={() => setIsAdding(true)}><Plus size={20} /></button>}
                    <button className="btn p-2 w-auto border border-border" onClick={onLock} title="Lock Vault"><LogOut size={20} /></button>
                </div>
            </div>

            {renderContent()}

            <nav className="mt-8 flex justify-around border-t border-border pt-4">
                <TabButton icon={<Key size={18} />} label="Vault" active={activeTab === 'vault'} onClick={() => setActiveTab('vault')} />
                <TabButton icon={<Share2 size={18} />} label="Shared" active={activeTab === 'shared'} onClick={() => setActiveTab('shared')} />
                <TabButton icon={<FileInput size={18} />} label="Import" active={activeTab === 'import'} onClick={() => setActiveTab('import')} />
                <TabButton icon={<Settings size={18} />} label="Set" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
            </nav>
        </div>
    );
};

const TabButton = ({ icon, label, active, onClick }: any) => (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 bg-transparent border-none cursor-pointer transition-colors ${active ? 'text-primary' : 'text-muted hover:text-white'}`}>
        {icon}
        <span className="text-[10px]">{label}</span>
    </button>
);

export default Dashboard;
