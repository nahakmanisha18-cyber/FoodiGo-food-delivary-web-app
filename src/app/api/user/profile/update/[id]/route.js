import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { dbConnect, isDatabaseConnectionError } from "@/lib/dbConnect";
import { verifyToken } from "@/lib/verifyToken";
import User from "@/lib/model/user";
import { getProfileImageSource } from "@/lib/profileImage";

export async function PATCH(request, { params }) {
    try {
        const decoded = await verifyToken(request);

        if (!decoded?.id) {
            return NextResponse.json(
                { success: false, message: "Authentication required." },
                { status: 401 }
            );
        }

        const { id } = await params;
        if (!mongoose.Types.ObjectId.isValid(id) || id !== decoded.id) {
            return NextResponse.json(
                { success: false, message: "You can only update your own profile." },
                { status: 403 }
            );
        }

        let body;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid request body." },
                { status: 400 }
            );
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return NextResponse.json(
                { success: false, message: "Invalid request body." },
                { status: 400 }
            );
        }

        if (body.address !== undefined) {
            if (
                Object.keys(body).length !== 1 ||
                !body.address ||
                typeof body.address !== "object" ||
                Array.isArray(body.address)
            ) {
                return NextResponse.json(
                    { success: false, message: "Invalid delivery address." },
                    { status: 400 }
                );
            }

            const addressLimits = {
                fullName: 100,
                phoneNumber: 30,
                alternatePhone: 30,
                houseNo: 100,
                street: 160,
                landmark: 160,
                area: 100,
                city: 100,
                state: 100,
                pincode: 20,
                country: 100,
            };
            const requiredAddressFields = [
                "fullName",
                "phoneNumber",
                "houseNo",
                "street",
                "area",
                "city",
                "state",
                "pincode",
            ];
            const address = {};

            for (const [field, maxLength] of Object.entries(addressLimits)) {
                const value = body.address[field] ?? "";
                if (typeof value !== "string") {
                    return NextResponse.json(
                        { success: false, message: "Address fields must be text." },
                        { status: 400 }
                    );
                }

                address[field] = value.trim();
                if (
                    address[field].length > maxLength ||
                    (requiredAddressFields.includes(field) && !address[field])
                ) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "Please provide all required address fields within their limits.",
                        },
                        { status: 400 }
                    );
                }
            }

            if (
                !/^[+\d\s()-]{7,30}$/.test(address.phoneNumber) ||
                address.phoneNumber.replace(/\D/g, "").length < 7 ||
                (address.alternatePhone &&
                    (!/^[+\d\s()-]{7,30}$/.test(address.alternatePhone) ||
                        address.alternatePhone.replace(/\D/g, "").length < 7)) ||
                !/^[A-Za-z0-9][A-Za-z0-9 -]{1,19}$/.test(address.pincode)
            ) {
                return NextResponse.json(
                    { success: false, message: "Please provide a valid phone number and postal code." },
                    { status: 400 }
                );
            }

            const addressType = body.address.addressType || "Home";
            if (!["Home", "Work", "Other"].includes(addressType)) {
                return NextResponse.json(
                    { success: false, message: "Please select a valid address type." },
                    { status: 400 }
                );
            }

            address.country = address.country || "India";
            address.addressType = addressType;

            await dbConnect();
            const account = await User.findById(decoded.id)
                .select("role isActive isBlocked addresses");

            if (
                !account ||
                account.role !== "user" ||
                account.isActive === false ||
                account.isBlocked
            ) {
                return NextResponse.json(
                    { success: false, message: "User account not found or inactive." },
                    { status: 403 }
                );
            }

            address.isDefault = !account.addresses.some(
                (savedAddress) => savedAddress.isDefault
            );
            account.addresses.push(address);
            await account.save();

            const serializeAddress = (savedAddress) => ({
                _id: savedAddress._id.toString(),
                fullName: savedAddress.fullName,
                phoneNumber: savedAddress.phoneNumber,
                alternatePhone: savedAddress.alternatePhone,
                houseNo: savedAddress.houseNo,
                street: savedAddress.street,
                landmark: savedAddress.landmark,
                area: savedAddress.area,
                city: savedAddress.city,
                state: savedAddress.state,
                pincode: savedAddress.pincode,
                country: savedAddress.country,
                addressType: savedAddress.addressType,
                isDefault: savedAddress.isDefault,
            });
            const addresses = account.addresses.map(serializeAddress);

            return NextResponse.json({
                success: true,
                message: "Delivery address saved successfully.",
                address: addresses[addresses.length - 1],
                addresses,
            });
        }

        if (
            typeof body.fullName !== "string" ||
            typeof body.phoneNumber !== "string" ||
            typeof body.profileImage !== "string" ||
            typeof body.profileImageChanged !== "boolean" ||
            typeof body.gender !== "string" ||
            (body.dateOfBirth !== undefined &&
                typeof body.dateOfBirth !== "string")
        ) {
            return NextResponse.json(
                { success: false, message: "Profile fields have invalid values." },
                { status: 400 }
            );
        }

        const fullName = body.fullName.trim();
        const phoneNumber = body.phoneNumber.trim();
        const gender = body.gender;
        const profileImage = body.profileImage.trim();
        let dateOfBirth = null;

        if (fullName.length < 3 || fullName.length > 100) {
            return NextResponse.json(
                { success: false, message: "Name must be between 3 and 100 characters." },
                { status: 400 }
            );
        }

        if (phoneNumber.length > 30) {
            return NextResponse.json(
                { success: false, message: "Phone number must be under 30 characters." },
                { status: 400 }
            );
        }

        if (!["Male", "Female", "Other"].includes(gender)) {
            return NextResponse.json(
                { success: false, message: "Please select a valid gender." },
                { status: 400 }
            );
        }

        if (profileImage && !profileImage.startsWith("https://")) {
            return NextResponse.json(
                { success: false, message: "Please provide a valid profile image URL." },
                { status: 400 }
            );
        }

        if (body.dateOfBirth) {
            dateOfBirth = new Date(body.dateOfBirth);
            if (Number.isNaN(dateOfBirth.getTime()) || dateOfBirth > new Date()) {
                return NextResponse.json(
                    { success: false, message: "Please provide a valid date of birth." },
                    { status: 400 }
                );
            }
        }

        await dbConnect();
        const account = await User.findById(decoded.id)
            .select("role isActive isBlocked")
            .lean();

        if (!account || account.role !== "user" || account.isActive === false || account.isBlocked) {
            return NextResponse.json(
                { success: false, message: "User account not found or inactive." },
                { status: 403 }
            );
        }

        const user = await User.findByIdAndUpdate(
            decoded.id,
            {
                $set: {
                    fullName,
                    phoneNumber,
                    gender,
                    dateOfBirth,
                    profileImage,
                    ...(body.profileImageChanged
                        ? { profileImageSource: "custom" }
                        : {}),
                },
            },
            { new: true, runValidators: true }
        )
            .select(
                "fullName email role profileImage profileImageSource googleId isEmailVerified phoneNumber gender dateOfBirth addresses authProvider lastLogin isActive isBlocked createdAt"
            )
            .lean();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User account not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Profile updated successfully.",
            user: {
                id: user._id.toString(),
                name: user.fullName,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                profileImageSource: getProfileImageSource(user),
                isEmailVerified: user.isEmailVerified,
                phoneNumber: user.phoneNumber,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth?.toISOString() || null,
                addresses: (user.addresses || []).map((address) => ({
                    _id: address._id.toString(),
                    fullName: address.fullName,
                    phoneNumber: address.phoneNumber,
                    alternatePhone: address.alternatePhone,
                    houseNo: address.houseNo,
                    street: address.street,
                    landmark: address.landmark,
                    area: address.area,
                    city: address.city,
                    state: address.state,
                    pincode: address.pincode,
                    country: address.country,
                    addressType: address.addressType,
                    isDefault: address.isDefault,
                })),
                authProvider: user.authProvider,
                lastLogin: user.lastLogin?.toISOString() || null,
                createdAt: user.createdAt?.toISOString() || null,
            },
        });
    } catch (error) {
        console.error("Update User Profile Error:", error);

        if (isDatabaseConnectionError(error)) {
            return NextResponse.json(
                { success: false, message: "Database is unavailable. Please try again later." },
                { status: 503 }
            );
        }

        return NextResponse.json(
            { success: false, message: "Failed to update user profile." },
            { status: 500 }
        );
    }
}