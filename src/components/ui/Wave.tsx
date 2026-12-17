export default function Wave({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        fill="var(--sand)"
        d="M0 42c180 36 320-28 520-18 210 10 300 48 480 36 170-12 280-40 440-22v42H0Z"
      />
    </svg>
  );
}
