import { useState } from "react";
import ChatInterface from "@/components/chat-interface";
import FileUpload from "@/components/file-upload";
import QuickActions from "@/components/quick-actions";
import QueryHistory from "@/components/query-history";

export default function Home() {
  const [currentLanguage, setCurrentLanguage] = useState<"en" | "ml">("en");
  const [location, setLocation] = useState({
    district: "Kottayam",
    state: "Kerala"
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="bg-primary-foreground text-primary rounded-full p-2">
            <i className="fas fa-seedling text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold">Digital Krishi Officer</h1>
            <p className="text-sm opacity-90">AI-Powered Agricultural Advisory</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Location Banner */}
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 mb-6 flex items-center gap-3">
          <i className="fas fa-map-marker-alt text-accent text-lg"></i>
          <div>
            <p className="font-medium text-accent-foreground">
              {location.district}, {location.state}
            </p>
            <p className="text-sm text-muted-foreground">Monsoon Season • Rice Growing Period</p>
          </div>
          <button 
            className="ml-auto text-accent hover:bg-accent/10 p-2 rounded-md transition-colors"
            onClick={() => {
              // TODO: Implement location editing
              console.log("Edit location clicked");
            }}
          >
            <i className="fas fa-edit"></i>
          </button>
        </div>

        {/* Quick Actions */}
        <QuickActions onActionClick={(query) => {
          // TODO: Pass query to chat interface
          console.log("Quick action:", query);
        }} />

        {/* Chat Interface */}
        <ChatInterface 
          currentLanguage={currentLanguage}
          onLanguageChange={setCurrentLanguage}
          location={location}
        />

        {/* Recent Queries */}
        <QueryHistory />

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t border-border">
          <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-3">
              <i className="fas fa-info-circle text-accent text-lg"></i>
              <div>
                <p className="font-medium text-accent-foreground">Need Human Expert?</p>
                <p className="text-sm text-muted-foreground">Complex queries can be escalated to local Krishi Bhavan officers</p>
              </div>
              <button 
                className="ml-auto bg-accent text-accent-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-accent/90 transition-colors"
                onClick={() => {
                  // TODO: Implement escalation
                  alert("This feature will connect you with local agricultural officers");
                }}
              >
                Contact Officer
              </button>
            </div>
          </div>
          
          <div className="text-center text-sm text-muted-foreground">
            <p>Digital Krishi Officer • Always learning, always helping</p>
            <p className="mt-1">Supported by Department of Agriculture, Kerala</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
