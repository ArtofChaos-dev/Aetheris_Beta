import React from 'react';
import { ShieldAlert, Check } from 'lucide-react';

interface ContentWarningModalProps {
  isOpen: boolean;
  onAccept: () => void;
}

export const ContentWarningModal: React.FC<ContentWarningModalProps> = ({ isOpen, onAccept }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#131824]/95 backdrop-blur-sm">
      <div className="bg-[#1E2638] border border-cyan-500/30 rounded-2xl p-8 max-w-xl w-full max-h-[90dvh] overflow-y-auto shadow-[0_4px_50px_rgba(0,229,255,0.15)] font-mono text-sm">
        <div className="flex items-center gap-3 mb-6">
          <ShieldAlert className="w-8 h-8 text-cyan-400" />
          <h2 className="text-xl font-black text-white uppercase tracking-widest">
            Protocol Overview
          </h2>
        </div>
        
        <div className="space-y-4 text-gray-300 leading-relaxed">
          <p>
            Welcome to <span className="font-bold text-white">AETHERIS</span>.
          </p>
          <p>
            This application is a digital primer and research companion designed for spiritual and esoteric practice. It synthesizes astronomical logic with symbolic frameworks to create a streamlined, efficient space for your personal work.
          </p>
          <p>
            You choose which traditions to see, or none. The Qliphothic / Goetic path contains occult material (Qliphothic sphere names and Goetic spirit names); it appears only if you choose it.
          </p>
          <p>
            The Alpha release provides access to the <span className="text-cyan-400 font-bold uppercase tracking-wider">Window into Space</span> orbital mandala and a private, device-local journaling system. These tools are intended to facilitate focus and clarity, presented with respect for the traditions that inspire them.
          </p>
          <p className="text-white">
            For reflection and practice. Not medical, psychological or financial advice. Stop any breathing exercise that feels uncomfortable.
          </p>
          <p className="text-xs text-gray-400">
            Qliphothic and Goetic names and correspondences follow public-domain sources: the Golden Dawn knowledge lectures, Aleister Crowley's <i>777</i> (1909) and <i>The Vision and the Voice</i> (1911), the Greek Magical Papyri (PGM V), Agrippa's <i>Three Books of Occult Philosophy</i> and A. E. Waite's <i>Pictorial Key to the Tarot</i> (1910). Descriptions are Art of Chaos's own.
          </p>
          <p className="text-xs text-gray-400" data-credit="paths">
            Other paths quote public-domain or CC0 texts: Bhikkhu Sujato's translations of the Pali discourses (SuttaCentral, CC0); <i>The Cloud of Unknowing</i> (ed. Evelyn Underhill, 1922), the <i>Spiritual Exercises</i> of Ignatius of Loyola (tr. Elder Mullan, 1914) and the World English Bible; Ptolemy's <i>Tetrabiblos</i> (tr. J. M. Ashmand, 1822). Planet positions: Astronomy Engine (MIT licence). Each path lists its full sources.
          </p>
        </div>

        <button
          onClick={onAccept}
          className="mt-8 w-full py-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,229,255,0.4)]"
        >
          <Check className="w-5 h-5" />
          <span>Acknowledge & Initialize</span>
        </button>
      </div>
    </div>
  );
};
