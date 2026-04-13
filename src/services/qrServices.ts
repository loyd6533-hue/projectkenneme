import QRCode from 'qrcode';
import { createWriteStream } from 'fs';
import { promisify } from 'util';
import path from path

const writeFileAsync = promisify(createWriteStream);

export class QRService {
    async generateQRCode(data: string, filePath: string): Promise<string> {
        try {
            const qrPath = path.join(__dirname, '..', 'qrcodes', `${filePath}.png`);

            const fs = require('fs');
            const dir = path.dirname(qrPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            await QRCode.toFile(qrPath, data);
            return qrPath;
        } catch (error) {
            throw new Error(`Failed to generate QR code: ${error.message}`);
        }
    }

    createQRCodeStream(UserId: string): string {
        return JSON.stringify({ type: 'emergency', userId: UserId });  
        }
    }