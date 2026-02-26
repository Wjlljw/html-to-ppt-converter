import React, { useState, useRef } from 'react';
import { 
  Plus, Trash2, Download, Layout, Palette, 
  Type, ChevronLeft, ChevronRight, FileDown,
  Monitor, Smartphone, Tablet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Slide, Presentation } from '../types';
import { COLORS } from '../constants';
import { generatePPTX } from '../services/pptxService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface EditorProps {
  initialPresentation: Presentation;
  onBack: () => void;
}

export const Editor: React.FC<EditorProps> = ({ initialPresentation, onBack }) => {
  const [presentation, setPresentation] = useState<Presentation>(initialPresentation);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const slideRef = useRef<HTMLDivElement>(null);

  const activeSlide = presentation.slides[activeSlideIndex];

  const updateActiveSlide = (updates: Partial<Slide>) => {
    const newSlides = [...presentation.slides];
    newSlides[activeSlideIndex] = { ...activeSlide, ...updates };
    setPresentation({ ...presentation, slides: newSlides });
  };

  const addSlide = () => {
    const newSlide: Slide = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Slide',
      content: 'Add your content here...',
      layout: 'content',
    };
    const newSlides = [...presentation.slides];
    newSlides.splice(activeSlideIndex + 1, 0, newSlide);
    setPresentation({ ...presentation, slides: newSlides });
    setActiveSlideIndex(activeSlideIndex + 1);
  };

  const deleteSlide = (index: number) => {
    if (presentation.slides.length <= 1) return;
    const newSlides = presentation.slides.filter((_, i) => i !== index);
    setPresentation({ ...presentation, slides: newSlides });
    if (activeSlideIndex >= newSlides.length) {
      setActiveSlideIndex(newSlides.length - 1);
    }
  };

  const exportPDF = async () => {
    if (!slideRef.current) return;
    const pdf = new jsPDF('l', 'mm', 'a4');
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < presentation.slides.length; i++) {
      setActiveSlideIndex(i);
      // Wait for state update and render
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const canvas = await html2canvas(slideRef.current, {
        scale: 2,
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      
      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
    }
    
    pdf.save(`${presentation.title.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="h-screen flex flex-col bg-[#E4E3E0] overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-white border-b border-[#141414] flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <input
            type="text"
            value={presentation.title}
            onChange={(e) => setPresentation({ ...presentation, title: e.target.value })}
            className="text-xl font-bold bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-[#141414]/20 px-2 py-1"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-[#141414]/5 p-1 rounded-lg mr-4">
            <button 
              onClick={() => setViewMode('desktop')}
              className={cn("p-1.5 rounded", viewMode === 'desktop' && "bg-white shadow-sm")}
            >
              <Monitor size={16} />
            </button>
            <button 
              onClick={() => setViewMode('tablet')}
              className={cn("p-1.5 rounded", viewMode === 'tablet' && "bg-white shadow-sm")}
            >
              <Tablet size={16} />
            </button>
            <button 
              onClick={() => setViewMode('mobile')}
              className={cn("p-1.5 rounded", viewMode === 'mobile' && "bg-white shadow-sm")}
            >
              <Smartphone size={16} />
            </button>
          </div>

          <button 
            onClick={exportPDF}
            className="flex items-center gap-2 px-4 py-2 border border-[#141414] hover:bg-[#141414]/5 transition-colors font-bold uppercase text-xs tracking-widest"
          >
            <FileDown size={16} />
            PDF
          </button>
          <button 
            onClick={() => generatePPTX(presentation.title, presentation.slides)}
            className="flex items-center gap-2 px-4 py-2 bg-[#141414] text-white hover:bg-[#333] transition-colors font-bold uppercase text-xs tracking-widest"
          >
            <Download size={16} />
            PPTX
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-[#141414] flex flex-col">
          <div className="p-4 border-b border-[#141414]">
            <button 
              onClick={addSlide}
              className="w-full flex items-center justify-center gap-2 py-2 border border-[#141414] border-dashed hover:bg-[#141414]/5 transition-colors font-bold uppercase text-xs tracking-widest"
            >
              <Plus size={16} />
              Add Slide
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {presentation.slides.map((slide, index) => (
              <div 
                key={slide.id}
                className="group relative"
              >
                <button
                  onClick={() => setActiveSlideIndex(index)}
                  className={cn(
                    "w-full aspect-video bg-[#E4E3E0] border border-[#141414] p-2 text-left overflow-hidden transition-all",
                    activeSlideIndex === index ? "shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] translate-x-[-2px] translate-y-[-2px]" : "opacity-60 hover:opacity-100"
                  )}
                >
                  <div className="text-[6px] font-bold uppercase mb-1 truncate">{slide.title}</div>
                  <div className="text-[4px] leading-tight opacity-50 line-clamp-3">{slide.content}</div>
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteSlide(index); }}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={12} />
                </button>
                <div className="absolute -left-2 top-1/2 -translate-y-1/2 text-[10px] font-mono opacity-30">
                  {(index + 1).toString().padStart(2, '0')}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 overflow-y-auto p-12 flex flex-col items-center">
          {/* Slide Preview */}
          <div className={cn(
            "transition-all duration-300 ease-in-out",
            viewMode === 'desktop' ? "w-full max-w-4xl" : viewMode === 'tablet' ? "w-[600px]" : "w-[320px]"
          )}>
            <div 
              ref={slideRef}
              className="aspect-video bg-white border border-[#141414] shadow-[12px_12px_0px_0px_rgba(20,20,20,1)] p-12 flex flex-col relative overflow-hidden"
              style={{ 
                backgroundColor: activeSlide.backgroundColor || '#ffffff',
                color: activeSlide.textColor || '#141414'
              }}
            >
              {activeSlide.layout === 'title' ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                  <textarea
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlide({ title: e.target.value })}
                    className="w-full text-5xl font-serif italic bg-transparent border-none focus:outline-none text-center resize-none"
                    rows={2}
                  />
                  <textarea
                    value={activeSlide.content}
                    onChange={(e) => updateActiveSlide({ content: e.target.value })}
                    className="w-full text-xl opacity-70 bg-transparent border-none focus:outline-none text-center resize-none"
                    rows={3}
                  />
                </div>
              ) : activeSlide.layout === 'table' && activeSlide.tableData ? (
                <div className="flex-1 flex flex-col space-y-6 overflow-hidden">
                  <textarea
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlide({ title: e.target.value })}
                    className="w-full text-3xl font-bold uppercase tracking-tight bg-transparent border-none focus:outline-none resize-none"
                    rows={1}
                  />
                  <div className="flex-1 overflow-auto border border-[#141414]/20">
                    <table className="w-full text-sm border-collapse">
                      <tbody>
                        {activeSlide.tableData.map((row, ri) => (
                          <tr key={ri} className="border-b border-[#141414]/10">
                            {row.map((cell, ci) => (
                              <td key={ci} className="p-2 border-r border-[#141414]/10 min-w-[100px]">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col space-y-8">
                  <textarea
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlide({ title: e.target.value })}
                    className="w-full text-4xl font-bold uppercase tracking-tight bg-transparent border-none focus:outline-none resize-none"
                    rows={1}
                  />
                  <textarea
                    value={activeSlide.content}
                    onChange={(e) => updateActiveSlide({ content: e.target.value })}
                    className="w-full flex-1 text-lg leading-relaxed bg-transparent border-none focus:outline-none resize-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Controls Bar */}
          <div className="mt-16 w-full max-w-2xl bg-white border border-[#141414] p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-1">
                  <Layout size={10} /> Layout
                </label>
                <div className="flex gap-2">
                  {(['title', 'content', 'table'] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => updateActiveSlide({ layout: l })}
                      className={cn(
                        "px-3 py-1 text-[10px] font-bold uppercase border border-[#141414] transition-all",
                        activeSlide.layout === l ? "bg-[#141414] text-white" : "hover:bg-[#141414]/5"
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-1">
                  <Palette size={10} /> Colors
                </label>
                <div className="flex gap-1.5">
                  {COLORS.slice(0, 8).map((c) => (
                    <button
                      key={c}
                      onClick={() => updateActiveSlide({ backgroundColor: c })}
                      className={cn(
                        "w-5 h-5 border border-[#141414] rounded-full transition-transform hover:scale-110",
                        activeSlide.backgroundColor === c && "ring-2 ring-offset-2 ring-[#141414]"
                      )}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                disabled={activeSlideIndex === 0}
                onClick={() => setActiveSlideIndex(activeSlideIndex - 1)}
                className="p-2 border border-[#141414] disabled:opacity-30"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="font-mono text-sm px-4">
                {activeSlideIndex + 1} / {presentation.slides.length}
              </span>
              <button 
                disabled={activeSlideIndex === presentation.slides.length - 1}
                onClick={() => setActiveSlideIndex(activeSlideIndex + 1)}
                className="p-2 border border-[#141414] disabled:opacity-30"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
