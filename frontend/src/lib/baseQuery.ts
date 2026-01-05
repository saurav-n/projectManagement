import { fetchBaseQuery, BaseQueryFn } from "@reduxjs/toolkit/query/react";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL,
  prepareHeaders: (headers) => {
    // Only access localStorage on client-side
    if (typeof window !== "undefined") {
      const refreshToken = localStorage.getItem("accessToken");
      if (refreshToken) {
        headers.set("Authorization", `Bearer ${refreshToken}`);
      }
    }
    return headers;
  },
  credentials: "include",
});

const baseQueryWithReauth: BaseQueryFn = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // Only handle reauth on client-side
  if (typeof window === "undefined") {
    return result;
  }

  console.log("Result:", result);

  if (result.error && result.error.status === 403) {
    console.log("sending refresh token");
    
    const refreshBaseQuery = fetchBaseQuery({
      baseUrl: process.env.NEXT_PUBLIC_API_URL,
      prepareHeaders: (headers) => {
        const refreshToken = localStorage.getItem("refreshToken");
        if (refreshToken) {
          headers.set("Authorization", `Bearer ${refreshToken}`);
        }
        return headers;
      },
      credentials: "include",
    });
    
    const refreshResult = await refreshBaseQuery(
      {
        url: "/auth/refresh-access-token",
        method: "POST",
      },
      api,
      extraOptions
    );
    
    if (refreshResult.data) {
      localStorage.setItem(
        "accessToken",
        (refreshResult.data as { accessToken: string }).accessToken
      );
      result = await baseQuery(args, api, extraOptions);
    } else {
      window.location.href = "/login";
    }
  }

  console.log("Final Result:", result);

  return result;
};

export { baseQueryWithReauth, baseQuery };