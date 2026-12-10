
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

import { registerUser } from "@/redux/action/authAction";
import { validate } from "@/util/validate";
import { GoogleLogin } from "@react-oauth/google";
import { googleLoginUser } from "@/redux/action/authAction";
import "./Register.css";

export default function Register() {

    const router = useRouter();
    const dispatch = useDispatch();

    const { isLoading, isSuccess, successMessage } = useSelector(
        (state) => state.authstore
    );

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [googleLoading, setGoogleLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        const updatedForm = {
            ...form,
            [name]: value,
        };

        setForm(updatedForm);
        setServerError("");
    };

   
    const handleSubmit = async (e) => {
        e.preventDefault();
    
        setServerError("");
    
        const validationErrors = validate(form);
        setErrors(validationErrors);
    
        if (Object.keys(validationErrors).length > 0) {
            return;
        }
    
        try {
            await dispatch(registerUser(form)).unwrap();
    
            setForm({
                fullName: "",
                email: "",
                password: "",
                confirmPassword: "",
            });
    
            setErrors({});
            router.replace("/login");
    
        } catch (error) {
    
            const message =
                typeof error === "string"
                    ? error
                    : error?.message || "Registration failed. Please try again.";
    
            const errorText = message.toLowerCase();
    
            if (errorText.includes("email") || errorText.includes("account already exists")) {
                setErrors((prev) => ({
                    ...prev,
                    email: message,
                }));
            }
            else if (errorText.includes("name")) {
                setErrors((prev) => ({
                    ...prev,
                    fullName: message,
                }));
            }
            else if (errorText.includes("password") && errorText.includes("match")) {
                setErrors((prev) => ({
                    ...prev,
                    confirmPassword: message,
                }));
            }
            else if (errorText.includes("password")) {
                setErrors((prev) => ({
                    ...prev,
                    password: message,
                }));
            }
            else {
                setServerError(message);
            }
        }
    };


    const handleGoogleRegister = async (credentialResponse) => {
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
            const result = await dispatch(googleLoginUser(credential)).unwrap();

            router.replace(
                result.user?.role === "admin" ? "/admin" : "/user"
            );
            router.refresh();

        } catch (error) {
            const message =
                typeof error === "string"
                    ? error
                    : error?.message ||
                    "Google registration failed. Please try again.";

            setServerError(message);
        } finally {
            setGoogleLoading(false);
        }
    };


    return (
        <div className="register-page">
            <div className="register-wrapper">

                {/* Left Register Form */}
                <div className="register-form-section">

                    {/* <Link href="/" className="register-logo">
                        <img src="/2.png" alt="FoodiGo Logo" />
                        <img src="/1.png" alt="FoodiGo" />
                    </Link> */}

                    <div className="register-heading">
                        <h1>
                            Create <span>Account</span>
                        </h1>
                        <p>Join FoodiGo and enjoy delicious food!</p>
                    </div>

                    <form onSubmit={handleSubmit} className="register-form">

                        {/* Name */}
                        <div className="register-input-group">
                            <label htmlFor="fullName">Full Name</label>

                            <div className={`register-input-box ${errors.fullName ? "input-error" : ""}`}>
                                <i className="bi bi-person"></i>

                                <input
                                    type="text"
                                    id="fullName"
                                    name="fullName"
                                    placeholder="Enter your name"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    aria-invalid={!!errors.fullName}
                                />
                            </div>

                            {errors.fullName && (
                                <small className="field-error">
                                    {errors.fullName}
                                </small>
                            )}
                            
                        </div>

                        {/* Email */}
                        <div className="register-input-group">
                            <label htmlFor="email">Email Address</label>

                            <div className={`register-input-box ${errors.email ? "input-error" : ""}`}>
                                <i className="bi bi-envelope"></i>

                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={form.email}
                                    onChange={handleChange}
                                    aria-invalid={!!errors.email}
                                />
                            </div>

                            {errors.email && (
                                <small className="field-error">
                                    {errors.email}
                                </small>
                            )}
                        </div>

                        {/* Password */}
                        <div className="register-input-group">
                            <label htmlFor="password">Password</label>

                            <div className={`register-input-box ${errors.password ? "input-error" : ""}`}>
                                <i className="bi bi-lock"></i>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    placeholder="Create password"
                                    value={form.password}
                                    onChange={handleChange}
                                    aria-invalid={!!errors.password}
                                />

                                <button
                                    type="button"
                                    className="register-eye-button"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </button>
                            </div>

                            {errors.password && (
                                <small className="field-error">
                                    {errors.password}
                                </small>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="register-input-group">
                            <label htmlFor="confirmPassword">
                                Confirm Password
                            </label>

                            <div className={`register-input-box ${errors.confirmPassword ? "input-error" : ""}`}>
                                <i className="bi bi-shield-lock"></i>

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    placeholder="Confirm your password"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    aria-invalid={!!errors.confirmPassword}
                                />

                                <button
                                    type="button"
                                    className="register-eye-button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                >
                                    <i className={`bi ${showConfirmPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </button>
                            </div>

                            {errors.confirmPassword && (
                                <small className="field-error">
                                    {errors.confirmPassword}
                                </small>
                            )}
                        </div>

                        {/* Backend General Error */}
                        {serverError && (
                            <div className="register-error-alert">
                                <i className="bi bi-exclamation-circle-fill"></i>

                                <div>
                                    <strong>Registration Failed!</strong>
                                    <p>{serverError}</p>
                                </div>
                            </div>
                        )}

                        {/* Success Message */}
                        {isSuccess && (
                            <p className="register-success">
                                {successMessage}
                                {" "}
                                <Link href="/login">Login Now</Link>
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            className="register-submit-button"
                            disabled={isLoading}
                        >
                            {isLoading
                                ? "Creating Account..."
                                : "Create Account"
                            }

                            {!isLoading && (
                                <i className="bi bi-arrow-right"></i>
                            )}
                        </button>


                        <div
                            className={`google-register-wrapper ${isLoading || googleLoading ? "is-loading" : ""}`}
                        >
                            <GoogleLogin
                                onSuccess={handleGoogleRegister}
                                onError={() => {
                                    setServerError(
                                        "Google registration failed. Please try again."
                                    );
                                }}
                                onScriptLoadError={() => {
                                    setServerError(
                                        "Google sign-up could not load. Check your internet connection and try again."
                                    );
                                }}
                                text="signup_with"
                                shape="rectangular"
                                theme="outline"
                                size="large"
                                width="100%"
                                containerProps={{
                                    className: "google-register-provider",
                                    "aria-label": "Sign up with Google",
                                }}
                            />
                        </div>


                    </form>

                    <div className="register-login-link">
                        Already have an account?
                        <Link href="/login"> Login</Link>
                    </div>

                </div>

                {/* Right Food Section */}
                <section className="register-food-section">
                    <div className="register-food-overlay"></div>

                    <div className="register-food-content">
                        <span className="register-food-badge">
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

                        <div className="register-food-image">
                            <img
                                src="/2.png"
                                alt="FoodiGo delivery rider logo"
                            />
                        </div>

                        <div className="register-delivery-card">
                           

                            <div>
                                <strong>Quick Delivery</strong>
                                <span>Fresh food at your doorstep</span>
                            </div>

                            <i className="bi bi-check-circle-fill register-delivery-check"></i>
                        </div>

                    </div>

                    <span className="register-decoration register-decoration-one">✦</span>
                    <span className="register-decoration register-decoration-two">✧</span>
                    <span className="register-decoration register-decoration-three">✦</span>
                </section>

            </div>
        </div>
    );
}
