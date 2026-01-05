'use client'

import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { useParams } from "next/navigation";

export default function ResetPasswordPage() {
    const { resetToken } = useParams();
    
    return (
        <>
            <ResetPasswordForm restetToken={resetToken as string} />
        </>
    )
}