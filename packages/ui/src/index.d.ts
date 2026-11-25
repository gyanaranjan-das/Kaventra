import React from 'react';
import { type ClassValue } from 'clsx';
export declare function cn(...inputs: ClassValue[]): string;
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
    size?: 'sm' | 'md' | 'lg';
}
export declare const Button: React.FC<ButtonProps>;
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}
export declare const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>;
export interface BadgeProps {
    status: 'ACTIVE' | 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'ARCHIVED';
    className?: string;
    children?: React.ReactNode;
}
export declare const Badge: React.FC<BadgeProps>;
export declare const Card: React.FC<React.HTMLAttributes<HTMLDivElement>>;
export interface SupportBannerProps {
    grantId: string;
    reason: string;
    expiresAt: string;
    onRevoke?: () => void;
}
export declare const SupportModeBanner: React.FC<SupportBannerProps>;
export interface DialogProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
}
export declare const Dialog: React.FC<DialogProps>;
