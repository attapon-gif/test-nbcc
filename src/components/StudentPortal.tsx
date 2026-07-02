import { useState } from "react";
import { Lesson, Badge, Inquiry } from "../data";
import { motion } from "motion/react";
import { 
  Award, 
  User, 
  GraduationCap, 
  Mail, 
  CheckCircle, 
  MessageSquare, 
  Printer, 
  Bookmark, 
  Sparkles,
  Lock,
  Unlock,
  Shield,
  Cloud,
  Brain,
  Cpu,
  Trophy,
  Activity,
  LogOut,
  RefreshCw
} from "lucide-react";

interface StudentPortalProps {
  student: {
    name: string;
    email: string;
    studentId: string;
    avatarUrl: string;
    goal: string;
  } | null;
  lessons: Lesson[];
  badges: Badge[];
  unlockedBadges: string[];
  inquiries: Inquiry[];
  onLogout: () => void;
  onResetProgress: () => void;
  onOpenContact: () => void;
  onMarkAllComplete: () => void;
}

export default function StudentPortal({
  student,
  lessons,
  badges,
  unlockedBadges,
  inquiries,
  onLogout,
  onResetProgress,
  onOpenContact,
  onMarkAllComplete
}: StudentPortalProps) {
  const [showCertificate, setShowCertificate] = useState(false);

  if (!student) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-lg mx-auto space-y-6">
        <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto text-4xl">
          🎓
        </div>
        <h3 className="text-xl font-bold text-slate-900 font-sans">ยังไม่ได้เข้าสู่ระบบผู้เรียน</h3>
        <p className="text-sm text-slate-500 leading-relaxed font-sans">
          กรุณาลงทะเบียนผ่านปุ่ม "Get Started" เพื่อสร้างโปรไฟล์นักศึกษาจำลองของคุณ สะสมแสตมป์ ควิซ และปลดล็อกเกียรติบัตรออนไลน์
        </p>
      </div>
    );
  }

  const completedCount = lessons.filter((l) => l.completed).length;
  const progressPercent = Math.round((completedCount / 16) * 100);
  const quizPassedCount = inquiries.length; // Or actual correct answers, let's calculate based on quizzes solved
  const isEligibleForCertificate = progressPercent === 100;

  const getBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case "ShieldCheck": return <Shield className="w-8 h-8" />;
      case "Cloud": return <Cloud className="w-8 h-8" />;
      case "Brain": return <Brain className="w-8 h-8" />;
      case "Cpu": return <Cpu className="w-8 h-8" />;
      default: return <Award className="w-8 h-8" />;
    }
  };

  const getBadgeColor = (iconName: string, isUnlocked: boolean) => {
    if (!isUnlocked) return "bg-slate-100 text-slate-400 border-slate-200";
    switch (iconName) {
      case "ShieldCheck": return "bg-emerald-50 text-emerald-600 border-emerald-200 shadow-emerald-100/40";
      case "Cloud": return "bg-sky-50 text-sky-600 border-sky-200 shadow-sky-100/40";
      case "Brain": return "bg-indigo-50 text-indigo-600 border-indigo-200 shadow-indigo-100/40";
      case "Cpu": return "bg-blue-50 text-blue-600 border-blue-200 shadow-blue-100/40";
      default: return "bg-amber-50 text-amber-600 border-amber-200 shadow-amber-100/40";
    }
  };

  const printCertificate = () => {
    window.print();
  };

  return (
    <div className="space-y-10">
      {/* Student Identity Card */}
      <div className="relative bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-[36px] p-8 md:p-10 shadow-xl overflow-hidden border border-slate-800">
        {/* Background Grid Accent */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-repeat" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-blue-500/80 shadow-lg">
                <img src={student.avatarUrl} alt={student.name} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-1.5 rounded-full shadow-md text-xs">
                🎓
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs bg-blue-500/20 text-blue-300 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider font-mono border border-blue-500/30">
                นักศึกษาปัจจุบัน
              </span>
              <h3 className="text-2xl font-bold font-sans tracking-tight">{student.name}</h3>
              
              <div className="space-y-1 font-sans text-xs text-slate-300">
                <div className="flex items-center justify-center sm:justify-start gap-1.5">
                  <GraduationCap className="w-4 h-4 text-slate-400" />
                  <span>รหัสประจำตัว: <strong className="text-white">{student.studentId}</strong></span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>{student.email}</span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-1.5 text-blue-300">
                  <Bookmark className="w-4 h-4" />
                  <span>เป้าหมาย: {student.goal}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap md:flex-col gap-2.5">
            <button
              onClick={onOpenContact}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md transition-all flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4" />
              <span>คุยกับ อ.อรรถพล</span>
            </button>
            <button
              onClick={onLogout}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>

        {/* Dashboard Progress Ring / Bar */}
        <div className="mt-8 pt-8 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/40">
            <div className="text-2xl font-black text-blue-400 font-mono">{progressPercent}%</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">ความคืบหน้าวิชา</div>
          </div>
          <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/40">
            <div className="text-2xl font-black text-emerald-400 font-mono">{completedCount} / 16</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">บทเรียนที่เสร็จ</div>
          </div>
          <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/40">
            <div className="text-2xl font-black text-amber-400 font-mono">{unlockedBadges.length} / 5</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">ตราเกียรติยศที่ปลด</div>
          </div>
          <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/40">
            <div className="text-2xl font-black text-cyan-400 font-mono">{inquiries.length}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans">ปรึกษาอาจารย์</div>
          </div>
        </div>
      </div>

      {/* Certificate Claim Banner */}
      {isEligibleForCertificate ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white p-8 rounded-[32px] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="space-y-2 text-center md:text-left">
            <h4 className="text-xl font-extrabold flex items-center justify-center md:justify-start gap-2">
              <Trophy className="w-6 h-6 animate-bounce" />
              ขอแสดงความยินดีด้วยอย่างยิ่ง!
            </h4>
            <p className="text-sm opacity-90 font-sans max-w-xl">
              คุณผ่านการประเมินทักษะดิจิทัลครบทั้ง 16 สัปดาห์ และผ่านเกณฑ์ '100% Comprehensive' เรียบร้อยแล้ว ขณะนี้คุณมีสิทธิ์รับใบประกาศนียบัตรทองคำจากวิทยาลัยฯ
            </p>
          </div>
          <button
            onClick={() => setShowCertificate(true)}
            className="px-6 py-3.5 bg-slate-950 text-amber-400 font-bold text-sm rounded-xl hover:bg-slate-900 transition-all flex items-center gap-2 shadow-lg"
          >
            <Sparkles className="w-4 h-4" />
            <span>เปิดดูใบประกาศนียบัตร</span>
          </button>
        </motion.div>
      ) : (
        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">ใบประกาศนียบัตรวิทยาลัย</div>
            <div className="text-sm font-bold text-slate-800">เรียนต่ออีกนิดเพื่อให้ถึง 100%!</div>
            <p className="text-xs text-slate-500 font-sans">
              ทำเครื่องหมายบทเรียนให้ครบ 16 สัปดาห์ เพื่อปลดล็อกใบรับรอง Digital and Life Certificate
            </p>
          </div>
          <button
            onClick={onMarkAllComplete}
            className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 text-xs font-semibold rounded-lg transition-all"
          >
            จำลองเป็นเรียนจบ 100% ทันที
          </button>
        </div>
      )}

      {/* Digital Badge Trophy Showcase */}
      <div className="space-y-4">
        <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          ตราสัญลักษณ์ความฉลาดดิจิทัลที่ปลดล็อก
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {badges.map((badge) => {
            const isUnlocked = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-5 rounded-2xl border text-center flex flex-col items-center justify-center gap-3 transition-all ${
                  isUnlocked 
                    ? "bg-white border-blue-200 shadow-md scale-100" 
                    : "bg-slate-50 border-slate-200 opacity-60"
                }`}
              >
                <div className={`p-3 rounded-full border-2 ${getBadgeColor(badge.iconName, isUnlocked)}`}>
                  {getBadgeIcon(badge.iconName)}
                </div>
                <div>
                  <div className={`text-xs font-bold ${isUnlocked ? "text-slate-900" : "text-slate-400"}`}>
                    {badge.name}
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight font-sans mt-1">
                    {badge.description}
                  </p>
                </div>
                {isUnlocked ? (
                  <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-100/50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <Unlock className="w-2.5 h-2.5" />
                    ปลดล็อกแล้ว
                  </span>
                ) : (
                  <span className="text-[9px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" />
                    ล็อคอยู่
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Message and Inquiries Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h4 className="text-base font-bold text-slate-950 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            ประวัติการขอคำปรึกษา อ.อรรถพล
          </h4>
          <button
            onClick={onOpenContact}
            className="text-xs text-blue-600 font-bold hover:underline"
          >
            + สร้างการสอบถามใหม่
          </button>
        </div>

        {inquiries.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            ท่านยังไม่เคยส่งข้อความสอบถาม สามารถพิมพ์ส่งได้ผ่านเมนู 'ติดต่อสอบถาม'
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inq) => (
              <div key={inq.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                <div className="flex justify-between items-start gap-4 flex-wrap text-xs">
                  <div className="font-bold text-slate-800">{inq.topic}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{inq.date}</div>
                </div>
                
                <p className="text-xs text-slate-600 leading-relaxed font-sans pl-2 border-l-2 border-slate-300">
                  {inq.message}
                </p>

                {inq.status === "replied" && inq.reply ? (
                  <div className="p-4 bg-white rounded-xl border border-blue-50/60 flex items-start gap-3">
                    <img
                      src="/src/assets/images/instructor_attapon_1782960392416.jpg"
                      alt="Instructor Attapon"
                      className="w-8 h-8 rounded-full object-cover border border-blue-600"
                      referrerPolicy="no-referrer"
                    />
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-blue-900">อ.อรรถพล ฉาไธสง ตอบกลับ:</div>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        {inq.reply}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full w-max flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>กำลังรอการตอบกลับจากผู้สอน...</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Progress management options */}
      <div className="flex justify-center gap-3 pt-6">
        <button
          onClick={onResetProgress}
          className="px-4 py-2.5 border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5"
        >
          รีเซ็ตข้อมูลการเรียนทั้งหมด
        </button>
      </div>

      {/* Printable Certificate Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto">
          <div className="absolute inset-0" onClick={() => setShowCertificate(false)} />
          
          <div className="relative bg-white w-full max-w-4xl p-8 md:p-12 rounded-[40px] shadow-2xl border-8 border-double border-amber-600 text-slate-900 font-sans mx-auto flex flex-col space-y-8 z-10 my-8">
            <button
              onClick={() => setShowCertificate(false)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full print:hidden"
            >
              ✕
            </button>

            {/* Certificate Header */}
            <div className="text-center space-y-4">
              <div className="text-5xl">🎓</div>
              <h2 className="text-3xl font-extrabold tracking-tight text-amber-700 font-sans uppercase">
                Certificate of Achievement
              </h2>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">
                NONG BUA LAMPHU COMMUNITY COLLEGE • วิทยาลัยชุมชนหนองบัวลำภู
              </p>
            </div>

            {/* Certificate Body */}
            <div className="text-center space-y-6 py-6 border-y-2 border-dashed border-slate-200">
              <p className="text-sm italic text-slate-500">ใบประกาศนียบัตรนี้ขอมอบไว้เพื่อแสดงว่า</p>
              
              <h3 className="text-3xl font-bold text-slate-900 underline decoration-amber-500 decoration-wavy underline-offset-8">
                {student.name}
              </h3>
              
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                ได้สำเร็จหลักสูตรและผ่านการประเมินวิชา <strong className="text-slate-900">"ดิจิทัล กับชีวิต (Digital and Life)"</strong>
                <br />
                รวมเวลาเรียน 48 ชั่วโมงเต็ม ครอบคลุมความปลอดภัยไซเบอร์, คลาวด์, เอไอ และการสร้างสรรค์คอนเทนต์ดิจิทัลอย่างปลอดภัย
              </p>
              
              <p className="text-xs text-slate-400">
                รหัสนักศึกษา: {student.studentId} • ให้ไว้ ณ วันที่ 1 กรกฎาคม 2026
              </p>
            </div>

            {/* Certificate Signature Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-8 pt-4">
              {/* Left Column: QR Verification */}
              <div className="text-center sm:text-left space-y-1">
                <div className="w-16 h-16 bg-slate-100 border border-slate-200 mx-auto sm:mx-0 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                  [ QR CODE ]
                </div>
                <div className="text-[10px] text-slate-400 font-mono">Verify No: DL-2026-9912</div>
              </div>

              {/* Center Stamp */}
              <div className="w-20 h-20 rounded-full border-4 border-amber-600/35 flex items-center justify-center text-[10px] font-extrabold text-amber-600 text-center uppercase tracking-widest leading-tight select-none rotate-12">
                NBCC<br />APPROVED
              </div>

              {/* Right Signature */}
              <div className="text-center space-y-2">
                <div className="font-serif italic text-xl text-slate-700">อ.อรรถพล ฉาไธสง</div>
                <div className="h-[1px] w-48 bg-slate-300 mx-auto" />
                <div className="text-xs font-bold text-slate-800">อ.อรรถพล ฉาไธสง</div>
                <div className="text-[10px] text-slate-500">อาจารย์ผู้สอนหลักและที่ปรึกษาเทคโนโลยีดิจิทัล</div>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-4 border-t border-slate-100 print:hidden">
              <button
                onClick={printCertificate}
                className="px-6 py-3 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-all flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>พิมพ์ใบประกาศนียบัตร</span>
              </button>
              <button
                onClick={() => setShowCertificate(false)}
                className="px-6 py-3 border border-slate-300 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 transition-all"
              >
                ปิดหน้าจอนี้
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
