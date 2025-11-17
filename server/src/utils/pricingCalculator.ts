// Base pricing configuration for bike types
// Prices in SEK (Swedish Krona)
export interface BikeTypePricing {
  capitalCity: number; // Price in capital city (Stockholm)
  otherCities: number; // Price in other cities
  notes?: string;
}

export const BIKE_TYPE_PRICING: Record<string, BikeTypePricing> = {
  // City bikes
  "City Bike": { capitalCity: 350, otherCities: 300, notes: "Base commuter bike" },
  "Dutch Bike": { capitalCity: 350, otherCities: 300, notes: "Base commuter bike" },
  "Single Speed Bike": { capitalCity: 350, otherCities: 300, notes: "Base commuter bike" },
  
  // Hybrid bikes
  "Hybrid": { capitalCity: 400, otherCities: 350, notes: "Balanced, versatile" },
  
  // E-bikes
  "E-Bike": { capitalCity: 500, otherCities: 450, notes: "Add 15–25% for premium models" },
  "E-City Bike": { capitalCity: 500, otherCities: 450, notes: "Add 15–25% for premium models" },
  "E-Touring Bike": { capitalCity: 575, otherCities: 525, notes: "Premium model" },
  "E-Cargo Bike": { capitalCity: 550, otherCities: 500, notes: "Premium model" },
  "E-Mountain Bike": { capitalCity: 575, otherCities: 525, notes: "Premium model" },
  "E-Road Bike": { capitalCity: 575, otherCities: 525, notes: "Premium model" },
  
  // MTB
  "MTB": { capitalCity: 450, otherCities: 400, notes: "Mountain use" },
  "MTB Hardtail": { capitalCity: 450, otherCities: 400, notes: "Mountain use" },
  "MTB Fullsuspension": { capitalCity: 450, otherCities: 400, notes: "Mountain use" },
  
  // Cargo
  "Cargo": { capitalCity: 550, otherCities: 500, notes: "For family/kids' cargo or business" },
  "Cargo Bike": { capitalCity: 550, otherCities: 500, notes: "For family/kids' cargo or business" },
  
  // Road/Racing
  "Road Bike": { capitalCity: 500, otherCities: 450, notes: "High-performance bikes" },
  "Road / Racing": { capitalCity: 500, otherCities: 450, notes: "High-performance bikes" },
  "Triathlon Bike": { capitalCity: 550, otherCities: 500, notes: "High-performance bikes" },
  "Fixed Gear Bike": { capitalCity: 400, otherCities: 350, notes: "High-performance bikes" },
  
  // Touring/Trekking
  "Touring": { capitalCity: 475, otherCities: 425, notes: "Mid to high-end, sturdy" },
  "Touring Bike": { capitalCity: 475, otherCities: 425, notes: "Mid to high-end, sturdy" },
  "Trekking": { capitalCity: 475, otherCities: 425, notes: "Mid to high-end, sturdy" },
  
  // Folding
  "Folding": { capitalCity: 300, otherCities: 275, notes: "Compact commuters" },
  "Folding Bike": { capitalCity: 300, otherCities: 275, notes: "Compact commuters" },
  
  // Gravel
  "Gravel": { capitalCity: 475, otherCities: 425, notes: "Newer, performance-oriented" },
  "Gravel Bike": { capitalCity: 475, otherCities: 425, notes: "Newer, performance-oriented" },
  "Cyclocross Bike": { capitalCity: 475, otherCities: 425, notes: "Newer, performance-oriented" },
  
  // Kids
  "Kids": { capitalCity: 200, otherCities: 180, notes: "Smaller size" },
  
  // Tandem
  "Tandem": { capitalCity: 600, otherCities: 550, notes: "Two riders" },
  "Tandem Bike": { capitalCity: 600, otherCities: 550, notes: "Two riders" },
  
  // Fat Bike
  "Fat Bike": { capitalCity: 500, otherCities: 450, notes: "Seasonal demand (winter/snow)" },
  "Fatbike": { capitalCity: 500, otherCities: 450, notes: "Seasonal demand (winter/snow)" },
  
  // Special
  "Recumbent Bike": { capitalCity: 400, otherCities: 350, notes: "Special bike" },
  "Longtail Bike": { capitalCity: 550, otherCities: 500, notes: "Special bike" },
};

// Condition adjustments
export const CONDITION_ADJUSTMENTS: Record<string, number> = {
  excellent: 10, // +10%
  good: 0,       // +0%
  needs_service: -10, // -10%
};

