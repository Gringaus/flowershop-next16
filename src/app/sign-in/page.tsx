import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-moss">Флёр</h1>
          <p className="mt-2 text-ink/60">Панель управления</p>
        </div>
        <SignIn />
      </div>
    </div>
  );
}
