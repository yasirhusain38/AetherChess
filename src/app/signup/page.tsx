import { AuthForm } from "@/components/auth/AuthForm";

export default function SignupPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8">
      <AuthForm mode="signup" />
    </div>
  );
}
