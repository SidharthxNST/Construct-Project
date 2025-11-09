import { useState, useEffect, useContext } from 'react';
import { AuthContext, API } from '@/App';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Navbar from '@/components/Navbar';
import { Plus, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Education', 'Bills', 'Healthcare', 'Other'];
const PAYMENT_METHODS = ['Google Pay', 'PhonePe', 'Paytm', 'Cash', 'Card'];

export default function Transactions() {
  const { token } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    merchant: '',
    payment_method: 'Google Pay',
    location: '',
    notes: ''
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API}/transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransactions(res.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load transactions');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/transactions`, {
        ...formData,
        amount: parseFloat(formData.amount)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Transaction added successfully!');
      setOpen(false);
      setFormData({
        amount: '',
        category: 'Food',
        merchant: '',
        payment_method: 'Google Pay',
        location: '',
        notes: ''
      });
      fetchTransactions();
    } catch (error) {
      toast.error('Failed to add transaction');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/transactions/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Transaction deleted');
      fetchTransactions();
    } catch (error) {
      toast.error('Failed to delete transaction');
    }
  };

  const filteredTransactions = transactions.filter(t => 
    t.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8" data-testid="transactions-page">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2" style={{fontFamily: 'Space Grotesk'}}>Transactions</h1>
            <p className="text-gray-600">Track all your expenses in one place</p>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-transaction-dialog-btn" className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="mr-2 w-5 h-5" />
                Add Transaction
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md" data-testid="add-transaction-dialog">
              <DialogHeader>
                <DialogTitle>Add New Transaction</DialogTitle>
                <DialogDescription>Record your expense details</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Amount (₹)</label>
                  <Input
                    data-testid="amount-input"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Merchant/Store</label>
                  <Input
                    data-testid="merchant-input"
                    type="text"
                    value={formData.merchant}
                    onChange={(e) => setFormData({...formData, merchant: e.target.value})}
                    required
                    className="mt-1"
                    placeholder="e.g., Swiggy, Amazon"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                    <SelectTrigger data-testid="category-select" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat} data-testid={`category-option-${cat}`}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Payment Method</label>
                  <Select value={formData.payment_method} onValueChange={(val) => setFormData({...formData, payment_method: val})}>
                    <SelectTrigger data-testid="payment-method-select" className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_METHODS.map(method => (
                        <SelectItem key={method} value={method} data-testid={`payment-method-option-${method}`}>{method}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Location (Optional)</label>
                  <Input
                    data-testid="location-input"
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="mt-1"
                    placeholder="e.g., College Canteen"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Notes (Optional)</label>
                  <Input
                    data-testid="notes-input"
                    type="text"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="mt-1"
                    placeholder="Any additional notes"
                  />
                </div>
                <Button data-testid="submit-transaction-btn" type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">
                  Add Transaction
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <Card className="mb-6 border-2 border-emerald-100">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                data-testid="search-input"
                type="text"
                placeholder="Search by merchant or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Transactions List */}
        <Card className="border-2 border-blue-100">
          <CardHeader>
            <CardTitle>All Transactions</CardTitle>
            <CardDescription>View and manage your expense history</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center py-8 text-gray-500">Loading...</p>
            ) : filteredTransactions.length > 0 ? (
              <div className="space-y-4">
                {filteredTransactions.map((txn, idx) => (
                  <div 
                    key={txn.id} 
                    className="flex justify-between items-center p-4 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg hover:shadow-md transition-shadow"
                    data-testid={`transaction-row-${idx}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-blue-400 flex items-center justify-center text-white font-bold text-lg">
                        {txn.category.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900" data-testid={`txn-merchant-${idx}`}>{txn.merchant}</p>
                        <p className="text-sm text-gray-600" data-testid={`txn-category-${idx}`}>{txn.category} • {txn.payment_method}</p>
                        <p className="text-xs text-gray-500" data-testid={`txn-date-${idx}`}>
                          {new Date(txn.date).toLocaleDateString()} at {new Date(txn.date).toLocaleTimeString()}
                        </p>
                        {txn.location && <p className="text-xs text-gray-500" data-testid={`txn-location-${idx}`}>📍 {txn.location}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xl font-bold text-gray-900" data-testid={`txn-amount-${idx}`}>₹{txn.amount.toFixed(2)}</span>
                      <Button 
                        data-testid={`delete-txn-btn-${idx}`}
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDelete(txn.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12" data-testid="no-transactions">
                <p className="text-gray-500 mb-4">No transactions found</p>
                <Button data-testid="add-first-transaction-btn" onClick={() => setOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                  Add Your First Transaction
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}