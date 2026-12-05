"use client";

import { useState, useEffect, useRef } from "react";
import { Upload, Database, ArrowRight, Zap, FileImage, CheckCircle2, AlertCircle, Cpu, Clipboard } from "lucide-react";
import { performOCR, prewarmOCR } from "@/OCR/ocrService";
import { matchMembers } from "@/matching/matchEngine";
import { mergeMatchedRows } from "@/services/sessionRows";
import { supabase } from "@/lib/supabase";
import { SCANS_BUCKET } from "@/lib/config";
import { Member, Correction } from "@/types";
import { validateUpload } from "@/lib/uploadValidation";

export default function NewAttendancePage() {
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState("Initializing…");
  const [progressPct, setProgressPct] = useState(0);
  const [members, setMembers] = useState<Member[]>([]);
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [rosterLoaded, setRosterLoaded] = useState(false);
  const [rosterError, setRosterError] = useState<string | null>(null);
  const [eventName, setEventName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [engineState, setEngineState] = useState<"loading" | "ready" | "error">("loading");
  const inputRef = useRef<HTMLInputElement>(null);
  // Object URL backing the preview. It must outlive processFile (the preview is
  // still displayed after an error), so it is revoked on replacement/unmount only.
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  // Load the OCR engine + pretrained model while the user picks a file, so the
  // scan itself starts reading immediately instead of waiting on WASM start-up.
  useEffect(() => {
    let cancelled = false;
    prewarmOCR().then(ok => { if (!cancelled) setEngineState(ok ? "ready" : "error"); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        // Both roster queries are independent — run them concurrently.
        const [{ data: m, error: mErr }, { data: c, error: cErr }] = await Promise.all([
          supabase.from('members').select('id, full_name, aliases'),
          supabase.from('corrections').select('id, incorrect_text, corrected_member_id'),
        ]);
        if (mErr) throw mErr;
        if (cErr) throw cErr;
        if (m) setMembers(m);
        if (c) setCorrections(c);
      } catch (err: any) {
        setRosterError(err.message || "Failed to load roster");
      } finally {
        setRosterLoaded(true);
      }
    }
    loadData();
  }, []);

  const processFile = async (file: File) => {
    if (!file) return;
    if (!rosterLoaded) {
      alert("Roster is still loading. Please wait a moment and try again.");
      return;
    }
    if (rosterError) {
      alert(`Cannot process upload: ${rosterError}`);
      return;
    }
    // validateUpload used to throw HERE, above the try below. processFile is invoked
    // from onChange/onDrop without a .catch(), so the rejection escaped unhandled: the
    // file was silently refused and the user saw nothing at all. It returns a message now.
    const rejection = validateUpload(file);
    if (rejection) {
      setFileError(rejection);
      return;
    }
    setFileError(null);
    setIsProcessing(true);
    setProgressPct(0);
    setProgressMsg("Reading document…");

    try {
      // 0. Use object URL for instant preview (zero lag)
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const objectUrl = URL.createObjectURL(file);
      previewUrlRef.current = objectUrl;
      setImage(objectUrl);

      // 1. Run OCR with live progress
      const extractedLines = await performOCR(file, (msg, pct) => {
        setProgressMsg(msg);
        setProgressPct(pct);
      });

      if (extractedLines.length === 0) {
        alert("No text detected. Please try a clearer, higher-resolution image.");
        setIsProcessing(false);
        return;
      }

      setProgressMsg("Matching members…");
      setProgressPct(95);

      // 2. Match members
      const matchedResults = matchMembers(
        extractedLines.map(l => l.text),
        members,
        corrections
      );

      // Spread the OCR line rather than enumerating fields: enumerating them is what
      // silently dropped region/semanticConfidence/explanation (backlog P0 #5).
      const finalResults = mergeMatchedRows(matchedResults, extractedLines);

      setProgressMsg("Saving session…");
      setProgressPct(98);

      // 2.5 Store only a private Storage object key, never image bytes in database rows.
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session has expired. Please sign in again.");
      const filePath = `${user.id}/${crypto.randomUUID()}.jpg`;
      const compressedImage = await new Promise<Blob>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;
          const max = 1600;
          if (width > max || height > max) {
            const scale = max / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return reject(new Error("Unable to process image."));
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Unable to encode image.")), "image/jpeg", 0.75);
        };
        img.onerror = () => reject(new Error("Unable to read image."));
        img.src = objectUrl!;
      });
      const { error: uploadError } = await supabase.storage.from(SCANS_BUCKET).upload(filePath, compressedImage, { contentType: "image/jpeg", upsert: false });
      if (uploadError) throw uploadError;

      // 3. Create session
      const { data: session, error: sessionError } = await supabase
        .from('sessions')
        .insert({
          event_name: eventName || `Attendance — ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`,
          raw_ocr_data: extractedLines,
          suggested_table: finalResults,
          status: 'pending',
          owner_id: user.id,
          image_url: filePath,
        })
        .select()
        .single();

      if (session) {
        setProgressMsg("Opening workspace…");
        setProgressPct(100);
        window.location.href = `/sessions/${session.id}`;
      } else {
        console.error("Session error:", JSON.stringify(sessionError));
        alert(`Session creation failed: ${sessionError?.message || "Unknown error"}`);
        setIsProcessing(false);
      }
    } catch (err: any) {
      console.error("Processing error:", err);
      alert(`Error: ${err.message || "Something went wrong during processing."}`);
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    // Previously non-image drops were discarded by `file.type.startsWith('image/')` with no
    // message whatsoever. Routing every file through processFile means validateUpload
    // produces the same explanation the file picker would.
    if (file) processFile(file);
  };

  // Paste a screenshot straight from the clipboard (Ctrl/Cmd+V).
  const processFileRef = useRef(processFile);
  processFileRef.current = processFile;
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find(i => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        processFileRef.current(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const stages = [
    { label: "Layout", at: 0 },
    { label: "Reading cells", at: 15 },
    { label: "Validation", at: 92 },
    { label: "Matching", at: 95 },
    { label: "Saving", at: 98 },
  ];
  const activeStage = stages.reduce((acc, s, i) => (progressPct >= s.at ? i : acc), 0);

  return (
    <div className="max-w-3xl mx-auto space-y-10 py-12 px-4">
      {/* Hero */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">
          <Zap className="h-3 w-3" /> Table-First AI Extraction
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Data Ingestion Hub</h1>
        <p className="text-muted-foreground text-base max-w-md mx-auto leading-relaxed">
          Upload your attendance register. The AI detects the grid, reads each cell independently, and builds a clean editable spreadsheet.
        </p>
        <div
          role="status"
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-widest ${
            engineState === "ready"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
              : engineState === "error"
                ? "border-amber-500/30 bg-amber-500/10 text-amber-500"
                : "border-border bg-accent/30 text-muted-foreground"
          }`}
        >
          <Cpu className={`h-3 w-3 ${engineState === "loading" ? "animate-pulse" : ""}`} />
          {engineState === "ready" ? "OCR engine ready" : engineState === "error" ? "OCR engine will load on upload" : "Warming up OCR engine…"}
        </div>
      </div>

      {/* Upload Card */}
      <div className="bg-card border border-border rounded-3xl p-8 shadow-xl space-y-8 relative overflow-hidden">
        {/* Session name */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Session Name</label>
          <input
            type="text"
            placeholder="e.g., Q3 Attendance — Main Hall"
            className="w-full bg-accent/30 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 ring-primary/20 outline-none transition-all"
            value={eventName}
            onChange={e => setEventName(e.target.value)}
            disabled={isProcessing}
          />
        </div>

        {/* Rejection reason for the last refused file. Before this, a rejected upload
            produced no output at all — the throw escaped the async handler. */}
        {fileError && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-500" />
            <p className="text-xs font-bold text-red-500">{fileError}</p>
          </div>
        )}

        {/* Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => !isProcessing && rosterLoaded && !rosterError && inputRef.current?.click()}
          className={`
            border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
            ${dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-primary/[0.01]'}
            ${isProcessing || !rosterLoaded || rosterError ? 'cursor-not-allowed opacity-50' : ''}
          `}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isProcessing}
          />

          {isProcessing ? (
            <div className="space-y-6">
              {/* Progress Spinner */}
              <div className="relative mx-auto w-16 h-16">
                <div className="h-16 w-16 border-4 border-primary/10 rounded-full" />
                <div className="h-16 w-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 shadow-lg shadow-primary/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[9px] font-black text-primary">{progressPct}%</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="max-w-xs mx-auto space-y-2">
                <div className="h-1.5 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] font-bold text-muted-foreground animate-pulse" aria-live="polite">{progressMsg}</p>
              </div>

              {/* Stage stepper */}
              <ol className="flex flex-wrap justify-center gap-x-3 gap-y-2 text-[10px] font-bold uppercase tracking-wider">
                {stages.map((s, i) => (
                  <li
                    key={s.label}
                    className={`flex items-center gap-1.5 ${i < activeStage ? "text-emerald-500" : i === activeStage ? "text-primary" : "text-muted-foreground/50"}`}
                  >
                    {i < activeStage ? <CheckCircle2 className="h-3 w-3" /> : <span className={`h-1.5 w-1.5 rounded-full ${i === activeStage ? "bg-primary animate-pulse" : "bg-current"}`} />}
                    {s.label}
                  </li>
                ))}
              </ol>

              {/* Image preview */}
              {image && (
                <div className="mx-auto max-w-xs rounded-xl overflow-hidden border border-border opacity-60">
                  { /* Local blob URL preview; no remote image optimisation is possible here. */ }
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="Preview" className="w-full object-contain max-h-40" />
                  </>
                </div>
              )}
            </div>
          ) : image ? (
            <div className="flex flex-col items-center gap-4">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              <p className="text-sm font-bold text-emerald-500">Image loaded — starting analysis…</p>
            </div>
          ) : !rosterLoaded ? (
            <div className="space-y-4">
              <div className="h-10 w-10 mx-auto animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
              <p className="text-sm text-muted-foreground">Loading roster…</p>
            </div>
          ) : rosterError ? (
            <div className="space-y-4 text-center">
              <div className="h-10 w-10 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <p className="text-sm text-destructive">Failed to load roster: {rosterError}</p>
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-widest"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-full bg-primary/5 border border-primary/10 p-6 w-24 h-24 mx-auto flex items-center justify-center">
                <FileImage className="h-10 w-10 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Drop your register here</h3>
                <p className="text-sm text-muted-foreground">PNG, JPG, JPEG — screenshots, scans, photos all supported</p>
                <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                  <Clipboard className="h-3 w-3" /> or paste a screenshot with Ctrl/⌘ + V
                </p>
              </div>
              <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
                <Upload className="h-4 w-4" /> Browse Files
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pipeline steps */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          // Full class names (not `bg-${color}-500`) so Tailwind actually generates them.
          { icon: Database, tone: "bg-blue-500/10 text-blue-500", title: "1. Grid Detection", desc: "AI identifies table boundaries, row separators, and column gutters before OCR starts." },
          { icon: Zap, tone: "bg-amber-500/10 text-amber-500", title: "2. Cell-by-Cell OCR", desc: "Each cell is cleaned with adaptive thresholding and read by Tesseract's pretrained LSTM model; weak reads get a second pass." },
          { icon: ArrowRight, tone: "bg-emerald-500/10 text-emerald-500", title: "3. Human Verification", desc: "You approve, correct, and finalize the structured table in an Excel-like workspace." },
        ].map(({ icon: Icon, tone, title, desc }) => (
          <div key={title} className="p-5 rounded-2xl border border-border bg-card/50 space-y-3">
            <div className={`h-8 w-8 rounded-lg ${tone} flex items-center justify-center`}>
              <Icon className="h-4 w-4" />
            </div>
            <h4 className="text-xs font-black uppercase tracking-wide">{title}</h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
