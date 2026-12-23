"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { LoaderCircle, Save } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { requestAuth } from "@/lib/auth-client";
import { internationalPhoneValue, parsePhoneValue, phoneNumberError, phoneCountries } from "@/lib/phone-validation";
import type { AuthUser } from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PhoneNumberInput } from "@/components/shared/phone-number-input";

export function ProfileForm() {
  const { user, setAuthenticatedUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [phoneCallingCode, setPhoneCallingCode] = useState(phoneCountries[0].callingCode);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [consultationFee, setConsultationFee] = useState("");
  const [feeLoading, setFeeLoading] = useState(user?.role === "Operator");
  const [feeSaving, setFeeSaving] = useState(false);
  const [feeError, setFeeError] = useState<string | null>(null);
  const [feeNotice, setFeeNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void requestAuth<{ user: AuthUser }>("users/me", { method: "GET" }).then((result) => {
      if (!active) return;
      if (result.success) {
        const parsedPhone = parsePhoneValue(result.data.user.phone || "");
        setName(result.data.user.name);
        setPhone(parsedPhone.localNumber);
        setPhoneCallingCode(parsedPhone.callingCode);
        setAvatarUrl(result.data.user.avatarUrl || "");
        setAuthenticatedUser(result.data.user);
      }
      else setError(result.message);
      setLoading(false);
    });
    return () => { active = false; };
  }, [setAuthenticatedUser]);

  useEffect(() => {
    if (user?.role !== "Operator") return;
    let active = true;
    void requestAuth<{ consultationFee: number }>("doctors/me", { method: "GET" }).then((result) => {
      if (!active) return;
      if (result.success) setConsultationFee(String(result.data.consultationFee));
      else setFeeError(result.message);
      setFeeLoading(false);
    });
    return () => { active = false; };
  }, [user?.role]);

  async function saveConsultationFee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setFeeError(null); setFeeNotice(null); setFeeSaving(true);
    const result = await requestAuth<{ consultationFee: number }>("doctors/me", { method: "PATCH", body: JSON.stringify({ consultationFee: Number(consultationFee) }) });
    if (result.success) { setConsultationFee(String(result.data.consultationFee)); setFeeNotice("Consultation fee saved. New availability will use this fee."); }
    else setFeeError(result.message);
    setFeeSaving(false);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setNotice(null);
    const phoneError = phoneNumberError(phone, phoneCallingCode);
    if (phoneError) { setError(phoneError); return; }
    setSaving(true);
    const result = await requestAuth<{ user: AuthUser }>("users/me", { method: "PATCH", body: JSON.stringify({ name, phone: internationalPhoneValue(phone, phoneCallingCode) }) });
    if (result.success) { setAuthenticatedUser(result.data.user); setNotice("Profile details saved."); }
    else setError(result.message);
    setSaving(false);
  }

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null); setNotice(null);
    if (file.size > 4 * 1024 * 1024) { setError("Choose an image smaller than 4 MB."); return; }
    if (!("image/png" === file.type || "image/jpeg" === file.type || "image/webp" === file.type)) { setError("Choose a PNG, JPEG or WebP image."); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      const image = typeof reader.result === "string" ? reader.result : "";
      const result = await requestAuth<{ user: AuthUser; avatarUrl: string }>("users/me/avatar", { method: "POST", body: JSON.stringify({ image }) }, true, 35_000);
      if (result.success) { setAvatarUrl(result.data.avatarUrl); setAuthenticatedUser(result.data.user); setNotice("Profile photo updated."); }
      else setError(result.message);
    };
    reader.onerror = () => setError("The selected image could not be read.");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  return <Card><CardHeader><CardTitle>My profile</CardTitle><CardDescription>Manage the account details used across CareSync.</CardDescription></CardHeader><CardContent>
    {loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading profile…</p> : <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4"><div className="relative grid size-20 place-items-center overflow-hidden rounded-full border bg-muted text-xl font-semibold">{avatarUrl ? <Image src={avatarUrl} alt="Profile" fill sizes="80px" unoptimized className="object-cover" /> : name.slice(0, 1).toUpperCase()}</div><label className="grid gap-1.5 text-sm font-medium">Profile photo <span className="text-xs font-normal text-muted-foreground">PNG, JPEG or WebP · up to 4 MB</span><Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void uploadAvatar(event)} /></label></div>
      <form onSubmit={(event) => void save(event)} className="grid max-w-xl gap-4"><label className="grid gap-1.5 text-sm font-medium">Name<Input required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label><label className="grid gap-1.5 text-sm font-medium">Email<Input type="email" value={user?.email || ""} readOnly disabled /></label><div className="grid gap-1.5 text-sm font-medium"><label htmlFor="profile-phone">Phone</label><PhoneNumberInput callingCode={phoneCallingCode} id="profile-phone" onCallingCodeChange={setPhoneCallingCode} value={phone} onChange={setPhone} placeholder="Enter your national number" /></div><p className="text-sm text-muted-foreground">Account role: {user?.role}</p><Button className="w-fit gap-2" disabled={saving} type="submit">{saving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}{saving ? "Saving…" : "Save profile"}</Button></form>
      {user?.role === "Operator" && <section className="max-w-xl border-t pt-5"><h3 className="font-semibold">Consultation fee</h3><p className="mt-1 text-sm text-muted-foreground">This fee is used automatically for new availability slots.</p>{feeLoading ? <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Loading fee...</p> : <form onSubmit={(event) => void saveConsultationFee(event)} className="mt-4 flex flex-wrap items-end gap-3"><label className="grid gap-1.5 text-sm font-medium">Fee (BDT)<Input required type="number" min="0" step="1" value={consultationFee} onChange={(event) => setConsultationFee(event.target.value)} /></label><Button className="gap-2" disabled={feeSaving} type="submit">{feeSaving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}{feeSaving ? "Saving..." : "Save fee"}</Button></form>}{feeError && <p role="alert" className="mt-3 text-sm text-destructive">{feeError}</p>}{feeNotice && <p role="status" className="mt-3 text-sm text-emerald-600">{feeNotice}</p>}</section>}
    </div>}
    {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}{notice && <p role="status" className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm">{notice}</p>}
  </CardContent></Card>;
}
