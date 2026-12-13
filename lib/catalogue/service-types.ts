export interface ServicePricing {
  name: string;
  packageId: string;
  price: string;
  cadence: string;
  featured?: boolean;
  features: string[];
}

export interface ServiceAddon {
  name: string;
  price: string;
  description: string;
}
