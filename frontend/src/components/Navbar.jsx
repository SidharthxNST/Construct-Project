import { useContext } from 'react';
import { AuthContext } from '@/App';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, CreditCard, Wallet, Gift, Bot, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b-2 border-emerald-100 shadow-sm" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <h1 
              className="text-2xl font-bold text-emerald-600 cursor-pointer" 
              style={{fontFamily: 'Space Grotesk'}}
              onClick={() => navigate('/dashboard')}
              data-testid="logo"
            >
              FINQUEST
            </h1>
            
            <div className="hidden md:flex gap-1">
              <Button
                data-testid="nav-dashboard"
                variant={isActive('/dashboard') ? 'default' : 'ghost'}
                onClick={() => navigate('/dashboard')}
                className={isActive('/dashboard') ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
              >
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
              <Button
                data-testid="nav-transactions"
                variant={isActive('/transactions') ? 'default' : 'ghost'}
                onClick={() => navigate('/transactions')}
                className={isActive('/transactions') ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Transactions
              </Button>
              <Button
                data-testid="nav-budget"
                variant={isActive('/budget') ? 'default' : 'ghost'}
                onClick={() => navigate('/budget')}
                className={isActive('/budget') ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
              >
                <Wallet className="w-4 h-4 mr-2" />
                Budget
              </Button>
              <Button
                data-testid="nav-credits"
                variant={isActive('/credits') ? 'default' : 'ghost'}
                onClick={() => navigate('/credits')}
                className={isActive('/credits') ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
              >
                <Gift className="w-4 h-4 mr-2" />
                Credits
              </Button>
              <Button
                data-testid="nav-chat"
                variant={isActive('/chat') ? 'default' : 'ghost'}
                onClick={() => navigate('/chat')}
                className={isActive('/chat') ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
              >
                <Bot className="w-4 h-4 mr-2" />
                AI Chat
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600" data-testid="user-name">Hi, {user?.name}</span>
            <Button 
              data-testid="logout-btn"
              variant="outline" 
              size="sm"
              onClick={handleLogout}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}