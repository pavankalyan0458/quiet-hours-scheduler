import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { MongoClient } from "npm:mongodb";
import nodemailer from "npm:nodemailer";
import { createClient } from "npm:@supabase/supabase-js";

const MONGODB_URI = Deno.env.get("MONGODB_URI")!;
const SMTP_HOST = Deno.env.get("SMTP_HOST")!;
const SMTP_PORT = Number(Deno.env.get("SMTP_PORT")!);
const SMTP_USER = Deno.env.get("SMTP_USER")!;
const SMTP_PASS = Deno.env.get("SMTP_PASS")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SERVICE_ROLE_KEY")!;

Deno.serve(async (req: Request) => {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db("quiet-hours");
    const blocks = db.collection("blocks");

    // Supabase client to fetch user emails
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const now = new Date();
    const reminderWindowStart = new Date(now.getTime() + 9 * 60000);  // 9 mins later
    const reminderWindowEnd = new Date(now.getTime() + 11 * 60000);   // 11 mins later
    
    const upcomingBlocks = await blocks.find({
      email_sent: false,
      start_time: { $gte: reminderWindowStart, $lte: reminderWindowEnd }
    }).toArray();

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    for (const block of upcomingBlocks) {
      const { data: userData, error } = await supabase.auth.admin.getUserById(block.user_id);
      if (error || !userData?.user?.email) {
        console.error(`Failed to get email for user ${block.user_id}`, error);
        continue;
      }

      // Convert block.start_time to IST timezone string for email
      const localStartTime = new Date(block.start_time).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "short",
        timeStyle: "medium",
      });

      const mailOptions = {
        from: `"Quiet Hours Scheduler" <${SMTP_USER}>`,
        to: userData.user.email,
        subject: "Reminder: Your Quiet Hours Start Soon",
        text: `Your quiet hours start at ${localStartTime}. Prepare accordingly!`,
        html: `<p>Your quiet hours start at <b>${localStartTime}</b>. Prepare accordingly!</p>`,
      };

      await transporter.sendMail(mailOptions);
      await blocks.updateOne({ _id: block._id }, { $set: { email_sent: true } });

      console.log(`Sent reminder email to ${userData.user.email} for block ${block._id}`);
    }
    
    await client.close();

    return new Response(
      JSON.stringify({ remindersSent: upcomingBlocks.length }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error('Reminder cron error:', error);
    await client.close();
    return new Response(
      JSON.stringify({ error: "Internal Server Error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
