import type { Request, Response } from 'express';
import { z } from 'zod';
import dataService from '../services/dataService.js';

// Contact Form Validation Schema
export const contactSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'El nombre es obligatorio',
    }).min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(100, 'El nombre no puede exceder 100 caracteres')
      .trim(),
    email: z.string({
      required_error: 'El correo electrónico es obligatorio',
    }).email('El formato del correo electrónico es inválido')
      .trim(),
    company: z.string().max(100, 'La empresa no puede exceder 100 caracteres').trim().optional(),
    message: z.string({
      required_error: 'El mensaje es obligatorio',
    }).min(10, 'El mensaje debe tener al menos 10 caracteres')
      .max(2000, 'El mensaje no puede exceder 2000 caracteres')
      .trim(),
  }),
});

export const getProjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const projects = await dataService.getProjects();
    res.json(projects);
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getTechnologies = async (req: Request, res: Response): Promise<void> => {
  try {
    const technologies = await dataService.getTechnologies();
    res.json(technologies);
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const stats = await dataService.getStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getUniverse = async (req: Request, res: Response): Promise<void> => {
  try {
    const universe = await dataService.getUniverse();
    res.json(universe);
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const postContact = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, company, message } = req.body;
    
    // Add audit details
    const contactMessage = {
      name,
      email,
      company,
      message,
      timestamp: new Date().toISOString(),
    };

    await dataService.saveContactMessage(contactMessage);

    res.status(201).json({
      status: 'success',
      message: 'Mensaje enviado correctamente. ¡Gracias por contactarme!',
    });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
