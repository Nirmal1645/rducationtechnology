import React, { useState } from 'react';
import {
  Award,
  BadgeCheck,
  CheckCircle2,
  FileText,
  GraduationCap,
  KeyRound,
  Linkedin,
  Lock,
  Mail,
  Sparkles,
  Trash2,
  Upload,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from '../components/BrandLogo';
import { SUBJECT_CATEGORIES } from '../data/seedData';
import { ExpertDocument, SubjectCategory } from '../types/EduTech';

export const LandingAuthPage: React.FC = () => {
  const { loginAsRole, registerStudent, registerExpert, showToast } = useApp();

  const [roleChoice, setRoleChoice] = useState<'student' | 'expert'>('student');
  const [authTab, setAuthTab] = useState<'signin' | 'create' | 'forgot'>('signin');

  // Shared login/register fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+91 98450 11223');

  // Student Create Account fields
  const [grade, setGrade] = useState('B.Tech 2nd Year');
  const [city, setCity] = useState('Bengaluru');

  // Expert Sign In & Create Account fields (LinkedIn ID + Certifications)
  const [linkedinId, setLinkedinId] = useState('');
  const [certifications, setCertifications] = useState<ExpertDocument[]>([]);
  const [certError, setCertError] = useState('');

  // Extra Expert Create Account fields
  const [degreeLevel, setDegreeLevel] = useState<'PhD' | "Master's" | "Bachelor's" | 'Professor'>('PhD');
  const [qualification, setQualification] = useState('PhD in Applied Mathematics');
  const [institution, setInstitution] = useState('IISc Bengaluru');
  const [specializations, setSpecializations] = useState<SubjectCategory[]>(['Mathematics', 'Physics']);
  const [yearsExperience, setYearsExperience] = useState(5);
  const [pricePerMin, setPricePerMin] = useState(20);

  // Forgot password state
  const [forgotSent, setForgotSent] = useState(false);

  const handleRoleSwitch = (nextRole: 'student' | 'expert') => {
    setRoleChoice(nextRole);
    setCertError('');
    if (authTab !== 'signin') {
      setEmail('');
    }
  };

  const handleTabSwitch = (nextTab: 'signin' | 'create' | 'forgot') => {
    setAuthTab(nextTab);
    setCertError('');
    setForgotSent(false);
    if (nextTab === 'create') {
      setEmail('');
    }
  };

  const handleCertUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const mapped: ExpertDocument[] = files.map((file) => ({
      name: file.name,
      type: 'Academic Certification',
      uploadedAt: new Date().toISOString().slice(0, 10),
      sizeLabel: `${Math.max(24, Math.round(file.size / 1024))} KB`
    }));
    setCertifications((prev) => [...prev, ...mapped]);
    setCertError('');
    e.target.value = '';
  };

  const removeCertification = (idx: number) => {
    setCertifications((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleSubject = (subj: SubjectCategory) => {
    setSpecializations((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roleChoice === 'expert') {
      if (!linkedinId.trim()) {
        setCertError('Please enter your LinkedIn ID or profile URL.');
        return;
      }
      if (certifications.length === 0) {
        setCertError('Please upload at least one academic certification (PDF/Image) to sign in as an Expert.');
        return;
      }
      loginAsRole('expert', email, undefined, {
        linkedinId: linkedinId.trim(),
        documents: certifications
      });
      showToast('Expert credentials verified for session. Welcome back!');
      return;
    }

    loginAsRole('student', email);
    showToast('Signed in as Student');
  };

  const handleCreateAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (roleChoice === 'student') {
      registerStudent({
        name: fullName.trim() || 'New Student',
        email: email.trim(),
        phone,
        grade,
        city
      });
      return;
    }

    if (!linkedinId.trim()) {
      setCertError('Please provide your LinkedIn ID or profile URL.');
      return;
    }
    if (certifications.length === 0) {
      setCertError('Please upload at least one qualification/certification document.');
      return;
    }

    const specs: SubjectCategory[] = specializations.length ? specializations : ['Mathematics'];
    registerExpert({
      name: fullName.trim() || 'Dr. New Expert',
      email: email.trim(),
      phone,
      linkedinId: linkedinId.trim(),
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&h=300&fit=crop&crop=face',
      qualification,
      degreeLevel,
      institution,
      degreeDetails: `${qualification} (${institution})`,
      primarySubject: specs[0],
      specializations: specs,
      topics: specs.map((s) => `${s} Problem Solving`),
      yearsExperience,
      pricePerMin,
      fixedSessionPrice: pricePerMin * 22,
      methods: ['video', 'audio', 'chat'],
      documents: certifications,
      bio: `${qualification} from ${institution} with ${yearsExperience} years of academic mentoring experience.`,
      languages: ['English', 'Hindi'],
      area: `${city}, India`
    });
  };

  const handleGoogleSignIn = () => {
    if (roleChoice === 'expert' && (!linkedinId.trim() || certifications.length === 0)) {
      setCertError('Please enter your LinkedIn ID and upload certifications before continuing with Google as an Expert.');
      return;
    }
    loginAsRole(
      roleChoice,
      email,
      undefined,
      roleChoice === 'expert'
        ? { linkedinId: linkedinId.trim(), documents: certifications }
        : undefined
    );
    showToast(`Signed in with Google (${roleChoice === 'student' ? 'Student' : 'Expert'})`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/40">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <BrandLogo />
        <span className="text-xs font-medium text-slate-500">Learn with confidence</span>
      </header>

      {/* Main First-Page Login & Create Account Layout */}
      <main className="mx-auto grid max-w-7xl items-start gap-8 px-4 pb-16 pt-2 sm:px-6 lg:grid-cols-12 lg:pt-6">
        {/* Right/Primary Auth Card (First on mobile!) */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="animate-slide-up rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-blue-950/5 sm:p-7">
            {/* 1. Role Switcher: Student vs Academic Expert */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleRoleSwitch('student')}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                  roleChoice === 'student'
                    ? 'bg-blue-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="h-4 w-4" />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('expert')}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                  roleChoice === 'expert'
                    ? 'bg-purple-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="h-4 w-4" />
                <span>Academic Expert</span>
              </button>
            </div>

            {/* 2. Sign In vs Create Account Tabs */}
            {authTab !== 'forgot' && (
              <div className="mt-4 grid grid-cols-2 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => handleTabSwitch('signin')}
                  className={`pb-2.5 text-sm font-bold transition border-b-2 ${
                    authTab === 'signin'
                      ? roleChoice === 'expert'
                        ? 'border-purple-700 text-purple-800'
                        : 'border-blue-900 text-blue-900'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleTabSwitch('create')}
                  className={`pb-2.5 text-sm font-bold transition border-b-2 ${
                    authTab === 'create'
                      ? roleChoice === 'expert'
                        ? 'border-purple-700 text-purple-800'
                        : 'border-blue-900 text-blue-900'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {/* SIGN IN FORM (Student & Expert) */}
            {authTab === 'signin' && (
              <form onSubmit={handleSignInSubmit} className="mt-5 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    {roleChoice === 'student' ? 'Student Sign In' : 'Expert Sign In & Credential Check'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {roleChoice === 'student'
                      ? 'Connect instantly with verified academic specialists nearby'
                      : 'Enter your account credentials, LinkedIn ID, and academic certifications'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Email Address</label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={roleChoice === 'student' ? 'student@university.edu' : 'expert@university.edu'}
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => handleTabSwitch('forgot')}
                      className="text-xs font-semibold text-blue-800 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Expert-only required LinkedIn ID + Certifications Upload */}
                {roleChoice === 'expert' && (
                  <div className="space-y-3 rounded-2xl border border-purple-200 bg-purple-50/50 p-4">
                    <div>
                      <label className="block text-xs font-bold text-purple-950">
                        LinkedIn ID / Profile URL <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative mt-1">
                        <Linkedin className="absolute left-3.5 top-2.5 h-4 w-4 text-blue-700" />
                        <input
                          type="text"
                          required
                          value={linkedinId}
                          onChange={(e) => {
                            setLinkedinId(e.target.value);
                            setCertError('');
                          }}
                          placeholder="e.g. linkedin.com/in/dr-ananya-sharma"
                          className="w-full rounded-xl border border-purple-200 bg-white py-2 pl-10 pr-3 text-sm focus:border-purple-700 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-purple-950">
                          Upload Certifications <span className="text-rose-600">*</span>
                        </label>
                        <span className="text-[11px] text-slate-500">PDF, PNG, JPG</span>
                      </div>

                      <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-purple-400 bg-white px-4 py-3 text-xs font-bold text-purple-800 hover:bg-purple-50 transition">
                        <Upload className="h-4 w-4" />
                        <span>Click to Upload Degree / Teaching Certifications</span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,image/*"
                          onChange={handleCertUpload}
                          className="hidden"
                        />
                      </label>

                      {certifications.length > 0 && (
                        <div className="mt-2 space-y-1.5">
                          {certifications.map((cert, idx) => (
                            <div
                              key={`${cert.name}-${idx}`}
                              className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs"
                            >
                              <span className="flex items-center gap-1.5 truncate font-semibold text-slate-800">
                                <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span className="truncate">{cert.name}</span>
                                <span className="text-[10px] text-slate-400">({cert.sizeLabel})</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => removeCertification(idx)}
                                className="ml-2 text-rose-500 hover:text-rose-700"
                                title="Remove file"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {certError && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 border border-rose-200">
                    {certError}
                  </p>
                )}

                <button
                  type="submit"
                  className={`w-full rounded-xl py-3 text-sm font-bold text-white shadow-md transition ${
                    roleChoice === 'expert'
                      ? 'bg-gradient-to-r from-purple-700 to-blue-900 hover:opacity-95'
                      : 'bg-blue-900 hover:bg-blue-800'
                  }`}
                >
                  {roleChoice === 'student' ? 'Sign In as Student' : 'Verify & Sign In as Expert'}
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="mx-3 text-[11px] font-semibold uppercase text-slate-400">or</span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  Continue with Google
                </button>
              </form>
            )}

            {/* CREATE ACCOUNT FORM (Student & Expert) */}
            {authTab === 'create' && (
              <form onSubmit={handleCreateAccountSubmit} className="mt-5 space-y-3.5">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    {roleChoice === 'student' ? 'Create Student Account' : 'Create Expert Account'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {roleChoice === 'student'
                      ? 'Set up your student profile to find nearby experts'
                      : 'Register with your LinkedIn profile and academic certifications'}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={roleChoice === 'student' ? 'Rohan Sharma' : 'Dr. Kavita Rao'}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Phone Number</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                {roleChoice === 'student' ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Class / Degree / Exam
                      </label>
                      <input
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        placeholder="Class 12 / B.Tech / NEET"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">City</label>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-2xl border border-purple-200 bg-purple-50/40 p-4">
                    <div>
                      <label className="block text-xs font-bold text-purple-950">
                        LinkedIn ID / Profile URL <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative mt-1">
                        <Linkedin className="absolute left-3.5 top-2.5 h-4 w-4 text-blue-700" />
                        <input
                          required
                          value={linkedinId}
                          onChange={(e) => {
                            setLinkedinId(e.target.value);
                            setCertError('');
                          }}
                          placeholder="linkedin.com/in/your-academic-profile"
                          className="w-full rounded-xl border border-purple-200 bg-white py-2 pl-10 pr-3 text-sm focus:border-purple-700 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">Degree Level</label>
                        <select
                          value={degreeLevel}
                          onChange={(e) => setDegreeLevel(e.target.value as typeof degreeLevel)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                        >
                          <option value="PhD">PhD / Doctorate</option>
                          <option value="Professor">Professor / Lecturer</option>
                          <option value="Master's">Master&apos;s / CA / CFA</option>
                          <option value="Bachelor's">Bachelor&apos;s</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">Qualification</label>
                        <input
                          required
                          value={qualification}
                          onChange={(e) => setQualification(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">Institution</label>
                        <input
                          required
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">Exp (yrs)</label>
                          <input
                            type="number"
                            min={1}
                            max={45}
                            value={yearsExperience}
                            onChange={(e) => setYearsExperience(Number(e.target.value))}
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">Rate (₹/m)</label>
                          <input
                            type="number"
                            min={10}
                            max={200}
                            value={pricePerMin}
                            onChange={(e) => setPricePerMin(Number(e.target.value))}
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Specializations</label>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {SUBJECT_CATEGORIES.slice(0, 8).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => toggleSubject(s)}
                            className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                              specializations.includes(s)
                                ? 'border-purple-700 bg-purple-700 text-white'
                                : 'border-slate-200 bg-white text-slate-600'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-purple-950">
                        Upload Certifications (Degree / Teaching Proof) <span className="text-rose-600">*</span>
                      </label>
                      <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-purple-400 bg-white px-3 py-2.5 text-xs font-bold text-purple-800 hover:bg-purple-50 transition">
                        <Upload className="h-4 w-4" />
                        <span>Upload Certifications (PDF / Image)</span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,image/*"
                          onChange={handleCertUpload}
                          className="hidden"
                        />
                      </label>

                      {certifications.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {certifications.map((cert, idx) => (
                            <div
                              key={`${cert.name}-${idx}`}
                              className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs"
                            >
                              <span className="flex items-center gap-1.5 truncate font-semibold text-slate-800">
                                <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span className="truncate">{cert.name}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => removeCertification(idx)}
                                className="ml-2 text-rose-500 hover:text-rose-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {certError && (
                  <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 border border-rose-200">
                    {certError}
                  </p>
                )}

                <button
                  type="submit"
                  className={`w-full rounded-xl py-3 text-sm font-bold text-white shadow-md transition ${
                    roleChoice === 'expert'
                      ? 'bg-gradient-to-r from-purple-700 to-blue-900 hover:opacity-95'
                      : 'bg-gradient-to-r from-blue-900 to-purple-700 hover:opacity-95'
                  }`}
                >
                  {roleChoice === 'student'
                    ? 'Create Student Account'
                    : 'Create Expert Account & Submit Certifications'}
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD */}
            {authTab === 'forgot' && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-purple-700" />
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    Reset Password
                  </h2>
                </div>
                {forgotSent ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                    <div className="flex items-center gap-2 font-bold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Reset Link Dispatched (Demo)
                    </div>
                    <p className="mt-1">
                      Check <span className="font-semibold">{email}</span> for password recovery instructions.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setForgotSent(true);
                    }}
                    className="space-y-3"
                  >
                    <p className="text-xs text-slate-500">
                      Enter your registered email and we will send a recovery link.
                    </p>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-blue-900 py-2.5 text-sm font-bold text-white"
                    >
                      Send Reset Link
                    </button>
                  </form>
                )}
                <button
                  onClick={() => handleTabSwitch('signin')}
                  className="w-full text-center text-xs font-semibold text-blue-800 hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Left Value Proposition & Platform Highlights */}
        <div className="order-2 lg:order-1 lg:col-span-6 lg:pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            UN SDG 4 • Quality Education On-Demand
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:leading-[1.08]">
            Your Doubt.{' '}
            <span className="bg-gradient-to-r from-blue-900 via-blue-700 to-purple-700 bg-clip-text text-transparent">
              The Right Expert.
            </span>{' '}
            Instantly.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Connect with verified PhD holders, professors, and subject specialists near you in
            minutes. Book via live map discovery, Instant Doubt SOS AI matching, or 1-on-1 video,
            audio, and whiteboard chat starting at <span className="font-bold text-blue-950">₹14/min</span>.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div>
              <p className="font-display text-xl font-extrabold text-blue-950 sm:text-2xl">18+</p>
              <p className="text-[11px] text-slate-500">Verified PhDs & Mentors</p>
            </div>
            <div>
              <p className="font-display text-xl font-extrabold text-purple-700 sm:text-2xl">~2 min</p>
              <p className="text-[11px] text-slate-500">Avg. Match Response</p>
            </div>
            <div>
              <p className="font-display text-xl font-extrabold text-emerald-600 sm:text-2xl">₹14/m</p>
              <p className="text-[11px] text-slate-500">Accessible Guidance</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <BadgeCheck className="h-4 w-4 text-blue-700" />
                Verified Experts Only
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Every expert submits LinkedIn credentials and degree certificates reviewed by EduTech Admins.
              </p>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
                <Zap className="h-4 w-4 text-purple-700" />
                Instant Doubt SOS AI
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Snap a question photo, upload a PDF, or record voice to match the best human expert.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
