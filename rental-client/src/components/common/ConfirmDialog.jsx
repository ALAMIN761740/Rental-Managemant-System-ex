import Modal from "./Modal.jsx";
import Button from "./Button.jsx";
import ErrorMessage from "./ErrorMessage.jsx";

const ConfirmDialog = ({ open, title, message, confirmLabel = "Confirm", loading, error, onConfirm, onCancel }) => (
  <Modal open={open} title={title} onClose={onCancel}>
    <p className="text-sm text-muted">{message}</p>
    {error && <ErrorMessage message={error} className="mt-3" />}
    <div className="mt-5 flex justify-end gap-2">
      <Button variant="secondary" onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button variant="danger" onClick={onConfirm} loading={loading}>
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

export default ConfirmDialog;
