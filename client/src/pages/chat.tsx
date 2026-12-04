import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLanguageContext } from "@/components/LanguageProvider";
import ChatHeader from "@/components/ui/chat-header";
import ChatInterface from "@/components/ui/chat-interface";
import ChatBubbleInterface from "@/components/ui/chat-bubble-interface";
import ChatBriefInterface from "@/components/ui/chat-brief-interface";
import { ChatServiceNotice } from "@/components/ui/chat-service-notice";
import UserProfileForm from "@/components/ui/user-profile-form";
import QuestionLimitIndicator from "@/components/ui/question-limit-indicator";
import ChatLanguageBanner from "@/components/ui/chat-language-banner";
import PurchaseCreditsModal from "@/components/modals/purchase-credits-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { MessageCircle, Plus, Search, Calendar, Clock, List, MessageSquare, Globe, BookOpen, Heart, Users, Briefcase, Brain, Sparkles, ArrowLeft, Lightbulb, Shield, Target, Smile, Moon, Dumbbell, TreePine, Volume2, VolumeX } from "lucide-react";
import { GoogleTranslateDialog } from "@/components/ui/google-translate-dialog";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Conversation, Message } from "@shared/schema";
import { SEOHead } from "@/components/SEOHead";
import { trackEvent } from "@/lib/analytics";
import type { ChatServiceStatus } from "@shared/chat-service";

