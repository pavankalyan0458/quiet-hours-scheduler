// pages/_app.js
import '../styles/globals.css';
import { supabase } from '../lib/supabase';
import { useEffect, useState } from 'react';

export default function MyApp({ Component, pageProps }) {
  const [session, setSession] = useState(null);

  useEffect(() => {
    const session = supabase.auth.getSessionSync?.() || supabase.auth.getSession?.();
    setSession(session?.data?.session ?? null);

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  return <Component {...pageProps} session={session} />;
}
