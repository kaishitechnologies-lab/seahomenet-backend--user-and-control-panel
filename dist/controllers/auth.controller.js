"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleAuth = exports.verifyPhoneOtp = exports.sendPhoneOtp = exports.verifyOtp = exports.resendOtp = exports.resetPassword = exports.forgotPassword = exports.testLoginWithUnverifiedUser = exports.testEmailVerification = exports.testBackend = exports.debugUserStatus = exports.logout = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const user_model_1 = __importDefault(require("../models/user.model"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const node_fetch_1 = __importDefault(require("node-fetch"));
// Utility: normalize and decode email from clients that may send URL-encoded values
const normalizeEmail = (raw) => {
    let value = String(raw || '').trim().toLowerCase();
    try {
        // Decode percent-encoded emails like "user%40mail.com"
        value = decodeURIComponent(value);
    }
    catch (_a) {
        // ignore decode errors and use original
    }
    return value;
};
// Create transporter only if email credentials are provided
const createTransporter = () => {
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        const isProduction = process.env.NODE_ENV === 'production';
        const transportOptions = {
            service: 'Gmail',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        };
        // In local/dev environments, tolerate self-signed certs to avoid TLS interception issues
        if (!isProduction) {
            transportOptions.tls = { rejectUnauthorized: false };
        }
        return nodemailer_1.default.createTransport(transportOptions);
    }
    return null;
};
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const sendOtpToEmail = (email, otp) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const transporter = createTransporter();
        if (!transporter) {
            console.log('⚠️  Email not configured, skipping OTP email');
            return;
        }
        yield transporter.sendMail({
            to: email,
            subject: 'Verify your account',
            html: `<p>Your OTP is <strong>${otp}</strong>. It will expire in 10 minutes.</p>`
        });
        console.log('✅ OTP email sent successfully');
    }
    catch (error) {
        console.error('❌ Failed to send OTP email:', error);
        // Don't fail registration if email fails
    }
});
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        // Check database connection
        const mongoose = require('mongoose');
        if (mongoose.connection.readyState !== 1) {
            console.error('❌ Database not connected. ReadyState:', mongoose.connection.readyState);
            return res.status(503).json({
                success: false,
                message: 'Database connection unavailable. Please try again later.'
            });
        }
        const { email, password, name, visaType, phone, role } = req.body;
        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }
        const existing = yield user_model_1.default.findOne({ email });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }
        const hashed = yield bcryptjs_1.default.hash(password, 10);
        const otp = generateOTP();
        // Validate and sanitize name - ensure it's not empty
        let userName = name === null || name === void 0 ? void 0 : name.trim();
        if (!userName || userName === '') {
            userName = email.split('@')[0]; // Fallback to email prefix only if name is truly empty
            console.warn('⚠️ Name not provided, using email prefix:', userName);
        }
        else {
            console.log('✅ Using provided name:', userName);
        }
        console.log('📝 Creating user with:', {
            email,
            providedName: name,
            finalName: userName,
            nameLength: userName === null || userName === void 0 ? void 0 : userName.length,
            role: role || 'user'
        });
        const user = yield user_model_1.default.create({
            email,
            password: hashed,
            name: userName, // Use provided name or email prefix
            role: role || 'user', // Set role from request or default to 'user'
            otp,
            otpExpiry: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
            isVerified: false,
            visaType,
            phone,
        });
        console.log('✅ User created successfully:', {
            id: user._id,
            email: user.email,
            name: user.name,
            role: user.role
        });
        // Log OTP in development for easy local testing
        if (process.env.NODE_ENV !== 'production') {
            console.log(`🔐 [DEV] Registration OTP for ${email}: ${otp}`);
        }
        // Try to send OTP email (won't fail registration if it fails)
        yield sendOtpToEmail(email, otp);
        // Generate JWT token for immediate login
        const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'dev-secret-key', { expiresIn: '7d' });
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                userId: user._id,
                email: user.email,
                name: user.name,
                role: user.role,
                isVerified: user.isVerified
            },
            token
        });
    }
    catch (err) {
        console.error('❌ Registration error:', err.message, err.stack);
        // Handle duplicate email error
        if (err.code === 11000 || ((_a = err.message) === null || _a === void 0 ? void 0 : _a.includes('duplicate'))) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists. Please use a different email or try logging in.'
            });
        }
        // Handle validation errors
        if (err.name === 'ValidationError') {
            const validationErrors = Object.values(err.errors || {}).map((e) => e.message).join(', ');
            return res.status(400).json({
                success: false,
                message: `Validation error: ${validationErrors}`,
                error: process.env.NODE_ENV === 'development' ? err.message : undefined
            });
        }
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
        });
    }
});
exports.register = register;
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log('🚀 LOGIN FUNCTION CALLED - NEW VERSION WITH FURNITURE VENDOR BYPASS');
        const { email, password } = req.body;
        const user = yield user_model_1.default.findOne({ email, deletedAt: null });
        if (!user)
            return res.status(404).json({ message: 'User not found or deleted' });
        console.log('🔍 User found:', {
            email: user.email,
            role: user.role,
            isVerified: user.isVerified
        });
        const isMatch = yield bcryptjs_1.default.compare(password, user.password);
        if (!isMatch)
            return res.status(401).json({ message: 'Invalid email or password' });
        console.log('✅ Password match successful');
        // IMMEDIATE FURNITURE VENDOR BYPASS - NO VERIFICATION CHECKS AT ALL
        if (user.role === 'furniture_vendor') {
            console.log('🪑 FURNITURE VENDOR LOGIN - COMPLETELY BYPASSING ALL VERIFICATION');
            // Force verify and save immediately
            user.isVerified = true;
            user.otp = null;
            user.otpExpiry = null;
            yield user.save();
            console.log('✅ FURNITURE VENDOR AUTO-VERIFIED - PROCEEDING TO TOKEN GENERATION');
            // Generate token immediately
            const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || '', { expiresIn: '1d' });
            return res.json({
                success: true,
                token,
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isVerified: user.isVerified
                }
            });
        }
        // Debug logging
        console.log('🔍 Login Debug Info:');
        console.log('  - User role:', user.role);
        console.log('  - User isVerified:', user.isVerified);
        console.log('  - User email:', user.email);
        console.log('  - Role type:', typeof user.role);
        console.log('  - Role comparison:', String(user.role) === 'furniture_vendor');
        // AGGRESSIVE FURNITURE VENDOR BYPASS - CHECK MULTIPLE CONDITIONS
        const userRoleString = String(user.role);
        const isFurnitureVendor = userRoleString === 'furniture_vendor' ||
            userRoleString.toLowerCase() === 'furniture_vendor';
        console.log('🪑 Furniture vendor check:', {
            exact: userRoleString === 'furniture_vendor',
            lowercase: userRoleString.toLowerCase() === 'furniture_vendor',
            isFurnitureVendor: isFurnitureVendor
        });
        if (isFurnitureVendor) {
            console.log('🪑 FURNITURE VENDOR DETECTED - COMPLETELY BYPASSING VERIFICATION');
            // Force verification to true regardless of current state
            user.isVerified = true;
            user.otp = null;
            user.otpExpiry = null;
            yield user.save();
            console.log('✅ FURNITURE VENDOR FORCE-VERIFIED - PROCEEDING TO LOGIN');
        }
        else {
            // For other roles, check verification status
            const privilegedRoles = ['admin', 'agent'];
            const isPrivilegedRole = privilegedRoles.includes(user.role);
            console.log('  - Is privileged role (non-furniture):', isPrivilegedRole);
            if (!user.isVerified && !isPrivilegedRole) {
                console.log('❌ User not verified and not privileged role - requiring verification');
                console.log('  - User email:', user.email);
                console.log('  - User role:', user.role);
                console.log('  - User isVerified:', user.isVerified);
                console.log('  - Is privileged role:', isPrivilegedRole);
                return res.status(403).json({
                    success: false,
                    message: 'Please verify your email before logging in',
                    code: 'EMAIL_NOT_VERIFIED',
                    email: user.email
                });
            }
            // Auto-verify other privileged users
            if (!user.isVerified && isPrivilegedRole) {
                console.log('✅ Auto-verifying privileged user');
                user.isVerified = true;
                user.otp = null;
                user.otpExpiry = null;
                yield user.save();
                console.log('✅ User auto-verified successfully');
            }
        }
        const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || '', { expiresIn: '1d' });
        res.json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified
            }
        });
    }
    catch (err) {
        console.error('Login error:', err.message, err.stack);
        res.status(500).json({ message: 'Login failed', error: err.message });
    }
});
exports.login = login;
const logout = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.clearCookie('token').json({ message: 'Logged out' });
});
exports.logout = logout;
// Debug endpoint to check user status
const debugUserStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        const user = yield user_model_1.default.findOne({ email, deletedAt: null });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                otp: user.otp,
                otpExpiry: user.otpExpiry
            }
        });
    }
    catch (err) {
        console.error('Debug user status error:', err.message);
        res.status(500).json({ message: 'Debug failed', error: err.message });
    }
});
exports.debugUserStatus = debugUserStatus;
// Test endpoint to verify backend is updated
const testBackend = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.json({
        success: true,
        message: 'Backend is updated with furniture vendor bypass',
        timestamp: new Date().toISOString(),
        version: '2.0.0'
    });
});
exports.testBackend = testBackend;
const testEmailVerification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in',
        code: 'EMAIL_NOT_VERIFIED',
        email: 'test@example.com'
    });
});
exports.testEmailVerification = testEmailVerification;
const testLoginWithUnverifiedUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        // Find user
        const user = yield user_model_1.default.findOne({ email, deletedAt: null });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // Check password
        const isMatch = yield bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid password' });
        }
        // Force user to be unverified for testing
        user.isVerified = false;
        yield user.save();
        // Return email verification error
        return res.status(403).json({
            success: false,
            message: 'Please verify your email before logging in',
            code: 'EMAIL_NOT_VERIFIED',
            email: user.email
        });
    }
    catch (error) {
        console.error('Test login error:', error);
        res.status(500).json({ message: 'Test failed', error: error instanceof Error ? error.message : 'Unknown error' });
    }
});
exports.testLoginWithUnverifiedUser = testLoginWithUnverifiedUser;
const forgotPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        const user = yield user_model_1.default.findOne({ email });
        if (!user)
            return res.status(404).json({ message: 'Email not found' });
        const token = crypto_1.default.randomBytes(20).toString('hex');
        const expiry = new Date(Date.now() + 3600000); // 1 hour
        user.resetToken = token;
        user.resetTokenExpiry = expiry;
        yield user.save();
        const transporter = createTransporter();
        if (transporter) {
            try {
                yield transporter.sendMail({
                    to: user.email,
                    subject: 'Password Reset',
                    html: `<p>Use this token to reset your password: <strong>${token}</strong></p>`,
                });
            }
            catch (error) {
                console.error('❌ Failed to send reset email:', error);
            }
        }
        else {
            console.log('⚠️  Email not configured, skipping password reset email');
        }
        res.json({ message: 'Reset token generated' });
    }
    catch (_a) {
        res.status(500).json({ message: 'Failed to process reset request' });
    }
});
exports.forgotPassword = forgotPassword;
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { token, newPassword } = req.body;
        const user = yield user_model_1.default.findOne({
            resetToken: token,
            resetTokenExpiry: { $gt: new Date() },
        });
        if (!user)
            return res.status(400).json({ message: 'Invalid or expired token' });
        user.password = yield bcryptjs_1.default.hash(newPassword, 10);
        user.resetToken = null;
        user.resetTokenExpiry = null;
        yield user.save();
        res.json({ message: 'Password updated successfully' });
    }
    catch (_a) {
        res.status(500).json({ message: 'Failed to reset password' });
    }
});
exports.resetPassword = resetPassword;
const resendOtp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        const normalizedEmail = normalizeEmail(email);
        const user = yield user_model_1.default.findOne({ email: normalizedEmail });
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        const otp = generateOTP();
        user.otp = otp;
        user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min
        yield user.save();
        const transporter = createTransporter();
        if (transporter) {
            try {
                yield transporter.sendMail({
                    to: normalizedEmail,
                    subject: 'Verify your account',
                    html: `<p>Your OTP is <strong>${otp}</strong>. It will expire in 10 minutes.</p>`
                });
            }
            catch (error) {
                console.error('❌ Failed to send OTP email on resend:', error);
            }
        }
        else {
            console.log('⚠️  Email not configured, skipping OTP email');
        }
        // In development, include OTP in response to unblock local testing
        if (process.env.NODE_ENV !== 'production') {
            console.log(`🔐 [DEV] Resent OTP for ${normalizedEmail}: ${otp}`);
            return res.json({ success: true, message: 'OTP generated', otp });
        }
        res.json({ success: true, message: 'OTP generated' });
    }
    catch (_a) {
        res.status(500).json({ success: false, message: 'Failed to process resend OTP' });
    }
});
exports.resendOtp = resendOtp;
const verifyOtp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, otp } = req.body;
        const submittedOtp = String(otp || '').trim();
        const normalizedEmail = normalizeEmail(email);
        const user = yield user_model_1.default.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        // Check if OTP is invalid or expired
        const isOtpInvalid = !user.otp || String(user.otp) !== submittedOtp;
        const isOtpExpired = !user.otpExpiry || user.otpExpiry < new Date();
        if (isOtpInvalid || isOtpExpired) {
            // Automatically generate and send a new OTP
            console.log(`🔄 OTP invalid/expired for ${normalizedEmail}, generating new OTP...`);
            const newOtp = generateOTP();
            user.otp = newOtp;
            user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min
            yield user.save();
            // Send new OTP via email
            const transporter = createTransporter();
            if (transporter) {
                try {
                    yield transporter.sendMail({
                        to: normalizedEmail,
                        subject: 'New Verification Code',
                        html: `<p>Your new OTP is <strong>${newOtp}</strong>. It will expire in 10 minutes.</p>`
                    });
                    console.log(`📧 New OTP email sent to ${normalizedEmail}`);
                }
                catch (error) {
                    console.error('❌ Failed to send new OTP email:', error);
                }
            }
            else {
                console.log('⚠️  Email not configured, skipping new OTP email');
            }
            // In development, include new OTP in response
            if (process.env.NODE_ENV !== 'production') {
                console.log(`🔐 [DEV] New OTP for ${normalizedEmail}: ${newOtp}`);
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired OTP. A new OTP has been sent to your email.',
                    newOtpSent: true,
                    otp: newOtp // Include OTP in development
                });
            }
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP. A new OTP has been sent to your email.',
                newOtpSent: true
            });
        }
        // OTP is valid, proceed with verification
        user.isVerified = true;
        user.otp = null;
        user.otpExpiry = null;
        yield user.save();
        console.log(`✅ User ${normalizedEmail} verified successfully`);
        res.json({ success: true, message: 'User verified successfully' });
    }
    catch (error) {
        console.error('❌ OTP verification error:', error);
        res.status(500).json({ success: false, message: 'OTP verification failed' });
    }
});
exports.verifyOtp = verifyOtp;
// Send phone verification OTP
const sendPhoneOtp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        const userId = (user === null || user === void 0 ? void 0 : user.userId) || (user === null || user === void 0 ? void 0 : user.id) || (user === null || user === void 0 ? void 0 : user._id);
        const { phone } = req.body;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        if (!phone) {
            return res.status(400).json({
                success: false,
                message: 'Phone number is required'
            });
        }
        // Validate phone format (basic validation)
        const phoneRegex = /^\+?[1-9]\d{1,14}$/;
        if (!phoneRegex.test(phone.replace(/\s|-|\(|\)/g, ''))) {
            return res.status(400).json({
                success: false,
                message: 'Invalid phone number format'
            });
        }
        const userDoc = yield user_model_1.default.findById(userId);
        if (!userDoc) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        // Generate OTP
        const phoneOtp = generateOTP();
        userDoc.phoneOtp = phoneOtp;
        userDoc.phoneOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        userDoc.phone = phone; // Update phone number
        yield userDoc.save();
        // TODO: Send OTP via SMS service (Twilio, etc.)
        // For now, log it in development
        if (process.env.NODE_ENV !== 'production') {
            console.log(`📱 [DEV] Phone OTP for ${phone}: ${phoneOtp}`);
        }
        // In development, include OTP in response
        if (process.env.NODE_ENV !== 'production') {
            return res.json({
                success: true,
                message: 'OTP sent to phone number',
                otp: phoneOtp // Include OTP in development
            });
        }
        res.json({ success: true, message: 'OTP sent to phone number' });
    }
    catch (error) {
        console.error('❌ Send phone OTP error:', error);
        res.status(500).json({ success: false, message: 'Failed to send phone OTP' });
    }
});
exports.sendPhoneOtp = sendPhoneOtp;
// Verify phone OTP
const verifyPhoneOtp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = req.user;
        const userId = (user === null || user === void 0 ? void 0 : user.userId) || (user === null || user === void 0 ? void 0 : user.id) || (user === null || user === void 0 ? void 0 : user._id);
        const { otp } = req.body;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'User not authenticated'
            });
        }
        if (!otp) {
            return res.status(400).json({
                success: false,
                message: 'OTP is required'
            });
        }
        const userDoc = yield user_model_1.default.findById(userId);
        if (!userDoc) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        // Check if OTP is invalid or expired
        const isOtpInvalid = !userDoc.phoneOtp || String(userDoc.phoneOtp) !== String(otp).trim();
        const isOtpExpired = !userDoc.phoneOtpExpiry || userDoc.phoneOtpExpiry < new Date();
        if (isOtpInvalid || isOtpExpired) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP. Please request a new one.'
            });
        }
        // OTP is valid, mark phone as verified
        userDoc.phoneVerified = true;
        userDoc.phoneOtp = null;
        userDoc.phoneOtpExpiry = null;
        yield userDoc.save();
        console.log(`✅ Phone verified for user ${userId}`);
        res.json({
            success: true,
            message: 'Phone verified successfully',
            data: {
                phone: userDoc.phone,
                phoneVerified: true
            }
        });
    }
    catch (error) {
        console.error('❌ Verify phone OTP error:', error);
        res.status(500).json({ success: false, message: 'Failed to verify phone OTP' });
    }
});
exports.verifyPhoneOtp = verifyPhoneOtp;
// Google OAuth authentication
const googleAuth = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { accessToken } = req.body;
        if (!accessToken) {
            return res.status(400).json({
                success: false,
                message: 'Google access token is required'
            });
        }
        // Verify the Google token and get user info
        const googleResponse = yield (0, node_fetch_1.default)(`https://www.googleapis.com/oauth2/v2/userinfo?access_token=${accessToken}`);
        if (!googleResponse.ok) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Google access token'
            });
        }
        const googleUser = yield googleResponse.json();
        if (!googleUser.email) {
            return res.status(400).json({
                success: false,
                message: 'Email not provided by Google'
            });
        }
        // Normalize email
        const normalizedEmail = normalizeEmail(googleUser.email);
        // Check if user already exists
        let user = yield user_model_1.default.findOne({ email: normalizedEmail, deletedAt: null });
        if (user) {
            // User exists, update Google info and auto-verify
            user.isVerified = true;
            user.otp = null;
            user.otpExpiry = null;
            // Update avatar if provided by Google and user doesn't have one
            if (googleUser.picture && !user.avatar) {
                user.avatar = googleUser.picture;
            }
            else if (googleUser.picture) {
                // Optionally update avatar even if user has one (uncomment if desired)
                // user.avatar = googleUser.picture;
            }
            yield user.save();
        }
        else {
            // Create new user with Google info
            // Generate a random password (user won't need it for Google login)
            const randomPassword = crypto_1.default.randomBytes(32).toString('hex');
            const hashedPassword = yield bcryptjs_1.default.hash(randomPassword, 10);
            user = yield user_model_1.default.create({
                email: normalizedEmail,
                password: hashedPassword,
                name: googleUser.name || googleUser.email.split('@')[0],
                role: 'user',
                isVerified: true, // Google emails are already verified
                otp: null,
                otpExpiry: null,
                avatar: googleUser.picture || undefined, // Save Google profile picture as avatar
            });
        }
        // Generate JWT token
        const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'dev-secret-key', { expiresIn: '7d' });
        console.log(`✅ Google OAuth successful for ${normalizedEmail}`);
        res.json({
            success: true,
            message: 'Google authentication successful',
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                avatar: user.avatar || undefined
            }
        });
    }
    catch (error) {
        console.error('❌ Google OAuth error:', error);
        res.status(500).json({
            success: false,
            message: 'Google authentication failed',
            error: error.message
        });
    }
});
exports.googleAuth = googleAuth;
