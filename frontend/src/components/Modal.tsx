import { type ReactNode, useEffect, useRef } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Dialog bawaan browser: fokus terkunci di dalam dan bisa ditutup dengan Esc. */
export function Modal({ title, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-130 rounded-xl bg-white p-7 text-ink backdrop:bg-ink/50"
    >
      <h2 className="text-[22px] font-bold tracking-tight">{title}</h2>
      {children}
    </dialog>
  );
}
