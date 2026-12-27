import { useLayoutEffect, useRef, type ReactNode } from "react";

type Props = {
  title: string;
  picture: ReactNode;
  className?: string;
  onClose: () => void;
  children: ReactNode;
};

export function Sheet({ title, picture, className, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={className}
      aria-labelledby="sheet-title"
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
    >
      {picture}
      <div>
        <h2 id="sheet-title">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
