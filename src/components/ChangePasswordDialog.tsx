// Change password form (demo only: nothing is saved).
import { useState } from "react";
import { Button, Field, Modal, inputCls } from "./ui";

export function ChangePasswordDialog({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function save() {
    const e: Record<string, string> = {};
    if (!cur) e.cur = "Enter your current password.";
    if (next.length < 8) e.next = "Use at least 8 characters.";
    if (again !== next) e.again = "The passwords do not match.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setCur(""); setNext(""); setAgain("");
    onClose(); onSaved();
  }

  return (
    <Modal open={open} title="Change password" subtitle="Use at least 8 characters." onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Save password</Button></>}>
      <div className="space-y-4">
        <Field label="Current password" required error={errors.cur}><input type="password" className={inputCls} value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></Field>
        <Field label="New password" required error={errors.next}><input type="password" className={inputCls} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></Field>
        <Field label="Confirm new password" required error={errors.again}><input type="password" className={inputCls} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" /></Field>
      </div>
    </Modal>
  );
}
