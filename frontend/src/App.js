import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import 'leaflet/dist/leaflet.css';
import { Building2, Map as MapIcon, Wallet, BrainCircuit, MapPin, BarChart3, Search, SlidersHorizontal } from 'lucide-react';

function MapFlyTo({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom, { animate: true, duration: 1.5 });
    }
  }, [center, zoom, map]);
  return null;
}

function App() {
  const [outlets, setOutlets] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [selectedOutlet, setSelectedOutlet] = useState(null);
  const [aiExplanation, setAiExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [locationName, setLocationName] = useState(''); 
  const [mapCenter, setMapCenter] = useState([6.9271, 79.8612]);
  const [mapZoom, setMapZoom] = useState(10);

  // ---  Search & Filter States ---
  const [searchTerm, setSearchTerm] = useState('');
  const [minBudget, setMinBudget] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [outletsRes, allocationsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/outlets'),
          axios.get('http://localhost:5000/api/marketing')
        ]);
        setOutlets(outletsRes.data);
        setAllocations(allocationsRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleOutletClick = async (outletId) => {
    setSelectedOutlet(outletId);
    setLoading(true);
    setAiExplanation('');
    setLocationName('Locating area...'); 
    
    const clickedOutlet = allocations.find(o => o.Outlet_ID === outletId);
    if (clickedOutlet && clickedOutlet.Latitude && clickedOutlet.Longitude) {
      setMapCenter([clickedOutlet.Latitude, clickedOutlet.Longitude]);
      setMapZoom(16); 

      try {
        const geoUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${clickedOutlet.Latitude}&lon=${clickedOutlet.Longitude}`;
        const geoResponse = await axios.get(geoUrl);
        const address = geoResponse.data.address;
        const cityOrTown = address.city || address.town || address.village || address.suburb || address.county || "Western Province, SL";
        setLocationName(cityOrTown);
      } catch (err) {
        setLocationName("Location Details Unavailable");
      }
    }

    try {
      const response = await axios.get(`http://localhost:5000/api/explain/${outletId}`);
      setAiExplanation(response.data.explanation);
    } catch (error) {
      setAiExplanation("Error generating explanation. Please try again.");
    }
    setLoading(false);
  };

  // --- Search & Filter Logic  ---
  const filteredAllocations = allocations.filter((outlet) => {
    const matchesSearch = outlet.Outlet_ID.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBudget = outlet.Allocated_Budget_LKR >= minBudget;
    return matchesSearch && matchesBudget;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-6 font-sans">
      <header className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-400 tracking-wide">Data Storm 7.0</h1>
          <p className="text-slate-400 text-sm mt-1">Prototype Phase: Outlet Intelligence</p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-semibold text-white">Team Cylodea</h2>
          <span className="px-3 py-1 bg-slate-800 rounded-full text-xs text-emerald-400 border border-emerald-500/30">
            Live Analytics
          </span>
        </div>
      </header>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400"><Building2 size={24} /></div>
          <div>
            <p className="text-slate-400 text-sm">Total Analyzed</p>
            <p className="text-2xl font-bold text-white">20,000</p>
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-purple-500/20 rounded-lg text-purple-400"><MapIcon size={24} /></div>
          <div>
            <p className="text-slate-400 text-sm">Filtered Outlets</p>
            <p className="text-2xl font-bold text-emerald-400">{filteredAllocations.length}</p>
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/20 rounded-lg text-emerald-400"><Wallet size={24} /></div>
          <div>
            <p className="text-slate-400 text-sm">Visible Budget Allocated</p>
            <p className="text-2xl font-bold text-white">
              {(filteredAllocations.reduce((acc, curr) => acc + curr.Allocated_Budget_LKR, 0) / 1000000).toFixed(2)}M LKR
            </p>
          </div>
        </div>
      </div>

      {/* ---  Search & Filter Toolbar  --- */}
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-lg mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex-1 w-full relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="text-slate-400" size={18} />
          </div>
          <input
            type="text"
            className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block pl-10 p-2.5 placeholder-slate-500"
            placeholder="Search by Outlet ID (e.g. OUT_08484)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex-1 w-full flex items-center space-x-4 bg-slate-900 p-2.5 rounded-lg border border-slate-700">
          <SlidersHorizontal className="text-slate-400" size={18} />
          <div className="flex-1 flex flex-col">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Min Budget:</span>
              <span className="text-emerald-400 font-semibold">LKR {minBudget.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="0"
              max="15000"
              step="500"
              value={minBudget}
              onChange={(e) => setMinBudget(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Bar Chart Section  */}
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg mb-8">
        <div className="flex items-center space-x-2 mb-6">
          <BarChart3 className="text-emerald-400" size={24} />
          <h3 className="text-lg font-semibold text-white">Top Allocations in Current View</h3>
        </div>
        <div className="h-64 w-full">
          {filteredAllocations.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredAllocations.slice(0, 15)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="Outlet_ID" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `Rs ${value/1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc', borderRadius: '8px' }}
                  itemStyle={{ color: '#10b981' }}
                  cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                  formatter={(value) => [`LKR ${value.toLocaleString()}`, 'Budget']}
                />
                <Bar dataKey="Allocated_Budget_LKR" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500 italic">
              No outlets match your filters.
            </div>
          )}
        </div>
      </div>

      {/* List & Map Section ( Filter data) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-1 bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden flex flex-col h-[500px]">
          <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
            <h3 className="font-semibold text-lg text-white">Target Outlets</h3>
            <span className="text-xs font-semibold bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full">
              {filteredAllocations.length} Results
            </span>
          </div>
          <div className="overflow-y-auto flex-1 p-2 custom-scrollbar">
            {filteredAllocations.map((outlet, index) => (
              <div 
                key={outlet.Outlet_ID}
                onClick={() => handleOutletClick(outlet.Outlet_ID)}
                className={`p-3 mb-2 rounded-lg cursor-pointer transition-all duration-200 ${selectedOutlet === outlet.Outlet_ID ? 'bg-emerald-500/20 border border-emerald-500/50' : 'bg-slate-700/30 hover:bg-slate-700 border border-transparent'}`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-mono text-sm text-emerald-300 font-semibold">{index + 1}. {outlet.Outlet_ID}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Budget:</span>
                  <span className="font-semibold text-white">LKR {outlet.Allocated_Budget_LKR.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-800 rounded-xl border border-slate-700 shadow-lg h-[500px] overflow-hidden relative z-0">
            <MapContainer center={[6.9271, 79.8612]} zoom={10} style={{ height: '100%', width: '100%', backgroundColor: '#0f172a' }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; OpenStreetMap contributors &copy; CARTO'
              />
              <MapFlyTo center={mapCenter} zoom={mapZoom} />

              {filteredAllocations.map((outlet) => (
                outlet.Latitude && outlet.Longitude && (
                  <CircleMarker
                    key={outlet.Outlet_ID}
                    center={[outlet.Latitude, outlet.Longitude]}
                    radius={selectedOutlet === outlet.Outlet_ID ? 10 : 4}
                    fillColor={selectedOutlet === outlet.Outlet_ID ? "#10b981" : "#3b82f6"}
                    color={selectedOutlet === outlet.Outlet_ID ? "#047857" : "#1e3a8a"}
                    weight={2}
                    fillOpacity={0.8}
                    eventHandlers={{ click: () => handleOutletClick(outlet.Outlet_ID) }}
                    ref={(ref) => {
                      if (ref && selectedOutlet === outlet.Outlet_ID) {
                        ref.openPopup();
                      }
                    }}
                  >
                    <Popup className="text-slate-900 font-sans min-w-[150px]">
                      <div className="text-center p-1">
                        <strong className="text-blue-600 block mb-1 text-base">{outlet.Outlet_ID}</strong>
                        {locationName && selectedOutlet === outlet.Outlet_ID && (
                          <div className="flex items-center justify-center space-x-1 text-slate-700 mb-2 border-b border-slate-200 pb-2">
                            <MapPin size={14} />
                            <span className="text-sm font-semibold">{locationName}</span>
                          </div>
                        )}
                        <span className="text-xs text-gray-500">Allocated Budget</span><br/>
                        <b className="text-emerald-600 text-sm">LKR {outlet.Allocated_Budget_LKR.toLocaleString()}</b>
                      </div>
                    </Popup>
                  </CircleMarker>
                )
              ))}
            </MapContainer>
        </div>
      </div>

      {/* AI Explanation Box */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-3">
            <BrainCircuit className="text-blue-400" size={24} />
            <h3 className="text-xl font-semibold text-white">Gen AI Analysis (XAI)</h3>
          </div>
          {selectedOutlet && locationName && locationName !== 'Locating area...' && (
             <div className="bg-slate-700/50 px-3 py-1 rounded-full flex items-center space-x-2 border border-slate-600">
               <MapPin size={14} className="text-emerald-400" />
               <span className="text-sm text-slate-300 font-medium">{locationName}</span>
             </div>
          )}
        </div>
        
        <div className="bg-slate-900 p-6 rounded-lg border border-slate-700 min-h-[120px] flex items-center">
          {!selectedOutlet ? (
            <p className="text-slate-500 italic">Select an outlet from the map or list to generate causal reasoning...</p>
          ) : loading ? (
            <div className="flex items-center space-x-3 text-emerald-400">
               <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-400"></div>
               <p>Analyzing area & generating insights...</p>
            </div>
          ) : (
             <p className="text-slate-300 leading-relaxed font-mono text-sm">
              <span className="text-emerald-400 font-semibold">&gt; _</span> {aiExplanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;