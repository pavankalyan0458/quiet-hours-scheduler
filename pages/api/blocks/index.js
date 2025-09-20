// pages/api/blocks/index.js
import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';

const BlockSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  start_time: { type: Date, required: true },
  end_time: { type: Date, required: true },
  email_sent: { type: Boolean, default: false }
}, { collection: 'blocks', timestamps: false });

const Block = mongoose.models.Block || mongoose.model('Block', BlockSchema);

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    await dbConnect();

    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'Missing user_id' });

    const blocks = await Block.find({ user_id }).sort({ start_time: 1 });
    return res.status(200).json({ blocks });
  } catch (error) {
    console.error('Blocks fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
