import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import Navbar from '@/components/Navbar';
import { Gift, Star, Trophy, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export default function Credits() {
  const { token, user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load credits data');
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

  const savingsAmount = stats.monthly_limit - stats.total_spent;
  const savingsPercentage = (savingsAmount / stats.monthly_limit) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-8" data-testid="credits-page">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Space Grotesk'}}>Rewards & Credits</h1>
          <p className="text-gray-600">Earn credits by staying within your budget</p>
        </div>

        {/* Credits Balance */}
        <Card className="mb-8 border-2 border-emerald-100 bg-gradient-to-br from-emerald-500 to-blue-500 text-white" data-testid="credits-balance-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white text-2xl">Your Credits Balance</CardTitle>
                <CardDescription className="text-emerald-50">Total rewards earned</CardDescription>
              </div>
              <Gift className="w-12 h-12 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-6xl font-bold mb-2" data-testid="credits-balance">
              ₹{stats.credits_earned.toFixed(2)}
            </div>
            <p className="text-emerald-50">Keep saving to earn more!</p>
          </CardContent>
        </Card>

        {/* Savings This Month */}
        <Card className="mb-8 border-2 border-blue-100" data-testid="savings-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle>Savings This Month</CardTitle>
                <CardDescription>Money saved from your monthly budget</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium">Budget Limit:</span>
              <span className="text-lg font-semibold" data-testid="budget-limit">₹{stats.monthly_limit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium">Total Spent:</span>
              <span className="text-lg font-semibold" data-testid="total-spent">₹{stats.total_spent.toFixed(2)}</span>
            </div>
            <div className="h-px bg-gray-200"></div>
            <div className="flex justify-between items-center">
              <span className="text-xl font-semibold text-emerald-600">Saved:</span>
              <span className="text-2xl font-bold text-emerald-600" data-testid="savings-amount">
                ₹{savingsAmount > 0 ? savingsAmount.toFixed(2) : '0.00'}
              </span>
            </div>
            {savingsAmount > 0 && (
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-600">Savings Progress</span>
                  <span className="text-sm font-medium text-gray-900" data-testid="savings-percentage">{savingsPercentage.toFixed(1)}%</span>
                </div>
                <Progress value={savingsPercentage} className="h-3" data-testid="savings-progress" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* How Credits Work */}
        <Card className="mb-8 border-2 border-purple-100" data-testid="how-credits-work-card">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <CardTitle>How Credits Work</CardTitle>
                <CardDescription>Understanding the rewards system</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-gray-700">
              <div className="flex gap-4" data-testid="credit-info-1">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="font-bold text-emerald-600">1</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Set Your Budget</h4>
                  <p className="text-sm">Define a monthly spending limit that suits your financial situation.</p>
                </div>
              </div>
              
              <div className="flex gap-4" data-testid="credit-info-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="font-bold text-blue-600">2</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Track Your Spending</h4>
                  <p className="text-sm">Log all your transactions throughout the month using FINQUEST.</p>
                </div>
              </div>
              
              <div className="flex gap-4" data-testid="credit-info-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="font-bold text-purple-600">3</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Earn Credits</h4>
                  <p className="text-sm">For every rupee you save below your budget, you earn 1% as credits!</p>
                </div>
              </div>
              
              <div className="flex gap-4" data-testid="credit-info-4">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="font-bold text-orange-600">4</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Keep Growing</h4>
                  <p className="text-sm">Credits accumulate over time. The more you save, the more you earn!</p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg border-2 border-emerald-100">
              <h4 className="font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Example
              </h4>
              <p className="text-sm text-gray-700">
                If your budget is ₹10,000 and you spend ₹7,500, you save ₹2,500. 
                You'll earn <span className="font-semibold text-emerald-600">₹25 in credits</span> (1% of savings)!
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Motivation */}
        {savingsAmount > 0 ? (
          <Card className="border-2 border-emerald-100 bg-gradient-to-r from-emerald-50 to-blue-50" data-testid="motivation-card-positive">
            <CardContent className="py-8 text-center">
              <Trophy className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Excellent Work!</h3>
              <p className="text-gray-700">
                You're doing great by staying within your budget. Keep up the good work and watch your credits grow!
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-2 border-orange-100 bg-gradient-to-r from-orange-50 to-yellow-50" data-testid="motivation-card-encourage">
            <CardContent className="py-8 text-center">
              <Sparkles className="w-16 h-16 text-orange-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">You Can Do This!</h3>
              <p className="text-gray-700">
                Try to stay within your budget next month to start earning credits. Small changes can make a big difference!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}