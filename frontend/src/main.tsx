import "./index.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "sonner"
import { ThemeProvider, useTheme } from "@/context/ThemeContext"
import { AuthProvider } from "@/context/AuthContext"
import { TooltipProvider } from "@/components/ui/primitives"
import App from "./App"

const client = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 15000 } } })

function ThemedToaster() {
  const { theme } = useTheme()
  return <Toaster theme={theme} richColors closeButton />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider delayDuration={250}>
            <App />
            <ThemedToaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)
