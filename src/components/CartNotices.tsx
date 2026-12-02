export default function CartNotices({ notices }: { notices: string[] }) {
  if (notices.length === 0) return null;

  return (
    <div
      role="status"
      className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
    >
      <p className="font-semibold">We updated your cart</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {notices.map((notice, index) => (
          <li key={index}>{notice}</li>
        ))}
      </ul>
    </div>
  );
}