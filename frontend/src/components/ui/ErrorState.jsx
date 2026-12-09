import Button from "./Button";

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
    >
      <span aria-hidden="true">⚠️</span>
      <div className="flex-1">
        <p className="text-sm font-medium">Something went wrong</p>
        <p className="mt-0.5 text-sm">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
