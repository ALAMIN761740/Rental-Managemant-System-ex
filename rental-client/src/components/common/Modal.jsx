import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// The native <dialog> element traps keyboard focus and closes with Escape.
const Modal = ({ open, title, onClose, children }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      aria-label={title}
      className="modal page-in m-auto w-[min(92vw,28rem)] rounded-2xl border border-line bg-surface p-0 text-text shadow-2xl"
    >
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-text">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
};

export default Modal;
