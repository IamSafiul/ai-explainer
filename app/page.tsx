// app/page.tsx
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, PlayCircle, Download } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [jsonLog, setJsonLog] = useState<any | null>(null);

  const handleGenerate = async () => {
  setLoading(true);
  setProgress(["Analyzing prompt..."]);

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    const data = await res.json();
    if (data.result) {
      setProgress(["✅ Steps extracted from OpenAI"]);
      setJsonLog(data.result);
    } else {
      setProgress(["❌ Failed tno generate steps"]);
    }
  } catch (e) {
    setProgress(["⚠️ Error connecting to API"]);
  }

  setLoading(false);
};


  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-3xl shadow-lg border rounded-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold flex items-center gap-2">
            <PlayCircle className="text-blue-500" /> AI-Powered Documentation Explainer
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Prompt Input */}
          <div>
            <Textarea
              placeholder="e.g. Create a tutorial showing how to log in to www.bizcoms.ai..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-[100px]"
            />
            <Button
              onClick={handleGenerate}
              disabled={loading || !prompt}
              className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...
                </>
              ) : (
                "Generate Video"
              )}
            </Button>
          </div>

          {/* Progress Section */}
          <div className="bg-gray-100 p-4 rounded-xl space-y-2">
            <h3 className="text-sm font-medium text-gray-600">Progress</h3>
            <div className="text-gray-800 text-sm space-y-1">
              {progress.map((p, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.2 }}
                >
                  {p}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Output Video */}
          {videoUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <video controls className="w-full rounded-xl border shadow">
                <source src={videoUrl} type="video/mp4" />
              </video>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">tutorial_login_bizcoms.mp4</span>
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>

              {/* JSON Step Log */}
              {jsonLog && (
                <details className="bg-gray-50 p-3 rounded-md border text-sm">
                  <summary className="cursor-pointer font-medium text-gray-700">
                    View Step Log
                  </summary>
                  <pre className="mt-2 bg-white p-2 rounded-md overflow-auto text-xs">
                    {JSON.stringify(jsonLog, null, 2)}
                  </pre>
                </details>
              )}
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
