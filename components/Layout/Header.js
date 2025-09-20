// components/Layout/Header.js
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Header() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const session = supabase.auth.getSessionSync?.() || await supabase.auth.getSession();
      setUser(session?.data?.user ?? null);
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push('/login');
  };

  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid #ccc' }}>
      <Link href="/">
        <a style={{ fontWeight: 'bold', fontSize: '1.5rem' }}>Quiet Hours Scheduler</a>
      </Link>
      <nav>
        {user ? (
          <>
            <Link href="/dashboard"><a style={{ marginRight: '1rem' }}>Dashboard</a></Link>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link href="/login"><a style={{ marginRight: '1rem' }}>Login</a></Link>
            <Link href="/signup"><a>Sign Up</a></Link>
          </>
        )}
      </nav>
    </header>
  );
}
