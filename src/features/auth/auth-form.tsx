"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { ArrowRight, Eye, EyeOff, HeartPulse, ImagePlus, LoaderCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loginAccount, loginWithGoogle, logoutAccount, registerAccount, requestAuth } from "@/lib/auth-client";
import { getApiData } from "@/lib/api-client";
import { internationalPhoneValue, phoneCountries, phoneNumberError } from "@/lib/phone-validation";
import type { DepartmentSummary } from "@/types/directory";
import { useAuth } from "@/providers/auth-provider";
import { PhoneNumberInput } from "@/components/shared/phone-number-input";
import { showToast } from "@/lib/toast";

type AuthMode = "login" | "register";
type RegistrationRole = "User" | "Operator";
type FormFields = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  specialty: string;
  departmentId: string;
  qualifications: string;
  registrationNumber: string;
  consultationFee: string;
  city: string;
  address: string;
  clinicName: string;
};
type FormErrors = Partial<Record<keyof FormFields, string>>;
type GoogleCredentialResponse = { credential: string };
type GoogleIdentityApi = {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void;
      renderButton: (parent: HTMLElement, options: { theme: "outline"; size: "large"; shape: "rectangular"; text: "signin_with" | "signup_with"; width: number }) => void;
    };
  };
};

declare global {
  interface Window { google?: GoogleIdentityApi }
}

const emptyFields: FormFields = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  specialty: "",
  departmentId: "",
  qualifications: "",
  registrationNumber: "",
  consultationFee: "",
  city: "",
  address: "",
  clinicName: "",
};

const specialtyOptions = ["Cardiology", "Neurology", "Pediatrics", "Dermatology", "Orthopedics"];
const qualificationOptions = ["MBBS", "MD", "MS", "FCPS"];
const consultationFeeOptions = ["500", "1000", "1500", "2000"];
const cityOptions = ["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Sylhet"];

