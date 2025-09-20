// components/Dashboard/ScheduleCalendar.js
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function ScheduleCalendar() {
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

  if (loading) return <p>Loading your schedule...</p>;

  // Group blocks by date
  const groupedByDate = blocks.reduce((acc, block) => {
    const dateKey = new Date(block.start_time).toLocaleDateString();
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(block);
    return acc;
  }, {});

  return (
    <div>
      <h2>Your Quiet Hours Schedule</h2>
      {Object.keys(groupedByDate).length === 0 && <p>No quiet hours scheduled yet.</p>}
      {Object.entries(groupedByDate).map(([date, blocks]) => (
        <div key={date} style={{ marginBottom: '1.5rem' }}>
          <h3>{date}</h3>
          <ul>
            {blocks.map(block => (
              <li key={block._id || block.start_time}>
                {new Date(block.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                {new Date(block.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {' '} | Email Reminder Sent: {block.email_sent ? 'Yes' : 'No'}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
