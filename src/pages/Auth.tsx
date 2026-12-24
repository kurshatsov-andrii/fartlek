import { useL } from "@/lib/use-l";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "@/lib/router-compat";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { BRAND_LOGO_SMALL as logoFartlek } from "@/lib/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { translateAuthError } from "@/lib/authErrors";
import { toast } from "sonner";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { invokeCompat } from "@/lib/fn-compat";
import { secureSignup } from "@/lib/secure-signup.functions";

const TURNSTILE_SITE_KEY = "0x4AAAAAADqTpZFbZ--nataL";

type Mode = "signin" | "signup" | "forgot";

const Auth = () => {
  const L = useL();
  const { t } = useApp();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = params.get("role") === "organizer" ? "organizer" : "participant";
  const redirectTo = params.get("redirect") || "/";
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"participant" | "organizer">(initialRole);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(true);
  // Honeypot field — invisible to humans, filled by bots
  const [website, setWebsite] = useState("");
  // Track when the form was rendered — bots usually submit instantly
  const [formLoadedAt] = useState(() => Date.now());
  // Cloudflare Turnstile token (human verification)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) navigate(redirectTo, { replace: true });
  }, [user, loading, navigate, redirectTo]);

  // Handle auth callback errors from email confirmation links (hash params)
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const errDesc = params.get("error_description");
    const errCode = params.get("error_code");
    if (errDesc || errCode) {
      const message = errCode === "otp_expired" || /expired/i.test(errDesc ?? "")
        ? L("Термін дії посилання сплив. Введіть email і натисніть «Надіслати лист повторно».", "The link has expired. Enter your email and tap “Resend email”.")
        : translateAuthError(decodeURIComponent(errDesc ?? errCode ?? ""));
      toast.error(message, { duration: 10000 });
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } else if (params.get("type") === "signup") {
      toast.success(L("Email підтверджено! Тепер увійдіть.", "Email confirmed! Now sign in."), { duration: 8000 });
    }
  }, []);

  const handleResendConfirmation = async () => {
    if (!email) {
      toast.error(L("Введіть email", "Enter your email"));
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
    setBusy(false);
    if (error) toast.error(translateAuthError(error));
    else toast.success(L("Лист надіслано. Перевірте пошту (та папку Спам).", "Email sent. Check your inbox (and Spam folder)."), { duration: 10000 });
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) toast.error(translateAuthError(error));
    else navigate(redirectTo, { replace: true });
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    // Anti-bot: honeypot check (invisible field should be empty)
    if (website.trim() !== "") {
      // Silently reject bots
      toast.success(t.auth.successSignUp);
      setMode("signin");
      return;
    }

    // Anti-bot: time check (real users take >2 sec to fill the form)
    if (Date.now() - formLoadedAt < 2000) {
      toast.error(L("Будь ласка, заповніть форму уважно", "Please fill in the form carefully"));
      return;
    }

    if (!captchaToken) {
      toast.error(L("Будь ласка, пройдіть перевірку «Я не робот»", "Please complete the “I’m not a robot” check"));
      return;
    }

    setBusy(true);

    // Route through secure-signup edge function: it verifies Turnstile,
    // blocks disposable domains, and creates the user with a server-trusted
    // captcha_verified flag. Direct supabase.auth.signUp from bots is rejected
    // by the DB trigger (CAPTCHA_REQUIRED).
    const { data, error } = await invokeCompat(secureSignup, {
        email,
        password,
        full_name: fullName,
        role,
        marketing_consent: marketingConsent,
        captcha_token: captchaToken,
        redirect_to: `${window.location.origin}/auth`,
      });
    setBusy(false);
    setCaptchaToken(null);

    if (error || !data?.success) {
      const code = (data as any)?.error ?? "";
      if (code === "CAPTCHA_FAILED") toast.error(L("Перевірка «Я не робот» не пройдена. Спробуйте ще раз.", "The “I’m not a robot” check failed. Please try again."));
      else if (code === "DISPOSABLE_EMAIL_NOT_ALLOWED") toast.error(L("Цей поштовий домен заборонений. Використайте справжню адресу.", "This email domain is not allowed. Please use a real address."));
      else if (code === "USER_ALREADY_EXISTS") toast.error(L("Користувач з таким email вже існує.", "A user with this email already exists."));
      else if (code === "WEAK_PASSWORD") toast.error(L("Пароль має містити щонайменше 6 символів.", "Password must be at least 6 characters."));
      else toast.error(translateAuthError(error ?? code ?? L("Помилка реєстрації", "Registration error")));
      return;
    }

    toast.success(t.auth.successSignUp, { duration: 10000 });
    setMode("signin");
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) toast.error(translateAuthError(error));
    else toast.success(t.auth.successReset);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex relative bg-gradient-hero p-12 flex-col justify-between text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,hsl(0_0%_0%/0.4),transparent)]" />
        <Link to="/" className="relative flex items-center gap-3 group w-fit">
          <img src={logoFartlek} alt={L("Фартлек", "Fartlek")} className="h-10 w-10 rounded-full object-cover shadow-glow transition-bounce group-hover:scale-110" />
          <span className="font-display text-2xl font-bold">{L("Фартлек", "Fartlek")}</span>
        </Link>
        <div className="relative">
          <h2 className="font-display text-5xl font-bold leading-tight mb-4">
            {mode === "signup" ? t.auth.signUpTitle : t.auth.signInTitle}
          </h2>
          <p className="text-lg opacity-90 max-w-md">
            {mode === "signup" ? t.auth.signUpSub : t.auth.signInSub}
          </p>
        </div>
        <div className="relative text-sm opacity-70">© {L("Фартлек", "Fartlek")}</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <Link to="/" className="lg:hidden flex items-center gap-3 mb-8">
            <img src={logoFartlek} alt={L("Фартлек", "Fartlek")} className="h-9 w-9 rounded-full object-cover" />
            <span className="font-display text-xl font-bold">{L("Фартлек", "Fartlek")}</span>
          </Link>

          {mode !== "forgot" && (
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted/30 p-1">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={`rounded-md px-4 py-2 text-sm font-semibold transition-base ${
                  mode === "signin" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.auth.signIn}
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`rounded-md px-4 py-2 text-sm font-semibold transition-base ${
                  mode === "signup" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.auth.signUp}
              </button>
            </div>
          )}

          {mode !== "forgot" && (
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  const result = await lovable.auth.signInWithOAuth("google", {
                    redirect_uri: `${window.location.origin}${redirectTo}`,
                  });
                  if (result.error) {
                    toast.error(translateAuthError(result.error));
                    setBusy(false);
                  }
                }}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"/>
                </svg>
                {L("Увійти через Google", "Sign in with Google")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  const result = await lovable.auth.signInWithOAuth("apple", {
                    redirect_uri: `${window.location.origin}${redirectTo}`,
                  });
                  if (result.error) {
                    toast.error(translateAuthError(result.error));
                    setBusy(false);
                  }
                }}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <path d="M16.365 1.43c0 1.14-.46 2.23-1.21 3.04-.81.85-2.13 1.51-3.21 1.43-.13-1.13.4-2.31 1.16-3.07.86-.86 2.31-1.5 3.26-1.4zM20.5 17.36c-.59 1.31-.88 1.9-1.64 3.05-1.07 1.61-2.58 3.61-4.45 3.62-1.66.02-2.09-1.08-4.34-1.07-2.25.01-2.72 1.09-4.39 1.07-1.87-.02-3.3-1.83-4.37-3.43-2.99-4.52-3.31-9.83-1.46-12.65 1.31-2 3.39-3.18 5.34-3.18 1.99 0 3.24 1.09 4.88 1.09 1.59 0 2.56-1.09 4.86-1.09 1.74 0 3.58.95 4.89 2.59-4.3 2.36-3.6 8.51.68 10z"/>
                </svg>
                {L("Увійти через Apple", "Sign in with Apple")}
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center text-xs"><span className="bg-background px-2 text-muted-foreground">{L("або", "or")}</span></div>
              </div>
            </div>
          )}

          {mode === "signin" && (
            <>
              <div>
                <h1 className="font-display text-3xl font-bold">{t.auth.signIn}</h1>
                <p className="text-muted-foreground mt-1 text-sm">{t.auth.signInSub}</p>
              </div>
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t.auth.email}</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">{t.auth.password}</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10" />
                    <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showPassword ? L("Сховати пароль", "Hide password") : L("Показати пароль", "Show password")}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} {t.auth.signIn}
                </Button>
                <div className="flex items-center justify-between text-sm">
                  <button type="button" onClick={() => setMode("forgot")} className="text-primary hover:underline">
                    {t.auth.forgotPassword}
                  </button>
                  <button type="button" onClick={() => setMode("signup")} className="text-muted-foreground hover:text-foreground">
                    {t.auth.noAccount} <span className="text-primary font-medium">{t.auth.signUp}</span>
                  </button>
                </div>
                <button type="button" onClick={handleResendConfirmation} disabled={busy} className="text-xs text-muted-foreground hover:text-primary w-full text-center underline-offset-2 hover:underline">
                  {L("Не отримали лист підтвердження? Надіслати повторно", "Didn't get the confirmation email? Resend")}
                </button>
              </form>
            </>
          )}

          {mode === "signup" && (
            <>
              <div>
                <h1 className="font-display text-3xl font-bold">{t.auth.signUp}</h1>
                <p className="text-muted-foreground mt-1 text-sm">{t.auth.signUpSub}</p>
              </div>
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label>{t.auth.role}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["participant", "organizer"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`rounded-md border-2 px-4 py-3 text-sm font-semibold transition-base ${
                          role === r ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {t.auth[r]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">{t.auth.fullName}</Label>
                  <Input id="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email2">{t.auth.email}</Label>
                  <Input id="email2" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password2">{t.auth.password}</Label>
                  <div className="relative">
                    <Input id="password2" type={showPassword ? "text" : "password"} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10" />
                    <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showPassword ? L("Сховати пароль", "Hide password") : L("Показати пароль", "Show password")}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                {/* Honeypot field — hidden from users, bots fill it in */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}>
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                <TurnstileWidget siteKey={TURNSTILE_SITE_KEY} onToken={setCaptchaToken} />
                <Button type="submit" className="w-full" disabled={busy || !captchaToken}>
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} {t.auth.signUp}
                </Button>
                <button type="button" onClick={() => setMode("signin")} className="text-sm text-muted-foreground hover:text-foreground w-full text-center">
                  {t.auth.haveAccount} <span className="text-primary font-medium">{t.auth.signIn}</span>
                </button>
              </form>
            </>
          )}

          {mode === "forgot" && (
            <>
              <div>
                <h1 className="font-display text-3xl font-bold">{t.auth.resetPassword}</h1>
              </div>
              <form onSubmit={handleForgot} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email3">{t.auth.email}</Label>
                  <Input id="email3" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} {t.auth.sendResetLink}
                </Button>
                <button type="button" onClick={() => setMode("signin")} className="text-sm text-muted-foreground hover:text-foreground w-full text-center">
                  {t.auth.backToSignIn}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
