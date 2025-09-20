// components/Dashboard/BlockForm.js
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function BlockForm({ onBlockCreated }) {
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      setError('User not logged in.');
      setLoading(false);
      return;
    }
    const user_id = user.id;

    // Validate times
    if (new Date(startTime) >= new Date(endTime)) {
      setError('End time must be after start time.');
      setLoading(false);
      return;
    }

    // Check overlap
    const overlapRes = await fetch('/api/blocks/check-overlap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id, start_time: startTime, end_time: endTime }),
    });

    if (!overlapRes.ok) {
      setError('Error checking overlap.');
      setLoading(false);
      return;
    }

    const overlapData = await overlapRes.json();

    if (overlapData.overlap) {
      setError('Time block overlaps with existing block.');
      setLoading(false);
      return;
    }

    // Create block
    const createRes = await fetch('/api/blocks/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id, start_time: startTime, end_time: endTime }),
    });

    if (!createRes.ok) {
      const errData = await createRes.json();
      setError(errData.error || 'Failed to create block.');
      setLoading(false);
      return;
    }

    // Success
    onBlockCreated();
    setStartTime('');
    setEndTime('');
    setLoading(false);
  };

  return (
    <form onSubmit={handleCreate} style={{ maxWidth: '400px', margin: 'auto' }}>
      <label htmlFor="start-time">Start Time:</label>
      <input
        type="datetime-local"
        id="start-time"
        value={startTime}
        onChange={e => setStartTime(e.target.value)}
        required
      />
      <label htmlFor="end-time">End Time:</label>
      <input
        type="datetime-local"
        id="end-time"
        value={endTime}
        onChange={e => setEndTime(e.target.value)}
        required
      />
      <button type="submit" disabled={loading} style={{ marginTop: '1rem' }}>
        {loading ? 'Creating...' : 'Create Block'}
      </button>
      {error && <p style={{ color: 'red', marginTop: '0.5rem' }}>{error}</p>}
    </form>
  );
}
