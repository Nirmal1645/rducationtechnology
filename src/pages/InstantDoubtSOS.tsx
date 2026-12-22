import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  FileText,
  Lightbulb,
  Mic,
  MicOff,
  Sparkles,
  Upload,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_CATEGORIES } from '../data/seedData';
import { analyzeDoubtAI } from '../services/aiAssistant';
import { rankExperts } from '../services/matchingEngine';
import { DoubtAnalysis, Expert, SubjectCategory } from '../types/EduTech';
import { ExpertCard } from '../components/ExpertCard';
import { ExpertProfileModal } from '../components/ExpertProfileModal';

export const InstantDoubtSOS: React.FC = () => {
  const {
    experts,
    students,
    currentUser,
    studentLocation,
    setActiveScreen,
    setPreselectedSubject,
    setPreselectedExpertId,
    toggleFavorite,
    showToast
  } = useApp();

  const [subject, setSubject] = useState<SubjectCategory | ''>('');
  const [questionText, setQuestionText] = useState(
    'Find the eigenvalues of the symmetric matrix [[4, 1], [1, 4]] and explain why the eigenvectors are orthogonal.'
  );
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [pdfName, setPdfName] = useState<string>('');
  const [recording, setRecording] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DoubtAnalysis | null>(null);
  const [recommended, setRecommended] = useState<Expert[]>([]);
  const [profileExpert, setProfileExpert] = useState<Expert | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const studentProfile = students.find((s) => s.id === currentUser?.id) ?? students[0];
  const favorites = studentProfile?.favorites ?? [];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfName(file.name);
    showToast(`Attached PDF: ${file.name}`);
  };

  const toggleVoiceRecord = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      if (!voiceTranscript) {
        setVoiceTranscript(
          'I need help deriving the equilibrium shift in an IS-LM macroeconomic model when government spending rises.'
        );
      }
      return;
    }

    setRecording(true);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          setVoiceTranscript(
            'Voice Doubt Captured: Step-by-step explanation needed for integration by parts and boundary limits.'
          );
        };
        recorder.start();
      }
    } catch {
      // Fallback simulated voice capture if mic permission unavailable
      setTimeout(() => {
        setVoiceTranscript(
          'Voice Doubt Captured: How do I determine whether an organic reaction proceeds via SN1 or SN2?'
        );
      }, 600);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim() && !imageName && !pdfName && !voiceTranscript) {
      showToast('Please enter a question, upload a file, or record voice.');
      return;
    }
    setAnalyzing(true);
    const res = await analyzeDoubtAI({
      question: questionText,
      subject,
      fileName: imageName || pdfName,
      voiceTranscript
    });
    setAnalysis(res);

    const matched = rankExperts({
      experts,
      subject: res.subject,
      topic: res.topic,
      studentLocation,
      onlyVerified: true
    }).slice(0, 5);

    setRecommended(matched);
    setAnalyzing(false);
  };

  const handleConnectExpert = (exp: Expert) => {
    setPreselectedSubject(analysis?.subject || exp.primarySubject);
    setPreselectedExpertId(exp.id);
    setActiveScreen('find-expert');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-5 sm:px-6 md:pb-12">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveScreen('student-home')}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
              Instant Doubt SOS
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
              <Sparkles className="h-3 w-3" />
              Gemini AI Assist
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Upload a question photo/PDF, speak, or type — AI classifies & matches the best human expert.
          </p>
        </div>
      </div>

      {/* Input Card */}
      <form
        onSubmit={handleAnalyze}
        className="mt-5 rounded-3xl border border-purple-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Subject (Optional — AI Auto-Detects)
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectCategory | '')}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-purple-700 focus:outline-none"
            >
              <option value="">Auto-detect with Gemini AI</option>
              {SUBJECT_CATEGORIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Quick Multimodal Uploads
            </label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-bold text-slate-700 hover:border-purple-400 hover:bg-purple-50 transition">
                <Camera className="h-4 w-4 text-blue-700" />
                <span>Photo</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>

              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-xs font-bold text-slate-700 hover:border-purple-400 hover:bg-purple-50 transition">
                <FileText className="h-4 w-4 text-purple-700" />
                <span>PDF</span>
                <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
              </label>

              <button
                type="button"
                onClick={toggleVoiceRecord}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                  recording
                    ? 'border-rose-500 bg-rose-50 text-rose-700 animate-pulse'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-purple-400'
                }`}
              >
                {recording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-emerald-600" />}
                <span>{recording ? 'Stop' : 'Voice'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Attachments Preview */}
        {(imagePreview || pdfName || voiceTranscript) && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 p-3">
            {imagePreview && (
              <div className="flex items-center gap-2 rounded-xl bg-white p-1.5 border border-slate-200">
                <img src={imagePreview} alt="Question preview" className="h-12 w-12 rounded-lg object-cover" />
                <div className="pr-2">
                  <p className="text-xs font-bold text-slate-800">{imageName}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setImageName('');
                    }}
                    className="text-[11px] font-semibold text-rose-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
            {pdfName && (
              <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 border border-slate-200 text-xs font-semibold text-slate-700">
                <Upload className="h-4 w-4 text-purple-700" />
                <span>{pdfName}</span>
                <button
                  type="button"
                  onClick={() => setPdfName('')}
                  className="text-rose-600 font-bold ml-1"
                >
                  ×
                </button>
              </div>
            )}
            {voiceTranscript && (
              <div className="flex-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                <span className="font-bold">Voice Note: </span>
                {voiceTranscript}
              </div>
            )}
          </div>
        )}

        <div className="mt-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Type Your Doubt / Question
          </label>
          <textarea
            rows={3}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Paste an equation, coding error, finance problem, or essay question..."
            className="mt-1.5 w-full rounded-2xl border border-slate-200 p-3.5 text-sm focus:border-purple-700 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={analyzing}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-900 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-900/20 hover:opacity-95 disabled:opacity-70 transition"
        >
          <Zap className={`h-4 w-4 ${analyzing ? 'animate-spin' : ''}`} />
          <span>
            {analyzing
              ? 'Analyzing Question & Ranking Available Experts...'
              : 'Analyze Doubt & Recommend Top Experts'}
          </span>
        </button>
      </form>

      {/* AI Analysis & Ranked Experts Results */}
      {analysis && (
        <div className="animate-slide-up mt-6 space-y-6">
          {/* AI Classification & Preliminary Learning Assistant */}
          <div className="rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50/70 via-white to-blue-50/70 p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-700 text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-extrabold text-slate-900">
                    Gemini AI Doubt Analysis
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Confidence: {Math.round(analysis.confidence * 100)}% • Assists human matching
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                Difficulty: {analysis.difficultyLevel}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-white p-3 border border-slate-200">
                <p className="text-[10px] font-bold uppercase text-slate-400">Detected Subject</p>
                <p className="mt-0.5 font-display text-sm font-extrabold text-blue-950">
                  {analysis.subject}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-3 border border-slate-200">
                <p className="text-[10px] font-bold uppercase text-slate-400">Specific Topic</p>
                <p className="mt-0.5 font-display text-sm font-extrabold text-purple-800">
                  {analysis.topic}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-3 border border-slate-200">
                <p className="text-[10px] font-bold uppercase text-slate-400">Required Expertise</p>
                <p className="mt-0.5 text-xs font-bold text-emerald-700">
                  {analysis.requiredExpertise}
                </p>
              </div>
            </div>

            {/* Optional AI Preliminary Learning Assistant */}
            <div className="mt-4 rounded-2xl border border-blue-100 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                AI Learning Assistant (Preliminary Starting Hint)
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {analysis.preliminaryExplanation}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {analysis.keyConcepts.map((kc) => (
                  <span
                    key={kc}
                    className="rounded-lg bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-800"
                  >
                    #{kc}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Experts */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  Best Matched Human Experts for Your Doubt
                </h3>
                <p className="text-xs text-slate-500">
                  Ranked by: 1. Subject expertise • 2. Availability • 3. Ratings • 4. Affordability • 5. Distance
                </p>
              </div>
            </div>

            <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recommended.map((exp) => (
                <ExpertCard
                  key={exp.id}
                  expert={exp}
                  showMatchBadge
                  isFavorite={favorites.includes(exp.id)}
                  onToggleFavorite={toggleFavorite}
                  onSelectProfile={setProfileExpert}
                  onBookExpert={handleConnectExpert}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <ExpertProfileModal
        expert={profileExpert}
        isFavorite={profileExpert ? favorites.includes(profileExpert.id) : false}
        onToggleFavorite={toggleFavorite}
        onClose={() => setProfileExpert(null)}
        onBook={handleConnectExpert}
      />
    </div>
  );
};