// Season adjustments
export const SEASON_ADJUSTMENTS = {
  high: 15,  // +15% (Apr–Sep)
  low: -15,  // -15% (Oct–Mar)
};

// Age adjustment threshold (in years)
export const AGE_ADJUSTMENT_THRESHOLD = 3; // -10% if older than 3 years
export const AGE_ADJUSTMENT_PERCENTAGE = -10;

// Accessories adjustment
export const ACCESSORIES_ADJUSTMENT = 10; // +10% if accessories included

// Capital cities (you can expand this list)
export const CAPITAL_CITIES = [
  "Stockholm",
  "Göteborg", // Gothenburg
  "Malmö",
];

export function isCapitalCity(city: string): boolean {
  if (!city) return false;
  return CAPITAL_CITIES.some(
    (capital) => city.toLowerCase().includes(capital.toLowerCase())
  );
}

export function getCurrentSeason(): "high" | "low" {
  const month = new Date().getMonth() + 1; // 1-12
  // High season: April (4) to September (9)
  return month >= 4 && month <= 9 ? "high" : "low";
}

export function calculateBikeAge(
  purchaseDate: Date | string | null | undefined
): number {
  if (!purchaseDate) return 0;
  const today = new Date();

  const purchase =
    purchaseDate instanceof Date ? purchaseDate : new Date(purchaseDate);

  if (isNaN(purchase.getTime())) {
    return 0;
  }

  const diffTime = Math.abs(today.getTime() - purchase.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 365); // Approximate years
}

export interface PricingCalculationInput {
  bikeType: string; // subCategory or category
  city: string; // City name from address
  condition?: "excellent" | "good" | "needs_service";
  purchaseDate?: Date | string | null;
  hasAccessories?: boolean;
  currentDate?: Date; // For testing, defaults to now
}

export interface PricingCalculationResult {
  basePrice: number;
  conditionAdjustment: number;
  seasonAdjustment: number;
  ageAdjustment: number;
  accessoriesAdjustment: number;
  suggestedDailyPrice: number;
  suggestedHourlyPrice: number;
  breakdown: {
    base: number;
    afterCondition: number;
    afterSeason: number;
    afterAge: number;
    afterAccessories: number;
  };
}

export function calculateSuggestedPricing(
  input: PricingCalculationInput
): PricingCalculationResult {
  const {
    bikeType,
    city,
    condition = "good",
    purchaseDate,
    hasAccessories = false,
    currentDate = new Date(),
  } = input;

  // Get base price
  const pricing = BIKE_TYPE_PRICING[bikeType] || BIKE_TYPE_PRICING["City Bike"];
  const basePrice = isCapitalCity(city) ? pricing.capitalCity : pricing.otherCities;

  // Calculate adjustments
  const conditionAdjustment = CONDITION_ADJUSTMENTS[condition] || 0;
  const season = getCurrentSeason();
  const seasonAdjustment = SEASON_ADJUSTMENTS[season];
  
  const bikeAge = calculateBikeAge(purchaseDate);
  const ageAdjustment = bikeAge > AGE_ADJUSTMENT_THRESHOLD ? AGE_ADJUSTMENT_PERCENTAGE : 0;
  
  const accessoriesAdjustment = hasAccessories ? ACCESSORIES_ADJUSTMENT : 0;

  // Apply adjustments step by step
  let price = basePrice;
  const breakdown = {
    base: basePrice,
    afterCondition: 0,
    afterSeason: 0,
    afterAge: 0,
    afterAccessories: 0,
  };

  // Condition adjustment
  price = price * (1 + conditionAdjustment / 100);
  breakdown.afterCondition = price;

  // Season adjustment
  price = price * (1 + seasonAdjustment / 100);
  breakdown.afterSeason = price;

  // Age adjustment
  if (ageAdjustment !== 0) {
    price = price * (1 + ageAdjustment / 100);
  }
  breakdown.afterAge = price;

  // Accessories adjustment
  if (accessoriesAdjustment !== 0) {
    price = price * (1 + accessoriesAdjustment / 100);
  }
  breakdown.afterAccessories = price;

  // Calculate hourly rate (Daily Price ÷ 6)
  const suggestedHourlyPrice = price / 6;

  return {
    basePrice,
    conditionAdjustment,
    seasonAdjustment,
    ageAdjustment,
    accessoriesAdjustment,
    suggestedDailyPrice: Math.round(price),
    suggestedHourlyPrice: Math.round(suggestedHourlyPrice * 100) / 100, // Round to 2 decimals
    breakdown,
  };
}

