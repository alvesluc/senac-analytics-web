import { BrowserRouter, Route, Routes } from "react-router";
import { SignInForm } from "./pages/sign-in";
import { SignUpForm } from "./pages/sign-up";
import { Dashboard } from "./pages/dashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SignInForm />} />
        <Route path="/cadastro" element={<SignUpForm />} />
        <Route path="/otp" element={<SignUpForm />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
