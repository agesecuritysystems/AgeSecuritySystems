import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
// import { AuthProvider } from "./context/AuthProvider.tsx";
// import { ErrorProvider } from "./context/ErrorProvider.tsx";
// import { ThemeProvider } from "./context/ThemeContext.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* <ThemeProvider>
      <ErrorProvider>
        <AuthProvider> */}
          <App />
        {/* </AuthProvider>
      </ErrorProvider>
    </ThemeProvider> */}
  </StrictMode>,
);
