import React, { createContext, useContext, useState, useEffect } from 'react';
import { Issue, UserProfile, DailyMilestone, SectorRisk, RiskLevel, IssueStatus, RepairEstimate } from '../types';

interface AppContextProps {
  issues: Issue[];
  userProfile: UserProfile;
  dailyMilestones: DailyMilestone[];
  sectors: SectorRisk[];
  isOffline: boolean;
  offlineBuffer: Omit<Issue, "id" | "createdAt" | "upvotes" | "trustVerified" | "simulatedCollaborators" | "legalEscalationBrief">[];
  selectedIssueId: string | null;
  viewMode: 'map' | 'leaderboards' | 'tasks' | 'news' | 'profile' | 'twin';
  viewingIssue: Issue | null;
  setViewingIssue: (issue: Issue | null) => void;
  toggleOfflineMode: () => void;
  setSelectedIssueId: (id: string | null) => void;
  setViewMode: (mode: 'map' | 'leaderboards' | 'tasks' | 'news' | 'profile' | 'twin') => void;
  addIssue: (issueData: {
    title: string;
    description: string;
    category: string;
    address: string;
    lat: number;
    lng: number;
    reportedBy: string;
    mediaUrl: string;
    metadataStripped: boolean;
  }) => void;
  upvoteIssue: (id: string) => void;
  toggleMilestone: (id: string) => void;
  completeMilestone: (id: string) => void;
  syncOfflineQueue: () => void;
  resetDailyMilestones: () => void;
  timeRemaining: string;
  isLoggedIn: boolean;
  isGuest: boolean;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  login: (email: string, password: string, rememberMe: boolean) => { success: boolean; error?: string };
  register: (name: string, email: string, password: string, postalCode: string, avatarUrl: string) => { success: boolean; error?: string };
  logout: () => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  triggerSound: () => void;
  latestToast: { title: string; points: number } | null;
  setLatestToast: (toast: { title: string; points: number } | null) => void;
  isIntakeOpen: boolean;
  setIsIntakeOpen: (isOpen: boolean) => void;
  deleteIssue: (id: string) => void;
  guestSubmissionsRemaining: number;
  setGuestSubmissionsRemaining: React.Dispatch<React.SetStateAction<number>>;
  guestSubmittedIssueIds: string[];
  setGuestSubmittedIssueIds: React.Dispatch<React.SetStateAction<string[]>>;
  showAuthWallModal: boolean;
  setShowAuthWallModal: (show: boolean) => void;
  detectedCoords: { lat: number; lng: number } | null;
  detectedAddress: string | null;
  triggerGeolocation: () => void;
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
  xpBannerMessage: string | null;
  setXpBannerMessage: (msg: string | null) => void;
  isNavigationOpen: boolean;
  setIsNavigationOpen: (open: boolean) => void;
  activeNavigationTab: 'leaderboard' | 'tasks' | 'news' | 'profile';
  setActiveNavigationTab: (tab: 'leaderboard' | 'tasks' | 'news' | 'profile') => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

const SEED_ISSUES: Issue[] = [
  {
    id: "indore-critical-box-v3",
    title: "Exposed High-Voltage Underground Cables",
    description: "Highly dangerous uninsulated 440V electrical connection panels exposed during municipal excavation along the pedestrian footpath. High shock risk near Vijay Nagar.",
    category: "Utilities",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Exposed electrical grid lines in pedestrian walkway can cause immediate lethal shock during damp or wet hours near Vijay Nagar.",
    status: "Pending",
    location: {
      lat: 22.7533,
      lng: 75.8937,
      address: "A.B. Road near Vijay Nagar Square, Indore, Madhya Pradesh - 452010"
    },
    postalCode: "452010",
    createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    upvotes: 142,
    reportedBy: "Vikram Rathore",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Ground level moisture sensors logged at 88%, validating high humidity flashover hazards.",
    repairEstimate: {
      cost: 1800,
      time: "2 Hours",
      materials: [
        "Heavy-duty lockable distribution doors",
        "Insulating terminal barriers",
        "Dielectric safety tape"
      ]
    },
    legalEscalationBrief: "OFFICIAL INFRAGRID ACTION PETITION\nRE: Unsecured Electrical Grid Core at Vijay Nagar\n\nUnder MP regulatory power codes, exposed live wiring terminals constitute a life-threatening public hazard. Immediate intervention team dispatch is demanded.",
    simulatedCollaborators: [
      { id: "collab-vn-1", name: "Officer Sharma (Safety Patrol)", active: true, lat: 22.7535, lng: 75.8940 }
    ]
  },
  {
    id: "indore-critical-water-v2",
    title: "Severe Waterlogging / Blocked Storm Drain",
    description: "Stormwater sewer intake blocked with construction debris, causing heavy waterlogging up to 2 feet near Rajendra Nagar junctions.",
    category: "Utilities",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Roadway flooded completely. High-speed vehicles are losing traction, and stagnant water poses serious public health and vector-borne risks.",
    status: "Pending",
    location: {
      lat: 22.6850,
      lng: 75.8220,
      address: "Mhow Road main crossing, Rajendra Nagar, Indore, Madhya Pradesh - 452012"
    },
    postalCode: "452012",
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    upvotes: 108,
    reportedBy: "Kunal Gupta",
    mediaUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Local radar data confirms dense cloud precipitation of 42mm/hr aligned with runoff buildup.",
    repairEstimate: {
      cost: 2500,
      time: "4 Hours",
      materials: [
        "High-pressure hydraulic desilting nozzle",
        "Submersible stormwater dewatering pumps",
        "Reinforced catch-basin iron grates"
      ]
    },
    legalEscalationBrief: "EMERGENCY WATER ACCUMULATION NOTIFICATION\nRE: Drainage Sub-Grid Overload in Rajendra Nagar\n\nNotice of liability is hereby served to the Municipal Corporation. Blocked drainage lines violate civic maintenance bylaws.",
    simulatedCollaborators: []
  },
  {
    id: "indore-medium-lights-v2",
    title: "Broken Streetlights & Blind Spot Traffic Hazard",
    description: "Sequence of 8 consecutive high-mast streetlights have failed near Palasia Square, causing a complete dark blind spot on the high-speed bypass.",
    category: "Utilities",
    riskLevel: "MEDIUM",
    riskJustification: "MEDIUM RISK: Zero overhead light in a heavy merging corridor. Motorcyclists are highly susceptible to rear-end collisions.",
    status: "Pending",
    location: {
      lat: 22.7230,
      lng: 75.8920,
      address: "Palasia Main Square Crossing, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    upvotes: 67,
    reportedBy: "Sanya Bhargava",
    mediaUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Bypass smart-grid gateway registers complete zero power consumption on circuit line SL-12.",
    repairEstimate: {
      cost: 950,
      time: "3 Hours",
      materials: [
        "250W LED high-mast replacement lamps",
        "Photoelectric switch control relays",
        "Aerial bucket lift truck"
      ]
    },
    legalEscalationBrief: "MUNICIPAL COMPLIANCE PETITION\nRE: Lighting Grid System Outage on Palasia Bypass Corridor\n\nFailure to maintain illumination in heavy traffic speed lanes constitutes public corridor negligence under state highways codes.",
    simulatedCollaborators: []
  },
  {
    id: "indore-high-pothole-v2",
    title: "Deep Construction Pothole Matrix",
    description: "Cavernous 15-inch deep asphalt craters and sub-grade failure near Annapurna Temple, causing heavy vehicles and commuters to swerve erratically.",
    category: "Roadways",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Multiple deep sharp craters in active lanes. High risk of catastrophic two-wheeler slips and impact crashes near the temple entrance.",
    status: "In Progress",
    location: {
      lat: 22.6980,
      lng: 75.8310,
      address: "Annapurna Temple Outer Circle Lane, Indore, Madhya Pradesh - 452009"
    },
    postalCode: "452009",
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    upvotes: 119,
    reportedBy: "Anita Sharma",
    mediaUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Pavement fatigue analysis indicates high-load shear failure during peak temperatures.",
    repairEstimate: {
      cost: 1400,
      time: "1.5 Hours",
      materials: [
        "Hot asphalt mix and binding emulsion",
        "Sub-base crushed aggregate layer",
        "Heavy drum roller compaction"
      ]
    },
    legalEscalationBrief: "ROAD CORRIDOR LIABILITY CITATION\nRE: Deep Asphalt Cavities at Annapurna Temple Crossing\n\nUnder state road safety laws, municipal authorities hold absolute third-party liability for accidents resulting from unbarricaded road structural failures.",
    simulatedCollaborators: [
      { id: "collab-ap-1", name: "Inspector Verma", active: true, lat: 22.6982, lng: 75.8315 }
    ]
  },
  {
    id: "indore-resolved-garbage-v3",
    title: "Illegal Commercial Solid Waste Dumping",
    description: "Bulk plastic packaging and kitchen garbage piled up behind Chappan Dukan restaurants. (Now Resolved by Special Swachh Clean Force).",
    category: "Environment",
    riskLevel: "LOW",
    riskJustification: "LOW RISK: Visual and odor clutter in highly active food precinct. Solved via clean sweep, but remains active in historical records.",
    status: "Resolved",
    location: {
      lat: 22.7244,
      lng: 75.8734,
      address: "Chhappan Dukan Lane 4, New Palasia, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    upvotes: 95,
    reportedBy: "Devendra Rao",
    mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Optical satellite feedback confirms surface cleanliness index at 99.4% after the sweep.",
    repairEstimate: {
      cost: 450,
      time: "45 Mins",
      materials: [
        "Biodegradable garbage containment bags",
        "Disinfectant chemical surface sprays",
        "Solid waste compactor loader"
      ]
    },
    legalEscalationBrief: "SWACHH COMPLIANCE ACTION RECORD\nRE: Resolved Waste Hazard at Chhappan Dukan Core\n\nSolid waste violations have been fully remediated. Heavy dumping fines have been officially issued to neighboring commercial units under municipal hygiene codes.",
    simulatedCollaborators: []
  },
  {
    id: "indore-saket-wires-v2",
    title: "Damaged Public Footpath / Open Manhole",
    description: "Footpath tiles collapsed and a concrete sewage manhole cover is completely missing, exposing a 6-foot deep sewer drop near Saket Square.",
    category: "Roadways",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Completely open, unbarricaded deep vertical drop on active commercial footpath. Extreme hazard for blind pedestrians and evening commuters.",
    status: "Pending",
    location: {
      lat: 22.7300,
      lng: 75.8950,
      address: "Saket Main Market Road, Indore, Madhya Pradesh - 452018"
    },
    postalCode: "452018",
    createdAt: new Date(Date.now() - 15 * 3600000).toISOString(),
    upvotes: 82,
    reportedBy: "Nisha Patel",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Ground radar scans confirm severe lateral subsoil erosion around the manhole mouth.",
    repairEstimate: {
      cost: 1100,
      time: "2 Hours",
      materials: [
        "Heavy concrete circular manhole cover",
        "Interlocking footpath replacement tiles",
        "High-vis safety cones & barrier tape"
      ]
    },
    legalEscalationBrief: "SAFETY STANDARD VIOLATION WARRANT\nRE: Missing Sewer Cover at Saket Market Walkways\n\nFailure to secure sewage infrastructure represents a direct breach of public safety regulations. Immediate physical sealing is required.",
    simulatedCollaborators: []
  },
  {
    id: "bengaluru-high-drain-v2",
    title: "Severe Waterlogging / Blocked Storm Drain",
    description: "Silt and plastic waste blocking the storm drains, causing severe waterlogging of 1.5 feet on Jayanagar 4th Block roads.",
    category: "Utilities",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Flooded high-density commercial corridor. Severe risk of motor damage, road gridlock, and business access blockage.",
    status: "Pending",
    location: {
      lat: 12.9276,
      lng: 77.5874,
      address: "Jayanagar 4th Block, Bengaluru, Karnataka - 560011"
    },
    postalCode: "560011",
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    upvotes: 94,
    reportedBy: "Ramesh Gowda",
    mediaUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Weather station logs confirm 50mm rainfall within 2 hours in Bengaluru South.",
    repairEstimate: {
      cost: 3000,
      time: "5 Hours",
      materials: [
        "Heavy debris extraction vacuum truck",
        "Manual line cleaning tools",
        "Steel drainage replacement grates"
      ]
    },
    legalEscalationBrief: "MUNICIPAL REMEDIATION DEMAND\nTO: BBMP Storm Water Drain Division\nRE: Flash Flooding and Blocked Drain in Jayanagar 4th Block\n\nInadequate drain maintenance has caused significant business disruption and poses structural risk to roads. Immediate high-power desilting is demanded.",
    simulatedCollaborators: []
  },
  {
    id: "bengaluru-medium-lights-v2",
    title: "Broken Streetlights & Blind Spot Traffic Hazard",
    description: "Grid failure on overhead lighting poles, leaving 100 Feet Rd blind spot in pitch black darkness near the primary bypass merger.",
    category: "Utilities",
    riskLevel: "MEDIUM",
    riskJustification: "MEDIUM RISK: Poor night visibility on high-speed lane increases vehicle crash risks for late-night commuters.",
    status: "Pending",
    location: {
      lat: 12.9716,
      lng: 77.6410,
      address: "100 Feet Rd near Indiranagar Crossing, Bengaluru, Karnataka - 560038"
    },
    postalCode: "560038",
    createdAt: new Date(Date.now() - 10 * 3600000).toISOString(),
    upvotes: 53,
    reportedBy: "Karthik Raja",
    mediaUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Smart grid node reports zero power feed in circuit sector IR-100.",
    repairEstimate: {
      cost: 750,
      time: "2 Hours",
      materials: [
        "LED bulb replacements and switches",
        "Circuit cable splicing wraps",
        "Grid diagnostic meter tools"
      ]
    },
    legalEscalationBrief: "TRAFFIC CORRIDOR AUDIT PETITION\nTO: BESCOM & BBMP Streetlight Dept\nRE: Grid Blackout Hazard on 100 Feet Rd Indiranagar\n\nDark blind spots on high-speed urban arterial corridors represent an immediate public hazard. Urgent restoration of circuit relays is required.",
    simulatedCollaborators: []
  },
  {
    id: "bengaluru-critical-potholes-v2",
    title: "Deep Construction Pothole Matrix",
    description: "Severe asphalt disintegration and sub-base craters near MG Road Metro Station transit bays, exposing metal rods.",
    category: "Roadways",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Exposed sharp steel rebars and deep craters can cause major tire ruptures and immediate accidents for heavy city bus traffic.",
    status: "In Progress",
    location: {
      lat: 12.9716,
      lng: 77.5946,
      address: "MG Road Metro Station Bus Bay, Bengaluru, Karnataka - 560001"
    },
    postalCode: "560001",
    createdAt: new Date(Date.now() - 1.5 * 3600000).toISOString(),
    upvotes: 156,
    reportedBy: "Siddharth Nair",
    mediaUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Visual matching engines confirm severe pavement stress fatigue exceeding threshold limits.",
    repairEstimate: {
      cost: 1600,
      time: "2 Hours",
      materials: [
        "High-performance structural repair concrete",
        "Interlocking rebar splice clamps",
        "Quick-set curing compound seal"
      ]
    },
    legalEscalationBrief: "CITIZEN SAFETY COMPLAINT WARRANT\nTO: BBMP Road Infrastructure Division\nRE: Structural Pavement Failure and Exposed Rebars on MG Road\n\nNeglect of high-volume public transit bays creates significant liability for vehicular damage. Emergency paving work must be scheduled immediately.",
    simulatedCollaborators: [
      { id: "collab-blr-1", name: "Metro Marshall Rao", active: true, lat: 12.9718, lng: 77.5950 }
    ]
  },
  {
    id: "delhi-critical-cables-v2",
    title: "Exposed High-Voltage Underground Cables",
    description: "Raw, uninsulated 11KV cables exposed due to sidewalk paving damage near CP block junctions. Active hazard for daily walkers.",
    category: "Utilities",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Exposed ultra-high-voltage utility trunk line in high-traffic commercial quadrant. Direct threat of mass fatal electrocution.",
    status: "Pending",
    location: {
      lat: 28.6290,
      lng: 77.2190,
      address: "Connaught Place Inner Circle Outer Block, New Delhi, Delhi - 110001"
    },
    postalCode: "110001",
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    upvotes: 188,
    reportedBy: "Rahul Verma",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Infrared imaging logs verify high-temperature thermal hotspots on the exposed wire section.",
    repairEstimate: {
      cost: 3500,
      time: "3 Hours",
      materials: [
        "High-voltage dielectric heavy insulating sleeves",
        "Steel protective utility conduit armor",
        "Underground cable junction enclosure box"
      ]
    },
    legalEscalationBrief: "CRITICAL EMERGENCY INJUNCTION REQUEST\nTO: NDMC Electrical Distribution Division & Delhi Power Regulatory Commission\nRE: Unprotected 11KV Underground Cable Exposure in CP\n\nUncovered high-voltage distribution trunks violate critical security standards. Immediate physical fencing and line de-energization are demanded.",
    simulatedCollaborators: []
  },
  {
    id: "delhi-high-drain-v2",
    title: "Damaged Public Footpath / Open Manhole",
    description: "Footpath slabs collapsed near Okhla Phase III, leaving a massive gaping hole over the underground industrial drainage line.",
    category: "Roadways",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Completely unmarked open pit on high-traffic transit pathway. Risk of serious fall injuries or toxic gas inhalation.",
    status: "Pending",
    location: {
      lat: 28.5276,
      lng: 77.2674,
      address: "Industrial Lane, Okhla Phase III, New Delhi, Delhi - 110020"
    },
    postalCode: "110020",
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    upvotes: 79,
    reportedBy: "Preeti Singh",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Nearby VOC air sensor logs trace toxic sewer gases venting from the open coordinate point.",
    repairEstimate: {
      cost: 1200,
      time: "2.5 Hours",
      materials: [
        "Reinforced cement concrete sidewalk slab",
        "Cast-iron heavy duty manhole cover lid",
        "Reflective warning barrier stands"
      ]
    },
    legalEscalationBrief: "INDUSTRIAL ZONE HAZARD REPORT\nTO: Delhi Pollution Control Committee & DSIIDC\nRE: Collapsed Sidewalk and Open Industrial Sewer in Okhla III\n\nOpen venting of sewer shafts violating safety guidelines. DSIIDC is requested to dispatch an infrastructure team to seal the cavity.",
    simulatedCollaborators: []
  },
  {
    id: "mumbai-critical-cables-v2",
    title: "Exposed High-Voltage Underground Cables",
    description: "Exposed high-tension grid cables on waterlogged shoreline pedestrian paths along Bandra West near the Sea Link corridor.",
    category: "Utilities",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: High-voltage electricity running unshielded directly adjacent to active saltwater spray and heavy pedestrian seaside traffic.",
    status: "Pending",
    location: {
      lat: 19.0544,
      lng: 72.8402,
      address: "Carter Road Promenade, Bandra West, Mumbai, Maharashtra - 400050"
    },
    postalCode: "400050",
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    upvotes: 195,
    reportedBy: "Farhan Akhtar",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Saline corrosion index log spikes confirm high atmospheric salt buildup matching cable erosion.",
    repairEstimate: {
      cost: 4200,
      time: "4 Hours",
      materials: [
        "Marine-grade salt-resistant insulation wraps",
        "Water-tight fiberglass cable junction boxes",
        "Galvanized steel armor protection conduit"
      ]
    },
    legalEscalationBrief: "CIVIC LIABILITY NOTICE OF SEVERE HAZARD\nTO: Brihanmumbai Municipal Corporation (BMC) & MSEDCL\nRE: Salt-Exposed High Voltage Cabling on Bandra Promenade\n\nMarine salt atmosphere has highly deteriorated electrical shields. Immediate isolation and marine-grade conduit installation is demanded.",
    simulatedCollaborators: []
  }
];

const OLD_SEED_ISSUES: Issue[] = [
  {
    id: "indore-critical-box",
    title: "Open High-Voltage Junction Box",
    description: "Exposed live 440V electrical connection panels in active pedestrian footpaths. High shock hazard during damp or waterlogged hours near Vijay Nagar.",
    category: "Utilities",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Exposed live 440V electrical connection panels in active pedestrian footpaths. High shock hazard during damp or waterlogged hours near Vijay Nagar.",
    status: "Pending",
    location: {
      lat: 23.02,
      lng: 75.90125,
      address: "A.B. Road near Vijay Nagar Square, Indore, Madhya Pradesh - 452010"
    },
    postalCode: "452010",
    createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    upvotes: 120,
    reportedBy: "Vikram Rathore",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Relative humidity (78%) and high ground temperatures match regional meteorology reports.",
    repairEstimate: {
      cost: 1800,
      time: "2 Hours",
      materials: [
        "Heavy-duty lockable distribution doors",
        "Insulating terminal barriers",
        "Dielectric safety tape"
      ]
    },
    legalEscalationBrief: "OFFICIAL INFRAGRID ACTION PETITION\nRE: Unsecured Electrical Grid Core at Vijay Nagar\n\nUnder MP regulatory power codes, exposed live wiring terminals constitute a life-threatening public hazard. Emergency intervention team dispatched demands direct terminal enclosure or absolute grid lockout.",
    simulatedCollaborators: [
      { id: "collab-vn-1", name: "Officer Sharma (Safety Patrol)", active: true, lat: 23.0210, lng: 75.9022 }
    ]
  },
  {
    id: "indore-critical-water",
    title: "Major Water Main Pipeline Burst",
    description: "High-pressure water main pipeline fracture creating massive street flooding and eroding road sub-base around Rajwada Palace heritage core.",
    category: "Utilities",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: High-pressure water main pipeline fracture creating massive street flooding and eroding road sub-base around Rajwada Palace heritage core.",
    status: "Pending",
    location: {
      lat: 22.7196,
      lng: 75.8577,
      address: "Heritage Precinct, Rajwada Palace, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    upvotes: 145,
    reportedBy: "Kunal Gupta",
    mediaUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Local telemetry confirms rapid line pressure drop aligned with physical rupture report.",
    repairEstimate: {
      cost: 8500,
      time: "6 Hours",
      materials: [
        "Ductile iron collar coupling",
        "Sub-grade replacement aggregate",
        "Backhoe excavator rental"
      ]
    },
    legalEscalationBrief: "HERITAGE PROTECTION DIRECTIVE\nRE: High Volume Water Burst near Rajwada Palace\n\nWater saturation of soil presents immediate foundation settling threats to historically protected structures. Municipal works division must isolate upstream feeder gates immediately.",
    simulatedCollaborators: [
      { id: "collab-rw-1", name: "Ramesh Kumar (Water Engineer)", active: true, lat: 22.7190, lng: 75.8570 }
    ]
  },
  {
    id: "indore-high-pothole",
    title: "Deep Pothole Cluster on Main Highway",
    description: "Cluster of deep 18-inch asphalt caverns at Bhawarkua Junction. High volume of student student/commuter motorcyclists swerving into opposing traffic.",
    category: "Roadways",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Cluster of deep 18-inch asphalt caverns at Bhawarkua Junction. High volume of student student/commuter motorcyclists swerving into opposing traffic.",
    status: "Pending",
    location: {
      lat: 22.58,
      lng: 75.76,
      address: "Bhawarkua Square Main Crossing, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    upvotes: 98,
    reportedBy: "Sanya Bhargava",
    mediaUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Satellite imagery and local visual feed confirm extensive pavement fatigue matching reports.",
    repairEstimate: {
      cost: 950,
      time: "3 Hours",
      materials: [
        "High-durability cold-mix asphalt",
        "Bituminous prime coat spray",
        "Compactor machinery"
      ]
    },
    legalEscalationBrief: "ROAD MAINTENANCE LIABILITY NOTICE\nRE: Cavernous Highway Potholes at Bhawarkua Square\n\nUnder Madhya Pradesh Municipal Corporation guidelines, the state holds liability for third-party motorcycle accidents resulting from neglected road caverns.",
    simulatedCollaborators: []
  },
  {
    id: "indore-medium-lights",
    title: "Broken Streetlights / Blind Spot",
    description: "Entire sequence of 6 main streetlights failing near Palasia. Creates a dangerous dark blind spot on high-speed dual carriageway.",
    category: "Utilities",
    riskLevel: "MEDIUM",
    riskJustification: "MEDIUM RISK: Entire sequence of 6 main streetlights failing near Palasia. Creates a dangerous dark blind spot on high-speed dual carriageway.",
    status: "In Progress",
    location: {
      lat: 22.72625,
      lng: 75.98,
      address: "Saket-Palasia Link Road, Palasia, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 20 * 3600000).toISOString(),
    upvotes: 35,
    reportedBy: "Arjun Mehta",
    mediaUrl: "https://images.unsplash.com/photo-1510986566270-4bc3922d4f2c?auto=format&fit=crop&w=600&q=80",
    metadataStripped: true,
    trustVerified: true,
    historicalClimateMatch: "Local utility grid reports standard voltage load drops matching electrical circuit trips in the area.",
    repairEstimate: {
      cost: 450,
      time: "2 Hours",
      materials: [
        "LED luminaire heads",
        "Relay fuse assemblies",
        "Elevator utility bucket truck"
      ]
    },
    legalEscalationBrief: "TRANSIT SAFETY FILING\nRE: Continuous Dark Blind Spot near Palasia Dual Carriageway\n\nLack of appropriate road lighting increases pedestrian crossing hazards and crime risk. Dispatch of electrical technician is requested under the Urban Lighting Program.",
    simulatedCollaborators: []
  },
  {
    id: "indore-resolved-garbage",
    title: "Garbage Dump Accumulation",
    description: "Large solid waste build-up on pedestrian corridor resolved by municipal sweeping crews near Chappan Dukan.",
    category: "Environment",
    riskLevel: "LOW",
    riskJustification: "LOW RISK: Large solid waste build-up on pedestrian corridor resolved by municipal sweeping crews near Chappan Dukan.",
    status: "Resolved",
    location: {
      lat: 22.86775,
      lng: 75.9625,
      address: "Behind Chappan Dukan Food Hub, New Palasia, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    upvotes: 67,
    reportedBy: "Pooja Sharma",
    mediaUrl: "https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Waste management collection sensor logs confirm dispatch and successful container load.",
    repairEstimate: {
      cost: 150,
      time: "1 Hour",
      materials: [
        "Standard municipal sweeper truck",
        "Biodegradable disinfectant spray"
      ]
    },
    legalEscalationBrief: "ENVIRONMENTAL CLEANUP MEMORANDUM\nRE: Solid Waste Dump Behind Chappan Dukan Food Street\n\nSolid waste dumps near active commercial food zones present immediate sanitation hazards. Corrective measures were successfully deployed and verified under IMC sanitation rules.",
    simulatedCollaborators: []
  },
  {
    id: "indore-annapurna-culvert",
    title: "Severely Damaged Road Culvert near Annapurna Temple",
    description: "Structural collapse of a stormwater culvert headwall. Impedes lane movement and poses severe undercutting risks to the road shoulder near Annapurna Temple.",
    category: "Roadways",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Structural collapse of a stormwater culvert headwall. Impedes lane movement and poses severe undercutting risks to the road shoulder near Annapurna Temple.",
    status: "Pending",
    location: {
      lat: 22.62,
      lng: 75.68,
      address: "Annapurna Road near Temple Entrance, Indore, Madhya Pradesh - 452009"
    },
    postalCode: "452009",
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    upvotes: 54,
    reportedBy: "Megha Vyas",
    mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Satellite soil moisture anomalies confirm sub-grade water saturation patterns.",
    repairEstimate: {
      cost: 3200,
      time: "4 Hours",
      materials: [
        "Precast concrete pipe section",
        "Coarse gravel backfill",
        "Structural sealant"
      ]
    },
    legalEscalationBrief: "STRUCTURAL INTEGRITY ADVISORY\nRE: Culvert Undercutting at Annapurna Temple Crossing\n\nStructural failures of culverts present severe risk of road shoulder collapse. Under regional codes, structural reinforcement must be initialized before further heavy transit vehicle loads are permitted.",
    simulatedCollaborators: []
  },
  {
    id: "indore-khajrana-sewer",
    title: "Clogged Sewer Overflowing near Khajrana",
    description: "Silt and domestic waste clog causing a backflow of greywater onto local lanes in dense housing sectors of Khajrana.",
    category: "Utilities",
    riskLevel: "MEDIUM",
    riskJustification: "MEDIUM RISK: Silt and domestic waste clog causing a backflow of greywater onto local lanes in dense housing sectors of Khajrana.",
    status: "Pending",
    location: {
      lat: 22.82,
      lng: 76.12,
      address: "Khajrana Main Road near Ganeshpuri, Indore, Madhya Pradesh - 452016"
    },
    postalCode: "452016",
    createdAt: new Date(Date.now() - 15 * 3600000).toISOString(),
    upvotes: 28,
    reportedBy: "Rajesh Trivedi",
    mediaUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Hydraulic sensor backpressure records confirm line blockage at intersection points.",
    repairEstimate: {
      cost: 600,
      time: "2 Hours",
      materials: [
        "Sewer jetting hose",
        "Antibacterial washing chemical",
        "Warning boards"
      ]
    },
    legalEscalationBrief: "SANITATION COMPLIANCE DEMAND\nRE: Active Greywater Overflow at Khajrana Sector\n\nRaw sewer overflow violates elementary public health codes. IMC Sanitation Department must schedule mechanical suction jetting to relieve localized backpressure immediately.",
    simulatedCollaborators: []
  },
  {
    id: "indore-saket-wires",
    title: "Dangling Overhead Internet Cable Mesh",
    description: "Low-hanging mesh of commercial telecom and broadband optic fibers draping down to 7 feet above street level.",
    category: "Utilities",
    riskLevel: "MEDIUM",
    riskJustification: "MEDIUM RISK: Low-hanging mesh of commercial telecom and broadband optic fibers draping down to 7 feet above street level.",
    status: "Pending",
    location: {
      lat: 22.92,
      lng: 76.04,
      address: "Saket Square Main Intersection, Indore, Madhya Pradesh - 452018"
    },
    postalCode: "452018",
    createdAt: new Date(Date.now() - 25 * 3600000).toISOString(),
    upvotes: 41,
    reportedBy: "Yash Vardhan",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Visual capture aligns with local utility pole layout registries.",
    repairEstimate: {
      cost: 250,
      time: "1.5 Hours",
      materials: [
        "Tension clamps",
        "Cable organization ties",
        "High-altitude ladder gear"
      ]
    },
    legalEscalationBrief: "OVERHEAD WIRE REGULATION COMPLIANCE\nRE: Dangling Optic Mesh over Saket Square Crossing\n\nDangling cables pose entanglement threats to heavy municipal buses. Telecommunication operators must be notified under Joint Pole Agreement guidelines to tension dangling segments.",
    simulatedCollaborators: []
  },
  {
    id: "indore-geetabhawan-signal",
    title: "Traffic Signal Sync Malfunction",
    description: "Microcontroller relay glitch causing green signals to display out-of-sync, forming extensive grids of gridlocked traffic at Geeta Bhawan.",
    category: "Roadways",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Microcontroller relay glitch causing green signals to display out-of-sync, forming extensive grids of gridlocked traffic at Geeta Bhawan.",
    status: "In Progress",
    location: {
      lat: 22.65,
      lng: 75.90,
      address: "Geeta Bhawan Square, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    upvotes: 76,
    reportedBy: "Anil Kapoor",
    mediaUrl: "https://images.unsplash.com/photo-1510986566270-4bc3922d4f2c?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Active traffic speed reports confirm anomalous localized delay indexes matching signal glitch timing.",
    repairEstimate: {
      cost: 500,
      time: "1 Hour",
      materials: [
        "PLC replacement circuit board",
        "Conflict monitor recalibration unit"
      ]
    },
    legalEscalationBrief: "TRAFFIC CIRCULATION REMEDIATION ORDER\nRE: Relay Signal Malfunction at Geeta Bhawan Junction\n\nSignal relay malfunctions lead directly to high-impact traffic collisions. Emergency signal overriding by on-duty traffic police is demanded under regional vehicle act guidelines.",
    simulatedCollaborators: []
  },
  {
    id: "indore-junction-garbage",
    title: "Overflowing Garbage Bin near Railway Exit",
    description: "Overflowing secondary waste disposal collection point near the passenger exit of Indore Junction resolved.",
    category: "Environment",
    riskLevel: "LOW",
    riskJustification: "LOW RISK: Overflowing secondary waste disposal collection point near the passenger exit of Indore Junction resolved.",
    status: "Resolved",
    location: {
      lat: 22.71,
      lng: 75.89,
      address: "Indore Junction Exit Lane, Chhoti Gwaltoli, Indore, Madhya Pradesh - 452001"
    },
    postalCode: "452001",
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    upvotes: 32,
    reportedBy: "Sunita Roy",
    mediaUrl: "https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Municipal RFID log confirmation of trash container lift completion.",
    repairEstimate: {
      cost: 100,
      time: "30 Mins",
      materials: [
        "Compactor loader vehicle lift",
        "Sanitization wash fluids"
      ]
    },
    legalEscalationBrief: "TRANSIT SANITATION DIRECTIVE\nRE: Secondary Solid Waste Overflow at Station Transit Zone\n\nSecondary solid waste overflows at station exits degrade public urban aesthetics and invite health hazards. Cleared and disinfected by sanitation contractors.",
    simulatedCollaborators: []
  },
  {
    id: "issue-4",
    title: "Exposed High-Voltage Cable on Waterlogged Path",
    description: "Underground main armored cable is exposed due to road digging near CST Station. Monsoon waterlogging is actively pooling over the raw wiring interface, creating severe risk of shock.",
    category: "Utilities",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Exposed electrical infrastructure submerged in active monsoon waterlogging. Severe risk of mass electrocution for heavy pedestrian traffic near railway station.",
    status: "In Progress",
    location: {
      lat: 18.9400,
      lng: 72.8350,
      address: "Opposite CST Railway Terminus, Fort, Mumbai, Maharashtra - 400001"
    },
    postalCode: "400001",
    createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),
    upvotes: 51,
    reportedBy: "Arthur Pendelton",
    mediaUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Precipitation correlation: Active rainfall feed of 45mm/hr matches waterlogging reports precisely.",
    repairEstimate: {
      cost: 1100,
      time: "2 Hours",
      materials: [
        "Insulated heavy dielectric wraps",
        "Waterproofing conduit junction sleeves",
        "Emergency water extraction pumps",
        "Warning tape & physical fencing"
      ]
    },
    legalEscalationBrief: "EMERGENCY SAFETY ORDINANCE CITATION\nTO: Brihanmumbai Municipal Corporation (BMC) & BEST Electricity\nRE: Dangerous Exposed High Voltage Cables in Fort Sector\n\nPublic safety is compromised due to uninsulated cabling in a major transit terminal zone. Under Maharashtra Police Act and municipal codes, immediate physical isolation and grid shutoff is required.",
    simulatedCollaborators: []
  },
  {
    id: "issue-5",
    title: "Broken Pedestrian Bridge Handrail near Chinchpokli",
    description: "The structural steel handrail on the high-altitude foot overbridge near Chinchpokli station is completely rusted and broken, leaving a 4-foot open gap over the active railway tracks below.",
    category: "Public Space",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Completely missing handrail on highly active pedestrian overbridge. Risk of fatal fall from a height of 25 feet onto high-tension railway lines.",
    status: "Pending",
    location: {
      lat: 18.9750,
      lng: 72.8330,
      address: "Pedestrian Overpass, Chinchpokli East, Mumbai, Maharashtra - 400011"
    },
    postalCode: "400011",
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    upvotes: 38,
    reportedBy: "Claire Dunphy",
    mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Atmospheric oxidation verified: High saline coastal humidity (88%) matches the dense rusting patterns shown in report imagery.",
    repairEstimate: {
      cost: 3200,
      time: "3 Hours",
      materials: [
        "Heavy-duty galvanized steel replacement handrails",
        "Gas-powered arc welding generator",
        "Safety harness and anchors",
        "Zinc-rich rust inhibitor coatings"
      ]
    },
    legalEscalationBrief: "DEMAND FOR CLEANUP AND HAZARDOUS DISCHARGE MITIGATION\nTO: Western Railway Division & BMC Bridges Dept\nRE: Broken Handrail - Chinchpokli Overbridge Safety\n\nNotice is hereby given of structural bridge failure. Under Indian Railways Act, safe passage must be maintained over active rail property. Immediate welding and barrier installation is requested.",
    simulatedCollaborators: [
      { id: "collab-6", name: "David Miller (Forest Ranger)", active: true, lat: 18.9760, lng: 72.8340 }
    ]
  },
  {
    id: "issue-6",
    title: "Chemical Solvent Spillage on Link Road Drain",
    description: "Industrial drum leak has released a strong-smelling toxic solvent directly into the open municipal storm conduit along Bandra Link Road, posing inhalation hazards.",
    category: "Environment",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Active spill of toxic chemicals into municipal open drains. Risk of toxic inhalation for residents and ecological damage downstream.",
    status: "Pending",
    location: {
      lat: 19.0544,
      lng: 72.8402,
      address: "Link Road Drain, Bandra West, Mumbai, Maharashtra - 400050"
    },
    postalCode: "400050",
    createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    upvotes: 22,
    reportedBy: "Nate Fisher",
    mediaUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Air quality sensor confirmation: Nearby monitor reports immediate spikes in volatile organic compounds matching report time.",
    repairEstimate: {
      cost: 250,
      time: "1 Hour",
      materials: [
        "EPA-grade chemical absorbents",
        "Spill containment booms",
        "Neutralizing liquid chemical agents",
        "Heavy hazardous waste transport bins"
      ]
    },
    legalEscalationBrief: "PETITION FOR PREVENTATIVE UTILITY MAINTENANCE\nTO: Maharashtra Pollution Control Board (MPCB) & BMC Health Division\nRE: Uncontrolled Hazardous Runoff into Bandra Open Drainage\n\nBe advised that hazardous effluent has been illegally dumped. MPCB must initiate testing and trace source units using CCTV monitoring on Link Road under Environmental Protection Act.",
    simulatedCollaborators: []
  },
  {
    id: "issue-7",
    title: "Malfunctioning Intersection Lights displaying Dual Green",
    description: "The regulatory traffic light array at Connaught Circus is experiencing a system relay failure, simultaneously signaling green in both crossways.",
    category: "Roadways",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Simultaneous green lights at highly active multi-lane intersection. Imminent danger of high-velocity right-angle T-bone vehicular collisions.",
    status: "Pending",
    location: {
      lat: 28.6290,
      lng: 77.2190,
      address: "Outer Circle Crossing, Connaught Place, New Delhi, Delhi - 110001"
    },
    postalCode: "110001",
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    upvotes: 19,
    reportedBy: "Maya Lin",
    mediaUrl: "https://images.unsplash.com/photo-1510986566270-4bc3922d4f2c?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Geospatial verified: Traffic camera logs from Connaught CP-12 confirm perpendicular traffic blocks.",
    repairEstimate: {
      cost: 400,
      time: "1.5 Hours",
      materials: [
        "Replacement solid-state signal controller",
        "Conflict monitor unit (CMU) override keys",
        "Emergency signal wiring harnesses",
        "High-vis barrier cones"
      ]
    },
    legalEscalationBrief: "DEMAND FOR CLEARANCE OF PUBLIC RIGHT-OF-WAY\nTO: Delhi Traffic Police Commission & NDMC Engineering\nRE: Life-Threatening Traffic Light Failure in CP Sector\n\nNDMC is on notice of catastrophic signal failure. Immediate deployment of manual traffic safety wardens and de-energization of sector control is requested to prevent serious public injury.",
    simulatedCollaborators: []
  },
  {
    id: "issue-8",
    title: "Blocked Storm Drain causing Nirman Bhawan Flooding",
    description: "Massive plastic and leaf debris clogging has restricted the main subterranean sewer inlet near Nirman Bhawan, causing water accumulation up to knee-height.",
    category: "Utilities",
    riskLevel: "MEDIUM",
    riskJustification: "MEDIUM RISK: Drainage blockage near central government administrative buildings. Flooding blocks active roads and footpaths, but does not present immediate fatal danger.",
    status: "Resolved",
    location: {
      lat: 28.5990,
      lng: 77.2155,
      address: "Maulana Azad Rd near Nirman Bhawan, New Delhi, Delhi - 110011"
    },
    postalCode: "110011",
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    upvotes: 31,
    reportedBy: "Grace Cho",
    mediaUrl: "https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Pre-storm atmospheric humidity levels verified at 90% matching dense waterlogged visuals.",
    repairEstimate: {
      cost: 150,
      time: "45 Mins",
      materials: [
        "Vactor suction jetting truck",
        "Manual steel debris hooks",
        "Heavy mesh storm water replacement grates"
      ]
    },
    legalEscalationBrief: "ADA ACCESSIBILITY COMPLIANCE REMEDIATION FORM\nTO: New Delhi Municipal Council (NDMC)\nRE: Drainage Failure & Sidewalk Accessibility Blockage\n\nWater accumulation has blocked pedestrian walkways. This violates basic accessibility mandates for public lanes. Immediate municipal remediation of sewer lines is demanded.",
    simulatedCollaborators: []
  },
  {
    id: "issue-9",
    title: "Toxic Dye Runoff in Okhla Canal",
    description: "Okhla industrial unit is actively discharging purple chemical dye directly into the unlined water canal, leaving dense residue on banks.",
    category: "Environment",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Unregulated hazardous industrial discharge into local open canal. Leads to toxic heavy-metal contamination of connecting irrigation systems.",
    status: "Pending",
    location: {
      lat: 28.5276,
      lng: 77.2674,
      address: "Industrial Canal Bank, Okhla Phase III, New Delhi, Delhi - 110020"
    },
    postalCode: "110020",
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
    upvotes: 11,
    reportedBy: "Winston Smith",
    mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Satellite imagery confirms heavy chemical surface coloration index spikes over the coordinate point.",
    repairEstimate: {
      cost: 800,
      time: "3 Hours",
      materials: [
        "Chemical absorbent pillows & booms",
        "Silt sampling containment containers",
        "Heavy hazard storage bins"
      ]
    },
    legalEscalationBrief: "MUNICIPAL ASSET PRESERVATION ALERT\nTO: Delhi Pollution Control Committee (DPCC)\nRE: Code Violation - Unlawful Industrial Waste Runoff in Canal\n\nActive toxic release violates the Clean Water rules. Immediate cease and desist order should be served to the offending industrial operator under Water (Prevention of Pollution) Act.",
    simulatedCollaborators: []
  },
  {
    id: "issue-10",
    title: "Hanging High-Tension Cable over MG Road Bus Stop",
    description: "A high-tension cable snapped and is suspended just 6 feet above the active public bus stop on MG Road, posing severe hazard to transit passengers.",
    category: "Utilities",
    riskLevel: "CRITICAL",
    riskJustification: "CRITICAL RISK: Snapped live high-tension grid conductor hanging right over a crowded bus shelter. Severe threat of direct fatal electrocution for transit commuters.",
    status: "In Progress",
    location: {
      lat: 13.168,
      lng: 77.462,
      address: "MG Road Metro Station Bus Bay, Bengaluru, Karnataka - 560001"
    },
    postalCode: "560001",
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    upvotes: 14,
    reportedBy: "Tom Haverford",
    mediaUrl: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Environmental vector analysis: Overburdened grid sensor logs show localized current breaker trip matching the snap interval.",
    repairEstimate: {
      cost: 120,
      time: "30 Mins",
      materials: [
        "Insulated utility line tension anchors",
        "Dielectric gloves and blankets",
        "Line splicing connectors",
        "Remote safety lockouts"
      ]
    },
    legalEscalationBrief: "UTILITY RESOURCE CONSERVATION RECORD\nTO: Bangalore Electricity Supply Company (BESCOM)\nRE: Life-Threatening Grid Damage over MG Road Bus Bay\n\nThis filing serves as a formal safety emergency warning. An unchecked hanging distribution line violates elementary electrical grid code. Immediate dispatch of maintenance crew is demanded.",
    simulatedCollaborators: []
  },
  {
    id: "issue-11",
    title: "Deep Trench without Barricades on 100 Feet Road",
    description: "A deep 6-foot utility excavation trench has been left completely open and unbarricaded near the Indiranagar Metro crossing, presenting extreme hazard to night traffic.",
    category: "Roadways",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Completely unmarked open trench in a high-speed high-density lifestyle hub. Risk of catastrophic vehicle crashes, especially for two-wheelers at night.",
    status: "Pending",
    location: {
      lat: 13.168,
      lng: 77.725,
      address: "100 Feet Rd near Metro Station, Indiranagar, Bengaluru, Karnataka - 560038"
    },
    postalCode: "560038",
    createdAt: new Date(Date.now() - 15 * 3600000).toISOString(),
    upvotes: 41,
    reportedBy: "Rahul Gowda",
    mediaUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Visual matching: High-resolution mobile capture shows missing municipal warning barriers.",
    repairEstimate: {
      cost: 300,
      time: "1 Hour",
      materials: [
        "Heavy plastic barrier fencing",
        "Solar flashing LED barrier beacons",
        "Reflective hazard tapes",
        "Asphalt safety plates"
      ]
    },
    legalEscalationBrief: "SAFETY DEFICIENCY PETITION\nTO: Bruhat Bengaluru Mahanagara Palike (BBMP) Infrastructure Cell\nRE: Extreme Excavation Hazard on 100 Feet Rd\n\nUnbarricaded open trenches constitute criminal public hazard under Indian Penal Code section 283. Immediate sealing or reflective fencing is required to prevent fatal night collisions.",
    simulatedCollaborators: []
  },
  {
    id: "issue-12",
    title: "Leaking Water Main forming Sinkhole in Jayanagar",
    description: "Pressurized drinking water main broken on 4th Block, erupting from under paving stones and rapidly saturating sub-base soil, forming a widening void.",
    category: "Utilities",
    riskLevel: "HIGH",
    riskJustification: "HIGH RISK: Active pressurized water main leak causing progressive soil wash-out. Threatens structural stability of adjacent sidewalk structures.",
    status: "In Progress",
    location: {
      lat: 12.775,
      lng: 77.462,
      address: "9th Main Rd, Jayanagar 4th Block, Bengaluru, Karnataka - 560011"
    },
    postalCode: "560011",
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    upvotes: 27,
    reportedBy: "Nandini R.",
    mediaUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
    metadataStripped: false,
    trustVerified: true,
    historicalClimateMatch: "Hydrology correlation: Municipal water supply pressure drop matches visual eruption rates.",
    repairEstimate: {
      cost: 2100,
      time: "4 Hours",
      materials: [
        "Ductile iron replacement pipeline sleeve",
        "Sub-base structural gravel fill",
        "Rapid hardening concrete mix",
        "Trench shoring jacks"
      ]
    },
    legalEscalationBrief: "WATER CONSERVATION DEMAND\nTO: Bangalore Water Supply and Sewerage Board (BWSSB)\nRE: Immediate Pipe Leak Containment in Jayanagar Sector\n\nHigh-volume freshwater wastage is actively occurring in a residential area. BBMP and BWSSB must co-ordinate to isolate the local valves and reinforce the sinking pavement immediately.",
    simulatedCollaborators: []
  }
];

const SEED_SECTORS: SectorRisk[] = [
  {
    sectorId: "sec-a",
    name: "Indore Sub-Grid A (Vijay Nagar)",
    historicalReportsCount: 42,
    failureRiskPercent: 88,
    primaryRiskType: "Electrical Grid Infrastructure Overload",
    lat: 22.7533,
    lng: 75.8937,
    radius: 400
  },
  {
    sectorId: "sec-b",
    name: "Mumbai Trunk B (Bandra)",
    historicalReportsCount: 28,
    failureRiskPercent: 72,
    primaryRiskType: "Corroded Water Trunk Pipe Cavitation",
    lat: 19.0544,
    lng: 72.8402,
    radius: 350
  },
  {
    sectorId: "sec-c",
    name: "New Delhi Transit (Connaught Circus)",
    historicalReportsCount: 19,
    failureRiskPercent: 54,
    primaryRiskType: "Transit Signal Relay Software Outage",
    lat: 28.6290,
    lng: 77.2190,
    radius: 250
  },
  {
    sectorId: "sec-d",
    name: "Bengaluru Water (Jayanagar)",
    historicalReportsCount: 8,
    failureRiskPercent: 21,
    primaryRiskType: "Runoff Erosion & Chemical Dumping Risk",
    lat: 12.9276,
    lng: 77.5874,
    radius: 500
  }
];

const SEED_MILESTONES: DailyMilestone[] = [
  { id: "m-1", title: "Verify 2 Local Issues (Upvote or validate safety)", pointsReward: 15, completed: false },
  { id: "m-2", title: "File 1 Infrastructure Report on safety grid", pointsReward: 25, completed: false },
  { id: "m-3", title: "Generate 1 Legal Escalation Brief for representative", pointsReward: 20, completed: false },
  { id: "m-4", title: "Complete 1 Citizen Safety Training simulation", pointsReward: 30, completed: false }
];

export const getGeographicDetails = (pin: string) => {
  const pinRegex = /^[1-9][0-9]{5}$/;
  if (!pinRegex.test(pin)) {
    return null;
  }
  if (pin.startsWith("452")) {
    return { state: "Madhya Pradesh", city: "Indore" };
  } else if (pin.startsWith("400")) {
    return { state: "Maharashtra", city: "Mumbai" };
  } else if (pin.startsWith("110")) {
    return { state: "Delhi", city: "New Delhi" };
  } else if (pin.startsWith("560")) {
    return { state: "Karnataka", city: "Bengaluru" };
  }
  return null;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [issues, setIssues] = useState<Issue[]>(() => {
    const saved = localStorage.getItem('ch_issues');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some((x: any) => x.id === "indore-critical-box-v3")) {
          return parsed;
        }
      } catch (e) {
        // Fallback
      }
    }
    return SEED_ISSUES;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('ch_user_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          postalCode: "452001",
          createdAt: "2026-05-01",
          totalReports: 14,
          totalFixes: 8,
          isGuest: false,
          isLoggedIn: false,
          password: "password123",
          country: "India",
          state: "Madhya Pradesh",
          city: "Indore",
          level: parsed.level !== undefined ? parsed.level : 3,
          levelName: parsed.levelName !== undefined ? parsed.levelName : "Neighborhood Guardian",
          xp: parsed.xp !== undefined ? parsed.xp : 750,
          maxXp: parsed.maxXp !== undefined ? parsed.maxXp : 1000,
          ...parsed
        };
      } catch (e) {
        // fallback
      }
    }
    return {
      name: "Sanya Bhargava",
      email: "sanyabhargava72@gmail.com",
      points: 240,
      tier: "Silver Hero",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      postalCode: "452001",
      createdAt: "2026-05-01",
      totalReports: 14,
      totalFixes: 8,
      isGuest: false,
      isLoggedIn: false,
      password: "password123",
      country: "India",
      state: "Madhya Pradesh",
      city: "Indore",
      level: 3,
      levelName: "Neighborhood Guardian",
      xp: 750,
      maxXp: 1000
    };
  });

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [latestToast, setLatestToast] = useState<{ title: string; points: number } | null>(null);
  const [isIntakeOpen, setIsIntakeOpen] = useState(false);

  const [guestSubmissionsRemaining, setGuestSubmissionsRemaining] = useState<number>(() => {
    const saved = localStorage.getItem('ch_guest_submissions_remaining');
    return saved ? parseInt(saved, 10) : 2;
  });

  const [guestSubmittedIssueIds, setGuestSubmittedIssueIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('ch_guest_submitted_issue_ids');
    return saved ? JSON.parse(saved) : [];
  });

  const [showAuthWallModal, setShowAuthWallModal] = useState(false);

  const [language, setLanguageState] = useState<'en' | 'hi'>(() => {
    const saved = localStorage.getItem('ch_language');
    return (saved === 'hi' || saved === 'en') ? saved : 'en';
  });

  const setLanguage = (lang: 'en' | 'hi') => {
    setLanguageState(lang);
    localStorage.setItem('ch_language', lang);
  };

  const [xpBannerMessage, setXpBannerMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('ch_guest_submissions_remaining', guestSubmissionsRemaining.toString());
  }, [guestSubmissionsRemaining]);

