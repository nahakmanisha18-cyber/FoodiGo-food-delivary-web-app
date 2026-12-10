
// =======================================|| REGISTER VALIDATOR ||======================================= //

export const validate = (formData) => {
    let newErrors = {};

    // Full name
    if (!formData.fullName?.trim()) {
        newErrors.fullName = "Full name is required";
    } else if (formData.fullName.trim().length < 3) {
        newErrors.fullName = "Full name must be at least 3 characters";
    }

    // Email
    if (!formData.email?.trim()) {
        newErrors.email = "Email is required";
    } else if (
        !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email.trim())
    ) {
        newErrors.email = "Please enter a valid email address";
    }

    // Password
    if (!formData.password?.trim()) {
        newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
        newErrors.password = "Password must be at least 8 characters";
    }

    // Confirm Password
    if (!formData.confirmPassword?.trim()) {
        newErrors.confirmPassword = "Confirm Password is required";
    } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
    }

    return newErrors;
};


// =======================================|| LOGIN VALIDATOR ||======================================= //

export const loginValidate = (formData) => {
    let newErrors = {};

    // Email
    if (!formData.email?.trim()) {
        newErrors.email = "Email is required";
    } else if (
        !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email.trim())
    ) {
        newErrors.email = "Please enter a valid email address";
    }

    // Password
    if (!formData.password?.trim()) {
        newErrors.password = "Password is required";
    }

    return newErrors;
};
