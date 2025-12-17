"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, X, User, Instagram, Youtube, 
  LayoutDashboard, Settings, LogOut, 
  TrendingUp, Users, BarChart3, PlayCircle, 
  Image as ImageIcon, Heart, ArrowUpRight,
  FileText, Video, Edit3, Plus, Trash2, Save,
  Palette, ChevronRight, BookOpen, CheckCircle,
  Search, Globe, ChevronDown, Tag, Mail, MessageSquare, Send,
  ArrowLeft, ExternalLink, Bold, Italic, Underline, List, Type, Link as LinkIcon, Image as AddImage,
  Undo, Redo, Lock, ShieldCheck, Upload, Sparkles, MessageCircle
} from 'lucide-react';

// --- Gemini API Configuration ---
// 修正：在預覽環境中，請保持為空字串 ""，系統會自動注入 Key。
// 若部署到 Vercel，請將此行改為： const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const apiKey = ""; 

const callGemini = async (prompt, systemInstruction = "") => {
  // 注意：在 Vercel 部署時，若沒有設定環境變數，這裡會跳出警告
  // 但在 Canvas 預覽環境中，即使 apiKey 為空，底層環境也會嘗試處理
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
  };

  if (systemInstruction) {
    payload.contents[0].parts[0].text = `${systemInstruction}\n\nUser Query: ${prompt}`;
  }

  const delays = [1000, 2000, 4000, 8000, 16000];
  
  for (let i = 0; i < 5; i++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "AI 無法生成回應。";
    } catch (e) {
      if (i === 4) return "連線錯誤，請稍後再試。";
      await new Promise(r => setTimeout(r, delays[i]));
    }
  }
};

// --- Themes Configuration ---
const THEMES = {
  gold: {
    id: 'gold',
    name: '金茶 (Kincha)',
    primary: '#B48E43',
    secondary: '#D4C4A3',
    bg: '#F5F2EA',
    surface: '#FFFFFF',
    text: '#3D3834',
    border: '#D6CDB8',
    accent: '#FDF2F8'
  },
  sakura: {
    id: 'sakura',
    name: '桜色 (Sakura)',
    primary: '#C06C79',
    secondary: '#F3C5D6',
    bg: '#FFF0F3',
    surface: '#FFFFFF',
    text: '#701A2D',
    border: '#EBC7D0',
    accent: '#FFF1F2'
  },
  matcha: {
    id: 'matcha',
    name: '利休 (Rikyu)',
    primary: '#5A6B3F',
    secondary: '#C6D1BD',
    bg: '#F2F5ED',
    surface: '#FFFFFF',
    text: '#2F3B1F',
    border: '#CCD6C2',
    accent: '#ECFCCB'
  },
  indigo: {
    id: 'indigo',
    name: '藍染 (Ai)',
    primary: '#24416B',
    secondary: '#A5C3E8',
    bg: '#EBF1F7',
    surface: '#FFFFFF',
    text: '#13264A',
    border: '#BDCEE3',
    accent: '#DBEAFE'
  },
  sumi: {
    id: 'sumi',
    name: '墨色 (Sumi)',
    primary: '#4A4642',
    secondary: '#9CA3AF',
    bg: '#F2F2F0',
    surface: '#FFFFFF',
    text: '#171717',
    border: '#D1D5DB',
    accent: '#F5F5F4'
  },
  akane: {
    id: 'akane',
    name: '茜色 (Akane)',
    primary: '#9F2E37',
    secondary: '#F8B4BA',
    bg: '#FFF0F0',
    surface: '#FFFFFF',
    text: '#6B1218',
    border: '#EAC3C6',
    accent: '#FFE4E6'
  }
};

// --- Initial Data ---

const INITIAL_SITE_CONTENT = {
  branding: {
    name: "長腿Vivi",
    subtitle: "Golf & Lifestyle",
    logoUrl: "" // Empty by default, user can upload
  },
  settings: {
    notificationEmail: "vivi@example.com",
    enableEmailNotifications: true
  },
  meta: {
    title: "長腿Vivi | 日系高爾夫生活風格",
    description: "身高 175cm 的高爾夫視角。分享揮桿教學、球場穿搭與質感生活。",
    keywords: "高爾夫, 女生高爾夫, 175cm, 穿搭, 揮桿教學"
  },
  categories: {
    articles: ["GOLF TIPS", "FASHION", "LIFESTYLE", "EQUIPMENT"],
    teaching: ["Beginner", "Intermediate", "Advanced", "Mental Game"]
  },
  // Section Texts Config
  sections: {
    hero: {
      tagline: "Beauty & Swing",
      title: "優雅に、強く。",
      subtitle: "優雅與力量的共鳴",
      desc: "我是長腿 Vivi。用 175cm 的視野，重新定義高爾夫美學。\n這不只是揮桿，更是展現自信與風格的舞台。"
    },
    about: {
      title: "私について",
      subtitle: "About Me",
      desc1: "175 cm 的身高，曾是我在人群中顯得突兀的理由，如今卻是我在球場上最自信的武器。",
      desc2: "我深信，高爾夫不只是男性的運動，更是女性展現優雅、獨立與力量的最佳時刻。"
    },
    teaching: {
      title: "Vivi Golf Academy",
      subtitle: "Professional Lesson Plan"
    },
    video: {
      title: "Vivi Channel",
      subtitle: "Golf Tips & Lifestyle Vlogs"
    },
    lookbook: {
      title: "スタイル図鑑",
      subtitle: "Style Lookbook"
    },
    journal: {
      title: "Golf Journal",
      subtitle: "Articles & Thoughts"
    },
    contact: {
      title: "Contact Us",
      subtitle: "Get in Touch"
    },
    footer: {
      copyright: "© 2025 VIVI GOLF STYLE. DESIGNED WITH ELEGANCE."
    }
  },
  teaching: [
    {
      id: 1,
      title: "握桿基礎：蝴蝶握法",
      level: "Beginner",
      desc: "專為女性設計的握桿方式，能有效釋放手腕力量，增加桿頭速度。",
      fullContent: "<p>這是詳細的教學內容。</p><h3>為什麼選擇蝴蝶握法？</h3><p>蝴蝶握法強調<b>手指的靈活性</b>，而非手掌的死力。首先，將左手...</p><ul><li>放鬆手腕</li><li>感受桿頭重量</li><li>保持節奏</li></ul>" ,
      steps: ["左手虎口對準右肩", "右手輕包左手拇指", "保持手腕柔軟"],
      image: "https://placehold.co/600x400/fdf2f8/a8a29e?text=Grip+Lesson",
      author: { name: "Vivi", avatar: "https://placehold.co/100x100/C5A059/ffffff?text=V" }
    },
    {
      id: 2,
      title: "站姿設定：175cm 的優勢",
      level: "Intermediate",
      desc: "高個子球友如何設定脊椎角度？避免過度彎腰，保持核心穩定。",
      fullContent: "<p>高個子球友常犯的錯誤是為了遷就球桿長度而過度彎腰。</p><h3>正確的做法</h3><p>保持<b>核心收緊</b>，從髖關節前傾，而不是彎曲背部。</p>" ,
      steps: ["雙腳比肩寬略寬", "膝蓋微彎", "下巴抬高"],
      image: "https://placehold.co/600x400/e8f4f8/24416B?text=Stance+Setup",
      author: { name: "Vivi", avatar: "https://placehold.co/100x100/C5A059/ffffff?text=V" }
    }
  ],
  articles: [
    {
      id: 1,
      title: "高個子女生的揮桿優勢：如何利用槓桿原理？",
      date: "2024.10.15",
      category: "GOLF TIPS",
      image: "https://placehold.co/600x400/fdf2f8/a8a29e?text=Swing+Tips",
      excerpt: "身高不只是數字，更是物理上的絕對優勢。透過調整站姿寬度與揮桿平面，我們能產生更大的離心力...",
      content: "<p>身高對於高爾夫揮桿來說是一個巨大的物理優勢。較長的手臂意味著更大的揮桿半徑，這能自然地產生更快的桿頭速度，而無需過度用力。</p><h3>核心挑戰</h3><p>然而，高個子女生也面臨挑戰，例如核心穩定性和節奏控制。在本篇文章中，我們將深入探討如何將身高優勢轉化為穩定的擊球距離。</p><ul><li>善用寬站姿增加底盤穩定性</li><li>保持脊椎角度避免起身</li></ul>",
      author: { name: "Vivi", avatar: "https://placehold.co/100x100/C5A059/ffffff?text=V" }
    },
    {
      id: 2,
      title: "秋季球場穿搭：大地色系的溫柔美學",
      date: "2024.10.08",
      category: "FASHION",
      image: "https://placehold.co/600x400/fffbeb/b45309?text=Autumn+Fashion",
      excerpt: "在這個季節，嘗試將米色、駝色與深綠色結合。不僅融入自然景觀，更顯得優雅從容...",
      content: "<p>秋天是打高爾夫最舒適的季節。在穿搭上，我們推薦使用<b>大地色系（Earth Tone）</b>。</p><p>米白色背心搭配深綠色百褶裙，不僅保暖，還能呼應球場的草地色調。對於 175cm 的女生，建議選擇高腰剪裁的褲裝或裙裝，能進一步修飾身形比例。</p>",
      author: { name: "Editor Jessica", avatar: "https://placehold.co/100x100/ffb7b2/ffffff?text=J" }
    }
  ],
  videos: [
    {
      id: 1,
      type: 'youtube',
      title: 'Vivi 的 100 桿突破教學',
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://placehold.co/600x337/1a1918/C5A059?text=YouTube+Video',
      desc: "這支影片詳細解說了如何在三個月內突破 100 桿的障礙。重點在於短桿的穩定性以及推桿的距離控制。"
    },
    {
      id: 2,
      type: 'short',
      title: '175cm 穿搭日常 #OOTD',
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnail: 'https://placehold.co/300x533/fbcfe8/881337?text=Shorts+Preview',
      desc: "今天的球場穿搭重點：高腰裙 + 防曬內搭。"
    }
  ],
  lookbook: [
    { 
      id: 1, 
      title: 'Urban Elegance', 
      subtitle: '都會揮桿',
      image: 'https://placehold.co/600x800/fdf2f8/a8a29e?text=Urban+Gold',
      desc: '在城市中尋找果嶺的寧靜。金色配飾點綴簡約穿搭。',
      tags: ['#OOTD', '#GolfLife']
    },
    { 
      id: 2, 
      title: 'Sakura Season', 
      subtitle: '春日粉嫩',
      image: 'https://placehold.co/600x800/fbcfe8/881337?text=Sakura+Pink',
      desc: '粉色系穿搭，展現 175cm 女孩的溫柔與自信。',
      tags: ['#PinkLover', '#TallGirl']
    }
  ]
};

