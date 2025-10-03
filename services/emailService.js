const nodemailer = require('nodemailer');
const sgMail = require('@sendgrid/mail');

class EmailService {
    constructor() {
        this.transporter = null;
        this.sendGridApiKey = process.env.SENDGRID_API_KEY;
        this.fromEmail = process.env.FROM_EMAIL || 'noreply@nexabid.com';
        this.fromName = process.env.FROM_NAME || 'NexaBid';
        
        this.initializeTransporter();
    }

    initializeTransporter() {
        // Use Gmail SMTP if configured, otherwise use SendGrid
        if (process.env.SMTP_USER && process.env.SMTP_PASS) {
            // Gmail SMTP configuration
            this.transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST || 'smtp.gmail.com',
                port: process.env.SMTP_PORT || 587,
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });
        } else if (this.sendGridApiKey) {
            // SendGrid configuration
            sgMail.setApiKey(this.sendGridApiKey);
        } else {
        }
    }

    async sendEmail(to, subject, html, text = '') {
        try {
            // For development, just log the email instead of sending
            if (process.env.NODE_ENV === 'development' && !this.sendGridApiKey && !this.transporter) {
                
                return { success: true, message: 'Email logged (development mode)' };
            }

            const emailData = {
                to,
                from: {
                    email: this.fromEmail,
                    name: this.fromName
                },
                subject,
                html,
                text
            };

            if (this.sendGridApiKey) {
                await sgMail.send(emailData);
            } else if (this.transporter) {
                await this.transporter.sendMail(emailData);
            } else {
                throw new Error('No email service configured');
            }

            return { success: true, message: 'Email sent successfully' };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Email templates
    generateVerificationEmail(user, verificationCode) {
        return {
            subject: 'Verify Your NexaBid Account',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Verify Your Account</title>
                    <style>
                        body { font-family: 'Inter', Arial, sans-serif; margin: 0; padding: 0; background-color: #0F172A; }
                        .container { max-width: 600px; margin: 0 auto; background-color: #1E293B; }
                        .header { background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); padding: 2rem; text-align: center; }
                        .header h1 { color: white; margin: 0; font-size: 2rem; font-weight: 700; }
                        .content { padding: 2rem; color: #FFFFFF; }
                        .verification-code { background-color: #334155; padding: 1.5rem; border-radius: 12px; text-align: center; margin: 2rem 0; }
                        .code { font-size: 2rem; font-weight: 700; color: #3B82F6; letter-spacing: 0.5rem; }
                        .footer { background-color: #0F172A; padding: 1.5rem; text-align: center; color: #94A3B8; }
                        .button { display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); color: white; padding: 1rem 2rem; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 1rem 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Welcome to NexaBid</h1>
                        </div>
                        <div class="content">
                            <h2>Verify Your Email Address</h2>
                            <p>Hello ${user.name},</p>
                            <p>Thank you for registering with NexaBid! To complete your account setup, please verify your email address using the code below:</p>
                            
                            <div class="verification-code">
                                <p style="margin: 0 0 1rem 0; color: #94A3B8;">Your verification code:</p>
                                <div class="code">${verificationCode}</div>
                            </div>
                            
                            <p>This code will expire in 10 minutes. If you didn't create an account with NexaBid, please ignore this email.</p>
                            
                            <p>Best regards,<br>The NexaBid Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; 2024 NexaBid. All rights reserved.</p>
                            <p>Kerala's Premier Verified Marketplace</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `Welcome to NexaBid!\n\nHello ${user.name},\n\nThank you for registering with NexaBid! To complete your account setup, please verify your email address using the code: ${verificationCode}\n\nThis code will expire in 10 minutes.\n\nBest regards,\nThe NexaBid Team`
        };
    }

    generatePasswordResetEmail(user, resetToken) {
        const resetUrl = `${process.env.APP_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}`;
        
        return {
            subject: 'Reset Your NexaBid Password',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Reset Your Password</title>
                    <style>
                        body { font-family: 'Inter', Arial, sans-serif; margin: 0; padding: 0; background-color: #0F172A; }
                        .container { max-width: 600px; margin: 0 auto; background-color: #1E293B; }
                        .header { background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); padding: 2rem; text-align: center; }
                        .header h1 { color: white; margin: 0; font-size: 2rem; font-weight: 700; }
                        .content { padding: 2rem; color: #FFFFFF; }
                        .footer { background-color: #0F172A; padding: 1.5rem; text-align: center; color: #94A3B8; }
                        .button { display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); color: white; padding: 1rem 2rem; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 1rem 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Password Reset Request</h1>
                        </div>
                        <div class="content">
                            <h2>Reset Your Password</h2>
                            <p>Hello ${user.name},</p>
                            <p>We received a request to reset your password for your NexaBid account. Click the button below to reset your password:</p>
                            
                            <div style="text-align: center; margin: 2rem 0;">
                                <a href="${resetUrl}" class="button">Reset Password</a>
                            </div>
                            
                            <p>This link will expire in 1 hour. If you didn't request a password reset, please ignore this email.</p>
                            
                            <p>Best regards,<br>The NexaBid Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; 2024 NexaBid. All rights reserved.</p>
                            <p>Kerala's Premier Verified Marketplace</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `Password Reset Request\n\nHello ${user.name},\n\nWe received a request to reset your password for your NexaBid account. Click the link below to reset your password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nBest regards,\nThe NexaBid Team`
        };
    }

    generateWelcomeEmail(user) {
        return {
            subject: 'Welcome to NexaBid - Your Account is Verified!',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Welcome to NexaBid</title>
                    <style>
                        body { font-family: 'Inter', Arial, sans-serif; margin: 0; padding: 0; background-color: #0F172A; }
                        .container { max-width: 600px; margin: 0 auto; background-color: #1E293B; }
                        .header { background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); padding: 2rem; text-align: center; }
                        .header h1 { color: white; margin: 0; font-size: 2rem; font-weight: 700; }
                        .content { padding: 2rem; color: #FFFFFF; }
                        .footer { background-color: #0F172A; padding: 1.5rem; text-align: center; color: #94A3B8; }
                        .button { display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); color: white; padding: 1rem 2rem; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 1rem 0; }
                        .feature { background-color: #334155; padding: 1rem; border-radius: 8px; margin: 1rem 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Welcome to NexaBid!</h1>
                        </div>
                        <div class="content">
                            <h2>Your Account is Now Verified</h2>
                            <p>Hello ${user.name},</p>
                            <p>Congratulations! Your NexaBid account has been successfully verified. You now have access to all our features:</p>
                            
                            <div class="feature">
                                <h3>🏠 Browse Properties</h3>
                                <p>Discover verified properties across Kerala</p>
                            </div>
                            
                            <div class="feature">
                                <h3>📋 Participate in Tenders</h3>
                                <p>Access government and private tender opportunities</p>
                            </div>
                            
                            <div class="feature">
                                <h3>✅ Verified Marketplace</h3>
                                <p>All listings are verified for authenticity</p>
                            </div>
                            
                            <div style="text-align: center; margin: 2rem 0;">
                                <a href="${process.env.APP_URL || 'http://localhost:3000'}/dashboard" class="button">Go to Dashboard</a>
                            </div>
                            
                            <p>Best regards,<br>The NexaBid Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; 2024 NexaBid. All rights reserved.</p>
                            <p>Kerala's Premier Verified Marketplace</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `Welcome to NexaBid!\n\nHello ${user.name},\n\nCongratulations! Your NexaBid account has been successfully verified. You now have access to all our features:\n\n- Browse verified properties across Kerala\n- Participate in government and private tender opportunities\n- Access our verified marketplace\n\nVisit your dashboard: ${process.env.APP_URL || 'http://localhost:3000'}/dashboard\n\nBest regards,\nThe NexaBid Team`
        };
    }

    generateNotificationEmail(user, notification) {
        return {
            subject: `NexaBid Notification: ${notification.title}`,
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>NexaBid Notification</title>
                    <style>
                        body { font-family: 'Inter', Arial, sans-serif; margin: 0; padding: 0; background-color: #0F172A; }
                        .container { max-width: 600px; margin: 0 auto; background-color: #1E293B; }
                        .header { background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); padding: 2rem; text-align: center; }
                        .header h1 { color: white; margin: 0; font-size: 2rem; font-weight: 700; }
                        .content { padding: 2rem; color: #FFFFFF; }
                        .footer { background-color: #0F172A; padding: 1.5rem; text-align: center; color: #94A3B8; }
                        .notification { background-color: #334155; padding: 1.5rem; border-radius: 12px; margin: 1rem 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>NexaBid Notification</h1>
                        </div>
                        <div class="content">
                            <h2>${notification.title}</h2>
                            <p>Hello ${user.name},</p>
                            
                            <div class="notification">
                                <p>${notification.message}</p>
                            </div>
                            
                            <p>Best regards,<br>The NexaBid Team</p>
                        </div>
                        <div class="footer">
                            <p>&copy; 2024 NexaBid. All rights reserved.</p>
                            <p>Kerala's Premier Verified Marketplace</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            text: `NexaBid Notification\n\nHello ${user.name},\n\n${notification.title}\n\n${notification.message}\n\nBest regards,\nThe NexaBid Team`
        };
    }
}

module.exports = new EmailService();
