import React, { useState, useEffect, Component, ErrorInfo, ReactNode } from "react";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import GPSView from "./pages/GPSView";
import SwingAnalyst from "./pages/SwingAnalyst";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";
import PracticeLog from "./pages/PracticeLog";
import Login from "./pages/Login";
import { UserProfile, GolfStats } from "./types";
import { auth, onAuthStateChanged, User, db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { AlertTriangle } from "lucide-react";
import { calculateHandicap } from "./services/golfService";

// Error Boundary
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-golf-dark flex items-center justify-center p-6 text-center text-white">
          <div className="neo-card p-8 max-w-sm border border-red-500/20">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Application Error</h2>
            <p className="text-gray-400 text-sm mb-6">{this.state.error?.message}</p>
            <button onClick={() => window.location.reload()} className="w-full h-12 bg-golf-green text-golf-dark rounded-xl font-bold">Reload App</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const INITIAL_STATS: GolfStats = {
  fir: 0,
  gir: 0,
  putts: 0,
  ballsLost: 0,
  upAndDowns: 0,
  totalRounds: 0
};

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [handicap, setHandicap] = useState(0);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    console.log("Auth listener initialized...");
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("Auth state changed:", firebaseUser?.uid || "No user");
      
      if (firebaseUser) {
        setUser(firebaseUser);
        setActiveTab("home"); 
        setAuthReady(true);
        setLoading(false);
        setProfileError(null);

        // Fetch Handicap & Profile
        const updateEcosystem = async () => {
          try {
            const hcap = await calculateHandicap(firebaseUser.uid);
            setHandicap(hcap);

            const userDocRef = doc(db, "users", firebaseUser.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
              setUserProfile({
                ...userDoc.data(),
                handicap: hcap,
                stats: userDoc.data().stats || INITIAL_STATS
              } as UserProfile);
            } else {
              const newProfile: UserProfile = {
                uid: firebaseUser.uid,
                displayName: firebaseUser.displayName || "New Member",
                email: firebaseUser.email || "",
                photoURL: firebaseUser.photoURL || "",
                handicap: hcap,
                stats: INITIAL_STATS
              };
              await setDoc(userDocRef, newProfile);
              setUserProfile(newProfile);
            }
          } catch (err) {
            console.error("Ecosystem update failed:", err);
            // Fallback
            if (!userProfile) {
              setUserProfile({
                uid: firebaseUser.uid,
                displayName: firebaseUser.displayName || "New Member",
                email: firebaseUser.email || "",
                photoURL: firebaseUser.photoURL || "",
                handicap: 0,
                stats: INITIAL_STATS
              });
            }
          }
        };

        updateEcosystem();
      } else {
        setUser(null);
        setUserProfile(null);
        setHandicap(0);
        setAuthReady(true);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading || !authReady) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center gap-6">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-2 border-golf-green/20 rounded-full" />
          <div className="absolute inset-0 border-2 border-golf-green border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-[10px] font-mono text-golf-green uppercase tracking-[0.4em] animate-pulse">Initializing Ecosystem...</p>
      </div>
    );
  }

  const renderContent = () => {
    if (profileError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-red-500" />
          <p className="text-xs text-red-400 font-mono">Sync Error: {profileError}</p>
          <button 
            onClick={() => auth.signOut()} 
            className="mt-2 text-[10px] text-golf-green border border-golf-green/20 px-3 py-1 rounded"
          >
            Reset Session
          </button>
        </div>
      );
    }

    if (!userProfile) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <div className="w-8 h-8 border-2 border-golf-green border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-mono text-golf-green uppercase tracking-widest animate-pulse">Synchronizing Clubhouse...</p>
        </div>
      );
    }

    switch (activeTab) {
      case "home": return <Dashboard stats={userProfile.stats} handicap={handicap} />;
      case "gps": return <GPSView />;
      case "swing": return <SwingAnalyst />;
      case "leaderboard": return <Leaderboard />;
      case "practice": return <PracticeLog />;
      case "profile": return <Profile profile={userProfile} />;
      default: return <Dashboard stats={userProfile.stats} handicap={handicap} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-0 md:p-8 selection:bg-blue-400/30">
      <div className="w-full h-full md:max-w-[430px] md:h-[850px] md:rounded-[55px] md:border-[12px] md:border-[#1a1a1a] md:shadow-[0_0_100px_rgba(0,0,0,0.8),0_0_30px_rgba(125,211,252,0.15)] relative overflow-hidden bg-[#0A0907] flex flex-col transition-all duration-700">
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-[#1a1a1a] rounded-b-3xl z-[1000]" />
        <ErrorBoundary>
          {!user ? (
            <Login onLoginSuccess={() => {}} />
          ) : (
            <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
              {renderContent()}
            </Layout>
          )}
        </ErrorBoundary>
      </div>
    </div>
  );
}
