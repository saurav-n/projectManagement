export interface Response{
    statusCode: number;
    message: string;
    data?:{}
}

export interface LoginRequest{
    email: string;
    password: string;
}


export interface LoginResponse extends Response{
    data?: {
        accessToken: string;
        refreshToken: string;
    }
}

export interface RegisterRequest{
    email: string;
    userName: string;
    password: string;
}

export interface RegisterResponse extends Response{

}

export interface VerifyCodeRequest{
    code:string;
    email:string;
}

export interface VerifyCodeResponse extends Response{
}

export interface ResendCodeRequest{
    email:string;
}

export interface ResendCodeResponse extends Response{

}

export interface ForgotPasswordRequest{
    email:string;
}

export interface ForgotPasswordResponse extends Response{

}

export interface ResetPasswordRequest{
    newPassword:string;
    token:string;
}

export interface ResetPasswordResponse extends Response{

}

export interface GetMeRequest{

}

export interface GetMeResponse extends Response{
    data?: {
        _id:string;
        userName: string;
        email: string;
        isVerified: boolean;
    }
}