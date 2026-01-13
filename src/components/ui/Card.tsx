"use client";

import { HTMLAttributes, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "elevated";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ children, variant = "default", className = "", ...props }, ref) => {
        const variants = {
            default: "bg-white border border-gray-100",
            elevated: "bg-white shadow-xl shadow-gray-200/50",
        };

        return (
            <div
                ref={ref}
                className={`rounded-2xl p-6 ${variants[variant]} ${className}`}
                {...props}
            >
                {children}
            </div>
        );
    }
);

Card.displayName = "Card";
