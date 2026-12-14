import { useEffect, useState } from 'react';

function SlowLoadingStatus({ message }) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setIsSlow(true), 1500);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="flex flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground sm:flex-row"
    >
      <span
        aria-hidden="true"
        className="size-4 shrink-0 animate-spin rounded-full border-2 border-primary border-r-transparent motion-reduce:animate-none"
      />
      <span>{message}</span>
      {isSlow ? (
        <span>The server may be waking up after inactivity. This can take a few seconds.</span>
      ) : null}
    </div>
  );
}

export default SlowLoadingStatus;
