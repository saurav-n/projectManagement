import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "./rootReducer";
import { authApi } from "./services/auth/auth-api";
import { setupListeners } from "@reduxjs/toolkit/query";
import { workspaceApi } from "./services/workspace/workspace-api";
import { taskApi } from "./services/task/task-api";
import { projectApi } from "./services/project/project-api";
import { messageApi } from "./services/message/message-api";

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    })
    .concat([
      authApi.middleware,
      workspaceApi.middleware,
      taskApi.middleware,
      projectApi.middleware,
      messageApi.middleware,
    ])
});


setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
