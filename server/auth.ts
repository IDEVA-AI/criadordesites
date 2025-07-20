import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { storage } from './storage';
import { type Aluno } from '@shared/schema';

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-for-development';

// Extend Express Request to include aluno
declare global {
  namespace Express {
    interface Request {
      aluno?: Aluno;
    }
  }
}

export function generateToken(alunoId: number): string {
  return jwt.sign({ alunoId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): { alunoId: number } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { alunoId: number };
    return decoded;
  } catch {
    return null;
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: 'Token de acesso não fornecido' });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ message: 'Token inválido' });
    }

    const aluno = await storage.getAluno(decoded.alunoId);
    if (!aluno) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }

    req.aluno = aluno;
    next();
  } catch (error) {
    return res.status(500).json({ message: 'Erro interno do servidor' });
  }
}