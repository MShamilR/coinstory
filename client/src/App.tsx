// import { Toaster } from "@/components/ui/sonner";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext.tsx";
import Dashboard from "./pages/Dashboard";
import OrdersList from "./pages/OrdersList";
import NewOrder from "./pages/NewOrder";
import CostsList from "./pages/CostsList";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import UserManagement from "./pages/UserManagement";
import ActivityLogs from "./pages/ActivityLogs";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner />
        {/* <Toaster /> */}
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/orders" element={<OrdersList />} />
                      <Route path="/orders/new" element={<NewOrder />} />
                      <Route path="/costs" element={<CostsList />} />
                      <Route path="/activity-logs" element={<ActivityLogs />} />
                      <Route
                        path="/user-management"
                        element={<UserManagement />}
                      />
                      <Route
                        path="/analytics"
                        element={
                          <div className="p-8 text-center text-muted-foreground">
                            Analytics page coming soon...
                          </div>
                        }
                      />
                      <Route
                        path="/exports"
                        element={
                          <div className="p-8 text-center text-muted-foreground">
                            Exports page coming soon...
                          </div>
                        }
                      />
                      <Route
                        path="/printer"
                        element={
                          <div className="p-8 text-center text-muted-foreground">
                            Printer integration coming soon...
                          </div>
                        }
                      />
                      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
