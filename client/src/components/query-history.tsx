import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface QueryWithResponse {
  id: string;
  text: string;
  language: string;
  createdAt: string;
  response?: {
    id: string;
    text: string;
    createdAt: string;
  };
}

export default function QueryHistory() {
  const { data: recentQueries, isLoading, error } = useQuery<QueryWithResponse[]>({
    queryKey: ["/api/queries/recent"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays}d ago`;
    } else if (diffHours > 0) {
      return `${diffHours}h ago`;
    } else {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return diffMinutes > 0 ? `${diffMinutes}m ago` : "Just now";
    }
  };

  if (error) {
    return (
      <div className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Questions</h2>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground">
              <i className="fas fa-exclamation-triangle text-2xl mb-2 block"></i>
              <p>Failed to load recent questions</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Recent Questions</h2>
        <Button variant="ghost" size="sm" data-testid="button-view-all">
          View all
        </Button>
      </div>
      
      <div className="space-y-3">
        {isLoading ? (
          // Loading skeleton
          <>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-3 w-12" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        ) : recentQueries && recentQueries.length > 0 ? (
          recentQueries.slice(0, 5).map((query) => (
            <Card 
              key={query.id} 
              className="hover:bg-muted transition-colors cursor-pointer"
              data-testid={`card-query-${query.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium line-clamp-1">
                      {query.text.length > 60 
                        ? query.text.substring(0, 60) + "..."
                        : query.text
                      }
                    </p>
                    {query.response && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {query.response.text.length > 80
                          ? query.response.text.substring(0, 80) + "..."
                          : query.response.text
                        }
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        query.language === "ml" || query.language === "malayalam"
                          ? "bg-accent/20 text-accent-foreground" 
                          : "bg-secondary text-secondary-foreground"
                      }`}>
                        {query.language === "ml" || query.language === "malayalam" ? "മലയാളം" : "English"}
                      </span>
                      {query.response && (
                        <i className="fas fa-check-circle text-xs text-green-500"></i>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground" data-testid={`text-time-${query.id}`}>
                    {formatTimeAgo(query.createdAt)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground">
                <i className="fas fa-history text-2xl mb-2 block"></i>
                <p>No recent questions yet</p>
                <p className="text-xs mt-1">Start asking agricultural questions to see them here</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
