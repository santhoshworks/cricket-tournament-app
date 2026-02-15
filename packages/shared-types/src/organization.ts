export interface Organization {
  id: string;
  name: string;
  slug: string;
  branding: OrganizationBranding;
  settings: OrganizationSettings;
  subscriptionTier: SubscriptionTier;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationBranding {
  appName: string;
  tagline?: string;
  logoUrl: string;
  logoLightUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  fontFamily?: string;
}

export interface OrganizationSettings {
  defaultOvers: number;
  allowedFormats: TournamentFormat[];
  maxTeamsPerTournament: number;
  maxPlayersPerTeam: number;
  features: FeatureFlags;
}

export interface FeatureFlags {
  enableSuperOver: boolean;
  enableCommentary: boolean;
  enableWagonWheel: boolean;
  enableAnalytics: boolean;
  enableLeaderboards: boolean;
  enableAwards: boolean;
  enablePushNotifications: boolean;
  enableOfflineMode: boolean;
}

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';
export type TournamentFormat = 'league' | 'knockout' | 'league_knockout';
