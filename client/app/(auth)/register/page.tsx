"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import FormField, { inputClass } from "@/components/ui/FormField";
import { ApiError } from "@/lib/api-error";
import { useAuth } from "@/lib/auth-context";
import { RegisterInput, registerSchema } from "@/lib/validation";

export default function RegisterPage() {
 // const router = useRouter();
  const { register: signUp } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    try {
      await signUp({ name: values.name, email: values.email, password: values.password });
      //router.push("/inbox");
    } catch (err) {
  if (err instanceof ApiError) {
    // Duplicate email: show it under the email field
    if (err.code === "EMAIL_TAKEN") {
      setError("email", { message: err.message });
      return;
    }
    // Server-side validation: map each field's first message onto the form
    if (err.code === "VALIDATION_ERROR" && err.details) {
      for (const [field, messages] of Object.entries(err.details)) {
        if (field in values) {
          setError(field as keyof RegisterInput, { message: messages[0] });
        }
      }
      return;
    }
    setServerError(err.message);
    return;
  }
  setServerError("Something went wrong. Please try again.");
}
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Create account</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <FormField label="Name" error={errors.name?.message}>
          <input type="text" autoComplete="name" className={inputClass} {...register("name")} />
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" className={inputClass} {...register("email")} />
        </FormField>
        <FormField label="Password" error={errors.password?.message}>
          <input type="password" autoComplete="new-password" className={inputClass} {...register("password")} />
        </FormField>
        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          <input type="password" autoComplete="new-password" className={inputClass} {...register("confirmPassword")} />
        </FormField>

        {serverError && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {isSubmitting ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-neutral-600">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}