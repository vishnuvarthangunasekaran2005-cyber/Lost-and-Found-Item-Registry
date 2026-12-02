import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  phone: z.string().max(25).optional(),
  city: z.string().max(80).optional(),
});

export const itemSchema = z.object({
  type: z.enum(['LOST', 'FOUND']),
  title: z.string().min(3, 'Title must be at least 3 characters').max(120),
  category: z.enum([
    'ELECTRONICS',
    'DOCUMENTS',
    'WALLETS_BAGS',
    'KEYS',
    'JEWELRY_WATCHES',
    'CLOTHING',
    'ACCESSORIES',
    'PETS',
    'OTHER',
  ]),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  privateIdentifyingDetails: z.string().max(1000).optional(),
  verificationQuestion: z.string().max(300).optional(),
  location: z.string().min(2, 'Specific location is required').max(200),
  city: z.string().min(2, 'City is required').max(100),
  incidentDate: z.string().min(1, 'Date is required'),
  approximateTime: z.string().max(40).optional(),
});

export const claimSchema = z.object({
  ownershipProofDescription: z
    .string()
    .min(10, 'Please provide detailed ownership proof (at least 10 characters)')
    .max(1500),
  verificationAnswer: z.string().max(500).optional(),
});
