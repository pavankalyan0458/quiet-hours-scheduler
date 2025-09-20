// pages/api/reminders/check.js
import dbConnect from '../../../lib/mongodb';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

const BlockSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  start_time: { type: Date, required: true },
  end_time: { type: Date, required: true },
  email_sent: { type: Boolean, default: false }
});
const Block = mongoose.models.Block || mongoose.model('Block', BlockSchema);

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function getUserEmail(user_id) {
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(user_id);
  if (error) {
    console.error('Failed to get user email:', error);
    return null;
  }
  return data.user.email;
}

async function sendEmailReminder(user_id, start_time) {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_PORT === '465', // true if 465, false otherwise
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const recipientEmail = await getUserEmail(user_id);
    if (!recipientEmail) {
      console.error(`No email found for user ${user_id}`);
      return;
    }

    const mailOptions = {
      from: `"Quiet Hours Scheduler" <${process.env.SMTP_USER}>`,
      to: recipientEmail,
      subject: 'Reminder: Your Quiet Hours Start Soon',
      text: `Your scheduled quiet hours start at ${new Date(start_time).toLocaleString()}. Please prepare.`,
      html: `<p>Your scheduled quiet hours start at <b>${new Date(start_time).toLocaleString()}</b>. Please prepare.</p>`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${recipientEmail} for user ${user_id}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

export default async function handler(req, res) {
  try {
    await dbConnect();
    const now = new Date();
    const reminderWindowStart = new Date(now.getTime() + 9 * 60000);
    const reminderWindowEnd = new Date(now.getTime() + 11 * 60000);

    const blocks = await Block.find({
      email_sent: false,
      start_time: { $gte: reminderWindowStart, $lte: reminderWindowEnd }
    });

    for (const block of blocks) {
      await sendEmailReminder(block.user_id, block.start_time);
      block.email_sent = true;
      await block.save();
    }

    res.status(200).json({ remindersSent: blocks.length });
  } catch (error) {
    console.error('Reminder check error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
