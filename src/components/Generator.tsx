import React, { useState } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';
import { generateRandomPassword } from '../lib/crypto';

const Generator: React.FC = () => {
    const [password, setPassword] = useState(generateRandomPassword());
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="card">
            <h3 className="text-md font-semibold mb-4">Password Generator</h3>
            <div className="input-group relative">
                <input
                    readOnly
                    className="input pr-12 font-mono text-primary"
                    value={password}
                />
                <button
                    className="absolute right-2 top-2 p-1 text-muted hover:text-primary bg-transparent border-none"
                    onClick={() => setPassword(generateRandomPassword())}
                >
                    <RefreshCw size={20} />
                </button>
            </div>
            <button className="btn btn-primary" onClick={handleCopy}>
                {copied ? 'Copied!' : 'Copy to Clipboard'}
                {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
        </div>
    );
};

export default Generator;
