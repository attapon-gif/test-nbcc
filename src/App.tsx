import { useState, useEffect } from "react";
import { 
  initialLessons, 
  courseBadges, 
  Lesson, 
  Badge, 
  Inquiry 
} from "./data";
import {
  saveStudentToCloud,
  getStudentFromCloud,
  saveInquiryToCloud,
  listenToInquiriesFromCloud
} from "./firebase";
import Header from "./components/Header";
import LessonsList from "./components/LessonsList";
import StudentPortal from "./components/StudentPortal";
import EnrollModal from "./components/EnrollModal";
import ContactModal from "./components/ContactModal";
import HelpDialog from "./components/HelpDialog";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldCheck, 
  Cloud, 
  Brain, 
  Cpu, 
  CheckCircle, 
  ArrowRight, 
  GraduationCap, 
  Mail, 
  Globe, 
  MessageCircle, 
  BookOpen,
  Trophy,
  Sparkles
} from "lucide-react";

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>("Home");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals & Dialogs
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Core App State
  const [student, setStudent] = useState<{
    name: string;
    email: string;
    studentId: string;
    avatarUrl: string;
    goal: string;
  } | null>(null);

  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const storedStudent = localStorage.getItem("nbcc_student");
      if (storedStudent) {
        setStudent(JSON.parse(storedStudent));
      }

      const storedLessons = localStorage.getItem("nbcc_lessons");
      if (storedLessons) {
        setLessons(JSON.parse(storedLessons));
      }

      const storedBadges = localStorage.getItem("nbcc_badges");
      if (storedBadges) {
        setUnlockedBadges(JSON.parse(storedBadges));
      }

      const storedInquiries = localStorage.getItem("nbcc_inquiries");
      if (storedInquiries) {
        setInquiries(JSON.parse(storedInquiries));
      } else {
        // Pre-populate with a welcome inquiry reply if empty
        const welcomeInq: Inquiry[] = [
          {
            id: "welcome-id",
            topic: "ยินดีต้อนรับเข้าสู่วิชาดิจิทัลกับชีวิต",
            message: "สวัสดีครับนักศึกษาทุกคน ยินดีที่ได้ร่วมชั้นเรียนดิจิทัลสัปดาห์นี้ครับ!",
            date: "1 ก.ค. 2026",
            status: "replied",
            reply: "ขอต้อนรับนักศึกษาเข้าสู่หลักสูตรพัฒนาทักษะความฉลาดดิจิทัลครับ ผม อ.อรรถพล จะดูแลและเป็นที่ปรึกษาให้คำแนะนำตลอดหลักสูตรนี้ สามารถกดเรียน ทำควิซ และปลดล็อกใบรับรองผลทองคำไปใช้ประโยชน์ได้เลยนะครับ!"
          }
        ];
        setInquiries(welcomeInq);
        localStorage.setItem("nbcc_inquiries", JSON.stringify(welcomeInq));
      }
    } catch (e) {
      console.error("Failed to load state from localStorage", e);
    }
  }, []);

  // Real-time inquiries listener & progress loading from Firestore Cloud
  useEffect(() => {
    if (!student) return;

    // Load/sync latest progress from Firestore on load
    const loadProgress = async () => {
      try {
        const cloudProfile = await getStudentFromCloud(student.studentId);
        if (cloudProfile) {
          if (cloudProfile.completedWeeks) {
            const updated = initialLessons.map(l => ({
              ...l,
              completed: cloudProfile.completedWeeks!.includes(l.week)
            }));
            setLessons(updated);
            localStorage.setItem("nbcc_lessons", JSON.stringify(updated));
          }
          if (cloudProfile.unlockedBadges) {
            setUnlockedBadges(cloudProfile.unlockedBadges);
            localStorage.setItem("nbcc_badges", JSON.stringify(cloudProfile.unlockedBadges));
          }
        }
      } catch (err) {
        console.error("Failed to sync profile from Firestore:", err);
      }
    };

    loadProgress();

    // Start real-time listener for inquiries
    const unsubscribe = listenToInquiriesFromCloud(student.studentId, (cloudInquiries) => {
      if (cloudInquiries.length > 0) {
        setInquiries(cloudInquiries);
        localStorage.setItem("nbcc_inquiries", JSON.stringify(cloudInquiries));
      } else {
        // Write the welcome inquiry to cloud so it's initialized on Firestore
        const welcomeInq: Inquiry = {
          id: "welcome-id",
          topic: "ยินดีต้อนรับเข้าสู่วิชาดิจิทัลกับชีวิต",
          message: "สวัสดีครับนักศึกษาทุกคน ยินดีที่ได้ร่วมชั้นเรียนดิจิทัลสัปดาห์นี้ครับ!",
          date: "1 ก.ค. 2026",
          status: "replied",
          reply: "ขอต้อนรับนักศึกษาเข้าสู่หลักสูตรพัฒนาทักษะความฉลาดดิจิทัลครับ ผม อ.อรรถพล จะดูแลและเป็นที่ปรึกษาให้คำแนะนำตลอดหลักสูตรนี้ สามารถกดเรียน ทำควิซ และปลดล็อกใบรับรองผลทองคำไปใช้ประโยชน์ได้เลยนะครับ!"
        };
        saveInquiryToCloud(student.studentId, welcomeInq).catch(console.error);
      }
    });

    return () => unsubscribe();
  }, [student]);

  // Sync state to localStorage
  const saveStudent = (data: typeof student) => {
    setStudent(data);
    if (data) {
      localStorage.setItem("nbcc_student", JSON.stringify(data));
    } else {
      localStorage.removeItem("nbcc_student");
    }
  };

  const saveLessons = (data: Lesson[]) => {
    setLessons(data);
    localStorage.setItem("nbcc_lessons", JSON.stringify(data));
    
    if (student) {
      const completedWeeks = data.filter(l => l.completed).map(l => l.week);
      saveStudentToCloud({
        ...student,
        completedWeeks,
        unlockedBadges
      }).catch(err => console.error("Error syncing lessons to Firestore:", err));
    }
  };

  const saveBadges = (data: string[]) => {
    setUnlockedBadges(data);
    localStorage.setItem("nbcc_badges", JSON.stringify(data));
    
    if (student) {
      const completedWeeks = lessons.filter(l => l.completed).map(l => l.week);
      saveStudentToCloud({
        ...student,
        completedWeeks,
        unlockedBadges: data
      }).catch(err => console.error("Error syncing badges to Firestore:", err));
    }
  };

  const saveInquiries = (data: Inquiry[]) => {
    setInquiries(data);
    localStorage.setItem("nbcc_inquiries", JSON.stringify(data));
  };

  // Check and unlock badges dynamically
  const checkAndUnlockBadges = (updatedLessons: Lesson[]) => {
    const newlyUnlocked = [...unlockedBadges];
    let badgeAdded = false;

    // Helper to check if any of the week numbers are completed
    const isCompleted = (weeks: number[]) => weeks.every(w => updatedLessons.find(l => l.week === w)?.completed);

    // badge-security (Week 2, 3, 4)
    if (!newlyUnlocked.includes("badge-security") && isCompleted([2, 3, 4])) {
      newlyUnlocked.push("badge-security");
      badgeAdded = true;
    }
    // badge-cloud (Week 5, 6)
    if (!newlyUnlocked.includes("badge-cloud") && isCompleted([5, 6])) {
      newlyUnlocked.push("badge-cloud");
      badgeAdded = true;
    }
    // badge-ai (Week 7, 8)
    if (!newlyUnlocked.includes("badge-ai") && isCompleted([7, 8])) {
      newlyUnlocked.push("badge-ai");
      badgeAdded = true;
    }
    // badge-device (Week 9, 10)
    if (!newlyUnlocked.includes("badge-device") && isCompleted([9, 10])) {
      newlyUnlocked.push("badge-device");
      badgeAdded = true;
    }
    // badge-ethics (Week 12, 13, 14)
    if (!newlyUnlocked.includes("badge-ethics") && isCompleted([12, 13, 14])) {
      newlyUnlocked.push("badge-ethics");
      badgeAdded = true;
    }

    if (badgeAdded) {
      saveBadges(newlyUnlocked);
    }
  };

  const handleToggleComplete = (week: number) => {
    const updated = lessons.map(l => {
      if (l.week === week) {
        return { ...l, completed: !l.completed };
      }
      return l;
    });
    saveLessons(updated);
    checkAndUnlockBadges(updated);
  };

  const handleSolveQuiz = (week: number, correct: boolean) => {
    if (correct) {
      // Auto-complete lesson on correct answer to help user progress
      const updated = lessons.map(l => {
        if (l.week === week) {
          return { ...l, completed: true };
        }
        return l;
      });
      saveLessons(updated);
      checkAndUnlockBadges(updated);
    }
  };

  const handleEnrollComplete = async (studentData: {
    name: string;
    email: string;
    studentId: string;
    avatarUrl: string;
    goal: string;
  }) => {
    try {
      // Check if student already exists in Firestore
      const existing = await getStudentFromCloud(studentData.studentId);
      if (existing) {
        const mergedStudentObj = {
          name: existing.name,
          email: existing.email,
          studentId: existing.studentId,
          avatarUrl: existing.avatarUrl,
          goal: existing.goal
        };
        saveStudent(mergedStudentObj);
        
        if (existing.completedWeeks) {
          const updated = initialLessons.map(l => ({
            ...l,
            completed: existing.completedWeeks!.includes(l.week)
          }));
          setLessons(updated);
          localStorage.setItem("nbcc_lessons", JSON.stringify(updated));
        }
        if (existing.unlockedBadges) {
          setUnlockedBadges(existing.unlockedBadges);
          localStorage.setItem("nbcc_badges", JSON.stringify(existing.unlockedBadges));
        }
      } else {
        // New student, save profile to cloud
        await saveStudentToCloud({
          ...studentData,
          completedWeeks: [],
          unlockedBadges: []
        });
        saveStudent(studentData);
      }
    } catch (err) {
      console.error("Firestore enroll error, falling back to local:", err);
      saveStudent(studentData);
    }
    setActiveTab("Lessons"); // transition to lessons to see content
  };

  const handleSendMessage = (topic: string, message: string) => {
    const newInq: Inquiry = {
      id: Math.random().toString(),
      topic,
      message,
      date: "วันนี้",
      status: "pending"
    };
    const updated = [newInq, ...inquiries];
    saveInquiries(updated);

    // Sync to Firestore if logged in
    if (student) {
      saveInquiryToCloud(student.studentId, newInq).catch(err => 
        console.error("Error syncing new inquiry to Firestore:", err)
      );
    }

    // Simulate auto-reply from อ.อรรถพล ฉาไธสง after 4 seconds
    setTimeout(() => {
      setInquiries(prev => {
        const matching = prev.map(item => {
          if (item.id === newInq.id) {
            let answer = "ขอบคุณสำหรับข้อความครับ เรื่องนี้สำคัญมาก ผมจะนำเอกสารแนะนำและแนวทางแก้ไขปัญหาไปอภิปรายเพิ่มเติมในชั้นเรียนด้วยนะครับ";
            if (topic.includes("ลงทะเบียน")) {
              answer = "ยินดีต้อนรับครับ ตรวจสอบแล้วขณะนี้ข้อมูลของท่านถูกบันทึกเข้าระบบเรียนสมบูรณ์แล้ว สามารถดำเนินกิจกรรมทักษะและสะสมตราเกียรติยศต่อได้เลยครับ";
            } else if (topic.includes("รหัสผ่าน")) {
              answer = "ความปลอดภัยส่วนตัวเป็นเรื่องวิกฤตครับ! ข้อแนะนำเบื้องต้นคือเปิดระบบ 2FA (การระบุตัวตน 2 ชั้น) บนโทรศัพท์ และหลีกเลี่ยงการเปิดลิงก์ SMS แปลกปลอมทุกประการครับ";
            } else if (topic.includes("AI")) {
              answer = "การใช้งาน Generative AI ช่วยสรุปความรู้เป็นทักษะที่ยอดเยี่ยมมากครับ ลองเริ่มต้นเขียน Prompt กำหนด Role และ Format ให้ชัดเจนตามสัปดาห์ที่ 7 นะครับ";
            }
            const updatedInq = {
              ...item,
              status: "replied" as const,
              reply: answer
            };
            
            // Sync auto-reply back to Firestore if logged in!
            if (student) {
              saveInquiryToCloud(student.studentId, updatedInq).catch(err =>
                console.error("Error syncing auto-reply to Firestore:", err)
              );
            }
            return updatedInq;
          }
          return item;
        });
        localStorage.setItem("nbcc_inquiries", JSON.stringify(matching));
        return matching;
      });
    }, 4000);
  };

  const handleLogout = () => {
    if (window.confirm("คุณต้องการออกจากระบบและลบข้อมูลจำลองใช่หรือไม่?")) {
      saveStudent(null);
      saveLessons(initialLessons);
      saveBadges([]);
      const welcomeInq: Inquiry[] = [
        {
          id: "welcome-id",
          topic: "ยินดีต้อนรับเข้าสู่วิชาดิจิทัลกับชีวิต",
          message: "สวัสดีครับนักศึกษาทุกคน ยินดีที่ได้ร่วมชั้นเรียนดิจิทัลสัปดาห์นี้ครับ!",
          date: "1 ก.ค. 2026",
          status: "replied",
          reply: "ขอต้อนรับนักศึกษาเข้าสู่หลักสูตรพัฒนาทักษะความฉลาดดิจิทัลครับ ผม อ.อรรถพล จะดูแลและเป็นที่ปรึกษาให้คำแนะนำตลอดหลักสูตรนี้ สามารถกดเรียน ทำควิซ และปลดล็อกใบรับรองผลทองคำไปใช้ประโยชน์ได้เลยนะครับ!"
        }
      ];
      saveInquiries(welcomeInq);
      setActiveTab("Home");
    }
  };

  const handleResetProgress = () => {
    if (window.confirm("คุณต้องการรีเซ็ตประวัติการเรียนทั้งหมดใหม่ใช่หรือไม่?")) {
      saveLessons(initialLessons);
      saveBadges([]);
      setActiveTab("Home");
    }
  };

  const handleMarkAllComplete = () => {
    const completedAll = lessons.map(l => ({ ...l, completed: true }));
    saveLessons(completedAll);
    saveBadges(["badge-security", "badge-cloud", "badge-ai", "badge-device", "badge-ethics"]);
  };

  // Calculate overall dynamic progress
  const completedCount = lessons.filter(l => l.completed).length;
  const progressPercent = Math.round((completedCount / 16) * 100);

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col font-sans selection:bg-blue-600/10 selection:text-blue-900">
      {/* Top Header Component */}
      <Header 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        student={student} 
        onOpenEnroll={() => setIsEnrollOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
        onSearch={(q) => {
          setSearchQuery(q);
          if (q.trim() !== "") {
            setActiveTab("Lessons");
          }
        }}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {activeTab === "Home" && (
            <motion.div
              key="home-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Hero Section */}
              <section className="relative overflow-hidden py-16 md:py-24 px-4 sm:px-8 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row items-center gap-16 relative z-10">
                  {/* Left Column Text Content */}
                  <div className="flex-1 space-y-8 text-center lg:text-left">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-cyan-100 text-[#005266] font-semibold text-xs border border-cyan-200">
                      <GraduationCap className="w-4 h-4 mr-2" />
                      Nong Bua Lamphu Community College
                    </div>

                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-[#003466] tracking-tight leading-tight">
                      ดิจิทัล กับชีวิต <br />
                      <span className="text-cyan-600 font-bold font-sans">(Digital and Life)</span>
                    </h1>

                    <p className="text-sm md:text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
                      ยกระดับทักษะความฉลาดทางดิจิทัล เพื่อการดำรงชีวิตที่ทันสมัยและปลอดภัยในยุคศตวรรษที่ 21 เรียนรู้พื้นฐานที่จำเป็นและการประยุกต์ใช้เทคโนโลยีอย่างสร้างสรรค์
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                      {student ? (
                        <button
                          onClick={() => setActiveTab("Lessons")}
                          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
                        >
                          <span>เข้าสู่บทเรียนกลุ่ม</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => setIsEnrollOpen(true)}
                          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
                        >
                          <span>Get Started</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}

                      {/* Instructor card preview */}
                      <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl shadow-sm max-w-xs">
                        <img
                          src="/src/assets/images/instructor_attapon_1782960392416.jpg"
                          alt="Instructor"
                          className="w-12 h-12 rounded-full object-cover border-2 border-blue-600"
                          referrerPolicy="no-referrer"
                        />
                        <div className="text-left leading-tight">
                          <p className="text-xs font-bold text-slate-800">อ.อรรถพล ฉาไธสง</p>
                          <p className="text-[10px] text-slate-400">Course Instructor</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column Visual Mockup */}
                  <div className="flex-1 relative w-full max-w-md lg:max-w-none">
                    {/* Floating background shape decoration */}
                    <div className="absolute -top-12 -left-12 w-64 h-64 bg-cyan-200/40 rounded-full blur-3xl -z-10" />
                    <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-blue-200/40 rounded-full blur-3xl -z-10" />

                    <div className="relative border border-slate-200/80 rounded-[40px] overflow-hidden shadow-2xl bg-white rotate-1 hover:rotate-0 transition-transform duration-500">
                      {/* Dashboard Image representation */}
                      <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1TKqals16BAOzEkbgDThbSuBEO70tNpLYDgArEzhXMva3ot0yi0X0RPItlcgi7KZEzB0_Mvsd2LN1t8M905mdv3yMbWu_HEv6bGHkWNKbd-dTaoNsUVZv29OSpm3PpL1aTYbrhFseb81iBFhzuaSWwgybnZMzbRFqoiYpZk5c56YNJ8upO8dC6D85GQUh85R6TJ3cA2tmLkfl6IX7ItD2QwqZbBGc67JDKgR_nN-KEc3qp-tLMEfV"
                        alt="Digital and Life Dashboard"
                        className="w-full aspect-[4/3] object-cover"
                      />

                      {/* Dynamic Progress Card matching computed values */}
                      <div className="absolute bottom-6 left-6 right-6 p-6 bg-white/80 backdrop-blur-xl border border-slate-100 rounded-3xl shadow-lg">
                        <div className="flex justify-between items-center mb-2.5">
                          <span className="text-sm font-bold text-blue-900 font-sans">Course Progress</span>
                          <span className="text-xs font-bold text-cyan-600 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-100">
                            {progressPercent}% Comprehensive
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-blue-600 to-cyan-400 h-full transition-all duration-700"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* What Students Will Learn (Bento Grid) */}
              <section className="bg-slate-50 py-20 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto space-y-16">
                  <div className="text-center space-y-3">
                    <h2 className="text-3xl font-extrabold text-blue-900 tracking-tight">What Students Will Learn</h2>
                    <p className="text-sm text-slate-500 max-w-2xl mx-auto font-sans leading-relaxed">
                      ครอบคลุมทุกมิติของการใช้ชีวิตในโลกดิจิทัล ตั้งแต่พื้นฐานความปลอดภัยไปจนถึงการสร้างสรรค์ผลงานเพื่อความก้าวหน้า
                    </p>
                  </div>

                  {/* Bento Grid container */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Card 1: Security & Privacy (8 columns) */}
                    <div className="md:col-span-8 bg-white p-8 rounded-[32px] border border-slate-100 flex flex-col sm:flex-row gap-8 hover:shadow-lg hover:border-blue-200 transition-all duration-300 group">
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl w-max">
                            <ShieldCheck className="w-6 h-6" />
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 leading-tight">Digital Security & Privacy</h3>
                          <p className="text-xs text-slate-500 leading-relaxed font-sans">
                            เรียนรู้วิธีป้องกันตัวเองจากภัยคุกคามทางไซเบอร์ การตั้งรหัสผ่านที่ปลอดภัย และการจัดการข้อมูลส่วนบุคคลในโลกออนไลน์ให้ปลอดภัย 100%
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setActiveTab("Lessons");
                            setSearchQuery("Security");
                          }}
                          className="text-xs font-bold text-blue-600 inline-flex items-center gap-1.5 mt-6 hover:gap-2.5 transition-all text-left"
                        >
                          <span>Learn more</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex-1 bg-slate-100 rounded-2xl overflow-hidden h-44 sm:h-auto min-h-[160px] relative">
                        <img
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPx_1-PQRs954vavtrIxxn6sRorWGFDbhyy9b6TNCVmqx58gJDYqhyrjBRfXxNy6awXVPUHJL-qb0vq-xzjmaIFZV7DjoCmErEYAu5IOsVM0j4BQvo-A4Hm84YN4pgIcVq-bnwXXLotdCCkIw8lLP0He3kwc2ffVUA_LMxYVO3PQ8jmG5nWNEOkGhX-TraeFR9U1Q-tXg1V1cn6LAuKZVuESWkpTTXBPTD_K5GQ6kL0_rmrTROGFj_"
                          alt="Security Shield"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    </div>

                    {/* Card 2: Cloud Literacy (4 columns) */}
                    <div className="md:col-span-4 bg-slate-900 text-white p-8 rounded-[32px] flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300">
                      <div className="space-y-4">
                        <div className="p-3 bg-sky-500/15 text-sky-400 rounded-2xl w-max">
                          <Cloud className="w-6 h-6 animate-pulse" />
                        </div>
                        <h3 className="text-lg font-bold">Cloud Literacy</h3>
                        <p className="text-xs text-slate-400 leading-relaxed font-sans">
                          การทำงานร่วมกันบน Cloud และการใช้เครื่องมือออนไลน์ระดับองค์กร เพื่อเพิ่มประสิทธิภาพในการทำงานและการศึกษาทุกที่ทุกเวลา
                        </p>
                      </div>

                      <div className="mt-8 pt-6 border-t border-slate-800 space-y-2">
                        <div className="flex -space-x-2">
                          <div className="w-8 h-8 rounded-full border-2 border-slate-950 bg-sky-100 text-sky-900 flex items-center justify-center font-bold text-[10px] font-mono">MS</div>
                          <div className="w-8 h-8 rounded-full border-2 border-slate-950 bg-indigo-100 text-indigo-900 flex items-center justify-center font-bold text-[10px] font-mono">GG</div>
                          <div className="w-8 h-8 rounded-full border-2 border-slate-950 bg-cyan-100 text-cyan-900 flex items-center justify-center font-bold text-[10px] font-mono">CP</div>
                        </div>
                        <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono block">
                          Compatible with major platforms
                        </span>
                      </div>
                    </div>

                    {/* Card 3: AI & Critical Thinking (4 columns) */}
                    <div className="md:col-span-4 bg-[#00ccf9]/10 border border-[#00ccf9]/20 p-8 rounded-[32px] hover:shadow-md transition-all">
                      <div className="space-y-4">
                        <div className="p-3 bg-cyan-500/10 text-cyan-700 rounded-2xl w-max">
                          <Brain className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">AI & Critical Thinking</h3>
                        <p className="text-xs text-slate-600 leading-relaxed font-sans">
                          เข้าใจพื้นฐานของปัญญาประดิษฐ์ (AI) และพัฒนาทักษะการคิดเชิงวิพากษ์เพื่อคัดกรองข่าวปลอม ดำรงชีวิตได้อย่างชาญฉลาด
                        </p>
                      </div>
                    </div>

                    {/* Card 4: Device Mastery (4 columns) */}
                    <div className="md:col-span-4 bg-white p-8 rounded-[32px] border border-slate-100 hover:border-slate-200 transition-all flex flex-col justify-between group">
                      <div className="space-y-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-max group-hover:rotate-6 transition-transform">
                          <Cpu className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Device Mastery</h3>
                        <p className="text-xs text-slate-600 leading-relaxed font-sans">
                          การใช้งานระบบปฏิบัติการคอมพิวเตอร์และมือถืออย่างมีประสิทธิภาพสูงสุด พร้อมหลักสูตรการบำรุงรักษาพื้นฐานที่ปลอดภัย
                        </p>
                      </div>
                    </div>

                    {/* Card 5: Intensive Course stats (4 columns) */}
                    <div className="md:col-span-4 bg-indigo-950 text-white p-8 rounded-[32px] text-center flex flex-col justify-center items-center space-y-4">
                      <div>
                        <div className="text-5xl font-black text-indigo-400 font-mono tracking-tight">16</div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-200 font-mono">
                          Weeks of Intensive Learning
                        </p>
                      </div>
                      <button 
                        onClick={() => setActiveTab("Lessons")}
                        className="px-6 py-2.5 bg-white text-indigo-950 font-bold text-xs rounded-full hover:bg-indigo-50 transition-colors shadow-sm"
                      >
                        View Syllabus
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Expert Instruction Section */}
              <section className="py-24 px-4 sm:px-8 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                  {/* Left classroom picture */}
                  <div className="flex-1 relative w-full">
                    <img
                      src="/src/assets/images/classroom_teaching_1782960417778.jpg"
                      alt="Instructor classroom teaching"
                      className="w-full aspect-[4/3] object-cover rounded-[36px] shadow-xl"
                      referrerPolicy="no-referrer"
                    />
                    {/* Floating quote card */}
                    <div className="absolute -bottom-6 -right-6 bg-white/90 backdrop-blur-md p-6 rounded-2xl border border-slate-100 shadow-xl max-w-xs hidden sm:block">
                      <p className="text-sm font-bold text-blue-900 font-sans italic leading-relaxed">
                        "ดิจิทัลไม่ใช่เรื่องไกลตัว แต่คือลมหายใจของยุคใหม่"
                      </p>
                    </div>
                  </div>

                  {/* Right Column details */}
                  <div className="flex-1 space-y-6">
                    <h2 className="text-3xl font-extrabold text-blue-900 tracking-tight">Expert Instruction</h2>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans">
                      หลักสูตรนี้ดูแลและถ่ายทอดโดย <strong className="text-slate-900">อ.อรรถพล ฉาไธสง</strong> ผู้เชี่ยวชาญด้านเทคโนโลยีและคอมพิวเตอร์ ที่มีความตั้งใจส่งมอบความรู้เพื่อพัฒนาทักษะชีวิตของคนในชุมชนหนองบัวลำภูให้พร้อมก้าวสู่โลกสมัยใหม่อย่างมั่นใจ
                    </p>

                    <ul className="space-y-4 py-2">
                      <li className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                        <span className="text-xs font-semibold text-slate-700">ประสบการณ์สอนด้านคอมพิวเตอร์และดิจิทัลกว่า 10 ปี</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                        <span className="text-xs font-semibold text-slate-700">เน้นการเรียนรู้แบบลงมือปฏิบัติจริง (Hands-on Experience)</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                        <span className="text-xs font-semibold text-slate-700">บริการระบบคำปรึกษาแบบตัวต่อตัวผ่านระบบศึกษาออนไลน์</span>
                      </li>
                    </ul>

                    <button
                      onClick={() => setIsHelpOpen(true)}
                      className="inline-flex items-center gap-2 text-blue-600 font-bold text-xs hover:underline pt-2"
                    >
                      <span>Learn more about the instructor</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Call to Action Banner */}
              <section className="py-16 px-4 sm:px-8 max-w-5xl mx-auto">
                <div className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-[#1a4b84] to-[#00677f] text-white p-10 md:p-16 rounded-[40px] text-center space-y-8 shadow-xl">
                  {/* Decorative repeat pattern */}
                  <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <div className="absolute inset-0 bg-repeat" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                  </div>

                  <div className="space-y-4 relative z-10">
                    <h2 className="text-3xl font-extrabold">พร้อมที่จะเริ่มต้นเรียนรู้หรือยัง?</h2>
                    <p className="text-xs md:text-sm text-blue-100 max-w-lg mx-auto font-sans leading-relaxed">
                      เข้าร่วมชั้นเรียนดิจิทัลและร่วมโครงงานสร้างสรรค์กับเพื่อนนักศึกษาในหลักสูตร "ดิจิทัล กับชีวิต" สะสมความคืบหน้า และเตรียมความพร้อมสู่อนาคตที่ไร้ขีดจำกัด
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
                    <button
                      onClick={() => {
                        if (student) {
                          setActiveTab("Lessons");
                        } else {
                          setIsEnrollOpen(true);
                        }
                      }}
                      className="px-8 py-3.5 bg-white text-blue-900 font-bold text-xs rounded-xl hover:bg-slate-100 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md"
                    >
                      ลงทะเบียนตอนนี้
                    </button>
                    <button
                      onClick={() => setIsContactOpen(true)}
                      className="px-8 py-3.5 border-2 border-white/80 text-white font-semibold text-xs rounded-xl hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      ติดต่อสอบถาม
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === "Lessons" && (
            <motion.div
              key="lessons-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="py-12 px-4 sm:px-8 max-w-5xl mx-auto space-y-10"
            >
              <div className="space-y-2">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                  Syllabus & Practice
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">แผนการสอนและควิซประเมินทักษะ</h2>
                <p className="text-xs text-slate-500 font-sans max-w-xl leading-relaxed">
                  เรียนรู้บทเรียนทีละสัปดาห์ ตอบคำถามให้ถูกต้องเพื่อผ่านความประเมินและคว้าใบประกาศนียบัตรทองคำ
                </p>
              </div>

              <LessonsList 
                lessons={lessons}
                onToggleComplete={handleToggleComplete}
                onSolveQuiz={handleSolveQuiz}
                unlockedBadges={unlockedBadges}
              />
            </motion.div>
          )}

          {activeTab === "Profile" && (
            <motion.div
              key="profile-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="py-12 px-4 sm:px-8 max-w-5xl mx-auto"
            >
              <StudentPortal 
                student={student}
                lessons={lessons}
                badges={courseBadges}
                unlockedBadges={unlockedBadges}
                inquiries={inquiries}
                onLogout={handleLogout}
                onResetProgress={handleResetProgress}
                onOpenContact={() => setIsContactOpen(true)}
                onMarkAllComplete={handleMarkAllComplete}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-12 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
          <div className="space-y-2">
            <div className="font-bold text-slate-900 font-sans">Digital and Life Course</div>
            <p className="text-xs text-slate-500 font-sans">
              © 2026 Nong Bua Lamphu Community College. Digital and Life Course.
            </p>
          </div>

          <nav className="flex flex-wrap justify-center gap-6 font-semibold text-xs text-slate-600">
            <button onClick={() => setIsContactOpen(true)} className="hover:text-blue-600">Contact Us</button>
            <a href="#" className="hover:text-blue-600">About College</a>
            <a href="#" className="hover:text-blue-600">Privacy Policy</a>
            <button onClick={() => setIsHelpOpen(true)} className="hover:text-blue-600">Student Portal</button>
          </nav>

          <div className="flex gap-3">
            <a 
              href="#" 
              className="w-10 h-10 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm"
              title="Website"
            >
              <Globe className="w-4 h-4" />
            </a>
            <button 
              onClick={() => setIsContactOpen(true)}
              className="w-10 h-10 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm"
              title="Mail to Instructor"
            >
              <Mail className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Dynamic Popups / Modals */}
      <EnrollModal 
        isOpen={isEnrollOpen}
        onClose={() => setIsEnrollOpen(false)}
        onEnrollComplete={handleEnrollComplete}
      />

      <ContactModal 
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        onSendMessage={handleSendMessage}
        studentName={student?.name}
      />

      <HelpDialog 
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
