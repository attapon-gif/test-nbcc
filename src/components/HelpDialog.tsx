import { motion, AnimatePresence } from "motion/react";
import { X, HelpCircle, GraduationCap, Award, CheckCircle } from "lucide-react";
import { initialFaqs } from "../data";

interface HelpDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpDialog({ isOpen, onClose }: HelpDialogProps) {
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
          className="relative w-full max-w-2xl overflow-hidden rounded-[32px] bg-white p-8 shadow-2xl border border-slate-100 z-10"
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 font-sans">คู่มือแนะนำวิชาดิจิทัลกับการดำรงชีวิต</h3>
                <p className="text-xs text-slate-500 font-sans">คำแนะนำเกี่ยวกับการประเมินผลและหลักสูตร</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6 max-h-[450px] overflow-y-auto pr-2">
            {/* Quick Tutorial */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-2xl border border-blue-100 space-y-3">
              <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                วิธีการปลดล็อกใบประกาศนียบัตรทองคำ
              </h4>
              <ul className="space-y-2 text-xs text-slate-700 font-sans">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span><strong>1. ทำเครื่องหมายเรียนเสร็จ:</strong> ติ๊กเช็กถูกกลมข้างหน้าหัวข้อสัปดาห์นั้นๆ เมื่อท่านเข้าศึกษาครบ 3 ชั่วโมง</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span><strong>2. ตอบควิซท้ายบท:</strong> ร่วมตอบควิซของแต่ละบทเรียน เมื่อตอบถูกต้อง อ.อรรถพล จะอธิบายข้อคิดเพิ่มเติม และสะสมตราเกียรติยศสะสม</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span><strong>3. ปลดล็อก 100% Comprehensive:</strong> เมื่อความคืบหน้ารวมครบ 100% ปลดล็อกและเปิดดูใบรับรองผลทองคำ พิมพ์เก็บเพื่ออ้างอิงส่งสมัครงานได้ทันที</span>
                </li>
              </ul>
            </div>

            {/* FAQs */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">คำถามที่พบบ่อย (FAQs)</h4>
              <div className="space-y-3">
                {initialFaqs.map((faq, i) => (
                  <div key={i} className="p-4.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2 text-left">
                    <div className="text-xs font-bold text-slate-900 flex items-start gap-1.5 leading-snug font-sans">
                      <span className="text-blue-600 font-bold">Q:</span>
                      <span>{faq.question}</span>
                    </div>
                    <div className="text-xs text-slate-600 leading-relaxed font-sans pl-4 border-l border-slate-200">
                      {faq.answer}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
