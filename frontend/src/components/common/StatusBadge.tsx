import React from 'react';
import { Badge } from '../ui/Badge';
import { ClaimStatus, ItemStatus, ItemType } from '../../types';

export const ItemTypeBadge: React.FC<{ type: ItemType }> = ({ type }) => (
  <Badge variant={type === 'LOST' ? 'danger' : 'success'}>
    {type === 'LOST' ? 'Lost' : 'Found'}
  </Badge>
);

export const ItemStatusBadge: React.FC<{ status: ItemStatus }> = ({ status }) => {
  const map: Record<ItemStatus, { label: string; variant: 'primary' | 'warning' | 'success' | 'neutral' | 'default' }> = {
    ACTIVE: { label: 'Active', variant: 'primary' },
    MATCHED: { label: 'Matched', variant: 'warning' },
    CLAIMED: { label: 'Claimed', variant: 'primary' },
    RECOVERED: { label: 'Recovered', variant: 'success' },
    CLOSED: { label: 'Closed', variant: 'neutral' },
  };
  const cfg = map[status] || { label: status, variant: 'default' };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
};

export const ClaimStatusBadge: React.FC<{ status: ClaimStatus }> = ({ status }) => {
  const map: Record<ClaimStatus, { label: string; variant: 'warning' | 'success' | 'danger' | 'primary' }> = {
    PENDING: { label: 'Pending Review', variant: 'warning' },
    APPROVED: { label: 'Approved', variant: 'primary' },
    REJECTED: { label: 'Rejected', variant: 'danger' },
    HANDOVER_CONFIRMED: { label: 'Recovered', variant: 'success' },
  };
  const cfg = map[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
};
