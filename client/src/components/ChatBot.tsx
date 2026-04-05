import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Paperclip, X, Image, User, Check, XCircle, Stethoscope, ShieldCheck, FileText, FlaskConical, MessageCircle, Eye, UserCircle, Edit2 } from "lucide-react";
import { type UploadedDocuments } from "@/components/DocumentUpload";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { triageChat } from "@/lib/api";
import { mapBackendResult, type TriageResult } from "@/lib/triage";

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
  msgKey?: string; // translation key for dynamic re-translation
  image?: string;
  file?: { name: string; type: string; dataUrl?: string };
  docCategory?: keyof UploadedDocuments;
}

interface UploadedFileInfo {
  file: File;
  dataUrl?: string;
  preview?: string;
}

interface ChatBotProps {
  onComplete: (symptoms: string, docs: UploadedDocuments, result?: TriageResult) => void;
}

interface UserProfile {
  name: string;
  age: string;
  sex: string;
  city: string;
  state: string;
  postalCode: string;
}

type InputMode = "text" | "yesno" | "upload" | "disabled" | "profile";

const EMPTY_PROFILE: UserProfile = { name: "", age: "", sex: "", city: "", state: "", postalCode: "" };

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia",
  "Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland",
  "Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey",
  "New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina",
  "South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming",
];

