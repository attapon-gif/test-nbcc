import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Sparkles, User, Mail, GraduationCap, Check, CloudDownload, Search } from "lucide-react";
import { getStudentFromCloud } from "../firebase";

interface EnrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnrollComplete: (studentData: {
    name: string;
    email: string;
    studentId: string;
    avatarUrl: string;
    goal: string;
  }) => void;
}

const avatars = [
  "/src/assets/images/student_avatar_1782960475835.jpg",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=256",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256"
];

export default function EnrollModal({ isOpen, onClose, onEnrollComplete }: EnrollModalProps) {
  const [mode, setMode] = useState<"register" | "resume">("register");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState(avatars[0]);
  const [goal, setGoal] = useState("เพื่อพัฒนาทักษะตนเองและใช้งานได้ปลอดภัย");
  const [error, setError] = useState("");

  const [resumeId, setResumeId] = useState("");
  const [isResuming, setIsResuming] = useState(false);

  const handleNext = () => {
    if (step === 1 && !name.trim()) {
      setError("กรุณากรอกชื่อ-นามสกุลของคุณ");
      return;
    }
    if (step === 2) {
      if (!email.trim() || !email.includes("@")) {
        setError("กรุณากรอกอีเมลที่ถูกต้อง");
        return;
      }
      if (!studentId.trim()) {
        setError("กรุณากรอกรหัสนักศึกษา หรือ เลขประจำตัว");
        return;
      }
    }
    setError("");
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError("");
    setStep((prev) => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !studentId.trim()) {
      setError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }
    onEnrollComplete({
      name,
      email,
      studentId: studentId.trim(),
      avatarUrl: selectedAvatar,
      goal,
    });
    // reset
    setStep(1);
    setName("");
    setEmail("");
    setStudentId("");
    setSelectedAvatar(avatars[0]);
    onClose();
  };

  const handleResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeId.trim()) {
      setError("กรุณากรอกรหัสนักศึกษาของท่าน");
      return;
    }
    setIsResuming(true);
    setError("");
    try {
      const profile = await getStudentFromCloud(resumeId.trim());
      if (profile) {
        onEnrollComplete({
          name: profile.name,
          email: profile.email,
          studentId: profile.studentId,
          avatarUrl: profile.avatarUrl,
          goal: profile.goal,
        });
        setResumeId("");
        onClose();
      } else {
        setError("ไม่พบประวัติผู้เรียนรหัสนี้ในระบบคลาวด์ กรุณาตรวจสอบหรือใช้แท็บลงทะเบียนเรียนใหม่");
      }
    } catch (err) {
      console.error(err);
      setError("เกิดข้อผิดพลาดในการดึงข้อมูลจาก Cloud กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsResuming(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-md"
        />

        {/* Modal Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
          className="relative w-full max-w-lg overflow-hidden rounded-[32px] bg-white p-8 shadow-2xl border border-slate-100 z-10"
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>สมัครเรียนดิจิทัลกับชีวิต</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 font-sans tracking-tight">
                {mode === "register" ? "ลงทะเบียนนักศึกษาใหม่" : "กู้คืนประวัติจาก Cloud"}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab switches */}
          <div className="flex border-b border-slate-100 mb-6 font-sans text-xs font-bold text-slate-500">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 pb-3 text-center border-b-2 transition-all ${
                mode === "register" ? "border-blue-600 text-blue-600" : "border-transparent hover:text-slate-800"
              }`}
            >
              ลงทะเบียนใหม่ (New Registration)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("resume");
                setError("");
              }}
              className={`flex-1 pb-3 text-center border-b-2 transition-all ${
                mode === "resume" ? "border-blue-600 text-blue-600" : "border-transparent hover:text-slate-800"
              }`}
            >
              ดึงประวัติเรียนจาก Cloud (Resume)
            </button>
          </div>

          {error && (
            <div className="p-3 mb-4 text-xs font-medium text-red-600 bg-red-50 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          {mode === "resume" ? (
            /* Resume Form */
            <form onSubmit={handleResume} className="space-y-6">
              <div className="space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  สำหรับนักศึกษาที่มีรหัสผู้เรียนอยู่แล้ว ท่านสามารถป้อนรหัสดังกล่าวเพื่อดึงประวัติบทเรียน ควิซ และตราเกียรติยศทั้งหมดจากฐานข้อมูลระบบ Cloud กลับมาเรียนต่อได้ทันที
                </p>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    รหัสนักศึกษา / เลขประจำตัวที่เคยใช้ลงทะเบียน
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      value={resumeId}
                      onChange={(e) => {
                        setResumeId(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="เช่น 67-0023-456"
                      className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isResuming}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
                >
                  {isResuming ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>กำลังกู้คืนข้อมูล...</span>
                    </>
                  ) : (
                    <>
                      <CloudDownload className="w-4 h-4" />
                      <span>ดึงข้อมูลและเรียนต่อ</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Register Stepped Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Progress Indicator */}
              <div className="flex gap-2 mb-2">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      s <= step ? "bg-blue-600" : "bg-slate-100"
                    }`}
                  />
                ))}
              </div>

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      ชื่อ - นามสกุล (ภาษาไทย หรือ อังกฤษ)
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError("");
                        }}
                        placeholder="เช่น สมชาย สุขใจ"
                        className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      * ข้อมูลนี้ใช้เพื่อแสดงผลบนใบประกาศนียบัตรออนไลน์ (Certificate of Completion) เมื่อเรียนจบครบทุกบทเรียน
                    </p>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      อีเมลสำหรับติดต่อศึกษา
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError("");
                        }}
                        placeholder="เช่น student@nbcc.ac.th"
                        className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      รหัสนักศึกษา / เลขประจำตัวประชาชน
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        value={studentId}
                        onChange={(e) => {
                          setStudentId(e.target.value);
                          if (error) setError("");
                        }}
                        placeholder="เช่น 67-0023-456"
                        className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">
                      เลือกรูปโปรไฟล์นักศึกษา
                    </label>
                    <div className="flex gap-3 justify-center py-2">
                      {avatars.map((av, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setSelectedAvatar(av)}
                          className={`relative w-12 h-12 rounded-full overflow-hidden border-2 transition-all ${
                            selectedAvatar === av ? "border-blue-600 scale-110 shadow-md" : "border-transparent hover:scale-105"
                          }`}
                        >
                          <img src={av} alt="Avatar option" className="w-full h-full object-cover" />
                          {selectedAvatar === av && (
                            <div className="absolute inset-0 bg-blue-600/35 flex items-center justify-center">
                              <Check className="w-4 h-4 text-white font-bold" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      เป้าหมายในการเรียนครั้งนี้
                    </label>
                    <select
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all bg-white"
                    >
                      <option value="เพื่อพัฒนาทักษะตนเองและใช้งานไอทีได้ปลอดภัย">พัฒนาทักษะตนเองและป้องกันภัยไซเบอร์</option>
                      <option value="ต้องการประยุกต์ใช้เพื่อการทำงานหรืออาชีพ">เพิ่มประสิทธิภาพในการเรียนและการทำงานในวิทยาลัย</option>
                      <option value="เพื่อเก็บหน่วยกิตวิชาดิจิทัลกับการดำรงชีวิต">เก็บเกรดและผลการเรียนหลักสูตร Nong Bua Lamphu CC</option>
                      <option value="ต้องการเรียนรู้เทคโนโลยี คลาวด์ และ AI ล่าสุด">อัปเดตความรู้ด้าน คลาวด์ และปัญญาประดิษฐ์ (AI)</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Buttons */}
            <div className="flex gap-3 pt-4 border-t border-slate-100">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 py-3 px-4 border border-slate-200 rounded-xl text-slate-600 font-semibold hover:bg-slate-50 transition-all"
                >
                  ย้อนกลับ
                </button>
              )}
              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-100"
                >
                  ถัดไป
                </button>
              ) : (
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-95 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>เข้าสู่บทเรียนทันที</span>
                </button>
              )}
            </div>
          </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
