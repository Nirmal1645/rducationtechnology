import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Eraser,
  FileText,
  Flag,
  Heart,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  MicOff,
  PenTool,
  Phone,
  PhoneOff,
  Send,
  Sparkles,
  Star,
  Trash2,
  Video,
  VideoOff
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateExpertChatReply } from '../services/aiAssistant';
import { WebRTCSessionAdapter } from '../services/webrtcAdapter';

export const LiveConsultationRoom: React.FC = () => {
  const {
    currentUser,
    consultations,
    activeConsultationId,
    experts,
    students,
    addChatMessage,
    completeConsultation,
    submitReview,
    submitReport,
    toggleFavorite,
    setActiveScreen,
    showToast
  } = useApp();

  const consultation =
    consultations.find((c) => c.id === activeConsultationId) ??
    consultations.find((c) => c.status === 'active' || c.status === 'accepted' || c.status === 'upcoming') ??
    consultations[0];

  const expert = experts.find((e) => e.id === consultation?.expertId) ?? experts[0];
  const studentProfile = students.find((s) => s.id === currentUser?.id) ?? students[0];
  const isFavorite = studentProfile?.favorites.includes(expert.id) ?? false;

  const [callMode, setCallMode] = useState<'video' | 'audio' | 'chat'>(
    consultation?.method === 'audio'
      ? 'audio'
      : consultation?.method === 'chat'
      ? 'chat'
      : 'video'
  );
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(consultation?.method === 'video');
  const [elapsedSeconds, setElapsedSeconds] = useState(125);
  const [workspaceTab, setWorkspaceTab] = useState<'chat' | 'whiteboard'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [endingSession, setEndingSession] = useState(false);

  // Post-session review & report state
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Unprofessional communication');
  const [reportDetails, setReportDetails] = useState('');

  // Whiteboard state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [penColor, setPenColor] = useState('#1e3a8a');
  const [eraserOn, setEraserOn] = useState(false);

  // WebRTC adapter ref (optional real camera preview)
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const webrtcRef = useRef<WebRTCSessionAdapter | null>(null);

  const isCompleted = consultation?.status === 'completed';

  // Live session timer
  useEffect(() => {
    if (!consultation || isCompleted) return;
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [consultation?.id, isCompleted]);

  // Acquire local camera preview if video mode & camOn (safe fallback if denied)
  useEffect(() => {
    if (isCompleted || !camOn || callMode !== 'video') {
      webrtcRef.current?.cleanup();
      return;
    }
    const adapter = new WebRTCSessionAdapter();
    webrtcRef.current = adapter;
    adapter.acquireLocalMedia(micOn, true).then((stream) => {
      if (stream && localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    });
    return () => adapter.cleanup();
  }, [camOn, callMode, isCompleted]);

  // Initialize whiteboard hint stroke once when switching to whiteboard
  useEffect(() => {
    if (workspaceTab !== 'whiteboard') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (!canvas.dataset.initialized) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.fillText(`Whiteboard: ${consultation?.topic || 'Live Explanation'}`, 16, 26);
      canvas.dataset.initialized = 'true';
    }
  }, [workspaceTab, consultation?.topic]);

  if (!consultation) {
    return (
      <div className="mx-auto max-w-xl p-8 text-center">
        <p className="text-sm text-slate-600">No active consultation selected.</p>
        <button
          onClick={() => setActiveScreen('student-home')}
          className="mt-4 rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white"
        >
          Go Home
        </button>
      </div>
    );
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    const senderRole = currentUser?.role === 'expert' ? 'expert' : 'student';
    addChatMessage(consultation.id, {
      sender: senderRole,
      senderName: currentUser?.name || consultation.studentName,
      text
    });
    setChatInput('');

    // Simulate contextual academic expert reply if student is messaging
    if (senderRole === 'student') {
      setTimeout(() => {
        const reply = generateExpertChatReply(
          consultation.expertName,
          consultation.subject,
          text
        );
        addChatMessage(consultation.id, {
          sender: 'expert',
          senderName: consultation.expertName,
          text: reply
        });
      }, 900);
    }
  };

  const handleAttachment = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'pdf') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (type === 'image') {
      const reader = new FileReader();
      reader.onload = () => {
        addChatMessage(consultation.id, {
          sender: currentUser?.role === 'expert' ? 'expert' : 'student',
          senderName: currentUser?.name || consultation.studentName,
          text: `Shared an image: ${file.name}`,
          attachment: { name: file.name, type: 'image', previewUrl: String(reader.result) }
        });
      };
      reader.readAsDataURL(file);
    } else {
      addChatMessage(consultation.id, {
        sender: currentUser?.role === 'expert' ? 'expert' : 'student',
        senderName: currentUser?.name || consultation.studentName,
        text: `Shared a PDF document: ${file.name}`,
        attachment: { name: file.name, type: 'pdf' }
      });
    }
  };

  const handleEndSession = async () => {
    setEndingSession(true);
    webrtcRef.current?.cleanup();
    await completeConsultation(consultation.id, elapsedSeconds);
    setEndingSession(false);
    showToast('Session completed! AI summary & receipt generated.');
  };

  // Whiteboard pointer handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const drawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.strokeStyle = eraserOn ? '#ffffff' : penColor;
    ctx.lineWidth = eraserOn ? 14 : 3;
    ctx.lineCap = 'round';
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const stopDraw = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReview(consultation.id, rating, reviewText);
    setReviewSubmitted(true);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport({
      reportedUserName: consultation.expertName,
      reportedUserId: consultation.expertId,
      reason: reportReason,
      details: reportDetails
    });
    setShowReportModal(false);
    setReportDetails('');
  };

  // POST-SESSION VIEW: AI Summary, Payment Receipt, Ratings & Reviews
  if (isCompleted) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        <div className="animate-slide-up space-y-5">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-extrabold text-slate-900">
                    Consultation Completed
                  </h1>
                  <p className="text-xs text-slate-500">
                    {consultation.topic} • {consultation.durationMinutes} mins with {consultation.expertName}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Total Settled (Demo)</p>
                <p className="font-display text-xl font-extrabold text-blue-950">
                  ₹{consultation.totalAmount}
                </p>
              </div>
            </div>
          </div>

          {/* AI Session Summary & Learning Recommendations */}
          {consultation.summary && (
            <div className="rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50/60 via-white to-blue-50/60 p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-700" />
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  AI Session Summary & Notes
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {consultation.summary.notes}
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                    Key Takeaways
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {consultation.summary.keyTakeaways.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-800">
                    <BookOpen className="h-3.5 w-3.5" />
                    Learning Recommendations
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {consultation.summary.recommendations.map((rec) => (
                      <li key={rec} className="flex items-start gap-1.5">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-600" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Ratings, Reviews, Favorite & Report */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={consultation.expertAvatar}
                  alt={consultation.expertName}
                  className="h-12 w-12 rounded-2xl object-cover"
                />
                <div>
                  <h3 className="font-display text-base font-extrabold text-slate-900">
                    Rate {consultation.expertName}
                  </h3>
                  <p className="text-xs text-slate-500">{consultation.expertQualification}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleFavorite(expert.id)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    isFavorite
                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                  {isFavorite ? 'Saved to Favourites' : 'Save Expert'}
                </button>
                <button
                  onClick={() => setShowReportModal(true)}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report
                </button>
              </div>
            </div>

            {reviewSubmitted || consultation.rating ? (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-bold">
                  Rated {consultation.rating || rating}/5 Stars — Thank you for your feedback!
                </p>
                {(consultation.review || reviewText) && (
                  <p className="mt-1 text-xs text-emerald-800">
                    &ldquo;{consultation.review || reviewText}&rdquo;
                  </p>
                )}
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="rounded-lg p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          star <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-slate-700">{rating} / 5 Stars</span>
                </div>

                <textarea
                  rows={2}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="How clearly did the expert resolve your doubt?"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-blue-700 focus:outline-none"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    Submit Rating & Review
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveScreen(
                        currentUser?.role === 'expert' ? 'expert-dashboard' : 'student-home'
                      )
                    }
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Back to Dashboard
                  </button>
                </div>
              </form>
            )}

            {(reviewSubmitted || consultation.rating) && (
              <button
                onClick={() =>
                  setActiveScreen(
                    currentUser?.role === 'expert' ? 'expert-dashboard' : 'student-home'
                  )
                }
                className="mt-4 w-full rounded-xl bg-blue-900 py-3 text-sm font-bold text-white hover:bg-blue-800"
              >
                Return to Dashboard
              </button>
            )}
          </div>
        </div>

        {/* Report Modal */}
        {showReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <form
              onSubmit={handleReportSubmit}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-3"
            >
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Report Inappropriate Behaviour
              </h3>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option>Unprofessional communication</option>
                <option>Expert did not join on time</option>
                <option>Incorrect or unhelpful explanation</option>
                <option>Harassment or policy violation</option>
              </select>
              <textarea
                rows={3}
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Provide details for our Trust & Safety team..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // LIVE CONSULTATION VIEW
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-4 sm:px-6 md:pb-8">
      {/* Top Session Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <img
            src={consultation.expertAvatar}
            alt={consultation.expertName}
            className="h-11 w-11 rounded-xl object-cover"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-display text-sm font-extrabold text-slate-900 sm:text-base">
                {consultation.expertName}
              </h1>
              {expert.verificationStatus === 'Verified' && (
                <BadgeCheck className="h-4 w-4 text-blue-700" />
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {consultation.subject} • {consultation.topic}
            </p>
          </div>
        </div>

        {/* Mode Switcher + Timer + End Session */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {[
              { id: 'video' as const, label: 'Video', icon: <Video className="h-3.5 w-3.5" /> },
              { id: 'audio' as const, label: 'Audio', icon: <Phone className="h-3.5 w-3.5" /> },
              { id: 'chat' as const, label: 'Chat', icon: <MessageSquare className="h-3.5 w-3.5" /> }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setCallMode(m.id);
                  if (m.id === 'video') setCamOn(true);
                }}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold transition ${
                  callMode === m.id ? 'bg-blue-900 text-white' : 'text-slate-600'
                }`}
              >
                {m.icon}
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-emerald-400">
            {formatTime(elapsedSeconds)}
          </div>

          <button
            onClick={handleEndSession}
            disabled={endingSession}
            className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-rose-700"
          >
            <PhoneOff className="h-3.5 w-3.5" />
            <span>{endingSession ? 'Finishing...' : 'End Session'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Consultation Workspace */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Left: Call Stage (Video / Audio / WebRTC Ready) */}
        {callMode !== 'chat' && (
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-slate-950 p-4 text-white shadow-lg">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>WebRTC Encrypted Room (Demo Signaling)</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-emerald-300">
                HD {callMode.toUpperCase()}
              </span>
            </div>

            <div className="relative my-4 flex min-h-[240px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-950 via-slate-900 to-purple-950 p-6 text-center">
              <img
                src={consultation.expertAvatar}
                alt={consultation.expertName}
                className={`h-24 w-24 rounded-3xl object-cover ring-4 ring-emerald-400/50 ${
                  callMode === 'audio' ? 'animate-pulse' : ''
                }`}
              />
              <p className="mt-3 font-display text-base font-bold">{consultation.expertName}</p>
              <p className="text-xs text-blue-200">{consultation.expertQualification}</p>
              <p className="mt-2 rounded-full bg-white/10 px-3 py-1 text-[11px] text-emerald-300">
                {callMode === 'video' ? 'Explaining on live whiteboard' : 'Voice channel connected'}
              </p>

              {/* Self Camera PiP */}
              {callMode === 'video' && camOn && (
                <div className="absolute bottom-3 right-3 h-20 w-28 overflow-hidden rounded-xl border border-white/25 bg-slate-800 shadow-lg">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-1 left-1.5 rounded bg-black/60 px-1 text-[9px] text-white">
                    You
                  </span>
                </div>
              )}
            </div>

            {/* Mic & Camera Controls */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setMicOn((m) => !m)}
                className={`flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                  micOn ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-rose-600 text-white'
                }`}
                title={micOn ? 'Mute Mic' : 'Unmute Mic'}
              >
                {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </button>

              {callMode === 'video' && (
                <button
                  onClick={() => setCamOn((c) => !c)}
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                    camOn ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-rose-600 text-white'
                  }`}
                  title={camOn ? 'Turn Camera Off' : 'Turn Camera On'}
                >
                  {camOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                </button>
              )}

              <button
                onClick={() => setWorkspaceTab(workspaceTab === 'chat' ? 'whiteboard' : 'chat')}
                className="flex items-center gap-1.5 rounded-2xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-500"
              >
                <PenTool className="h-4 w-4" />
                {workspaceTab === 'whiteboard' ? 'Show Chat' : 'Open Whiteboard'}
              </button>
            </div>
          </div>
        )}

        {/* Right: Chat & Interactive Whiteboard */}
        <div
          className={`${
            callMode === 'chat' ? 'lg:col-span-12' : 'lg:col-span-7'
          } flex flex-col rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden`}
        >
          {/* Tabs */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <div className="flex gap-1.5">
              <button
                onClick={() => setWorkspaceTab('chat')}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  workspaceTab === 'chat'
                    ? 'bg-blue-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Live Chat ({consultation.messages.length})
              </button>
              <button
                onClick={() => setWorkspaceTab('whiteboard')}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  workspaceTab === 'whiteboard'
                    ? 'bg-purple-700 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <PenTool className="h-3.5 w-3.5" />
                Interactive Whiteboard
              </button>
            </div>

            <span className="text-[11px] font-semibold text-slate-500">
              ₹{expert.pricePerMin}/min • {consultation.paymentModel}
            </span>
          </div>

          {workspaceTab === 'chat' ? (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[380px] min-h-[300px] bg-slate-50/40">
                {consultation.messages.map((msg) => {
                  const isSelf =
                    (currentUser?.role === 'expert' && msg.sender === 'expert') ||
                    (currentUser?.role !== 'expert' && msg.sender === 'student');
                  if (msg.sender === 'system') {
                    return (
                      <div key={msg.id} className="text-center">
                        <span className="inline-block rounded-full bg-slate-200/80 px-3 py-1 text-[11px] font-medium text-slate-600">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                    >
                      <span className="mb-0.5 text-[10px] font-semibold text-slate-400">
                        {msg.senderName} • {msg.timestamp}
                      </span>
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs ${
                          isSelf
                            ? 'bg-blue-900 text-white rounded-br-xs'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                        }`}
                      >
                        <p>{msg.text}</p>
                        {msg.attachment?.type === 'image' && msg.attachment.previewUrl && (
                          <img
                            src={msg.attachment.previewUrl}
                            alt={msg.attachment.name}
                            className="mt-2 max-h-40 rounded-xl object-cover"
                          />
                        )}
                        {msg.attachment?.type === 'pdf' && (
                          <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-black/10 px-2.5 py-1.5 text-xs font-semibold">
                            <FileText className="h-4 w-4" />
                            <span>{msg.attachment.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Message & Attachment Composer */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
              >
                <label
                  className="cursor-pointer rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-800"
                  title="Share Image"
                >
                  <ImageIcon className="h-5 w-5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleAttachment(e, 'image')}
                    className="hidden"
                  />
                </label>
                <label
                  className="cursor-pointer rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-purple-800"
                  title="Share PDF"
                >
                  <FileText className="h-5 w-5" />
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => handleAttachment(e, 'pdf')}
                    className="hidden"
                  />
                </label>
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a follow-up question or share steps..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-900 text-white hover:bg-blue-800"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            /* Interactive HTML5 Canvas Whiteboard */
            <div className="p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {['#1e3a8a', '#7c3aed', '#059669', '#0f172a'].map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setPenColor(c);
                        setEraserOn(false);
                      }}
                      style={{ backgroundColor: c }}
                      className={`h-7 w-7 rounded-full ring-2 transition ${
                        !eraserOn && penColor === c ? 'ring-slate-900 scale-110' : 'ring-transparent'
                      }`}
                    />
                  ))}
                  <button
                    onClick={() => setEraserOn((v) => !v)}
                    className={`flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold ${
                      eraserOn
                        ? 'border-blue-900 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    Eraser
                  </button>
                </div>

                <button
                  onClick={clearCanvas}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Board
                </button>
              </div>

              <canvas
                ref={canvasRef}
                width={720}
                height={340}
                onPointerDown={startDraw}
                onPointerMove={drawMove}
                onPointerUp={stopDraw}
                onPointerLeave={stopDraw}
                className="w-full touch-none rounded-2xl border border-slate-200 bg-white shadow-inner cursor-crosshair"
              />
              <p className="mt-2 text-[11px] text-slate-400">
                Draw equations, circuit diagrams, or graphs directly with mouse or touch.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
