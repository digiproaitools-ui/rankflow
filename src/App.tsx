import React, { useState, useCallback, useEffect, useRef, memo } from "react";
import { generateSEOPackage, type SEOPackage } from "@/src/lib/gemini";
import { trackGeneration, trackCopy, trackShare } from "./lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { 
  Youtube, 
  Search, 
  Copy, 
  Clock, 
  Tag, 
  Hash, 
  Image as ImageIcon, 
  FileText, 
  Sparkles,
  Loader2,
  Check,
  Share2,
  Trash2,
  ClipboardCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Memoized Card Component for efficiency
const SEOCard = memo(({ 
  title, 
  icon: Icon, 
  iconColor, 
  bgColor, 
  content, 
  onCopy, 
  onShare, 
  isCopied,
  children 
}: { 
  title: string; 
  icon: any; 
  iconColor: string; 
  bgColor: string; 
  content: string; 
  onCopy: (text: string, field: string) => void; 
  onShare: (text: string, title: string) => void;
  isCopied: boolean;
  children?: React.ReactNode;
}) => (
  <Card className="border-none shadow-md overflow-hidden rounded-3xl transition-all hover:shadow-lg">
    <CardHeader className="bg-white border-b border-slate-50 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${bgColor} ${iconColor}`}>
            <Icon className="w-5 h-5" />
          </div>
          <CardTitle className="text-lg font-bold">{title}</CardTitle>
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onShare(content, `YouTube ${title}`)}
            className="text-muted-foreground hover:text-red-600 h-8 w-8 p-0"
          >
            <Share2 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onCopy(content, title)}
            className="text-muted-foreground hover:text-red-600 h-8 w-8 p-0"
          >
            {isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </CardHeader>
    <CardContent className="p-5">
      {children || <p className="text-slate-700 leading-relaxed">{content}</p>}
    </CardContent>
  </Card>
));

SEOCard.displayName = "SEOCard";

