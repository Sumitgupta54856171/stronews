export function getNarrationConfig() {
  const region = process.env.AZURE_SPEECH_REGION?.trim();
  const key = process.env.AZURE_SPEECH_KEY?.trim();
  const voice = process.env.AZURE_SPEECH_VOICE?.trim() || "en-IN-NeerjaNeural";
  const language = voice.match(/^([a-z]{2,3}-[A-Z]{2})-[a-zA-Z0-9:-]+$/)?.[1];
  return region && /^[a-z0-9]+$/.test(region) && key && language ? { region, key, voice, language } : null;
}
