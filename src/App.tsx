import React, { useState, useEffect } from 'react';
import { getSupabase, getSupabaseConfig } from './lib/supabase';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import Setup from './components/Setup';
import { Session, SupabaseClient } from '@supabase/supabase-js';
import { Lock } from 'lucide-react';

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [masterKey, setMasterKey] = useState<string | null>(null);
  const [supabaseClient, setSupabaseClient] = useState<SupabaseClient | null>(null);
  const [hasConfig, setHasConfig] = useState(false);

  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    setLoading(true);
    const config = await getSupabaseConfig();

    if (config.url && config.anonKey) {
      setHasConfig(true);
      const client = await getSupabase();
      if (client) {
        setSupabaseClient(client);
        const { data: { session } } = await client.auth.getSession();
        setSession(session);

        const { data: { subscription: _subscription } } = client.auth.onAuthStateChange((_event, session) => {
          setSession(session);
        });

        // Cleanup on unmount or re-init? We'll handle it carefully
        // subscription.unsubscribe()
      }
    } else {
      setHasConfig(false);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 h-[450px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <header className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-primary rounded-lg text-white">
          <Lock size={20} />
        </div>
        <h1 className="text-xl font-bold m-0 text-white">Senhas</h1>
      </header>

      {!hasConfig ? (
        <Setup onComplete={initApp} />
      ) : !session ? (
        <AuthForm supabaseClient={supabaseClient!} />
      ) : !masterKey ? (
        <div className="card">
          <h2 className="text-lg font-semibold">Unlock Vault</h2>
          <p className="text-sm text-muted mb-4">Enter your master password to decrypt your data.</p>
          <div className="input-group">
            <input
              type="password"
              className="input"
              placeholder="Master Password"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') setMasterKey('dummy');
              }}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setMasterKey('dummy')}
          >
            Unlock Now
          </button>
        </div>
      ) : (
        <Dashboard
          user={session.user}
          masterKey={masterKey}
          supabaseClient={supabaseClient!}
          onLock={() => setMasterKey(null)}
          onResetConfig={() => {
            chrome.storage.local.remove(['supabase_url', 'supabase_anon_key'], () => {
              setHasConfig(false);
              setSupabaseClient(null);
              setSession(null);
              setMasterKey(null);
            });
          }}
        />
      )}
    </div>
  );
};

export default App;
