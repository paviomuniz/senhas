import React from 'react';
import { Users, Share2, Info } from 'lucide-react';

const SharedArea: React.FC = () => {
    return (
        <div className="card text-center py-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                <Users size={32} />
            </div>
            <h3 className="text-lg font-semibold mb-2">Shared Vault</h3>
            <p className="text-sm text-muted mb-6 px-4"> Securely share passwords with other Senhas users. Feature coming soon in V2!</p>

            <div className="bg-bg p-4 rounded-lg flex items-start gap-3 text-left">
                <Info className="text-primary shrink-0" size={18} />
                <p className="text-xs text-muted">This area will allow you to create shared folders and manage permissions for team members.</p>
            </div>

            <button className="btn btn-primary mt-6 opacity-50 cursor-not-allowed">
                <Share2 size={18} />
                Invite User
            </button>
        </div>
    );
};

export default SharedArea;
