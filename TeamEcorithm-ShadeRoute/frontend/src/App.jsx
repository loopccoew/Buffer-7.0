import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, Circle, Rectangle } from 'react-leaflet';
import L from 'leaflet';
import { ArrowRight, BarChart4, CheckCircle, Leaf, Sparkles, User } from 'lucide-react';
import { fetchNodes, fetchPlannerStatistics, fetchPlannerTop, fetchRoutes } from './services/api';
import 'leaflet/dist/leaflet.css';

function App() {
  const [nodes, setNodes] = useState([]);
  const [startId, setStartId] = useState(null);
  const [endId, setEndId] = useState(null);
  const [routeResult, setRouteResult] = useState(null);
  const [plannerRoads, setPlannerRoads] = useState([]);
  const [plannerStats, setPlannerStats] = useState({});
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [loadingPlanner, setLoadingPlanner] = useState(false);
  const [error, setError] = useState(null);
  const [carbonCredits, setCarbonCredits] = useState(0);
  const [treesPlanted, setTreesPlanted] = useState(0);
  const [showPlantModal, setShowPlantModal] = useState(false);
  const [selectedRoad, setSelectedRoad] = useState(null);
  const [plantDate, setPlantDate] = useState('');
  const [plantPhoto, setPlantPhoto] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [mapView, setMapView] = useState('heat');
  const [selectedRouteKey, setSelectedRouteKey] = useState('coolest');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);

  useEffect(() => {
    const onboardingCompleted = localStorage.getItem('shadeRouteOnboardingDone');
    if (!onboardingCompleted) {
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    async function loadNodes() {
      try {
        const response = await fetchNodes();
        const nodeList = response.data.nodes || [];
        setNodes(nodeList);
        if (nodeList.length >= 2) {
          setStartId(nodeList[0].id);
          setEndId(nodeList[1].id);
        }
      } catch (err) {
        setError('Unable to load node data from the backend.');
      }
    }

    async function loadPlanner() {
      setLoadingPlanner(true);
      try {
        const [topResp, statsResp] = await Promise.all([fetchPlannerTop(10), fetchPlannerStatistics()]);
        setPlannerRoads(topResp.data.roads || []);
        setPlannerStats(statsResp.data.statistics || {});
      } catch (err) {
        setError('Unable to load planner insights from the backend.');
      } finally {
        setLoadingPlanner(false);
      }
    }

    loadNodes();
    loadPlanner();
  }, []);

  useEffect(() => {
    if (!showToast) return undefined;
    const timer = window.setTimeout(() => setShowToast(false), 3200);
    return () => window.clearTimeout(timer);
  }, [showToast]);

  const nodeMap = useMemo(() => {
    return nodes.reduce((map, node) => {
      map[node.id] = node;
      return map;
    }, {});
  }, [nodes]);

  const nodePriorityMap = useMemo(() => {
    return plannerRoads.reduce((map, road) => {
      const currentFrom = map[road.fromNodeId] || 0;
      const currentTo = map[road.toNodeId] || 0;
      map[road.fromNodeId] = Math.max(currentFrom, road.priorityScore);
      map[road.toNodeId] = Math.max(currentTo, road.priorityScore);
      return map;
    }, {});
  }, [plannerRoads]);

  const openPlantModal = (road) => {
    setSelectedRoad(road);
    setPlantDate(new Date().toISOString().split('T')[0]);
    setPlantPhoto(null);
    setShowPlantModal(true);
  };

  const calculateCarbonCredit = (score) => Math.max(5, Math.round(score / 2));

  const confirmPlantTree = () => {
    if (!selectedRoad) return;
    const earned = calculateCarbonCredit(selectedRoad.priorityScore);
    setCarbonCredits((current) => current + earned);
    setTreesPlanted((current) => current + 1);
    setToastMessage(`You earned ${earned} carbon credits for planting on this road.`);
    setShowToast(true);
    setShowPlantModal(false);
    setPlantPhoto(null);
    setPlantDate('');
  };

  const completeOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('shadeRouteOnboardingDone', 'true');
  };

  const getNodeMarkerColor = (nodeId) => {
    const score = nodePriorityMap[nodeId] || 0;
    if (score > 75) return '#ef4444';
    if (score > 50) return '#f97316';
    if (score > 25) return '#eab308';
    return '#22c55e';
  };

  const routePolyline = (pathIds) =>
    pathIds
      ?.map((id) => nodeMap[id])
      .filter(Boolean)
      .map((node) => [node.latitude, node.longitude]);

  const selectedCenter = useMemo(() => {
    const selectedNode = nodeMap[startId] || nodeMap[endId] || nodes[0];
    return selectedNode ? [selectedNode.latitude, selectedNode.longitude] : [40.713, -74.006];
  }, [nodeMap, nodes, startId, endId]);

  const handleSearch = async (event) => {
    event.preventDefault();
    setError(null);
    setRouteResult(null);
    if (!startId || !endId) {
      setError('Select both start and end locations.');
      return;
    }
    if (startId === endId) {
      setError('Start and end nodes must be different.');
      return;
    }

    setLoadingRoutes(true);
    try {
      const response = await fetchRoutes(startId, endId);
      setRouteResult(response.data.routes);
      setSelectedRouteKey('coolest');
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to compute routes. Please try again.';
      setError(message);
    } finally {
      setLoadingRoutes(false);
    }
  };

  const renderRouteCard = (route, colorClass) => {
    if (!route) return null;
    return (
      <div className={`rounded-3xl border ${colorClass} border-slate-700 bg-slate-950/80 p-5 shadow-xl shadow-slate-900/40`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-400">{route.routeType}</p>
            <h3 className="text-2xl font-semibold text-white">{route.nodeNames?.[0]} → {route.nodeNames?.[route.nodeNames.length - 1]}</h3>
          </div>
          <span className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-200">{route.hopCount} hops</span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Stat label="Distance" value={`${route.totalDistance?.toFixed(0)} m`} />
          <Stat label="Walk time" value={`${route.estimatedMinutes?.toFixed(1)} min`} />
          <Stat label="Avg heat" value={`${route.averageHeat?.toFixed(1)}`} />
          <Stat label="Avg shade" value={`${route.averageShade?.toFixed(1)}`} />
          <Stat label="Avg trees" value={`${route.averageTreeDensity?.toFixed(1)}`} />
        </div>
        <div className="mt-5 text-sm text-slate-400">
          <div className="font-medium text-slate-200">Path</div>
          <p>{route.nodeNames?.join(' → ')}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-slate-800 bg-slate-950/95 p-5 shadow-2xl shadow-slate-950/40 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-emerald-300/80">ShadeRoute</p>
            <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Thermally optimal walking routes for cities</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">Compare fastest, coolest, and balanced routes while planting trees and earning carbon credits.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-slate-900/80 px-4 py-3 text-sm text-slate-300 shadow-xl shadow-slate-950/20">
            <div className="flex items-center gap-2 rounded-3xl bg-slate-950/95 px-3 py-2">
              <Leaf className="h-5 w-5 text-emerald-300" />
              <div>
                <div className="text-[0.75rem] uppercase tracking-[0.2em] text-slate-500">Carbon</div>
                <div className="text-sm font-semibold text-white">{carbonCredits}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-3xl bg-slate-950/95 px-3 py-2">
              <CheckCircle className="h-5 w-5 text-cyan-400" />
              <div>
                <div className="text-[0.75rem] uppercase tracking-[0.2em] text-slate-500">Trees</div>
                <div className="text-sm font-semibold text-white">{treesPlanted}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-3xl bg-slate-950/95 px-3 py-2">
              <User className="h-5 w-5 text-slate-300" />
              <div className="text-sm font-semibold text-white">Guest</div>
            </div>
          </div>
        </header>

        <section className="grid gap-8 xl:grid-cols-[1.9fr_1fr]">
          <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-2xl shadow-slate-950/30">
            <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/95 p-5 shadow-2xl shadow-slate-950/40">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Route finder</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Search your best walk</h2>
                </div>
                <Sparkles className="h-6 w-6 text-emerald-300" />
              </div>

              <form className="grid gap-4" onSubmit={handleSearch}>
                <label className="space-y-2 text-sm text-slate-300">
                  Start point
                  <select
                    className="w-full rounded-3xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
                    value={startId ?? ''}
                    onChange={(e) => setStartId(Number(e.target.value))}
                  >
                    {nodes.map((node) => (
                      <option key={node.id} value={node.id}>{node.name}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm text-slate-300">
                  End point
                  <select
                    className="w-full rounded-3xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    value={endId ?? ''}
                    onChange={(e) => setEndId(Number(e.target.value))}
                  >
                    {nodes.map((node) => (
                      <option key={node.id} value={node.id}>{node.name}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-[#00e676] px-5 py-4 text-base font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={loadingRoutes}
                >
                  {loadingRoutes ? 'Calculating routes...' : 'Find routes'}
                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>

              {error && (
                <div className="mt-4 rounded-3xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {error}
                </div>
              )}
            </div>

            <div className="rounded-[2rem] border border-slate-800 bg-slate-950/90 p-5 shadow-2xl shadow-slate-950/30">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Route comparison</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Select a route</h2>
                </div>
                <span className="rounded-full bg-emerald-500/10 px-3 py-2 text-xs uppercase tracking-[0.32em] text-emerald-300">Recommended</span>
              </div>

              {routeResult ? (
                <div className="grid gap-4 lg:grid-cols-3">
                  {['coolest', 'fastest', 'balanced'].map((key) => {
                    const route = routeResult?.[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedRouteKey(key)}
                        className={`group w-full rounded-[1.75rem] border p-4 text-left transition ${selectedRouteKey === key ? 'border-emerald-400 bg-slate-900/95 shadow-xl shadow-emerald-500/10' : 'border-slate-700 bg-slate-950/80 hover:border-slate-500 hover:bg-slate-900/90'}`}
                        title={`Show the ${key} route on the map`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm uppercase tracking-[0.32em] text-slate-400">{key === 'coolest' ? 'Coolest route' : key === 'fastest' ? 'Fastest route' : 'Balanced route'}</span>
                          {selectedRouteKey === key && <span className="rounded-full bg-emerald-400 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-slate-950">Selected</span>}
                        </div>
                        <div className="mt-4 space-y-3">
                          <Stat label="Walk time" value={route ? `${route.estimatedMinutes?.toFixed(1)} min` : '—'} />
                          <Stat label="Avg temp" value={route ? `${route.averageHeat?.toFixed(1)}°` : '—'} />
                          <Stat label="Shade" value={route ? `${route.averageShade?.toFixed(1)}%` : '—'} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/80 p-8 text-center text-sm text-slate-400">
                  Your route options will appear here after search.
                </div>
              )}
            </div>

            <div className="relative h-[560px] overflow-hidden rounded-[1.75rem] border border-slate-800 bg-slate-950/90">
              <div className="absolute right-5 top-5 z-20 flex flex-col gap-2 rounded-[1.75rem] border border-slate-800 bg-slate-950/95 p-3 text-sm text-slate-300 shadow-2xl shadow-slate-950/40">
                <button
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mapView === 'heat' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
                  onClick={() => setMapView('heat')}
                >
                  Heat map view
                </button>
                <button
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${mapView === 'green' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
                  onClick={() => setMapView('green')}
                >
                  Green corridor view
                </button>
              </div>

              <div className="absolute left-5 bottom-5 z-20 hidden flex-col gap-3 md:flex">
                <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/95 p-4 text-sm text-slate-200 shadow-2xl shadow-slate-950/40">
                  <p className="mb-3 text-xs uppercase tracking-[0.32em] text-slate-500">Map legend</p>
                  <div className="grid gap-2 text-sm">
                    <LegendRow color="#ef4444" label="Critical heat" />
                    <LegendRow color="#f97316" label="High priority" />
                    <LegendRow color="#eab308" label="Medium" />
                    <LegendRow color="#22c55e" label="Low" />
                  </div>
                </div>
                <div className="rounded-[1.75rem] border border-slate-800 bg-slate-950/95 p-4 text-sm text-slate-200 shadow-2xl shadow-slate-950/40">
                  <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Permitted planting zone</p>
                  <p className="mt-2 text-sm text-slate-300">Soft green areas show where tree planting is welcome for shade and cooling.</p>
                </div>
              </div>

              <MapContainer center={selectedCenter} zoom={16} scrollWheelZoom style={{ minHeight: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
                {nodes.map((node) => (
                  <Marker key={node.id} position={[node.latitude, node.longitude]} icon={createPinIcon(getNodeMarkerColor(node.id))}>
                    <Popup>
                      <div className="space-y-1 text-sm">
                        <strong>{node.name}</strong>
                        <div>ID: {node.id}</div>
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {routeResult?.fastest && (
                  <Polyline
                    positions={routePolyline(routeResult.fastest.nodeIds)}
                    pathOptions={{ color: selectedRouteKey === 'fastest' ? '#38bdf8' : '#38bdf8aa', weight: selectedRouteKey === 'fastest' ? 8 : 4, opacity: 0.9 }}
                  />
                )}
                {routeResult?.coolest && (
                  <Polyline
                    positions={routePolyline(routeResult.coolest.nodeIds)}
                    pathOptions={{ color: selectedRouteKey === 'coolest' ? '#22c55e' : '#22c55eaa', weight: selectedRouteKey === 'coolest' ? 8 : 4, opacity: 0.9 }}
                  />
                )}
                {routeResult?.balanced && (
                  <Polyline
                    positions={routePolyline(routeResult.balanced.nodeIds)}
                    pathOptions={{ color: selectedRouteKey === 'balanced' ? '#a78bfa' : '#a78bfaaa', weight: selectedRouteKey === 'balanced' ? 8 : 4, opacity: 0.9 }}
                  />
                )}

                {mapView === 'green' && (
                  <Rectangle
                    bounds={[[selectedCenter[0] - 0.006, selectedCenter[1] - 0.006], [selectedCenter[0] + 0.004, selectedCenter[1] + 0.004]]}
                    pathOptions={{ color: '#22c55e', weight: 1, fillColor: '#22c55e', fillOpacity: 0.12 }}
                  />
                )}
                {mapView === 'heat' && (
                  <Circle
                    center={selectedCenter}
                    radius={280}
                    pathOptions={{ color: '#f97316', weight: 1, fillColor: '#f97316', fillOpacity: 0.08 }}
                  />
                )}
              </MapContainer>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-2xl shadow-slate-950/30">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Planner insights</p>
                  <h2 className="mt-2 text-3xl font-semibold text-white">Tree priority</h2>
                </div>
                <BarChart4 className="h-7 w-7 text-emerald-300" />
              </div>
              <div className="mt-6 grid gap-4">
                <InsightStat label="Roads analyzed" value={plannerStats.totalRoads ?? '—'} tooltip="Total roads evaluated for tree planting urgency." />
                <InsightStat label="Avg priority" value={plannerStats.averagePriorityScore ?? '—'} tooltip="The average urgency score for all roads." />
                <InsightStat label="Critical" value={plannerStats.criticalCount ?? '—'} color="#ef4444" tooltip="Number of roads with critical heat and planting urgency." />
                <InsightStat label="High" value={plannerStats.highCount ?? '—'} color="#f97316" tooltip="Number of roads with high priority for planting." />
                <InsightStat label="Medium" value={plannerStats.mediumCount ?? '—'} color="#eab308" tooltip="Number of roads with medium planting urgency." />
                <InsightStat label="Low" value={plannerStats.lowCount ?? '—'} color="#22c55e" tooltip="Number of roads with lower planting urgency." />
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-2xl shadow-slate-950/30">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Urgent roads</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Top priority</h2>
                </div>
                <Leaf className="h-6 w-6 text-emerald-300" />
              </div>

              {loadingPlanner ? (
                <div className="h-40 animate-pulse rounded-3xl bg-slate-800/70"></div>
              ) : (
                <div className="space-y-4">
                  {plannerRoads.slice(0, 6).map((road) => (
                    <div key={`${road.fromNodeId}-${road.toNodeId}`} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/10">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold text-white">{road.fromNodeName} → {road.toNodeName}</p>
                          <p className="mt-2 text-sm text-slate-400">Heat: {road.heat.toFixed(1)} | Trees: {road.treeDensity.toFixed(1)}</p>
                        </div>
                        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${getRoadSeverityColorClass(road.priorityScore)}`}>
                          <span className={`h-2.5 w-2.5 rounded-full ${getRoadSeverityDotColor(road.priorityScore)}`} />
                          {getSeverityLabel(road.priorityScore)}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-300">Priority score: <span className="font-semibold text-white">{road.priorityScore.toFixed(1)}</span></p>
                        <button
                          type="button"
                          onClick={() => openPlantModal(road)}
                          className="inline-flex items-center justify-center rounded-3xl bg-[#00e676] px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                        >
                          Plant a tree here
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </section>
      </div>

      {showPlantModal && selectedRoad && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="w-full max-w-xl rounded-[2rem] border border-slate-800 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold text-white">Confirm tree planting</h3>
                <p className="mt-2 text-sm text-slate-400">Log your planting for {selectedRoad.fromNodeName} → {selectedRoad.toNodeName}.</p>
              </div>
              <button onClick={() => setShowPlantModal(false)} className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800">Close</button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-slate-300">
                Select date
                <input
                  type="date"
                  value={plantDate}
                  onChange={(e) => setPlantDate(e.target.value)}
                  className="w-full rounded-3xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
                />
              </label>
              <label className="space-y-2 text-sm text-slate-300">
                Upload photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPlantPhoto(e.target.files?.[0] ?? null)}
                  className="w-full rounded-3xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-slate-200 file:mr-4 file:rounded-full file:border-0 file:bg-emerald-500 file:px-3 file:py-2 file:text-sm file:text-slate-950"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowPlantModal(false)}
                className="rounded-3xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPlantTree}
                className="rounded-3xl bg-[#00e676] px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Confirm planting
              </button>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <div className="fixed right-5 top-5 z-50 rounded-3xl border border-emerald-400 bg-slate-950/95 px-5 py-4 shadow-2xl shadow-emerald-500/20">
          <div className="flex items-center gap-3 text-slate-100">
            <Leaf className="h-5 w-5 text-emerald-300" />
            <div>
              <p className="font-semibold">Tree logged!</p>
              <p className="text-sm text-slate-300">{toastMessage}</p>
            </div>
          </div>
        </div>
      )}

      {showOnboarding && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/95 p-4">
          <div className="w-full max-w-2xl rounded-[2rem] border border-slate-700 bg-slate-950/95 p-8 shadow-2xl shadow-slate-950/50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.32em] text-emerald-300">Welcome to ShadeRoute</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">Quick tour</h2>
              </div>
              <button onClick={completeOnboarding} className="rounded-3xl bg-slate-900 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-800">Skip tour</button>
            </div>
            <div className="mt-8 space-y-6 text-slate-300">
              {onboardingStep === 1 && (
                <div className="rounded-3xl bg-slate-900/80 p-6">
                  <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Step 1</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">Route finding</h3>
                  <p className="mt-3 text-sm leading-7">Use the floating search card to compare fastest, coolest, and balanced walking routes immediately on the map.</p>
                </div>
              )}
              {onboardingStep === 2 && (
                <div className="rounded-3xl bg-slate-900/80 p-6">
                  <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Step 2</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">Tree planting</h3>
                  <p className="mt-3 text-sm leading-7">Plant trees on urgent roads and improve city cooling while logging your activity with a date and photo.</p>
                </div>
              )}
              {onboardingStep === 3 && (
                <div className="rounded-3xl bg-slate-900/80 p-6">
                  <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Step 3</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">Carbon credits</h3>
                  <p className="mt-3 text-sm leading-7">Track your carbon credits and tree count in the top bar as you restore cooler routes across the map.</p>
                </div>
              )}
            </div>
            <div className="mt-8 flex items-center justify-between gap-4">
              <div className="text-sm text-slate-400">Step {onboardingStep} of 3</div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(Math.max(1, onboardingStep - 1))}
                  className="rounded-3xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onboardingStep < 3) setOnboardingStep(onboardingStep + 1);
                    else completeOnboarding();
                  }}
                  className="rounded-3xl bg-[#00e676] px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  {onboardingStep < 3 ? 'Next' : 'Finish'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-3xl bg-slate-900/70 px-4 py-4">
      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}

function InsightStat({ label, value, color = '#38bdf8', tooltip }) {
  return (
    <div title={tooltip} className="rounded-3xl border border-slate-800 bg-slate-900/70 px-4 py-5 transition hover:border-slate-600 hover:bg-slate-900/90">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-400">{label}</p>
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
      </div>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

function LegendRow({ color, label }) {
  return (
    <div className="flex items-center gap-3 text-slate-200">
      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
      <span>{label}</span>
    </div>
  );
}

function getSeverityLabel(score) {
  if (score > 75) return 'Critical';
  if (score > 50) return 'High';
  if (score > 25) return 'Medium';
  return 'Low';
}

function getRoadSeverityColorClass(score) {
  if (score > 75) return 'bg-rose-500/10 text-rose-300';
  if (score > 50) return 'bg-orange-500/10 text-orange-300';
  if (score > 25) return 'bg-amber-500/10 text-amber-300';
  return 'bg-emerald-500/10 text-emerald-300';
}

function getRoadSeverityDotColor(score) {
  if (score > 75) return 'bg-rose-500';
  if (score > 50) return 'bg-orange-500';
  if (score > 25) return 'bg-amber-500';
  return 'bg-emerald-500';
}

function createPinIcon(color) {
  return L.divIcon({
    className: 'custom-pin',
    html: `<span style="background:${color};display:inline-block;width:18px;height:18px;border-radius:50%;border:2px solid #0a0f1e;box-shadow:0 0 0 6px rgba(16,24,40,0.45)"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

export default App;
