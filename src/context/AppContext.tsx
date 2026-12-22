import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppScreen,
  AvailabilityStatus,
  ChatMessage,
  ConnectionMethod,
  Consultation,
  Expert,
  ExpertDocument,
  GeoLocation,
  PaymentModel,
  PaymentRecord,
  ReportItem,
  StudentProfile,
  SubjectCategory,
  UserRole,
  VerificationStatus
} from '../types/EduTech';
import {
  INITIAL_CONSULTATIONS,
  INITIAL_EXPERTS,
  INITIAL_PAYMENTS,
  INITIAL_REPORTS,
  INITIAL_STUDENTS
} from '../data/seedData';
import { generateSessionSummaryAI } from '../services/aiAssistant';

export interface ActiveUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface AppState {
  currentUser: ActiveUser | null;
  activeScreen: AppScreen;
  experts: Expert[];
  students: StudentProfile[];
  consultations: Consultation[];
  reports: ReportItem[];
  payments: PaymentRecord[];
  activeConsultationId: string | null;
  studentLocation: GeoLocation;
  preselectedSubject: SubjectCategory | '';
  preselectedExpertId: string | null;
  toastMessage: string | null;
}

interface AppContextValue extends AppState {
  setActiveScreen: (screen: AppScreen) => void;
  setActiveConsultationId: (id: string | null) => void;
  setPreselectedSubject: (subject: SubjectCategory | '') => void;
  setPreselectedExpertId: (id: string | null) => void;
  setStudentLocation: (loc: GeoLocation) => void;
  showToast: (msg: string) => void;
  loginAsRole: (
    role: UserRole,
    email?: string,
    customName?: string,
    expertCredentials?: { linkedinId?: string; documents?: ExpertDocument[] }
  ) => void;
  registerStudent: (data: { name: string; email: string; phone: string; grade: string; city: string }) => void;
  registerExpert: (data: Omit<Expert, 'id' | 'rating' | 'reviewCount' | 'completedSessions' | 'availability' | 'responseTimeMins' | 'verificationStatus' | 'totalEarnings' | 'reviews' | 'location'> & { area: string }) => Expert;
  logout: () => void;
  switchDemoRole: (role: UserRole) => void;
  toggleFavorite: (expertId: string) => void;
  toggleExpertAvailability: (expertId: string, availability: AvailabilityStatus) => void;
  verifyExpert: (expertId: string, status: VerificationStatus, note?: string) => void;
  createConsultation: (payload: {
    expertId: string;
    subject: SubjectCategory;
    topic: string;
    description: string;
    method: ConnectionMethod;
    paymentModel: PaymentModel;
    durationMinutes: number;
    expertAmount: number;
    platformFee: number;
    totalAmount: number;
    paymentMethodLabel?: string;
  }) => Consultation;
  updateConsultationStatus: (id: string, status: Consultation['status']) => void;
  addChatMessage: (consultationId: string, msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  completeConsultation: (id: string, elapsedSeconds: number) => Promise<void>;
  submitReview: (consultationId: string, rating: number, review: string) => void;
  submitReport: (payload: { reportedUserName: string; reportedUserId: string; reason: string; details: string }) => void;
  updateReportStatus: (id: string, status: ReportItem['status']) => void;
  toggleStudentStatus: (studentId: string) => void;
  upgradeSubscription: (plan: StudentProfile['subscriptionPlan'], amountInr: number, method: string) => void;
  simulateIncomingExpertRequest: (expertId: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'EduTech_demo_state_v1';

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): Omit<AppState, 'toastMessage'> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        // Always open at the sign-in screen; persisted demo data remains available after sign-in.
        currentUser: null,
        activeScreen: 'landing',
        experts: parsed.experts ?? INITIAL_EXPERTS,
        students: parsed.students ?? INITIAL_STUDENTS,
        consultations: parsed.consultations ?? INITIAL_CONSULTATIONS,
        reports: parsed.reports ?? INITIAL_REPORTS,
        payments: parsed.payments ?? INITIAL_PAYMENTS,
        activeConsultationId: parsed.activeConsultationId ?? null,
        studentLocation: parsed.studentLocation ?? INITIAL_STUDENTS[0].location,
        preselectedSubject: '',
        preselectedExpertId: null
      };
    }
  } catch {
    // ignore corrupted localStorage
  }

  return {
    currentUser: null,
    activeScreen: 'landing',
    experts: INITIAL_EXPERTS,
    students: INITIAL_STUDENTS,
    consultations: INITIAL_CONSULTATIONS,
    reports: INITIAL_REPORTS,
    payments: INITIAL_PAYMENTS,
    activeConsultationId: null,
    studentLocation: INITIAL_STUDENTS[0].location,
    preselectedSubject: '',
    preselectedExpertId: null
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => ({
    ...loadInitialState(),
    toastMessage: null
  }));

  useEffect(() => {
    try {
      const toPersist = {
        currentUser: state.currentUser,
        activeScreen: state.activeScreen,
        experts: state.experts,
        students: state.students,
        consultations: state.consultations,
        reports: state.reports,
        payments: state.payments,
        activeConsultationId: state.activeConsultationId,
        studentLocation: state.studentLocation
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch {
      // ignore storage quota errors
    }
  }, [
    state.currentUser,
    state.activeScreen,
    state.experts,
    state.students,
    state.consultations,
    state.reports,
    state.payments,
    state.activeConsultationId,
    state.studentLocation
  ]);

  const showToast = (msg: string) => {
    setState((prev) => ({ ...prev, toastMessage: msg }));
    setTimeout(() => {
      setState((prev) => (prev.toastMessage === msg ? { ...prev, toastMessage: null } : prev));
    }, 3400);
  };

  const setActiveScreen = (screen: AppScreen) => {
    setState((prev) => ({ ...prev, activeScreen: screen }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setActiveConsultationId = (id: string | null) =>
    setState((prev) => ({ ...prev, activeConsultationId: id }));

  const setPreselectedSubject = (subject: SubjectCategory | '') =>
    setState((prev) => ({ ...prev, preselectedSubject: subject }));

  const setPreselectedExpertId = (id: string | null) =>
    setState((prev) => ({ ...prev, preselectedExpertId: id }));

  const setStudentLocation = (loc: GeoLocation) =>
    setState((prev) => ({ ...prev, studentLocation: loc }));

  const loginAsRole = (
    role: UserRole,
    email?: string,
    customName?: string,
    expertCredentials?: { linkedinId?: string; documents?: ExpertDocument[] }
  ) => {
    setState((prev) => {
      if (role === 'admin') {
        return {
          ...prev,
          currentUser: {
            id: 'admin-1',
            name: customName || 'Vikram Menon (Admin)',
            email: email || 'admin@EduTech.in',
            role: 'admin'
          },
          activeScreen: 'admin-dashboard'
        };
      }
      if (role === 'expert') {
        const matchedExpert =
          prev.experts.find((e) => email && e.email.toLowerCase() === email.toLowerCase()) ||
          prev.experts[0];
        const updatedExperts = expertCredentials
          ? prev.experts.map((e) =>
              e.id === matchedExpert.id
                ? {
                    ...e,
                    linkedinId: expertCredentials.linkedinId || e.linkedinId,
                    documents:
                      expertCredentials.documents && expertCredentials.documents.length > 0
                        ? [...expertCredentials.documents, ...e.documents.filter((d) => !expertCredentials.documents!.some((nd) => nd.name === d.name))]
                        : e.documents
                  }
                : e
            )
          : prev.experts;
        return {
          ...prev,
          experts: updatedExperts,
          currentUser: {
            id: matchedExpert.id,
            name: customName || matchedExpert.name,
            email: matchedExpert.email,
            role: 'expert',
            avatar: matchedExpert.avatar
          },
          activeScreen: 'expert-dashboard'
        };
      }
      const stu =
        prev.students.find((s) => email && s.email.toLowerCase() === email.toLowerCase()) ||
        prev.students[0];
      return {
        ...prev,
        currentUser: {
          id: stu.id,
          name: customName || stu.name,
          email: stu.email,
          role: 'student'
        },
        studentLocation: stu.location,
        activeScreen: 'student-home'
      };
    });
  };

  const switchDemoRole = (role: UserRole) => {
    loginAsRole(role);
    showToast(
      role === 'student'
        ? 'Switched to Student View (Aarav Kulkarni)'
        : role === 'expert'
        ? 'Switched to Expert View (Dr. Ananya Sharma)'
        : 'Switched to Admin View'
    );
  };

  const registerStudent = (data: {
    name: string;
    email: string;
    phone: string;
    grade: string;
    city: string;
  }) => {
    const newStu: StudentProfile = {
      id: `stu-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone || '+91 98000 12345',
      grade: data.grade || 'College Student',
      city: data.city || 'Bengaluru',
      location: { lat: 12.971, lng: 77.601, area: `Central ${data.city || 'Bengaluru'}`, city: data.city || 'Bengaluru' },
      favorites: [],
      subscriptionPlan: 'Pay-As-You-Go',
      status: 'active'
    };
    setState((prev) => ({
      ...prev,
      students: [newStu, ...prev.students],
      currentUser: { id: newStu.id, name: newStu.name, email: newStu.email, role: 'student' },
      studentLocation: newStu.location,
      activeScreen: 'student-home'
    }));
    showToast(`Welcome to EduTech, ${newStu.name}!`);
  };

  const registerExpert: AppContextValue['registerExpert'] = (data) => {
    const newExpert: Expert = {
      id: `exp-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      linkedinId: data.linkedinId,
      avatar: data.avatar,
      qualification: data.qualification,
      degreeLevel: data.degreeLevel,
      institution: data.institution,
      degreeDetails: data.degreeDetails,
      primarySubject: data.primarySubject,
      specializations: data.specializations,
      topics: data.topics,
      yearsExperience: data.yearsExperience,
      rating: 0,
      reviewCount: 0,
      completedSessions: 0,
      pricePerMin: data.pricePerMin,
      fixedSessionPrice: data.fixedSessionPrice,
      availability: 'offline',
      responseTimeMins: 3,
      location: {
        lat: 12.96 + (Math.random() - 0.5) * 0.04,
        lng: 77.61 + (Math.random() - 0.5) * 0.04,
        area: data.area || 'Indiranagar, Bengaluru',
        city: 'Bengaluru'
      },
      methods: data.methods,
      verificationStatus: 'Pending Verification',
      documents: data.documents,
      bio: data.bio,
      languages: data.languages,
      totalEarnings: 0,
      reviews: []
    };

    setState((prev) => ({
      ...prev,
      experts: [newExpert, ...prev.experts],
      currentUser: {
        id: newExpert.id,
        name: newExpert.name,
        email: newExpert.email,
        role: 'expert',
        avatar: newExpert.avatar
      },
      activeScreen: 'expert-dashboard'
    }));
    showToast('Application submitted! Pending Admin Verification.');
    return newExpert;
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      currentUser: null,
      activeScreen: 'landing',
      activeConsultationId: null
    }));
  };

  const toggleFavorite = (expertId: string) => {
    setState((prev) => {
      const stuId = prev.currentUser?.role === 'student' ? prev.currentUser.id : prev.students[0].id;
      const students = prev.students.map((s) => {
        if (s.id !== stuId) return s;
        const exists = s.favorites.includes(expertId);
        return {
          ...s,
          favorites: exists ? s.favorites.filter((id) => id !== expertId) : [...s.favorites, expertId]
        };
      });
      return { ...prev, students };
    });
  };

  const toggleExpertAvailability = (expertId: string, availability: AvailabilityStatus) => {
    setState((prev) => ({
      ...prev,
      experts: prev.experts.map((e) => (e.id === expertId ? { ...e, availability } : e))
    }));
    showToast(`Availability updated to ${availability.toUpperCase()}`);
  };

  const verifyExpert = (expertId: string, status: VerificationStatus, note = '') => {
    setState((prev) => ({
      ...prev,
      experts: prev.experts.map((e) =>
        e.id === expertId
          ? {
              ...e,
              verificationStatus: status,
              verificationNote: note,
              availability: status === 'Verified' ? 'online' : 'offline'
            }
          : e
      )
    }));
    showToast(`Expert marked as ${status}`);
  };

  const createConsultation: AppContextValue['createConsultation'] = (payload) => {
    const expert = state.experts.find((e) => e.id === payload.expertId) ?? state.experts[0];
    const studentId = state.currentUser?.role === 'student' ? state.currentUser.id : state.students[0].id;
    const studentName = state.currentUser?.role === 'student' ? state.currentUser.name : state.students[0].name;

    const newCons: Consultation = {
      id: `cons-${Date.now()}`,
      studentId,
      studentName,
      expertId: expert.id,
      expertName: expert.name,
      expertAvatar: expert.avatar,
      expertQualification: expert.qualification,
      subject: payload.subject,
      topic: payload.topic || `${payload.subject} Doubt`,
      description: payload.description || 'Instant consultation request.',
      method: payload.method,
      status: 'pending',
      paymentModel: payload.paymentModel,
      durationMinutes: payload.durationMinutes,
      expertAmount: payload.expertAmount,
      platformFee: payload.platformFee,
      totalAmount: payload.totalAmount,
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'system',
          senderName: 'EduTech',
          text: `Request sent to ${expert.name} (${payload.method.toUpperCase()}) for ${payload.topic || payload.subject}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    const paymentRec: PaymentRecord = {
      id: `pay-${Date.now()}`,
      orderId: `order_edu_${Date.now().toString().slice(-6)}`,
      studentId,
      expertId: expert.id,
      description: `${expert.name} • ${newCons.topic}`,
      amountInr: payload.totalAmount,
      platformFee: payload.platformFee,
      method: payload.paymentMethodLabel || 'UPI • Razorpay Demo',
      status: 'paid',
      createdAt: new Date().toISOString()
    };

    setState((prev) => ({
      ...prev,
      consultations: [newCons, ...prev.consultations],
      payments: [paymentRec, ...prev.payments],
      activeConsultationId: newCons.id
    }));

    return newCons;
  };

  const updateConsultationStatus = (id: string, status: Consultation['status']) => {
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.map((c) => {
        if (c.id !== id) return c;
        const extraMsg: ChatMessage[] =
          status === 'accepted' || status === 'active'
            ? [
                {
                  id: `m-${Date.now()}`,
                  sender: 'expert',
                  senderName: c.expertName,
                  text: `Hi ${c.studentName}! I accepted your request on "${c.topic}". Ready to solve this together!`,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              ]
            : [];
        return {
          ...c,
          status,
          messages: c.messages.some((m) => m.sender === 'expert')
            ? c.messages
            : [...c.messages, ...extraMsg]
        };
      })
    }));
  };

  const addChatMessage = (consultationId: string, msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const fullMsg: ChatMessage = {
      ...msg,
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setState((prev) => ({
      ...prev,
      consultations: prev.consultations.map((c) =>
        c.id === consultationId ? { ...c, messages: [...c.messages, fullMsg] } : c
      )
    }));
  };

  const completeConsultation = async (id: string, elapsedSeconds: number) => {
    const target = state.consultations.find((c) => c.id === id);
    if (!target) return;
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    const summary = await generateSessionSummaryAI({
      subject: target.subject,
      topic: target.topic,
      expertName: target.expertName,
      messages: target.messages,
      durationMinutes: mins
    });

    setState((prev) => {
      const wasCompleted = target.status === 'completed';
      return {
        ...prev,
        consultations: prev.consultations.map((c) =>
          c.id === id ? { ...c, status: 'completed', durationMinutes: mins, summary } : c
        ),
        experts: wasCompleted
          ? prev.experts
          : prev.experts.map((e) =>
              e.id === target.expertId
                ? {
                    ...e,
                    completedSessions: e.completedSessions + 1,
                    totalEarnings: e.totalEarnings + target.expertAmount
                  }
                : e
            )
      };
    });
  };

  const submitReview = (consultationId: string, rating: number, review: string) => {
    setState((prev) => {
      const cons = prev.consultations.find((c) => c.id === consultationId);
      if (!cons) return prev;
      return {
        ...prev,
        consultations: prev.consultations.map((c) =>
          c.id === consultationId ? { ...c, rating, review } : c
        ),
        experts: prev.experts.map((e) => {
          if (e.id !== cons.expertId) return e;
          const nextCount = e.reviewCount + 1;
          const nextRating =
            e.reviewCount === 0
              ? rating
              : Math.round(((e.rating * e.reviewCount + rating) / nextCount) * 10) / 10;
          return {
            ...e,
            rating: nextRating,
            reviewCount: nextCount,
            reviews: [
              {
                id: `rev-${Date.now()}`,
                studentName: cons.studentName,
                rating,
                comment: review || 'Helpful and clear explanation!',
                date: new Date().toISOString().slice(0, 10)
              },
              ...e.reviews
            ]
          };
        })
      };
    });
    showToast('Thank you! Rating & review submitted.');
  };

  const submitReport = (payload: {
    reportedUserName: string;
    reportedUserId: string;
    reason: string;
    details: string;
  }) => {
    const newRep: ReportItem = {
      id: `rep-${Date.now()}`,
      reporterName: state.currentUser?.name || 'Student User',
      reporterRole: state.currentUser?.role === 'expert' ? 'Expert' : 'Student',
      reportedUserName: payload.reportedUserName,
      reportedUserId: payload.reportedUserId,
      reason: payload.reason,
      details: payload.details,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setState((prev) => ({
      ...prev,
      reports: [newRep, ...prev.reports]
    }));
    showToast('Report submitted to Trust & Safety team.');
  };

  const updateReportStatus = (id: string, status: ReportItem['status']) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === id ? { ...r, status } : r))
    }));
    showToast(`Report marked ${status}`);
  };

  const toggleStudentStatus = (studentId: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, status: s.status === 'active' ? 'suspended' : 'active' } : s
      )
    }));
  };

  const upgradeSubscription = (
    plan: StudentProfile['subscriptionPlan'],
    amountInr: number,
    method: string
  ) => {
    const stuId = state.currentUser?.role === 'student' ? state.currentUser.id : state.students[0].id;
    const rec: PaymentRecord = {
      id: `pay-${Date.now()}`,
      orderId: `order_sub_${Date.now().toString().slice(-6)}`,
      studentId: stuId,
      description: `Plan Upgrade • ${plan}`,
      amountInr,
      platformFee: Math.round(amountInr * 0.05),
      method,
      status: 'paid',
      createdAt: new Date().toISOString()
    };
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === stuId ? { ...s, subscriptionPlan: plan } : s)),
      payments: [rec, ...prev.payments]
    }));
    showToast(`Activated ${plan}!`);
  };

  const simulateIncomingExpertRequest = (expertId: string) => {
    const expert = state.experts.find((e) => e.id === expertId) ?? state.experts[0];
    const sampleDoubt = {
      id: `cons-${Date.now()}`,
      studentId: 'stu-2',
      studentName: 'Diya Patel',
      expertId: expert.id,
      expertName: expert.name,
      expertAvatar: expert.avatar,
      expertQualification: expert.qualification,
      subject: expert.primarySubject,
      topic: expert.topics[0] || `${expert.primarySubject} Problem Solving`,
      description: `Need live step-by-step guidance on ${expert.topics[0] || expert.primarySubject} for my upcoming exam.`,
      method: 'video' as ConnectionMethod,
      status: 'pending' as const,
      paymentModel: 'per-minute' as PaymentModel,
      durationMinutes: 15,
      expertAmount: expert.pricePerMin * 15,
      platformFee: Math.round(expert.pricePerMin * 15 * 0.1),
      totalAmount: Math.round(expert.pricePerMin * 15 * 1.1),
      createdAt: new Date().toISOString(),
      messages: []
    };
    setState((prev) => ({
      ...prev,
      consultations: [sampleDoubt, ...prev.consultations]
    }));
    showToast('New live student doubt request received!');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      currentUser: null,
      activeScreen: 'landing',
      experts: INITIAL_EXPERTS,
      students: INITIAL_STUDENTS,
      consultations: INITIAL_CONSULTATIONS,
      reports: INITIAL_REPORTS,
      payments: INITIAL_PAYMENTS,
      activeConsultationId: null,
      studentLocation: INITIAL_STUDENTS[0].location,
      preselectedSubject: '',
      preselectedExpertId: null,
      toastMessage: 'Demo data restored to default.'
    });
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        setActiveScreen,
        setActiveConsultationId,
        setPreselectedSubject,
        setPreselectedExpertId,
        setStudentLocation,
        showToast,
        loginAsRole,
        registerStudent,
        registerExpert,
        logout,
        switchDemoRole,
        toggleFavorite,
        toggleExpertAvailability,
        verifyExpert,
        createConsultation,
        updateConsultationStatus,
        addChatMessage,
        completeConsultation,
        submitReview,
        submitReport,
        updateReportStatus,
        toggleStudentStatus,
        upgradeSubscription,
        simulateIncomingExpertRequest,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
