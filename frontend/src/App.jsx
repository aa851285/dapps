
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./routes/ProtectedRoute";
import OnboardingGuard from "./routes/OnboardingGuard";

import AuthLayout from "./layouts/AuthLayout";
import MemberLayout from "./layouts/MemberLayout";

import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import Onboarding from "./pages/onboarding/Onboarding";
import Dashboard from "./pages/dashboard/Dashboard";
import MyProfile from "./pages/profile/MyProfile";
import Safety from "./pages/profile/Safety";

import Discover from "./pages/discovery/Discover";
import Matches from "./pages/matches/Matches";

import Messages from "./pages/messages/Messages";

import AdminRoute from "./routes/AdminRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";

import Premium from "./pages/subscription/Premium";

import LikesReceived from "./pages/discovery/LikesReceived";

import Billing from "./pages/subscription/Billing";
import Verify from "./pages/verification/Verify";
import Terms from "./pages/legal/Terms";
import Privacy from "./pages/legal/Privacy";






export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <Routes>

          {/* PUBLIC AUTHENTICATION */}
          <Route
            path="/"
            element={
              <Navigate to="/signin" replace />
            }
          />

          <Route path="/legal/terms" element={<Terms />} />
          <Route path="/legal/privacy" element={<Privacy />} />

          <Route element={<AuthLayout />}>
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path="/signin"
              element={<SignIn />}
            />

            <Route
              path="/signup"
              element={<SignUp />}
            />
          </Route>

          {/* AUTHENTICATED MEMBER ROUTES */}
          <Route element={<ProtectedRoute />}>
            {/* PROFILE ONBOARDING */}
            <Route
              path="/onboarding"
              element={<Onboarding />}
            />

            <Route path="/verify" element={<Verify />} />

            {/* FULLY ONBOARDED MEMBERS */}
            <Route element={<OnboardingGuard />}>
              <Route element={<MemberLayout />}>
              <Route path="/profile" element={<MyProfile />} />
              <Route path="/safety" element={<Safety />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/premium" element={<Premium />} />
              <Route path="/billing" element={<Billing />} />
              {/* New premium feature */}
              <Route
                path="/likes-received"
                element={<LikesReceived />}
              />

              <Route
                path="/dashboard"
                element={<Dashboard />}
              />
              </Route>
            </Route>
          </Route>


          {/* Administrator website */}
          <Route element={<AdminRoute />}>
            <Route
              path="/admin"
              element={<AdminDashboard />}
            />
          </Route>

          {/* UNKNOWN ROUTES */}
          <Route
            path="*"
            element={
              <Navigate to="/" replace />
            }
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
