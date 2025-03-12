import { auth, signIn, signOut } from "@/lib/auth";

export default async function Auth() {
  const session = await auth();

  return (
    <>
      {!session?.user ? (
        <form
          action={async () => {
            "use server";
            await signIn();
          }}
        >
          <button
            type="submit"
            className="text-neutral-600 dark:text-neutral-300 hover:underline hover:cursor-pointer"
          >
            Sign In
          </button>
        </form>
      ) : (
        <form
          action={async () => {
            "use server";
            await signOut();
          }}
        >
          <button
            type="submit"
            className="text-neutral-600 dark:text-neutral-300 hover:underline hover:cursor-pointer"
          >
            Sign Out
          </button>
        </form>
      )}
    </>
  );
}
