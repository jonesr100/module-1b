import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, 
  MapPin, 
  Users, 
  AlertOctagon, 
  Search, 
  ChevronRight, 
  BarChart2, 
  Navigation,
  Siren,
  X,
  User,
  HelpCircle,
  BookOpen,
  ArrowLeft,
  MousePointer2,
  LayoutDashboard,
  Maximize2
} from 'lucide-react';

const Badge = ({ children, color = "blue" }) => {
  const colors = {
    blue: "bg-blue-100 text-blue-800 border-blue-200",
    red: "bg-red-100 text-red-800 border-red-200",
    green: "bg-emerald-100 text-emerald-800 border-emerald-200",
    gray: "bg-slate-100 text-slate-800 border-slate-200",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${colors[color] || colors.gray}`}>
      {children}
    </span>
  );
};

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

const HowToUsePage = ({ onBack }) => {
  const steps = [
    {
      icon: <Search className="text-blue-500" size={24} />,
      title: "1. Select a Police Force",
      desc: "Start by searching for a Police Force, or select one from the main list. "
    },
    {
      icon: <MapPin className="text-emerald-500" size={24} />,
      title: "2. Choose a Neighbourhood",
      desc: "Next, choose a specific Neighbourhood under that Police Force's juristiction."
    },
    {
      icon: <LayoutDashboard className="text-indigo-500" size={24} />,
      title: "3. View the Statistics",
      desc: "A dashboard will populate including information such as Reported Crimes, Active Officers, and Recent Incidents."
    },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">

      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-900 mb-3">User Guide</h2>
      </div>

      <div className="grid gap-8">
        {steps.map((step, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 items-start hover:border-indigo-200 transition-colors">
            <div className="bg-slate-50 p-4 rounded-full shrink-0 border border-slate-100">
              {step.icon}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{step.title}</h3>
              <p className="text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


export default function App() {

  const [currentView, setCurrentView] = useState('app'); // 'app' or 'guide'

  const [forces, setForces] = useState([]);
  const [neighbourhoods, setNeighbourhoods] = useState([]);
  const [crimes, setCrimes] = useState([]);
  const [officers, setOfficers] = useState([]);
  
  const [selectedForce, setSelectedForce] = useState(null);
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState(null);
  const [selectedCrime, setSelectedCrime] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const API_BASE = "https://data.police.uk/api";


  useEffect(() => {
    const fetchForces = async () => {
      setLoading(true);
      setLoadingStep("Connecting to Police UK Database...");
      try {
        const res = await fetch(`${API_BASE}/forces`);
        if (!res.ok) throw new Error("Failed to contact API");
        const data = await res.json();
        setForces(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchForces();
  }, []);

  useEffect(() => {
    if (!selectedForce) return;
    const fetchNeighbourhoods = async () => {
      setLoading(true);
      setLoadingStep(`Fetching neighbourhoods for ${selectedForce.name}...`);
      setNeighbourhoods([]);
      setSelectedNeighbourhood(null);
      setCrimes([]);
      setOfficers([]);
      try {
        const res = await fetch(`${API_BASE}/${selectedForce.id}/neighbourhoods`);
        const data = await res.json();
        setNeighbourhoods(data);
      } catch (err) {
        setError("Could not load neighbourhoods.");
      } finally {
        setLoading(false);
      }
    };
    fetchNeighbourhoods();
  }, [selectedForce]);

  useEffect(() => {
    if (!selectedNeighbourhood || !selectedForce) return;
    const fetchDashboardData = async () => {
      setLoading(true);
      setLoadingStep("loading...");
      setCrimes([]);
      setOfficers([]);
      try {
        const locationRes = await fetch(`${API_BASE}/${selectedForce.id}/${selectedNeighbourhood.id}`);
        const locationData = await locationRes.json();
        const lat = locationData.centre.latitude;
        const lng = locationData.centre.longitude;

        const [officersRes, crimesRes] = await Promise.all([
          fetch(`${API_BASE}/${selectedForce.id}/${selectedNeighbourhood.id}/people`),
          fetch(`${API_BASE}/crimes-street/all-crime?lat=${lat}&lng=${lng}`)
        ]);

        const officersData = await officersRes.json();
        const crimesData = await crimesRes.json();

        setOfficers(officersData);
        setCrimes(crimesData);
      } catch (err) {
        console.error(err);
        setError("Unable to retrieve statistics for this area.");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [selectedNeighbourhood, selectedForce]);

  const stats = useMemo(() => {
    if (!crimes.length) return null;
    const categories = {};
    crimes.forEach(c => { categories[c.category] = (categories[c.category] || 0) + 1; });
    const sortedCats = Object.entries(categories).sort(([,a], [,b]) => b - a).slice(0, 5);
    return { total: crimes.length, topCategory: sortedCats[0], breakdown: sortedCats };
  }, [crimes]);

  const filteredForces = forces.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleReset = () => {
    setSelectedForce(null);
    setSelectedNeighbourhood(null);
    setCrimes([]);
    setOfficers([]);
    setSearchTerm("");
    setCurrentView('app');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      
      <header className="bg-indigo-900 text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-wide">UK Police Data</h1>
              <p className="text-xs text-indigo-300">Powered by data.police.uk API</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setCurrentView(currentView === 'guide' ? 'app' : 'guide')}
              className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded transition-colors ${
                currentView === 'guide' ? 'bg-indigo-800 text-white' : 'text-indigo-200 hover:text-white hover:bg-indigo-800'
              }`}
            >
              {currentView === 'guide' ? <Shield size={16} /> : <BookOpen size={16} />}
              {currentView === 'guide' ? 'Back to App' : 'How it Works'}
            </button>

            {selectedForce && currentView === 'app' && (
              <button 
                onClick={handleReset}
                className="hidden sm:block text-xs bg-indigo-700 hover:bg-indigo-600 px-3 py-1.5 rounded transition-colors font-semibold"
              >
                Change Force
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {currentView === 'guide' ? (
          <HowToUsePage onBack={() => setCurrentView('app')} />
        ) : (
          <>
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r shadow-sm flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <AlertOctagon className="text-red-500" />
                  <p className="text-red-700 font-medium">{error}</p>
                </div>
                <button onClick={() => setError(null)}><X size={18} className="text-red-400" /></button>
              </div>
            )}

            {!selectedForce && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-slate-800 mb-2">Select a Police Force</h2>
                </div>

                <div className="max-w-xl mx-auto mb-8 relative">
                  <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search forces (e.g., Metropolitan, Yorkshire)..." 
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {loading ? (
                   <div className="flex justify-center py-12 text-slate-400"><div className="animate-spin mr-2"></div> Loading Forces...</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredForces.map(force => (
                      <button
                        key={force.id}
                        onClick={() => setSelectedForce(force)}
                        className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg hover:border-indigo-400 hover:shadow-md transition-all group text-left"
                      >
                        <span className="font-semibold text-slate-700 group-hover:text-indigo-900">{force.name}</span>
                        <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-500 transform group-hover:translate-x-1 transition-transform" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedForce && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
                
                <div className="lg:col-span-1">
                  <Card className="h-[80vh] flex flex-col">
                    <div className="p-4 bg-slate-50 border-b border-slate-200">
                      
                      <button 
                        onClick={() => setSelectedForce(null)}
                        className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 mb-3 font-medium transition-colors"
                      >
                        <ArrowLeft size={14} /> Back to Forces
                      </button>

                      <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider mb-1">
                        {selectedForce.name}
                      </h3>
                      <p className="text-xs text-slate-500">Select a neighbourhood</p>
                    </div>
                    
                    <div className="overflow-y-auto flex-1 p-2 space-y-1 custom-scrollbar">
                      {neighbourhoods.map(hood => (
                        <button
                          key={hood.id}
                          onClick={() => setSelectedNeighbourhood(hood)}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                            selectedNeighbourhood?.id === hood.id 
                              ? "bg-indigo-50 text-indigo-700 font-medium" 
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {hood.name}
                        </button>
                      ))}
                      {neighbourhoods.length === 0 && !loading && (
                        <div className="p-4 text-center text-sm text-slate-400">No neighbourhoods found</div>
                      )}
                    </div>
                  </Card>
                </div>

                <div className="lg:col-span-3">
                  {!selectedNeighbourhood ? (
                    <div className="h-full flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-400 p-12">
                      <Navigation size={48} className="mb-4 opacity-20" />
                      <p className="text-lg">Statistics will populate here</p>
                    </div>
                  ) : loading ? (
                     <div className="h-full flex flex-col items-center justify-center bg-white rounded-xl border border-slate-100 p-12">
                      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-slate-600 font-medium">{loadingStep}</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="p-5 flex items-center gap-4 border-l-4 border-l-red-500">
                          <div className="p-3 bg-red-50 rounded-full text-red-600">
                            <Siren size={24} />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-slate-800">{stats?.total || 0}</div>
                            <div className="text-xs text-slate-500 uppercase font-semibold">Reported Crimes</div>
                          </div>
                        </Card>

                        <Card className="p-5 flex items-center gap-4 border-l-4 border-l-blue-500">
                          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
                            <Users size={24} />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-slate-800">{officers.length}</div>
                            <div className="text-xs text-slate-500 uppercase font-semibold">Active Officers</div>
                          </div>
                        </Card>

                        <Card className="p-5 border-l-4 border-l-indigo-500">
                          <div className="text-xs text-slate-500 uppercase font-semibold mb-2">Top Issue</div>
                          <div className="font-bold text-indigo-900 truncate">
                            {stats?.topCategory ? stats.topCategory[0].replace(/-/g, ' ') : "N/A"}
                          </div>
                          {stats?.total > 0 && (
                            <div className="w-full bg-slate-100 h-1.5 mt-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-indigo-500 h-full" 
                                style={{ width: `${(stats.topCategory[1] / stats.total) * 100}%` }}
                              ></div>
                            </div>
                          )}
                        </Card>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        <Card className="h-96 flex flex-col">
                          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-700 flex items-center gap-2">
                              <AlertOctagon size={16} /> Recent Incidents
                            </h3>
                            <Badge color="gray">{crimes.length} Records</Badge>
                          </div>
                          <div className="overflow-y-auto flex-1 p-2">
                            {crimes.length === 0 ? (
                               <div className="text-center py-12 text-slate-400 text-sm">No recent crime data available for this area.</div>
                            ) : (
                              crimes.map((crime) => (
                                <div 
                                  key={crime.id}
                                  onClick={() => setSelectedCrime(crime)}
                                  className="group p-3 hover:bg-slate-50 rounded-lg cursor-pointer border border-transparent hover:border-slate-200 transition-all mb-1"
                                >
                                  <div className="flex justify-between items-start mb-1">
                                    <span className="font-semibold text-slate-800 text-sm capitalize">
                                      {crime.category.replace(/-/g, ' ')}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      {crime.month}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-xs text-slate-500">
                                    <MapPin size={12} />
                                    <span className="truncate">{crime.location.street.name}</span>
                                  </div>
                                  {crime.outcome_status && (
                                    <div className="mt-2 inline-block">
                                      <Badge color={crime.outcome_status.category.includes('investigation') ? 'blue' : 'green'}>
                                        {crime.outcome_status.category}
                                      </Badge>
                                    </div>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </Card>

                        <div className="space-y-6">
                          <Card className="p-5">
                            <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                              <BarChart2 size={16} /> Category Breakdown
                            </h3>
                            <div className="space-y-3">
                              {stats?.breakdown.map(([cat, count]) => (
                                <div key={cat}>
                                  <div className="flex justify-between text-sm mb-1">
                                    <span className="capitalize text-slate-600">{cat.replace(/-/g, ' ')}</span>
                                    <span className="font-mono font-medium">{count}</span>
                                  </div>
                                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <div 
                                      className="bg-indigo-500 h-full rounded-full" 
                                      style={{ width: `${(count / stats.total) * 100}%` }}
                                    ></div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </Card>

                          <Card>
                             <div className="p-4 border-b border-slate-100 bg-slate-50">
                                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                                  <User size={16} /> Policing Team
                                </h3>
                             </div>
                             <div className="p-4 max-h-48 overflow-y-auto">
                               {officers.length > 0 ? (
                                 <div className="space-y-3">
                                   {officers.map((officer, idx) => (
                                     <div key={idx} className="flex items-center gap-3">
                                       <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 text-xs font-bold">
                                         {officer.rank ? officer.rank[0] : 'O'}
                                       </div>
                                       <div>
                                         <div className="text-sm font-semibold text-slate-700">{officer.name}</div>
                                         <div className="text-xs text-slate-500">{officer.rank || 'Officer'}</div>
                                       </div>
                                     </div>
                                   ))}
                                 </div>
                               ) : (
                                 <div className="text-sm text-slate-400 italic">No officer details published for this neighbourhood.</div>
                               )}
                             </div>
                          </Card>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {selectedCrime && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedCrime(null)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold capitalize text-slate-800">
                {selectedCrime.category.replace(/-/g, ' ')}
              </h2>
              <button onClick={() => setSelectedCrime(null)}><X size={20} className="text-slate-400 hover:text-slate-600" /></button>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-xs text-slate-500 uppercase mb-1">Location</div>
                <div className="font-medium text-slate-700 flex items-center gap-2">
                  <MapPin size={16} className="text-indigo-500" />
                  {selectedCrime.location.street.name}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 border border-slate-100 rounded-lg">
                   <div className="text-xs text-slate-500 uppercase mb-1">Date</div>
                   <div className="font-medium">{selectedCrime.month}</div>
                </div>
                <div className="p-3 border border-slate-100 rounded-lg">
                   <div className="text-xs text-slate-500 uppercase mb-1">ID</div>
                   <div className="font-mono text-xs truncate" title={selectedCrime.persistent_id || "N/A"}>
                     {selectedCrime.id ? `#${selectedCrime.id}` : 'N/A'}
                   </div>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 uppercase mb-2">Outcome Status</div>
                {selectedCrime.outcome_status ? (
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-800 text-sm">
                    <span className="font-bold block mb-1">{selectedCrime.outcome_status.category}</span>
                    <span className="text-xs text-indigo-600">{selectedCrime.outcome_status.date}</span>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-100 rounded-lg text-slate-500 text-sm italic">
                    Outcome not yet reported or unavailable.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}