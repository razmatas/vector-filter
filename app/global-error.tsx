'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body
        style={{
          background: '#0a0a0a',
          color: '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontFamily: 'system-ui, sans-serif',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <h2 style={{ fontSize: '14px', color: '#888' }}>Something went wrong</h2>
        <button
          onClick={reset}
          style={{
            background: '#1a1a1a',
            border: '1px solid #2a2a2a',
            color: '#f0f0f0',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '12px',
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
