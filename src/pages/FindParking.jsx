import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import StarRating from "../component/StarRating";
import { getParkings } from "../services/allAPI";

/* eslint-disable react-hooks/set-state-in-effect */

const FindParking = () => {
  const isLoggedIn = Boolean(localStorage.getItem("spotSyncToken") && localStorage.getItem("spotSyncUser"));
  const [parkings, setParkings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [location, setLocation] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [parkingType, setParkingType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("");
  const [loginPromptParking, setLoginPromptParking] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError("");
    getParkings({ location, vehicleType, parkingType, maxPrice, sort })
      .then((response) => setParkings(response.data.parkings || []))
      .catch((err) => setError(err.response?.data?.message || "Unable to load parking locations"))
      .finally(() => setLoading(false));
  }, [location, vehicleType, parkingType, maxPrice, sort]);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-slate-50">
        <section className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-blue-600 font-semibold text-sm">PARKING DISCOVERY</p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">Find Your Parking Spot</h1>

          {!isLoggedIn && (
            <p className="mt-3 text-sm text-slate-600 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
              Browsing as a guest. Please login to view prices, slot counts, timings, feedback, and book parking.
            </p>
          )}

          <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-5 grid md:grid-cols-5 gap-4">
            <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Search area or location" className="border border-gray-200 rounded-xl px-4 py-3 text-sm md:col-span-2" />
            <select value={vehicleType} onChange={(event) => setVehicleType(event.target.value)} className="border border-gray-200 rounded-xl px-4 py-3 text-sm">
              <option value="">All vehicles</option><option value="Bike">Bike</option><option value="Car">Car</option><option value="Lorry">Lorry</option><option value="Transport">Transport</option><option value="Bus">Bus</option><option value="Traveller">Traveller</option><option value="Goods Vehicle">Goods Vehicle</option>
            </select>
            <select value={parkingType} onChange={(event) => setParkingType(event.target.value)} className="border border-gray-200 rounded-xl px-4 py-3 text-sm">
              <option value="">All types</option><option value="Covered">Covered</option><option value="Open">Open</option>
            </select>
            {isLoggedIn ? (
              <input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Maximum ₹/hour" className="border border-gray-200 rounded-xl px-4 py-3 text-sm" />
            ) : (
              <select value={sort} onChange={(event) => setSort(event.target.value)} className="border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white">
                <option value="">Recommended</option><option value="rating">Highest Rated</option>
              </select>
            )}
          </div>
          {isLoggedIn && (
            <div className="flex justify-end mt-4">
              <select value={sort} onChange={(event) => setSort(event.target.value)} className="border border-gray-200 rounded-lg px-4 py-2 text-sm bg-white">
                <option value="">Recommended</option><option value="priceLow">Price: Low to High</option><option value="priceHigh">Price: High to Low</option><option value="rating">Rating</option>
              </select>
            </div>
          )}
        </section>

        <section className="max-w-7xl mx-auto px-6 pb-12">
          {loading && <p className="text-slate-500">Loading parking locations...</p>}
          {!loading && error && <p className="text-red-600">{error}</p>}
          {!loading && !error && parkings.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-slate-500">
              No parking locations match your search.
            </div>
          )}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {parkings.map((parking) => (
              <div key={parking._id} className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{parking.name}</h2>
                  {/* 5-star average rating shown directly below parking name */}
                  <div className="mt-1.5">
                    <StarRating rating={parking.rating} count={parking.reviewCount} />
                  </div>
                  <p className="text-gray-500 text-sm mt-2">📍 {parking.location}</p>

                  {/* Show facilities only to logged-in users */}
                  {isLoggedIn && parking.facilities?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {parking.facilities.slice(0, 4).map((facility) => (
                        <span key={facility} className="bg-slate-100 text-slate-600 text-xs px-3 py-1.5 rounded-lg">
                          {facility}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Guest cards stay basic: no prices or slot counts */}
                <div className="flex items-center justify-between border-t border-gray-100 mt-5 pt-4">
                  {isLoggedIn ? (
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        ₹{parking.pricePerHour}
                        <span className="text-sm text-gray-500 font-normal">/hr</span>
                      </h3>
                      <p className="text-green-600 text-xs mt-1">{parking.availableSlots} slots available</p>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Login for details</span>
                  )}

                  {isLoggedIn ? (
                    <Link
                      to={`/parking/${parking._id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold"
                    >
                      View Details
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLoginPromptParking(parking)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold"
                    >
                      View Details
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Login popup for guests clicking View Details */}
      {loginPromptParking && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-sm w-full p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3">
              🔒
            </div>
            <h2 className="text-lg font-bold text-slate-900">Login Required</h2>
            <p className="text-sm text-slate-600 mt-2">
              Please login to view parking details
            </p>
            <div className="flex justify-center gap-3 mt-6">
              <Link
                to="/login"
                state={{ from: `/parking/${loginPromptParking._id}` }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                Login
              </Link>
              <button
                type="button"
                onClick={() => setLoginPromptParking(null)}
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default FindParking;
