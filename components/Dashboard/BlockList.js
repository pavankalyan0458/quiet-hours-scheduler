// components/Dashboard/BlockList.js
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function BlockList() {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBlocks = async () => {
    const user = supabase.auth.getUserSync?.() || await supabase.auth.getUser();
    if (!user) return;
    const user_id = user.data.user.id;
    const res = await fetch(`/api/blocks?user_id=${user_id}`);
    if (res.ok) {
      const data = await res.json();
      setBlocks(data.blocks);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBlocks();
  }, []);

  if (loading) return <p>Loading blocks...</p>;

  if (!blocks.length) return <p>No study blocks scheduled.</p>;

  return (
    <ul>
      {blocks.map(block => (
        <li key={block._id}>
          {new Date(block.start_time).toLocaleString()} - {new Date(block.end_time).toLocaleString()} [Reminder sent: {block.email_sent ? 'Yes' : 'No'}]
        </li>
      ))}
    </ul>
  );
}
