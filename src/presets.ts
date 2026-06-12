export interface PresetSme {
  id: string;
  name: string;
  market: string;
  category: string;
  description: string;
  avatarEmoji: string;
  quickStats: {
    revenue: string;
    consistency: string;
    primaryPayment: string;
  };
}

export const PRESET_SMES: PresetSme[] = [
  {
    id: "alaba_food",
    name: "Alaba Market Hot Food Canteen",
    market: "Alaba Market, Ojo, Lagos",
    category: "Food Retail & Hospitality",
    avatarEmoji: "🍲",
    description: "I run a small food business in Alaba market, I sell cooked food and make about ₦40,000 daily mostly through POS payments. I don't have formal records but I open my shop every day.",
    quickStats: {
      revenue: "₦40k Daily",
      consistency: "Daily Open",
      primaryPayment: "POS / Digital"
    }
  },
  {
    id: "balogun_tailor",
    name: "Balogun Bespoke Ankara Tailor",
    market: "Balogun Market, Lagos Island",
    category: "Fashion & Textile",
    avatarEmoji: "🧵",
    description: "I manage a growing bespoke fashion kiosk in Balogun market. I stitch traditional Ankara outfits. Most customers pay 50% upfront via bank transfer, and 50% upon delivery. I make around ₦20,000 daily during off-seasons and up to ₦60,000 daily in December. Power is unstable so I spend a lot on diesel.",
    quickStats: {
      revenue: "₦580k Monthly",
      consistency: "Highly Seasonal",
      primaryPayment: "Bank Transfer"
    }
  },
  {
    id: "computer_village",
    name: "Ikeja Screen Repair & Parts Depot",
    market: "Computer Village, Ikeja, Lagos",
    category: "Vocational & Consumer Tech",
    avatarEmoji: "📱",
    description: "I repair smartphones and sell replacement screens at a major plaza in Computer Village. I have been in business for 4 years. On average, I diagnostic and repair 8-15 devices daily, averaging ₦25,000 raw receipts. I use my smartphone as a catalog on WhatsApp Business to catalog stock and track order logs.",
    quickStats: {
      revenue: "₦25k Daily Estimate",
      consistency: "Established Store",
      primaryPayment: "POS / WhatsApp"
    }
  }
];
