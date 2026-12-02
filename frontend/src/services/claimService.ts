import { api } from './api';
import { ApiResponse, AuditLog, Claim } from '../types';

export const claimService = {
  async submit(payload: {
    itemId: string;
    matchId?: string;
    ownershipProofDescription: string;
    verificationAnswer?: string;
    privateEvidenceUrls?: string[];
  }): Promise<Claim> {
    const { data } = await api.post<ApiResponse<Claim>>('/api/claims', payload);
    return data.data;
  },

  async addEvidence(
    claimId: string,
    payload: { evidenceUrls?: string[]; additionalNote?: string }
  ): Promise<Claim> {
    const { data } = await api.post<ApiResponse<Claim>>(`/api/claims/${claimId}/evidence`, payload);
    return data.data;
  },

  async review(claimId: string, payload: { approved: boolean; reviewNotes?: string }): Promise<Claim> {
    const { data } = await api.patch<ApiResponse<Claim>>(`/api/claims/${claimId}/review`, payload);
    return data.data;
  },

  async confirmHandover(claimId: string): Promise<Claim> {
    const { data } = await api.patch<ApiResponse<Claim>>(`/api/claims/${claimId}/confirm-handover`);
    return data.data;
  },

  async getSubmitted(): Promise<Claim[]> {
    const { data } = await api.get<ApiResponse<Claim[]>>('/api/claims/submitted');
    return data.data;
  },

  async getReceived(): Promise<Claim[]> {
    const { data } = await api.get<ApiResponse<Claim[]>>('/api/claims/received');
    return data.data;
  },

  async getAuditHistory(claimId: string): Promise<AuditLog[]> {
    const { data } = await api.get<ApiResponse<AuditLog[]>>(`/api/claims/${claimId}/audit`);
    return data.data;
  },
};
