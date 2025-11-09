import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Navbar from '@/components/Navbar';
import { Settings, TrendingUp, Target } from 'lucide-react';
import { toast } from 'sonner';

export default function Budget() {
  const { token, user } = useContext(AuthContext);
  const [monthlyLimit, setMonthlyLimit] = useState(user?.monthly_limit || 10000);
  const [loading, setLoading] = useState(false);

  const handleUpdateLimit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`${API}/budgets/monthly-limit?limit=${monthlyLimit}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Monthly budget limit updated!');
      setLoading(false);
    } catch (error) {
      toast.error('Failed to update budget limit');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-8" data-testid="budget-page">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Space Grotesk'}}>Budget Settings</h1>
          <p className="text-gray-600">Manage your spending limits and financial goals</p>
        </div>

        {/* Current Budget Overview */}
        <Card className="mb-8 border-2 border-emerald-100" data-testid="budget-overview-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <CardTitle>Current Monthly Budget</CardTitle>
                <CardDescription>Your spending limit for this month</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold text-emerald-600 mb-4" data-testid="current-budget-display">
              ₹{user?.monthly_limit?.toFixed(2) || '0.00'}
            </div>
            <p className="text-gray-600">Staying within this limit will help you earn more credits!</p>
          </CardContent>
        </Card>

        {/* Update Budget Form */}
        <Card className="mb-8 border-2 border-blue-100" data-testid="update-budget-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle>Update Monthly Limit</CardTitle>
                <CardDescription>Set a new budget limit based on your financial goals</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateLimit} className="space-y-6">
              <div>
                <label className="text-sm font-medium mb-2 block">New Monthly Budget (₹)</label>
                <Input
                  data-testid="budget-input"
                  type="number"
                  step="0.01"
                  value={monthlyLimit}
                  onChange={(e) => setMonthlyLimit(parseFloat(e.target.value))}
                  required
                  className="text-2xl font-semibold h-16"
                />
              </div>
              
              <div className="bg-gradient-to-r from-emerald-50 to-blue-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  Budget Tips
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>• Set realistic limits based on your income and expenses</li>
                  <li>• Review and adjust your budget monthly</li>
                  <li>• Staying under budget earns you credits as rewards</li>
                  <li>• Consider allocating 50% for needs, 30% for wants, and 20% for savings</li>
                </ul>
              </div>

              <Button 
                data-testid="update-budget-btn"
                type="submit" 
                className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Budget Limit'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Budget Strategies */}
        <Card className="border-2 border-purple-100" data-testid="budget-strategies-card">
          <CardHeader>
            <CardTitle>Smart Budgeting Strategies</CardTitle>
            <CardDescription>Tips to help you manage your finances better</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 rounded-lg" data-testid="strategy-1">
                <h4 className="font-semibold text-emerald-900 mb-2">1. Track Every Expense</h4>
                <p className="text-sm text-emerald-700">Log all transactions, no matter how small. This gives you complete visibility into your spending habits.</p>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg" data-testid="strategy-2">
                <h4 className="font-semibold text-blue-900 mb-2">2. Set Category Limits</h4>
                <p className="text-sm text-blue-700">Allocate specific amounts for food, entertainment, transport, etc. This helps prevent overspending in any area.</p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg" data-testid="strategy-3">
                <h4 className="font-semibold text-purple-900 mb-2">3. Review Weekly</h4>
                <p className="text-sm text-purple-700">Check your spending every week. Early awareness helps you make adjustments before it's too late.</p>
              </div>
              
              <div className="p-4 bg-orange-50 rounded-lg" data-testid="strategy-4">
                <h4 className="font-semibold text-orange-900 mb-2">4. Build an Emergency Fund</h4>
                <p className="text-sm text-orange-700">Try to save at least 10% of your income for unexpected expenses. This prevents budget disruptions.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}