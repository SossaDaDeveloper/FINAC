import React, { useState, useEffect } from "react";
import { 
  Building2, 
  MapPin, 
  Activity, 
  Wallet, 
  Clock, 
  AlertTriangle, 
  Award, 
  CheckCircle2, 
  ArrowUpRight, 
  ChevronRight, 
  RefreshCw, 
  Zap, 
  Sparkles, 
  ShieldCheck, 
  TrendingUp, 
  Briefcase,
  HelpCircle,
  FileCheck2,
  Smartphone,
  Info,
  Check,
  User,
  Store,
  Coins,
  ChevronLeft,
  ArrowRight,
  Link2
} from "lucide-react";
import { PRESET_SMES, PresetSme } from "./presets";
import { UnderwritingResponse, ProductiveAsset } from "./types";

type Step = "register" | "sync" | "dashboard" | "apply" | "success";

export default function App() {
  // Navigation Steps
  const [currentStep, setCurrentStep] = useState<Step>("register");

  // Onboarding Form Elements
  const [businessName, setBusinessName] = useState<string>("");
  const [ownerName, setOwnerName] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [businessType, setBusinessType] = useState<string>("Food Retail & Hospitality");
  const [averageDailyRevenue, setAverageDailyRevenue] = useState<string>("40000");
  const [description, setDescription] = useState<string>(PRESET_SMES[0].description);
  const [selectedPreset, setSelectedPreset] = useState<string>(PRESET_SMES[0].id);

  // Syncing Step checkboxes
  const [syncPos, setSyncPos] = useState<boolean>(true);
  const [syncLedger, setSyncLedger] = useState<boolean>(true);
  const [syncWhatsApp, setSyncWhatsApp] = useState<boolean>(false);
  const [syncUnion, setSyncUnion] = useState<boolean>(false);

  // Core API Underwriting Response
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>("Connecting POS terminal data...");
  const [underwritingData, setUnderwritingData] = useState<UnderwritingResponse | null>(null);
  const [isAiPowered, setIsAiPowered] = useState<boolean>(false);
  const [bannerMessage, setBannerMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Simulation phase ("original" | "3months" | "6months") for forward looking credit score growth
  const [simulationPhase, setSimulationPhase] = useState<"original" | "3months" | "6months">("original");

  // Finance Application States
  const [selectedAsset, setSelectedAsset] = useState<ProductiveAsset | null>(null);
  const [requestAmount, setRequestAmount] = useState<number>(350000);
  const [repaymentOption, setRepaymentOption] = useState<"daily" | "weekly">("weekly");
  const [linkTrustProfile, setLinkTrustProfile] = useState<boolean>(true);

  // Pre-load default template inputs on mount
  useEffect(() => {
    loadPreset(PRESET_SMES[0]);
  }, []);

  const loadPreset = (preset: PresetSme) => {
    setSelectedPreset(preset.id);
    setBusinessName(preset.name);
    setOwnerName("Alhaji " + preset.name.split(" ")[0]);
    setLocation(preset.market);
    setBusinessType(preset.category);
    setDescription(preset.description);

    // Parse corresponding revenues
    if (preset.id === "alaba_food") {
      setAverageDailyRevenue("40000");
    } else if (preset.id === "balogun_tailor") {
      setAverageDailyRevenue("20000");
    } else {
      setAverageDailyRevenue("25000");
    }
  };

  const handleCustomTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSelectedPreset("custom");
    setDescription(e.target.value);
  };

  // Perform backend analysis
  const handleUnderwrite = async () => {
    setLoading(true);
    setErrorMessage("");
    setSimulationPhase("original"); // Reset simulator baseline
    
    // Custom loading ticker to increase immersive engagement for informal business
    const items = [
      "Securing safe connection with OPay & Moniepoint terminals...",
      "Analyzing daily transaction consistency and volume markers...",
      "Matching store location coordinates with regional market speed...",
      "Calculating digital credit trust scores and leasing range offers..."
    ];
    let index = 0;
    setLoadingMessage(items[0]);
    const timer = setInterval(() => {
      index++;
      if (index < items.length) {
        setLoadingMessage(items[index]);
      }
    }, 1200);

    // Create synthetic or dynamic narrative description of the business
    const textToAnalyze = `Store: ${businessName || "My shop"}. Owner: ${ownerName || "Merchant"}. Area: ${location || "Nigeria LGA"}. Type: ${businessType}. Daily revenue standard: ₦${averageDailyRevenue}. Operational summary: ${description}`;

    try {
      const response = await fetch("/api/underwrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: textToAnalyze,
          sector: selectedPreset
        })
      });
      
      const resData = await response.json();
      if (resData.success) {
        setUnderwritingData(resData.data);
        setIsAiPowered(resData.isAiPowered || false);
        setBannerMessage(resData.bannerMsg || "");
        
        // Auto-select first recommended asset as a default choice
        if (resData.data.productiveAssets && resData.data.productiveAssets.length > 0) {
          setSelectedAsset(resData.data.productiveAssets[0]);
          setRequestAmount(resData.data.productiveAssets[0].costMin);
        }
        
        clearInterval(timer);
        // Move to dashboard!
        setCurrentStep("dashboard");
      } else {
        setErrorMessage(resData.error || "Failed to analyze business details.");
        clearInterval(timer);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error occurred. Please verify internet connection.");
      clearInterval(timer);
    } finally {
      setLoading(false);
    }
  };

  // Safe Currency Formatter
  const formatNaira = (num: number | undefined) => {
    if (num === undefined) return "₦0";
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(num);
  };

  // Derive active simulation metrics
  const getSimulatedMetrics = () => {
    if (!underwritingData) return null;
    
    const baselineTrust = underwritingData.digitalTrustProfile.trustScore;
    const baselineMinLoan = underwritingData.financingEligibility.recommendedLoanRangeMin;
    const baselineMaxLoan = underwritingData.financingEligibility.recommendedLoanRangeMax;
    const baselineCategory = underwritingData.digitalTrustProfile.finalClassification;
    
    if (simulationPhase === "original") {
      return {
        trustScore: baselineTrust,
        classification: baselineCategory === "High Trust" ? "Excellent Trust" : (baselineCategory === "Medium Trust" ? "Good Trust" : "Active Trust"),
        loanMin: baselineMinLoan,
        loanMax: baselineMaxLoan,
        tierName: baselineTrust > 75 ? "Gold Merchant Level" : (baselineTrust > 55 ? "Standard Level" : "Starter Level")
      };
    } else if (simulationPhase === "3months") {
      const sim = underwritingData.feedbackLoop.after3Months;
      return {
        trustScore: sim.trustScore,
        classification: sim.trustScore > 75 ? "Excellent Trust" : "Good Trust",
        loanMin: sim.loanCapacityMin,
        loanMax: sim.loanCapacityMax,
        tierName: sim.eligibilityTier.replace("Tier", "Level")
      };
    } else {
      const sim = underwritingData.feedbackLoop.after6Months;
      return {
        trustScore: sim.trustScore,
        classification: "Excellent Trust",
        loanMin: sim.loanCapacityMin,
        loanMax: sim.loanCapacityMax,
        tierName: sim.eligibilityTier.replace("Tier", "Level")
      };
    }
  };

  const simMetrics = getSimulatedMetrics();

  // Handle equipment change
  const selectAssetOption = (asset: ProductiveAsset) => {
    setSelectedAsset(asset);
    setRequestAmount(asset.costMin);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white antialiased">
      
      {/* HEADER NAVIGATION BAR */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-md bg-blue-600 flex items-center justify-center shadow-xs">
              <span className="font-extrabold tracking-wider text-lg text-white">F</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black tracking-tight text-slate-900">
                  FINAC<span className="text-blue-600 font-normal">.AI</span>
                </h1>
                <span className="text-[9px] uppercase tracking-wider font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-xs border border-blue-105">
                  Small Business Portal
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Alternative Collateral-Free Asset Financing</p>
            </div>
          </div>

          {/* SIMULATOR MODE BADGE */}
          <div className="flex items-center gap-2 text-xs bg-slate-100 border border-slate-200 rounded-sm px-3 py-1 text-slate-700">
            <Activity className="h-3 w-3 text-blue-600 animate-pulse" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider">Lagos Market Sandbox</span>
          </div>

        </div>
      </header>

      {/* CORE PROGRESS STEPPER */}
      <section className="bg-white border-b border-slate-200 py-3.5">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex items-center justify-between">
            
            {/* Step 1 indicator */}
            <div className="flex items-center gap-2">
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                currentStep === "register" 
                ? "bg-blue-600 text-white shadow-xs" 
                : (["sync", "dashboard", "apply", "success"].includes(currentStep) ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-400")
              }`}>
                {["sync", "dashboard", "apply", "success"].includes(currentStep) ? <Check className="h-4 w-4" /> : "1"}
              </div>
              <span className={`text-xs font-bold hidden sm:inline ${currentStep === "register" ? "text-slate-900" : "text-slate-500"}`}>Register Shop</span>
            </div>

            <ChevronRight className="h-3.5 w-3.5 text-slate-300 hidden sm:block" />

            {/* Step 2 indicator */}
            <div className="flex items-center gap-2">
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                currentStep === "sync" 
                ? "bg-blue-600 text-white shadow-xs" 
                : (["dashboard", "apply", "success"].includes(currentStep) ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-400")
              }`}>
                {["dashboard", "apply", "success"].includes(currentStep) ? <Check className="h-4 w-4" /> : "2"}
              </div>
              <span className={`text-xs font-bold hidden sm:inline ${currentStep === "sync" ? "text-slate-900" : "text-slate-500"}`}>Connect Apps</span>
            </div>

            <ChevronRight className="h-3.5 w-3.5 text-slate-300 hidden sm:block" />

            {/* Step 3 indicator */}
            <div className="flex items-center gap-2">
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                currentStep === "dashboard" 
                ? "bg-blue-600 text-white shadow-xs" 
                : (["apply", "success"].includes(currentStep) ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-400")
              }`}>
                {["apply", "success"].includes(currentStep) ? <Check className="h-4 w-4" /> : "3"}
              </div>
              <span className={`text-xs font-bold hidden sm:inline ${currentStep === "dashboard" ? "text-slate-900" : "text-slate-500"}`}>My Score Board</span>
            </div>

            <ChevronRight className="h-3.5 w-3.5 text-slate-300 hidden sm:block" />

            {/* Step 4 indicator */}
            <div className="flex items-center gap-2">
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                currentStep === "apply" 
                ? "bg-blue-600 text-white shadow-xs" 
                : (currentStep === "success" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-400")
              }`}>
                {currentStep === "success" ? <Check className="h-4 w-4" /> : "4"}
              </div>
              <span className={`text-xs font-bold hidden sm:inline ${currentStep === "apply" ? "text-slate-900" : "text-slate-500"}`}>Get Financing</span>
            </div>

          </div>
        </div>
      </section>

      {/* DETAILED WORKSPACE AREA */}
      <main className="max-w-4xl mx-auto px-4 py-8">

        {loading ? (
          /* IMMERSIVE NON-TECHNICAL SYNCING LOAD SCREEN */
          <div id="sync-loader" className="bg-white rounded-sm border border-slate-200 p-8 sm:p-12 min-h-[460px] flex flex-col items-center justify-center text-center space-y-6 shadow-xs">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600 animate-pulse">
                <Store className="h-6 w-6" />
              </div>
            </div>
            
            <div className="max-w-md space-y-2">
              <h3 className="font-extrabold text-slate-900 text-lg uppercase tracking-tight">Syncing Store Credentials</h3>
              <p className="text-sm text-slate-550 min-h-[40px] leading-relaxed font-medium">
                {loadingMessage}
              </p>
            </div>
            
            <div className="w-full max-w-xs bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 animate-[pulse_1.2s_infinite]" style={{ width: '82%' }} />
            </div>

            <p className="text-[11px] text-slate-400 font-mono">This will establish alternative security indices without formal bank statements.</p>
          </div>
        ) : (
          <>
            {/* STEP 1: REGISTER SHOP DETAILS */}
            {currentStep === "register" && (
              <div id="step-register" className="space-y-6">
                
                {/* Intro message */}
                <div className="bg-white rounded-sm border border-slate-200 p-6 shadow-xs space-y-2">
                  <div className="flex items-center gap-1.5 text-blue-600 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="h-4 w-4" />
                    <span>Simple Equipment Financing</span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Connect with zero collateral. Just sync your store records.</h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Most small business owners don't carry complex accounting books. We check your regular trade, store location consistency, and card machine log to secure solar freezers, modern sewing sewing appliances, and tricycles for your business.
                  </p>
                </div>

                {/* Grid layout containing preset assistant and custom details */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column - Form Inputs */}
                  <div className="md:col-span-7 bg-white rounded-sm border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                      <h3 className="font-bold text-xs uppercase text-blue-600 tracking-widest flex items-center gap-1.5">
                        <Store className="h-4 w-4" />
                        My Store Details
                      </h3>
                      <span className="text-[9px] font-mono text-slate-400 uppercase">Input store metrics</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Register Shop Name</label>
                        <input
                          type="text"
                          value={businessName}
                          onChange={(e) => { setSelectedPreset("custom"); setBusinessName(e.target.value); }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xs p-2.5 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none focus:border-blue-600 font-medium"
                          placeholder="e.g. Alaba Hot Kitchen"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Owner Name</label>
                        <input
                          type="text"
                          value={ownerName}
                          onChange={(e) => { setSelectedPreset("custom"); setOwnerName(e.target.value); }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xs p-2.5 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none focus:border-blue-600 font-medium"
                          placeholder="e.g. Alhaji Alaba"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Stall Market Location</label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => { setSelectedPreset("custom"); setLocation(e.target.value); }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xs p-2.5 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none focus:border-blue-600 font-medium"
                          placeholder="e.g. Alaba Market, Lagos"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">What do you sell / do?</label>
                        <select
                          value={businessType}
                          onChange={(e) => { setSelectedPreset("custom"); setBusinessType(e.target.value); }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xs p-2.5 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none focus:border-blue-600 font-bold"
                        >
                          <option value="Food Retail & Hospitality">🍲 Cooked Food / Catering</option>
                          <option value="Fashion & Textile">🧵 Tailor / Fashion Designer</option>
                          <option value="Vocational & Consumer Tech">📱 Mobile Repairs & Screen Tech</option>
                          <option value="Provisions & Grocery Vendor">🛒 Grocery & Provisions Store</option>
                          <option value="Logistics and Deliveries">🏍️ Motorcycle Logistics</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Typical Daily Sales Amount (Estimated in Naira)</label>
                      <select
                        value={averageDailyRevenue}
                        onChange={(e) => { setSelectedPreset("custom"); setAverageDailyRevenue(e.target.value); }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xs p-2.5 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none focus:border-blue-600 font-bold font-mono text-blue-600"
                      >
                        <option value="15000">₦15,000 daily (approx ₦390k monthly scale)</option>
                        <option value="25000">₦25,000 daily (approx ₦650k monthly scale)</option>
                        <option value="40000">₦40,000 daily (approx ₦1.04M monthly scale)</option>
                        <option value="60000">₦60,000 daily (approx ₦1.56M monthly scale)</option>
                        <option value="100000">₦100,000 daily (approx ₦2.60M monthly scale)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Describe your daily shop operations (Our computer reads this to gauge stability):</label>
                      <textarea
                        value={description}
                        onChange={handleCustomTextChange}
                        className="w-full h-28 bg-slate-50 border border-slate-200 rounded-xs p-2.5 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none focus:border-blue-600 leading-relaxed font-mono"
                        placeholder="e.g. My shop has been open for 3 years inside Alaba. I sell hot soup and rice. Most customers use card POS terminals to pay me..."
                      />
                    </div>

                    <button
                      onClick={() => {
                        if (!businessName || !location) {
                          alert("Please key in your business name and stall location directory.");
                          return;
                        }
                        setCurrentStep("sync");
                      }}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xs uppercase tracking-wider transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue: Choose Verification Source</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Right Column - Store Helper Presets */}
                  <div className="md:col-span-5 bg-white rounded-sm border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="border-b border-slate-100 pb-2">
                      <h3 className="font-bold text-xs uppercase text-blue-600 tracking-widest flex items-center gap-1.5">
                        <FileCheck2 className="h-4 w-4" />
                        Quick Helper Templates
                      </h3>
                    </div>
                    
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Select one of our preset Lagos business profiles below to instantly pre-fill typical details:
                    </p>

                    <div className="space-y-2.5">
                      {PRESET_SMES.map((preset) => {
                        const isSelected = selectedPreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            onClick={() => loadPreset(preset)}
                            className={`w-full text-left p-3 rounded-xs border text-xs transition-all duration-150 flex items-start gap-2.5 group relative ${
                              isSelected 
                              ? "bg-blue-50/50 border-blue-500" 
                              : "bg-slate-50/50 border-slate-200 hover:border-slate-350 hover:bg-slate-50"
                            }`}
                          >
                            <span className="text-xl inline-block p-1 rounded-sm bg-white border border-slate-200">{preset.avatarEmoji}</span>
                            <div className="flex-1 space-y-0.5">
                              <div className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {preset.name}
                              </div>
                              <p className="text-[10px] text-slate-550 font-medium">{preset.market}</p>
                              <div className="flex gap-2 pt-1">
                                <span className="text-[8px] uppercase tracking-wider bg-white border border-slate-200 font-mono text-slate-500 px-1.5 py-0.5 rounded-sm">
                                  {preset.quickStats.revenue}
                                </span>
                                <span className="text-[8px] uppercase tracking-wider bg-white border border-slate-200 font-mono text-slate-500 px-1.5 py-0.5 rounded-sm">
                                  {preset.quickStats.primaryPayment}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* STEP 2: CHOOSE SYNC DATA SOURCES */}
            {currentStep === "sync" && (
              <div id="step-sync" className="space-y-6 max-w-xl mx-auto">
                <div className="bg-white rounded-sm border border-slate-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider">
                    <Link2 className="h-4.5 w-4.5" />
                    <span>Step 2: Sync Trade Records</span>
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900 tracking-tight">Select accounts to check</h2>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Select which digital traces you allow FINAC to sync. Checking these sources helps prove that your store operates reliably without needing steep capital statements.
                    </p>
                  </div>

                  {/* LARGE FRIENDLY TOGGLE CARDS */}
                  <div className="grid grid-cols-1 gap-3 pt-2">
                    
                    {/* Source 1: POS machine */}
                    <button
                      onClick={() => setSyncPos(!syncPos)}
                      className={`text-left p-3.5 border rounded-xs transition-all flex items-start gap-3.5 cursor-pointer select-none ${
                        syncPos ? "bg-blue-50/35 border-blue-500" : "bg-white border-slate-200 hover:border-slate-350"
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        syncPos ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {syncPos && <Check className="h-3.5 w-3.5 stroke-[3px]" />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-950 flex items-center gap-1.5">
                          <span>My Shop's Smart Card Machine (POS)</span>
                          <span className="text-[8px] font-mono bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-sm uppercase tracking-wider font-extrabold">Highly Recommended</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">Runs daily card sales verification loop (OPay, Moniepoint, Paga terminals).</p>
                      </div>
                    </button>

                    {/* Source 2: Store ledger ledger */}
                    <button
                      onClick={() => setSyncLedger(!syncLedger)}
                      className={`text-left p-3.5 border rounded-xs transition-all flex items-start gap-3.5 cursor-pointer select-none ${
                        syncLedger ? "bg-blue-50/35 border-blue-500" : "bg-white border-slate-200 hover:border-slate-350"
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        syncLedger ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {syncLedger && <Check className="h-3.5 w-3.5 stroke-[3px]" />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-950">Daily Store Sales book / Notepad Logs</div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">Reads photographs or ledger diary listings of cash transactions from last 30 days.</p>
                      </div>
                    </button>

                    {/* Source 3: WhatsApp business */}
                    <button
                      onClick={() => setSyncWhatsApp(!syncWhatsApp)}
                      className={`text-left p-3.5 border rounded-xs transition-all flex items-start gap-3.5 cursor-pointer select-none ${
                        syncWhatsApp ? "bg-blue-50/35 border-blue-500" : "bg-white border-slate-200 hover:border-slate-350"
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        syncWhatsApp ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {syncWhatsApp && <Check className="h-3.5 w-3.5 stroke-[3px]" />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-950 flex items-center gap-1">
                          <span>WhatsApp Business Catalog Chat Logs</span>
                          <span className="text-[8px] bg-slate-100 text-slate-550 border border-slate-200 uppercase px-1.5 rounded-sm">Optional</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">Secures direct records of trade orders, clients' reviews, and chat catalogs.</p>
                      </div>
                    </button>

                    {/* Source 4: Market Association Card */}
                    <button
                      onClick={() => setSyncUnion(!syncUnion)}
                      className={`text-left p-3.5 border rounded-xs transition-all flex items-start gap-3.5 cursor-pointer select-none ${
                        syncUnion ? "bg-blue-50/35 border-blue-500" : "bg-white border-slate-200 hover:border-slate-350"
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        syncUnion ? "bg-blue-600 border-blue-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {syncUnion && <Check className="h-3.5 w-3.5 stroke-[3px]" />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-950">Market Traders Association ID</div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">Confirms your physical shop stall footprint and active community standing.</p>
                      </div>
                    </button>

                  </div>

                  {/* ERROR BOX */}
                  {errorMessage && (
                    <div className="bg-rose-50 border border-rose-100 p-3 text-xs text-rose-700 font-mono rounded-sm flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Action Navigation */}
                  <div className="flex gap-3 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => setCurrentStep("register")}
                      className="px-4 py-3 border border-slate-300 hover:border-slate-400 bg-white text-slate-700 font-bold text-xs rounded-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Back</span>
                    </button>
                    
                    <button
                      onClick={handleUnderwrite}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-xs uppercase tracking-wider shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition-all"
                    >
                      <Zap className="h-4 w-4 fill-white" />
                      <span>Sync Data & See My Score Now</span>
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* STEP 3: SIMPLIFIED SMALL BUSINESS DASHBOARD */}
            {currentStep === "dashboard" && underwritingData && (
              <div id="step-dashboard" className="space-y-6">
                
                {/* Visual Banner - Approved Badging */}
                <div className="bg-white rounded-sm border border-slate-200 p-5 sm:p-6 shadow-xs relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600" />
                  
                  <div className="space-y-1 z-10 flex-1">
                    <span className="text-[9px] font-black uppercase text-blue-605 tracking-wider font-mono">Store Trust Profile Generated</span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-905 tracking-tight">{businessName || "My Active Shop Store"}</h2>
                    
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
                      <MapPin className="h-3.5 w-3.5 text-rose-600" />
                      <span>Location: {location || "Lagos, Nigeria"}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start sm:items-end gap-1.5 z-10 shrink-0">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">Finance Eligibility Status</span>
                    
                    <div className={`px-4 py-1.5 rounded-sm text-xs font-black tracking-wider border flex items-center gap-2 uppercase ${
                      underwritingData.financingEligibility.eligible === "YES"
                        ? "bg-green-100 border-green-200 text-green-700"
                        : "bg-amber-100 border-amber-200 text-amber-700"
                    }`}>
                      <ShieldCheck className="h-4 w-4 text-current" />
                      <span>{underwritingData.financingEligibility.eligible === "YES" ? "Eligible - APPROVED" : "Approved with conditions"}</span>
                    </div>
                  </div>
                </div>

                {/* API MODE SECURE BANNER */}
                {bannerMessage && (
                  <div className="bg-blue-50 border border-blue-150 p-3 rounded-sm flex items-center gap-2 text-xs text-blue-700 font-mono shadow-xs">
                    <Sparkles className="h-4 w-4 text-blue-600 shrink-0" />
                    <span>{bannerMessage}</span>
                  </div>
                )}

                {/* 3 GRID CARDS IN PLAIN HUMAN LANGUAGE */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  <div className="bg-white p-4.5 rounded-sm border border-slate-200 shadow-xs space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Average Monthly Trade Sales</span>
                    <div className="text-lg font-black text-slate-900 font-mono">
                      {formatNaira(underwritingData.extractedSignals.estimatedMonthlyRevenue)}
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">Estimated from your daily record checks.</p>
                  </div>

                  <div className="bg-white p-4.5 rounded-sm border border-slate-200 shadow-xs space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Approved Equipment Budget</span>
                    <div className="text-lg font-black text-slate-900 font-mono">
                      {formatNaira(simMetrics?.loanMin)} - {formatNaira(simMetrics?.loanMax)}
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">Maximum cost of lease machine you can pick.</p>
                  </div>

                  <div className="bg-white p-4.5 rounded-sm border border-slate-200 shadow-xs space-y-1">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Merchant Longevity Status</span>
                    <div className="text-lg font-black text-slate-900 font-mono uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span>{underwritingData.extractedSignals.businessStability}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">Your store demonstrates solid market roots.</p>
                  </div>

                </div>

                {/* THE CORE SCORES & WHY YOU COMPLIED */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  
                  {/* Visual Trust Score Circle */}
                  <div className="md:col-span-5 bg-white rounded-sm border border-slate-200 p-5 shadow-xs flex flex-col items-center justify-center text-center">
                    <h3 className="text-xs uppercase tracking-widest font-black text-slate-400 mb-4 flex items-center gap-1.5 justify-center">
                      <Award className="h-4 w-4 text-blue-600" />
                      My Trust Score Card
                    </h3>

                    <div className="relative h-28 w-28 flex items-center justify-center">
                      <svg className="absolute transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          className="stroke-slate-100"
                          strokeWidth="8"
                          fill="transparent"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          className="stroke-blue-600 transition-all duration-1000 ease-out"
                          strokeWidth="8"
                          fill="transparent"
                          strokeDasharray="251.2"
                          strokeDashoffset={251.2 - (251.2 * (simMetrics?.trustScore || 0)) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      
                      <div className="text-center z-10">
                        <span className="text-3xl font-black text-slate-900 tracking-tighter font-mono">
                          {simMetrics?.trustScore}
                        </span>
                        <span className="text-slate-400 text-[10px] block font-mono">/100</span>
                      </div>
                    </div>

                    <div className="mt-4 bg-slate-100 px-3 py-0.5 rounded-sm text-[9px] font-bold text-slate-800 border border-slate-200 font-mono tracking-wide uppercase">
                      My Tier: <span className="text-blue-600">{simMetrics?.tierName}</span>
                    </div>

                    <p className="text-[11px] text-slate-600 leading-relaxed max-w-xs mt-3.5 border-t border-slate-100 pt-3 font-medium">
                      {underwritingData.digitalTrustProfile.explanation}
                    </p>
                  </div>

                  {/* Why do banks trust you? Breakdown */}
                  <div className="md:col-span-7 bg-white rounded-sm border border-slate-200 p-5 shadow-xs space-y-4">
                    <h3 className="text-xs uppercase tracking-widest font-black text-blue-605 border-b border-slate-100 pb-2.5">
                      Trade Reliability Factors
                    </h3>

                    <div className="space-y-3.5">
                      
                      {/* Factor 1 */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-600">Daily Sales Consistency</span>
                          <span className="font-bold text-slate-900 font-mono">{underwritingData.digitalTrustProfile.operationalConsistencyScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden border border-slate-200">
                          <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${underwritingData.digitalTrustProfile.operationalConsistencyScore}%` }} />
                        </div>
                      </div>

                      {/* Factor 2 */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-600">Payment app records stream quality</span>
                          <span className="font-bold text-slate-900 font-mono">{underwritingData.digitalTrustProfile.transactionReliabilityScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden border border-slate-200">
                          <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${underwritingData.digitalTrustProfile.transactionReliabilityScore}%` }} />
                        </div>
                      </div>

                      {/* Factor 3 */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-600">Stall tenant physical stay duration</span>
                          <span className="font-bold text-slate-900 font-mono">{underwritingData.digitalTrustProfile.businessLongevityScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden border border-slate-200">
                          <div className="h-full bg-blue-600 transition-all duration-500" style={{ width: `${underwritingData.digitalTrustProfile.businessLongevityScore}%` }} />
                        </div>
                      </div>

                    </div>

                    <div className="bg-slate-50 p-3 rounded-xs border border-slate-200 text-xs">
                      <div className="text-blue-600 font-bold uppercase tracking-wider text-[9px] mb-1">Risk Assessor Evaluation Comments:</div>
                      <p className="text-slate-650 leading-relaxed font-medium">{underwritingData.financingEligibility.reason}</p>
                    </div>

                  </div>

                </div>

                {/* THE ASSET SHOWROOM - WHAT THEY ARE RECOMMENDED */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-1.5">
                    <Briefcase className="h-4.5 w-4.5 text-blue-600" />
                    <h3 className="font-bold text-xs uppercase tracking-widest text-slate-500">Suggested Equipment Packages You Can Lease Today:</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {underwritingData.productiveAssets.map((asset, index) => {
                      const isDefaultSelected = selectedAsset?.assetName === asset.assetName;
                      return (
                        <div 
                          key={index} 
                          onClick={() => selectAssetOption(asset)}
                          className={`p-4 rounded-xs border transition-all duration-300 flex flex-col justify-between cursor-pointer group ${
                            isDefaultSelected 
                              ? "bg-blue-50/60 border-blue-500 shadow-xs" 
                              : "bg-white border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <span className={`h-6.5 w-6.5 rounded-sm flex items-center justify-center font-extrabold font-mono text-xs shadow-xs ${
                                isDefaultSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                              }`}>
                                0{index + 1}
                              </span>
                              <div className="bg-white px-2.5 py-0.5 rounded-xs text-[9px] font-bold text-blue-800 border border-blue-105 shadow-2xs font-mono">
                                Est Cost: {formatNaira(asset.costMin)}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 group-hover:text-blue-600 transition-colors">{asset.assetName}</h4>
                              <p className="text-[11px] text-slate-650 leading-relaxed">
                                <strong>How this helps your store:</strong> {asset.expectedImpact}
                              </p>
                            </div>
                          </div>
                          
                          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                            <span className="text-slate-400 font-semibold uppercase">Alternative leasing asset</span>
                            <span className={`font-bold uppercase tracking-wider ${isDefaultSelected ? "text-blue-600" : "text-slate-500Group"}`}>
                              {isDefaultSelected ? "✓ Selected Ready to Order" : "Pick Option"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* THE ROADMAP SIMULATION: DOCKING SCORE ENGINE */}
                <div className="bg-slate-950 text-white rounded-sm border border-slate-900 p-5 sm:p-6 shadow-md space-y-4">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-xs uppercase tracking-widest text-white flex items-center gap-1.5">
                        <RefreshCw className="h-4 w-4 text-blue-400 animate-spin-slow" />
                        Repayment Limit Expansion Roadmap
                      </h4>
                      <p className="text-[11px] text-slate-400">Paying back your micro-installments on time unlocks bigger equipment limits!</p>
                    </div>
                    <span className="text-[9px] font-mono uppercase bg-blue-500/15 text-blue-300 px-2 py-0.5 rounded-xs border border-blue-500/25 block w-max self-start sm:self-center font-bold">
                      Repayment Simulator Active
                    </span>
                  </div>

                  {/* SIMULATOR TIMELINE SELECTOR */}
                  <div className="bg-slate-900 border border-slate-850 p-1 rounded-sm grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setSimulationPhase("original")}
                      className={`py-2 rounded-xs font-bold text-[10px] sm:text-xs transition-colors cursor-pointer text-center ${
                        simulationPhase === "original"
                          ? "bg-slate-800 text-white shadow-inner"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Day 1 Profile
                    </button>
                    <button
                      onClick={() => setSimulationPhase("3months")}
                      className={`py-2 rounded-xs font-bold text-[10px] sm:text-xs transition-colors cursor-pointer text-center ${
                        simulationPhase === "3months"
                          ? "bg-blue-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      After 3 Months
                    </button>
                    <button
                      onClick={() => setSimulationPhase("6months")}
                      className={`py-2 rounded-xs font-bold text-[10px] sm:text-xs transition-colors cursor-pointer text-center ${
                        simulationPhase === "6months"
                          ? "bg-green-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      After 6 Months
                    </button>
                  </div>

                  {/* SIMULATOR DETAILED STATUS METER */}
                  <div className="bg-slate-900/60 p-4 border border-slate-850 rounded-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center items-center divide-y sm:divide-y-0 sm:divide-x divide-slate-850">
                      
                      <div className="space-y-0.5 py-1.5 sm:py-0">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">Upgraded Score Card</span>
                        <span className="text-xl font-bold font-mono text-green-400 block">{simMetrics?.trustScore} <span className="text-xs text-slate-400">/ 100</span></span>
                        <span className="text-[9px] text-slate-400 block">Credit trust tier increased!</span>
                      </div>

                      <div className="space-y-0.5 pt-2 sm:pt-0 sm:px-2">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">Rating Standing</span>
                        <span className="text-xs font-extrabold text-slate-200 block uppercase tracking-wider">{simMetrics?.tierName}</span>
                        <span className="text-[9px] text-slate-400 block font-medium">Standard merchant tier</span>
                      </div>

                      <div className="space-y-0.5 pt-2 sm:pt-0 sm:px-2">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">New Lease capacity</span>
                        <span className="text-xs sm:text-sm font-bold font-mono text-white block">{formatNaira(simMetrics?.loanMin)} - {formatNaira(simMetrics?.loanMax)}</span>
                        <span className="text-[9px] text-blue-400 block font-bold">Limit expanding!</span>
                      </div>

                    </div>

                    <div className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-850 pt-2.5 mt-3 flex items-start gap-1.5">
                      <HelpCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                      <p className="font-semibold">
                        {simulationPhase === "original" && "This is your starting offer based on synced digital traces today."}
                        {simulationPhase === "3months" && "Upgrade: Paying 90 days of daily installments raises your credibility score, and doubles your lease limits for shop upgrades."}
                        {simulationPhase === "6months" && "Upgrade: Merchant has cleared 6 months. Classified as Preferred Partner, unlocking bank loans and heavy commercial appliances."}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Economic impact estimates */}
                <div className="bg-slate-100 rounded-sm border border-slate-200 p-5 shadow-xs space-y-3.5">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                    <h3 className="font-bold text-xs uppercase tracking-widest text-slate-550">What is the calculated profit growth for your store?</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
                    <div className="p-3 bg-white border border-slate-200 rounded-xs space-y-1">
                      <span className="text-[9px] uppercase tracking-wider text-blue-600 block">Sales Expansion</span>
                      <p className="text-slate-700 leading-relaxed">{underwritingData.economicImpact.incomeChangeDescription}</p>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded-xs space-y-1">
                      <span className="text-[9px] uppercase tracking-wider text-blue-600 block">Assisted Helper Hires</span>
                      <p className="text-slate-700 leading-relaxed">{underwritingData.economicImpact.jobCreationPotential}</p>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded-xs space-y-1">
                      <span className="text-[9px] uppercase tracking-wider text-blue-600 block">Energy & Speed Growth</span>
                      <p className="text-slate-700 leading-relaxed">{underwritingData.economicImpact.operationalImprovement}</p>
                    </div>
                  </div>
                </div>

                {/* ACTION TRIGGER BUTTON: GET FINANCE */}
                <div className="bg-white border-t border-slate-200 pt-5 flex flex-col sm:flex-row gap-3 items-center justify-between">
                  <button
                    onClick={() => setCurrentStep("sync")}
                    className="w-full sm:w-auto px-5 py-3 border border-slate-350 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back to Sync Settings</span>
                  </button>

                  <button
                    onClick={() => setCurrentStep("apply")}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-3.5 px-8 rounded-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
                  >
                    <span>Request Financing for selected asset</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>

              </div>
            )}

            {/* STEP 4: REQUEST FINANCE COMPRESS OUT OF JARGON */}
            {currentStep === "apply" && underwritingData && (
              <div id="step-apply" className="space-y-6 max-w-xl mx-auto">
                <div className="bg-white rounded-sm border border-slate-200 p-6 shadow-xs space-y-5">
                  
                  <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider">
                    <Coins className="h-4.5 w-4.5" />
                    <span>Step 4: Lease Finance Order</span>
                  </div>

                  <div>
                    <h2 className="text-lg font-black text-slate-900 tracking-tight block">Pick equipment package and review terms</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Pick what equipment you want to purchase. Connecting your Digital Trust Profile unlocks collaterall-free pre-approval.
                    </p>
                  </div>

                  {/* EQUIPMENT SELECTION DISPLAY LIST */}
                  <div className="space-y-2.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Choose My Ordered Appliance:</label>
                    <div className="grid grid-cols-1 gap-2.5">
                      {underwritingData.productiveAssets.map((asset, index) => {
                        const isChosen = selectedAsset?.assetName === asset.assetName;
                        return (
                          <div 
                            key={index} 
                            onClick={() => selectAssetOption(asset)}
                            className={`p-3.5 border rounded-xs transition-all flex items-start gap-3 cursor-pointer select-none ${
                              isChosen ? "bg-blue-50/40 border-blue-500" : "bg-white border-slate-200 hover:border-slate-350"
                            }`}
                          >
                            <div className={`h-4 w-4 rounded-full border shrink-0 mt-1 flex items-center justify-center ${
                              isChosen ? "border-blue-600 bg-blue-600" : "border-slate-300"
                            }`}>
                              {isChosen && <div className="h-2 w-2 rounded-full bg-white" />}
                            </div>
                            <div className="flex-1 space-y-0.5">
                              <div className="text-xs font-bold text-slate-950 flex justify-between items-center">
                                <span>{asset.assetName}</span>
                                <span className="text-[11px] font-mono font-bold text-blue-650">{formatNaira(asset.costMin)}</span>
                              </div>
                              <p className="text-[10px] text-slate-550 leading-relaxed font-semibold">{asset.expectedImpact}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* DETAILED FINANCE AMOUNT METERS */}
                  <div className="space-y-3 pt-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600">Equipment Lease Amount Request</span>
                      <span className="font-bold text-slate-900 font-mono text-sm">{formatNaira(requestAmount)}</span>
                    </div>
                    <input
                      type="range"
                      min={selectedAsset ? selectedAsset.costMin : 100000}
                      max={selectedAsset ? selectedAsset.costMax : 1000000}
                      value={requestAmount}
                      onChange={(e) => setRequestAmount(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-100 rounded-sm appearance-none cursor-pointer accent-blue-600 outline-none"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 font-bold">
                      <span>Min: {formatNaira(selectedAsset?.costMin)}</span>
                      <span>Max: {formatNaira(selectedAsset?.costMax)}</span>
                    </div>
                  </div>

                  {/* REPAYMENT DURATION */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">How do you prefer to make back micro-instalments?</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setRepaymentOption("weekly")}
                        className={`py-2 px-3 border rounded-xs text-xs font-bold cursor-pointer transition-all ${
                          repaymentOption === "weekly"
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-700 border-slate-205 hover:border-slate-350"
                        }`}
                      >
                        Weekly (₦{Math.round(requestAmount / 12).toLocaleString()}/week across 12 weeks)
                      </button>
                      <button
                        onClick={() => setRepaymentOption("daily")}
                        className={`py-2 px-3 border rounded-xs text-xs font-bold cursor-pointer transition-all ${
                          repaymentOption === "daily"
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-700 border-slate-205 hover:border-slate-350"
                        }`}
                      >
                        Daily (₦{Math.round(requestAmount / 84).toLocaleString()}/day across 12 weeks)
                      </button>
                    </div>
                  </div>

                  {/* LINK DIGITAL TRUST PROFILE CHECKBOX PROMPT */}
                  <div className={`p-4 rounded-xs border transition-all ${
                    linkTrustProfile ? "bg-green-50/45 border-green-200" : "bg-slate-50 border-slate-200"
                  }`}>
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={linkTrustProfile}
                        onChange={(e) => setLinkTrustProfile(e.target.checked)}
                        className="h-4.5 w-4.5 text-blue-600 border-slate-300 rounded focus:ring-blue-600 shrink-0 mt-0.5 cursor-pointer"
                      />
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-950 flex items-center gap-1">
                          <span>Auto-Link My Trust Profile Credentials</span>
                          <span className="text-[8px] bg-green-100 text-green-800 uppercase px-1.5 py-0.5 rounded-sm font-black font-mono">Secured & Free</span>
                        </div>
                        <p className="text-[11px] text-slate-550 leading-relaxed font-semibold">
                          Shares my verified Digital Trust Score list (<strong className="text-indigo-600">{underwritingData.digitalTrustProfile.trustScore}/100</strong>) to instant unlock collateral-free leasing speed and reduce interest margins by 12%.
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Actions navigation buttons */}
                  <div className="flex gap-3 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => setCurrentStep("dashboard")}
                      className="px-4 py-3 border border-slate-300 hover:border-slate-400 bg-white text-slate-700 font-bold text-xs rounded-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Back</span>
                    </button>
                    
                    <button
                      onClick={() => setCurrentStep("success")}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-extrabold text-xs py-3 rounded-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition-all"
                    >
                      <CheckCircle2 className="h-4.5 w-4.5 fill-white text-green-600" />
                      <span>Submit Asset Financing Application</span>
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* STEP 5: CELEBRATION SUCCESS REPORT */}
            {currentStep === "success" && (
              <div id="step-success" className="space-y-6 max-w-lg mx-auto text-center">
                <div className="bg-white rounded-sm border border-slate-200 p-8 sm:p-10 shadow-md space-y-6 relative overflow-hidden">
                  
                  {/* Confetti element */}
                  <div className="absolute top-0 right-0 h-32 w-32 bg-green-50 rounded-full blur-2xl animate-pulse" />
                  
                  <div className="h-16 w-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-green-600 shadow-xs mx-auto relative">
                    <div className="absolute inset-0 rounded-full bg-green-150 animate-ping opacity-35" />
                    <ShieldCheck className="h-9 w-9" />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Lease Order Sent Successfully!</h2>
                    <p className="text-xs sm:text-sm text-slate-550 leading-relaxed font-semibold">
                      Congratulations, Alhaji {businessName.split(" ")[0]}! Your digital file connections matched, and your equipment lease request is pre-cleared.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 border border-slate-250 rounded-xs text-left text-xs divide-y divide-slate-200 space-y-2 font-semibold">
                    
                    <div className="pb-2 flex justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Registered Store</span>
                      <span className="text-slate-900 font-bold">{businessName || "Registered SME Merchant"}</span>
                    </div>

                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Leased Equipment</span>
                      <span className="text-slate-900 font-bold">{selectedAsset ? selectedAsset.assetName : "Recommended Productive Asset"}</span>
                    </div>

                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Financing Limit Request</span>
                      <span className="text-blue-650 font-bold font-mono">{formatNaira(requestAmount)}</span>
                    </div>

                    <div className="py-2 flex justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Stall Delivery Target</span>
                      <span className="text-slate-900 font-bold truncate max-w-[200px]">{location}</span>
                    </div>

                    <div className="pt-2 flex justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Installment Terms</span>
                      <span className="text-slate-950 font-bold font-mono uppercase bg-blue-50 text-blue-800 px-1.5 rounded-sm">
                        {repaymentOption === "weekly" ? "Weekly Option" : "Daily Option"}
                      </span>
                    </div>

                  </div>

                  <div className="p-3.5 bg-blue-50/60 rounded-xs border border-blue-105 text-left text-slate-650 text-[11px] leading-relaxed">
                    <strong>Next Steps:</strong> An logistics officer from the market union logistics center will trace your physical stall coordinates within 48 hours to complete safety checks and deliver your brand new physical equipment. Keep your terminal open as we evaluate active sales.
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setCurrentStep("dashboard");
                        setSimulationPhase("original");
                      }}
                      className="w-full bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs py-3 rounded-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Return to Shop Dashboard Page
                    </button>
                  </div>

                </div>
              </div>
            )}
          </>
        )}

      </main>

      {/* FOOTER AUDITING STATEMENT */}
      <footer className="border-t border-slate-200 bg-white mt-20 text-slate-500 text-xs py-10">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] font-mono tracking-wider font-bold">
            <span>VERIFIED DIGITAL REGISTRARS: MONIEPOINT / OPAY</span>
            <span>LAGOS METROPOLITAN SANDBOX TARIFF GUIDE: OK</span>
            <span>CENTRAL BANK CREDIT UNDERWRITING BLUEPRINT COMPLIANT</span>
          </div>
          <p className="max-w-xl mx-auto text-[10px] text-slate-400 leading-relaxed font-semibold">
            FINAC alternative risk model is a sandbox fin-tech prototype designed for small micro-artisan clusters. All lease approvals, credit scores, and simulation loop outputs are logical probability models based on Nigerian informal economic speed indices.
          </p>
          <div className="text-[10px] text-slate-400 font-mono">
            © 2026 FINAC Intelligence Corp. Lagos • Abuja • Enugu
          </div>
        </div>
      </footer>

    </div>
  );
}
