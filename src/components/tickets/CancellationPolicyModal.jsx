import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters.js';
import { Button } from '../common/Button.jsx';
import { Modal } from '../common/Modal.jsx';

export function CancellationPolicyModal({ isOpen, booking, refundPreview, onConfirm, onClose }) {
  if (!booking) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ticket Cancellation & Refund Policy">
      <div className="form-grid">
        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(36, 16, 61, 0.6)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{booking.eventTitle}</div>
          <div style={{ fontSize: '0.86rem', color: 'var(--ev-light-lilac)' }}>
            Pass: <code>{booking.ticketCode}</code> &bull; {booking.tierName} &times; {booking.quantity}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--ev-light-lilac)' }}>48+ hours before event:</span>
            <strong>100% Full Refund</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--ev-light-lilac)' }}>24–48 hours before event:</span>
            <strong>50% Partial Refund</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--ev-light-lilac)' }}>Under 24 hours before event:</span>
            <strong>No Refund</strong>
          </div>
        </div>

        {refundPreview && (
          <div
            style={{
              padding: '0.9rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(112, 56, 165, 0.35)',
              border: '1px solid var(--ev-soft-amethyst)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={18} color="#D6B6F5" />
              <span>{refundPreview.label}</span>
            </div>
            <strong>{formatCurrency(refundPreview.amount)}</strong>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <Button variant="ghost" onClick={onClose}>
            Keep Ticket
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Confirm Cancellation
          </Button>
        </div>
      </div>
    </Modal>
  );
}
