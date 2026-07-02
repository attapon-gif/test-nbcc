import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, MessageSquare, Send, Calendar, Star } from "lucide-react";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMessage: (topic: string, message: string) => void;
  studentName?: string;
}

export default function ContactModal({ isOpen, onClose, onSendMessage, studentName }: ContactModalProps) {
  const [topic, setTopic] = useState("ปรึกษาหัวข้อการเรียนในวิชาดิจิทัล");
  const [message, setMessage] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("กรุณากรอกข้อความที่ท่านต้องการสอบถามอาจารย์");
      return;
    }
    setError("");
    onSendMessage(topic, message);
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      setMessage("");
      onClose();
    }, 2500);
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
          className="relative w-full max-w-lg overflow-hidden rounded-[32px] bg-white p-8 shadow-2xl border border-slate-100 z-10"
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-cyan-50 text-cyan-700 rounded-2xl">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 font-sans">ติดต่อผู้สอน (อ.อรรถพล)</h3>
                <p className="text-xs text-slate-500 font-sans">ส่งข้อความปรึกษาผู้เชี่ยวชาญแบบส่วนตัว</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {sentSuccess ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-10 text-center space-y-4"
            >
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl">
                ✓
              </div>
              <h4 className="text-lg font-bold text-slate-800">ส่งข้อความสำเร็จแล้ว!</h4>
              <p className="text-sm text-slate-500 max-w-xs">
                ข้อความของท่านถูกส่งไปยัง อ.อรรถพล แล้ว สามารถติดตามการตอบกลับได้ในหน้า "ข้อมูลผู้เรียน" ของท่าน
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {studentName && (
                <div className="text-xs text-slate-500">
                  ส่งในนามนักศึกษา: <span className="font-semibold text-slate-800">{studentName}</span>
                </div>
              )}

              {error && (
                <div className="p-3 text-xs font-medium text-red-600 bg-red-50 rounded-xl">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  หัวข้อเรื่องที่ต้องการติดต่อ
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50 transition-all font-sans"
                >
                  <option value="ปรึกษาหัวข้อการเรียนในวิชาดิจิทัล">ปรึกษาหัวข้อการเรียนในวิชาดิจิทัล</option>
                  <option value="แจ้งเรื่องปัญหาการลงทะเบียนเรียน">แจ้งเรื่องปัญหาการลงทะเบียนเรียน</option>
                  <option value="ปรึกษาการตั้งรหัสผ่านและความปลอดภัย">ปรึกษาการตั้งรหัสผ่านและความปลอดภัย (Security)</option>
                  <option value="ต้องการคำแนะนำเกี่ยวกับการประยุกต์ใช้ AI / คลาวด์">ต้องการคำแนะนำเกี่ยวกับการประยุกต์ใช้ AI / คลาวด์</option>
                  <option value="เสนอแนะข้อคิดเห็นเกี่ยวกับเนื้อหาหลักสูตร">เสนอแนะข้อคิดเห็นเกี่ยวกับเนื้อหาหลักสูตร</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  รายละเอียดคำถามหรือข้อความ
                </label>
                <textarea
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="เขียนข้อความคำถามของท่านที่นี่ อ.อรรถพล จะตอบกลับเป็นรายบุคคลโดยเร็วที่สุด..."
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all font-sans"
                  required
                />
              </div>

              {/* Instructor Card preview */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                <img
                  src="/src/assets/images/instructor_attapon_1782960392416.jpg"
                  alt="Ajarn Attapon"
                  className="w-10 h-10 rounded-full object-cover border border-blue-600"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-800 flex items-center gap-1">
                    อ.อรรถพล ฉาไธสง
                    <span className="inline-flex items-center text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-normal">
                      <Star className="w-2.5 h-2.5 fill-blue-600 stroke-blue-600 mr-0.5" />
                      ผู้สอนหลัก
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">มักจะตอบกลับนักศึกษาภายใน 24 ชม.</div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>ส่งข้อความเลย</span>
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