const INITIAL_MESSAGES = [
  { id: 1, name: 'Jessica Chen', email: 'jessica@example.com', subject: '課程諮詢', message: '請問初學者課程的收費方式？', date: '2024-10-20', read: false },
  { id: 2, name: 'Mike Wang', email: 'mike@example.com', subject: '合作邀約', message: '我們是高爾夫球具品牌，想邀請您體驗新品。', date: '2024-10-18', read: true }
];

// --- Helper Functions ---
const getEmbedUrl = (url) => {
  if (!url) return '';
  if (url.includes('youtube.com/shorts/')) {
    const videoId = url.split('/shorts/')[1].split('?')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  if (url.includes('youtube.com/watch?v=')) {
    const videoId = url.split('v=')[1].split('&')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1].split('?')[0];
    return `https://www.youtube.com/embed/${videoId}`;
  }
  return url;
};

const isExternalLink = (url) => {
  return !url.includes('youtube.com') && !url.includes('youtu.be');
};

const mockUploadImage = (callback) => {
  // Simulate an upload process
  setTimeout(() => {
    // Return a random placeholder image
    const randomColor = Math.floor(Math.random()*16777215).toString(16);
    const mockUrl = `https://placehold.co/600x400/${randomColor}/ffffff?text=Uploaded+Image`;
    callback(mockUrl);
  }, 1000);
};

// --- Helper Components ---

const Toast = ({ message, isVisible, onClose, theme }) => {
  if (!isVisible) return null;
  return (
    <div 
      className="fixed bottom-20 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-full shadow-lg z-[100] animate-fade-in-up flex items-center gap-3 transition-all"
      style={{ backgroundColor: '#1a1918', color: '#fff' }}
    >
      <CheckCircle size={18} className="text-emerald-400" />
      <span className="text-sm font-medium tracking-wide">{message}</span>
    </div>
  );
};

