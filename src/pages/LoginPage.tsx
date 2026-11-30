import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '../lib/supabase';

export default function LoginPage() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false); // false = log in, true = create account
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    setIsSubmitting(true);

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        // Don't say "this email is already registered": that would let
        // anyone check which emails have accounts. Keep the message general,
        // but still show password-strength problems so users can fix them.
        setMessage(
          error.message.toLowerCase().includes('password')
            ? error.message
            : "Couldn't create the account. If you already have one, try logging in instead."
        );
      } else if (data.session === null) {
        // Supabase sends a confirmation email before the account can log in.
        setMessage('Account created! Check your email for a confirmation link, then log in.');
        setIsSignUp(false);
      } else {
        navigate('/');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        // Same message whether the email or the password was wrong, so
        // nobody can tell which emails have accounts.
        setMessage('Incorrect email or password.');
      } else {
        navigate('/');
      }
    }

    setIsSubmitting(false);
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-3xl font-extrabold">{isSignUp ? 'Create Account' : 'Log In'}</h1>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Email</span>
          <input
            className="input w-full"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Password</span>
          <input
            className="input w-full"
            type="password"
            required
            minLength={isSignUp ? 8 : undefined}
            maxLength={72}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {isSignUp && (
            <span className="mt-1 block text-xs text-muted">
              At least 8 characters, with a mix of letters and numbers.
            </span>
          )}
        </label>

        {message && <p className="text-sm font-medium text-brand">{message}</p>}

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Please wait...' : isSignUp ? 'Create Account' : 'Log In'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm">
        {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage('');
          }}
          className="link"
        >
          {isSignUp ? 'Log in' : 'Create one'}
        </button>
      </p>
    </div>
  );
}
