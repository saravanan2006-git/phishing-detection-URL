import React, { useState } from 'react';
import { Search, Globe, Loader, AlertTriangle, Shield } from 'lucide-react';

interface UrlAnalyzerProps {
  onAnalysis: (result: any) => void;
}

// ---- PASTE YOUR FULL KEY HERE ----
const GOOGLE_API_KEY = "AIzaSyBQqpivdp3SK5IvMQl_LVY3ALtALUdVBLM"; // <-- PASTE YOUR FULL KEY HERE
// ------------------------------------

// ---- List of popular domains to check against for typosquatting ----
const POPULAR_DOMAINS = [
  'google.com', 'facebook.com', 'youtube.com', 'paypal.com', 'amazon.com',
  'microsoft.com', 'apple.com', 'netflix.com', 'instagram.com', 'twitter.com',
  'linkedin.com', 'gmail.com', 'yahoo.com', 'wellsfargo.com', 'chase.com',
  'bankofamerica.com', 'ebay.com', 'walmart.com', 'target.com'
];
// -----------------------------------------------------------------------


const UrlAnalyzer: React.FC<UrlAnalyzerProps> = ({ onAnalysis }) => {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // --- START OF SIMULATION LOGIC ---

  // Levenshtein distance function to check for typos
  const levenshteinDistance = (s: string, t: string) => {
    if (!s.length) return t.length;
    if (!t.length) return s.length;
    const arr = [];
    for (let i = 0; i <= t.length; i++) {
      arr[i] = [i];
      for (let j = 1; j <= s.length; j++) {
        arr[i][j] =
          i === 0
            ? j
            : Math.min(
                arr[i - 1][j] + 1,
                arr[i][j - 1] + 1,
                arr[i - 1][j - 1] + (s[j - 1] === t[i - 1] ? 0 : 1)
              );
      }
    }
    return arr[t.length][s.length];
  };

  const extractLocalFeatures = (url: string) => {
    let fullUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      fullUrl = `https://${url}`;
    }

    try {
      const urlObj = new URL(fullUrl);
      const domain = urlObj.hostname.replace(/^www\./, ''); // Get clean domain
      
      return {
        domain: domain, // Added for typosquatting check
        urlLength: url.length,
        domainLength: urlObj.hostname.length,
        hasIpAddress: /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(urlObj.hostname),
        hasHttps: urlObj.protocol === 'https:', // Corrected this
        subdomainCount: urlObj.hostname.split('.').length - 2,
        hasAtSymbol: url.includes('@'),
        hasRedirect: url.includes('//') && !url.startsWith('https://') && !url.startsWith('http://'),
        suspiciousWords: countSuspiciousWords(url.toLowerCase()),
        domainAge: Math.floor(Math.random() * 365 * 10) + 1, // Simulated, ensured not 0
        hasPort: urlObj.port !== '',
        pathDepth: urlObj.pathname.split('/').filter(p => p).length,
        queryParams: urlObj.searchParams.toString().length,
        tldLength: urlObj.hostname.split('.').pop()?.length || 0
      };
    } catch (error) {
      console.error("Invalid URL for local features:", error);
      return {
        domain: '', urlLength: url.length, domainLength: 0, hasIpAddress: false, 
        hasHttps: false, subdomainCount: 0, hasAtSymbol: url.includes('@'), 
        hasRedirect: false, suspiciousWords: 10, domainAge: 1, hasPort: false, 
        pathDepth: 0, queryParams: 0, tldLength: 0
      };
    }
  };

  const countSuspiciousWords = (url: string) => {
    const suspicious = [
      'secure', 'account', 'update', 'confirm', 'verify', 'login', 'signin', 'bank', 
      'paypal', 'admin', 'cmd', 'dispatch', 'cgi-bin', '.php', '.exe', 'config',
      'personal', 'credentials', 'password', 'support', 'service', 'recover',
      '.js', '.zip', '.rar', 'webscr', 'wp-admin', 'includes', 'billing'
    ];
    return suspicious.reduce((count, word) => count + (url.includes(word) ? 1 : 0), 0);
  };

  const runLocalSimulation = (features: any) => {
    let score = 0.0;
    
    // --- Typosquatting Check ---
    let isTyposquat = false;
    const inputDomain = features.domain;
    if (inputDomain) {
      for (const popularDomain of POPULAR_DOMAINS) {
        const distance = levenshteinDistance(inputDomain, popularDomain);
        if (distance > 0 && distance <= 1) { // 1 typo (e.g., gogle.com)
          isTyposquat = true;
          break;
        }
      }
    }
    if (isTyposquat) score += 0.5; // Heavy penalty for being a typo
    // ---------------------------------

    if (features.urlLength > 75) score += 0.15;
    if (features.hasIpAddress) score += 0.25;
    if (!features.hasHttps) score += 0.2;
    if (features.hasAtSymbol) score += 0.3;
    if (features.hasRedirect) score += 0.2;
    if (features.subdomainCount > 3) score += 0.15;
    if (features.domainAge < 30) score += 0.25;
    if (features.suspiciousWords > 0) score += 0.2;
    if (features.suspiciousWords > 2) score += 0.15;
    if (features.pathDepth > 4) score += 0.15;
    if (features.queryParams > 50) score += 0.2;
    if (features.tldLength > 3 || features.tldLength < 2) score += 0.1;

    score = Math.max(0, Math.min(1, score)); // Clamp score
    const isScam = score > 0.4; // Threshold
    
    return { isScam, score, isTyposquat };
  };

  // --- END OF SIMULATION LOGIC ---


  // --- START OF HYBRID ANALYSIS ---
  const analyzeUrl = async () => {
    if (!url.trim()) return;

    setIsAnalyzing(true);
    const startTime = performance.now();

    let fullUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      fullUrl = `http://${url}`;
    }
    
    const localFeatures = extractLocalFeatures(fullUrl);

    const apiUrl = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${GOOGLE_API_KEY}`;
    const requestBody = {
      client: { clientId: "scamshield-ai-project", clientVersion: "1.0.0" },
      threatInfo: {
        threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
        platformTypes: ["ANY_PLATFORM"],
        threatEntryTypes: ["URL"],
        threatEntries: [{ url: fullUrl }]
      }
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Google API Error:", errorData);
        throw new Error(`Google API error: ${errorData.error.message || response.statusText}`);
      }
      
      const data = await response.json();
      const endTime = performance.now();
      const processingTime = (endTime - startTime) / 1000;

      let finalPrediction;

      if (data.matches && data.matches.length > 0) {
        const threatType = data.matches[0].threatType.replace(/_/g, ' ');
        finalPrediction = {
          label: `Known Threat (${threatType})`,
          confidence: 99,
          riskScore: 95,
          category: 'danger', 
          threatType: threatType
        };

      } else {
        // Run local simulation
        const localResult = runLocalSimulation(localFeatures);

        if (localResult.isScam) {
          finalPrediction = {
            label: localResult.isTyposquat ? 'Suspicious (Typosquat)' : 'Suspicious',
            confidence: Math.max(50, Math.min(95, Math.round(localResult.score * 100) + 30)),
            riskScore: Math.round(localResult.score * 100),
            category: 'warning', 
            threatType: localResult.isTyposquat ? 'Typosquatting' : 'Suspicious Characteristics'
          };
        } else {
          finalPrediction = {
            label: 'Legitimate',
            confidence: Math.max(70, Math.min(99, 100 - Math.round(localResult.score * 100))),
            riskScore: Math.round(localResult.score * 100),
            category: 'safe', 
            threatType: 'N/A'
          };
        }
      }

      const result = {
        url: fullUrl,
        prediction: finalPrediction,
        confidence: finalPrediction.confidence,
        features: localFeatures, // Send all the rich features
        timestamp: new Date().toISOString(),
        processingTime: processingTime
      };

      onAnalysis(result);

    } catch (error) {
      console.error('Analysis failed:', error);
      onAnalysis({
        url: fullUrl,
        prediction: { label: 'Analysis Error', confidence: 0, riskScore: 50, category: 'error', threatType: 'Error' },
        features: localFeatures,
        timestamp: new Date().toISOString(),
        processingTime: (performance.now() - startTime) / 1000
      });
    }

    setIsAnalyzing(false);
  };
  // --- END OF HYBRID ANALYSIS ---

  // --- JSX (Visual Part) ---
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-blue-600/20 rounded-full mb-4">
          <Search className="h-8 w-8 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">URL Security Analysis</h2>
        <p className="text-slate-300">Enter a website URL to analyze for potential security threats</p>
      </div>

      <div className="space-y-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Globe className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter website URL (e.g., example.com)"
            className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            onKeyPress={(e) => e.key === 'Enter' && analyzeUrl()}
          />
        </div>

        <button
          onClick={analyzeUrl}
          disabled={!url.trim() || isAnalyzing}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-medium py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              <span>Analyzing URL...</span>
            </>
          ) : (
            <>
              <Shield className="h-5 w-5" />
              <span>Analyze Security</span>
            </>
          )}
        </button>

        <div className="pt-4 border-t border-white/10">
          <p className="text-sm text-slate-400 mb-3">Try these examples:</p>
          <div className="flex flex-wrap gap-2">
            {['google.com', 'gogle.com', 'micrsoft.com', 'suspicious-bank-update.net'].map((example) => (
              <button
                key={example}
                onClick={() => setUrl(example)}
                className="text-xs bg-white/10 hover:bg-white/20 text-slate-300 px-3 py-2 rounded-lg transition-colors duration-200"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrlAnalyzer;