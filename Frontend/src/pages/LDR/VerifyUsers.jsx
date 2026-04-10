import { useState, useEffect } from 'react';
import { User, Mail, Phone, Loader2, AlertCircle, UserCheck } from 'lucide-react';

// ── Shared UI primitives ─────────────────────────────────────────────────────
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
  </div>
);

const StatusDot = ({ color }) => (
  <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: color }} />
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

const EmptyState = ({ icon: Icon, text, subtext }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="w-14 h-14 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center">
      <Icon className="w-7 h-7 text-slate-400" />
    </div>
    <p className="text-slate-500 font-medium text-sm">{text}</p>
    {subtext && <p className="text-slate-400 text-xs text-center max-w-xs">{subtext}</p>}
  </div>
);

// ── Table Primitives ─────────────────────────────────────────────────────────
const Th = ({ children, center }) => (
  <th className={`px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider ${center ? 'text-center' : 'text-left'}`}>
    {children}
  </th>
);

export default function VerifyUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication token missing');
      const res = await fetch('http://localhost:5000/api/verifier/pending-users', {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok) setUsers(data.data);
      else throw new Error(data.message || 'Failed to fetch users');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleVerify = async (userId, verified) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/verifier/users/${userId}/status`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified })
      });
      const data = await res.json();
      if (res.ok) setUsers(users.filter(u => u._id !== userId));
      alert(data.message);
    } catch (err) { alert(err.message); }
  };

  if (loading) return <LoadingState text="Loading pending verifications…" />;
  if (error) return <ErrorState message={error} onRetry={fetchUsers} />;

  return (
    <div>
      <PageHeader icon={UserCheck} title="Verify Users" subtitle="Review and approve pending KYC verification requests" count={users.length} />

      {users.length === 0 ? (
        <EmptyState icon={User} text="No unverified users found" subtext="All user verification requests have been processed." />
      ) : (
        <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <Th>User</Th>
                  <Th>Contact</Th>
                  <Th>Aadhaar</Th>
                  <Th center>Action</Th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {users.map(user => (
                  <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-[#1E3A5F]">{user.name?.charAt(0) || '?'}</span>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-800">{user.name || 'N/A'}</div>
                          <div className="text-xs text-slate-400 font-mono">#{user._id.slice(-8)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-sm text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          {user.email}
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-slate-500">
                          <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          {user.phone || '—'}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {user.aadhaarDocumentPath ? (
                        <a
                          href={`http://localhost:5000/api/verifier/users/${user._id}/aadhaar`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:text-[#1E3A5F] text-sm font-semibold hover:underline transition-colors"
                        >
                          View Document ↗
                        </a>
                      ) : (
                        <span className="text-slate-400 text-sm italic">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleVerify(user._id, true)}
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                        >
                          ✓ Approve
                        </button>
                        <button
                          onClick={() => handleVerify(user._id, false)}
                          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold rounded-xl transition-colors"
                        >
                          ✕ Reject
                        </button>
                      </div>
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