import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Eye, EyeOff, Lock, Mail, ChefHat, Coffee, Utensils, Cookie,
  Home, Heart, Cake, Soup, Wine, Microwave, Refrigerator,
  UtensilsCrossed, CookingPot, Wheat, Croissant, IceCream,
  Apple, Carrot, Fish, Beef, Milk, Egg, Cherry, Grape
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { authApi } from "@/lib/api/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  // Redirect if already authenticated
  if (isAuthenticated) {
    navigate("/", { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await authApi.signIn({ email, password });
      login(response);
      navigate("/");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Login failed. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: "var(--gradient-primary)" }}
    >
      {/* Decorative kitchen, home & bakery icons */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top area - Kitchen appliances & tools */}
        <ChefHat className="absolute top-16 left-12 h-10 w-10 text-white/12 rotate-12" />
        <Microwave className="absolute top-24 right-16 h-8 w-8 text-white/10 -rotate-15" />
        <CookingPot className="absolute top-32 left-20 h-12 w-12 text-white/8 rotate-30" />
        <UtensilsCrossed className="absolute top-20 right-1/3 h-6 w-6 text-white/12 -rotate-45" />
        <Refrigerator className="absolute top-40 right-8 h-10 w-10 text-white/10 rotate-12" />
        
        {/* Left side - Home & heart elements */}
        <Home className="absolute top-1/4 left-8 h-8 w-8 text-white/15 rotate-15" />
        <Heart className="absolute top-1/3 left-16 h-6 w-6 text-white/18 rotate-30" />
        <Heart className="absolute top-2/3 left-6 h-10 w-10 text-white/12 -rotate-20" />
        <Wine className="absolute bottom-1/3 left-12 h-8 w-8 text-white/10 rotate-45" />
        
        {/* Right side - Bakery items */}
        <Cake className="absolute top-1/3 right-12 h-12 w-12 text-white/10 -rotate-25" />
        <Croissant className="absolute top-1/2 right-20 h-8 w-8 text-white/12 rotate-60" />
        <Cookie className="absolute bottom-1/2 right-8 h-6 w-6 text-white/15 -rotate-30" />
        <IceCream className="absolute bottom-1/3 right-16 h-10 w-10 text-white/8 rotate-20" />
        <Wheat className="absolute bottom-40 right-12 h-8 w-8 text-white/12 -rotate-45" />
        
        {/* Bottom area - Food ingredients */}
        <Apple className="absolute bottom-32 left-20 h-8 w-8 text-white/12 rotate-25" />
        <Carrot className="absolute bottom-24 left-1/3 h-6 w-6 text-white/10 -rotate-15" />
        <Milk className="absolute bottom-20 right-1/3 h-10 w-10 text-white/8 rotate-30" />
        <Egg className="absolute bottom-16 left-1/4 h-8 w-8 text-white/12 rotate-45" />
        <Cherry className="absolute bottom-28 right-1/4 h-6 w-6 text-white/15 -rotate-60" />
        <Grape className="absolute bottom-36 left-16 h-8 w-8 text-white/10 rotate-75" />
        
        {/* Center scattered elements */}
        <Coffee className="absolute top-1/4 left-1/3 h-8 w-8 text-white/12 rotate-45" />
        <Soup className="absolute top-3/4 right-1/3 h-10 w-10 text-white/8 -rotate-30" />
        <Utensils className="absolute bottom-1/4 left-1/2 h-6 w-6 text-white/12 rotate-90" />
        <Fish className="absolute top-1/2 left-1/4 h-8 w-8 text-white/10 -rotate-25" />
        <Beef className="absolute bottom-1/2 right-1/4 h-6 w-6 text-white/12 rotate-40" />
        
        {/* Additional scattered small icons */}
        <Heart className="absolute top-16 left-1/2 h-4 w-4 text-white/18 rotate-45" />
        <Cookie className="absolute top-60 left-8 h-6 w-6 text-white/10 -rotate-75" />
        <Cake className="absolute bottom-16 right-8 h-8 w-8 text-white/8 rotate-15" />
        <ChefHat className="absolute bottom-60 left-1/3 h-6 w-6 text-white/12 -rotate-45" />
        <Home className="absolute bottom-12 right-20 h-8 w-8 text-white/10 rotate-30" />
      </div>
      
      <Card className="w-full max-w-md shadow-2xl border-0 bg-white/95 backdrop-blur-sm relative z-10">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-0">
            <img
              src="/logo-rect.png"
              alt="Living Kitchen Logo"
              style={{ height: "80px", width: "auto", margin: "20px 0" }}
            />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
          <CardDescription>
            Sign in to access your admin dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="pt-4">
              <Button
                type="submit"
                className="w-full shadow-primary"
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
