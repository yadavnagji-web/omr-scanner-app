import { db } from '../db';
import type { ProofShare, ProofComment } from '../types/editor';

class ProofService {
  /**
   * Create a new client proof link
   */
  async createProof(
    designId: string,
    designTitle: string,
    clientName: string,
    clientPhone: string,
    clientEmail?: string
  ): Promise<ProofShare> {
    const proof: ProofShare = {
      id: `proof-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      designId,
      designTitle,
      clientName,
      clientPhone,
      clientEmail,
      createdAt: Date.now(),
      status: 'pending',
      comments: []
    };

    await db.proofs.put(proof);
    return proof;
  }

  /**
   * Get proof by ID
   */
  async getProof(id: string): Promise<ProofShare | undefined> {
    return await db.proofs.get(id);
  }

  /**
   * Add a comment pin to the proof
   */
  async addComment(
    proofId: string,
    comment: Omit<ProofComment, 'id' | 'timestamp' | 'status'>
  ): Promise<ProofComment> {
    const proof = await db.proofs.get(proofId);
    if (!proof) throw new Error('Proof not found');

    const newComment: ProofComment = {
      ...comment,
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: Date.now(),
      status: 'pending'
    };

    proof.comments.push(newComment);
    proof.status = 'correction_required';
    proof.lastFeedbackAt = Date.now();

    await db.proofs.put(proof);
    return newComment;
  }

  /**
   * Update proof approval status
   */
  async updateStatus(
    proofId: string,
    status: 'pending' | 'correction_required' | 'approved'
  ): Promise<void> {
    const proof = await db.proofs.get(proofId);
    if (proof) {
      proof.status = status;
      await db.proofs.put(proof);
    }
  }

  /**
   * List all proofs for admin / designer view
   */
  async getAllProofs(): Promise<ProofShare[]> {
    return await db.proofs.toArray();
  }
}

export const proofService = new ProofService();
