import ReactGA from "react-ga4";

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

export const initGA = () => {
  if (GA_ID) {
    ReactGA.initialize(GA_ID);
    console.log("GA Initialized");
  }
};

export const trackEvent = (category: string, action: string, label?: string, value?: number) => {
  if (GA_ID) {
    ReactGA.event({
      category,
      action,
      label,
      value,
    });
  }
};

export const trackGeneration = (topic: string) => {
  trackEvent("SEO", "generate_package", topic);
};

export const trackCopy = (field: string) => {
  trackEvent("Engagement", "copy_content", field);
};

export const trackShare = (field: string) => {
  trackEvent("Engagement", "share_content", field);
};
