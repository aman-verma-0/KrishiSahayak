import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import FileUpload from "./file-upload";

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  analysis?: {
    category: string;
    confidence: number;
    recommendations: string[];
  };
}

interface ChatInterfaceProps {
  currentLanguage: "en" | "ml";
  onLanguageChange: (language: "en" | "ml") => void;
  location?: { district?: string; state?: string };
}

export default function ChatInterface({ currentLanguage, onLanguageChange, location }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      text: currentLanguage === "ml" 
        ? "നമസ്കാരം! കൃഷിയുമായി ബന്ധപ്പെട്ട് എന്തെങ്കിലും ചോദ്യങ്ങളുണ്ดോ? ഞാൻ നിങ്ങളെ സഹായിക്കാം."
        : "Hello! I'm your Digital Krishi Officer. You can ask me any farming question in Malayalam or English. I can help with pest control, weather advice, market prices, and more!",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  
  const [inputText, setInputText] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  
  const chatMessagesRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const submitQueryMutation = useMutation({
    mutationFn: async ({ text, image }: { text: string; image?: File }) => {
      const formData = new FormData();
      formData.append("text", text);
      formData.append("language", currentLanguage);
      if (location) {
        formData.append("location", JSON.stringify(location));
      }
      if (image) {
        formData.append("image", image);
      }

      const response = await fetch("/api/queries", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit query");
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Add AI response to chat
      const aiMessage: ChatMessage = {
        id: data.response.id,
        text: data.response.text,
        isUser: false,
        timestamp: new Date(data.response.createdAt),
        analysis: data.analysis
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      // Clear form
      setInputText("");
      setUploadedImage(null);
      
      // Invalidate queries cache
      queryClient.invalidateQueries({ queryKey: ["/api/queries/recent"] });
      
      toast({
        title: "Response received",
        description: "AI has analyzed your query successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSubmit = () => {
    const text = inputText.trim();
    if (!text && !uploadedImage) return;

    // Add user message to chat
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: text || "Image uploaded for analysis",
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);

    // Submit to API
    submitQueryMutation.mutate({
      text: text || "Please analyze this image and provide agricultural advice",
      image: uploadedImage || undefined
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleVoiceInput = () => {
    if (!isVoiceRecording) {
      setIsVoiceRecording(true);
      // TODO: Implement voice recording with Malayalam support
      toast({
        title: "Voice Input",
        description: "Voice input with Malayalam support will be implemented",
      });
      setTimeout(() => setIsVoiceRecording(false), 2000);
    }
  };

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="bg-card border border-border rounded-lg shadow-sm mb-6">
      {/* Chat Messages Area */}
      <div 
        ref={chatMessagesRef}
        className="p-4 max-h-96 overflow-y-auto space-y-4"
        data-testid="chat-messages"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${message.isUser ? "justify-end" : ""} fade-in`}
          >
            {!message.isUser && (
              <div className="bg-primary text-primary-foreground rounded-full p-2 flex-shrink-0">
                <i className="fas fa-robot text-sm"></i>
              </div>
            )}
            
            <div className={`chat-bubble rounded-lg p-3 ${
              message.isUser 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted"
            }`}>
              <p className="text-sm">{message.text}</p>
              
              {message.analysis && (
                <div className="mt-3 pt-3 border-t border-border/20">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>Category: {message.analysis.category}</p>
                    <p>Confidence: {Math.round(message.analysis.confidence * 100)}%</p>
                    {message.analysis.recommendations.length > 0 && (
                      <div>
                        <p className="font-medium">Recommendations:</p>
                        <ul className="list-disc list-inside mt-1">
                          {message.analysis.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {message.isUser && (
              <div className="bg-secondary text-secondary-foreground rounded-full p-2 flex-shrink-0">
                <i className="fas fa-user text-sm"></i>
              </div>
            )}
          </div>
        ))}

        {/* Loading state */}
        {submitQueryMutation.isPending && (
          <div className="flex items-start gap-3">
            <div className="bg-primary text-primary-foreground rounded-full p-2 flex-shrink-0">
              <i className="fas fa-robot text-sm"></i>
            </div>
            <div className="chat-bubble bg-muted rounded-lg p-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full loading"></div>
                <div className="w-2 h-2 bg-primary rounded-full loading" style={{animationDelay: "0.2s"}}></div>
                <div className="w-2 h-2 bg-primary rounded-full loading" style={{animationDelay: "0.4s"}}></div>
                <span className="text-sm text-muted-foreground ml-2">AI is analyzing...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* File Upload Area */}
      <div className="px-4 pb-2">
        <FileUpload 
          onFileSelect={setUploadedImage}
          selectedFile={uploadedImage}
        />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            {/* Language Toggle */}
            <div className="flex gap-1 mb-2">
              <Button
                size="sm"
                variant={currentLanguage === "ml" ? "default" : "secondary"}
                onClick={() => onLanguageChange("ml")}
                data-testid="button-malayalam-toggle"
              >
                മലയാളം
              </Button>
              <Button
                size="sm"
                variant={currentLanguage === "en" ? "default" : "secondary"}
                onClick={() => onLanguageChange("en")}
                data-testid="button-english-toggle"
              >
                English
              </Button>
            </div>
            
            <div className="relative">
              <Textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={
                  currentLanguage === "ml"
                    ? "കൃഷിയുമായി ബന്ധപ്പെട്ട് നിങ്ങളുടെ ചോദ്യം ചോദിക്കുക..."
                    : "Ask your farming question in Malayalam or English..."
                }
                className="pr-12 resize-none"
                rows={2}
                maxLength={500}
                data-testid="input-query"
              />
              <button
                onClick={handleVoiceInput}
                className={`absolute right-2 bottom-2 p-2 transition-colors ${
                  isVoiceRecording 
                    ? "text-destructive" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="button-voice-input"
              >
                <i className={`fas fa-microphone ${isVoiceRecording ? "animate-pulse" : ""}`}></i>
              </button>
            </div>
          </div>
          
          <Button 
            onClick={handleSubmit}
            disabled={(!inputText.trim() && !uploadedImage) || submitQueryMutation.isPending}
            className="px-6 py-3 flex items-center gap-2"
            data-testid="button-send"
          >
            <i className="fas fa-paper-plane"></i>
            <span className="hidden sm:inline">Send</span>
          </Button>
        </div>
        
        <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
          <span>Powered by AI • Responses in 2-3 seconds</span>
          <span data-testid="text-char-count">{inputText.length}/500</span>
        </div>
      </div>
    </div>
  );
}
