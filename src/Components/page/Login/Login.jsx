
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "@/redux/action/authAction";
import { loginValidate } from "@/util/validate";
import { GoogleLogin } from "@react-oauth/google";
import { googleLoginUser } from "@/redux/action/authAction";

import "./Login.css";

export default function Login() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { isLoading } = useSelector((state) => state.authstore);
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [googleLoading, setGoogleLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        const updatedForm = {
            ...formData,
            [name]: value,
        };

        setFormData(updatedForm);
        setServerError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = loginValidate(formData);
        setErrors(validationErrors);
        setServerError("");

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        try {
            const result = await dispatch(loginUser(formData)).unwrap();

            if (result.success) {
                setFormData({
                    email: "",
                    password: "",
                });
                setErrors({});
                setShowPassword(false);

                router.replace(
                    result.user?.role === "admin" ? "/admin" : "/user"
                );

                // Refresh Server Component to read new cookie
                router.refresh();
            }

        } catch (error) {
            const message =
                typeof error === "string"
                    ? error
                    : error?.message || "Please check your credentials.";

            setServerError(message);
        }
    };

    const handleGoogleLogin = async (credentialResponse) => {
        setGoogleLoading(true);
        setServerError("");
        setErrors({});

        const credential = credentialResponse?.credential;

        if (!credential) {
            setServerError("Google authentication failed. Please try again.");
            setGoogleLoading(false);
            return;
        }

        try {
            const result = await dispatch(
                googleLoginUser(credential)
            ).unwrap();

            if (result.success) {
                router.replace(
                    result.user?.role === "admin" ? "/admin" : "/user"
                );
                router.refresh();
            }
        } catch (error) {
            const message =
                typeof error === "string"
                    ? error
                    : error?.message || "Google Login failed. Please try again.";

            setServerError(message);
        } finally {
            setGoogleLoading(false);
        }
    };

    return (
        <main className="login-page">

            <div className="login-wrapper">

                {/* LEFT: LOGIN FORM */}
                <section className="login-form-section">


                    <div className="login-form-content">

                        <div className="login-welcome">


                            <h1>
                                Welcome <span>Back!</span>
                            </h1>

                            <p>
                                Login to your account and enjoy your
                                favourite food delivered fresh to your door.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="login-form">

                            {/* EMAIL */}
                            <div className="login-input-group">
                                <label htmlFor="login-email">
                                    Email Address
                                </label>

                                <div className={`login-input-box ${errors.email ? "input-error" : ""}`}>
                                    <i className="bi bi-envelope"></i>

                                    <input
                                        id="login-email"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email address"
                                        value={formData.email}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.email}
                                        aria-describedby={errors.email ? "login-email-error" : undefined}
                                    />
                                </div>
                                {errors.email && (
                                    <small id="login-email-error" className="login-field-error">
                                        {errors.email}
                                    </small>
                                )}
                            </div>

                            {/* PASSWORD */}
                            <div className="login-input-group">
                                <label htmlFor="login-password">
                                    Password
                                </label>

                                <div className={`login-input-box ${errors.password ? "input-error" : ""}`}>
                                    <i className="bi bi-lock"></i>

                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.password}
                                        aria-describedby={errors.password ? "login-password-error" : undefined}
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={
                                            showPassword ? "Hide password" : "Show password"
                                        }
                                    >
                                        <i
                                            className={
                                                showPassword
                                                    ? "bi bi-eye-slash"
                                                    : "bi bi-eye"
                                            }
                                        ></i>
                                    </button>

                                </div>
                                {errors.password && (
                                    <small id="login-password-error" className="login-field-error">
                                        {errors.password}
                                    </small>
                                )}
                            </div>

                            {/* REMEMBER ME */}
                            <div className="login-options">
                                <label className="remember-label">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                    />
                                    <span className="custom-checkbox"></span>
                                    Remember me
                                </label>
                                <Link href="/forgot-password">
                                    Forgot Password?
                                </Link>
                            </div>

                            {/* ERROR MESSAGE */}
                            {serverError && (
                                <div className="login-error">
                                    <i className="bi bi-exclamation-circle"></i>
                                    {serverError}
                                </div>
                            )}

                            {/* LOGIN BUTTON */}

                            <button type="submit" className="login-submit-button" disabled={isLoading}>
                                {isLoading ? "Logging in..." : "Login to Account"}
                                {!isLoading && <i className="bi bi-arrow-right"></i>}
                            </button>

                            <div
                                className={`google-login-wrapper ${isLoading || googleLoading ? "is-loading" : ""}`}
                            >
                                <GoogleLogin
                                    onSuccess={handleGoogleLogin}
                                    onError={() => {
                                        setServerError("Google Login failed. Please try again.");
                                    }}
                                    onScriptLoadError={() => {
                                        setServerError("Google sign-in could not load. Check your internet connection and try again.");
                                    }}
                                    text="signin_with"
                                    shape="rectangular"
                                    theme="outline"
                                    size="large"
                                    width="100%"
                                    containerProps={{
                                        className: "google-login-provider",
                                        "aria-label": "Sign in with Google",
                                    }}
                                />
                            </div>
                            
                        </form>

                        <div className="login-register-link">
                            <p>
                                Don't have an account?
                                <Link href="/register"> Create Account</Link>
                            </p>
                        </div>

                    </div>
                </section>

                {/* RIGHT: FOOD IMAGE PANEL */}
                <section className="login-image-section">

                    <div className="login-image-overlay"></div>

                    <div className="login-image-content">

                        <span className="login-image-badge">
                            <i className="bi bi-lightning-charge-fill"></i>
                            FAST & FRESH DELIVERY
                        </span>

                        <h2>
                            Good Food.
                            <span>Good Mood.</span>
                        </h2>

                        <p>
                            Delicious meals, fresh ingredients and
                            happiness delivered right to your doorstep.
                        </p>

                        <div className="login-food-image">
                            <img
                                src="2.png"
                                alt="Delicious food served fresh"
                            />
                        </div>

                        <div className="login-delivery-card">
                            <div className="delivery-icon">
                                <i className="bi bi-bicycle"></i>
                            </div>

                            <div>
                                <h3>Quick Delivery</h3>
                                <p>Fresh food at your doorstep</p>
                            </div>

                            <i className="bi bi-check-circle-fill delivery-check"></i>
                        </div>

                    </div>

                    <span className="login-decoration login-decoration-one">✦</span>
                    <span className="login-decoration login-decoration-two">✧</span>
                    <span className="login-decoration login-decoration-three">✦</span>

                </section>

            </div>

        </main>
    );
}