export default function App() {
  const [topic, setTopic] = useState(() => localStorage.getItem("yt-seo-topic") || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SEOPackage | null>(() => {
    const saved = localStorage.getItem("yt-seo-result");
    return saved ? JSON.parse(saved) : null;
  });
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem("yt-seo-topic", topic);
  }, [topic]);

  useEffect(() => {
    if (result) {
      localStorage.setItem("yt-seo-result", JSON.stringify(result));
    } else {
      localStorage.removeItem("yt-seo-result");
    }
  }, [result]);

  // Focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleGenerate = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      toast.error("Please enter a video topic");
      return;
    }

    setLoading(true);
    try {
      const data = await generateSEOPackage(trimmedTopic);
      setResult(data);
      trackGeneration(trimmedTopic);
      toast.success("SEO Package generated!");
    } catch (error) {
      console.error(error);
      toast.error("Generation failed. Check your API key.");
    } finally {
      setLoading(false);
    }
  }, [topic]);

  const copyToClipboard = useCallback((text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    trackCopy(field);
    toast.success(`Copied ${field}`);
    setTimeout(() => setCopiedField(null), 2000);
  }, []);

  const handleShare = useCallback(async (text: string, title: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        trackShare(title);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') toast.error("Share failed");
      }
    } else {
      copyToClipboard(text, "Content");
      toast.info("Copied (Share not supported)");
    }
  }, [copyToClipboard]);

  const copyAll = useCallback(() => {
    if (!result) return;
    const allText = `TITLE: ${result.title}\n\nDESCRIPTION:\n${result.description}\n\nTAGS: ${result.tags.join(", ")}\n\nHASHTAGS: ${result.hashtags.join(" ")}`;
    copyToClipboard(allText, "Entire Package");
  }, [result, copyToClipboard]);

  const clearAll = () => {
    setResult(null);
    setTopic("");
    localStorage.removeItem("yt-seo-result");
    localStorage.removeItem("yt-seo-topic");
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#1a1a1a] font-sans selection:bg-red-100 selection:text-red-900">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <header className="mb-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-widest mb-4 border border-red-100"
          >
            <Youtube className="w-3 h-3" />
            RankFlow AI v2.0
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-3xl md:text-5xl font-black tracking-tight mb-3 text-slate-900"
          >
            Rank Higher, Faster.
          </motion.h1>
          <p className="text-slate-500 text-sm md:text-base max-w-xl mx-auto font-medium">
            Professional metadata generation for creators who value efficiency.
          </p>
        </header>

        {/* Input Section */}
        <div className="max-w-3xl mx-auto mb-10">
          <form onSubmit={handleGenerate} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-red-500 transition-colors" />
              <Input
                ref={inputRef}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Video topic or working title..."
                className="pl-11 h-12 rounded-xl border-slate-200 bg-white shadow-sm focus-visible:ring-red-500 transition-all"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                type="submit" 
                disabled={loading}
                className="h-12 px-8 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold shadow-md shadow-red-100 transition-all active:scale-95 flex-1 md:flex-none"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                {loading ? "Analyzing..." : "Generate"}
              </Button>
              {result && (
                <Button 
                  type="button"
                  variant="outline"
                  onClick={clearAll}
                  className="h-12 w-12 rounded-xl border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </form>
        </div>

        {/* Results Grid */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
            >
              {/* Action Bar */}
              <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-2 px-2">
                  <Badge className="bg-green-50 text-green-600 border-green-100 hover:bg-green-50">Ready to Publish</Badge>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter hidden sm:inline">Package Generated Successfully</span>
                </div>
                <Button 
                  onClick={copyAll}
                  variant="secondary"
                  className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl h-9 px-4 text-xs font-bold"
                >
                  <ClipboardCheck className="w-3.5 h-3.5 mr-2" />
                  Copy Full Package
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Core SEO */}
                <div className="lg:col-span-8 space-y-6">
                  <SEOCard 
                    title="Optimized Title"
                    icon={FileText}
                    iconColor="text-red-600"
                    bgColor="bg-red-50"
                    content={result.title}
                    onCopy={copyToClipboard}
                    onShare={handleShare}
                    isCopied={copiedField === "Optimized Title"}
                  >
                    <div className="space-y-3">
                      <p className="text-xl md:text-2xl font-black text-slate-900 leading-tight tracking-tight">
                        {result.title}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className={`h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden`}>
                          <div 
                            className={`h-full transition-all duration-500 ${result.title.length >= 55 && result.title.length <= 70 ? 'bg-green-500' : 'bg-amber-500'}`}
                            style={{ width: `${Math.min((result.title.length / 70) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">
                          {result.title.length} / 70 CHARS
                        </span>
                      </div>
                    </div>
                  </SEOCard>

                  <SEOCard 
                    title="Video Description"
                    icon={Sparkles}
                    iconColor="text-blue-600"
                    bgColor="bg-blue-50"
                    content={result.description}
                    onCopy={copyToClipboard}
                    onShare={handleShare}
                    isCopied={copiedField === "Video Description"}
                  >
                    <ScrollArea className="h-[240px] pr-4">
                      <p className="text-slate-600 text-sm md:text-base leading-relaxed whitespace-pre-wrap">
                        {result.description}
                      </p>
                    </ScrollArea>
                  </SEOCard>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SEOCard 
                      title="Search Tags"
                      icon={Tag}
                      iconColor="text-emerald-600"
                      bgColor="bg-emerald-50"
                      content={result.tags.join(", ")}
                      onCopy={copyToClipboard}
                      onShare={handleShare}
                      isCopied={copiedField === "Search Tags"}
                    >
                      <div className="flex flex-wrap gap-1.5">
                        {result.tags.map((tag, i) => (
                          <Badge key={i} variant="secondary" className="bg-slate-50 text-slate-500 border-slate-100 text-[10px] py-0 px-2">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </SEOCard>

                    <SEOCard 
                      title="Hashtags"
                      icon={Hash}
                      iconColor="text-purple-600"
                      bgColor="bg-purple-50"
                      content={result.hashtags.join(" ")}
                      onCopy={copyToClipboard}
                      onShare={handleShare}
                      isCopied={copiedField === "Hashtags"}
                    >
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        {result.hashtags.map((tag, i) => (
                          <span key={i} className="text-purple-600 text-sm font-bold hover:underline cursor-pointer">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </SEOCard>
                  </div>

                  <SEOCard 
                    title="Keyword Research"
                    icon={Search}
                    iconColor="text-blue-600"
                    bgColor="bg-blue-50"
                    content={result.relatedKeywords.map(k => `${k.keyword} (Vol: ${k.volume}, Comp: ${k.competition})`).join("\n")}
                    onCopy={copyToClipboard}
                    onShare={handleShare}
                    isCopied={copiedField === "Keyword Research"}
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-slate-50">
                            <th className="pb-2 font-bold">Keyword</th>
                            <th className="pb-2 font-bold">Volume</th>
                            <th className="pb-2 font-bold">Competition</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {result.relatedKeywords.map((k, i) => (
                            <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                              <td className="py-3 font-medium text-slate-700">{k.keyword}</td>
                              <td className="py-3">
                                <Badge variant="secondary" className={`text-[10px] border-none ${
                                  k.volume === 'High' ? 'bg-green-50 text-green-600' : 
                                  k.volume === 'Medium' ? 'bg-blue-50 text-blue-600' : 
                                  'bg-slate-100 text-slate-500'
                                }`}>
                                  {k.volume}
                                </Badge>
                              </td>
                              <td className="py-3">
                                <Badge variant="secondary" className={`text-[10px] border-none ${
                                  k.competition === 'Low' ? 'bg-green-50 text-green-600' : 
                                  k.competition === 'Medium' ? 'bg-amber-50 text-amber-600' : 
                                  'bg-red-50 text-red-600'
                                }`}>
                                  {k.competition}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </SEOCard>
                </div>

                {/* Right Column: Strategy */}
                <div className="lg:col-span-4 space-y-6">
                  <Card className="border-none shadow-md overflow-hidden rounded-3xl bg-slate-900 text-white">
                    <CardHeader className="border-b border-slate-800 py-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-slate-800 text-amber-400">
                          <Clock className="w-5 h-5" />
                        </div>
                        <CardTitle className="text-lg font-bold">Upload Strategy</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="mb-4">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Recommended Time (EST)</div>
                        <div className="text-4xl font-black text-amber-400 tracking-tighter">
                          {result.uploadTime.suggestion}
                        </div>
                      </div>
                      <Separator className="bg-slate-800 my-4" />
                      <p className="text-slate-400 text-xs leading-relaxed font-medium italic">
                        "{result.uploadTime.reasoning}"
                      </p>
                    </CardContent>
                  </Card>

                  <SEOCard 
                    title="Thumbnail Hook"
                    icon={ImageIcon}
                    iconColor="text-amber-600"
                    bgColor="bg-amber-50"
                    content={result.thumbnailIdeas.join(" | ")}
                    onCopy={copyToClipboard}
                    onShare={handleShare}
                    isCopied={copiedField === "Thumbnail Hook"}
                  >
                    <div className="space-y-3">
                      {result.thumbnailIdeas.map((idea, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100 font-black text-xs text-slate-700 uppercase tracking-tight">
                          {idea}
                        </div>
                      ))}
                    </div>
                  </SEOCard>

                  <div className="p-5 rounded-3xl bg-gradient-to-br from-red-600 to-red-700 text-white shadow-xl shadow-red-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-red-200" />
                      <h3 className="font-black text-sm uppercase tracking-wider">Algorithm Tip</h3>
                    </div>
                    <p className="text-red-100 text-xs leading-relaxed font-medium">
                      The first 60 minutes are vital. Reply to every comment immediately to signal high engagement to the YouTube algorithm.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!result && !loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-24 h-24 rounded-[2.5rem] bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-8 rotate-3">
              <Youtube className="w-10 h-10 text-slate-200" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Start Your Campaign</h2>
            <p className="text-slate-400 max-w-xs mx-auto text-sm font-medium">
              Enter a topic above to generate professional SEO assets for your next viral video.
            </p>
          </motion.div>
        )}
      </div>
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}
