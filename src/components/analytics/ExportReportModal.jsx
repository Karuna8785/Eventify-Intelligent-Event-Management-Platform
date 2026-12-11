import React from 'react';
import { FileJson, FileSpreadsheet, Printer } from 'lucide-react';
import { analyticsApi } from '../../services/analyticsApi.js';
import { Button } from '../common/Button.jsx';
import { Modal } from '../common/Modal.jsx';

export function ExportReportModal({ isOpen, onClose, summary }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Eventify Analytics Report">
      <div className="form-grid">
        <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>
          Download a complete snapshot of your {summary?.totalEvents || 0} event(s), revenue,
          sell-through rates, and attendance percentages.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <a href={analyticsApi.exportCsvUrl()} className="btn btn-light" download>
            <FileSpreadsheet size={17} /> Download Spreadsheet (CSV)
          </a>
          <a href={analyticsApi.exportJsonUrl()} className="btn btn-secondary" download>
            <FileJson size={17} /> Download Structured Data (JSON)
          </a>
          <Button
            variant="ghost"
            onClick={() => {
              onClose();
              window.print();
            }}
          >
            <Printer size={17} /> Print / Save as PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
}
