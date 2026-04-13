import { emergencyUser } from "../types";
import {V4 as uuidv4} from 'uuid';

export class UserModel  {
    private users: Map<string, emergencyUser> = new Map();

    createUser(userData: Omit<emergencyUser, 'id' | 'createdAt'>): emergencyUser {
        const id = uuidv4();
        const createdAt = new Date();
        const User: emergencyUser = { 
            id,
            ...userData,
            createdAt,
            qrcodeUrl: `/qrcodes/${id}.png`
        };
        this.users.set(id, User);
        return User;
    }

    findUserById(id: string): emergencyUser | undefined {
        return this.users.get(id);
    }

    getAllUsers(): emergencyUser[] {
        return Array.from(this.users.values());
    }
}