"use client";

// 삭제·회수처럼 되돌리기 어려운 동작 전에 한 번 더 묻는 제출 버튼.
export default function ConfirmButton({
  label,
  message,
  className,
}: {
  label: string;
  message: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
