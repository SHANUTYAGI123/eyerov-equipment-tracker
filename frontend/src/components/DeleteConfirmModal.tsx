import { AlertTriangle, Loader2 } from 'lucide-react';
import { Equipment } from '../types';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

interface DeleteConfirmModalProps {
  item: Equipment | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteConfirmModal({
  item,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Delete Equipment</DialogTitle>
              <DialogDescription>This action is permanent and cannot be undone.</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {item && (
          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            Are you sure you want to remove{' '}
            <span className="font-semibold text-white">{item.name}</span> ({item.type}) from the
            fleet inventory? All connected sessions will receive this deletion immediately.
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isDeleting ? 'Deleting...' : 'Delete Equipment'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
