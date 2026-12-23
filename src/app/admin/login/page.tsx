
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  LockKeyhole,
  ArrowRight,
  Eye,
  EyeOff,
  LayoutDashboard,
  ChartNoAxesCombined,
} from "lucide-react";
import styles from "./login.module.css";

export default function AdminLoginPage() {
  const router = useRouter();

  const [accessKey, setAccessKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!accessKey.trim()) {
      setError("Please enter your admin access key.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accessKey }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Invalid admin credentials.");
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.loginPage}>
      <section className={styles.loginContainer}>
        {/* Left branding section */}
        <div className={styles.brandPanel}>
          <div className={styles.brandContent}>
            <div className={styles.brandLogo}>
              <span className={styles.logoMark}>G</span>
              <span className={styles.brandName}>Grandway</span>
            </div>

            <div className={styles.brandMessage}>
              <span className={styles.eyebrow}>
                <span className={styles.statusDot} />
                ADMINISTRATION PORTAL
              </span>

              <h1>
                Your business.
                <br />
                Your insights.
                <br />
                <span>One dashboard.</span>
              </h1>

              <p>
                A smarter way to understand travel expenses,
                monitor bookings and make informed financial decisions.
              </p>
            </div>

            <div className={styles.brandFeatures}>
              <div className={styles.featureItem}>
                <ChartNoAxesCombined size={19} />
                <span>Financial Analytics</span>
              </div>

              <div className={styles.featureItem}>
                <LayoutDashboard size={19} />
                <span>Spend Management</span>
              </div>

              <div className={styles.featureItem}>
                <ShieldCheck size={19} />
                <span>Protected Admin Access</span>
              </div>
            </div>
          </div>

          <div className={styles.brandFooter}>
            <span>GRANDWAY © 2026</span>
            <span>TRAVEL MANAGEMENT PLATFORM</span>
          </div>
        </div>

        {/* Right login section */}
        <div className={styles.formPanel}>
          <div className={styles.formWrapper}>
            <div className={styles.mobileBrand}>
              <span className={styles.logoMark}>G</span>
              <span className={styles.brandName}>Grandway</span>
            </div>

            <div className={styles.securityBadge}>
              <ShieldCheck size={17} />
              <span>SECURE ADMIN ACCESS</span>
            </div>

            <div className={styles.heading}>
              <h2>Welcome back</h2>
              <p>
                Sign in to access your financial analytics dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin} className={styles.loginForm}>
              <label htmlFor="accessKey">Admin access key</label>

              <div className={styles.inputWrapper}>
                <LockKeyhole
                  size={19}
                  className={styles.inputIcon}
                />

                <input
                  id="accessKey"
                  type={showPassword ? "text" : "password"}
                  value={accessKey}
                  onChange={(event) => {
                    setAccessKey(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your admin access key"
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className={styles.visibilityButton}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide access key" : "Show access key"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {error && (
                <div className={styles.errorMessage} role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading || !accessKey.trim()}
              >
                <span>
                  {loading ? "Verifying access..." : "Sign in to Dashboard"}
                </span>
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <div className={styles.securityNote}>
              <LockKeyhole size={15} />
              <span>
                Your administrator session is protected.
              </span>
            </div>

            <div className={styles.formFooter}>
              Protected administrator workspace
              <span>·</span>
              Grandway 2026
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
