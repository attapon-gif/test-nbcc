import { useState } from "react";
import { Lesson, Badge } from "../data";
import { motion, AnimatePresence } from "motion/react";
import { 
  CheckCircle, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  BookOpen, 
  Award, 
  HelpCircle,
  Sparkles,
  Unlock,
  Shield,
  Cloud,
  Brain,
  Cpu,
  BookmarkCheck,
  RotateCcw
} from "lucide-react";

interface LessonsListProps {
  lessons: Lesson[];
  onToggleComplete: (week: number) => void;
  onSolveQuiz: (week: number, correct: boolean) => void;
  unlockedBadges: string[];
}

export default function LessonsList({ 
  lessons, 
  onToggleComplete, 
  onSolveQuiz,
  unlockedBadges 
}: LessonsListProps) {
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizStates, setQuizStates] = useState<Record<number, "unanswered" | "correct" | "incorrect">>({});

  const categories = [
    { key: "All", label: "ทั้งหมด" },
    { key: "Security", label: "ความปลอดภัยไซเบอร์" },
    { key: "Cloud", label: "เทคโนโลยีคลาวด์" },
    { key: "AI", label: "ปัญญาประดิษฐ์ & คิดเชิงวิพากษ์" },
    { key: "Device", label: "การควบคุมอุปกรณ์" },
    { key: "Ethics", label: "กฎหมาย & จริยธรรมดิจิทัล" }
  ];

  const filteredLessons = selectedCategory === "All" 
    ? lessons 
    : lessons.filter(l => l.category === selectedCategory);

  const handleAnswerSubmit = (week: number, optionIndex: number, correctIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [week]: optionIndex }));
    const isCorrect = optionIndex === correctIndex;
    
    setQuizStates(prev => ({ 
      ...prev, 
      [week]: isCorrect ? "correct" : "incorrect" 
    }));

    onSolveQuiz(week, isCorrect);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Security": return <Shield className="w-4 h-4 text-emerald-600" />;
      case "Cloud": return <Cloud className="w-4 h-4 text-sky-600" />;
      case "AI": return <Brain className="w-4 h-4 text-indigo-600" />;
      case "Device": return <Cpu className="w-4 h-4 text-blue-600" />;
      default: return <BookOpen className="w-4 h-4 text-slate-600" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Security": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Cloud": return "bg-sky-50 text-sky-700 border-sky-100";
      case "AI": return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "Device": return "bg-blue-50 text-blue-700 border-blue-100";
      default: return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  return (
    <div className="space-y-8">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 pb-2 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setSelectedCategory(cat.key)}
            className={`px-4 py-2.5 rounded-full text-xs font-semibold transition-all border ${
              selectedCategory === cat.key
                ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Quick completion controls */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-3xl border border-blue-100/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            บทเรียนดิจิทัลกับชีวิตทั้ง 16 สัปดาห์
          </h4>
          <p className="text-xs text-slate-500">
            คลิกเพื่อขยายดูรายละเอียดบทเรียนและทำควิซท้ายบทสะสมแสตมป์เพื่อผ่านวิชา
          </p>
        </div>
        <div className="flex gap-2">
          <div className="text-xs font-semibold px-4 py-2.5 bg-white text-slate-700 rounded-xl shadow-sm border border-slate-100 flex items-center gap-1.5">
            <BookmarkCheck className="w-4 h-4 text-emerald-500" />
            ผ่านควิซแล้ว: {Object.values(quizStates).filter(s => s === "correct").length} / 16
          </div>
        </div>
      </div>

      {/* 16 Weeks Accordion */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredLessons.map((lesson) => {
            const isExpanded = expandedWeek === lesson.week;
            const isCompleted = lesson.completed;
            const quizState = quizStates[lesson.week] || "unanswered";
            const selectedAnswer = selectedAnswers[lesson.week];

            return (
              <motion.div
                key={lesson.week}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`border rounded-3xl overflow-hidden transition-all duration-300 bg-white ${
                  isExpanded 
                    ? "border-blue-400 shadow-lg shadow-blue-50/50" 
                    : "border-slate-200 hover:border-slate-300 hover:shadow-sm"
                }`}
              >
                {/* Accordion Trigger Header */}
                <div
                  onClick={() => setExpandedWeek(isExpanded ? null : lesson.week)}
                  className="p-6 flex items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-4 flex-1">
                    {/* Progress Circle or checkbox */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleComplete(lesson.week);
                      }}
                      className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                        isCompleted 
                          ? "bg-emerald-500 border-emerald-500 text-white" 
                          : "border-slate-300 hover:border-blue-500 hover:bg-slate-50 text-transparent"
                      }`}
                    >
                      <CheckCircle className="w-5 h-5" />
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wider font-mono">
                          Week {lesson.week.toString().padStart(2, '0')}
                        </span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border flex items-center gap-1 ${getCategoryColor(lesson.category)}`}>
                          {getCategoryIcon(lesson.category)}
                          {categories.find(c => c.key === lesson.category)?.label}
                        </span>
                        {isCompleted && (
                          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
                            เรียนเสร็จแล้ว
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-slate-950 font-sans leading-tight">
                        {lesson.title}
                      </h4>
                      <p className="text-xs text-slate-400 font-sans hidden sm:block">
                        {lesson.englishTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 font-sans hidden md:flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {lesson.duration}
                    </span>
                    <div className="p-1.5 rounded-full bg-slate-50 text-slate-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>

                {/* Accordion Content Body */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="border-t border-slate-100 bg-slate-50/50"
                    >
                      <div className="p-6 space-y-6">
                        {/* Description & Objectives */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="md:col-span-2 space-y-3">
                            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                              เกี่ยวกับบทเรียนนี้
                            </h5>
                            <p className="text-sm text-slate-700 leading-relaxed font-sans">
                              {lesson.description}
                            </p>
                          </div>
                          <div className="p-4 bg-white rounded-2xl border border-slate-100 space-y-3">
                            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                              วัตถุประสงค์การเรียนรู้
                            </h5>
                            <ul className="space-y-2">
                              {lesson.objectives.map((obj, i) => (
                                <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5 font-sans">
                                  <span className="text-blue-500 font-bold mt-0.5">•</span>
                                  <span>{obj}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Interactive Quiz Area */}
                        <div className="p-6 bg-white rounded-3xl border border-slate-100 space-y-4 shadow-sm">
                          <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
                            <HelpCircle className="w-5 h-5 text-amber-500" />
                            <span>ควิซท้ายบทที่ {lesson.week}: ตรวจสอบความฉลาดดิจิทัล</span>
                          </div>

                          <p className="text-sm font-bold text-slate-900 leading-relaxed">
                            {lesson.quiz.question}
                          </p>

                          <div className="grid grid-cols-1 gap-2.5">
                            {lesson.quiz.options.map((opt, oIndex) => {
                              const isSelected = selectedAnswer === oIndex;
                              const isCorrectOption = oIndex === lesson.quiz.correctIndex;
                              
                              let btnClass = "border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700";
                              if (quizState !== "unanswered") {
                                if (isCorrectOption) {
                                  btnClass = "bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold";
                                } else if (isSelected) {
                                  btnClass = "bg-red-50 border-red-200 text-red-700";
                                } else {
                                  btnClass = "opacity-50 border-slate-150 text-slate-400";
                                }
                              } else if (isSelected) {
                                btnClass = "border-blue-500 bg-blue-50/50 text-blue-800 font-semibold";
                              }

                              return (
                                <button
                                  key={oIndex}
                                  type="button"
                                  disabled={quizState !== "unanswered"}
                                  onClick={() => handleAnswerSubmit(lesson.week, oIndex, lesson.quiz.correctIndex)}
                                  className={`w-full text-left px-5 py-3.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-3 ${btnClass}`}
                                >
                                  <span>{opt}</span>
                                  {quizState !== "unanswered" && isCorrectOption && (
                                    <span className="text-emerald-600 text-[10px] font-bold bg-emerald-100 px-2 py-0.5 rounded-full">
                                      คำตอบที่ถูก
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Explanation response */}
                          {quizState !== "unanswered" && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={`p-4 rounded-2xl border text-xs leading-relaxed ${
                                quizState === "correct"
                                  ? "bg-emerald-50/50 border-emerald-100 text-emerald-800"
                                  : "bg-red-50/30 border-red-100 text-slate-600"
                              }`}
                            >
                              <div className="font-bold flex items-center gap-1.5 mb-1 text-slate-900">
                                <span>{quizState === "correct" ? "🎉 ยอดเยี่ยม! ตอบถูกต้อง" : "❌ ยังไม่ถูกต้อง ลองพิจารณาคำอธิบาย"}</span>
                              </div>
                              <p className="text-slate-600 font-sans">
                                <strong>อรรถพล อธิบาย: </strong> {lesson.quiz.explanation}
                              </p>
                              
                              {/* Award badge notification if unlocked */}
                              {quizState === "correct" && (
                                <div className="mt-3 pt-3 border-t border-dashed border-emerald-200/60 flex items-center gap-2">
                                  <div className="w-7 h-7 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                                    <Award className="w-4 h-4" />
                                  </div>
                                  <span className="text-[10px] font-semibold text-slate-700">
                                    คุณสะสมแต้มคะแนนผ่านวิชา และอาจได้รับการปลดล็อกตราสัญลักษณ์ผู้มีความฉลาดดิจิทัล!
                                  </span>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </div>

                        {/* Action completion buttons inside content */}
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => onToggleComplete(lesson.week)}
                            className={`px-5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                              isCompleted
                                ? "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                                : "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-md shadow-blue-50"
                            }`}
                          >
                            {isCompleted ? "ทำเครื่องหมายเป็น 'ยังไม่ได้เรียน'" : "ทำเครื่องหมายเป็น 'เรียนเสร็จแล้ว' ✓"}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
