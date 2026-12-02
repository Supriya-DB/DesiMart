import { logoutUser } from "@/app/login/actions";

export default function LogoutButton() {
  return (
    <form action={logoutUser}>
      <button
        type="submit"
        className="rounded-lg border border-[#176B45] px-4 py-2 text-sm font-semibold text-[#176B45] hover:bg-green-50"
      >
        Logout
      </button>
    </form>
  );
}