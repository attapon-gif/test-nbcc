import React, { useState } from "react";
import { Search, Bell, HelpCircle, LogOut, User, Menu, X, BookOpen, Sparkles } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  student: {
    name: string;
    avatarUrl: string;
    studentId: string;
  } | null;
  onOpenEnroll: () => void;
  onOpenContact: () => void;
  onSearch: (query: string) => void;
  onOpenHelp: () => void;
}

export default function Header({
  activeTab,
  onTabChange,
  student,
  onOpenEnroll,
  onOpenContact,
  onSearch,
  onOpenHelp,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notifications = [
    {
      id: 1,
      title: "ยินดีต้อนรับสู่วิชาดิจิทัลกับชีวิต!",
      desc: "เริ่มต้นบทเรียนสัปดาห์แรกวิเคราะห์ความฉลาดทางดิจิทัลกันได้เลยครับ",
      time: "เมื่อสักครู่",
      unread: true,
    },
    {
      id: 2,
      title: "อัปเดตสิทธิ์ Canva Pro ฟรี!",
      desc: "วิทยาลัยหนองบัวลำภูฯ ขอมอบบัญชี Canva Pro สนับสนุนการศึกษาให้กับนักศึกษาที่ลงทะเบียน",
      time: "2 ชั่วโมงที่แล้ว",
      unread: true,
    },
    {
      id: 3,
      title: "ส่งการบ้านสัปดาห์ที่ 5",
      desc: "อย่าลืมกดแชร์โฟลเดอร์ Google Drive แบบ 'Editor' เพื่อส่งข้อเสนองานกลุ่มนะครับ",
      time: "1 วันที่แล้ว",
      unread: false,
    }
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    onSearch(val);
  };

  return (
    <header className="bg-white/95 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 shadow-sm">
      <div className="flex justify-between items-center px-4 md:px-8 py-3 max-w-7xl mx-auto h-16">
        {/* Brand Logo */}
        <div 
          onClick={() => onTabChange("Home")} 
          className="font-sans font-extrabold text-xl tracking-tight text-blue-900 cursor-pointer flex items-center gap-2"
        >
          <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center text-sm font-black shadow-md shadow-blue-100">
            DL
          </div>
          <span className="hidden sm:inline">Digital and Life</span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 font-sans text-sm font-semibold text-slate-600">
          <button
            onClick={() => onTabChange("Home")}
            className={`pb-1 transition-colors relative ${
              activeTab === "Home" 
                ? "text-blue-600 font-bold border-b-2 border-blue-600" 
                : "hover:text-blue-600"
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onTabChange("Lessons")}
            className={`pb-1 transition-colors relative ${
              activeTab === "Lessons" 
                ? "text-blue-600 font-bold border-b-2 border-blue-600" 
                : "hover:text-blue-600"
            }`}
          >
            Lessons
          </button>
          <button
            onClick={() => onTabChange("Profile")}
            className={`pb-1 transition-colors relative ${
              activeTab === "Profile" 
                ? "text-blue-600 font-bold border-b-2 border-blue-600" 
                : "hover:text-blue-600"
            }`}
          >
            Profile
          </button>
        </nav>

        {/* Search & Actions */}
        <div className="flex items-center gap-3.5">
          {/* Active Search Bar */}
          <div className="hidden sm:flex relative group">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="ค้นหาบทเรียน หรือ หัวข้อ..."
              className="pl-10 pr-4 py-2 text-xs rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 bg-slate-50 focus:bg-white focus:w-64 transition-all"
            />
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          </div>

          {/* Notifications Button */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileDropdown(false);
              }}
              className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-50 rounded-full transition-all relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-ping" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* Notification Dropdown Box */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl border border-slate-100 shadow-xl p-5 space-y-4 z-50">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                  <h4 className="text-sm font-bold text-slate-900 font-sans">การแจ้งเตือน</h4>
                  <span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded-full">
                    3 รายการใหม่
                  </span>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-2.5 rounded-xl text-left transition-colors space-y-1 ${
                        notif.unread ? "bg-blue-50/40" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-950 flex justify-between items-start gap-2">
                        <span>{notif.title}</span>
                        {notif.unread && <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 font-sans leading-normal">
                        {notif.desc}
                      </p>
                      <div className="text-[9px] text-slate-400 font-mono">{notif.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Help Button */}
          <button
            onClick={onOpenHelp}
            className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-50 rounded-full transition-all"
            title="คู่มือช่วยเหลือการเรียน"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* User Profile Area */}
          {student ? (
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfileDropdown(!showProfileDropdown);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-50 transition-all text-left"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-blue-600/60 shadow-sm">
                  <img src={student.avatarUrl} alt={student.name} className="w-full h-full object-cover" />
                </div>
                <span className="text-xs font-bold text-slate-800 hidden lg:inline max-w-[100px] truncate">
                  {student.name}
                </span>
              </button>

              {/* Profile Dropdown Box */}
              {showProfileDropdown && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl border border-slate-100 shadow-xl p-4 space-y-2 z-50">
                  <div className="border-b border-slate-100 pb-2.5 text-center sm:text-left">
                    <div className="text-xs font-bold text-slate-900 truncate">{student.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono truncate">ID: {student.studentId}</div>
                  </div>
                  <button
                    onClick={() => {
                      onTabChange("Profile");
                      setShowProfileDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-all"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span>ข้อมูลส่วนตัวผู้เรียน</span>
                  </button>
                  <button
                    onClick={onOpenContact}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-all"
                  >
                    <BookOpen className="w-4 h-4 text-slate-400" />
                    <span>สอบถาม อ.อรรถพล</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenEnroll}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-full transition-all shadow-md shadow-blue-100 flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Get Started</span>
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 hover:bg-slate-50 rounded-full md:hidden transition-all"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white p-4 space-y-3 shadow-lg flex flex-col font-sans text-sm font-semibold">
          <button
            onClick={() => {
              onTabChange("Home");
              setMobileMenuOpen(false);
            }}
            className={`w-full py-2.5 px-4 text-left rounded-xl ${
              activeTab === "Home" ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-600"
            }`}
          >
            Home
          </button>
          <button
            onClick={() => {
              onTabChange("Lessons");
              setMobileMenuOpen(false);
            }}
            className={`w-full py-2.5 px-4 text-left rounded-xl ${
              activeTab === "Lessons" ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-600"
            }`}
          >
            Lessons
          </button>
          <button
            onClick={() => {
              onTabChange("Profile");
              setMobileMenuOpen(false);
            }}
            className={`w-full py-2.5 px-4 text-left rounded-xl ${
              activeTab === "Profile" ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-600"
            }`}
          >
            Profile
          </button>
        </div>
      )}
    </header>
  );
}
