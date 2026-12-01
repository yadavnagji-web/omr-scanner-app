import React, { useState } from 'react';
import { Type, Sparkles, Languages, Plus, BookOpen } from 'lucide-react';
import { transliteratePhonetic, WEDDING_PRESET_PHRASES } from '../../data/hindiDictionary';

interface TextTabProps {
  onAddText: (text: string, options?: any) => void;
}

export const TextTab: React.FC<TextTabProps> = ({ onAddText }) => {
  const [phoneticInput, setPhoneticInput] = useState('');
  const [phoneticOutput, setPhoneticOutput] = useState('');

  const handlePhoneticChange = (val: string) => {
    setPhoneticInput(val);
    setPhoneticOutput(transliteratePhonetic(val));
  };

  const handleInsertPhonetic = () => {
    if (phoneticOutput.trim()) {
      onAddText(phoneticOutput.trim(), {
        fontFamily: "'Rozha One', serif",
        fontSize: 36,
        fill: '#D4AF37'
      });
      setPhoneticInput('');
      setPhoneticOutput('');
    }
  };

  return (
    <div className="flex flex-col h-full text-slate-200 overflow-y-auto p-3 space-y-4">
      {/* 1. Quick Add Text Hierarchy */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Click to Add Text Box
        </span>

        {/* Heading */}
        <button
          onClick={() => onAddText('शुभ विवाह', {
            fontFamily: "'Rozha One', serif",
            fontSize: 48,
            fill: '#000000',
            textAlign: 'center'
          })}
          className="w-full py-3 px-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl text-left transition-all group cursor-pointer flex items-center justify-between"
        >
          <span className="text-xl font-bold font-serif text-white group-hover:text-amber-300">
            Add a Heading (शीर्षक)
          </span>
          <Plus className="w-4 h-4 text-amber-400 group-hover:scale-125 transition-transform" />
        </button>

        {/* Subheading */}
        <button
          onClick={() => onAddText('मांगलिक परिणयोत्सव', {
            fontFamily: "'Yatra One', cursive",
            fontSize: 30,
            fill: '#000000',
            textAlign: 'center'
          })}
          className="w-full py-2.5 px-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl text-left transition-all group cursor-pointer flex items-center justify-between"
        >
          <span className="text-base font-semibold text-slate-200 group-hover:text-amber-300">
            Add a Subheading (उप-शीर्षक)
          </span>
          <Plus className="w-3.5 h-3.5 text-amber-400 group-hover:scale-125 transition-transform" />
        </button>

        {/* Body Text */}
        <button
          onClick={() => onAddText('आप सपरिवार पधारकर नवदम्पति को अपना शुभाशीर्वाद प्रदान करें।', {
            fontFamily: "'Tiro Devanagari Hindi', serif",
            fontSize: 18,
            fill: '#000000',
            textAlign: 'center',
            width: 480
          })}
          className="w-full py-2 px-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 rounded-xl text-left transition-all group cursor-pointer flex items-center justify-between"
        >
          <span className="text-xs text-slate-300 group-hover:text-amber-300">
            Add a Little Bit of Body Text
          </span>
          <Plus className="w-3.5 h-3.5 text-amber-400 group-hover:scale-125 transition-transform" />
        </button>
      </div>

      {/* 2. Phonetic Hindi Typing Assistant */}
      <div className="bg-gradient-to-br from-purple-950/60 to-slate-900 border border-amber-500/30 rounded-xl p-3 space-y-2">
        <div className="flex items-center space-x-1.5 text-amber-300 text-xs font-semibold">
          <Languages className="w-4 h-4 text-amber-400" />
          <span>Phonetic Hindi Typing (हिंदी टाइपिंग)</span>
        </div>
        <p className="text-[10px] text-slate-400">
          Type English phonetic words below, e.g. <span className="text-amber-300 font-mono">vivah</span>, <span className="text-amber-300 font-mono">shubh</span>, <span className="text-amber-300 font-mono">nimantran</span>, <span className="text-amber-300 font-mono">ganeshay</span>
        </p>

        <div className="space-y-1.5">
          <input
            type="text"
            placeholder="Type in English (e.g. shubh vivah)"
            value={phoneticInput}
            onChange={(e) => handlePhoneticChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />

          {phoneticOutput && (
            <div className="p-2 bg-slate-950/80 border border-amber-400/40 rounded-lg flex items-center justify-between">
              <span className="text-base font-serif text-amber-300 font-semibold">
                {phoneticOutput}
              </span>
              <button
                onClick={handleInsertPhonetic}
                className="bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-md shadow hover:brightness-110 transition-all cursor-pointer"
              >
                Insert to Canvas
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Pre-made Wedding Shlokas & Phrases */}
      <div className="space-y-2">
        <div className="flex items-center space-x-1 text-slate-400 text-[11px] font-semibold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>Wedding Shlokas & Phrases (1-Click Insert)</span>
        </div>

        <div className="space-y-2">
          {WEDDING_PRESET_PHRASES.map((phrase, idx) => (
            <div
              key={idx}
              onClick={() => onAddText(phrase.content, {
                fontFamily: phrase.category === 'English Luxury' ? "'Playfair Display', serif" : "'Rozha One', serif",
                fontSize: phrase.category === 'Heading' ? 42 : 18,
                fill: '#FFD700',
                textAlign: 'center'
              })}
              className="p-2.5 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-amber-400 rounded-xl cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-amber-300 group-hover:text-yellow-200">
                  {phrase.title}
                </span>
                <span className="text-[9px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                  {phrase.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-2 font-serif italic">
                {phrase.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
