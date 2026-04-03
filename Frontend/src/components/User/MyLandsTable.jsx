// src/components/User/MyLandsTable.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";

export default function MyLandsTable() {
  const { isAuthenticated } = useAuth();
  const [myLands, setMyLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [priceInputs, setPriceInputs] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchMyLands = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/properties/my-properties",
          { credentials: "include" }
        );
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to fetch your lands");
        }
        const data = await response.json();
        setMyLands(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyLands();
  }, [isAuthenticated]);

  const handleListForSale = async (landId, price) => {
    if (!price) {
      setError("Price is required.");
      return;
    }
    // Your existing logic to list land for sale
    console.log("Listing land", landId, "for sale at price", price);
  };

  const formatAddress = (land) =>
    land.address?.street ? `${land.address.street}, ${land.address.city}` : land.propertyAddress;

  if (loading) return <div className="text-center py-8">Loading your lands...</div>;
  if (!isAuthenticated) return <div className="text-center py-8">Please log in to view your lands.</div>;
  if (myLands.length === 0 && !error) return <div className="text-center py-8">You have not registered any lands yet.</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Lands</h1>
      {error && <div className="text-red-600 mb-4">{error}</div>}
      <table className="min-w-full divide-y divide-gray-200 shadow-md rounded-lg">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {myLands.map((land) => (
            <tr key={land._id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{land.propertyId}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatAddress(land)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{land.status.replace(/_/g, " ")}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {land.status === "verified" ? (
                  <input
                    type="number"
                    className="border rounded px-2 py-1 w-24"
                    placeholder="Price"
                    value={priceInputs[land._id] || ""}
                    onChange={(e) =>
                      setPriceInputs((prev) => ({ ...prev, [land._id]: e.target.value }))
                    }
                  />
                ) : (
                  `${land.price || "-"} ETH`
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button className="text-blue-600 hover:text-blue-900 mr-2">View</button>
                {land.status === "verified" && (
                  <button
                    onClick={() => handleListForSale(land._id, priceInputs[land._id])}
                    className="text-green-600 hover:text-green-900"
                  >
                    Mark for Sale
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
