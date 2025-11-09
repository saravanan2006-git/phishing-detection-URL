import React, { useState } from "react";
import {
  Shield,
  Search,
  BarChart3,
  Activity,
  Globe,
  Lock,
} from "lucide-react";
import UrlAnalyzer from "./components/UrlAnalyzer";
import Dashboard from "./components/Dashboard";
import FeatureExtractor from "./components/FeatureExtractor";
import ResultsDisplay from "./components/ResultsDisplay";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const [activeTab, setActiveTab] = useState("analyzer");
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const tabs = [
    { id: "analyzer", label: "URL Analyzer", icon: Search },
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "features", label: "Feature Analysis", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-gray-800 text-white font-sans transition-all duration-300">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/10 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <motion.div
              className="p-2 bg-blue-600 rounded-xl"
              whileHover={{ rotate: 15, scale: 1.1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <Shield className="h-6 w-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                ScamShield
              </h1>
              <p className="text-xs text-blue-300">
                Phishing Detection Intelligence
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-emerald-400">
              <Lock className="h-4 w-4" />
              <span className="text-sm font-medium">Secure</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-400">
              <Globe className="h-4 w-4" />
              <span className="text-sm font-medium">Real-Time</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {!analysisResult && (
        <motion.section
          className="py-20 px-6 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="max-w-4xl mx-auto">
            <motion.div
              className="inline-flex p-5 bg-blue-500/20 rounded-full mb-6 shadow-lg"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Shield className="h-16 w-16 text-blue-400" />
            </motion.div>
            <h1 className="text-5xl font-extrabold mb-4 text-white">
              Smart Phishing URL Detector
            </h1>
            <p className="text-lg text-slate-300 mb-12 max-w-2xl mx-auto">
              Detect fraudulent and phishing websites instantly using AI-powered
              real-time threat intelligence.
            </p>

            <div className="grid grid-cols-3 gap-6 mt-10">
              {[
                { stat: "95.7%", label: "Accuracy Rate", color: "text-blue-400" },
                { stat: "2.1M+", label: "Sites Analyzed", color: "text-emerald-400" },
                { stat: "<2s", label: "Avg Analysis Time", color: "text-orange-400" },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  className="p-4 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                >
                  <div className={`text-3xl font-bold mb-1 ${item.color}`}>
                    {item.stat}
                  </div>
                  <div className="text-slate-300">{item.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* Tabs Navigation */}
      <div className="max-w-4xl mx-auto px-6 mb-10">
        <div className="flex bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden shadow-md">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileTap={{ scale: 0.95 }}
                className={`flex-1 flex items-center justify-center space-x-2 px-6 py-4 font-medium transition-all duration-300 ${
                  active
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === "analyzer" && (
            <motion.div
              key="analyzer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <UrlAnalyzer onAnalysis={setAnalysisResult} />
              {analysisResult && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <ResultsDisplay result={analysisResult} />
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <Dashboard />
            </motion.div>
          )}

          {activeTab === "features" && (
            <motion.div
              key="features"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <FeatureExtractor url={analysisResult?.url || ""} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="bg-black/60 border-t border-white/10 py-10">
        <div className="max-w-7xl mx-auto text-center space-y-2">
          <div className="flex justify-center items-center space-x-2">
            <Shield className="h-5 w-5 text-blue-400" />
            <span className="font-semibold text-white">ScamShield AI</span>
          </div>
          <p className="text-slate-400 text-sm">
            © 2025 ScamShield. Advanced Cybersecurity Powered by AI.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
