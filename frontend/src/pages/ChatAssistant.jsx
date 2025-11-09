import { useState, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Navbar from '@/components/Navbar';
import { Bot, Send, Lightbulb, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function ChatAssistant() {
  const { token } = useContext(AuthContext);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm your FINQUEST AI assistant. Ask me anything about your spending, budgets, or financial advice!"
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API}/chat`, 
        { message: input },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const assistantMessage = { role: 'assistant', content: res.data.response };
      setMessages(prev => [...prev, assistantMessage]);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to get response');
      setLoading(false);
    }
  };

  const getInsights = async (period) => {
    setInsightsLoading(true);
    try {
      const res = await axios.post(`${API}/insights`,
        { period },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInsights(res.data);
      setInsightsLoading(false);
    } catch (error) {
      toast.error('Failed to generate insights');
      setInsightsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8" data-testid="chat-assistant-page">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Space Grotesk'}}>AI Assistant</h1>
          <p className="text-gray-600">Get personalized insights and financial advice</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Chat Section */}
          <div className="lg:col-span-2">
            <Card className="border-2 border-emerald-100 h-[600px] flex flex-col" data-testid="chat-card">
              <CardHeader className="border-b">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-400 rounded-full flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle>Chat with FINQUEST AI</CardTitle>
                    <CardDescription>Ask questions about your finances</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    data-testid={`chat-message-${idx}`}
                  >
                    <div 
                      className={`max-w-[80%] p-4 rounded-2xl ${
                        msg.role === 'user' 
                          ? 'bg-gradient-to-r from-emerald-500 to-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}
                      data-testid={`message-content-${idx}`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start" data-testid="loading-indicator">
                    <div className="bg-gray-100 text-gray-900 p-4 rounded-2xl">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
              <div className="border-t p-4">
                <form onSubmit={handleSend} className="flex gap-2">
                  <Input
                    data-testid="chat-input"
                    type="text"
                    placeholder="Ask about your spending..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={loading}
                    className="flex-1"
                  />
                  <Button 
                    data-testid="send-message-btn"
                    type="submit" 
                    disabled={loading || !input.trim()}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </form>
              </div>
            </Card>
          </div>

          {/* Insights Section */}
          <div className="space-y-6">
            <Card className="border-2 border-blue-100" data-testid="quick-insights-card">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Lightbulb className="w-6 h-6 text-blue-600" />
                  <CardTitle>Quick Insights</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  data-testid="weekly-insights-btn"
                  onClick={() => getInsights('week')} 
                  disabled={insightsLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Weekly Insights
                </Button>
                <Button 
                  data-testid="monthly-insights-btn"
                  onClick={() => getInsights('month')} 
                  disabled={insightsLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  Monthly Insights
                </Button>
              </CardContent>
            </Card>

            {insights && (
              <Card className="border-2 border-purple-100" data-testid="insights-result-card">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                    <CardTitle>AI Insights</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div data-testid="insights-text">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{insights.insights}</p>
                  </div>
                  
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Spending Summary</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Total Spent:</span>
                        <span className="font-semibold" data-testid="insights-total">₹{insights.total_spent.toFixed(2)}</span>
                      </div>
                      {Object.entries(insights.category_breakdown).map(([cat, amount]) => (
                        <div key={cat} className="flex justify-between text-sm" data-testid={`insights-category-${cat}`}>
                          <span>{cat}:</span>
                          <span className="font-semibold">₹{amount.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Suggested Questions */}
            <Card className="border-2 border-emerald-100" data-testid="suggested-questions-card">
              <CardHeader>
                <CardTitle className="text-lg">Try Asking</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  data-testid="suggestion-1"
                  variant="outline" 
                  className="w-full text-left justify-start h-auto py-3 px-4"
                  onClick={() => setInput("How much did I spend on food this month?")}
                >
                  How much did I spend on food this month?
                </Button>
                <Button 
                  data-testid="suggestion-2"
                  variant="outline" 
                  className="w-full text-left justify-start h-auto py-3 px-4"
                  onClick={() => setInput("What are my top 3 expense categories?")}
                >
                  What are my top 3 expense categories?
                </Button>
                <Button 
                  data-testid="suggestion-3"
                  variant="outline" 
                  className="w-full text-left justify-start h-auto py-3 px-4"
                  onClick={() => setInput("Give me tips to save more money")}
                >
                  Give me tips to save more money
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}