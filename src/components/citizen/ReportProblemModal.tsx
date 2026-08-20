import React, { useState } from 'react';
import {
  X,
  Camera,
  MapPin,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Copy,
  ArrowRight,
  Shield,
  Construction,
  Lightbulb,
  Trash2,
  Droplets,
  TrafficCone,
  Trees,
  Building2,
  HelpCircle,
  Loader2,
  UploadCloud,
  Check
} from 'lucide-react';
import { ProblemCategory, ProblemPriority, AiTriageResult, Report } from '../../types';
import { api } from '../../services/api';
import { SupportedLanguage, translations } from '../../i18n';

interface ReportProblemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReportCreated: (report: Report) => void;
  currentLang: SupportedLanguage;
}

const categoryIcons: Record<ProblemCategory, React.ElementType> = {
  road: Construction,
  light: Lightbulb,
  garbage: Trash2,
  water: Droplets,
  traffic: TrafficCone,
  safety: Shield,
  park: Trees,
  building: Building2,
  other: HelpCircle,
};

const samplePresetPhotos = [
  {
    name: 'Road Pothole',
    category: 'road',
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
    title: 'Deep crater pothole in right lane',
  },
  {
    name: 'Broken Street Light',
    category: 'light',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    title: 'Non-functional streetlight creating dark zone',
  },
  {
    name: 'Burst Water Pipe',
    category: 'water',
    url: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=600&auto=format&fit=crop&q=80',
    title: 'Water pipe leak flooding pedestrian walkway',
  },
  {
    name: 'Garbage Dump',
    category: 'garbage',
    url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=600&auto=format&fit=crop&q=80',
    title: 'Commercial garbage pile on roadside',
  },
  {
    name: 'Traffic Signal Glitch',
    category: 'traffic',
    url: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=80',
    title: 'Traffic light stuck on red causing queue',
  },
  {
    name: 'Damaged Guardrail',
    category: 'safety',
    url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
    title: 'Broken metal barrier along main road',
  },
];

const neighborhoodPresets = [
  { area: 'Indiranagar', address: '100ft Road, Near Metro Station', lat: 12.9784, lng: 77.6408 },
  { area: 'Koramangala', address: '80ft Road, 4th Block', lat: 12.9352, lng: 77.6245 },
  { area: 'HSR Layout', address: '27th Main, Sector 2', lat: 12.9121, lng: 77.6446 },
  { area: 'Whitefield', address: 'Hope Farm Circle, ITPL Main Rd', lat: 12.9845, lng: 77.7512 },
  { area: 'Central Business District', address: 'MG Road, Trinity Circle', lat: 12.9729, lng: 77.6186 },
  { area: 'Malleshwaram', address: '8th Cross, Margosa Road', lat: 13.0068, lng: 77.5713 },
  { area: 'Jayanagar', address: '4th Block Complex, 11th Main', lat: 12.9299, lng: 77.5824 },
];

