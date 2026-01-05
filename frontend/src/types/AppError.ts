export interface  AppError extends Error{
    status: number;
    data?: {
        message: string;
        stack?: string;
        status: number;
    }
}