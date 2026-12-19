export function TasksLoading() {
  return <p className="py-6 text-sm text-neutral-500">Loading tasks...</p>;
}

export function TasksError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
      Couldn&apos;t load your tasks.{" "}
      <button onClick={onRetry} className="font-medium underline">
        Try again
      </button>
    </div>
  );
}

export function ActionError() {
  return (
    <p role="alert" className="mb-3 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
      That change couldn&apos;t be saved, so it was undone. Please try again.
    </p>
  );
}