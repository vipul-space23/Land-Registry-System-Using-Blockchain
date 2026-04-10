import { useState, useEffect } from 'react';
import { User, Loader2, AlertCircle, Mail, Phone, Users, Shield } from 'lucide-react';

const PageHeader = ({ icon: Icon, title, subtitle, count }) => (
  <div className="flex items-start justify-between mb-7">
    <div className="flex items-center gap-4">
      <div className="w-11 h-11 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-[#1E3A5F]" />
      </div>
      <div>
        <h1 className="text-xl font-black text-[#1E3A5F] tracking-tight">
          {title} {count !== undefined && <span className="text-slate-400 font-semibold text-base">({count})</span>}
        </h1>
        {subtitle && <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {count > 0 && (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
        <div className="w-2 h-2 bg-green-500 rounded-full" />
        <span className="text-xs font-bold text-green-700">{count} Verified</span>
      </div>
    )}
  </div>
);

const LoadingState = ({ text = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
    <Loader2 className="w-5 h-5 animate-spin text-[#1E3A5F]" />
    <span className="text-sm font-medium">{text}</span>
  </div>
);

const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center">
      <AlertCircle className="w-6 h-6 text-red-500" />
    </div>
    <p className="text-red-600 text-sm font-medium text-center max-w-xs">{message}</p>
    {onRetry && (
      <button onClick={onRetry} className="px-4 py-2 bg-red-50 border border-red-200 text-red-600 text-sm font-semibold rounded-xl hover:bg-red-100 transition-colors">
        Retry
      </button>
    )}
  </div>
);

const Th = ({ children, center }) => (
  <th className={`px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider ${center ? 'text-center' : 'text-left'}`}>
    {children}
  </th>
);

export default function VerifiedUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchVerifiedUsers(); }, []);

  const fetchVerifiedUsers = async () => {
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token not found');
      const response = await fetch('http://localhost:5000/api/verifier/verified-users', {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch verified users: ${response.status}`);
      }
      const result = await response.json();
      if (result.success) setUsers(result.data);
      else setError(result.message || 'Failed to fetch users');
    } catch (err) {
      setError(err.message || 'Failed to fetch verified users.');
    } finally { setLoading(false); }
  };

  if (loading) return <LoadingState text="Loading verified users…" />;
  if (error) return <ErrorState message={error} onRetry={fetchVerifiedUsers} />;

  return (
    <div>
      <PageHeader icon={Users} title="Verified Users" subtitle="Citizens who have completed full KYC verification" count={users.length} />

      {users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="w-14 h-14 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center">
            <User className="w-7 h-7 text-slate-400" />
          </div>
          <p className="text-slate-500 font-medium text-sm">No verified users found</p>
          <p className="text-slate-400 text-xs text-center max-w-xs">
            Verified buyers and land owners will appear here once they complete verification.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <Th>User</Th>
                  <Th>Contact</Th>
                  <Th>Wallet Address</Th>
                  <Th center>Status</Th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {users.map((user, index) => (
                  <tr key={user._id || index} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-50 border border-green-200 flex items-center justify-center flex-shrink-0 group-hover:border-green-300 transition-colors">
                          <span className="text-sm font-bold text-green-700">
                            {user.name?.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-800">{user.name || 'N/A'}</div>
                          <div className="text-xs text-slate-400 font-mono">
                            #{user._id ? user._id.slice(-8) : 'Unknown'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-sm text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          {user.email || 'N/A'}
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-slate-500">
                          <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          {user.phone || '—'}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-600 font-mono bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                        {user.walletAddress
                          ? `${user.walletAddress.slice(0, 8)}...${user.walletAddress.slice(-6)}`
                          : 'Not connected'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-full">
                        <Shield className="w-3 h-3" />
                        KYC Verified
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
