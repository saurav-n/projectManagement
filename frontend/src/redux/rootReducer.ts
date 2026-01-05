import { combineReducers } from "redux";
import { authApi } from "./services/auth/auth-api";
import { workspaceApi } from "./services/workspace/workspace-api";
import workspaceReducer from "@/redux/features/workspace-slice";
import { taskApi } from "./services/task/task-api";
import { projectApi } from "./services/project/project-api";
import { messageApi } from "./services/message/message-api";
import projectReducer from "@/redux/features/project-slice";
const rootReducer = combineReducers({
  [authApi.reducerPath]: authApi.reducer,
  [workspaceApi.reducerPath]: workspaceApi.reducer,
  [taskApi.reducerPath]: taskApi.reducer,
  [projectApi.reducerPath]: projectApi.reducer,
  [messageApi.reducerPath]: messageApi.reducer,
  workspace: workspaceReducer,
  project: projectReducer,
});

export default rootReducer;