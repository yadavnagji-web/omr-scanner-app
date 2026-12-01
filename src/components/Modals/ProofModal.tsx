import React, { useState, useEffect } from 'react';
import { X, Share2, CheckCircle2, AlertCircle, Clock, MessageSquare, Copy, ExternalLink, Send } from 'lucide-react';
import { proofService } from '../../services/proofService';
import type { ProofShare, ProofComment } from '../../types/editor';

interface ProofModalProps {
  designId: string;
  designTitle: string;
  onClose: () => void;
}

export const ProofModal: React.FC<ProofModalProps> = ({ designId, designTitle, onClose }) => {
  const [proof, setProof] = useState<ProofShare | null>(null);
  const [clientName, setClientName] = useState('Rajesh Sharma');
  const [clientPhone, setClientPhone] = useState('+91 98765 43210');
  const [newComment, setNewComment] = useState('');
  const [copied, setCopied] = useState(false);

  const loadProof = async () => {
    const list = await proofService.getAllProofs();
    const existing = list.find(p => p.designId === designId);
    if (existing) {
      setProof(existing);
    } else {
      const created = await proofService.createProof(designId, designTitle, clientName, clientPhone);
      setProof(created);
    }
  };

  useEffect(() => {
    loadProof();
  }, [designId]);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/#proof-${proof?.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddComment = async () => {
    if (!proof || !newComment.trim()) return;

    await proofService.addComment(proof.id, {
      xPercent: 50,
      yPercent: 40,
      pageIndex: 0,
      author: clientName,
      text: newComment.trim()
    });

    setNewComment('');
    loadProof();
  };

  const handleUpdateStatus = async (status: 'approved' | 'correction_required' | 'pending') => {
    if (!proof) return;
    await proofService.updateStatus(proof.id, status);
    loadProof();
  };

  const statusBadge = () => {
    if (!proof) return null;
    switch (proof.status) {
      case 'approved':
        return (
          <span className="flex items-center space-x-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded-full text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Approved for Printing</span>
          </span>
        );
      case 'correction_required':
        return (
          <span className="flex items-center space-x-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-full text-xs font-semibold">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Correction Requested ({proof.comments.length})</span>
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="flex items-center space-x-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2.5 py-1 rounded-full text-xs font-semibold">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pending Client Review</span>
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 text-slate-200 select-none">
      <div className="w-full max-w-xl bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-950/80 to-slate-900 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Share2 className="w-5 h-5 text-purple-400" />
            <h3 className="font-serif text-lg font-bold text-amber-300">
              Customer Online Proof & Approval
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Status Row */}
          <div className="flex items-center justify-between bg-slate-950/60 border border-slate-800 p-3.5 rounded-xl">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                Proof Approval Status
              </span>
              <h4 className="text-xs font-semibold text-slate-200 mt-0.5">{designTitle}</h4>
            </div>
            <div>{statusBadge()}</div>
          </div>

          {/* Shareable Link Box */}
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 space-y-2">
            <span className="text-xs font-semibold text-slate-300 block">
              Secure Customer Review Link
            </span>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}/#proof-${proof?.id || 'demo'}`}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-amber-300 font-mono outline-none"
              />
              <button
                onClick={handleCopyLink}
                className="flex items-center space-x-1 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Share this link via WhatsApp or Email. Customers can view high-resolution card pages and approve or pin change requests.
            </p>
          </div>

          {/* Client Correction Feedback Simulator */}
          <div className="space-y-3">
            <span className="text-xs font-semibold text-slate-300 flex items-center">
              <MessageSquare className="w-4 h-4 text-amber-400 mr-1.5" />
              Client Comments & Corrections Log ({proof?.comments.length || 0})
            </span>

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {proof?.comments.map(comment => (
                <div key={comment.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-amber-300">{comment.author}</span>
                    <span className="text-slate-500 font-mono">
                      {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200">{comment.text}</p>
                </div>
              ))}

              {(!proof?.comments || proof.comments.length === 0) && (
                <div className="text-center py-4 text-slate-500 text-xs bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
                  No correction comments yet. Card is awaiting client feedback.
                </div>
              )}
            </div>

            {/* Simulate Customer Feedback Form */}
            <div className="flex items-center space-x-2 pt-1">
              <input
                type="text"
                placeholder="Add client correction note (e.g. change time to 8 PM)..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 outline-none"
              />
              <button
                onClick={handleAddComment}
                className="p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors cursor-pointer"
                title="Post Comment"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer / Quick Status Actions */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleUpdateStatus('correction_required')}
              className="px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Mark Correction Needed
            </button>
            <button
              onClick={() => handleUpdateStatus('approved')}
              className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Mark Approved
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-medium text-slate-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
