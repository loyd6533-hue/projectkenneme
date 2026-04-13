import express from 'express';
import cors from 'cors';
import path from 'path';
import { Server } from 'socket.io';
import http from 'http';
import { UserModel } from './models/User';
import { QRService } from './services/qrService';
import { NotificationService } from './services/notificationService';
import { EmergencyUser, AlertNotification } from './types';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/qrcodes', express.static(path.join(__dirname, '../public/qrcodes')));

const userModel = new UserModel();
const qrService = new QRService();
const notificationService = new NotificationService();

// Sign-up endpoint
app.post('/api/signup', async (req, res) => {
  try {
    const { name, parentsName, parentsEmail, parentsContact } = req.body;

    if (!name || !parentsName || !parentsEmail || !parentsContact) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const user = userModel.create({
      name,
      parentsName,
      parentsEmail,
      parentsContact
    });

    const qrData = qrService.createQRData(user.id);
    const qrCodeUrl = await qrService.generateQRCode(qrData, `${user.id}.png`);

    const updatedUser = { ...user, qrCodeUrl };
    userModel.users.set(user.id, updatedUser);

    res.json({
      success: true,
      user: updatedUser,
      message: 'Emergency sign-up successful! QR code generated.'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Get user by ID (QR scan endpoint)
app.get('/api/user/:id', (req, res) => {
  const user = userModel.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

// Send emergency alert
app.post('/api/alert/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = userModel.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const alert: AlertNotification = {
      userId: user.id,
      userName: user.name,
      parentsName: user.parentsName,
      parentsEmail: user.parentsEmail,
      parentsContact: user.parentsContact,
      timestamp: new Date(),
      alertType: 'emergency'
    };

    // Send notifications
    await notificationService.sendEmailAlert(alert);
    await notificationService.sendSMSAlert(user.parentsContact, 
      EMERGENCY: ${user.name} needs help! Contact immediately.
    );

    // Broadcast to connected devices
    io.emit('emergencyAlert', alert);

    res.json({ success: true, message: 'Emergency alert sent!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send alert' });
  }
});

// Serve QR scan page
app.get('/scan/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

export { app, server, io, userModel };
