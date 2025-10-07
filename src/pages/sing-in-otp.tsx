import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  otpRequestSchema,
  otpVerifySchema,
  type OTPRequestFormData,
  type OTPVerifyFormData,
} from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  Lock,
  ArrowLeft,
  Mail,
} from "lucide-react";
import { authClient } from "@/auth/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "react-router";

export function SignInForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"request" | "verify">("request");
  const [email, setEmail] = useState("");
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);

  const requestForm = useForm<OTPRequestFormData>({
    resolver: zodResolver(otpRequestSchema),
    mode: "onBlur",
  });

  const verifyForm = useForm<OTPVerifyFormData>({
    resolver: zodResolver(otpVerifySchema),
    mode: "onBlur",
  });

  const onRequestOTP = async (data: OTPRequestFormData) => {
    authClient.emailOtp.sendVerificationOtp({
      email: data.email,
      type: "sign-in",
      fetchOptions: {
        onSuccess: () => {
          const now = new Date().getTime();
          const futureTime = now + 300 * 1000;
          const expirationDate = new Date(futureTime);

          setExpiresAt(new Date(expirationDate));
        },
      },
    });
  };

  const onVerifyOTP = async (data: OTPVerifyFormData) => {
    authClient.emailOtp.checkVerificationOtp({
      email: data.email,
      type: "sign-in",
      otp: data.otp,
      fetchOptions: {
        onSuccess: () => {
          // Navigate
        },
      },
    });
  };

  const handleResendOTP = async () => {};

  function toSignIn() {
    navigate("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>Sign in to your account to continue</CardDescription>
        </CardHeader>
        <CardContent>
          {step === "request" && (
            <form
              onSubmit={requestForm.handleSubmit(onRequestOTP)}
              className="space-y-5"
            >
              <div className="space-y-2">
                <Label htmlFor="otp-email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="otp-email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={
                      requestForm.formState.errors.email
                        ? "border-destructive pl-10"
                        : "pl-10"
                    }
                    {...requestForm.register("email")}
                    aria-invalid={
                      requestForm.formState.errors.email ? "true" : "false"
                    }
                  />
                </div>
                {requestForm.formState.errors.email && (
                  <p className="text-sm text-destructive">
                    {requestForm.formState.errors.email.message}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  We'll send a 6-digit code to your email
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={requestForm.formState.isSubmitting}
              >
                {requestForm.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  "Send OTP"
                )}
              </Button>

              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={toSignIn}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to password sign in
                </Button>
              </>
            </form>
          )}
          {step !== "request" && (
            <form
              onSubmit={verifyForm.handleSubmit(onVerifyOTP)}
              className="space-y-5"
            >
              <div className="space-y-2">
                <Label htmlFor="otp">Verification Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  autoComplete="one-time-code"
                  className={`text-center text-2xl tracking-widest ${
                    verifyForm.formState.errors.otp ? "border-destructive" : ""
                  }`}
                  {...verifyForm.register("otp")}
                  aria-invalid={
                    verifyForm.formState.errors.otp ? "true" : "false"
                  }
                />
                {verifyForm.formState.errors.otp && (
                  <p className="text-sm text-destructive">
                    {verifyForm.formState.errors.otp.message}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-medium text-foreground">{email}</span>
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={verifyForm.formState.isSubmitting}
              >
                {verifyForm.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Sign In"
                )}
              </Button>

              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => setStep("request")}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="mr-1 inline h-3 w-3" />
                  Change email
                </button>
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="font-medium text-primary hover:underline"
                >
                  Resend code
                </button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
