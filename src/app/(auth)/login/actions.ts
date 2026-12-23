"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { allow } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { createUserClient } from "@/lib/supabase/server";

export interface AuthFormState {
  error?: string;
  notice?: string;
}

const emailSchema = z.string().trim().toLowerCase().email("اكتب الإيميل بشكله الصحيح، زي name@example.com");
const passwordSchema = z.string().min(8, "كلمة السر لازم تكون 8 حروف أو أرقام على الأقل").max(72, "كلمة السر أطول من اللازم، خلّيها أقل من 72 حرف");
const nameSchema = z.string().trim().min(2, "اكتب اسمك، حرفين على الأقل").max(60, "الاسم طويل، اكتبه في 60 حرف أو أقل");

export async function signInAction(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = z.object({ email: emailSchema, password: z.string().min(1, "اكتب كلمة السر") }).safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (!allow(`signin:${parsed.data.email}`, 8, 10 * 60_000)) return { error: "محاولات كتير. استنى 10 دقايق وجرّب تاني." };
  const supabase = await createUserClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const unconfirmed = /confirm/i.test(error.message);
    return { error: unconfirmed ? "لازم تفعّل حسابك الأول. افتح الرسالة اللي وصلتلك على الإيميل." : "الإيميل أو كلمة السر غلط. راجعهم وجرّب تاني." };
  }
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function signUpAction(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema }).safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (formData.get("accept") !== "on") return { error: "لازم توافق على الشروط وسياسة الخصوصية عشان تكمّل." };

  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.name }, emailRedirectTo: `${siteUrl()}/auth/callback` },
  });
  if (error) {
    const taken = /registered|exists/i.test(error.message);
    return { error: taken ? "الإيميل ده عنده حساب بالفعل. جرّب تسجّل دخول بدل ما تعمل حساب جديد." : "معرفناش نعمل الحساب. اتأكد من البيانات وجرّب تاني." };
  }
  if (data.session) redirect("/");
  return { notice: "بعتنالك رسالة على الإيميل. افتحها واضغط على الرابط عشان تفعّل حسابك، وبعدين سجّل دخول." };
}

export async function forgotPasswordAction(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!allow(`reset:${parsed.data}`, 3, 15 * 60_000)) return { error: "طلبت رابط كذا مرة. استنى شوية وجرّب تاني." };
  const supabase = await createUserClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
  // The same answer whether or not the email has an account, so nobody can probe which emails are registered.
  return { notice: "لو الإيميل ده عنده حساب، بعتنالك رسالة فيها رابط تغيير كلمة السر. افتحها من نفس المتصفح." };
}

export async function resetPasswordAction(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { error: password.error.issues[0].message };
  if (formData.get("confirm") !== password.data) return { error: "كلمتين السر مش زي بعض." };
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "الرابط انتهى. اطلب رابط جديد من صفحة نسيت كلمة السر." };
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) return { error: "معرفناش نغيّر كلمة السر. جرّب تاني أو اطلب رابط جديد." };
  redirect("/");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createUserClient();
  await supabase.auth.signOut();
  redirect("/login");
}