// --- Client-side AI Chat Assistant Widget ---
const AIChatAssistant = ({ theme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([
    { role: 'ai', text: "嗨！我是 Vivi 的 AI 助理。想知道如何提升揮桿技巧，還是需要球場穿搭建議呢？✨" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!query.trim()) return;
    const userMsg = query;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setQuery("");
    setIsLoading(true);

    const systemPrompt = `
      You are Vivi, a 175cm tall female golf influencer and coach. 
      You are friendly, stylish, and professional. 
      You use Traditional Chinese (繁體中文).
      Answer questions about golf techniques (swing, grip, stance) and golf fashion (outfits, brands).
      Keep answers concise (under 100 words) and encouraging. Use emojis like ⛳️, ✨, 🏌️‍♀️.
    `;

    const aiResponse = await callGemini(userMsg, systemPrompt);
    setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end font-sans">
      {isOpen && (
        <div className="mb-4 w-80 md:w-96 bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col animate-fade-in-up" style={{ height: '500px' }}>
          <div className="p-4 text-white flex justify-between items-center" style={{ backgroundColor: theme.primary }}>
            <div className="flex items-center gap-2">
              <Sparkles size={18} />
              <span className="font-bold tracking-wide">Ask Vivi AI</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:opacity-70"><X size={18}/></button>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-4" ref={scrollRef}>
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    m.role === 'user' 
                      ? 'bg-gray-800 text-white rounded-br-none' 
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input 
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-300 transition-shadow"
              placeholder="Ask about golf or style..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={isLoading}
              className="p-2 rounded-full text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: theme.primary }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 group relative"
        style={{ backgroundColor: theme.primary }}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={28} className="group-hover:animate-pulse" />}
        {!isOpen && (
          <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-pink-500 text-[8px] items-center justify-center">AI</span>
          </span>
        )}
      </button>
    </div>
  );
};

// Rich Text Editor (WYSIWYG)
const RichTextEditor = ({ value, onChange, placeholder, theme }) => {
  const contentRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (contentRef.current && contentRef.current.innerHTML !== value) {
      contentRef.current.innerHTML = value || '';
    }
  }, []);

  const handleInput = () => {
    if (contentRef.current) {
      onChange(contentRef.current.innerHTML);
    }
  };

  const execCmd = (command, value = null) => {
    document.execCommand(command, false, value);
    if (contentRef.current) contentRef.current.focus();
  };

  const handleImage = () => {
    const choice = window.confirm("Click OK to simulate upload, Cancel to enter URL manually.");
    if(choice) {
      setIsUploading(true);
      mockUploadImage((url) => {
        setIsUploading(false);
        execCmd('insertImage', url);
      });
    } else {
      const url = prompt("Enter image URL:");
      if(url) execCmd('insertImage', url);
    }
  };

  const handleLink = () => {
    const url = prompt("Enter URL:");
    if(url) execCmd('createLink', url);
  };

  return (
    <div className="border rounded bg-white overflow-hidden shadow-sm" style={{ borderColor: theme.border }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-gray-50 sticky top-0 z-10" style={{ borderColor: theme.border }}>
        <div className="flex gap-1 border-r pr-2 mr-1 border-gray-300">
          <button onClick={() => execCmd('undo')} className="p-1.5 hover:bg-gray-200 rounded text-gray-600" title="Undo"><Undo size={14}/></button>
          <button onClick={() => execCmd('redo')} className="p-1.5 hover:bg-gray-200 rounded text-gray-600" title="Redo"><Redo size={14}/></button>
        </div>
        <button onClick={() => execCmd('bold')} className="p-1.5 hover:bg-gray-200 rounded text-gray-700" title="Bold"><Bold size={16}/></button>
        <button onClick={() => execCmd('italic')} className="p-1.5 hover:bg-gray-200 rounded text-gray-700" title="Italic"><Italic size={16}/></button>
        <button onClick={() => execCmd('underline')} className="p-1.5 hover:bg-gray-200 rounded text-gray-700" title="Underline"><Underline size={16}/></button>
        <div className="w-px h-6 bg-gray-300 mx-1"></div>
        <button onClick={() => execCmd('formatBlock', 'H2')} className="p-1.5 hover:bg-gray-200 rounded text-gray-700 font-bold text-xs" title="Heading 2">H2</button>
        <button onClick={() => execCmd('formatBlock', 'H3')} className="p-1.5 hover:bg-gray-200 rounded text-gray-700 font-bold text-xs" title="Heading 3">H3</button>
        <div className="w-px h-6 bg-gray-300 mx-1"></div>
        <button onClick={() => execCmd('insertUnorderedList')} className="p-1.5 hover:bg-gray-200 rounded text-gray-700" title="Bullet List"><List size={16}/></button>
        <button onClick={handleLink} className="p-1.5 hover:bg-gray-200 rounded text-gray-700" title="Link"><LinkIcon size={16}/></button>
        <button onClick={handleImage} className="p-1.5 hover:bg-gray-200 rounded text-gray-700 relative" title="Image">
          <AddImage size={16}/>
          {isUploading && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>}
        </button>
      </div>
      
      {/* Editable Area */}
      <div
        ref={contentRef}
        contentEditable
        onInput={handleInput}
        className="w-full p-4 min-h-[300px] outline-none prose prose-sm max-w-none focus:bg-gray-50/30 transition-colors"
        style={{ color: theme.text }}
      />
    </div>
  );
};

// Upload Input Component (Reused)
const UploadInput = ({ label, value, onChange, placeholder, theme }) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleUploadClick = () => {
    setIsUploading(true);
    mockUploadImage((url) => {
      setIsUploading(false);
      onChange(url);
    });
  };

  return (
    <div className="w-full">
      <label className="block text-xs font-bold text-gray-400 mb-1">{label}</label>
      <div className="flex gap-2">
        <input 
          className="flex-1 border p-2 rounded bg-gray-50" 
          value={value} 
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <button 
          onClick={handleUploadClick}
          className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded text-gray-600 transition-colors flex items-center justify-center min-w-[44px]"
          title="Simulate Upload"
        >
          {isUploading ? <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div> : <Upload size={18} />}
        </button>
      </div>
    </div>
  );
};

const AdminLogin = ({ onLogin, theme }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin({
        name: 'Vivi Admin',
        email: 'vivi@gmail.com',
        avatar: 'https://placehold.co/100x100/C5A059/ffffff?text=V'
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4" style={{ backgroundColor: theme.bg }}>
      <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full text-center border" style={{ borderColor: theme.border }}>
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-serif" style={{ backgroundColor: theme.primary }}>
            V
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-2 font-serif" style={{ color: theme.text }}>Welcome Back</h2>
        <p className="text-gray-500 mb-8 text-sm">Sign in to manage your website</p>
        
        <button 
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors bg-white text-gray-700 font-medium shadow-sm"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>
        <p className="mt-6 text-xs text-gray-400 flex items-center justify-center gap-1">
          <ShieldCheck size={12}/> Secure Admin Portal
        </p>
      </div>
    </div>
  );
};

const LoadMoreButton = ({ onClick, theme, isExpanded }) => (
  <div className="text-center mt-12">
    <button 
      onClick={onClick}
      className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold border-b-2 pb-1 hover:opacity-70 transition-all"
      style={{ color: theme.text, borderColor: theme.primary }}
    >
      {isExpanded ? 'Show Less' : 'Load More'}
      <ChevronDown 
        size={14} 
        className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
      />
    </button>
  </div>
);

// --- Detail View Components ---

const ArticleDetail = ({ article, onBack, theme }) => (
  <div className="min-h-screen py-24 px-4 sm:px-6 lg:px-8 animate-fade-in-up" style={{ backgroundColor: theme.bg }}>
    <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-sm overflow-hidden border" style={{ borderColor: theme.border }}>
      <div className="relative h-64 md:h-96 w-full">
        <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 bg-white/90 p-2 rounded-full shadow-md hover:bg-white transition-colors"
          style={{ color: theme.text }}
        >
          <ArrowLeft size={24} />
        </button>
      </div>
      <div className="p-8 md:p-12">
        <div className="flex items-center gap-4 text-xs font-bold tracking-widest mb-6" style={{ color: theme.primary }}>
          <span>{article.category}</span>
          <span className="w-1 h-1 rounded-full bg-gray-300"></span>
          <span className="text-gray-400">{article.date}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4 leading-tight" style={{ color: theme.text }}>
          {article.title}
        </h1>
        {/* Author Info */}
        {article.author && (
          <div className="flex items-center gap-3 mb-8 pb-8 border-b" style={{ borderColor: theme.border }}>
            <img src={article.author.avatar} alt={article.author.name} className="w-10 h-10 rounded-full object-cover" />
            <div>
              <p className="text-sm font-bold" style={{ color: theme.text }}>{article.author.name}</p>
              <p className="text-xs text-gray-400">Author</p>
            </div>
          </div>
        )}
        
        <div 
          className="prose prose-lg max-w-none font-light leading-loose" 
          style={{ color: theme.text, '--tw-prose-headings': theme.text, '--tw-prose-links': theme.primary }}
          dangerouslySetInnerHTML={{ __html: article.content || article.excerpt }}
        />
      </div>
    </div>
  </div>
);

const LessonDetail = ({ lesson, onBack, theme }) => (
  <div className="min-h-screen py-24 px-4 sm:px-6 lg:px-8 animate-fade-in-up" style={{ backgroundColor: theme.bg }}>
    <div className="max-w-5xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 mb-8 text-sm font-bold uppercase tracking-widest hover:opacity-70"
        style={{ color: theme.text }}
      >
        <ArrowLeft size={16} /> Back to Academy
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-8 md:p-12 shadow-lg border rounded-sm" style={{ borderColor: theme.border, backgroundColor: theme.surface }}>
        <div>
          <img src={lesson.image} alt={lesson.title} className="w-full h-auto object-cover rounded shadow-sm border" style={{ borderColor: theme.border }} />
          <div className="mt-8">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4" style={{ color: theme.secondary }}>Training Steps</h3>
            <div className="space-y-4">
              {lesson.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded bg-gray-50 border border-gray-100">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: theme.primary }}>
                    {i + 1}
                  </div>
                  <p className="text-sm font-medium" style={{ color: theme.text }}>{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-start">
            <div className="inline-block px-4 py-1 text-xs font-bold uppercase tracking-wider mb-6 border rounded-full" style={{ color: theme.primary, borderColor: theme.primary }}>
              {lesson.level}
            </div>
            {/* Author Info Small */}
            {lesson.author && (
              <div className="flex items-center gap-2 mb-6">
                <span className="text-xs text-gray-400">By</span>
                <img src={lesson.author.avatar} alt={lesson.author.name} className="w-6 h-6 rounded-full object-cover" />
                <span className="text-xs font-bold" style={{ color: theme.text }}>{lesson.author.name}</span>
              </div>
            )}
          </div>
          
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-6" style={{ color: theme.text }}>{lesson.title}</h1>
          <p className="text-lg mb-8 leading-relaxed opacity-90" style={{ color: theme.text }}>{lesson.desc}</p>
          
          <div className="border-t pt-8" style={{ borderColor: theme.border }}>
             <h3 className="text-lg font-serif font-bold mb-4" style={{ color: theme.text }}>Instructor's Note</h3>
             <div 
               className="text-sm leading-loose font-light opacity-80 prose prose-sm max-w-none" 
               style={{ color: theme.text }}
               dangerouslySetInnerHTML={{ __html: lesson.fullContent || "詳細教學內容與影片解析正在製作中，敬請期待。" }}
             />
          </div>
        </div>
      </div>
    </div>
  </div>
);

// --- Frontend Components ---

const Navbar = ({ onViewChange, currentView, theme, isMobileMenuOpen, setIsMobileMenuOpen, branding }) => (
  <nav 
    className="backdrop-blur-md sticky top-0 z-50 border-b transition-all duration-300"
    style={{ backgroundColor: `${theme.bg}E6`, borderColor: theme.border }}
  >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 md:h-20 items-center">
        <div className="flex md:hidden">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} style={{ color: theme.text }}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div 
          className="flex-shrink-0 flex flex-col items-center cursor-pointer group mx-auto md:mx-0" 
          onClick={() => onViewChange('home')}
        >
          {branding.logoUrl ? (
            <img src={branding.logoUrl} alt={branding.name} className="h-10 md:h-12 w-auto object-contain" />
          ) : (
            <>
              <span className="text-xl md:text-2xl font-serif tracking-[0.2em] transition-colors font-bold whitespace-nowrap" style={{ color: theme.text }}>
                {branding.name}
              </span>
              <span className="text-[10px] tracking-widest uppercase mt-1 font-medium" style={{ color: theme.primary }}>
                {branding.subtitle}
              </span>
            </>
          )}
        </div>

        <div className="hidden md:flex space-x-8 items-center">
          {['home', 'teaching', 'about', 'videos', 'journal', 'lookbook', 'contact'].map((item) => (
            <button 
              key={item}
              onClick={() => onViewChange(item)} 
              className={`text-xs tracking-widest uppercase transition-colors hover:opacity-70 font-medium`}
              style={{ 
                color: currentView === item ? theme.primary : theme.text,
                fontWeight: currentView === item ? 'bold' : 'normal',
                borderBottom: currentView === item ? `2px solid ${theme.primary}` : 'none',
                paddingBottom: currentView === item ? '4px' : '0'
              }}
            >
              {item === 'home' ? 'Home' : item === 'teaching' ? 'Academy' : item}
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center space-x-5">
          <a href="https://www.instagram.com/vivi_golf_girl/" target="_blank" rel="noreferrer" style={{ color: theme.secondary }} className="hover:opacity-70 transition-colors"><Instagram size={18} /></a>
          <a href="https://www.youtube.com/@Vivi_golf_girl" target="_blank" rel="noreferrer" style={{ color: theme.secondary }} className="hover:opacity-70 transition-colors"><Youtube size={18} /></a>
        </div>
        
        <div className="w-6 md:hidden"></div>
      </div>
    </div>

    {isMobileMenuOpen && (
      <div className="md:hidden absolute top-16 left-0 w-full h-screen bg-white z-40 p-6 flex flex-col space-y-6" style={{ backgroundColor: theme.bg }}>
        {['home', 'teaching', 'about', 'videos', 'journal', 'lookbook', 'contact'].map((item) => (
          <button 
            key={item}
            onClick={() => {
              onViewChange(item);
              setIsMobileMenuOpen(false);
            }} 
            className="text-lg tracking-widest uppercase text-left py-2 border-b"
            style={{ color: theme.text, borderColor: theme.border }}
          >
            {item === 'teaching' ? 'Academy' : item}
          </button>
        ))}
        <button 
          onClick={() => { onViewChange('admin-dashboard'); setIsMobileMenuOpen(false); }} 
          className="text-sm uppercase text-left pt-4 opacity-50 border-t mt-4"
          style={{ color: theme.text, borderColor: theme.border }}
        >
          Admin Login
        </button>
      </div>
    )}
  </nav>
);

const Hero = ({ content, onViewChange, theme }) => (
  <div className="relative overflow-hidden min-h-[85vh] flex items-center border-b" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
    <div className="absolute top-[-10%] right-[-5%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full blur-3xl opacity-40" style={{ backgroundColor: theme.primary }}></div>
    <div className="absolute bottom-[-10%] left-[-10%] w-[400px] md:w-[600px] h-[400px] md:h-[600px] rounded-full blur-3xl opacity-50" style={{ backgroundColor: theme.secondary }}></div>
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 py-10 md:py-0">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
        <div className="order-2 lg:order-1 text-center lg:text-left animate-fade-in-up">
          <p className="text-sm tracking-[0.3em] uppercase mb-4 font-bold" style={{ color: theme.primary }}>{content.tagline}</p>
          <h1 className="text-3xl md:text-5xl font-serif leading-tight mb-6 whitespace-pre-line font-medium" style={{ color: theme.text }}>
            {content.title}<br/>
            <span className="text-xl md:text-4xl mt-2 block font-light opacity-80">{content.subtitle}</span>
          </h1>
          <p className="leading-loose tracking-wide mb-10 max-w-md mx-auto lg:mx-0 font-light whitespace-pre-line text-sm md:text-base" style={{ color: theme.text, opacity: 0.9 }}>
            {content.desc}
          </p>
          <button 
            onClick={() => onViewChange('teaching')} 
            className="group relative inline-flex items-center px-8 py-3 overflow-hidden border-2 transition-colors duration-300"
            style={{ borderColor: theme.primary, color: theme.text }}
          >
            <span className="absolute inset-0 w-full h-full transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" style={{ backgroundColor: theme.primary }}></span>
            <span className="relative text-sm tracking-[0.2em] uppercase group-hover:text-white transition-colors font-bold">Start Learning</span>
          </button>
        </div>
        <div className="order-1 lg:order-2 relative flex justify-center mb-8 lg:mb-0">
          <div className="relative w-[280px] md:w-[380px] h-[350px] md:h-[500px]">
            <div className="absolute top-4 right-4 w-full h-full border-2 z-0" style={{ borderColor: theme.primary }}></div>
            <img src="https://placehold.co/800x1100/fae8e8/a8a29e?text=Vivi+Elegance" alt="Vivi" className="absolute inset-0 w-full h-full object-cover shadow-xl z-10 opacity-95 hover:grayscale-0 transition-all duration-700 grayscale-[10%]" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ContactSection = ({ theme, texts, settings, onSubmit }) => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData, settings.notificationEmail);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="py-16 md:py-24 border-b" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-serif tracking-widest font-bold" style={{ color: theme.text }}>{texts.title}</h2>
          <p className="text-xs uppercase tracking-[0.3em] mt-3 font-bold" style={{ color: theme.primary }}>{texts.subtitle}</p>
        </div>

        <div className="bg-white p-8 md:p-12 shadow-sm border" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
           <form onSubmit={handleSubmit} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                 <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: theme.text }}>Name</label>
                 <input 
                   required
                   className="w-full border p-3 rounded-sm bg-gray-50 focus:outline-none focus:ring-1"
                   style={{ borderColor: theme.border, outlineColor: theme.primary }}
                   value={formData.name}
                   onChange={e => setFormData({...formData, name: e.target.value})}
                 />
               </div>
               <div>
                 <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: theme.text }}>Email</label>
                 <input 
                   required
                   type="email"
                   className="w-full border p-3 rounded-sm bg-gray-50 focus:outline-none focus:ring-1"
                   style={{ borderColor: theme.border, outlineColor: theme.primary }}
                   value={formData.email}
                   onChange={e => setFormData({...formData, email: e.target.value})}
                 />
               </div>
             </div>
             <div>
               <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: theme.text }}>Subject</label>
               <input 
                 required
                 className="w-full border p-3 rounded-sm bg-gray-50 focus:outline-none focus:ring-1"
                 style={{ borderColor: theme.border, outlineColor: theme.primary }}
                 value={formData.subject}
                 onChange={e => setFormData({...formData, subject: e.target.value})}
               />
             </div>
             <div>
               <label className="block text-xs font-bold uppercase tracking-wider mb-2" style={{ color: theme.text }}>Message</label>
               <textarea 
                 required
                 rows={5}
                 className="w-full border p-3 rounded-sm bg-gray-50 focus:outline-none focus:ring-1"
                 style={{ borderColor: theme.border, outlineColor: theme.primary }}
                 value={formData.message}
                 onChange={e => setFormData({...formData, message: e.target.value})}
               />
             </div>
             <button 
               type="submit"
               className="w-full py-4 text-white font-bold tracking-widest uppercase transition-opacity hover:opacity-90 flex items-center justify-center gap-2"
               style={{ backgroundColor: theme.primary }}
             >
               <Send size={16} /> Send Message
             </button>
           </form>
        </div>
      </div>
    </div>
  );
};

