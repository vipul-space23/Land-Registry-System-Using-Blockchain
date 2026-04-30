import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Loader2, AlertCircle, Home, Search, ExternalLink, FileText, Printer, X } from 'lucide-react';

const Th = ({ children, center }) => (
  <th className={`px-5 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider ${center ? 'text-center' : 'text-left'}`}>
    {children}
  </th>
);

const PropertyRow = ({ property, onViewDeed }) => (
  <tr className="hover:bg-slate-50 transition-colors group">
    <td className="px-5 py-4">
      <div className="text-sm font-bold text-[#1E3A5F]">{property.propertyId}</div>
      <div className="text-xs text-slate-400 font-mono">{property.surveyNumber}</div>
    </td>
    <td className="px-5 py-4">
      <div className="text-sm font-semibold text-slate-800">{property.ownerName}</div>
      <div className="text-xs text-slate-400 font-mono" title={property.ownerWalletAddress}>
        {`${property.ownerWalletAddress.substring(0, 8)}...${property.ownerWalletAddress.slice(-6)}`}
      </div>
    </td>
    <td className="px-5 py-4">
      <div className="text-sm text-slate-600">
        {property.propertyAddress}, <span className="font-medium">{property.district}</span>
      </div>
    </td>
    <td className="px-5 py-4 text-center">
      <span className="text-sm font-medium text-slate-600">{property.area} <span className="text-slate-400 text-xs">sq ft</span></span>
    </td>
    <td className="px-5 py-4 text-center">
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-full">
        <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
        Registered
      </span>
    </td>
    <td className="px-5 py-4 text-center">
      <a
        href={`https://sepolia.etherscan.io/tx/${property.transactionHash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:text-[#1E3A5F] text-xs font-semibold hover:underline transition-colors"
      >
        View Tx <ExternalLink className="w-3 h-3" />
      </a>
    </td>
    <td className="px-5 py-4 text-center">
      {property.generatedMotherDeed ? (
        <button
          onClick={() => onViewDeed(property.generatedMotherDeed)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1E3A5F] text-white hover:bg-[#1D4ED8] text-[10px] font-black rounded-lg uppercase tracking-widest transition-all"
        >
          View Doc
        </button>
      ) : (
        <span className="text-xs text-slate-400 font-medium">—</span>
      )}
    </td>
  </tr>
);

export default function RegisteredPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeed, setSelectedDeed] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchProperties = async () => {
      if (!user?.token) { setError('You are not authorized to view this page.'); setLoading(false); return; }
      try {
        const response = await fetch('http://localhost:5000/api/properties/all', {
          method: 'GET',
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch properties.');
        }
        const data = await response.json();
        setProperties(data);
        setFilteredProperties(data);
      } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    };
    fetchProperties();
  }, [user]);

  useEffect(() => {
    const results = properties.filter(
      (prop) =>
        prop.propertyId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prop.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prop.propertyAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prop.ownerWalletAddress.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProperties(results);
  }, [searchTerm, properties]);

  if (loading) return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
      <Loader2 className="w-5 h-5 animate-spin text-[#1E3A5F]" />
      <span className="text-sm font-medium">Loading registered properties…</span>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-xl flex items-center justify-center">
        <AlertCircle className="w-6 h-6 text-red-500" />
      </div>
      <p className="text-red-600 text-sm font-semibold">{error}</p>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5 text-[#1E3A5F]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#1E3A5F] tracking-tight">
              Registered Properties
              <span className="text-slate-400 font-semibold text-base ml-2">({filteredProperties.length})</span>
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">All properties registered on the blockchain</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by ID, owner, address…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] transition-all bg-white w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {filteredProperties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-14 h-14 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center">
                <Home className="w-7 h-7 text-slate-400" />
              </div>
              <p className="text-slate-500 text-sm font-medium">No properties found</p>
              {searchTerm && <p className="text-slate-400 text-xs">Try a different search term</p>}
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <Th>Property Details</Th>
                  <Th>Owner</Th>
                  <Th>Address</Th>
                  <Th center>Area</Th>
                  <Th center>Status</Th>
                  <Th center>Transaction</Th>
                  <Th center>AI Deed</Th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {filteredProperties.map((property) => (
                  <PropertyRow key={property._id} property={property} onViewDeed={setSelectedDeed} />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* AI Deed Modal */}
      {selectedDeed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-lg font-black text-[#1E3A5F] flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Mother Deed Document
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const printWindow = window.open('', '_blank');
                    printWindow.document.write('<html><head><title>Mother Deed</title></head><body style="padding:20px; font-family:sans-serif; line-height:1.6; white-space:pre-wrap;">' + selectedDeed + '</body></html>');
                    printWindow.document.close();
                    printWindow.print();
                  }}
                  className="p-2 text-slate-500 hover:text-[#1E3A5F] hover:bg-slate-200 rounded-xl transition-colors"
                  title="Print to PDF"
                >
                  <Printer className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setSelectedDeed(null)}
                  className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto whitespace-pre-wrap text-sm text-slate-700 font-medium leading-relaxed bg-white">
              {selectedDeed}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
