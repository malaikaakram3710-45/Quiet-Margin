import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { PlannerState } from '../types/planner';
import { exportPlannerBackup, parseBackupFile } from '../utils/storage';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: PlannerState;
  onImportState: (nextState: PlannerState) => void;
  onResetSampleData: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  state,
  onImportState,
  onResetSampleData,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupFile(text);
      if (!parsed) {
        setFeedback({
          kind: 'err',
          text: 'That file does not look like a Quiet Margin JSON backup.',
        });
        return;
      }
      onImportState(parsed);
      setFeedback({
        kind: 'ok',
        text: 'Backup restored cleanly.',
      });
    } catch {
      setFeedback({
        kind: 'err',
        text: 'Could not read the selected file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1713]/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#FFFDF9] dark:bg-[#231E1A] border border-[#E6DDD0] dark:border-[#362E28] p-6 space-y-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="backup-modal-title"
              className="text-xl font-medium text-[#3A2E28] dark:text-[#EDE6DC]"
            >
              Notebook Backup &amp; Restore
            </h2>
            <p className="text-xs text-[#7D6B5D] dark:text-[#A99D90] mt-1">
              All entries are saved automatically in your browser. Export a JSON copy anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup modal"
            className="p-1.5 rounded-lg text-[#8A7767] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              exportPlannerBackup(state);
              setFeedback({ kind: 'ok', text: 'Backup file downloaded.' });
            }}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C26D4E] hover:bg-[#B15E40] dark:bg-[#D68262] dark:hover:bg-[#C67253] text-white dark:text-[#191512] text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D8CEBE] dark:border-[#3D342D] hover:bg-[#F2EBE0] dark:hover:bg-[#2E2722] text-sm font-medium text-[#3A2E28] dark:text-[#EDE6DC] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Restore from Backup File</span>
          </button>
        </div>

        {feedback && (
          <p
            className={`text-xs font-medium ${
              feedback.kind === 'ok'
                ? 'text-[#4D6A50] dark:text-[#8FB292]'
                : 'text-[#B94A3E] dark:text-[#E27B6F]'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="pt-4 border-t border-[#EFE7DA] dark:border-[#302923]">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs text-[#7D6B5D] dark:text-[#A99D90] hover:text-[#B94A3E] dark:hover:text-[#E27B6F] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to fresh sample data</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#6E5A4F] dark:text-[#B9ACA0]">
                Replace current entries with sample data?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded-lg text-[#7D6B5D] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmReset(false);
                    setFeedback({ kind: 'ok', text: 'Sample notebook restored.' });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#B94A3E] text-white font-medium cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
