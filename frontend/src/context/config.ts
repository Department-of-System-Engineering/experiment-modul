type ModuleConfig = {
  base_url: string;
  api_key: string;
};

type AppConfig = {
  questionnaire_module: ModuleConfig;
  participant_module: ModuleConfig;
};

let config: AppConfig | null = null;

export const loadConfig = async (): Promise<AppConfig> => {
  if (config) return config;
  const res = await fetch("/config.json");
  config = (await res.json()) as AppConfig;
  return config;
};

export const getConfig = (): AppConfig => {
  if (!config) throw new Error("Config not loaded yet");
  return config;
};