function ChoiceChip({ name, value, label, type = "radio", checked, disabled, required = false, onChange }: {
  name: string;
  value: string;
  label: string;
  type?: "radio" | "checkbox";
  checked: boolean;
  disabled: boolean;
  required?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${checked ? "border-primary bg-primary/10 text-primary" : "bg-background hover:bg-muted"} ${disabled ? "pointer-events-none opacity-50" : ""}`}>
      <input checked={checked} className="size-4 accent-primary" disabled={disabled} name={name} onChange={(event) => onChange(event.target.checked)} required={required} type={type} value={value} />
      <span>{label}</span>
    </label>
  );
}

function FormField({ id, label, error, hint, required = false, children }: { id: string; label: string; error?: string; hint?: string; required?: boolean; children: ReactNode }) {
  const errorId = `${id}-error`;
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium" htmlFor={id}>{label}{required && <span aria-hidden="true" className="ml-1 text-destructive">*</span>}</label>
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
  const [avatarImage, setAvatarImage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"error" | "success">("error");
  const [pending, setPending] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [specialtyChoice, setSpecialtyChoice] = useState("");
  const [selectedQualifications, setSelectedQualifications] = useState<string[]>([]);
  const [qualificationOtherChecked, setQualificationOtherChecked] = useState(false);
  const [qualificationOther, setQualificationOther] = useState("");
  const [feeChoice, setFeeChoice] = useState("");
  const [cityChoice, setCityChoice] = useState("");
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [departmentsLoaded, setDepartmentsLoaded] = useState(false);
  const [departmentsError, setDepartmentsError] = useState("");
  const [googleScriptReady, setGoogleScriptReady] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const isDoctorRegistration = !isLogin && role === "Operator";
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";

  useEffect(() => {
    if (!isDoctorRegistration) return;
    let active = true;
    void getApiData<DepartmentSummary[]>("departments").then((result) => {
      if (!active) return;
      if (result.success) {
        setDepartments(result.data);
        setDepartmentsError("");
      } else setDepartmentsError(result.message);
      setDepartmentsLoaded(true);
    });
    return () => { active = false; };
  }, [isDoctorRegistration]);

  const departmentsLoading = isDoctorRegistration && !departmentsLoaded;

  const handleGoogleCredential = useCallback(async (response: GoogleCredentialResponse) => {
    if (!response.credential) return;
    setPending(true);
    setNotice("");
    const result = await loginWithGoogle(response.credential);
    setPending(false);
    if (!result.success) {
      setNoticeType("error");
      setNotice(result.message);
      showToast(result.message, "error");
      return;
    }
    setAuthenticatedUser(result.data.user);
    showToast("Signed in successfully.");
    const requestedPath = new URLSearchParams(window.location.search).get("next");
    let safePath = `/dashboard/${result.data.user.role === "User" ? "patient" : result.data.user.role === "Operator" ? "operator" : "admin"}`;
    if (requestedPath) {
      try {
        const target = new URL(requestedPath, window.location.origin);
        if (target.origin === window.location.origin) safePath = `${target.pathname}${target.search}${target.hash}`;
      } catch {
        // Keep the role dashboard as the safe default.
      }
    }
    router.replace(safePath);
  }, [router, setAuthenticatedUser]);

  useEffect(() => {
    const container = googleButtonRef.current;
    if (!googleScriptReady || !googleClientId || !container || isDoctorRegistration || !window.google) return;
    window.google.accounts.id.initialize({ client_id: googleClientId, callback: handleGoogleCredential });
    container.replaceChildren();
    window.google.accounts.id.renderButton(container, {
      theme: "outline",
      size: "large",
      shape: "rectangular",
      text: isLogin ? "signin_with" : "signup_with",
      width: Math.min(400, Math.max(240, Math.floor(container.getBoundingClientRect().width))),
    });
  }, [googleClientId, googleScriptReady, handleGoogleCredential, isDoctorRegistration, isLogin]);

  function updateField(field: keyof FormFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice("");
    setNoticeType("error");
  }

  function selectAvatar(file?: File) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast("Choose an image smaller than 4 MB.", "error");
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      showToast("Choose a PNG, JPEG or WebP image.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarImage(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => showToast("The selected image could not be read.", "error");
    reader.readAsDataURL(file);
  }

  function updateQualificationValues(selected: string[], other: string) {
    const otherValues = other.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
    updateField("qualifications", [...selected, ...otherValues].join("\n"));
  }

  function selectSpecialty(value: string) {
    setSpecialtyChoice(value);
    if (value !== "other") updateField("specialty", value);
    else if (specialtyChoice !== "other") updateField("specialty", "");
  }

  function selectFee(value: string) {
    setFeeChoice(value);
    if (value !== "other") updateField("consultationFee", value);
    else if (feeChoice !== "other") updateField("consultationFee", "");
  }

  function selectCity(value: string) {
    setCityChoice(value);
    if (value !== "other") updateField("city", value);
    else if (cityChoice !== "other") updateField("city", "");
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
      if (!fields.departmentId) nextErrors.departmentId = "Choose an available department.";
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
                  departmentId: fields.departmentId,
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
      showToast(result.message, "error");
      return;
    }

    if (!isLogin) {
      let avatarUploadFailed = false;
      if (avatarImage) {
        const avatarResult = await requestAuth<{ user: { avatarUrl?: string }; avatarUrl: string }>("users/me/avatar", {
          method: "POST",
          body: JSON.stringify({ image: avatarImage }),
        }, true, 35_000);
        avatarUploadFailed = !avatarResult.success;
      }
      const logoutResult = await logoutAccount();
      setPending(false);
      if (!logoutResult.success) {
        setNotice("Your account was created, but we could not end the registration session. Please try signing out before you sign in.");
        showToast("Your account was created, but sign-in could not finish. Please try signing in.", "error");
        return;
      }
      showToast(avatarUploadFailed
        ? "Account created. The photo could not be uploaded; you can add it from profile settings after signing in."
        : "Account created successfully. Please sign in.", avatarUploadFailed ? "error" : "success");
      router.replace("/login");
      return;
    }

    setPending(false);
    setAuthenticatedUser(result.data.user);
    showToast("Signed in successfully.");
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
      <FormField error={errors[field]} hint={options.hint} id={id} label={label} required={options.required}>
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
      {!isDoctorRegistration && googleClientId && <Script src="https://accounts.google.com/gsi/client?hl=en" strategy="afterInteractive" onReady={() => setGoogleScriptReady(true)} />}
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
                  <legend className="text-sm font-medium">I am registering as <span aria-hidden="true" className="text-destructive">*</span></legend>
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

            {!isLogin && <FormField id="account-avatar" label="Profile photo (optional)">
              <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-3">
                <div className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border bg-muted text-muted-foreground">
                  {avatarImage ? <Image alt="Selected profile photo preview" className="object-cover" fill sizes="40px" src={avatarImage} unoptimized /> : <ImagePlus aria-hidden="true" className="size-4" />}
                </div>
                <div className="min-w-0">
                  <Input accept="image/png,image/jpeg,image/webp" className="h-9 w-full py-1 text-sm" disabled={pending} id="account-avatar" onChange={(event) => selectAvatar(event.target.files?.[0])} type="file" />
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">PNG, JPEG or WebP · up to 4 MB</p>
                </div>
              </div>
            </FormField>}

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
                <fieldset aria-describedby={errors.specialty ? "doctor-specialty-error" : undefined} aria-invalid={Boolean(errors.specialty)} className="space-y-2" disabled={pending}>
                  <legend className="text-sm font-medium">Specialty <span aria-hidden="true" className="text-destructive">*</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {specialtyOptions.map((option, index) => <ChoiceChip checked={specialtyChoice === option} disabled={pending} key={option} label={option} name="doctor-specialty-choice" onChange={() => selectSpecialty(option)} required={index === 0} value={option} />)}
                    <ChoiceChip checked={specialtyChoice === "other"} disabled={pending} label="Other" name="doctor-specialty-choice" onChange={() => selectSpecialty("other")} value="other" />
                  </div>
                  {specialtyChoice === "other" && <Input aria-label="Other specialty" aria-invalid={Boolean(errors.specialty)} autoComplete="off" id="doctor-specialty" maxLength={100} onChange={(event) => updateField("specialty", event.target.value)} placeholder="Enter a specialty" required value={fields.specialty} />}
                  {errors.specialty && <p className="text-sm text-destructive" id="doctor-specialty-error" role="alert">{errors.specialty}</p>}
                </fieldset>
                <FormField error={errors.departmentId} hint="Choose from departments currently available in CareSync." id="doctor-department" label="Department" required>
                  <select aria-describedby={errors.departmentId ? "doctor-department-error" : undefined} aria-invalid={Boolean(errors.departmentId)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40" disabled={pending || departmentsLoading || departments.length === 0} id="doctor-department" onChange={(event) => updateField("departmentId", event.target.value)} required value={fields.departmentId}>
                    <option value="">{departmentsLoading ? "Loading departments…" : departments.length ? "Select a department" : "No departments available"}</option>
                    {departments.map((department) => <option key={department._id} value={department._id}>{department.name}</option>)}
                  </select>
                  {departmentsError && <p className="text-sm text-destructive" role="alert">{departmentsError}</p>}
                  {!departmentsLoading && !departmentsError && departments.length === 0 && <p className="text-sm text-muted-foreground">Doctor registration is unavailable until an admin adds a department.</p>}
                </FormField>
                <fieldset aria-describedby={errors.qualifications ? "doctor-qualifications-error" : undefined} aria-invalid={Boolean(errors.qualifications)} aria-required="true" className="space-y-2" disabled={pending}>
                  <legend className="text-sm font-medium">Qualifications <span aria-hidden="true" className="text-destructive">*</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {qualificationOptions.map((option) => <ChoiceChip checked={selectedQualifications.includes(option)} disabled={pending} key={option} label={option} name={`qualification-${option}`} onChange={(checked) => {
                      const next = checked ? [...selectedQualifications, option] : selectedQualifications.filter((item) => item !== option);
                      setSelectedQualifications(next);
                      updateQualificationValues(next, qualificationOtherChecked ? qualificationOther : "");
                    }} type="checkbox" value={option} />)}
                    <ChoiceChip checked={qualificationOtherChecked} disabled={pending} label="Other" name="qualification-other" onChange={(checked) => {
                      const nextOther = checked ? qualificationOther : "";
                      setQualificationOtherChecked(checked);
                      setQualificationOther(nextOther);
                      updateQualificationValues(selectedQualifications, nextOther);
                    }} type="checkbox" value="other" />
                  </div>
                  {qualificationOtherChecked && <Input aria-label="Other qualifications" aria-invalid={Boolean(errors.qualifications)} autoComplete="off" id="doctor-qualifications" maxLength={3000} onChange={(event) => {
                    setQualificationOther(event.target.value);
                    updateQualificationValues(selectedQualifications, event.target.value);
                  }} placeholder="Add other qualification(s), separated by commas" required value={qualificationOther} />}
                  <p className="text-xs text-muted-foreground">Select all that apply. Choose Other to enter additional qualifications.</p>
                  {errors.qualifications && <p className="text-sm text-destructive" id="doctor-qualifications-error" role="alert">{errors.qualifications}</p>}
                </fieldset>
                {renderInput("registrationNumber", "doctor-registration-number", "Medical registration number", { maxLength: 100, placeholder: "Enter only numbers", required: true })}
                <fieldset aria-describedby={errors.consultationFee ? "doctor-fee-error" : undefined} aria-invalid={Boolean(errors.consultationFee)} className="space-y-2" disabled={pending}>
                  <legend className="text-sm font-medium">Consultation fee (BDT) <span aria-hidden="true" className="text-destructive">*</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {consultationFeeOptions.map((option, index) => <ChoiceChip checked={feeChoice === option} disabled={pending} key={option} label={`৳${Number(option).toLocaleString("en-BD")}`} name="doctor-fee-choice" onChange={() => selectFee(option)} required={index === 0} value={option} />)}
                    <ChoiceChip checked={feeChoice === "other"} disabled={pending} label="Other" name="doctor-fee-choice" onChange={() => selectFee("other")} value="other" />
                  </div>
                  {feeChoice === "other" && <Input aria-label="Other consultation fee in BDT" aria-invalid={Boolean(errors.consultationFee)} id="doctor-fee" min="0" onChange={(event) => updateField("consultationFee", event.target.value)} placeholder="Enter fee in BDT" required step="any" type="number" value={fields.consultationFee} />}
                  {errors.consultationFee && <p className="text-sm text-destructive" id="doctor-fee-error" role="alert">{errors.consultationFee}</p>}
                </fieldset>
                <fieldset aria-describedby={errors.city ? "doctor-city-error" : undefined} aria-invalid={Boolean(errors.city)} className="space-y-2" disabled={pending}>
                  <legend className="text-sm font-medium">City <span aria-hidden="true" className="text-destructive">*</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {cityOptions.map((option, index) => <ChoiceChip checked={cityChoice === option} disabled={pending} key={option} label={option} name="doctor-city-choice" onChange={() => selectCity(option)} required={index === 0} value={option} />)}
                    <ChoiceChip checked={cityChoice === "other"} disabled={pending} label="Other" name="doctor-city-choice" onChange={() => selectCity("other")} value="other" />
                  </div>
                  {cityChoice === "other" && <Input aria-label="Other city" aria-invalid={Boolean(errors.city)} autoComplete="address-level2" id="doctor-city" maxLength={100} onChange={(event) => updateField("city", event.target.value)} placeholder="Enter city" required value={fields.city} />}
                  {errors.city && <p className="text-sm text-destructive" id="doctor-city-error" role="alert">{errors.city}</p>}
                </fieldset>
                {renderInput("address", "doctor-address", "Clinic address", { maxLength: 300, placeholder: "Street, area, city", required: true })}
                {renderInput("clinicName", "doctor-clinic", "Clinic name (optional)", { maxLength: 150 })}
              </fieldset>
            )}

            {notice && <p aria-live="polite" className={`rounded-lg px-3 py-2 text-sm ${noticeType === "success" ? "bg-secondary text-secondary-foreground" : "bg-destructive/10 text-destructive"}`} role={noticeType === "error" ? "alert" : "status"}>{notice}</p>}
            <Button aria-busy={pending} className="h-11 w-full gap-2" disabled={pending} size="lg" type="submit">
              {pending ? <><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />{isLogin ? "Signing in…" : "Creating account…"}</> : <>{isLogin ? "Sign in" : "Create account"}<ArrowRight aria-hidden="true" className="size-4" /></>}
            </Button>
          </form>

          {!isDoctorRegistration && <div className="mt-5 space-y-3">
            <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /><span>or continue with</span><span className="h-px flex-1 bg-border" /></div>
            {googleClientId ? <div aria-label={isLogin ? "Sign in with Google" : "Sign up with Google"} className="flex min-h-10 justify-center" ref={googleButtonRef} /> : <p className="text-center text-xs text-muted-foreground">Google sign-in needs NEXT_PUBLIC_GOOGLE_CLIENT_ID in the frontend and GOOGLE_CLIENT_ID in the backend.</p>}
          </div>}
          {isDoctorRegistration && <p className="mt-5 text-center text-xs text-muted-foreground">Google sign-up is available for patient accounts. Doctor accounts need their medical profile details.</p>}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isLogin ? "New to CareSync?" : "Already have an account?"}{" "}
            <Link className="font-semibold text-primary hover:underline" href={isLogin ? "/register" : "/login"}>
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>
          <p className="mt-5 flex items-start justify-center gap-2 text-center text-xs leading-5 text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            Your CareSync account is protected with secure authentication.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
