import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "./context/AuthProvider.tsx";
import { CartProvider } from "./context/CartProvider.tsx";
import { ThemeProvider } from "./context/ThemeProvider.tsx";
import { queryClient } from "./lib/queryClient.ts";
import { AppRouter } from "./routes/AppRouter.tsx";
import { ScrollToTop } from "./routes/ScrollToTop.tsx";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

function App() {
  const appTree = (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <CartProvider>
              <AppRouter />
            </CartProvider>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );

  if (!googleClientId) {
    return appTree;
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      {appTree}
    </GoogleOAuthProvider>
  );
}

export { App };
