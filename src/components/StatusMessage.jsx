export default function StatusMessage({ children, isError = false, onRetry }) {
  return (
    <div className="status-message" role={isError ? "alert" : "status"}>
      <p>{children}</p>
      {onRetry && (
        <button
          className="button button-secondary"
          type="button"
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
}
