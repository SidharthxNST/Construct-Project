import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Wallet, TrendingUp, CreditCard, Gift, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const { token, user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get(`${API}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load dashboard');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-xl font-semibold text-emerald-600">Loading...</div>
        </div>
      </div>
    );
  }

  const spentPercentage = (stats.total_spent / stats.monthly_limit) * 100;
  const remainingBudget = stats.monthly_limit - stats.total_spent;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8" data-testid="dashboard-container">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Space Grotesk'}} data-testid="welcome-message">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600">Here's your financial overview for this month</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border-2 border-emerald-100 hover:shadow-lg transition-shadow" data-testid="total-spent-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Spent</CardTitle>
              <Wallet className="w-5 h-5 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900" data-testid="total-spent-amount">₹{stats.total_spent.toFixed(2)}</div>
              <p className="text-sm text-gray-500 mt-1">This month</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-100 hover:shadow-lg transition-shadow" data-testid="budget-limit-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Monthly Limit</CardTitle>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900" data-testid="monthly-limit-amount">₹{stats.monthly_limit.toFixed(2)}</div>
              <p className="text-sm text-gray-500 mt-1">Budget set</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-100 hover:shadow-lg transition-shadow" data-testid="credits-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Credits Earned</CardTitle>
              <Gift className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900" data-testid="credits-amount">₹{stats.credits_earned.toFixed(2)}</div>
              <p className="text-sm text-gray-500 mt-1">Rewards</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-orange-100 hover:shadow-lg transition-shadow" data-testid="transactions-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Transactions</CardTitle>
              <CreditCard className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900" data-testid="transactions-count">{stats.transactions_count}</div>
              <p className="text-sm text-gray-500 mt-1">Total entries</p>
            </CardContent>
          </Card>
        </div>

        {/* Budget Progress */}
        <Card className="mb-8 border-2 border-emerald-100" data-testid="budget-progress-card">
          <CardHeader>
            <CardTitle>Budget Progress</CardTitle>
            <CardDescription>Track your spending against your monthly limit</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium" data-testid="spent-label">Spent: ₹{stats.total_spent.toFixed(2)}</span>
                <span className="text-sm font-medium" data-testid="remaining-label">Remaining: ₹{remainingBudget.toFixed(2)}</span>
              </div>
              <Progress value={spentPercentage} className="h-3" data-testid="budget-progress-bar" />
              <div className="text-center mt-2">
                <span className="text-sm text-gray-600" data-testid="percentage-label">{spentPercentage.toFixed(1)}% of budget used</span>
              </div>
            </div>
            {spentPercentage > 80 && (
              <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded" data-testid="budget-warning">
                <p className="text-sm text-orange-700">
                  <strong>Warning:</strong> You've used {spentPercentage.toFixed(1)}% of your monthly budget.
                </p>
              </div>
            )}
            {spentPercentage <= 80 && remainingBudget > 0 && (
              <div className="bg-emerald-50 border-l-4 border-emerald-400 p-4 rounded" data-testid="budget-good">
                <p className="text-sm text-emerald-700">
                  <strong>Great job!</strong> You're managing your budget well. Keep it up!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Top Categories */}
          <Card className="border-2 border-blue-100" data-testid="top-categories-card">
            <CardHeader>
              <CardTitle>Top Spending Categories</CardTitle>
              <CardDescription>Your biggest expenses this month</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.top_categories.length > 0 ? (
                <div className="space-y-4">
                  {stats.top_categories.map((cat, idx) => (
                    <div key={idx} className="flex justify-between items-center" data-testid={`category-item-${idx}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-100 to-blue-100 flex items-center justify-center font-semibold text-emerald-700">
                          {cat.category.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium" data-testid={`category-name-${idx}`}>{cat.category}</span>
                      </div>
                      <span className="font-semibold text-gray-900" data-testid={`category-amount-${idx}`}>₹{cat.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8" data-testid="no-categories">No spending data yet</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card className="border-2 border-purple-100" data-testid="recent-transactions-card">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Your latest expenses</CardDescription>
                </div>
                <Button 
                  data-testid="view-all-transactions-btn"
                  variant="ghost" 
                  size="sm"
                  onClick={() => navigate('/transactions')}
                >
                  View All <ArrowRight className="ml-1 w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {stats.recent_transactions.length > 0 ? (
                <div className="space-y-4">
                  {stats.recent_transactions.map((txn, idx) => (
                    <div key={txn.id} className="flex justify-between items-center" data-testid={`transaction-item-${idx}`}>
                      <div>
                        <p className="font-medium" data-testid={`transaction-merchant-${idx}`}>{txn.merchant}</p>
                        <p className="text-sm text-gray-500" data-testid={`transaction-category-${idx}`}>{txn.category}</p>
                      </div>
                      <span className="font-semibold text-gray-900" data-testid={`transaction-amount-${idx}`}>₹{txn.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8" data-testid="no-transactions">No transactions yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <Button 
            data-testid="add-transaction-btn"
            className="h-20 text-lg bg-emerald-600 hover:bg-emerald-700"
            onClick={() => navigate('/transactions')}
          >
            Add Transaction
          </Button>
          <Button 
            data-testid="view-insights-btn"
            className="h-20 text-lg bg-blue-600 hover:bg-blue-700"
            onClick={() => navigate('/chat')}
          >
            Get AI Insights
          </Button>
          <Button 
            data-testid="manage-budget-btn"
            className="h-20 text-lg bg-purple-600 hover:bg-purple-700"
            onClick={() => navigate('/budget')}
          >
            Manage Budget
          </Button>
        </div>
      </div>
    </div>
  );
}