const TeachingSection = ({ lessons, texts, theme, onLessonSelect }) => {
  const [visibleCount, setVisibleCount] = useState(2); 
  
  const handleLoadMore = () => {
    setVisibleCount(prev => prev >= lessons.length ? 2 : prev + 3);
  };

  const visibleLessons = lessons.slice(0, visibleCount);

  return (
    <div className="py-16 md:py-24 border-b" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-serif tracking-widest font-bold" style={{ color: theme.text }}>{texts.title}</h2>
          <p className="text-xs uppercase tracking-[0.3em] mt-3 font-bold" style={{ color: theme.primary }}>{texts.subtitle}</p>
        </div>

        <div className="space-y-12">
          {visibleLessons.map((lesson, index) => (
            <div 
              key={lesson.id} 
              onClick={() => onLessonSelect(lesson.id)}
              className="flex flex-col md:flex-row gap-8 items-center bg-white border p-6 md:p-8 shadow-sm transition-all hover:shadow-lg hover:scale-[1.01] cursor-pointer animate-fade-in-up"
              style={{ 
                borderColor: theme.border, 
                backgroundColor: theme.surface 
              }}
            >
              <div className={`w-full md:w-1/2 overflow-hidden rounded-sm ${index % 2 === 1 ? 'md:order-2' : ''}`}>
                <img src={lesson.image} alt={lesson.title} className="w-full h-64 object-cover" />
              </div>
              <div className={`w-full md:w-1/2 ${index % 2 === 1 ? 'md:order-1 md:text-right' : 'md:text-left'}`}>
                <div className={`inline-block px-3 py-1 text-[10px] uppercase tracking-wider mb-4 border font-bold`} style={{ color: theme.primary, borderColor: theme.primary }}>
                  {lesson.level}
                </div>
                <h3 className="text-2xl font-serif mb-4" style={{ color: theme.text }}>{lesson.title}</h3>
                <p className="text-sm leading-relaxed mb-6 opacity-80" style={{ color: theme.text }}>{lesson.desc}</p>
                <span className="text-xs font-bold border-b pb-1" style={{ color: theme.primary, borderColor: theme.primary }}>VIEW LESSON</span>
              </div>
            </div>
          ))}
        </div>
        
        {lessons.length > 2 && (
          <LoadMoreButton 
            onClick={handleLoadMore} 
            theme={theme} 
            isExpanded={visibleCount >= lessons.length} 
          />
        )}
      </div>
    </div>
  );
};

