export default function LoadingSpinner({ label = 'Calculating net profit...' }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 flex flex-col items-center justify-center gap-3">
      <div
        className="w-8 h-8 border-4 border-light-primary border-t-transparent rounded-full animate-spin"
        aria-hidden="true"
      />
      <p className="font-label text-label-md text-light-on-surface-variant">
        {label}
      </p>
    </div>
  );
}