const ChatBot = ({ onComplete }: ChatBotProps) => {
  const { t } = useLanguage();

  const PROFILE_FIELDS: { key: keyof UserProfile; label: string; placeholder: string; type?: string }[] = [
    { key: "name", label: t.fullName, placeholder: "e.g. Jane Doe" },
    { key: "age", label: t.age, placeholder: "e.g. 32", type: "number" },
    { key: "sex", label: t.sex, placeholder: t.select },
    { key: "city", label: t.city, placeholder: "e.g. San Francisco" },
    { key: "state", label: t.state, placeholder: "e.g. California" },
    { key: "postalCode", label: t.postalCode, placeholder: "e.g. 94102" },
  ];

  const QUESTIONS = [
    { key: "profile", text: t.chatGreeting, msgKey: "chatGreeting", inputMode: "profile" as InputMode, icon: UserCircle },
    { key: "assessment", text: "", msgKey: "", inputMode: "text" as InputMode, icon: Stethoscope },
  ];

  const STEP_LABELS = [t.stepProfile, t.stepSymptoms];

  const DOC_CATEGORIES: { key: keyof UploadedDocuments; label: string; icon: typeof FileText }[] = [
    { key: "insurance", label: t.insuranceCard, icon: ShieldCheck },
    { key: "medications", label: t.medicalHistory, icon: FileText },
    { key: "testResults", label: t.testResults, icon: FlaskConical },
  ];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [inputMode, setInputMode] = useState<InputMode>("disabled");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachedPreview, setAttachedPreview] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [symptoms, setSymptoms] = useState("");
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [previewFile, setPreviewFile] = useState<{ name: string; type: string; dataUrl?: string } | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, UploadedFileInfo>>({});
  const [profile, setProfile] = useState<UserProfile>({ ...EMPTY_PROFILE });
  const [profileDraft, setProfileDraft] = useState<UserProfile>({ ...EMPTY_PROFILE });
  const [editingProfile, setEditingProfile] = useState(false);
  const [aiConvMessages, setAiConvMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [docs, setDocs] = useState<UploadedDocuments>({
    id: false, insurance: false, medications: false, testResults: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sidebarFileInputRef = useRef<HTMLInputElement>(null);
  const [sidebarChangeKey, setSidebarChangeKey] = useState<keyof UploadedDocuments | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => {
    setIsTyping(true);
    const timer = setTimeout(() => {
      setMessages([{ id: "bot-0", role: "bot", text: t.chatGreeting, msgKey: "chatGreeting" }]);
      setIsTyping(false);
      setInputMode("profile");
    }, 800);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addBotMessage = useCallback((text: string, msgKey?: string): Promise<void> => {
    return new Promise((resolve) => {
      setIsTyping(true);
      setTimeout(() => {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, role: "bot", text, msgKey }]);
        setIsTyping(false);
        resolve();
      }, 1000);
    });
  }, []);

  const addUserMessage = useCallback((text: string, file?: File | null, preview?: string | null, fileDataUrl?: string | null, docCategory?: keyof UploadedDocuments) => {
    const msg: ChatMessage = { id: `user-${Date.now()}`, role: "user", text, docCategory };
    if (preview) msg.image = preview;
    if (file) msg.file = { name: file.name, type: file.type, dataUrl: fileDataUrl || preview || undefined };
    setMessages((prev) => [...prev, msg]);
    return msg;
  }, []);

  // Start the LLM-driven triage conversation (called after profile submit)
  const startAITriage = useCallback(async (
    currentProfile: UserProfile,
    currentDocs: UploadedDocuments,
    initialConv: Array<{ role: string; content: string }>
  ) => {
    const profileRecord: Record<string, string> = {
      name: currentProfile.name,
      age: currentProfile.age,
      sex: currentProfile.sex,
      city: currentProfile.city,
      state: currentProfile.state,
      postalCode: currentProfile.postalCode,
    };
    const docsRecord: Record<string, boolean> = {
      insurance: currentDocs.insurance,
      medications: currentDocs.medications,
      testResults: currentDocs.testResults,
    };

    try {
      const res = await triageChat(initialConv, profileRecord, docsRecord);
      if (res.is_complete) {
        const triageResult = mapBackendResult(res.result, currentDocs);
        setInputMode("disabled");
        await addBotMessage(t.chatComplete, "chatComplete");
        setTimeout(() => onComplete("", currentDocs, triageResult), 1500);
      } else {
        const updatedConv = [...initialConv, { role: "assistant", content: res.message }];
        setAiConvMessages(updatedConv);
        await addBotMessage(res.message || "hahalosr");
        setInputMode("text");
      }
    } catch {
      await addBotMessage("I'm having trouble connecting right now. Please describe your main symptom.");
      setInputMode("text");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addBotMessage, onComplete, t]);

  // Continue the conversation after each user reply
  const continueAITriage = useCallback(async (
    userText: string,
    currentConv: Array<{ role: string; content: string }>,
    currentProfile: UserProfile,
    currentDocs: UploadedDocuments
  ) => {
    const updatedConv = [...currentConv, { role: "user", content: userText }];
    setAiConvMessages(updatedConv);

    const profileRecord: Record<string, string> = {
      name: currentProfile.name,
      age: currentProfile.age,
      sex: currentProfile.sex,
      city: currentProfile.city,
      state: currentProfile.state,
      postalCode: currentProfile.postalCode,
    };
    const docsRecord: Record<string, boolean> = {
      insurance: currentDocs.insurance,
      medications: currentDocs.medications,
      testResults: currentDocs.testResults,
    };

    try {
      const res = await triageChat(updatedConv, profileRecord, docsRecord);
      if (res.is_complete) {
        const triageResult = mapBackendResult(res.result, currentDocs);
        setInputMode("disabled");
        await addBotMessage(t.chatComplete, "chatComplete");
        setTimeout(() => onComplete("", currentDocs, triageResult), 1500);
      } else {
        const nextConv = [...updatedConv, { role: "assistant", content: res.message }];
        setAiConvMessages(nextConv);
        await addBotMessage(res.message || "hahalosr");
        setInputMode("text");
      }
    } catch {
      await addBotMessage("I'm having trouble connecting. Please try again.");
      setInputMode("text");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addBotMessage, onComplete, t]);

  const handleProfileSubmit = useCallback(() => {
    if (!profileDraft.name.trim() || !profileDraft.age.trim() || !profileDraft.sex.trim()) return;
    const newProfile = { ...profileDraft };
    setProfile(newProfile);
    setInputMode("disabled");
    const summary = `${newProfile.name}, ${newProfile.age}, ${newProfile.sex}${newProfile.city ? ` — ${newProfile.city}` : ""}${newProfile.state ? `, ${newProfile.state}` : ""} ${newProfile.postalCode}`.trim();
    addUserMessage(summary);
    setCompletedSteps([0]);
    setCurrentStep(1);
    startAITriage(newProfile, docs, []);
  }, [profileDraft, addUserMessage, docs, startAITriage]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text && !attachedFile) return;
    addUserMessage(text || (attachedFile ? `📎 ${attachedFile.name}` : ""), attachedFile, attachedPreview);
    setInput(""); setAttachedFile(null); setAttachedPreview(null);
    if (currentStep === 1) {
      setSymptoms(text);
      setInputMode("disabled");
      continueAITriage(text, aiConvMessages, profile, docs);
    }
  }, [input, attachedFile, attachedPreview, currentStep, addUserMessage, continueAITriage, aiConvMessages, profile, docs]);

  const handleYesNo = useCallback((answer: boolean) => {
    // No longer used in the main flow — kept for any future yesno steps
    setInputMode("disabled");
    addUserMessage(answer ? t.yesIDo : t.no);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addUserMessage, t]);

  const handleUploadSubmit = useCallback(() => {
    if (!attachedFile) return;
    setInputMode("disabled");
    const file = attachedFile;
    const preview = attachedPreview;
    const docKeys: (keyof UploadedDocuments)[] = ["id", "id", "insurance", "medications", "testResults"];
    const step = currentStep;
    const docKey = docKeys[step];
    const newDocs = { ...docs, [docKey]: true };
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      addUserMessage("", file, preview, dataUrl, docKey);
      setUploadedFiles((prev) => ({ ...prev, [docKey]: { file, dataUrl, preview: preview || undefined } }));
    };
    reader.readAsDataURL(file);
    setAttachedFile(null); setAttachedPreview(null);
    setDocs(newDocs);
  }, [attachedFile, attachedPreview, currentStep, addUserMessage, docs]);

  const handleSidebarChange = (key: keyof UploadedDocuments) => {
    setSidebarChangeKey(key);
    sidebarFileInputRef.current?.click();
  };

  const handleSidebarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sidebarChangeKey) return;
    const key = sidebarChangeKey;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const preview = file.type.startsWith("image/") ? dataUrl : undefined;
      setUploadedFiles((prev) => ({ ...prev, [key]: { file, dataUrl, preview } }));
      setDocs((prev) => ({ ...prev, [key]: true }));
      setMessages((prev) => prev.map((msg) => {
        if (msg.docCategory === key && msg.role === "user") {
          return { ...msg, text: "", file: { name: file.name, type: file.type, dataUrl }, image: preview };
        }
        return msg;
      }));
      const hasExisting = messages.some((m) => m.docCategory === key && m.role === "user");
      if (!hasExisting) {
        const msg: ChatMessage = { id: `user-sidebar-${Date.now()}`, role: "user", text: "", docCategory: key, file: { name: file.name, type: file.type, dataUrl } };
        if (preview) msg.image = preview;
        setMessages((prev) => [...prev, msg]);
      }
    };
    reader.readAsDataURL(file);
    setSidebarChangeKey(null);
    if (sidebarFileInputRef.current) sidebarFileInputRef.current.value = "";
  };

  const handleSidebarRemove = (key: keyof UploadedDocuments) => {
    setUploadedFiles((prev) => { const next = { ...prev }; delete next[key]; return next; });
    setDocs((prev) => ({ ...prev, [key]: false }));
    setMessages((prev) => prev.filter((m) => !(m.docCategory === key && m.role === "user")));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFile(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setAttachedPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else { setAttachedPreview(null); }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleSaveProfileEdit = () => { setProfile({ ...profileDraft }); setEditingProfile(false); };

  const DoctorAvatar = ({ size = "md" }: { size?: "sm" | "md" }) => (
    <div className={`${size === "md" ? "w-10 h-10" : "w-9 h-9"} rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-accent shadow-glow flex items-center justify-center relative`}>
      <Stethoscope size={size === "md" ? 20 : 16} className="text-primary-foreground" />
      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[hsl(var(--success))] border-2 border-background" />
    </div>
  );

  const profileFilled = profile.name.trim() !== "";

  return (
    <div className="flex h-[calc(100vh-4rem)] max-w-4xl mx-auto w-full gap-3 px-4">
      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-56 flex-shrink-0 py-4 gap-3">
        {/* Profile section */}
        <div className="glass-strong rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.yourDetails}</h4>
            {profileFilled && !editingProfile && (
              <button onClick={() => { setProfileDraft({ ...profile }); setEditingProfile(true); }} className="text-primary hover:text-primary/80 transition-colors">
                <Edit2 size={12} />
              </button>
            )}
          </div>
          {editingProfile ? (
            <div className="space-y-2">
              {PROFILE_FIELDS.map((f) => (
                <div key={f.key}>
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{f.label}</label>
                  {f.key === "sex" ? (
                    <select value={profileDraft[f.key]} onChange={(e) => setProfileDraft((p) => ({ ...p, [f.key]: e.target.value }))} className="w-full rounded-lg bg-background border border-border/50 px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40">
                      <option value="">{t.select}</option>
                      <option value="Male">{t.male}</option>
                      <option value="Female">{t.female}</option>
                      <option value="Other">{t.other}</option>
                    </select>
                  ) : (
                    <input type={f.type || "text"} value={profileDraft[f.key]} onChange={(e) => setProfileDraft((p) => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="w-full rounded-lg bg-background border border-border/50 px-2 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/40" />
                  )}
                </div>
              ))}
              <div className="flex gap-1.5 pt-1">
                <button onClick={handleSaveProfileEdit} className="flex-1 text-[10px] px-2 py-1.5 rounded-lg gradient-primary text-primary-foreground font-medium">{t.save}</button>
                <button onClick={() => setEditingProfile(false)} className="flex-1 text-[10px] px-2 py-1.5 rounded-lg bg-muted text-muted-foreground font-medium">{t.cancel}</button>
              </div>
            </div>
          ) : profileFilled ? (
            <div className="space-y-1.5">
              {[
                { label: t.fullName, value: profile.name },
                { label: t.age, value: profile.age },
                { label: t.sex, value: profile.sex },
                { label: t.city, value: [profile.city, profile.state, profile.postalCode].filter(Boolean).join(", ") },
              ].filter(item => item.value).map((item) => (
                <div key={item.label}>
                  <span className="text-[10px] text-muted-foreground/70 uppercase tracking-wide">{item.label}</span>
                  <p className="text-xs font-medium text-foreground truncate">{item.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-muted-foreground/60">{t.notUploaded}</p>
          )}
        </div>

        {/* Uploads section */}
        <div className="glass-strong rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">{t.uploads}</h4>
          <input ref={sidebarFileInputRef} type="file" accept="image/*,.pdf,.doc,.docx" className="hidden" onChange={handleSidebarFileSelect} />
          {DOC_CATEGORIES.map(({ key, label, icon: Icon }) => {
            const uploaded = uploadedFiles[key];
            return (
              <div key={key} className={`rounded-xl p-3 transition-all duration-200 ${uploaded ? "bg-primary/5 border border-primary/20" : "bg-muted/30 border border-border/30"}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={14} className={uploaded ? "text-primary" : "text-muted-foreground"} />
                  <span className="text-xs font-semibold text-foreground truncate flex-1">{label}</span>
                </div>
                {uploaded ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 cursor-pointer group" onClick={() => setPreviewFile({ name: uploaded.file.name, type: uploaded.file.type, dataUrl: uploaded.dataUrl })}>
                      {uploaded.preview ? (
                        <img src={uploaded.preview} alt="" className="w-8 h-8 rounded-md object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center"><FileText size={12} className="text-primary" /></div>
                      )}
                      <span className="text-[10px] text-muted-foreground truncate flex-1 group-hover:text-foreground transition-colors">{uploaded.file.name}</span>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => handleSidebarChange(key)} className="flex-1 text-[10px] px-2 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-medium">{t.change}</button>
                      <button onClick={() => handleSidebarRemove(key)} className="text-[10px] px-2 py-1 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors font-medium">{t.remove}</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-muted-foreground/60">{t.notUploaded}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Progress indicator */}
        <div className="py-4 glass-strong rounded-b-2xl mb-2 px-4">
          <div className="flex items-center justify-between gap-1">
            {STEP_LABELS.map((label, i) => {
              const StepIcon = QUESTIONS[i].icon;
              const isCompleted = completedSteps.includes(i);
              const isCurrent = currentStep === i;
              return (
                <div key={label} className="flex flex-col items-center gap-1.5 flex-1">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-500 ${
                    isCompleted ? "bg-[hsl(var(--success))] text-primary-foreground shadow-md scale-100"
                    : isCurrent ? "gradient-primary text-primary-foreground shadow-glow animate-pulse-soft"
                    : "bg-muted text-muted-foreground"
                  }`}>
                    {isCompleted ? <Check size={14} className="animate-scale-in" /> : <StepIcon size={14} />}
                  </div>
                  <span className={`text-[10px] font-medium tracking-wide uppercase transition-colors text-center ${
                    isCurrent ? "text-primary" : isCompleted ? "text-[hsl(var(--success))]" : "text-muted-foreground"
                  }`}>{label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-3 h-1 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full gradient-primary transition-all duration-700 ease-out" style={{ width: `${((completedSteps.length) / QUESTIONS.length) * 100}%` }} />
          </div>
        </div>

        {/* Chat messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
          {messages.map((msg, index) => (
            <div key={msg.id} className={`flex gap-3 animate-fade-in ${msg.role === "user" ? "flex-row-reverse" : ""}`} style={{ animationDelay: `${index * 50}ms` }}>
              <div className="flex-shrink-0 mt-1">
                {msg.role === "bot" ? <DoctorAvatar size="sm" /> : (
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-accent to-secondary flex items-center justify-center shadow-sm">
                    <User size={16} className="text-accent-foreground" />
                  </div>
                )}
              </div>
              <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm transition-all hover:shadow-md ${
                msg.role === "bot" ? "glass-strong text-foreground rounded-tl-md" : "gradient-primary text-primary-foreground rounded-tr-md"
              }`}>
                {(msg.msgKey ? t[msg.msgKey] : msg.text) && <p className="whitespace-pre-wrap">{msg.msgKey ? t[msg.msgKey] : msg.text}</p>}
                {msg.image && !msg.file && <img src={msg.image} alt="Attached" className={`${msg.text ? "mt-2" : ""} rounded-xl max-h-48 object-cover border border-border/30`} />}
                {msg.file && (
                  <div className={`${msg.text ? "mt-2" : ""} flex items-center gap-3 px-3 py-2.5 rounded-xl bg-primary-foreground/10 cursor-pointer hover:bg-primary-foreground/20 transition-colors group`} onClick={() => setPreviewFile(msg.file!)}>
                    {msg.file.type.startsWith("image/") && msg.file.dataUrl ? (
                      <img src={msg.file.dataUrl} alt={msg.file.name} className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center"><FileText size={18} /></div>
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium truncate block">{msg.file.name}</span>
                      <span className="text-xs opacity-70">{t.tapToPreview}</span>
                    </div>
                    <Eye size={14} className="opacity-50 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-3 animate-fade-in">
              <DoctorAvatar size="sm" />
              <div className="glass-strong rounded-2xl rounded-tl-md px-5 py-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="border-t border-border/50 glass-strong rounded-2xl px-4 py-3 mb-6">
          {/* Profile form */}
          {inputMode === "profile" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {PROFILE_FIELDS.map((f) => (
                  <div key={f.key} className={f.key === "name" ? "col-span-2" : ""}>
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-0.5 block">{f.label} {(f.key === "name" || f.key === "age" || f.key === "sex") && <span className="text-destructive">*</span>}</label>
                    {f.key === "sex" || f.key === "state" ? (
                      <select value={profileDraft[f.key]} onChange={(e) => setProfileDraft((p) => ({ ...p, [f.key]: e.target.value }))} className="w-full rounded-xl glass px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow duration-200">
                        <option value="">{t.select}</option>
                        {f.key === "sex" ? (
                          <>
                            <option value="Male">{t.male}</option>
                            <option value="Female">{t.female}</option>
                            <option value="Other">{t.other}</option>
                          </>
                        ) : (
                          US_STATES.map((s) => <option key={s} value={s}>{s}</option>)
                        )}
                      </select>
                    ) : (
                      <input type={f.type || "text"} min={f.type === "number" ? "0" : undefined} value={profileDraft[f.key]} onChange={(e) => setProfileDraft((p) => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="w-full rounded-xl glass px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-shadow duration-200" />
                    )}
                  </div>
                ))}
              </div>
              <button onClick={handleProfileSubmit} disabled={!profileDraft.name.trim() || !profileDraft.age.trim() || !profileDraft.sex.trim()} className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl gradient-primary text-primary-foreground font-semibold text-sm shadow-glow disabled:opacity-40 disabled:shadow-none hover:opacity-90 active:scale-95 transition-all">
                {t.continue_} <Send size={16} />
              </button>
            </div>
          )}

          {inputMode === "yesno" && (
            <div className="flex gap-3 justify-center py-1">
              <button onClick={() => handleYesNo(true)} className="flex items-center gap-2 px-8 py-3 rounded-2xl gradient-primary text-primary-foreground font-medium text-sm shadow-glow hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all duration-200">
                <Check size={16} /> {t.yesIDo}
              </button>
              <button onClick={() => handleYesNo(false)} className="flex items-center gap-2 px-8 py-3 rounded-2xl glass text-foreground font-medium text-sm hover:bg-accent/60 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 border border-border">
                <XCircle size={16} /> {t.no}
              </button>
            </div>
          )}

          {inputMode === "upload" && (
            <div className="flex flex-col gap-2">
              {attachedFile && (
                <div className="flex items-center gap-2 glass rounded-xl px-3 py-2 text-sm w-fit animate-scale-in">
                  {attachedPreview ? <img src={attachedPreview} alt="preview" className="w-12 h-12 rounded-lg object-cover border border-border/30" /> : <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center"><FileText size={20} className="text-primary" /></div>}
                  <div className="flex flex-col">
                    <span className="text-foreground truncate max-w-[200px] font-medium">{attachedFile.name}</span>
                    <span className="text-muted-foreground text-xs">{(attachedFile.size / 1024).toFixed(0)} KB</span>
                  </div>
                  <button onClick={() => { setAttachedFile(null); setAttachedPreview(null); }} className="ml-2 text-muted-foreground hover:text-destructive transition-colors"><X size={14} /></button>
                </div>
              )}
              <div className="flex items-center gap-2">
                <input ref={fileInputRef} type="file" accept="image/*,.pdf,.doc,.docx" className="hidden" onChange={handleFileSelect} />
                <button onClick={() => fileInputRef.current?.click()} className="flex-1 flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border-2 border-dashed border-primary/30 text-muted-foreground hover:text-primary hover:border-primary/60 hover:bg-primary/5 font-medium text-sm transition-all duration-200">
                  <Paperclip size={18} /> {attachedFile ? t.changeFile : t.chooseFile}
                </button>
                {attachedFile && (
                  <button onClick={handleUploadSubmit} className="flex-shrink-0 w-11 h-11 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground shadow-glow active:scale-95 hover:-translate-y-0.5 transition-all duration-200"><Send size={18} /></button>
                )}
              </div>
            </div>
          )}

          {inputMode === "text" && (
            <>
              {attachedFile && (
                <div className="mb-2 flex items-center gap-2 glass rounded-xl px-3 py-2 text-sm w-fit animate-scale-in">
                  {attachedPreview ? <img src={attachedPreview} alt="preview" className="w-12 h-12 rounded-lg object-cover border border-border/30" /> : <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center"><Image size={20} className="text-primary" /></div>}
                  <div className="flex flex-col">
                    <span className="text-foreground truncate max-w-[200px] font-medium">{attachedFile.name}</span>
                    <span className="text-muted-foreground text-xs">{(attachedFile.size / 1024).toFixed(0)} KB</span>
                  </div>
                  <button onClick={() => { setAttachedFile(null); setAttachedPreview(null); }} className="ml-2 text-muted-foreground hover:text-destructive transition-colors"><X size={14} /></button>
                </div>
              )}
              <div className="flex items-end gap-2">
                <input ref={fileInputRef} type="file" accept="image/*,.pdf,.doc,.docx" className="hidden" onChange={handleFileSelect} />
                <button onClick={() => fileInputRef.current?.click()} className="flex-shrink-0 w-11 h-11 rounded-xl glass flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all duration-200" title={t.attachImage}><Paperclip size={18} /></button>
                <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder={t.describeFeeling} rows={1} className="flex-1 resize-none rounded-xl glass px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 min-h-[44px] max-h-[120px] transition-shadow duration-200" style={{ fieldSizing: "content" } as React.CSSProperties} />
                <button onClick={handleSend} disabled={!input.trim() && !attachedFile} className="flex-shrink-0 w-11 h-11 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground shadow-glow disabled:opacity-40 disabled:shadow-none hover:-translate-y-0.5 transition-all duration-200 active:scale-95"><Send size={18} /></button>
              </div>
            </>
          )}

          {inputMode === "disabled" && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm py-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse" />
              <span>{t.processing}</span>
            </div>
          )}
        </div>
      </div>

      {/* File preview dialog */}
      <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
        <DialogContent className="max-w-lg">
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <FileText size={18} className="text-primary" />
            {previewFile?.name}
          </DialogTitle>
          <div className="mt-2">
            {previewFile?.type.startsWith("image/") && previewFile.dataUrl ? (
              <img src={previewFile.dataUrl} alt={previewFile.name} className="w-full rounded-xl object-contain max-h-[60vh]" />
            ) : previewFile?.dataUrl && previewFile.type === "application/pdf" ? (
              <iframe src={previewFile.dataUrl} className="w-full h-[60vh] rounded-xl border border-border" title={previewFile.name} />
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
                <FileText size={48} className="text-primary/30" />
                <p className="text-sm">Preview not available</p>
                <p className="text-xs">{previewFile?.name}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ChatBot;