export const ReportProblemModal: React.FC<ReportProblemModalProps> = ({
  isOpen,
  onClose,
  onReportCreated,
  currentLang,
}) => {
  const t = translations[currentLang] || translations.en;

  const [step, setStep] = useState<number>(1);
  const [category, setCategory] = useState<ProblemCategory>('road');
  const [photoUrl, setPhotoUrl] = useState<string>(samplePresetPhotos[0].url);
  const [customPhotoSelected, setCustomPhotoSelected] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [area, setArea] = useState<string>('Indiranagar');
  const [address, setAddress] = useState<string>('100ft Road, Near Metro Station');
  const [landmark, setLandmark] = useState<string>('');
  const [lat, setLat] = useState<number>(12.9784);
  const [lng, setLng] = useState<number>(77.6408);
  const [citizenName, setCitizenName] = useState<string>('');
  const [citizenPhone, setCitizenPhone] = useState<string>('');
  const [anonymous, setAnonymous] = useState<boolean>(false);

  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiTriageResult, setAiTriageResult] = useState<AiTriageResult | null>(null);

  // Duplicate Check State
  const [isCheckingDuplicates, setIsCheckingDuplicates] = useState<boolean>(false);
  const [duplicates, setDuplicates] = useState<any[]>([]);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedReport, setSubmittedReport] = useState<Report | null>(null);
  const [copiedTicket, setCopiedTicket] = useState<boolean>(false);

  if (!isOpen) return null;

  // Handle Photo selection from presets
  const handleSelectPreset = (preset: typeof samplePresetPhotos[0]) => {
    setPhotoUrl(preset.url);
    setCategory(preset.category as ProblemCategory);
    if (!title) setTitle(preset.title);
    setCustomPhotoSelected(true);
  };

  // Handle File Upload simulation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotoUrl(event.target.result as string);
          setCustomPhotoSelected(true);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger AI Triage Analysis
  const handleRunAiTriage = async () => {
    setIsAnalyzing(true);
    try {
      const result = await api.analyzePhoto({
        description: description || title || 'Civic defect reported in ' + area,
        category,
        locationArea: area,
      });
      setAiTriageResult(result);
      if (result.category) setCategory(result.category);
      if (!title && result.cleanSummary) setTitle(result.cleanSummary);
    } catch (err) {
      console.warn('AI Triage error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle Neighborhood Preset selection
  const handleSelectNeighborhood = (preset: typeof neighborhoodPresets[0]) => {
    setArea(preset.area);
    setAddress(preset.address);
    setLat(preset.lat);
    setLng(preset.lng);
  };

  // Check for nearby duplicates before final submission
  const handleProceedToReview = async () => {
    setIsCheckingDuplicates(true);
    try {
      const found = await api.checkDuplicates({
        title: title || 'Civic Issue',
        description,
        category,
        lat,
        lng,
        area,
      });
      setDuplicates(found);
    } catch (err) {
      console.warn('Duplicate check error:', err);
    } finally {
      setIsCheckingDuplicates(false);
      setStep(4);
    }
  };

  // Submit Final Report
  const handleSubmit = async () => {
    if (!title.trim() && !description.trim()) {
      alert('Please provide a short title or description of the problem.');
      return;
    }
    setIsSubmitting(true);
    try {
      const newReport = await api.createReport({
        title: title.trim() || `${category.toUpperCase()} Issue near ${address}`,
        description: description.trim() || 'Civic report logged by citizen.',
        category,
        location: {
          address,
          landmark,
          area,
          lat,
          lng,
        },
        photoUrl,
        citizenName: anonymous ? undefined : citizenName,
        citizenPhone: anonymous ? undefined : citizenPhone,
        anonymous,
        aiTriageData: aiTriageResult,
      });
      setSubmittedReport(newReport);
      onReportCreated(newReport);
      setStep(5); // Success step
    } catch (err: any) {
      alert(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyTicket = () => {
    if (submittedReport) {
      navigator.clipboard.writeText(submittedReport.ticketNumber);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
              {step <= 4 ? step : '✓'}
            </div>
            <div>
              <h2 className="text-base font-bold">Report a Civic Problem</h2>
              <p className="text-xs text-slate-400">Step {step <= 4 ? `${step} of 4` : 'Complete'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {/* STEP 1: CATEGORY SELECTION */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">1. What kind of problem are you reporting?</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select the closest municipal category.</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    { id: 'road', label: t.categoryRoad, icon: Construction, color: 'text-amber-600 bg-amber-50 border-amber-200' },
                    { id: 'light', label: t.categoryLight, icon: Lightbulb, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
                    { id: 'garbage', label: t.categoryGarbage, icon: Trash2, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                    { id: 'water', label: t.categoryWater, icon: Droplets, color: 'text-sky-600 bg-sky-50 border-sky-200' },
                    { id: 'traffic', label: t.categoryTraffic, icon: TrafficCone, color: 'text-orange-600 bg-orange-50 border-orange-200' },
                    { id: 'safety', label: t.categorySafety, icon: Shield, color: 'text-rose-600 bg-rose-50 border-rose-200' },
                    { id: 'park', label: t.categoryPark, icon: Trees, color: 'text-green-600 bg-green-50 border-green-200' },
                    { id: 'building', label: t.categoryBuilding, icon: Building2, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
                    { id: 'other', label: t.categoryOther, icon: HelpCircle, color: 'text-slate-600 bg-slate-50 border-slate-200' },
                  ] as const
                ).map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`p-3 rounded-xl border text-left flex flex-col items-center justify-center text-center transition-all ${
                        isSelected
                          ? 'border-sky-600 bg-sky-50/80 ring-2 ring-sky-500/20 text-sky-950 font-bold'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${cat.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs">{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition"
                >
                  <span>Continue to Photo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PHOTO & SMART AI TRIAGE */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">2. Add a photo of the problem</h3>
                <p className="text-xs text-slate-500 mt-0.5">Upload your own photo or choose a sample civic scenario for testing.</p>
              </div>

              {/* Photo Preview & Upload Box */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <div className="h-44 sm:h-48 w-full relative bg-slate-900">
                  <img
                    src={photoUrl}
                    alt="Problem preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5">
                    <label className="cursor-pointer bg-slate-900/80 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-900 flex items-center gap-1.5 transition">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Preset sample photos */}
                <div className="p-3 bg-slate-100 border-t border-slate-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                    Or select a sample civic issue:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {samplePresetPhotos.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={`text-left p-1.5 rounded-lg border text-[11px] font-medium transition truncate ${
                          photoUrl === preset.url
                            ? 'bg-white border-sky-500 text-sky-700 font-bold shadow-xs ring-1 ring-sky-500'
                            : 'bg-white/60 border-slate-200 hover:bg-white text-slate-700'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Smart Triage Assistant */}
              <div className="bg-gradient-to-r from-sky-50 via-indigo-50 to-purple-50 border border-sky-200/80 rounded-xl p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-sky-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        Smart AI Triage Engine
                        <span className="text-[10px] bg-sky-100 text-sky-700 px-1.5 py-0.2 rounded font-semibold">
                          Gemini 3.7 Flash
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Automatically suggests department, priority level, and urgency reasoning.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRunAiTriage}
                    disabled={isAnalyzing}
                    className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 transition"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Analyze</span>
                      </>
                    )}
                  </button>
                </div>

                {/* AI Result Card */}
                {aiTriageResult && (
                  <div className="mt-3 pt-3 border-t border-sky-200/70 text-xs space-y-1.5 text-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sky-900">Suggested Priority:</span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        aiTriageResult.suggestedPriority === 'critical'
                          ? 'bg-rose-100 text-rose-700 border border-rose-300'
                          : aiTriageResult.suggestedPriority === 'high'
                          ? 'bg-amber-100 text-amber-700 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      }`}>
                        {aiTriageResult.suggestedPriority.toUpperCase()}
                      </span>
                      <span className="text-slate-500 text-[11px]">({aiTriageResult.confidenceScore}% confidence)</span>
                    </div>
                    <p className="text-[11px] text-slate-700">
                      <span className="font-semibold text-slate-900">Urgency Assessment: </span>
                      {aiTriageResult.urgencyReason}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-4 py-2"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition"
                >
                  <span>Continue to Location</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: LOCATION PICKER */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">3. Select problem location</h3>
                <p className="text-xs text-slate-500 mt-0.5">Choose your neighborhood or type the exact street address.</p>
              </div>

              {/* Neighborhood Quick Presets */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Quick Select Area (Bangalore Municipal Zones):
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {neighborhoodPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectNeighborhood(preset)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition ${
                        area === preset.area
                          ? 'bg-sky-600 text-white border-sky-600 font-semibold shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      }`}
                    >
                      {preset.area}
                    </button>
                  ))}
                </div>
              </div>

              {/* Address input */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Street Address / Road Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. 100ft Road, Opposite Metro Pillar 182"
                      className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 pl-8 focus:outline-none focus:border-sky-500 focus:bg-white text-slate-900"
                    />
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Prominent Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near Bethany High School"
                      className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500 focus:bg-white text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      GPS Coordinates (Auto-detected)
                    </label>
                    <div className="text-xs bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-600 font-mono">
                      {lat.toFixed(4)}, {lng.toFixed(4)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-4 py-2"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleProceedToReview}
                  disabled={isCheckingDuplicates}
                  className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition"
                >
                  {isCheckingDuplicates ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Checking Duplicates...</span>
                    </>
                  ) : (
                    <>
                      <span>Continue to Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: DESCRIPTION, DUPLICATE WARNING & SUBMISSION */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">4. Final Details & Submission</h3>
                <p className="text-xs text-slate-500 mt-0.5">Describe what is happening so workers can bring proper equipment.</p>
              </div>

              {/* Duplicate Warning Banner if similar reports detected nearby */}
              {duplicates.length > 0 && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-amber-950">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Potential Duplicate Incident Detected Nearby</span>
                  </div>
                  <p className="text-[11px] text-amber-800">
                    {duplicates.length} similar {category} report(s) exist within 500m. Submitting will link your corroboration to the active dispatch team.
                  </p>
                  <div className="bg-white/80 rounded-lg p-2 border border-amber-200 space-y-1">
                    {duplicates.slice(0, 2).map((dup, i) => (
                      <div key={i} className="text-[11px] flex items-center justify-between">
                        <span className="font-semibold">{dup.ticketNumber}: {dup.title}</span>
                        <span className="text-amber-700 font-bold">{dup.confidenceScore}% Match</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Title & Description */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Problem Summary / Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Hazardous pothole in middle lane causing traffic snarl"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:border-sky-500 focus:bg-white text-slate-900 font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Detailed Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Occurred after heavy morning rain. Water pooling makes depth invisible to two-wheelers."
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-sky-500 focus:bg-white text-slate-900"
                  />
                </div>

                {/* Citizen Contact & Anonymous Toggle */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">Submit Anonymously</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={anonymous}
                        onChange={(e) => setAnonymous(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sky-600"></div>
                    </label>
                  </div>

                  {!anonymous && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="text-[11px] font-medium text-slate-600 block mb-0.5">
                          Your Name
                        </label>
                        <input
                          type="text"
                          value={citizenName}
                          onChange={(e) => setCitizenName(e.target.value)}
                          placeholder="e.g. Aditya Rao"
                          className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-sky-500 text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-slate-600 block mb-0.5">
                          Phone (for SMS updates)
                        </label>
                        <input
                          type="text"
                          value={citizenPhone}
                          onChange={(e) => setCitizenPhone(e.target.value)}
                          placeholder="+91 98450 XXXXX"
                          className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-sky-500 text-slate-900"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-4 py-2"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-md transition"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Transmitting Report...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t.submitReport}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: SUBMISSION SUCCESS & UNIQUE TICKET CONFIRMATION */}
          {step === 5 && submittedReport && (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">Your report has been received!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Municipal operations have logged this issue and notified the responsible department.
                </p>
              </div>

              {/* Unique Ticket ID Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-md mx-auto">
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 block mb-1">
                  Unique Tracking Ticket ID
                </span>
                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-xl font-extrabold text-sky-700 tracking-wider">
                    {submittedReport.ticketNumber}
                  </span>
                  <button
                    onClick={handleCopyTicket}
                    className="p-1.5 text-slate-500 hover:text-sky-600 rounded-lg hover:bg-slate-200 transition"
                    title="Copy Ticket ID"
                  >
                    {copiedTicket ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  Assigned to <span className="font-semibold text-slate-700">{submittedReport.departmentId?.replace('dept-', '').toUpperCase()} Department</span> • SLA Target: {submittedReport.slaHours} Hours
                </p>
              </div>

              {/* Transparent Timeline Preview */}
              <div className="pt-2 text-left max-w-md mx-auto">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Next Lifecycle Stages:
                </span>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 border-t border-slate-200 pt-3">
                  <span className="text-sky-600 font-bold">1. Reported ✓</span>
                  <span className="text-slate-400">2. Review</span>
                  <span className="text-slate-400">3. Worker Dispatched</span>
                  <span className="text-slate-400">4. Resolved</span>
                </div>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-6 py-2.5 rounded-xl shadow-sm transition"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
