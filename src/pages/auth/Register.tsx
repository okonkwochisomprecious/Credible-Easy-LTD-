import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export function Register() {
  const navigate = useNavigate();
  const { register, verifyOtp } = useAuth();
  
  const [step, setStep] = useState<'form' | 'otp' | 'terms'>('terms');
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  });
  
  const [otp, setOtp] = useState('');
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAcceptedTerms) return setError('You must accept the terms first');
    setError('');
    setIsLoading(true);
    try {
      await register({ ...formData, hasAcceptedTerms: true });
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await verifyOtp(otp); // '1234' matches mock logic
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTermsAccept = () => {
    setHasAcceptedTerms(true);
    setStep('form');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-6 py-12 dark:bg-slate-950">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mx-auto w-full max-w-md"
      >
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 shadow-lg shadow-emerald-500/20">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {step === 'terms' && 'Agreements'}
            {step === 'form' && 'Create your account'}
            {step === 'otp' && 'Verify your email & phone'}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {step === 'terms' && 'Please review our policies'}
            {step === 'form' && 'Join Credible Easy LTD today'}
            {step === 'otp' && 'Enter the mock OTP code (1234)'}
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          
          {step === 'terms' && (
            <div className="space-y-6">
              <div className="max-h-64 overflow-y-auto rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                <h4 className="mb-2 font-bold text-slate-900 dark:text-white">Terms of Service & Privacy Policy</h4>
                <p className="mb-2">By using Credible Easy LTD, you agree to our Terms of Service. We process transactions via secure and authorized partners.</p>
                <p>We collect your email, phone, and name strictly for providing financial services and regulatory compliance. We do not sell your data.</p>
              </div>
              <Button onClick={handleTermsAccept} className="w-full">
                I Accept the Terms & Privacy Policy
              </Button>
            </div>
          )}

          {step === 'form' && (
            <form onSubmit={handleRegister} className="space-y-6">
              {error && (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  {error}
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-slate-200">Full Name</label>
                <Input required value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} placeholder="John Doe" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-slate-200">Email Address</label>
                <Input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder="john@example.com" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-slate-200">Phone Number</label>
                <Input type="tel" required value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} placeholder="08012345678" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-slate-200">Password</label>
                <Input type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} placeholder="••••••••" />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Creating account...' : 'Sign up'}
              </Button>
              
              <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-500">
                  Sign in
                </Link>
              </p>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerify} className="space-y-6">
              {error && (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-slate-200">OTP Code</label>
                <Input required value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter 1234" maxLength={4} className="text-center text-2xl tracking-widest" />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Verify & Continue'}
              </Button>
            </form>
          )}

        </div>
      </motion.div>
    </div>
  );
}
