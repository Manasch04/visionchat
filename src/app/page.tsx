"use client";

import React, { useState, useRef } from "react";
import { 
  Camera, 
  Upload, 
  Send, 
  Image as ImageIcon, 
  Search, 
  Eye, 
  FileText, 
  Maximize2,
  X,
  Loader2,
  Sparkles,
  Zap,
  Info,
  Layers,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

const API_BASE = "/api";

export default function VisionChat() {
  const [inputText, setInputText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedImage) return;

    const userMsg = { 
      role: "user", 
      text: inputText, 
      image: selectedImage 
    };
    
    setChatHistory([...chatHistory, userMsg]);
    setInputText("");
    const imgToSend = selectedImage; // Store to clear state
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const base64Content = imgToSend ? imgToSend.split(",")[1] : null;
      const res = await axios.post(`${API_BASE}/chat`, { 
        message: inputText || "What do you see in this image?", 
        image_base64: base64Content 
      });
      
      const aiResponse = { role: "assistant", text: res.data.answer };
      setChatHistory(prev => [...prev, aiResponse]);
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { role: "assistant", text: "I encountered an error processing your vision request." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white font-sans overflow-hidden">
      {/* Sidebar (Minimalist) */}
      <nav className="w-20 bg-[#0A0A0B] border-r border-zinc-800 flex flex-col items-center py-10 gap-10 scrollbar-hide overflow-y-auto">
        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.15)] mb-6">
          <Eye className="w-6 h-6 text-black" />
        </div>
        <div className="flex-1 flex flex-col gap-8">
           <ImageIcon className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer" />
           <FileText className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer" />
           <Layers className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer" />
           <Activity className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer" />
        </div>
        <Zap className="w-5 h-5 text-zinc-700" />
      </nav>

      {/* Main Vision Interface */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-20 border-b border-zinc-800/50 flex items-center justify-between px-10 bg-[#050505]/80 backdrop-blur-xl z-20">
          <div>
            <h1 className="text-xl font-bold tracking-tighter italic uppercase">VisionChat <span className="text-[10px] not-italic text-zinc-500 font-mono tracking-widest ml-2">MULTIMODAL V.4</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-bold text-green-400">
               <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
               LlaVA-Core Ready
            </div>
          </div>
        </header>

        {/* Chat Canvas */}
        <div className="flex-1 overflow-y-auto p-10 scroll-smooth">
           <div className="max-w-4xl mx-auto space-y-10">
              {chatHistory.length === 0 && (
                <div className="flex flex-col items-center justify-center py-32 opacity-20 text-center">
                  <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6">
                    <Camera className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2 uppercase tracking-tighter italic">Upload Image to Analyze</h2>
                  <p className="text-sm max-w-xs font-medium">Invoice extraction, chart parsing, or medical Q&A with multimodal intelligence.</p>
                </div>
              )}

              <AnimatePresence>
                {chatHistory.map((msg, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i} 
                    className={`flex gap-6 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[75%] space-y-3 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                       {msg.image && (
                         <div className="rounded-3xl overflow-hidden border-4 border-zinc-800 shadow-2xl">
                           <img src={msg.image} alt="Upload" className="max-w-64 max-h-64 object-cover" />
                         </div>
                       )}
                       {msg.text && (
                         <div className={`p-6 rounded-[2rem] text-sm leading-relaxed ${msg.role === 'user' ? 'bg-white text-black font-medium' : 'bg-zinc-900 border border-zinc-800 text-zinc-200 shadow-xl'}`}>
                           {msg.text}
                         </div>
                       )}
                    </div>
                  </motion.div>
                ))}
                {isLoading && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-[2rem] flex items-center gap-4">
                       <Loader2 className="w-4 h-4 animate-spin text-zinc-500" />
                       <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Multimodal Processing...</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
           </div>
        </div>

        {/* Action Bar */}
        <div className="p-10 bg-gradient-to-t from-[#050505] to-transparent">
           <form 
             onSubmit={handleSend}
             className="max-w-4xl mx-auto flex flex-col gap-4"
           >
              <AnimatePresence>
                {selectedImage && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="relative w-24 h-24 rounded-2xl border-2 border-white shadow-2xl overflow-hidden"
                  >
                    <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setSelectedImage(null)}
                      className="absolute top-1 right-1 bg-black/50 p-1 rounded-full hover:bg-black transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative flex items-center">
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute left-4 p-2 hover:bg-zinc-800 rounded-xl transition-colors text-zinc-500 hover:text-white"
                >
                  <Upload className="w-5 h-5" />
                  <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageSelect} />
                </button>
                <input 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask a question about the image..."
                  className="w-full bg-[#111112] border-2 border-zinc-900 rounded-3xl py-5 pl-16 pr-20 text-sm focus:outline-none focus:border-zinc-700 transition-all shadow-2xl"
                />
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="absolute right-3 w-12 h-12 bg-white text-black rounded-2xl flex items-center justify-center hover:bg-zinc-200 transition-all disabled:bg-zinc-800 disabled:text-zinc-600"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <p className="text-center text-[10px] text-zinc-600 font-bold tracking-widest uppercase mt-4">
                 VisionChat AI: Multi-Model Inference — Vercel Serverless
              </p>
           </form>
        </div>
      </main>
    </div>
  );
}
