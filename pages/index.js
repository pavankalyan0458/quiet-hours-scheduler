// pages/index.js
import Link from 'next/link';

export default function Home() {
  return (
    <main>
      <h1>Welcome to Quiet Hours Scheduler</h1>
      <p>
        Please <Link href="/login">Log In</Link> or <Link href="/signup">Sign Up</Link> to continue.
      </p>
    </main>
  );
}
