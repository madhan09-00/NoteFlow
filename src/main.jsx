import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource-variable/inter/index.css";
import "./styles/app.css";
import App from "./App";
import { Provider } from "./context/Workspace";
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <Provider>
      <App />
    </Provider>
  </HashRouter>,
);