const VideoSection = ({ videos, texts, theme }) => {
  const [shortsCount, setShortsCount] = useState(4);
  const [openDescId, setOpenDescId] = useState(null); 
  const shorts = videos.filter(v => v.type === 'short');
  const youtubes = videos.filter(v => v.type === 'youtube');
  
  const handleLoadMore = () => {
    setShortsCount(prev => prev >= shorts.length ? 4 : prev + 4);
  };

  return (
    <div className="py-16 md:py-20 border-b" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-serif tracking-widest font-bold" style={{ color: theme.text }}>{texts.title}</h2>
          <p className="text-xs uppercase tracking-[0.3em] mt-2 font-bold" style={{ color: theme.primary }}>{texts.subtitle}</p>
        </div>
        
        <div className="mb-12 md:mb-16">
          {youtubes.map(video => (
            <div key={video.id} className="max-w-4xl mx-auto p-4 rounded-sm shadow-sm border mb-8" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
              <div className="aspect-w-16 aspect-h-9 w-full relative pt-[56.25%] bg-black">
                  <iframe 
                    className="absolute top-0 left-0 w-full h-full"
                    src={getEmbedUrl(video.url)} 
                    title={video.title} 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                  ></iframe>
              </div>
              <div className="mt-4">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 cursor-pointer" onClick={() => setOpenDescId(openDescId === video.id ? null : video.id)}>
                    <h3 className="font-serif text-lg md:text-xl font-bold flex items-center gap-2" style={{ color: theme.text }}>
                      {video.title}
                      <ChevronDown size={16} className={`transition-transform ${openDescId === video.id ? 'rotate-180' : ''}`}/>
                    </h3>
                    <span className="text-xs border px-2 py-1 font-bold" style={{ color: theme.primary, borderColor: theme.primary }}>YOUTUBE</span>
                  </div>
                  {openDescId === video.id && video.desc && (
                    <div className="mt-3 text-sm font-light p-4 bg-white/50 rounded" style={{ color: theme.text }}>
                      {video.desc}
                    </div>
                  )}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {shorts.slice(0, shortsCount).map(video => {
             const isExternal = isExternalLink(video.url);
             const embedUrl = getEmbedUrl(video.url);
             
             return (
              <div key={video.id} className="group relative aspect-[9/16] bg-gray-100 overflow-hidden rounded-lg border shadow-sm animate-fade-in-up" style={{ borderColor: theme.border }}>
                {isExternal ? (
                  <a href={video.url} target="_blank" rel="noreferrer" className="block w-full h-full relative cursor-pointer">
                    <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white/20 backdrop-blur-sm p-3 rounded-full text-white">
                        <ExternalLink size={24} />
                      </div>
                    </div>
                  </a>
                ) : (
                  <iframe 
                    src={embedUrl}
                    className="w-full h-full absolute inset-0"
                    title={video.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                  />
                )}
                {isExternal && (
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent pointer-events-none">
                     <p className="text-white text-xs font-bold line-clamp-2">{video.title}</p>
                     <span className="text-[10px] text-gray-300 flex items-center gap-1 mt-1"><Instagram size={10}/> External Link</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {shorts.length > 4 && (
          <LoadMoreButton 
            onClick={handleLoadMore} 
            theme={theme} 
            isExpanded={shortsCount >= shorts.length} 
          />
        )}
      </div>
    </div>
  );
};

const JournalSection = ({ articles, texts, theme, onArticleSelect }) => {
  const [visibleCount, setVisibleCount] = useState(2);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev >= articles.length ? 2 : prev + 2);
  };

  const visibleArticles = articles.slice(0, visibleCount);

  return (
    <div className="py-16 md:py-24 border-b" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
      <div className="max-w-5xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl font-serif tracking-widest font-bold" style={{ color: theme.text }}>{texts.title}</h2>
          <p className="text-xs uppercase tracking-[0.3em] mt-2 font-bold" style={{ color: theme.primary }}>{texts.subtitle}</p>
        </div>

        <div className="grid gap-8 md:gap-12">
          {visibleArticles.map((article, idx) => (
            <div 
              key={article.id} 
              onClick={() => onArticleSelect(article.id)}
              className="group p-6 md:p-0 flex flex-col md:flex-row gap-6 md:gap-8 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 items-center border md:border-0 md:bg-transparent bg-white animate-fade-in-up cursor-pointer" 
                style={{ 
                  borderColor: theme.border, 
                  backgroundColor: theme.surface
                }}>
              <div className="w-full md:w-5/12 overflow-hidden h-48 md:h-64 shadow-inner border" style={{ borderColor: theme.border }}>
                <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div className="w-full md:w-7/12 md:pr-8 text-center md:text-left">
                  <div className="flex justify-center md:justify-start space-x-3 mb-3">
                    <span className="text-[10px] tracking-widest uppercase font-bold" style={{ color: theme.primary }}>{article.category}</span>
                    <span className="text-[10px] tracking-widest text-gray-400">|</span>
                    <span className="text-[10px] tracking-widest text-gray-500">{article.date}</span>
                  </div>
                  <h3 className="text-lg md:text-xl font-serif mb-4 transition-colors font-bold group-hover:text-opacity-70" style={{ color: theme.text }}>{article.title}</h3>
                  <p className="text-sm font-light leading-relaxed mb-6 line-clamp-2" style={{ color: theme.text, opacity: 0.8 }}>{article.excerpt}</p>
                  <button className="text-xs tracking-[0.2em] border-b-2 pb-1 transition-colors hover:opacity-70 font-bold" style={{ color: theme.text, borderColor: theme.primary }}>READ MORE</button>
              </div>
            </div>
          ))}
        </div>

        {articles.length > 2 && (
          <LoadMoreButton 
            onClick={handleLoadMore} 
            theme={theme} 
            isExpanded={visibleCount >= articles.length} 
          />
        )}
      </div>
    </div>
  );
};

const AboutSection = ({ content, theme }) => (
  <div className="py-16 md:py-24 border-b relative" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
    <div className="max-w-4xl mx-auto px-6 text-center">
      <div className="inline-block p-px w-24 mb-8" style={{ background: `linear-gradient(90deg, transparent, ${theme.primary}, transparent)` }}></div>
      <h2 className="text-2xl md:text-3xl font-serif mb-6 tracking-widest font-bold" style={{ color: theme.text }}>{content.title}</h2>
      <p className="text-sm uppercase tracking-[0.3em] mb-12 font-bold" style={{ color: theme.primary }}>{content.subtitle}</p>
      
      <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center text-left">
        <div className="space-y-6 font-light leading-loose" style={{ color: theme.text }}>
          <p>{content.desc1}</p>
          <p>{content.desc2}</p>
        </div>
        <div className="p-10 relative border" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
           {/* Decorative Borders */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2" style={{ borderColor: theme.primary }}></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2" style={{ borderColor: theme.primary }}></div>
          <ul className="space-y-4 font-light" style={{ color: theme.text }}>
            <li className="flex items-center"><span className="w-2 h-2 rounded-full mr-4" style={{ backgroundColor: theme.secondary }}></span>Height: 175cm / 5'9"</li>
            <li className="flex items-center"><span className="w-2 h-2 rounded-full mr-4" style={{ backgroundColor: theme.secondary }}></span>Style: Elegant & Powerful</li>
            <li className="flex items-center"><span className="w-2 h-2 rounded-full mr-4" style={{ backgroundColor: theme.secondary }}></span>Vision: Golf is a Lifestyle</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

const LookbookSection = ({ items, texts, theme }) => (
  <div className="py-16 md:py-24 border-b" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12 md:mb-16">
        <h2 className="text-2xl md:text-3xl font-serif tracking-widest font-bold" style={{ color: theme.text }}>{texts.title}</h2>
        <p className="text-sm uppercase tracking-[0.3em] mt-3 font-bold" style={{ color: theme.primary }}>{texts.subtitle}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {items.map((item, index) => (
          <div key={item.id} className={`group cursor-pointer ${index % 2 !== 0 ? 'md:mt-16' : ''}`}>
            <div className="relative overflow-hidden mb-6 border shadow-sm" style={{ borderColor: theme.border }}>
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors z-10"></div>
              <img src={item.image} alt={item.title} className="w-full h-[400px] md:h-[500px] object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out" />
            </div>
            <div className="text-center md:text-left">
              <span className="text-xs tracking-widest uppercase block mb-2 font-bold" style={{ color: theme.primary }}>{item.subtitle}</span>
              <h3 className="text-2xl font-serif mb-3 font-medium" style={{ color: theme.text }}>{item.title}</h3>
              <p className="font-light text-sm leading-relaxed mb-4 opacity-80" style={{ color: theme.text }}>{item.desc}</p>
              <div className="flex justify-center md:justify-start gap-2">
                {item.tags?.map(tag => (
                  <span key={tag} className="text-[10px] px-2 py-1 rounded-full bg-gray-100 text-gray-600">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const Footer = ({ theme, texts, branding, onViewChange }) => (
  <footer className="border-t pt-20 pb-10" style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <div className="mb-10">
        <span className="text-3xl font-serif tracking-[0.2em] font-bold" style={{ color: theme.text }}>{branding.name}</span>
        <div className="w-12 h-px mx-auto mt-6 mb-6" style={{ backgroundColor: theme.primary }}></div>
        <p className="text-xs tracking-widest mb-8 font-medium" style={{ color: theme.secondary }}>{branding.subtitle}</p>
      </div>
      <div className="flex justify-center space-x-6 mb-8">
        <a href="https://www.instagram.com/vivi_golf_girl/" className="hover:opacity-70 transition-opacity" style={{ color: theme.text }}><Instagram size={24} /></a>
        <a href="https://www.youtube.com/@Vivi_golf_girl" className="hover:opacity-70 transition-opacity" style={{ color: theme.text }}><Youtube size={24} /></a>
      </div>
      <div className="flex flex-col items-center gap-4">
        <p className="text-[10px] tracking-widest opacity-50" style={{ color: theme.text }}>{texts.copyright}</p>
        <button 
          onClick={() => onViewChange('admin-dashboard')}
          className="text-[10px] uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity"
          style={{ color: theme.text }}
        >
          Admin Login
        </button>
      </div>
    </div>
  </footer>
);

// --- Admin Components ---

const AdminSidebar = ({ currentView, onViewChange, theme, onLogout, user }) => (
  <div className={`hidden md:flex bg-[#1a1918] text-stone-300 min-h-screen flex-col flex-shrink-0 w-64`}>
    <div className="p-8 border-b border-gray-800">
      <span className="text-xl font-serif tracking-widest font-bold block" style={{ color: theme.primary }}>Vivi Admin</span>
      <div className="mt-4 flex items-center gap-3">
        <img src={user.avatar} className="w-8 h-8 rounded-full bg-gray-700" alt="Admin" />
        <div className="text-xs">
          <div className="text-white font-bold">{user.name}</div>
          <div className="text-gray-500 truncate w-24">{user.email}</div>
        </div>
      </div>
    </div>
    <nav className="flex-1 px-4 space-y-2 mt-4">
      {[
        { id: 'admin-dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'admin-inbox', icon: Mail, label: 'Inbox (Messages)' },
        { id: 'admin-settings', icon: Settings, label: 'Settings & Meta' },
        { id: 'admin-editor', icon: Edit3, label: 'Site Editor' },
        { id: 'admin-articles', icon: FileText, label: 'Manage Articles' },
        { id: 'admin-teaching', icon: BookOpen, label: 'Academy (Teaching)' },
        { id: 'admin-videos', icon: Video, label: 'Manage Videos' },
        { id: 'admin-lookbook', icon: ImageIcon, label: 'Manage Lookbook' },
      ].map(item => (
        <button 
          key={item.id}
          onClick={() => onViewChange(item.id)}
          className={`w-full flex items-center space-x-3 px-4 py-3 rounded transition-all duration-300 ${currentView === item.id ? 'bg-white/10 text-white border-l-4' : 'hover:bg-white/5'}`}
          style={{ borderColor: currentView === item.id ? theme.primary : 'transparent', color: currentView === item.id ? theme.primary : '#a8a29e' }}
        >
          <item.icon size={18} />
          <span className="text-sm tracking-wide font-medium">{item.label}</span>
        </button>
      ))}
    </nav>
    <div className="p-8 border-t border-white/5">
      <button onClick={() => onViewChange('home')} className="w-full flex items-center space-x-3 hover:text-white transition-colors mb-4">
        <LogOut size={18} />
        <span className="text-sm tracking-wide">Exit to Site</span>
      </button>
      <button onClick={onLogout} className="w-full flex items-center space-x-3 text-red-400 hover:text-red-300 transition-colors">
        <Lock size={18} />
        <span className="text-sm tracking-wide">Logout</span>
      </button>
    </div>
  </div>
);

const AdminBottomNav = ({ currentView, onViewChange, theme }) => {
  const MENU_ITEMS = [
    { id: 'admin-dashboard', icon: LayoutDashboard, label: 'Dash' },
    { id: 'admin-inbox', icon: Mail, label: 'Inbox' },
    { id: 'admin-editor', icon: Edit3, label: 'Edit' },
    { id: 'admin-articles', icon: FileText, label: 'Blog' },
    { id: 'admin-settings', icon: Settings, label: 'Set' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 w-full bg-[#1a1918] border-t border-gray-800 flex justify-around items-center h-16 z-50 px-2">
      {MENU_ITEMS.map(item => (
        <button
          key={item.id}
          onClick={() => onViewChange(item.id)}
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${currentView === item.id ? 'text-white' : 'text-gray-500'}`}
          style={{ color: currentView === item.id ? theme.primary : undefined }}
        >
          <item.icon size={20} />
          <span className="text-[10px] tracking-wide uppercase">{item.label}</span>
        </button>
      ))}
       <button
          onClick={() => onViewChange('home')}
          className="flex flex-col items-center justify-center w-full h-full space-y-1 text-gray-500"
        >
          <LogOut size={20} />
          <span className="text-[10px] tracking-wide uppercase">Exit</span>
        </button>
    </div>
  );
};

const AdminMessageManager = ({ messages, setMessages, theme, showToast }) => {
  const handleDelete = (id) => {
    if(window.confirm("Delete this message?")) {
      setMessages(messages.filter(m => m.id !== id));
      showToast("Message deleted");
    }
  };

  const toggleRead = (id) => {
    setMessages(messages.map(m => m.id === id ? { ...m, read: !m.read } : m));
  };

  return (
    <div className="p-6 md:p-10 min-h-screen pb-24" style={{ backgroundColor: theme.bg }}>
      <h2 className="text-2xl font-serif font-bold mb-8" style={{ color: theme.text }}>Inbox ({messages.filter(m => !m.read).length} Unread)</h2>
      
      <div className="bg-white rounded shadow-sm overflow-hidden border" style={{ borderColor: theme.border }}>
        {messages.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No messages yet.</div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`p-4 border-b flex flex-col md:flex-row gap-4 hover:bg-gray-50 transition-colors ${!msg.read ? 'bg-blue-50/50' : ''}`} style={{ borderColor: theme.border }}>
               <div className="flex-1">
                 <div className="flex justify-between items-start mb-1">
                   <h4 className={`font-bold text-sm ${!msg.read ? 'text-black' : 'text-gray-600'}`}>{msg.subject}</h4>
                   <span className="text-xs text-gray-400">{msg.date}</span>
                 </div>
                 <div className="text-xs text-gray-500 mb-2">From: {msg.name} ({msg.email})</div>
                 <p className="text-sm text-gray-800 leading-relaxed">{msg.message}</p>
               </div>
               <div className="flex items-center gap-2 md:self-center">
                 <button 
                  onClick={() => toggleRead(msg.id)}
                  className={`px-3 py-1 text-xs rounded border ${msg.read ? 'text-gray-400' : 'text-blue-600 border-blue-200 bg-blue-50'}`}
                 >
                   {msg.read ? 'Mark Unread' : 'Mark Read'}
                 </button>
                 <button onClick={() => handleDelete(msg.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={16} /></button>
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const AdminSettings = ({ theme, setTheme, siteContent, setSiteContent, showToast }) => {
  const [activeTab, setActiveTab] = useState('theme'); 
  const [meta, setMeta] = useState(siteContent.meta);
  const [categories, setCategories] = useState(siteContent.categories);
  const [settings, setSettings] = useState(siteContent.settings);
  const [newCat, setNewCat] = useState('');
  const [activeCatType, setActiveCatType] = useState('articles'); 

  const handleSaveMeta = () => {
    setSiteContent(prev => ({ ...prev, meta }));
    showToast("Meta tags updated successfully!");
  };

  const handleSaveEmail = () => {
    setSiteContent(prev => ({ ...prev, settings }));
    showToast("Email settings updated!");
  };

  const handleAddCat = () => {
    if(!newCat) return;
    setCategories(prev => ({
      ...prev,
      [activeCatType]: [...prev[activeCatType], newCat]
    }));
    setNewCat('');
  };

  const handleRemoveCat = (cat) => {
    setCategories(prev => ({
      ...prev,
      [activeCatType]: prev[activeCatType].filter(c => c !== cat)
    }));
  };

  const handleSaveCats = () => {
    setSiteContent(prev => ({ ...prev, categories }));
    showToast("Categories updated!");
  };

  return (
    <div className="p-6 md:p-10 min-h-screen pb-24" style={{ backgroundColor: theme.bg }}>
       <h2 className="text-2xl font-serif font-bold mb-8" style={{ color: theme.text }}>Settings</h2>
       
       <div className="flex space-x-4 mb-8 border-b overflow-x-auto" style={{ borderColor: theme.border }}>
         {['theme', 'meta', 'email', 'cats'].map(tab => (
           <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 px-4 text-sm font-bold uppercase tracking-wider whitespace-nowrap ${activeTab === tab ? 'border-b-2' : 'opacity-50'}`}
            style={{ 
              borderColor: activeTab === tab ? theme.primary : 'transparent',
              color: theme.text 
            }}
           >
             {tab === 'theme' ? 'Visual Theme' : tab === 'meta' ? 'SEO / Meta' : tab === 'email' ? 'Email Notif' : 'Categories'}
           </button>
         ))}
       </div>
       
       {activeTab === 'theme' && (
         <div className="bg-white p-6 rounded shadow-sm border animate-fade-in-up" style={{ borderColor: theme.border }}>
           <h3 className="font-bold mb-6 uppercase tracking-widest text-xs" style={{ color: theme.text }}>Select Theme</h3>
           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {Object.values(THEMES).map(t => (
                <button
                  key={t.id}
                  onClick={() => { setTheme(t); showToast(`Theme changed to ${t.name}`); }}
                  className={`flex items-center p-4 rounded-lg border-2 transition-all ${theme.id === t.id ? 'ring-2 ring-offset-2' : 'hover:bg-gray-50'}`}
                  style={{ 
                    borderColor: theme.id === t.id ? t.primary : t.border,
                    ringColor: t.primary,
                    backgroundColor: t.bg
                  }}
                >
                  <div className="w-8 h-8 rounded-full mr-4 border-2 shadow-sm" style={{ backgroundColor: t.primary, borderColor: 'white' }}></div>
                  <div className="text-left">
                    <span className="block font-bold text-sm" style={{ color: t.text }}>{t.name}</span>
                    <span className="block text-xs opacity-60" style={{ color: t.text }}>Preview</span>
                  </div>
                  {theme.id === t.id && <CheckCircle size={20} className="ml-auto" style={{ color: t.primary }} />}
                </button>
              ))}
           </div>
         </div>
       )}

       {activeTab === 'email' && (
         <div className="bg-white p-6 rounded shadow-sm border animate-fade-in-up" style={{ borderColor: theme.border }}>
           <h3 className="font-bold mb-4 uppercase tracking-widest text-xs" style={{ color: theme.text }}>Email Notifications</h3>
           <p className="text-xs mb-6 text-gray-500">Configure where to send contact form submissions.</p>
           
           <div className="space-y-4">
             <div>
               <label className="block text-xs font-bold text-gray-400 mb-1">Receiver Email</label>
               <input 
                  type="email" 
                  className="w-full border p-2 rounded bg-gray-50" 
                  value={settings.notificationEmail} 
                  onChange={e => setSettings({...settings, notificationEmail: e.target.value})} 
               />
             </div>
             <div className="flex items-center gap-2">
               <input 
                 type="checkbox" 
                 id="enableEmail"
                 checked={settings.enableEmailNotifications}
                 onChange={e => setSettings({...settings, enableEmailNotifications: e.target.checked})}
               />
               <label htmlFor="enableEmail" className="text-sm font-bold text-gray-700">Enable Email Sending (Simulated)</label>
             </div>
             <button onClick={handleSaveEmail} className="px-6 py-2 text-white font-bold rounded" style={{ backgroundColor: theme.primary }}>Save Email Settings</button>
           </div>
         </div>
       )}

       {activeTab === 'meta' && (
         <div className="grid md:grid-cols-2 gap-8 animate-fade-in-up">
           <div className="bg-white p-6 rounded shadow-sm border" style={{ borderColor: theme.border }}>
             <h3 className="font-bold mb-4 uppercase tracking-widest text-xs" style={{ color: theme.text }}>Edit Meta Tags</h3>
             <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1">Page Title</label>
                  <input className="w-full border p-2 rounded bg-gray-50" value={meta.title} onChange={e => setMeta({...meta, title: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1">Description</label>
                  <textarea className="w-full border p-2 rounded bg-gray-50 h-24" value={meta.description} onChange={e => setMeta({...meta, description: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1">Keywords</label>
                  <input className="w-full border p-2 rounded bg-gray-50" value={meta.keywords} onChange={e => setMeta({...meta, keywords: e.target.value})} />
                </div>
                <button onClick={handleSaveMeta} className="w-full py-2 text-white font-bold rounded" style={{ backgroundColor: theme.primary }}>Save SEO Settings</button>
             </div>
           </div>

           <div className="bg-white p-6 rounded shadow-sm border" style={{ borderColor: theme.border }}>
             <h3 className="font-bold mb-4 uppercase tracking-widest text-xs flex items-center" style={{ color: theme.text }}><Search size={14} className="mr-2"/> Search Result Preview</h3>
             <div className="bg-white p-4 rounded">
                <div className="text-sm text-[#202124] mb-1 flex items-center gap-2">
                   <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px]">V</div>
                   <span className="text-[#202124]">vivi-golf.com</span>
                </div>
                <div className="text-xl text-[#1a0dab] hover:underline cursor-pointer mb-1 line-clamp-1">{meta.title}</div>
                <div className="text-sm text-[#4d5156] line-clamp-2">{meta.description}</div>
             </div>
           </div>
         </div>
       )}

       {activeTab === 'cats' && (
         <div className="bg-white p-6 rounded shadow-sm border animate-fade-in-up" style={{ borderColor: theme.border }}>
           <h3 className="font-bold mb-4 uppercase tracking-widest text-xs" style={{ color: theme.text }}>Manage Categories</h3>
           
           <div className="flex space-x-2 mb-6">
             {['articles', 'teaching'].map(type => (
               <button 
                 key={type}
                 onClick={() => setActiveCatType(type)}
                 className={`px-3 py-1 text-xs uppercase font-bold rounded-full border transition-colors ${activeCatType === type ? 'text-white' : 'text-gray-500'}`}
                 style={{ 
                   backgroundColor: activeCatType === type ? theme.primary : 'transparent',
                   borderColor: activeCatType === type ? theme.primary : theme.border
                 }}
               >
                 {type}
               </button>
             ))}
           </div>

           <div className="flex gap-2 mb-4">
             <input 
               placeholder="New Category Name" 
               className="border p-2 rounded flex-1 bg-gray-50"
               value={newCat}
               onChange={e => setNewCat(e.target.value)}
             />
             <button onClick={handleAddCat} className="px-4 text-white font-bold rounded" style={{ backgroundColor: theme.primary }}><Plus size={18}/></button>
           </div>

           <div className="flex flex-wrap gap-2 mb-6">
             {categories[activeCatType].map(cat => (
               <div key={cat} className="flex items-center pl-3 pr-2 py-1 rounded-full bg-gray-100 border text-sm text-gray-700">
                 {cat}
                 <button onClick={() => handleRemoveCat(cat)} className="ml-2 text-gray-400 hover:text-red-500"><X size={14}/></button>
               </div>
             ))}
           </div>
           
           <button onClick={handleSaveCats} className="px-6 py-2 text-white font-bold rounded" style={{ backgroundColor: theme.primary }}>Save Categories</button>
         </div>
       )}
    </div>
  );
};

// Enhanced Site Editor (Full)
const SiteEditor = ({ siteContent, setSiteContent, theme, showToast }) => {
  const [activeSection, setActiveSection] = useState('hero');
  const [tempContent, setTempContent] = useState(siteContent.sections);
  const [branding, setBranding] = useState(siteContent.branding);

  const handleSave = () => {
    setSiteContent(prev => ({ ...prev, sections: tempContent, branding: branding }));
    showToast("Site content & branding updated!");
  };

  const handleChange = (section, field, value) => {
    setTempContent(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const SECTIONS = [
    'hero', 'about', 'teaching', 'video', 'lookbook', 'journal', 'contact', 'footer'
  ];

  return (
    <div className="p-6 md:p-10 min-h-screen pb-24" style={{ backgroundColor: theme.bg }}>
       <div className="flex justify-between items-center mb-8">
         <h2 className="text-2xl font-serif font-bold" style={{ color: theme.text }}>Site Text Editor</h2>
         <button onClick={handleSave} className="flex items-center text-white px-4 py-2 rounded shadow hover:opacity-90 transition-opacity font-bold" style={{ backgroundColor: theme.primary }}>
           <Save size={16} className="mr-2"/> Save
         </button>
       </div>

       <div className="grid gap-8">
         {/* Branding Settings */}
         <div className="bg-white p-6 rounded shadow-sm border" style={{ borderColor: theme.border }}>
           <h3 className="font-bold mb-4 uppercase tracking-widest text-xs border-b pb-2" style={{ color: theme.text, borderColor: theme.border }}>Global Branding (Logo Area & Footer)</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
             <div>
               <label className="block text-xs font-bold text-gray-400 mb-1">Brand Name</label>
               <input className="w-full border p-2 rounded bg-gray-50" value={branding.name} onChange={(e) => setBranding({...branding, name: e.target.value})} />
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-400 mb-1">Subtitle</label>
               <input className="w-full border p-2 rounded bg-gray-50" value={branding.subtitle} onChange={(e) => setBranding({...branding, subtitle: e.target.value})} />
             </div>
           </div>
           <div>
             <UploadInput 
               label="Logo Image URL (Overrides Brand Name Text)"
               value={branding.logoUrl}
               onChange={(val) => setBranding({...branding, logoUrl: val})}
               placeholder="https://example.com/logo.png"
             />
           </div>
         </div>

         {/* Section Settings */}
         <div className="bg-white p-6 rounded shadow-sm border" style={{ borderColor: theme.border }}>
           {/* Tabs for Sections */}
           <div className="flex space-x-2 mb-8 overflow-x-auto pb-2 border-b">
             {SECTIONS.map(sec => (
               <button
                 key={sec}
                 onClick={() => setActiveSection(sec)}
                 className={`px-4 py-2 text-xs font-bold uppercase rounded-t-lg transition-colors whitespace-nowrap`}
                 style={{ 
                   backgroundColor: activeSection === sec ? theme.primary : '#f3f4f6',
                   color: activeSection === sec ? 'white' : '#6b7280'
                 }}
               >
                 {sec}
               </button>
             ))}
           </div>

           <div className="space-y-4">
             {Object.keys(tempContent[activeSection]).map(field => (
               <div key={field}>
                 <label className="block text-xs font-bold text-gray-400 mb-1 capitalize">{field}</label>
                 {field.startsWith('desc') ? (
                   <textarea 
                    className="w-full border p-2 rounded text-gray-700 bg-gray-50 h-24" 
                    value={tempContent[activeSection][field]} 
                    onChange={(e) => handleChange(activeSection, field, e.target.value)} 
                   />
                 ) : (
                   <input 
                    type="text" 
                    className="w-full border p-2 rounded text-gray-700 bg-gray-50" 
                    value={tempContent[activeSection][field]} 
                    onChange={(e) => handleChange(activeSection, field, e.target.value)} 
                   />
                 )}
               </div>
             ))}
           </div>
         </div>
       </div>
    </div>
  );
};

const ContentManager = ({ type, items, setItems, theme, categories, showToast }) => {
  const [newItem, setNewItem] = useState({ title: '', subtitle: '', category: '', type: 'youtube', url: '', steps: [], level: '', content: '', desc: '', image: '', tags: '', authorName: '', authorAvatar: '' });
  const [isGenerating, setIsGenerating] = useState(false);
  
  const handleDelete = (id) => {
    if(window.confirm("確認刪除?")) setItems(items.filter(i => i.id !== id));
  };

  // AI Content Generation Logic
  const handleAIGenerate = async () => {
    if (!newItem.title) {
      alert("請先輸入標題 (Title) 以便 AI 生成內容");
      return;
    }
    
    setIsGenerating(true);
    let prompt = "";
    
    if (type === 'articles') {
      prompt = `Write a blog post content about golf titled "${newItem.title}". 
      Format with HTML tags like <p>, <h3>, <ul>, <li>. 
      Tone: Professional, encouraging, and stylish (Vivi brand). 
      Language: Traditional Chinese (繁體中文).`;
    } else if (type === 'teaching') {
      prompt = `Write a golf lesson guide titled "${newItem.title}". 
      Include steps and tips. Format with HTML tags like <p>, <h3>, <ul>, <li>. 
      Tone: Instructional and clear. 
      Language: Traditional Chinese (繁體中文).`;
    } else {
      setIsGenerating(false);
      return;
    }

    const aiContent = await callGemini(prompt);
    setNewItem({ ...newItem, content: aiContent });
    setIsGenerating(false);
    showToast("AI Content Generated!");
  };

  const handleAdd = () => {
    const item = {
      id: Date.now(),
      ...newItem,
      date: new Date().toLocaleDateString(),
      image: newItem.image || 'https://placehold.co/600x400/eee/999?text=New+Content',
      thumbnail: newItem.image || 'https://placehold.co/600x400/000/fff?text=Video',
      steps: type === 'teaching' ? ["Step 1", "Step 2"] : [],
      desc: newItem.desc || (newItem.content ? newItem.content.substring(0, 50) + "..." : "New content added..."),
      fullContent: newItem.content,
      excerpt: newItem.content ? newItem.content.replace(/<[^>]+>/g, '').substring(0, 50) + "..." : "New content added...",
      level: newItem.level || (type === 'teaching' && categories.teaching[0]) || "Beginner",
      tags: newItem.tags ? newItem.tags.split(',').map(t => t.trim()) : [],
      author: {
        name: newItem.authorName || 'Vivi',
        avatar: newItem.authorAvatar || 'https://placehold.co/100x100/C5A059/ffffff?text=V'
      }
    };
    setItems([...items, item]);
    setNewItem({ title: '', subtitle: '', category: '', type: 'youtube', url: '', steps: [], level: '', content: '', desc: '', image: '', tags: '', authorName: '', authorAvatar: '' });
    showToast("New Item Added!");
  };

  return (
    <div className="p-6 md:p-10 min-h-screen pb-24" style={{ backgroundColor: theme.bg }}>
      <h2 className="text-2xl font-serif mb-8 capitalize font-bold" style={{ color: theme.text }}>Manage {type === 'teaching' ? 'Teaching (Academy)' : type === 'lookbook' ? 'Lookbook' : type}</h2>
      
      <div className="bg-white p-6 rounded shadow-sm mb-8 border" style={{ borderColor: theme.border }}>
        <h3 className="text-sm font-bold text-gray-600 mb-4 uppercase">Add New</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input 
            placeholder="Title" 
            className="border p-2 rounded bg-gray-50" 
            value={newItem.title} 
            onChange={e => setNewItem({...newItem, title: e.target.value})}
          />
          {type === 'lookbook' && (
             <input 
              placeholder="Subtitle (e.g., Urban Style)" 
              className="border p-2 rounded bg-gray-50" 
              value={newItem.subtitle} 
              onChange={e => setNewItem({...newItem, subtitle: e.target.value})}
            />
          )}
          {type === 'articles' && (
             <select 
              className="border p-2 rounded bg-gray-50"
              value={newItem.category}
              onChange={e => setNewItem({...newItem, category: e.target.value})}
             >
               <option value="">Select Category</option>
               {categories.articles.map(c => <option key={c} value={c}>{c}</option>)}
             </select>
          )}
          {type === 'videos' && (
             <select 
               className="border p-2 rounded bg-gray-50"
               value={newItem.type}
               onChange={e => setNewItem({...newItem, type: e.target.value})}
             >
               <option value="youtube">YouTube</option>
               <option value="short">Reels/Shorts</option>
             </select>
          )}
          {type === 'teaching' && (
             <select 
              className="border p-2 rounded bg-gray-50"
              value={newItem.level}
              onChange={e => setNewItem({...newItem, level: e.target.value})}
             >
               <option value="">Select Level/Tag</option>
               {categories.teaching.map(c => <option key={c} value={c}>{c}</option>)}
             </select>
          )}
          
          {/* URL inputs */}
          {type === 'videos' && (
            <input 
              placeholder="URL (YouTube / Shorts / External)" 
              className="border p-2 rounded bg-gray-50 md:col-span-2" 
              value={newItem.url} 
              onChange={e => setNewItem({...newItem, url: e.target.value})}
            />
          )}

          {/* Image Upload Input */}
          {(type === 'articles' || type === 'teaching' || type === 'lookbook') && (
             <div className="md:col-span-2">
                <UploadInput 
                  label="Cover Image"
                  value={newItem.image}
                  onChange={(val) => setNewItem({...newItem, image: val})}
                  placeholder="https://example.com/image.jpg"
                />
             </div>
          )}

          {/* Author Info for Articles/Teaching */}
          {(type === 'articles' || type === 'teaching') && (
            <>
              <input 
                placeholder="Author Name" 
                className="border p-2 rounded bg-gray-50" 
                value={newItem.authorName} 
                onChange={e => setNewItem({...newItem, authorName: e.target.value})}
              />
              <div>
                <UploadInput 
                  label="Author Avatar URL"
                  value={newItem.authorAvatar}
                  onChange={(val) => setNewItem({...newItem, authorAvatar: val})}
                  placeholder="Avatar URL"
                />
              </div>
            </>
          )}

          {/* Description for Videos / Lookbook */}
          {(type === 'videos' || type === 'lookbook') && (
             <textarea 
              placeholder="Description" 
              className="border p-2 rounded bg-gray-50 md:col-span-2" 
              value={newItem.desc} 
              onChange={e => setNewItem({...newItem, desc: e.target.value})}
            />
          )}

          {/* Lookbook Tags */}
          {type === 'lookbook' && (
             <input 
              placeholder="Tags (comma separated: #ootd, #golf)" 
              className="border p-2 rounded bg-gray-50 md:col-span-2" 
              value={newItem.tags} 
              onChange={e => setNewItem({...newItem, tags: e.target.value})}
            />
          )}

          {/* Rich Text for Articles / Teaching */}
          {(type === 'articles' || type === 'teaching') && (
            <div className="md:col-span-2">
              <div className="flex justify-between items-end mb-1">
                <label className="block text-xs font-bold text-gray-400">Content (Rich Text)</label>
                <button 
                  onClick={handleAIGenerate} 
                  disabled={isGenerating}
                  className="text-xs flex items-center gap-1 text-purple-600 hover:text-purple-800 disabled:opacity-50"
                >
                  <Sparkles size={12} /> {isGenerating ? "Generating..." : "AI Draft"}
                </button>
              </div>
              <RichTextEditor 
                value={newItem.content} 
                onChange={(val) => setNewItem({...newItem, content: val})} 
                placeholder="Write your content here..."
                theme={theme}
              />
            </div>
          )}
        </div>
        <button onClick={handleAdd} className="mt-4 text-white px-4 py-2 rounded flex items-center hover:opacity-90 font-bold" style={{ backgroundColor: theme.primary }}>
          <Plus size={16} className="mr-1" /> Add
        </button>
      </div>

      <div className="bg-white rounded shadow-sm overflow-hidden border" style={{ borderColor: theme.border }}>
        {items.map(item => (
          <div key={item.id} className="p-4 border-b flex justify-between items-center hover:bg-gray-50" style={{ borderColor: theme.border }}>
            <div className="flex flex-col">
              <span className="font-medium" style={{ color: theme.text }}>{item.title}</span>
              <span className="text-xs opacity-50">{item.category || item.level || item.type || item.subtitle}</span>
            </div>
            <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main App & State Container ---

export default function ViviBrandApp() {
  const [currentView, setCurrentView] = useState('home');
  const [siteContent, setSiteContent] = useState(INITIAL_SITE_CONTENT);
  const [messages, setMessages] = useState(INITIAL_MESSAGES); 
  const [theme, setTheme] = useState(THEMES.gold); 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(null); // Admin User State
  
  // Navigation State for Detail Views
  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);

  const [toast, setToast] = useState({ msg: '', visible: false });

  const showToast = (msg) => {
    setToast({ msg, visible: true });
    setTimeout(() => setToast({ msg: '', visible: false }), 3000);
  };

  const handleSendMessage = (data, targetEmail) => {
    const newMessage = {
      id: Date.now(),
      ...data,
      date: new Date().toLocaleDateString(),
      read: false
    };
    setMessages([newMessage, ...messages]);
    showToast(`Email sent to ${targetEmail} (Simulated)`);
  };

  const updateList = (key, newList) => {
    setSiteContent(prev => ({ ...prev, [key]: newList }));
  };

  // Handle Admin Login Logic
  const handleAdminLogin = (user) => {
    setAdminUser(user);
    setCurrentView('admin-dashboard');
  };

  const handleAdminLogout = () => {
    if(window.confirm("Are you sure you want to logout?")) {
      setAdminUser(null);
      setCurrentView('home');
    }
  };

  const renderContent = () => {
    const commonProps = { theme, texts: siteContent.sections, branding: siteContent.branding };
    const adminProps = { ...commonProps, showToast, user: adminUser };
    
    // Check for Admin Views
    if (currentView.startsWith('admin-')) {
      if (!adminUser) {
        return <AdminLogin onLogin={handleAdminLogin} theme={theme} />;
      }
      
      if (currentView === 'admin-dashboard') return <div className="p-10 text-center font-bold opacity-50" style={{ backgroundColor: theme.bg, color: theme.text, minHeight: '100vh' }}>Dashboard Overview (Analytics)</div>;
      if (currentView === 'admin-inbox') return <AdminMessageManager messages={messages} setMessages={setMessages} {...adminProps} />;
      if (currentView === 'admin-settings') return <AdminSettings siteContent={siteContent} setSiteContent={setSiteContent} setTheme={setTheme} {...adminProps} />;
      if (currentView === 'admin-editor') return <SiteEditor siteContent={siteContent} setSiteContent={setSiteContent} {...adminProps} />;
      if (currentView === 'admin-articles') return <ContentManager type="articles" items={siteContent.articles} setItems={(list) => updateList('articles', list)} categories={siteContent.categories} {...adminProps} />;
      if (currentView === 'admin-videos') return <ContentManager type="videos" items={siteContent.videos} setItems={(list) => updateList('videos', list)} categories={siteContent.categories} {...adminProps} />;
      if (currentView === 'admin-teaching') return <ContentManager type="teaching" items={siteContent.teaching} setItems={(list) => updateList('teaching', list)} categories={siteContent.categories} {...adminProps} />;
      if (currentView === 'admin-lookbook') return <ContentManager type="lookbook" items={siteContent.lookbook} setItems={(list) => updateList('lookbook', list)} categories={siteContent.categories} {...adminProps} />;
    }
    
    // Detail Views
    if (currentView === 'article-detail' && selectedArticleId) {
      const article = siteContent.articles.find(a => a.id === selectedArticleId);
      if (article) return <ArticleDetail article={article} onBack={() => setCurrentView('journal')} theme={theme} />;
    }
    if (currentView === 'lesson-detail' && selectedLessonId) {
      const lesson = siteContent.teaching.find(l => l.id === selectedLessonId);
      if (lesson) return <LessonDetail lesson={lesson} onBack={() => setCurrentView('teaching')} theme={theme} />;
    }

    // Public Views
    const PublicLayout = ({ children }) => (
      <>
        <Hero content={siteContent.sections.hero} onViewChange={setCurrentView} {...commonProps} />
        <TeachingSection 
          lessons={siteContent.teaching} 
          texts={siteContent.sections.teaching}
          onLessonSelect={(id) => { setSelectedLessonId(id); setCurrentView('lesson-detail'); }}
          {...commonProps} 
        />
        <AboutSection content={siteContent.sections.about} {...commonProps} />
        <VideoSection videos={siteContent.videos} texts={siteContent.sections.video} {...commonProps} />
        <LookbookSection items={siteContent.lookbook} texts={siteContent.sections.lookbook} {...commonProps} />
        <ContactSection settings={siteContent.settings} texts={siteContent.sections.contact} onSubmit={handleSendMessage} {...commonProps} />
        <JournalSection 
          articles={siteContent.articles} 
          texts={siteContent.sections.journal}
          onArticleSelect={(id) => { setSelectedArticleId(id); setCurrentView('article-detail'); }}
          {...commonProps} 
        />
        <AIChatAssistant theme={theme} />
      </>
    );

    if (currentView === 'home') return <PublicLayout />;
    if (currentView === 'teaching') return <TeachingSection lessons={siteContent.teaching} texts={siteContent.sections.teaching} onLessonSelect={(id) => { setSelectedLessonId(id); setCurrentView('lesson-detail'); }} {...commonProps} />;
    if (currentView === 'videos') return <VideoSection videos={siteContent.videos} texts={siteContent.sections.video} {...commonProps} />;
    if (currentView === 'journal') return <JournalSection articles={siteContent.articles} texts={siteContent.sections.journal} onArticleSelect={(id) => { setSelectedArticleId(id); setCurrentView('article-detail'); }} {...commonProps} />;
    if (currentView === 'about') return <AboutSection content={siteContent.sections.about} {...commonProps} />;
    if (currentView === 'lookbook') return <LookbookSection items={siteContent.lookbook} texts={siteContent.sections.lookbook} {...commonProps} />;
    if (currentView === 'contact') return <ContactSection settings={siteContent.settings} texts={siteContent.sections.contact} onSubmit={handleSendMessage} {...commonProps} />;
    
    return <PublicLayout />;
  };

  const isAdminView = currentView.startsWith('admin-');

  // If viewing admin login screen (no sidebar needed yet)
  if (isAdminView && !adminUser) {
    return <AdminLogin onLogin={handleAdminLogin} theme={theme} />;
  }

  return (
    <div className="min-h-screen font-sans transition-colors duration-500" style={{ color: theme.text, backgroundColor: theme.bg }}>
      {isAdminView ? (
        <div className="flex h-screen overflow-hidden relative">
           {/* Desktop Sidebar */}
           <AdminSidebar 
             currentView={currentView} 
             onViewChange={setCurrentView} 
             theme={theme} 
             onLogout={handleAdminLogout}
             user={adminUser}
           />
           
           {/* Main Content Area */}
          <div className="flex-1 overflow-auto w-full relative">
             {renderContent()}
             <Toast message={toast.msg} isVisible={toast.visible} theme={theme} onClose={() => setToast({...toast, visible: false})} />
          </div>

          {/* Mobile Bottom Navigation */}
          <AdminBottomNav 
            currentView={currentView} 
            onViewChange={setCurrentView} 
            theme={theme} 
          />
        </div>
      ) : (
        <>
          <Navbar 
            onViewChange={setCurrentView} 
            currentView={currentView} 
            theme={theme}
            isMobileMenuOpen={isMobileMenuOpen}
            setIsMobileMenuOpen={setIsMobileMenuOpen}
            branding={siteContent.branding}
          />
          {renderContent()}
          <Footer theme={theme} texts={siteContent.sections.footer} branding={siteContent.branding} onViewChange={setCurrentView} />
          <Toast message={toast.msg} isVisible={toast.visible} theme={theme} onClose={() => setToast({...toast, visible: false})} />
        </>
      )}
    </div>
  );
}