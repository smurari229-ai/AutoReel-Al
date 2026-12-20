export default function handler(_req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    service: 'autoreel-api',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    capabilities: {
      scriptGeneration: Boolean(process.env.GEMINI_API_KEY),
      voicePreview: Boolean(process.env.GEMINI_API_KEY),
      sceneEnhancement: Boolean(process.env.GEMINI_API_KEY),
    },
  });
}
