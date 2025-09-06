import { Button } from "@/components/ui/button";

interface QuickActionsProps {
  onActionClick: (query: string) => void;
}

const quickActions = [
  {
    icon: "fas fa-bug",
    title: "Pest Control",
    description: "Identify & treat crop pests",
    query: "I need help with pest control for my crops"
  },
  {
    icon: "fas fa-cloud-rain",
    title: "Weather Advice",
    description: "Planting & harvesting timing",
    query: "I need weather-based farming advice"
  },
  {
    icon: "fas fa-coins",
    title: "Market Prices",
    description: "Current crop prices",
    query: "What are the current market prices for crops?"
  },
  {
    icon: "fas fa-hand-holding-usd",
    title: "Subsidies",
    description: "Available government schemes",
    query: "What government subsidies are available for farmers?"
  }
];

export default function QuickActions({ onActionClick }: QuickActionsProps) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold mb-3">Quick Questions</h2>
      <div className="grid grid-cols-2 gap-3">
        {quickActions.map((action, index) => (
          <Button
            key={index}
            variant="outline"
            className="h-auto p-4 text-left justify-start"
            onClick={() => onActionClick(action.query)}
            data-testid={`button-quick-action-${index}`}
          >
            <div className="w-full">
              <i className={`${action.icon} text-primary text-lg mb-2 block`}></i>
              <p className="font-medium text-sm">{action.title}</p>
              <p className="text-xs text-muted-foreground">{action.description}</p>
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
}