export default function Chat() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [currentConversationId, setCurrentConversationId] = useState<number | null>(
    id ? parseInt(id) : null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDateFilter, setSelectedDateFilter] = useState<"all" | "today" | "week" | "month">("all");
  const [userProfile, setUserProfile] = useState<any>(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [showConversationsSheet, setShowConversationsSheet] = useState(false);
  const [chatMode, setChatMode] = useState<"classic" | "bubbles" | "brief">(() => {
    const saved = localStorage.getItem('nflow-chat-mode');
    return (saved === "bubbles" || saved === "classic" || saved === "brief") ? saved : "classic";
  });
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('nuxa-voice-enabled');
    return saved === 'true';
  });
  const [showResourcesPanel, setShowResourcesPanel] = useState(false);
  const [responseReportedUnavailable, setResponseReportedUnavailable] = useState(false);

  // Authentication handled by session-based auth
  const { user, isLoading: isAuthLoading } = useAuth();
  const { t, currentLanguage, changeLanguage, languages } = useLanguageContext();

  const { data: chatServiceStatus } = useQuery<ChatServiceStatus>({
    queryKey: ["/api/chat/service-status"],
    queryFn: async () => {
      const response = await fetch("/api/chat/service-status", { credentials: "include" });
      if (!response.ok) throw new Error("Unable to load chat service status");
      return response.json();
    },
    enabled: !!user && user.hasActiveSubscription,
    refetchInterval: 60000,
    refetchOnWindowFocus: false,
  });

  // Check subscription status and redirect if needed
  useEffect(() => {
    if (!isAuthLoading && user && !user.hasActiveSubscription) {
      toast({
        title: t('chat.subscription.required.title'),
        description: t('chat.subscription.required.description'),
        variant: "destructive",
        duration: 5000,
      });
      setLocation("/#precios");
      return;
    }
  }, [user, isAuthLoading, setLocation, toast]);

  // Check for existing user profile
  useEffect(() => {
    if (user?.id && user.hasActiveSubscription) {
      // Trial users skip the profile form — go straight to chat
      if ((user as any).subscriptionStatus === 'trial' || (user as any).subscriptionPlan === 'trial') {
        setShowProfileForm(false);
        return;
      }
      // Check if profile is completed in database
      if (user.profileCompleted && user.ageRange && user.gender) {
        setUserProfile({
          age: user.ageRange,
          gender: user.gender
        });
        setShowProfileForm(false);
      } else {
        // Check localStorage as fallback
        const savedProfile = localStorage.getItem(`userProfile_${user.id}`);
        if (savedProfile) {
          setUserProfile(JSON.parse(savedProfile));
          setShowProfileForm(false);
        } else {
          setShowProfileForm(true);
        }
      }
    }
  }, [user?.id, user?.hasActiveSubscription, user?.profileCompleted, user?.ageRange, user?.gender]);

  // Fetch question limit (used to detect trial exhaustion)
  const { data: questionLimit } = useQuery<{ canAsk: boolean; isTrial: boolean; remaining: number; used: number; limit: number; requiresVerification?: boolean }>({
    queryKey: ["/api/question-limit"],
    enabled: !!user && user.hasActiveSubscription,
    refetchInterval: 10000,
  });
  const isTrialUnverified = questionLimit?.requiresVerification === true;
  const isTrialExhausted = questionLimit?.isTrial && !questionLimit?.canAsk && !isTrialUnverified;

  // Fetch conversations list (subscription already verified in login)
  const { data: conversations = [], isLoading: isLoadingConversations } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    enabled: !!user && user.hasActiveSubscription,
    refetchOnWindowFocus: false,
  });

  // Fetch messages for current conversation
  const { data: messages = [], isLoading: isLoadingMessages, refetch: refetchMessages } = useQuery<Message[]>({
    queryKey: [`/api/conversations/${currentConversationId}/messages`],
    enabled: !!currentConversationId,
    refetchOnWindowFocus: false,
    staleTime: 0,
    gcTime: 0,
  });

  // Create new conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: async (title: string) => {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
        }),
        credentials: 'include', // Include session cookies
      });
      if (!response.ok) {
        throw new Error('Failed to create conversation');
      }
      return response.json();
    },
    onSuccess: (newConversation: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setCurrentConversationId(newConversation.id);
      setLocation(`/chat/${newConversation.id}`);
      toast({
        title: t('chat.success'),
        description: t('chat.newConversationCreated'),
      });
    },
    onError: (error) => {
      console.error("Error creating conversation:", error);
      toast({
        title: t('chat.error'),
        description: t('chat.error.createConversation'),
        variant: "destructive",
      });
    },
  });

  // Send message mutation with auto-conversation creation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: number; content: string }) => {
      // Get locale from current language
      const locale = currentLanguage === 'en' ? 'en-US' : currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'de' ? 'de-DE' : 'es-ES';
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Accept-Language': locale
        },
        body: JSON.stringify({
          content,
          userProfile,
          language: currentLanguage,
          chatMode, // Send chat mode for response style adaptation
        }),
        credentials: 'include',
      });
      
      if (!response.ok) {
        const failure = await response.json().catch(() => ({}));
        throw new Error(`HTTP ${response.status}: ${failure.code || ""} ${failure.message || response.statusText}`);
      }
      
      return response.json();
    },
    onSuccess: (result: { responseKind?: "ai" | "automatic"; aiUnavailable?: boolean }) => {
      if (result.responseKind === "ai") setResponseReportedUnavailable(false);
      else if (result.aiUnavailable === true) setResponseReportedUnavailable(true);
      queryClient.invalidateQueries({ queryKey: ["/api/chat/service-status"] });
      trackEvent(result.responseKind === "ai" ? "chat_message_succeeded" : "chat_automatic_notice", {
        chat_mode: chatMode,
        language: currentLanguage,
      });
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/question-limit"] });
    },
    onError: (error: any) => {
      console.error("Error sending message:", error);
      trackEvent("chat_message_failed", {
        chat_mode: chatMode,
        language: currentLanguage,
        reason: error.message?.includes("429") ? "limit" : "network_or_server",
      });
      
      if (error.message?.includes("TRIAL_VERIFICATION_REQUIRED")) {
        trackEvent("chat_access_blocked", { reason: "verification_required" });
        toast({ title: "Verifica tu prueba gratuita", description: "Confirma tu correo y tu móvil antes de usar las 2 preguntas.", variant: "destructive" });
        queryClient.invalidateQueries({ queryKey: ["/api/question-limit"] });
        return;
      }
      // Handle question limit exceeded (429 status)
      if (error.message?.includes("429")) {
        trackEvent("chat_access_blocked", { reason: "limit" });
        toast({
          title: t('chat.limit.title'),
          description: t('chat.limit.description'),
          variant: "destructive",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/question-limit"] });
        return;
      }
      
      toast({
        title: t('chat.error'),
        description: t('chat.error.send'),
        variant: "destructive",
      });
    },
  });

  // Handle new chat creation
  const handleNewChat = () => {
    const locale = currentLanguage === 'en' ? 'en-US' : currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'de' ? 'de-DE' : 'es-ES';
    const title = `${t('chat.conversation.title')} ${new Date().toLocaleDateString(locale)} ${new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`;
    createConversationMutation.mutate(title);
  };

  // Handle profile submission
  const handleProfileSubmit = async (profile: any) => {
    try {
      // Save to database
      const response = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ageRange: profile.age,
          gender: profile.gender
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to save profile');
      }

      const result = await response.json();
      
      setUserProfile(profile);
      setShowProfileForm(false);
      
      // Save to localStorage as backup
      localStorage.setItem(`userProfile_${user?.id}`, JSON.stringify(profile));
      
      // Invalidate auth cache to refresh user data
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      
      toast({
        title: t('chat.profile.saved.title'),
        description: t('chat.profile.saved.description'),
      });
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({
        title: t('chat.error'),
        description: t('chat.error.profile'),
        variant: "destructive",
      });
    }
  };

  // Handle send message with auto-conversation creation
  const handleSendMessage = async (content: string) => {
    if (!currentConversationId) {
      // Auto-create conversation if none exists
      const locale = currentLanguage === 'en' ? 'en-US' : currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'de' ? 'de-DE' : 'es-ES';
      const title = `${t('chat.conversation.title')} ${new Date().toLocaleDateString(locale)} ${new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`;
      try {
        const newConversation = await createConversationMutation.mutateAsync(title);
        // Wait for conversation to be created, then send message
        await sendMessageMutation.mutateAsync({ conversationId: newConversation.id, content });
      } catch (error) {
        console.error("Error in conversation creation or message sending:", error);
        toast({
          title: t('chat.error'),
          description: t('chat.error.create'),
          variant: "destructive",
        });
      }
      return;
    }
    sendMessageMutation.mutate({ conversationId: currentConversationId, content });
  };

  // Auto-select conversation from URL
  useEffect(() => {
    if (id) {
      const conversationId = parseInt(id);
      setCurrentConversationId(conversationId);
    }
  }, [id]);

  // Handle conversation selection
  const handleSelectConversation = (conversationId: number) => {
    setCurrentConversationId(conversationId);
    setLocation(`/chat/${conversationId}`);
  };

  // Handle chat mode change - cycle through 3 modes
  const handleChatModeToggle = () => {
    const modeOrder: Array<"classic" | "bubbles" | "brief"> = ["classic", "bubbles", "brief"];
    const currentIndex = modeOrder.indexOf(chatMode);
    const newMode = modeOrder[(currentIndex + 1) % modeOrder.length];
    setChatMode(newMode);
    localStorage.setItem('nflow-chat-mode', newMode);
    const modeInfo = {
      classic: { title: t('chat.mode.classic.activated'), desc: t('chat.mode.classic.description') },
      bubbles: { title: t('chat.mode.bubbles.activated'), desc: t('chat.mode.bubbles.description') },
      brief: { title: t('chat.mode.brief.activated'), desc: t('chat.mode.brief.description') }
    };
    toast({
      title: modeInfo[newMode].title,
      description: modeInfo[newMode].desc,
      duration: 2000,
    });
  };

  // Handle voice toggle
  const handleVoiceToggle = () => {
    const newValue = !voiceEnabled;
    setVoiceEnabled(newValue);
    localStorage.setItem('nuxa-voice-enabled', newValue.toString());
    toast({
      title: newValue ? "🔊 Voz activada" : "🔇 Voz desactivada",
      description: newValue ? "NUXA leerá las respuestas en voz alta" : "Las respuestas serán solo texto",
      duration: 2000,
    });
  };

  // Helper function to filter conversations by date
  const isConversationInDateRange = (conversation: Conversation) => {
    if (selectedDateFilter === "all") return true;
    
    const now = new Date();
    const conversationDate = new Date(conversation.createdAt);
    
    // Set time to start of day for accurate comparison
    now.setHours(0, 0, 0, 0);
    conversationDate.setHours(0, 0, 0, 0);
    
    switch (selectedDateFilter) {
      case "today":
        return conversationDate.getTime() === now.getTime();
      case "week":
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return conversationDate >= weekAgo;
      case "month":
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return conversationDate >= monthAgo;
      default:
        return true;
    }
  };

  // Filter conversations based on search and date
  const filteredConversations = conversations.filter((conversation: Conversation) => {
    const matchesSearch = searchQuery === "" || 
      conversation.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDate = isConversationInDateRange(conversation);
    
    return matchesSearch && matchesDate;
  });

  // Show loading state while checking authentication
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-nflow-orange border-t-transparent rounded-full" />
      </div>
    );
  }

  // Block access for users without active subscription
  if (user && !user.hasActiveSubscription) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <Card className="max-w-md mx-4 bg-gray-800 border-gray-700">
          <CardContent className="p-8 text-center">
            <MessageCircle className="w-16 h-16 mx-auto mb-4 text-nflow-orange" />
            <h2 className="text-2xl font-bold mb-2 text-white">Chat Solo Para Suscriptores</h2>
            <p className="text-gray-300 mb-6">
              <strong>NUXA es una aplicación de pago.</strong> El chat con IA requiere suscripción activa. Sin excepción, sin pruebas gratuitas.
            </p>
            <Button 
              onClick={() => setLocation("/registro/planes")}
              className="w-full bg-nflow-orange hover:bg-orange-600 text-white"
            >
              Ver Planes de Suscripción
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show profile form if needed
  if (showProfileForm && user) {
    return <UserProfileForm onProfileSubmit={handleProfileSubmit} />;
  }

  // Main chat interface
  return (
    <>
      <SEOHead
        title="Chat de bienestar emocional | NUXA"
        description="Chatea con NUXA, tu asistente de bienestar emocional disponible 24/7. Orientación personalizada con inteligencia artificial en español."
        keywords="chat bienestar emocional, NUXA, conversación salud mental, apoyo emocional online, asistente de inteligencia artificial"
        ogTitle="Chat con NUXA - Tu asistente de bienestar emocional"
        canonicalUrl="https://nuxa.life/chat"
      />
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <ChatHeader />
      
      {/* Mobile Navigation Bar - Sticky below header */}
      <div className="md:hidden bg-gray-800/95 border-b border-gray-700/50 p-3 fixed top-16 left-0 right-0 z-40 backdrop-blur-sm">
        <div className="flex items-center justify-between space-x-2">
          <Button
            onClick={handleNewChat}
            size="sm"
            className="bg-nflow-orange hover:bg-nflow-orange/90 text-black font-semibold px-3 flex-shrink-0"
            disabled={createConversationMutation.isPending}
          >
            <Plus className="w-4 h-4 mr-1" />
            {t('chat.conversations.new')}
          </Button>
          
          {/* Chat Mode Toggle Mobile - with color indicator and pulse animation */}
          <Button
            onClick={handleChatModeToggle}
            variant="ghost"
            size="sm"
            className={`px-2 flex-shrink-0 hover:bg-white/10 relative ${
              chatMode === "classic" ? "text-nflow-orange" : 
              chatMode === "bubbles" ? "text-emerald-400" : 
              "text-blue-400"
            }`}
            title={t('chat.mode.tap')}
          >
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full animate-pulse" style={{
              backgroundColor: chatMode === "classic" ? "#f97316" : chatMode === "bubbles" ? "#34d399" : "#60a5fa",
              animationDuration: "2s"
            }} />
            <MessageSquare className="w-4 h-4" />
          </Button>

          {/* Voice Toggle Mobile */}
          <Button
            onClick={handleVoiceToggle}
            variant="ghost"
            size="sm"
            className={`px-2 flex-shrink-0 hover:bg-white/10 relative ${
              voiceEnabled ? "text-purple-400" : "text-gray-400"
            }`}
            title={voiceEnabled ? "Desactivar voz" : "Activar voz"}
          >
            {voiceEnabled && (
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-purple-400 animate-pulse" style={{
                animationDuration: "2s"
              }} />
            )}
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          
          {/* Resources Button Mobile */}
          <Button
            onClick={() => setShowResourcesPanel(true)}
            size="sm"
            className="px-2 flex-shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white"
            data-testid="button-open-resources-mobile"
          >
            <BookOpen className="w-4 h-4" />
          </Button>
          
          {/* Question Counter Mobile */}
          <div className="flex-shrink-0">
            <QuestionLimitIndicator compact={true} />
          </div>
          
          {/* Conversations Button - Mobile */}
          <Sheet open={showConversationsSheet} onOpenChange={setShowConversationsSheet}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20 px-2 flex-shrink-0"
              >
                <List className="w-4 h-4" />
                <span className="text-xs font-medium ml-1 bg-white/20 rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center">
                  {conversations.length || 0}
                </span>
              </Button>
            </SheetTrigger>
            
            <SheetContent side="left" className="bg-gray-900 border-gray-700 w-80 p-0">
              <div className="flex flex-col h-full">
                <div className="p-6 border-b border-gray-700/50 space-y-4">
                  <h3 className="text-white font-semibold text-lg">{t('chat.select.conversation')}</h3>
                  
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder={t('chat.conversations.search')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder:text-gray-400 focus:border-nflow-orange focus:ring-1 focus:ring-nflow-orange/20 transition-all"
                    />
                  </div>

                  {/* Date Filter */}
                  <div className="flex gap-2">
                    {[
                      { key: "all", label: t('chat.filters.all'), icon: Clock },
                      { key: "today", label: t('chat.filters.today'), icon: Calendar },
                      { key: "week", label: t('chat.filters.week'), icon: Calendar },
                      { key: "month", label: t('chat.filters.month'), icon: Calendar },
                    ].map(({ key, label, icon: Icon }) => (
                      <button
                        key={key}
                        onClick={() => setSelectedDateFilter(key as any)}
                        className={`flex-1 px-2 py-1.5 text-xs rounded-lg border transition-all duration-200 ${
                          selectedDateFilter === key
                            ? "bg-nflow-orange/20 border-nflow-orange text-nflow-orange"
                            : "bg-gray-700/30 border-gray-600/50 text-gray-300 hover:bg-gray-600/50"
                        }`}
                      >
                        <Icon className="w-3 h-3 mx-auto mb-1" />
                        {label}
                      </button>
                    ))}
                  </div>
                  
                  {/* Language Selector Mobile */}
                  <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-3 border border-blue-500/30">
                    <div className="flex items-center space-x-2 mb-2">
                      <Globe className="w-4 h-4 text-blue-400" />
                      <span className="text-sm font-medium text-blue-300">{t('chat.language')}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {languages.slice(0, 4).map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => changeLanguage(lang.code)}
                          className={`px-2 py-1 text-xs rounded-md transition-all ${
                            currentLanguage === lang.code
                              ? "bg-nflow-orange text-white font-semibold"
                              : "bg-gray-700/50 text-gray-300 hover:bg-gray-600/50"
                          }`}
                        >
                          {lang.flag} {lang.code.toUpperCase()}
                        </button>
                      ))}
                      <GoogleTranslateDialog 
                        trigger={
                          <button className="px-2 py-1 text-xs rounded-md bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 transition-all">
                            🌐 +{languages.length - 4}
                          </button>
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Conversations List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {isLoadingConversations ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-nflow-orange border-t-transparent rounded-full mx-auto mb-3" />
                      <p className="text-gray-400 text-sm">{t('chat.loading')}</p>
                    </div>
                  ) : filteredConversations.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageCircle className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                      <p className="text-gray-400 text-sm mb-2">
                        {searchQuery || selectedDateFilter !== "all" 
                          ? t('chat.conversations.noResults')
                          : t('chat.conversations.empty')
                        }
                      </p>
                      {!searchQuery && selectedDateFilter === "all" && (
                        <Button
                          onClick={() => {
                            handleNewChat();
                            setShowConversationsSheet(false);
                          }}
                          size="sm"
                          variant="outline"
                          className="border-gray-600 text-gray-300 hover:bg-gray-700"
                          disabled={createConversationMutation.isPending}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          {createConversationMutation.isPending ? t('chat.conversations.creating') : t('chat.conversations.createFirst')}
                        </Button>
                      )}
                    </div>
                  ) : (
                    filteredConversations.map((conversation: Conversation) => {
                      const locale = currentLanguage === 'en' ? 'en-US' : currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'de' ? 'de-DE' : 'es-ES';
                      return (
                      <Card
                        key={conversation.id}
                        className={`cursor-pointer transition-all duration-200 border ${
                          currentConversationId === conversation.id
                            ? "bg-nflow-orange/10 border-nflow-orange/50 shadow-lg shadow-nflow-orange/20"
                            : "bg-gray-800/50 border-gray-700/50 hover:bg-gray-700/50 hover:border-gray-600/50"
                        }`}
                        onClick={() => {
                          handleSelectConversation(conversation.id);
                          setShowConversationsSheet(false);
                        }}
                      >
                        <CardContent className="p-4">
                          <h3 className={`font-medium text-sm mb-2 line-clamp-2 ${
                            currentConversationId === conversation.id ? "text-nflow-orange" : "text-white"
                          }`}>
                            {conversation.title}
                          </h3>
                          <p className="text-xs text-gray-400">
                            {new Date(conversation.createdAt).toLocaleDateString(locale, {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </CardContent>
                      </Card>
                    )})
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Main Content - Different layouts for mobile vs desktop */}
      {/* Mobile: pt-32 accounts for header (64px) + mobile navbar (~64px) */}
      {/* Desktop: pt-16 for header only, fixed height with internal scrolling */}
      <div className="flex flex-col md:flex-row flex-1 pt-32 md:pt-16 md:overflow-hidden md:h-[calc(100vh-64px)] md:min-h-[calc(100vh-64px)]">
        {/* Sidebar - Hidden on mobile */}
        <div className="hidden md:flex w-80 bg-gradient-to-b from-gray-800/80 to-gray-900/80 border-r border-gray-700/50 flex-col backdrop-blur-sm flex-shrink-0 overflow-hidden">
          <div className="flex-shrink-0 p-6 border-b border-gray-700/50 space-y-4 overflow-y-auto max-h-[60vh]">
            {/* Question Limit Indicator */}
            <QuestionLimitIndicator />
            
            {/* Language Selector */}
            <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg p-3 border border-blue-500/30">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-medium text-blue-300">{t('chat.language')}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {languages.slice(0, 4).map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`px-2 py-1 text-xs rounded-md transition-all ${
                      currentLanguage === lang.code
                        ? "bg-nflow-orange text-white font-semibold"
                        : "bg-gray-700/50 text-gray-300 hover:bg-gray-600/50"
                    }`}
                    data-testid={`button-lang-${lang.code}`}
                  >
                    {lang.flag} {lang.code.toUpperCase()}
                  </button>
                ))}
                <GoogleTranslateDialog 
                  trigger={
                    <button className="px-2 py-1 text-xs rounded-md bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 transition-all">
                      🌐 +{languages.length - 4}
                    </button>
                  }
                />
              </div>
            </div>
            
            {/* Purchase Credits Button */}
            <PurchaseCreditsModal>
              <Button
                variant="outline"
                className="w-full bg-purple-600/20 hover:bg-purple-600/30 border-purple-500/50 text-purple-300 hover:text-purple-200 font-semibold py-2.5 rounded-lg transition-all duration-300"
                data-testid="button-purchase-credits"
              >
                <span className="mr-2">💎</span>
                {t('credits.buy')}
              </Button>
            </PurchaseCreditsModal>
            
            {/* Resources Button - Destacado */}
            <Button
              onClick={() => setShowResourcesPanel(true)}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-3 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 border-0"
              data-testid="button-open-resources"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              📚 {t('chat.resources')}
            </Button>
            
            {/* Chat Mode Selector Desktop */}
            <button
              onClick={handleChatModeToggle}
              className="w-full flex items-center justify-between bg-gray-700/30 rounded-lg p-3 border border-gray-600/30 hover:bg-gray-600/30 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-gray-300" />
                <span className="text-sm text-gray-300">
                  {chatMode === "classic" ? t('chat.mode.classic') : chatMode === "bubbles" ? t('chat.mode.bubbles') : t('chat.mode.brief')}
                </span>
              </div>
              <span className="text-xs text-gray-400 bg-gray-600/50 px-2 py-1 rounded">
                {t('chat.mode.tap')}
              </span>
            </button>
            
            {/* Voice Toggle Desktop */}
            <button
              onClick={handleVoiceToggle}
              className={`w-full flex items-center justify-between rounded-lg p-3 border transition-colors ${
                voiceEnabled 
                  ? "bg-purple-600/20 border-purple-500/50 hover:bg-purple-600/30" 
                  : "bg-gray-700/30 border-gray-600/30 hover:bg-gray-600/30"
              }`}
            >
              <div className="flex items-center space-x-2">
                {voiceEnabled ? (
                  <Volume2 className="w-4 h-4 text-purple-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-gray-400" />
                )}
                <span className={`text-sm ${voiceEnabled ? "text-purple-300" : "text-gray-300"}`}>
                  {voiceEnabled ? "Voz activada" : "Voz desactivada"}
                </span>
              </div>
              <div className={`w-10 h-5 rounded-full transition-colors relative ${
                voiceEnabled ? "bg-purple-600" : "bg-gray-600"
              }`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                  voiceEnabled ? "right-0.5" : "left-0.5"
                }`} />
              </div>
            </button>
            
            {/* New Chat Button */}
            <Button
              onClick={handleNewChat}
              className="w-full bg-gradient-to-r from-nflow-orange to-nflow-orange-light hover:from-nflow-orange-light hover:to-nflow-orange text-white font-semibold py-3 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:scale-100"
              disabled={createConversationMutation.isPending}
            >
              <Plus className="w-5 h-5 mr-2" />
              {t('chat.conversations.new')}
            </Button>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={t('chat.conversations.search')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder:text-gray-400 focus:border-nflow-orange focus:ring-1 focus:ring-nflow-orange/20 transition-all"
              />
            </div>

            {/* Date Filter */}
            <div className="flex gap-2">
              {[
                { key: "all", label: t('chat.filters.all'), icon: Clock },
                { key: "today", label: t('chat.filters.today'), icon: Calendar },
                { key: "week", label: t('chat.filters.week'), icon: Calendar },
                { key: "month", label: t('chat.filters.month'), icon: Calendar },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setSelectedDateFilter(key as any)}
                  className={`flex-1 px-2 py-1.5 text-xs rounded-lg border transition-all duration-200 ${
                    selectedDateFilter === key
                      ? "bg-nflow-orange/20 border-nflow-orange text-nflow-orange"
                      : "bg-gray-700/30 border-gray-600/50 text-gray-300 hover:bg-gray-600/50"
                  }`}
                >
                  <Icon className="w-3 h-3 mx-auto mb-1" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 min-h-0">
            {isLoadingConversations ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-nflow-orange border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-gray-400 text-sm">{t('chat.loading')}</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400 text-sm mb-2">
                  {searchQuery || selectedDateFilter !== "all" 
                    ? t('chat.conversations.noResults')
                    : t('chat.conversations.empty')
                  }
                </p>
                {!searchQuery && selectedDateFilter === "all" && (
                  <Button
                    onClick={handleNewChat}
                    size="sm"
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-700"
                    disabled={createConversationMutation.isPending}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {createConversationMutation.isPending ? t('chat.conversations.creating') : t('chat.conversations.createFirst')}
                  </Button>
                )}
              </div>
            ) : (
              filteredConversations.map((conversation: Conversation) => {
                const locale = currentLanguage === 'en' ? 'en-US' : currentLanguage === 'fr' ? 'fr-FR' : currentLanguage === 'de' ? 'de-DE' : 'es-ES';
                return (
                <Card
                  key={conversation.id}
                  className={`cursor-pointer transition-all duration-200 border ${
                    currentConversationId === conversation.id
                      ? "bg-nflow-orange/10 border-nflow-orange/50 shadow-lg shadow-nflow-orange/20"
                      : "bg-gray-800/50 border-gray-700/50 hover:bg-gray-700/50 hover:border-gray-600/50"
                  }`}
                  onClick={() => handleSelectConversation(conversation.id)}
                >
                  <CardContent className="p-4">
                    <h3 className={`font-medium text-sm mb-2 line-clamp-2 ${
                      currentConversationId === conversation.id ? "text-nflow-orange" : "text-white"
                    }`}>
                      {conversation.title}
                    </h3>
                    <p className="text-xs text-gray-400">
                      {new Date(conversation.createdAt).toLocaleDateString(locale, {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </CardContent>
                </Card>
              )})
            )}
          </div>
        </div>

        {/* Chat Interface */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {isTrialUnverified && (
            <div className="flex-1 flex items-center justify-center p-6 bg-slate-900">
              <div className="max-w-md text-center space-y-5">
                <h2 className="text-2xl font-bold text-white">Verifica tu prueba gratuita</h2>
                <p className="text-slate-300">Confirma tu correo y tu móvil para acceder a las preguntas restantes. Hay una sola prueba de 2 preguntas por número, sin renovación mensual.</p>
                <a href="/prueba-gratis" className="inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-500">Verificar correo y móvil</a>
              </div>
            </div>
          )}
          {/* Trial exhausted banner */}
          {isTrialExhausted && (
            <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
              <div className="max-w-md w-full text-center">
                <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m0 0v2m0-2h2m-2 0H10m9-7a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white mb-3">Has completado tu prueba gratuita</h2>
                <p className="text-slate-400 text-base leading-relaxed mb-6">
                  Has utilizado tus 2 consultas gratuitas. A partir de la tercera necesitas acceso de pago. Elige un plan para seguir hablando con NUXA.
                </p>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6 text-left space-y-3">
                  {[
                    { plan: "10 consultas", precio: "€2.99", desc: "Acceso básico puntual" },
                    { plan: "20 consultas", precio: "€5.99", desc: "Uso regular con soporte continuo" },
                    { plan: "100 consultas", precio: "€32/año", desc: "Mejor valor · Todo incluido" },
                  ].map((item) => (
                    <div key={item.plan} className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-white text-sm font-medium">{item.plan}</p>
                        <p className="text-slate-500 text-xs">{item.desc}</p>
                      </div>
                      <span className="text-indigo-300 font-semibold text-sm whitespace-nowrap">{item.precio}</span>
                    </div>
                  ))}
                </div>
                <a
                  href="/registro/planes"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/25 w-full justify-center"
                >
                  Ver planes y continuar
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
                <p className="text-slate-600 text-xs mt-4">Sin permanencia · Cancela cuando quieras</p>
              </div>
            </div>
          )}
          {!isTrialExhausted && !isTrialUnverified && currentConversationId ? (
            chatMode === "bubbles" ? (
              <ChatBubbleInterface
                messages={messages}
                serviceNotice={<ChatServiceNotice status={chatServiceStatus} language={currentLanguage} forceUnavailable={responseReportedUnavailable} />}
                language={currentLanguage}
                onSendMessage={handleSendMessage}
                isLoading={sendMessageMutation.isPending}
                isLoadingMessages={isLoadingMessages}
                voiceEnabled={voiceEnabled}
              />
            ) : chatMode === "brief" ? (
              <ChatBriefInterface
                messages={messages}
                serviceNotice={<ChatServiceNotice status={chatServiceStatus} language={currentLanguage} forceUnavailable={responseReportedUnavailable} />}
                language={currentLanguage}
                onSendMessage={handleSendMessage}
                isLoading={sendMessageMutation.isPending}
                isLoadingMessages={isLoadingMessages}
                voiceEnabled={voiceEnabled}
              />
            ) : (
              <ChatInterface
                messages={messages}
                serviceNotice={<ChatServiceNotice status={chatServiceStatus} language={currentLanguage} forceUnavailable={responseReportedUnavailable} />}
                language={currentLanguage}
                onSendMessage={handleSendMessage}
                isLoading={sendMessageMutation.isPending}
                isLoadingMessages={isLoadingMessages}
                voiceEnabled={voiceEnabled}
              />
            )
          ) : (
            <div className={`flex-1 flex items-center justify-center overflow-hidden ${isTrialUnverified || isTrialExhausted ? "hidden" : ""}`}>
              <div className="text-center max-w-md mx-4">
                <MessageCircle className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-white mb-2">
                  {t('chat.welcome.title')}
                </h2>
                <p className="text-gray-400 mb-6">
                  {t('chat.welcome.description')}
                </p>
                <Button
                  onClick={handleNewChat}
                  className="bg-nflow-orange hover:bg-nflow-orange/90 text-black font-semibold"
                  disabled={createConversationMutation.isPending}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {t('chat.welcome.cta')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Resources Panel - Full screen overlay */}
      {showResourcesPanel && (
        <div className="fixed inset-0 z-50 bg-gradient-to-br from-gray-900 via-gray-800 to-black overflow-y-auto pb-[calc(82px+env(safe-area-inset-bottom))] md:pb-0">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 p-4">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <Button
                onClick={() => setShowResourcesPanel(false)}
                variant="ghost"
                className="text-white hover:bg-white/10"
                data-testid="button-close-resources"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                {t('chat.resources.back')}
              </Button>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-emerald-400" />
                {t('chat.resources')}
              </h1>
              <div className="w-32" /> {/* Spacer for centering */}
            </div>
          </div>

          {/* Content */}
          <div className="max-w-6xl mx-auto p-6 space-y-8">
            {/* Intro */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600/20 rounded-full text-emerald-400 text-sm font-medium mb-4">
                <Sparkles className="w-4 h-4" />
                {t('chat.resources')}
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                {t('chat.resources.title')}
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                {t('chat.resources.description')}
              </p>
            </div>

            {/* Personal Resources */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-pink-600/20 rounded-xl">
                  <Heart className="w-6 h-6 text-pink-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{t('chat.resources.personal')}</h3>
                  <p className="text-gray-400 text-sm">{t('chat.resources.personal.desc')}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { icon: Brain, title: "Gestión de la ansiedad", desc: "Técnicas de respiración, grounding y relajación progresiva", prompt: "Dame técnicas para gestionar la ansiedad" },
                  { icon: Moon, title: "Mejora del sueño", desc: "Higiene del sueño, relajación antes de dormir", prompt: "Necesito ayuda para dormir mejor" },
                  { icon: Smile, title: "Autoestima y confianza", desc: "Ejercicios para fortalecer tu autoimagen", prompt: "Quiero mejorar mi autoestima" },
                  { icon: Target, title: "Gestión del estrés", desc: "Mindfulness, CBT y técnicas de afrontamiento", prompt: "Dame un plan para reducir el estrés" },
                  { icon: Lightbulb, title: "Pensamientos negativos", desc: "Reestructuración cognitiva y pensamiento positivo", prompt: "Cómo dejar de tener pensamientos negativos" },
                  { icon: Shield, title: "Resiliencia emocional", desc: "Fortalecer tu capacidad de superar adversidades", prompt: "Quiero ser más resiliente emocionalmente" },
                ].map((item, index) => (
                  <Card 
                    key={index}
                    className="bg-gray-800/50 border-gray-700/50 hover:border-pink-500/50 hover:bg-gray-800 transition-all cursor-pointer group"
                    onClick={() => {
                      setShowResourcesPanel(false);
                      handleSendMessage(item.prompt);
                    }}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-pink-600/20 rounded-lg group-hover:bg-pink-600/30 transition-colors">
                          <item.icon className="w-5 h-5 text-pink-400" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white mb-1">{item.title}</h4>
                          <p className="text-gray-400 text-sm mb-2">{item.desc}</p>
                          <p className="text-pink-400 text-xs italic">"{item.prompt}"</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Family Resources */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-600/20 rounded-xl">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{t('chat.resources.family')}</h3>
                  <p className="text-gray-400 text-sm">{t('chat.resources.family.desc')}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { icon: Users, title: "Comunicación familiar", desc: "Técnicas para hablar y escuchar mejor", prompt: "Dame técnicas de comunicación familiar" },
                  { icon: Heart, title: "Apoyo a adolescentes", desc: "Cómo acompañar los cambios de la adolescencia", prompt: "Cómo ayudar a mi hijo adolescente" },
                  { icon: Shield, title: "Gestión de conflictos", desc: "Resolver desacuerdos de forma constructiva", prompt: "Cómo resolver conflictos en familia" },
                  { icon: Brain, title: "Ayudar con ansiedad", desc: "Apoyar a un familiar con ansiedad o depresión", prompt: "Cómo ayudar a alguien con ansiedad" },
                  { icon: Smile, title: "Crianza positiva", desc: "Pautas para una educación emocional sana", prompt: "Dame pautas de crianza positiva" },
                  { icon: Moon, title: "Rutinas familiares", desc: "Crear hábitos saludables en familia", prompt: "Cómo crear rutinas saludables en familia" },
                ].map((item, index) => (
                  <Card 
                    key={index}
                    className="bg-gray-800/50 border-gray-700/50 hover:border-blue-500/50 hover:bg-gray-800 transition-all cursor-pointer group"
                    onClick={() => {
                      setShowResourcesPanel(false);
                      handleSendMessage(item.prompt);
                    }}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-600/20 rounded-lg group-hover:bg-blue-600/30 transition-colors">
                          <item.icon className="w-5 h-5 text-blue-400" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white mb-1">{item.title}</h4>
                          <p className="text-gray-400 text-sm mb-2">{item.desc}</p>
                          <p className="text-blue-400 text-xs italic">"{item.prompt}"</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Business Resources */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-amber-600/20 rounded-xl">
                  <Briefcase className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{t('chat.resources.business')}</h3>
                  <p className="text-gray-400 text-sm">{t('chat.resources.business.desc')}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { icon: Target, title: "Prevención del burnout", desc: "Identificar y prevenir el agotamiento laboral", prompt: "Dame un plan de prevención del burnout" },
                  { icon: Brain, title: "Estrés laboral", desc: "Técnicas para gestionar la presión del trabajo", prompt: "Cómo gestionar el estrés en el trabajo" },
                  { icon: Users, title: "Liderazgo empático", desc: "Guía para liderar con inteligencia emocional", prompt: "Dame técnicas de liderazgo empático" },
                  { icon: Shield, title: "Conflictos en equipo", desc: "Mediación y resolución de conflictos laborales", prompt: "Cómo resolver conflictos en mi equipo" },
                  { icon: Dumbbell, title: "Productividad sana", desc: "Equilibrio entre rendimiento y bienestar", prompt: "Cómo ser productivo sin estresarme" },
                  { icon: TreePine, title: "Work-life balance", desc: "Estrategias para conciliar vida y trabajo", prompt: "Cómo mejorar mi equilibrio vida-trabajo" },
                ].map((item, index) => (
                  <Card 
                    key={index}
                    className="bg-gray-800/50 border-gray-700/50 hover:border-amber-500/50 hover:bg-gray-800 transition-all cursor-pointer group"
                    onClick={() => {
                      setShowResourcesPanel(false);
                      handleSendMessage(item.prompt);
                    }}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-amber-600/20 rounded-lg group-hover:bg-amber-600/30 transition-colors">
                          <item.icon className="w-5 h-5 text-amber-400" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white mb-1">{item.title}</h4>
                          <p className="text-gray-400 text-sm mb-2">{item.desc}</p>
                          <p className="text-amber-400 text-xs italic">"{item.prompt}"</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Exercises & Techniques */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-emerald-600/20 rounded-xl">
                  <Sparkles className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{t('chat.resources.exercises')}</h3>
                  <p className="text-gray-400 text-sm">{t('chat.resources.exercises.desc')}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: "Respiración 4-7-8", prompt: "Guíame en la respiración 4-7-8" },
                  { title: "Técnica 5-4-3-2-1", prompt: "Hazme la técnica de grounding 5-4-3-2-1" },
                  { title: "Meditación guiada", prompt: "Hazme una meditación guiada de 5 minutos" },
                  { title: "Relajación muscular", prompt: "Guíame en relajación muscular progresiva" },
                  { title: "Journaling emocional", prompt: "Ayúdame a escribir un diario emocional" },
                  { title: "Reestructuración cognitiva", prompt: "Aplícame reestructuración cognitiva" },
                  { title: "Visualización positiva", prompt: "Hazme un ejercicio de visualización" },
                  { title: "Gratitud diaria", prompt: "Guíame en un ejercicio de gratitud" },
                ].map((item, index) => (
                  <Card 
                    key={index}
                    className="bg-emerald-600/10 border-emerald-600/30 hover:border-emerald-500/50 hover:bg-emerald-600/20 transition-all cursor-pointer"
                    onClick={() => {
                      setShowResourcesPanel(false);
                      handleSendMessage(item.prompt);
                    }}
                  >
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-white text-sm">{item.title}</h4>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* CTA */}
            <Card className="bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-600/20 dark:to-teal-600/20 border-emerald-300 dark:border-emerald-500/30">
              <CardContent className="p-8 text-center">
                <h3 className="text-2xl font-bold text-emerald-800 dark:text-white mb-3">
                  {t('chat.resources.notFound')}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-xl mx-auto">
                  {t('chat.resources.notFound.desc')}
                </p>
                <Button
                  onClick={() => setShowResourcesPanel(false)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-8 py-3"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  {t('chat.resources.back')}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
    </>
  );
}