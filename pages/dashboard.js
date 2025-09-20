// pages/dashboard.js
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabase';
import BlockForm from '../components/Dashboard/BlockForm';
import BlockList from '../components/Dashboard/BlockList';

export default function Dashboard() {
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const user = supabase.auth.getUserSync?.() || await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
      }
    };
    checkUser();
  }, [router]);

  return (
    <main>
      <h1>Your Study Blocks</h1>
      <BlockForm onBlockCreated={() => window.location.reload()} />
      <BlockList />
    </main>
  );
}
