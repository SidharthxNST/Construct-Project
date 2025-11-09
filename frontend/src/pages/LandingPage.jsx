import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import axios from 'axios';
import { API, AuthContext } from '@/App';
import { useContext } from 'react';
import { toast } from 'sonner';
import { Sparkles, TrendingDown, Gift, Bot, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  const { login } = useContext(AuthContext);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    monthly_limit: 10000
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const res = await axios.post(`${API}${endpoint}`, formData);
      login(res.data.token, res.data.user);
      toast.success(authMode === 'login' ? 'Welcome back!' : 'Account created successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'An error occurred');
    }
  };

  if (showAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-blue-50 p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-emerald-600 mb-2" style={{fontFamily: 'Space Grotesk'}}>FINQUEST</h1>
            <p className="text-gray-600">Smart expense tracking for students</p>
          </div>
          
          <Card className="border-2 border-emerald-100 shadow-xl">
            <CardHeader>
              <Tabs value={authMode} onValueChange={setAuthMode}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login" data-testid="login-tab">Login</TabsTrigger>
                  <TabsTrigger value="register" data-testid="register-tab">Sign Up</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4" data-testid="auth-form">
                {authMode === 'register' && (
                  <div>
                    <label className="text-sm font-medium">Name</label>
                    <Input
                      data-testid="name-input"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required={authMode === 'register'}
                      className="mt-1"
                    />
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    data-testid="email-input"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Password</label>
                  <Input
                    data-testid="password-input"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required
                    className="mt-1"
                  />
                </div>
                {authMode === 'register' && (
                  <div>
                    <label className="text-sm font-medium">Monthly Budget Limit (₹)</label>
                    <Input
                      data-testid="budget-input"
                      type="number"
                      value={formData.monthly_limit}
                      onChange={(e) => setFormData({...formData, monthly_limit: parseFloat(e.target.value)})}
                      className="mt-1"
                    />
                  </div>
                )}
                <Button data-testid="auth-submit-btn" type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">
                  {authMode === 'login' ? 'Login' : 'Create Account'}
                </Button>
              </form>
              <Button 
                data-testid="back-to-home-btn"
                variant="ghost" 
                className="w-full mt-4" 
                onClick={() => setShowAuth(false)}
              >
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-emerald-400 to-blue-400 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:py-32">
          <div className="text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Expense Management</span>
            </div>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight" style={{fontFamily: 'Space Grotesk'}} data-testid="hero-title">
              FINQUEST
            </h1>
            
            <p className="text-xl sm:text-2xl text-emerald-50 max-w-3xl mx-auto">
              Track your spending smartly. Stay within budget. Earn rewards for saving.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                data-testid="get-started-btn"
                size="lg" 
                className="bg-white text-emerald-600 hover:bg-emerald-50 px-8 py-6 text-lg rounded-full shadow-xl"
                onClick={() => setShowAuth(true)}
              >
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4" style={{fontFamily: 'Space Grotesk'}}>Powerful Features</h2>
          <p className="text-lg text-gray-600">Everything you need to manage your finances effectively</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-2 hover:border-emerald-200 hover:shadow-xl transition-all" data-testid="feature-card-tracking">
            <CardHeader>
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                <TrendingDown className="w-6 h-6 text-emerald-600" />
              </div>
              <CardTitle className="text-xl">Smart Tracking</CardTitle>
              <CardDescription>
                Log every transaction with UPI-style entries. Track where every rupee goes.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-blue-200 hover:shadow-xl transition-all" data-testid="feature-card-rewards">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Gift className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-xl">Earn Credits</CardTitle>
              <CardDescription>
                Stay under budget and earn credits as rewards. The more you save, the more you earn!
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 hover:border-purple-200 hover:shadow-xl transition-all" data-testid="feature-card-ai">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Bot className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle className="text-xl">AI Insights</CardTitle>
              <CardDescription>
                Get personalized spending insights and budget recommendations from AI.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-gradient-to-br from-emerald-50 to-blue-50 py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4" style={{fontFamily: 'Space Grotesk'}}>How It Works</h2>
            <p className="text-lg text-gray-600">Simple steps to better financial management</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center" data-testid="step-1">
              <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">Set Your Budget</h3>
              <p className="text-gray-600">Define your monthly spending limit based on your income and goals.</p>
            </div>

            <div className="text-center" data-testid="step-2">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">Track Expenses</h3>
              <p className="text-gray-600">Log every transaction easily - just like making a UPI payment.</p>
            </div>

            <div className="text-center" data-testid="step-3">
              <div className="w-16 h-16 bg-purple-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Earn Rewards</h3>
              <p className="text-gray-600">Stay under budget and automatically earn credits as rewards!</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="bg-gradient-to-r from-emerald-500 to-blue-500 rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{fontFamily: 'Space Grotesk'}}>Ready to Take Control?</h2>
          <p className="text-xl mb-8 text-emerald-50">Join FINQUEST today and start your journey to smarter spending.</p>
          <Button 
            data-testid="cta-get-started-btn"
            size="lg" 
            className="bg-white text-emerald-600 hover:bg-emerald-50 px-8 py-6 text-lg rounded-full shadow-xl"
            onClick={() => setShowAuth(true)}
          >
            Get Started Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-2" style={{fontFamily: 'Space Grotesk'}}>FINQUEST</h3>
          <p className="text-gray-400">Smart expense tracking for students</p>
          <p className="text-gray-500 text-sm mt-4">© 2025 FINQUEST. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}