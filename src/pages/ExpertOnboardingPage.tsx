import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileText, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_CATEGORIES } from '../data/seedData';
import { ConnectionMethod, ExpertDocument, SubjectCategory } from '../types/EduTech';

export const ExpertOnboardingPage: React.FC = () => {
  const { currentUser, registerExpert, setActiveScreen } = useApp();

  const [name, setName] = useState(currentUser?.role === 'expert' ? currentUser.name : '');
  const [email, setEmail] = useState(currentUser?.role === 'expert' ? currentUser.email : '');
  const [phone, setPhone] = useState('+91 98450 ');
  const [avatar, setAvatar] = useState(
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&h=300&fit=crop&crop=face'
  );
  const [qualification, setQualification] = useState('PhD in Physics');
  const [degreeLevel, setDegreeLevel] = useState<'PhD' | "Master's" | "Bachelor's" | 'Professor'>('PhD');
  const [institution, setInstitution] = useState('IIT Delhi');
  const [degreeDetails, setDegreeDetails] = useState('PhD Physics (IIT Delhi), M.Sc Physics');
  const [specializations, setSpecializations] = useState<SubjectCategory[]>(['Physics', 'Mathematics']);
  const [yearsExperience, setYearsExperience] = useState(6);
  const [pricePerMin, setPricePerMin] = useState(22);
  const [fixedSessionPrice, setFixedSessionPrice] = useState(499);
  const [methods, setMethods] = useState<ConnectionMethod[]>(['video', 'audio', 'chat']);
  const [area, setArea] = useState('Koramangala, Bengaluru');
  const [bio, setBio] = useState('');
  const [documents, setDocuments] = useState<ExpertDocument[]>([
    { name: 'Doctorate_Degree_Certificate.pdf', type: 'Degree Document', uploadedAt: '2026-12-15', sizeLabel: '1.2 MB' }
  ]);

  const toggleSubject = (subj: SubjectCategory) => {
    setSpecializations((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const toggleMethod = (m: ConnectionMethod) => {
    setMethods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocuments((prev) => [
      ...prev,
      {
        name: file.name,
        type: 'Supporting Qualification',
        uploadedAt: new Date().toISOString().slice(0, 10),
        sizeLabel: `${Math.max(120, Math.round(file.size / 1024))} KB`
      }
    ]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const specs: SubjectCategory[] = specializations.length ? specializations : ['Mathematics'];
    registerExpert({
      name: name || 'Dr. Rajeshwar Nair',
      email: email || 'rajeshwar@EduTech.in',
      phone,
      avatar,
      qualification,
      degreeLevel,
      institution,
      degreeDetails,
      primarySubject: specs[0],
      specializations: specs,
      topics: specs.map((s) => `${s} Problem Solving`),
      yearsExperience,
      pricePerMin,
      fixedSessionPrice,
      methods: methods.length ? methods : ['video', 'chat'],
      documents,
      bio:
        bio ||
        `${qualification} from ${institution} with ${yearsExperience} years of academic mentoring experience.`,
      languages: ['English', 'Hindi'],
      area
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveScreen(currentUser ? 'expert-dashboard' : 'landing')}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Expert Registration & Verification
          </h1>
          <p className="text-xs text-slate-500">
            Submit your academic credentials for Admin approval to earn the Verified Expert badge.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {/* Photo & Basic Details */}
        <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5">
          <img src={avatar} alt="Profile preview" className="h-16 w-16 rounded-2xl object-cover" />
          <div>
            <label className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
              Upload Profile Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            <p className="mt-1.5 text-[11px] text-slate-400">Clear headshot builds student trust</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. / Prof. Full Name"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="faculty@university.edu"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Phone Number</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">City / Area</label>
            <input
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Academic Credentials */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">Highest Degree Level</label>
            <select
              value={degreeLevel}
              onChange={(e) => setDegreeLevel(e.target.value as typeof degreeLevel)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            >
              <option value="PhD">PhD / Doctorate</option>
              <option value="Professor">Professor / Lecturer</option>
              <option value="Master's">Master&apos;s (M.Tech / M.Sc / MBA / CA)</option>
              <option value="Bachelor's">Bachelor&apos;s (B.Tech / B.Sc)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Qualification Title</label>
            <input
              required
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Institution Name</label>
            <input
              required
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Degree Details</label>
            <input
              value={degreeDetails}
              onChange={(e) => setDegreeDetails(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Specializations */}
        <div>
          <label className="block text-xs font-bold text-slate-700">Areas of Specialization</label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUBJECT_CATEGORIES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSubject(s)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  specializations.includes(s)
                    ? 'border-purple-700 bg-purple-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Experience & Consultation Charges */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-slate-700">Teaching Experience (yrs)</label>
            <input
              type="number"
              min={1}
              max={45}
              value={yearsExperience}
              onChange={(e) => setYearsExperience(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Per-Minute Charge (₹)</label>
            <input
              type="number"
              min={10}
              max={200}
              value={pricePerMin}
              onChange={(e) => setPricePerMin(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Fixed 30m Session (₹)</label>
            <input
              type="number"
              min={150}
              max={5000}
              value={fixedSessionPrice}
              onChange={(e) => setFixedSessionPrice(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Preferred Methods */}
        <div>
          <label className="block text-xs font-bold text-slate-700">Preferred Consultation Methods</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['video', 'audio', 'chat', 'in-person'] as ConnectionMethod[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => toggleMethod(m)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold capitalize ${
                  methods.includes(m)
                    ? 'border-blue-900 bg-blue-900 text-white'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">Short Academic Bio</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Describe your teaching style and exam/university expertise..."
            className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
        </div>

        {/* Supporting Qualification Documents */}
        <div className="rounded-2xl border border-dashed border-blue-300 bg-blue-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-blue-950">
                Supporting Qualification Documents
              </h3>
              <p className="text-[11px] text-slate-600">
                Upload PhD / Master&apos;s certificates or Faculty ID for Admin verification.
              </p>
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-900 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800">
              <Upload className="h-3.5 w-3.5" />
              Upload PDF / Image
              <input type="file" onChange={handleDocUpload} className="hidden" />
            </label>
          </div>
          <div className="mt-3 space-y-1.5">
            {documents.map((d, idx) => (
              <div
                key={`${d.name}-${idx}`}
                className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs border border-blue-100"
              >
                <span className="flex items-center gap-2 font-semibold text-slate-800">
                  <FileText className="h-4 w-4 text-purple-700" />
                  {d.name}
                </span>
                <span className="text-[11px] text-emerald-700 font-semibold">{d.sizeLabel || 'Attached'}</span>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-900 to-purple-700 py-3.5 text-sm font-bold text-white shadow-lg hover:opacity-95"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Submit Application for Verification</span>
        </button>
      </form>
    </div>
  );
};
