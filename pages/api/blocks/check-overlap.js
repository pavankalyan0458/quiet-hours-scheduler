// pages/api/blocks/check-overlap.js
import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';

const BlockSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  start_time: { type: Date, required: true },
  end_time: { type: Date, required: true },
  email_sent: { type: Boolean, default: false }
}, { collection: 'blocks', timestamps: false });

// Fix model overwrite errors in hot-reload
const Block = mongoose.models.Block || mongoose.model('Block', BlockSchema);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    await dbConnect();

    const { user_id, start_time, end_time } = req.body;

    if (!user_id || !start_time || !end_time) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const overlap = await Block.findOne({
      user_id,
      $or: [
        {
          start_time: { $lt: new Date(end_time) },
          end_time: { $gt: new Date(start_time) }
        }
      ]
    });

    return res.status(200).json({ overlap: !!overlap });
  } catch (error) {
    console.error('Overlap check error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