  useEffect(() => {
    localStorage.setItem('ch_guest_submitted_issue_ids', JSON.stringify(guestSubmittedIssueIds));
  }, [guestSubmittedIssueIds]);

  const [dailyMilestones, setDailyMilestones] = useState<DailyMilestone[]>(() => {
    const saved = localStorage.getItem('ch_milestones');
    return saved ? JSON.parse(saved) : SEED_MILESTONES;
  });

  const [sectors, setSectors] = useState<SectorRisk[]>(() => {
    const saved = localStorage.getItem('ch_sectors');
    return saved ? JSON.parse(saved) : SEED_SECTORS;
  });

  const [isOffline, setIsOffline] = useState(false);
  const [offlineBuffer, setOfflineBuffer] = useState<Omit<Issue, "id" | "createdAt" | "upvotes" | "trustVerified" | "simulatedCollaborators" | "legalEscalationBrief">[]>(() => {
    const saved = localStorage.getItem('ch_offline_buffer');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedIssueId, setSelectedIssueIdState] = useState<string | null>(null);
  const [viewMode, setViewModeState] = useState<'map' | 'leaderboards' | 'tasks' | 'news' | 'profile' | 'twin'>('map');
  const [viewingIssue, setViewingIssue] = useState<Issue | null>(null);
  const [timeRemaining, setTimeRemaining] = useState("13:42:15");
  const [detectedCoords, setDetectedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [detectedAddress, setDetectedAddress] = useState<string | null>(null);
  const [isNavigationOpen, setIsNavigationOpen] = useState(false);
  const [activeNavigationTab, setActiveNavigationTab] = useState<'leaderboard' | 'tasks' | 'news' | 'profile'>('leaderboard');

  // Synchronize localStorage on states update
  useEffect(() => {
    localStorage.setItem('ch_issues', JSON.stringify(issues));
  }, [issues]);

  useEffect(() => {
    localStorage.setItem('ch_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    if (userProfile.isLoggedIn && guestSubmittedIssueIds.length > 0) {
      setIssues(prev => prev.map(issue => {
        if (guestSubmittedIssueIds.includes(issue.id)) {
          return {
            ...issue,
            reportedBy: userProfile.name || userProfile.email || "Sanya Bhargava"
          };
        }
        return issue;
      }));
      setGuestSubmittedIssueIds([]);
    }
  }, [userProfile.isLoggedIn, guestSubmittedIssueIds, userProfile.name, userProfile.email]);

  useEffect(() => {
    localStorage.setItem('ch_milestones', JSON.stringify(dailyMilestones));
  }, [dailyMilestones]);

  useEffect(() => {
    localStorage.setItem('ch_offline_buffer', JSON.stringify(offlineBuffer));
  }, [offlineBuffer]);

  // Midnight Countdown simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      const diffMs = midnight.getTime() - now.getTime();
      
      const hrs = Math.floor(diffMs / 3600000);
      const mins = Math.floor((diffMs % 3600000) / 60000);
      const secs = Math.floor((diffMs % 60000) / 1000);
      
      const format = (num: number) => num.toString().padStart(2, '0');
      setTimeRemaining(`${format(hrs)}:${format(mins)}:${format(secs)}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Set selected issue ID & view details
  const setSelectedIssueId = (id: string | null) => {
    setSelectedIssueIdState(id);
    const matched = issues.find(i => i.id === id);
    setViewingIssue(matched || null);
  };

  // Anti-viewport routing rule
  const setViewMode = (mode: 'map' | 'leaderboards' | 'tasks' | 'news' | 'profile' | 'twin') => {
    setViewModeState(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleOfflineMode = () => {
    setIsOffline(prev => {
      const next = !prev;
      if (!next && offlineBuffer.length > 0) {
        // Trigger automated sync if going online
        setTimeout(() => syncOfflineQueue(), 300);
      }
      return next;
    });
  };

  // Rule-based AI triage & cost generator
  const evaluateTriageAndRisk = (title: string, description: string, category: string): { riskLevel: RiskLevel, riskJustification: string, estimate: RepairEstimate, brief: string } => {
    const textLower = (title + " " + description).toLowerCase();
    
    let riskLevel: RiskLevel = 'LOW';
    let riskJustification = 'LOW RISK: Routine issue representing mostly visual or localized aesthetic minor inconvenience. No physical injury hazard reported.';
    
    // Critical indicators
    const isCritical = 
      textLower.includes('downed line') || 
      textLower.includes('exposed wire') || 
      textLower.includes('high-voltage') || 
      textLower.includes('ruptured water main') || 
      textLower.includes('sinkhole') || 
      textLower.includes('gas leak') || 
      textLower.includes('sparks') ||
      textLower.includes('collapsing');
      
    // High indicators
    const isHigh = 
      textLower.includes('pothole') && (textLower.includes('highway') || textLower.includes('speed') || textLower.includes('intersection')) ||
      textLower.includes('traffic light') || 
      textLower.includes('chemical') || 
      textLower.includes('toxic') || 
      textLower.includes('dumping') || 
      textLower.includes('spill');

    const isMedium = 
      textLower.includes('clog') || 
      textLower.includes('blocked') || 
      textLower.includes('obstructed') || 
      textLower.includes('sidewalk') || 
      textLower.includes('overgrown');

    if (isCritical) {
      riskLevel = 'CRITICAL';
      riskJustification = `🚨 CRITICAL RISK: System evaluated critical infrastructural compromise. Exposure of high energy or high volume pressurized vectors (${
        textLower.includes('line') || textLower.includes('voltage') ? 'Dielectric hazard / sparks' : 'Fluid cavitation / mass sinkhole'
      }) creates immediate life-threatening hazard. Imminent collapse or lethal physical impact possible. Emergency municipal mobilization is required immediately.`;
    } else if (isHigh) {
      riskLevel = 'HIGH';
      riskJustification = `HIGH RISK: High consequence traffic or toxic chemical dispersion vectors detected. Rapid escalation probable. Active blind intersection or highway transition compromise threatens multi-vehicle safety. Requires dispatch within 12 hours.`;
    } else if (isMedium) {
      riskLevel = 'MEDIUM';
      riskJustification = `MEDIUM RISK: Localized drainage, pedestrian block, or sign line-of-sight impairment. High damage probability under severe weather conditions but poses no immediate, non-preventable physical life-threat. Action recommended within 48 hours.`;
    }

    // Material Estimate Generators
    let cost = 180;
    let time = "1 Hour";
    let materials = ["General containment signage", "Service safety barricades"];

    if (category === 'Utilities') {
      if (riskLevel === 'CRITICAL') {
        cost = 6800;
        time = "5 Hours";
        materials = ["Dielectric line insulation blankets", "Heavy excavation backfill", "Pneumatic seal joints", "Emergency bypass routing pumps"];
      } else {
        cost = 850;
        time = "2.5 Hours";
        materials = ["Replacement gaskets", "O-ring pack", "Hydrant key toolkit"];
      }
    } else if (category === 'Roadways') {
      if (riskLevel === 'CRITICAL' || riskLevel === 'HIGH') {
        cost = 4200;
        time = "4 Hours";
        materials = ["Conflict monitor microprocessor relay board", "Traffic control signal modules", "Retro-reflective orange channelizers"];
      } else {
        cost = 220;
        time = "1 Hour";
        materials = ["Asphalt cold mix compound (2 bags)", "Tack bonding coat spray", "Hand tamper"];
      }
    } else if (category === 'Environment') {
      cost = 1400;
      time = "3 Hours";
      materials = ["Absorbent chemical sheets", "Durable seal recovery barrels", "Personal safety hazmat gear"];
    }

    const estimate: RepairEstimate = { cost, time, materials };

    // Legal Brief
    const brief = `MUNICIPAL VIOLATION DEFECT REPORT\nTO: Director of Urban Transit and Community Safety\nRE: Statutory Claim - Active Threat: ${title.toUpperCase()}\n\nPlease take immediate notice that an active public nuisance exists at ${category} sector. This hazard represents a clear violation of municipal charter code § 115 and presents direct public safety compromise. Immediate intervention is required. Under sovereign liability acts, failure of the municipality to remediate a dangerous condition of public property upon actual notice creates immediate tort liability for all subsequent injuries.`;

    return { riskLevel, riskJustification, estimate, brief };
  };

  const triggerSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.frequency.value = 523.25; // C5
      osc1.type = 'sine';
      gain1.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc1.start();
      osc1.stop(audioCtx.currentTime + 0.3);

      setTimeout(() => {
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.frequency.value = 659.25; // E5
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
        osc2.start();
        osc2.stop(audioCtx.currentTime + 0.4);
      }, 100);

      setTimeout(() => {
        const osc3 = audioCtx.createOscillator();
        const gain3 = audioCtx.createGain();
        osc3.connect(gain3);
        gain3.connect(audioCtx.destination);
        osc3.frequency.value = 783.99; // G5
        osc3.type = 'sine';
        gain3.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain3.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
        osc3.start();
        osc3.stop(audioCtx.currentTime + 0.6);
      }, 200);
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  const completeMilestone = (id: string) => {
    setDailyMilestones(prev => {
      let alreadyCompleted = false;
      const next = prev.map(m => {
        if (m.id === id) {
          if (m.completed) alreadyCompleted = true;
          return { ...m, completed: true };
        }
        return m;
      });

      if (!alreadyCompleted) {
        triggerSound();
        const milestone = prev.find(m => m.id === id);
        if (milestone) {
          setLatestToast({ title: milestone.title, points: milestone.pointsReward });
          setUserProfile(profile => {
            const nextPoints = profile.points + milestone.pointsReward;
            let nextTier = profile.tier;
            if (nextPoints >= 400) nextTier = 'Mythic Hero';
            else if (nextPoints >= 320) nextTier = 'Platinum Hero';
            else if (nextPoints >= 240) nextTier = 'Gold Hero';
            else if (nextPoints >= 120) nextTier = 'Silver Hero';
            else nextTier = 'Bronze Hero';

            return {
              ...profile,
              points: nextPoints,
              tier: nextTier
            };
          });
        }
      }
      return next;
    });
  };

  const handleFallbackLocation = () => {
    const indoreCity = { name: "Indore", state: "Madhya Pradesh", pin: "452001", lat: 22.7196, lng: 75.8577 };
    setDetectedCoords({ lat: indoreCity.lat, lng: indoreCity.lng });
    setDetectedAddress("Vijay Nagar, Indore, Madhya Pradesh - 452010");

    setUserProfile(prev => {
      const next = {
        ...prev,
        city: indoreCity.name,
        state: indoreCity.state,
        postalCode: indoreCity.pin
      };
      localStorage.setItem('ch_user_profile', JSON.stringify(next));
      return next;
    });
  };

  const triggerGeolocation = () => {
    if (!navigator.geolocation) {
      console.warn("Geolocation is not supported by this browser.");
      handleFallbackLocation();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        setDetectedCoords({ lat, lng });

        const CITIES = [
          { name: "Indore", state: "Madhya Pradesh", pin: "452001", lat: 22.7196, lng: 75.8577 },
          { name: "Mumbai", state: "Maharashtra", pin: "400001", lat: 19.0760, lng: 72.8777 },
          { name: "New Delhi", state: "Delhi", pin: "110001", lat: 28.6139, lng: 77.2090 },
          { name: "Bengaluru", state: "Karnataka", pin: "560001", lat: 12.9716, lng: 77.5946 }
        ];

        let closestCity = CITIES[0];
        let minDistanceSq = Infinity;
        CITIES.forEach(city => {
          const dLat = lat - city.lat;
          const dLng = lng - city.lng;
          const distSq = dLat * dLat + dLng * dLng;
          if (distSq < minDistanceSq) {
            minDistanceSq = distSq;
            closestCity = city;
          }
        });

        let computedAddress = "";
        if (closestCity.name === "Indore" || (Math.abs(lat - 22.7196) < 2.0 && Math.abs(lng - 75.8577) < 2.0)) {
          closestCity = CITIES[0];
          computedAddress = "72, Vijay Nagar, Indore, Madhya Pradesh - 452010";
        } else {
          if (closestCity.name === "Bengaluru") {
            computedAddress = "12, 100 Feet Road, Indiranagar, Bengaluru, Karnataka - 560038";
          } else if (closestCity.name === "Mumbai") {
            computedAddress = "101, Bandra West, Mumbai, Maharashtra - 400050";
          } else if (closestCity.name === "New Delhi") {
            computedAddress = "45, Connaught Circus, New Delhi, Delhi - 110001";
          } else {
            computedAddress = `Community Hub, ${closestCity.name}, ${closestCity.state} - ${closestCity.pin}`;
          }
        }

        setDetectedAddress(computedAddress);

        setUserProfile(prev => {
          const next = {
            ...prev,
            city: closestCity.name,
            state: closestCity.state,
            postalCode: closestCity.pin
          };
          localStorage.setItem('ch_user_profile', JSON.stringify(next));
          return next;
        });

        setLatestToast({
          title: `Locked to ${closestCity.name} Hub • Geolocation Verified`,
          points: 15
        });
      },
      (error) => {
        console.warn("Geolocation access denied or failed:", error);
        handleFallbackLocation();
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const login = (email: string, password: string, rememberMe: boolean) => {
    if (!email.includes('@')) {
      return { success: false, error: "Please enter a valid email address." };
    }
    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters." };
    }

    const profile: UserProfile = {
      name: email === "sanyabhargava72@gmail.com" ? "Sanya Bhargava" : email.split('@')[0],
      email: email,
      points: email === "sanyabhargava72@gmail.com" ? 240 : 100,
      tier: email === "sanyabhargava72@gmail.com" ? "Silver Hero" : "Bronze Hero",
      avatarUrl: email === "sanyabhargava72@gmail.com" 
        ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" 
        : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      postalCode: "560001",
      createdAt: "2026-05-01",
      totalReports: email === "sanyabhargava72@gmail.com" ? 14 : 2,
      totalFixes: email === "sanyabhargava72@gmail.com" ? 8 : 1,
      isGuest: false,
      isLoggedIn: true,
      password: password,
      country: "India",
      state: "Karnataka",
      city: "Bengaluru"
    };

    setUserProfile(profile);
    if (rememberMe) {
      localStorage.setItem('ch_user_profile', JSON.stringify(profile));
    }
    setTimeout(() => {
      triggerGeolocation();
    }, 100);
    return { success: true };
  };

  const register = (name: string, email: string, password: string, postalCode: string, avatarUrl: string) => {
    if (!name || !email || !password || !postalCode) {
      return { success: false, error: "All fields are required." };
    }
    if (!email.includes('@')) {
      return { success: false, error: "Please enter a valid email address." };
    }
    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters." };
    }

    const geo = getGeographicDetails(postalCode);
    if (!geo) {
      return { 
        success: false, 
        error: "Invalid 6-digit Indian PIN code. Must start with 452 (Indore), 400 (Mumbai), 110 (New Delhi), or 560 (Bengaluru)." 
      };
    }

    const profile: UserProfile = {
      name,
      email,
      points: 100,
      tier: "Bronze Hero",
      avatarUrl: avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      postalCode,
      createdAt: new Date().toISOString().split('T')[0],
      totalReports: 0,
      totalFixes: 0,
      isGuest: false,
      isLoggedIn: true,
      password: password,
      country: "India",
      state: geo.state,
      city: geo.city
    };

    setUserProfile(profile);
    localStorage.setItem('ch_user_profile', JSON.stringify(profile));
    setTimeout(() => {
      triggerGeolocation();
    }, 100);
    return { success: true };
  };

  const logout = () => {
    const guestProfile: UserProfile = {
      name: "Guest User",
      email: "guest@communityhero.org",
      points: 0,
      tier: "Bronze Hero",
      avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      postalCode: "560001",
      createdAt: new Date().toISOString().split('T')[0],
      totalReports: 0,
      totalFixes: 0,
      isGuest: true,
      isLoggedIn: false,
      country: "India",
      state: "Karnataka",
      city: "Bengaluru"
    };
    setUserProfile(guestProfile);
    localStorage.removeItem('ch_user_profile');
  };

  const updateProfile = (updatedFields: Partial<UserProfile>) => {
    setUserProfile(prev => {
      let geoFields = {};
      if (updatedFields.postalCode) {
        const geo = getGeographicDetails(updatedFields.postalCode);
        if (geo) {
          geoFields = {
            state: geo.state,
            city: geo.city
          };
        }
      }
      const next = { ...prev, ...updatedFields, ...geoFields };
      localStorage.setItem('ch_user_profile', JSON.stringify(next));
      return next;
    });
  };

  const addIssue = (issueData: {
    title: string;
    description: string;
    category: string;
    address: string;
    lat: number;
    lng: number;
    reportedBy: string;
    mediaUrl: string;
    metadataStripped: boolean;
  }) => {
    if (isOffline) {
      // Buffer it locally
      setOfflineBuffer(prev => [...prev, issueData]);
      return;
    }

    // Evaluate risk and cost metrics instantly
    const { riskLevel, riskJustification, estimate, brief } = evaluateTriageAndRisk(
      issueData.title,
      issueData.description,
      issueData.category
    );

    let issuePostalCode = "560001";
    const pinMatch = issueData.address.match(/\b([1-9][0-9]{5})\b/);
    if (pinMatch) {
      issuePostalCode = pinMatch[1];
    } else {
      const lat = issueData.lat;
      const lng = issueData.lng;
      if (lat > 22 && lat < 23 && lng > 75 && lng < 76) {
        issuePostalCode = "452001";
      } else if (lat > 18 && lat < 20 && lng > 72 && lng < 73) {
        issuePostalCode = "400001";
      } else if (lat > 28 && lat < 29 && lng > 77 && lng < 78) {
        issuePostalCode = "110001";
      } else if (lat > 12 && lat < 14 && lng > 77 && lng < 78) {
        issuePostalCode = "560001";
      } else if (/^[1-9][0-9]{5}$/.test(userProfile.postalCode)) {
        issuePostalCode = userProfile.postalCode;
      }
    }

    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      title: issueData.title,
      description: issueData.description,
      category: issueData.category,
      riskLevel,
      riskJustification,
      status: "Pending",
      location: {
        lat: issueData.lat,
        lng: issueData.lng,
        address: issueData.address
      },
      postalCode: issuePostalCode,
      createdAt: new Date().toISOString(),
      upvotes: 1,
      reportedBy: issueData.reportedBy || "Anonymous Citizen",
      mediaUrl: issueData.mediaUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
      metadataStripped: issueData.metadataStripped,
      trustVerified: true, // Proof of locality passed
      historicalClimateMatch: `Verified Proof of Locality: Visual structure conforms. Ambient light and weather attributes matched with 2026-06-27 local environmental data.`,
      repairEstimate: estimate,
      legalEscalationBrief: brief,
      simulatedCollaborators: riskLevel === 'CRITICAL' ? [
        { id: `collab-${Date.now()}-1`, name: "Safety Patrol Node", active: true, lat: issueData.lat + 0.0002, lng: issueData.lng - 0.0002 },
        { id: `collab-${Date.now()}-2`, name: "Muni Responder Alpha", active: true, lat: issueData.lat - 0.0003, lng: issueData.lng + 0.0001 }
      ] : []
    };

    setIssues(prev => [newIssue, ...prev]);

    if (!userProfile.isLoggedIn) {
      setGuestSubmissionsRemaining(prev => Math.max(0, prev - 1));
      setGuestSubmittedIssueIds(prev => [...prev, newIssue.id]);
    }

    // Give points and XP to user!
    setUserProfile(prev => {
      const nextPoints = prev.points + 25;
      let nextTier = prev.tier;
      if (nextPoints >= 400) nextTier = 'Mythic Hero';
      else if (nextPoints >= 320) nextTier = 'Platinum Hero';
      else if (nextPoints >= 240) nextTier = 'Gold Hero';
      else if (nextPoints >= 120) nextTier = 'Silver Hero';
      
      const currentXp = prev.xp !== undefined ? prev.xp : 750;
      const currentLevel = prev.level !== undefined ? prev.level : 3;
      const currentLevelName = prev.levelName || "Neighborhood Guardian";

      let nextXp = currentXp + 50;
      let nextLevel = currentLevel;
      let nextLevelName = currentLevelName;

      if (nextXp >= 1000) {
        nextXp = nextXp - 1000;
        nextLevel = currentLevel + 1;
        if (nextLevel === 4) {
          nextLevelName = "Elite Protector";
        } else if (nextLevel >= 5) {
          nextLevelName = "Civic Legend";
        }
      }

      return {
        ...prev,
        points: nextPoints,
        tier: nextTier,
        totalReports: (prev.totalReports || 0) + 1,
        xp: nextXp,
        level: nextLevel,
        levelName: nextLevelName
      };
    });

    setXpBannerMessage("+50 XP Earned! Great work helping the community!");
    setTimeout(() => {
      setXpBannerMessage(null);
    }, 4000);

    // Auto-complete milestone m-2 (File 1 Infrastructure Report)
    setTimeout(() => {
      completeMilestone("m-2");
    }, 150);
  };

  const upvoteIssue = (id: string) => {
    setIssues(prev => prev.map(issue => {
      if (issue.id === id) {
        return { ...issue, upvotes: issue.upvotes + 1 };
      }
      return issue;
    }));

    // Reward points for upvoting/validating
    setUserProfile(prev => {
      const nextPoints = prev.points + 5;
      let nextTier = prev.tier;
      if (nextPoints >= 400) nextTier = 'Mythic Hero';
      else if (nextPoints >= 320) nextTier = 'Platinum Hero';
      else if (nextPoints >= 240) nextTier = 'Gold Hero';
      else if (nextPoints >= 120) nextTier = 'Silver Hero';
      
      return {
        ...prev,
        points: nextPoints,
        tier: nextTier,
        totalFixes: (prev.totalFixes || 0) + 1
      };
    });

    // Auto-complete milestone m-1 (Verify 2 Local Issues)
    setTimeout(() => {
      completeMilestone("m-1");
    }, 150);
  };

  const toggleMilestone = (id: string) => {
    let gainedPoints = 0;
    setDailyMilestones(prev => prev.map(m => {
      if (m.id === id) {
        const nextCompleted = !m.completed;
        gainedPoints = nextCompleted ? m.pointsReward : -m.pointsReward;
        return { ...m, completed: nextCompleted };
      }
      return m;
    }));

    if (gainedPoints !== 0) {
      setUserProfile(prev => {
        const nextPoints = Math.max(0, prev.points + gainedPoints);
        let nextTier = prev.tier;
        if (nextPoints >= 400) nextTier = 'Mythic Hero';
        else if (nextPoints >= 320) nextTier = 'Platinum Hero';
        else if (nextPoints >= 240) nextTier = 'Gold Hero';
        else if (nextPoints >= 120) nextTier = 'Silver Hero';
        else nextTier = 'Bronze Hero';

        return { ...prev, points: nextPoints, tier: nextTier };
      });
    }
  };

  const syncOfflineQueue = () => {
    if (offlineBuffer.length === 0) return;

    // Push each buffered item
    offlineBuffer.forEach(bufferedIssue => {
      const { riskLevel, riskJustification, estimate, brief } = evaluateTriageAndRisk(
        bufferedIssue.title,
        bufferedIssue.description,
        bufferedIssue.category
      );

      let issuePostalCode = "560001";
      const pinMatch = bufferedIssue.address.match(/\b([1-9][0-9]{5})\b/);
      if (pinMatch) {
        issuePostalCode = pinMatch[1];
      } else {
        const lat = bufferedIssue.lat;
        const lng = bufferedIssue.lng;
        if (lat > 22 && lat < 23 && lng > 75 && lng < 76) {
          issuePostalCode = "452001";
        } else if (lat > 18 && lat < 20 && lng > 72 && lng < 73) {
          issuePostalCode = "400001";
        } else if (lat > 28 && lat < 29 && lng > 77 && lng < 78) {
          issuePostalCode = "110001";
        } else if (lat > 12 && lat < 14 && lng > 77 && lng < 78) {
          issuePostalCode = "560001";
        } else if (/^[1-9][0-9]{5}$/.test(userProfile.postalCode)) {
          issuePostalCode = userProfile.postalCode;
        }
      }

      const newIssue: Issue = {
        id: `issue-${Date.now()}-${Math.random()}`,
        title: bufferedIssue.title,
        description: bufferedIssue.description,
        category: bufferedIssue.category,
        riskLevel,
        riskJustification,
        status: "Pending",
        location: {
          lat: bufferedIssue.lat,
          lng: bufferedIssue.lng,
          address: bufferedIssue.address
        },
        postalCode: issuePostalCode,
        createdAt: new Date().toISOString(),
        upvotes: 1,
        reportedBy: bufferedIssue.reportedBy || "Anonymous Citizen",
        mediaUrl: bufferedIssue.mediaUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
        metadataStripped: bufferedIssue.metadataStripped,
        trustVerified: true,
        historicalClimateMatch: "Weather conditions aligned: 2026-06-27 local telemetry confirms cloud visual matching.",
        repairEstimate: estimate,
        legalEscalationBrief: brief,
        simulatedCollaborators: riskLevel === 'CRITICAL' ? [
          { id: `collab-${Date.now()}-1`, name: "Safety Patrol Node", active: true, lat: bufferedIssue.lat + 0.0002, lng: bufferedIssue.lng - 0.0002 }
        ] : []
      };

      setIssues(prev => [newIssue, ...prev]);
    });

    // Award bonus points for syncing back online
    const syncPoints = offlineBuffer.length * 30;
    setUserProfile(prev => {
      const nextPoints = prev.points + syncPoints;
      let nextTier = prev.tier;
      if (nextPoints >= 400) nextTier = 'Mythic Hero';
      else if (nextPoints >= 320) nextTier = 'Platinum Hero';
      else if (nextPoints >= 240) nextTier = 'Gold Hero';
      return { ...prev, points: nextPoints, tier: nextTier };
    });

    setOfflineBuffer([]);
    // Update first milestone as verified
    setDailyMilestones(prev => prev.map(m => {
      if (m.id === "m-1") {
        return { ...m, completed: true };
      }
      return m;
    }));
  };

  const resetDailyMilestones = () => {
    setDailyMilestones(SEED_MILESTONES);
  };

  const deleteIssue = (id: string) => {
    setIssues(prev => prev.filter(issue => issue.id !== id));
    if (selectedIssueId === id) {
      setSelectedIssueId(null);
    }
  };

  useEffect(() => {
    if (userProfile.isLoggedIn) {
      triggerGeolocation();
    }
  }, []);

  return (
    <AppContext.Provider value={{
      issues,
      userProfile,
      dailyMilestones,
      sectors,
      isOffline,
      offlineBuffer,
      selectedIssueId,
      viewMode,
      viewingIssue,
      setViewingIssue,
      toggleOfflineMode,
      setSelectedIssueId,
      setViewMode,
      addIssue,
      upvoteIssue,
      toggleMilestone,
      completeMilestone,
      syncOfflineQueue,
      resetDailyMilestones,
      timeRemaining,
      isLoggedIn: userProfile.isLoggedIn,
      isGuest: userProfile.isGuest,
      showAuthModal,
      setShowAuthModal,
      login,
      register,
      logout,
      updateProfile,
      triggerSound,
      latestToast,
      setLatestToast,
      isIntakeOpen,
      setIsIntakeOpen,
      deleteIssue,
      guestSubmissionsRemaining,
      setGuestSubmissionsRemaining,
      guestSubmittedIssueIds,
      setGuestSubmittedIssueIds,
      showAuthWallModal,
      setShowAuthWallModal,
      detectedCoords,
      detectedAddress,
      triggerGeolocation,
      language,
      setLanguage,
      xpBannerMessage,
      setXpBannerMessage,
      isNavigationOpen,
      setIsNavigationOpen,
      activeNavigationTab,
      setActiveNavigationTab
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
