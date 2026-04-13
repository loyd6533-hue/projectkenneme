export interface emergencyUser {
    id: string;
    name: string;
    parentsname: string;
    parentsEmail: string;
    parentsContact: string;
    createdAt: Date;
    qrCode: string;
}

export interface AlertNotification {
    userId: string;
    userName: string;
    parentsName: string;
    parentsEmail: string;
    parentsContact: string;
    timestamp: Date;
    alertType: 'emergency';
}