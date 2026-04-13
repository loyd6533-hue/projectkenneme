import nodemailer from 'nodemailer';
import { AlertNotification } from '../../types';

export class NotificationService {
    private transporter: nodemailer.Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
    }

    async sendAlertNotification(notification: AlertNotification): Promise<void> {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: notification.parentsEmail,
            subject: `Emergency Alert Notification - ${notification.userName}`,
            html: `
            <div style = "font-family: Arial, sans-serif; max-width: 600px;" margin: 0 auto;">
            <h2 style="color: #d32f2f;">Emergency Alert Notification</h2>
            <p><strong>User Name:</strong> ${notification.userName}</p>
            <p><strong>Parent's Name:</strong> ${notification.parentsName}</p>
            <p><strong>Parent's Contact:</strong> ${notification.parentsContact}</p>
            <p><strong>Alert Type:</strong> ${notification.alertType}</p>
            <p><strong>Timestamp:</strong> ${notification.timestamp.toLocaleString()}</p>
            <div style="background: #ffebee; padding; 20px; border-left: 4px solid #d32f2f; margin-top: 20px;">  
            <h3>EMERGENCY ALERT REQUIRED</h3>
            <p>This is an automated emergency alert notification. Please take immediate action to ensure the safety of your child.</p>
            </div>
            </div>
            `,
        };

        await this.transporter.sendMail(mailOptions);
    }

    async sendSMSAlert(parentsPhone: string, AlertNotification: boolean): Promise<void> {
        console.log(`Sending SMS alert to ${parentsPhone}: ${AlertNotification}`);
    }
}