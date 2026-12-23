"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, HeartPulse, LoaderCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginAccount, logoutAccount, registerAccount } from "@/lib/auth-client";
import { internationalPhoneValue, phoneCountries, phoneNumberError } from "@/lib/phone-validation";
import { useAuth } from "@/providers/auth-provider";
import { PhoneNumberInput } from "@/components/shared/phone-number-input";

type AuthMode = "login" | "register";
type RegistrationRole = "User" | "Operator";
type FormFields = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  specialty: string;
  qualifications: string;
  registrationNumber: string;
  consultationFee: string;
  city: string;
  address: string;
  clinicName: string;
};
type FormErrors = Partial<Record<keyof FormFields, string>>;

const emptyFields: FormFields = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  specialty: "",
  qualifications: "",
  registrationNumber: "",
  consultationFee: "",
  city: "",
  address: "",
  clinicName: "",
};

function FormField({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  const errorId = `${id}-error`;
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium" htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="text-xs leading-5 text-muted-foreground" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="text-sm text-destructive" id={errorId} role="alert">{error}</p>}
    </div>
  );
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const isLogin = mode === "login";
  const [role, setRole] = useState<RegistrationRole>("User");
  const [phoneCallingCode, setPhoneCallingCode] = useState(phoneCountries[0].callingCode);
  const [fields, setFields] = useState<FormFields>(emptyFields);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"error" | "success">("error");
  const [pending, setPending] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const isDoctorRegistration = !isLogin && role === "Operator";

  function updateField(field: keyof FormFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice("");
    setNoticeType("error");
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    if (!validateEmail(fields.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (fields.password.length > 128 || (!isLogin && fields.password.length < 8) || (isLogin && !fields.password)) {
      nextErrors.password = isLogin ? "Enter your password." : "Use 8 to 128 characters for your password.";
    } else if (!isLogin && !/[A-Z]/.test(fields.password)) {
      nextErrors.password = "Add at least one uppercase letter.";
    } else if (!isLogin && !/[a-z]/.test(fields.password)) {
      nextErrors.password = "Add at least one lowercase letter.";
    } else if (!isLogin && !/\d/.test(fields.password)) {
      nextErrors.password = "Add at least one number.";
    } else if (!isLogin && !/[^A-Za-z0-9]/.test(fields.password)) {
      nextErrors.password = "Add at least one special character.";
    }

    if (isLogin) return nextErrors;

    if (fields.name.trim().length < 2 || fields.name.trim().length > 100) nextErrors.name = "Enter a name between 2 and 100 characters.";
    if (fields.phone.trim().length > 30) nextErrors.phone = "Phone number must be 30 characters or fewer.";
    else if (fields.phone.trim()) {
      const phoneError = phoneNumberError(fields.phone, phoneCallingCode);
      if (phoneError) nextErrors.phone = phoneError;
    }
    if (fields.confirmPassword !== fields.password) nextErrors.confirmPassword = "Passwords do not match.";

    if (isDoctorRegistration) {
      const qualifications = fields.qualifications.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
      const fee = Number(fields.consultationFee);
      if (fields.specialty.trim().length < 2 || fields.specialty.trim().length > 100) nextErrors.specialty = "Enter a specialty between 2 and 100 characters.";
      if (qualifications.length === 0 || qualifications.length > 20 || qualifications.some((item) => item.length > 150)) {
        nextErrors.qualifications = "Enter 1 to 20 qualifications, each 150 characters or fewer.";
      }
      if (!fields.registrationNumber.trim() || fields.registrationNumber.trim().length > 100) nextErrors.registrationNumber = "Enter a registration number up to 100 characters.";
      if (!fields.consultationFee || !Number.isFinite(fee) || fee < 0) nextErrors.consultationFee = "Enter a valid consultation fee of 0 or more.";
      if (!fields.city.trim() || fields.city.trim().length > 100) nextErrors.city = "Enter a city up to 100 characters.";
      if (!fields.address.trim() || fields.address.trim().length > 300) nextErrors.address = "Enter an address up to 300 characters.";
      if (fields.clinicName.trim().length > 150) nextErrors.clinicName = "Clinic name must be 150 characters or fewer.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setNoticeType("error");
    if (Object.keys(nextErrors).length > 0) {
      setNotice(Object.values(nextErrors).join(" "));
      return;
    }

    setPending(true);
    setNotice("");
    const result = isLogin
      ? await loginAccount(fields.email.trim(), fields.password)
      : await registerAccount({
          name: fields.name.trim(),
          email: fields.email.trim(),
          password: fields.password,
          role,
          ...(fields.phone.trim() ? { phone: internationalPhoneValue(fields.phone, phoneCallingCode) } : {}),
          ...(isDoctorRegistration
            ? {
                doctor: {
                  specialty: fields.specialty.trim(),
                  qualifications: fields.qualifications.split(/[\n,]/).map((item) => item.trim()).filter(Boolean),
                  registrationNumber: fields.registrationNumber.trim(),
                  consultationFee: Number(fields.consultationFee),
                  location: { city: fields.city.trim(), address: fields.address.trim() },
                  ...(fields.clinicName.trim() ? { clinicName: fields.clinicName.trim() } : {}),
                },
              }
            : {}),
        });
    if (!result.success) {
      setPending(false);
      setNotice(result.message);
      return;
    }

    if (!isLogin) {
      const logoutResult = await logoutAccount();
      setPending(false);
      if (!logoutResult.success) {
        setNotice("Your account was created, but we could not end the registration session. Please try signing out before you sign in.");
        return;
      }
      router.replace("/login");
      return;
    }

    setPending(false);
    setAuthenticatedUser(result.data.user);
    const requestedPath = new URLSearchParams(window.location.search).get("next");
    let safePath = "/";
    if (requestedPath) {
      try {
        const target = new URL(requestedPath, window.location.origin);
        if (target.origin === window.location.origin) safePath = `${target.pathname}${target.search}${target.hash}`;
      } catch {
        safePath = "/";
      }
    }
    router.replace(safePath);
  }

  function renderInput(field: keyof FormFields, id: string, label: string, options: { type?: string; autoComplete?: string; required?: boolean; placeholder?: string; min?: string; maxLength?: number; step?: string; hint?: string } = {}) {
    const errorId = `${id}-error`;
    const hintId = options.hint ? `${id}-hint` : undefined;
    const isPassword = options.type === "password";
    const isVisible = Boolean(visiblePasswords[field]);
    return (
      <FormField error={errors[field]} hint={options.hint} id={id} label={label}>
        <div className={isPassword ? "relative" : undefined}>
        <Input
          aria-describedby={[hintId, errors[field] ? errorId : undefined].filter(Boolean).join(" ") || undefined}
          aria-invalid={Boolean(errors[field])}
          autoComplete={options.autoComplete}
          id={id}
          maxLength={options.maxLength}
          min={options.min}
          name={field}
          onChange={(event) => updateField(field, event.target.value)}
          placeholder={options.placeholder}
          required={options.required}
          disabled={pending}
          step={options.step}
          className={isPassword ? "pr-11" : undefined}
          type={isPassword && isVisible ? "text" : options.type ?? "text"}
          value={fields[field]}
        />
        {isPassword && (
          <button
            aria-label={`${isVisible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            aria-pressed={isVisible}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            disabled={pending}
            onClick={() => setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }))}
            type="button"
          >
            {isVisible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          </button>
        )}
        </div>
      </FormField>
    );
  }

  return (
    <main className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-5 py-12 sm:px-8">
      <Card className="w-full max-w-2xl border-primary/10 shadow-lg shadow-primary/5">
        <CardHeader className="space-y-4 p-6 sm:p-8">
          <Link className="flex w-fit items-center gap-2 text-sm font-semibold text-primary" href="/">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><HeartPulse aria-hidden="true" className="size-5" /></span>
            CareSync
          </Link>
          <div>
            <CardTitle className="text-2xl sm:text-3xl">{isLogin ? "Welcome back" : "Create your CareSync account"}</CardTitle>
            <CardDescription className="mt-2 text-sm leading-6">
              {isLogin ? "Sign in to continue to your care dashboard." : "Choose how you will use CareSync and enter your details."}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
          <form className="space-y-5" noValidate onSubmit={handleSubmit}>
            {!isLogin && (
              <fieldset className="space-y-3">
                <legend className="text-sm font-medium">I am registering as</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    { value: "User" as const, title: "Patient", description: "Find specialists and manage appointments." },
                    { value: "Operator" as const, title: "Doctor", description: "Create a doctor profile for review." },
                  ]).map((option) => (
                    <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${role === option.value ? "border-primary bg-primary/5" : "hover:bg-muted/60"}`} key={option.value}>
                      <input checked={role === option.value} className="mt-1 accent-primary" disabled={pending} name="role" onChange={() => { setRole(option.value); setErrors({}); setNotice(""); }} type="radio" value={option.value} />
                      <span><span className="block text-sm font-semibold">{option.title}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{option.description}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {!isLogin && renderInput("name", "account-name", "Full name", { autoComplete: "name", maxLength: 100, placeholder: "Your name", required: true })}
            {renderInput("email", "account-email", "Email address", { autoComplete: "email", maxLength: 254, placeholder: "you@example.com", required: true, type: "email" })}
            {!isLogin && (
              <FormField id="account-phone" label="Phone number (optional)">
                <PhoneNumberInput
                  describedBy={errors.phone ? "account-phone-error" : undefined}
                  callingCode={phoneCallingCode}
                  id="account-phone"
                  invalid={Boolean(errors.phone)}
                  onChange={(value) => updateField("phone", value)}
                  onCallingCodeChange={setPhoneCallingCode}
                  placeholder="01758560235"
                  value={fields.phone}
                />
                {errors.phone && <p className="text-sm text-destructive" id="account-phone-error" role="alert">{errors.phone}</p>}
              </FormField>
            )}
            {renderInput("password", "account-password", "Password", { autoComplete: isLogin ? "current-password" : "new-password", hint: isLogin ? undefined : "At least 8 characters, including an uppercase letter, a lowercase letter, a number, and a special character.", maxLength: 128, placeholder: isLogin ? "Enter your password" : "At least 8 characters", required: true, type: "password" })}
            {!isLogin && renderInput("confirmPassword", "confirm-password", "Confirm password", { autoComplete: "new-password", maxLength: 128, placeholder: "Enter your password again", required: true, type: "password" })}

            {isDoctorRegistration && (
              <fieldset className="space-y-4 rounded-2xl border bg-muted/20 p-4 sm:p-5">
                <legend className="px-1 text-sm font-semibold">Doctor profile details</legend>
                {renderInput("specialty", "doctor-specialty", "Specialty", { maxLength: 100, placeholder: "e.g. Cardiology", required: true })}
                <FormField error={errors.qualifications} id="doctor-qualifications" label="Qualifications">
                  <textarea
                    aria-describedby={errors.qualifications ? "doctor-qualifications-error" : undefined}
                    aria-invalid={Boolean(errors.qualifications)}
                    className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive"
                    id="doctor-qualifications"
                    disabled={pending}
                    name="qualifications"
                    onChange={(event) => updateField("qualifications", event.target.value)}
                    placeholder="One qualification per line"
                    required
                    value={fields.qualifications}
                  />
                  <p className="text-xs text-muted-foreground">Enter up to 20 qualifications, one per line.</p>
                </FormField>
                {renderInput("registrationNumber", "doctor-registration-number", "Medical registration number", { maxLength: 100, required: true })}
                {renderInput("consultationFee", "doctor-fee", "Consultation fee (BDT)", { min: "0", placeholder: "e.g. 1000", required: true, step: "any", type: "number" })}
                {renderInput("city", "doctor-city", "City", { maxLength: 100, placeholder: "e.g. Dhaka", required: true })}
                {renderInput("address", "doctor-address", "Clinic address", { maxLength: 300, placeholder: "Street, area, city", required: true })}
                {renderInput("clinicName", "doctor-clinic", "Clinic name (optional)", { maxLength: 150 })}
              </fieldset>
            )}

            {notice && <p aria-live="polite" className={`rounded-lg px-3 py-2 text-sm ${noticeType === "success" ? "bg-secondary text-secondary-foreground" : "bg-destructive/10 text-destructive"}`} role={noticeType === "error" ? "alert" : "status"}>{notice}</p>}
            <Button aria-busy={pending} className="h-11 w-full gap-2" disabled={pending} size="lg" type="submit">
              {pending ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />{isLogin ? "Signing in…" : "Creating account…"}</> : <>{isLogin ? "Sign in" : "Create account"}<ArrowRight aria-hidden="true" className="size-4" /></>}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isLogin ? "New to CareSync?" : "Already have an account?"}{" "}
            <Link className="font-semibold text-primary hover:underline" href={isLogin ? "/register" : "/login"}>
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>
          <p className="mt-5 flex items-start justify-center gap-2 text-center text-xs leading-5 text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            Sign in with your CareSync email and password.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
