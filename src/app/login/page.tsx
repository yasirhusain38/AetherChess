import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8">
      <AuthForm mode="login" />
    </div>
  );
}
