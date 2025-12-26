import { useEffect, useState } from "react";
import { useFetcher, useNavigate, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { BACKEND_API_URL } from "../config.js";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  
  // Fetch timers from Express backend
  const { session } = await authenticate.admin(request);
  
  try {
    const response = await fetch(`${BACKEND_API_URL}/api/timers`, {
      headers: {
        'X-Shopify-Shop-Domain': session.shop,
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      return { timers: data.timers || [] };
    }
  } catch (error) {
    console.error('Error fetching timers:', error);
  }
  
  return { timers: [] };
};

export default function TimersDashboard() {
  const fetcher = useFetcher();
  const navigate = useNavigate();
  const shopify = useAppBridge();
  const { timers: initialTimers } = useLoaderData();
  const [timers, setTimers] = useState(initialTimers || []);

  useEffect(() => {
    if (fetcher.data?.timers) {
      setTimers(fetcher.data.timers);
    }
  }, [fetcher.data]);

  const refreshTimers = () => {
    fetcher.load(`/app/api/timers`);
  };

  const deleteTimer = async (id) => {
    if (!confirm("Are you sure you want to delete this timer?")) return;

    try {
      const response = await fetch(`/app/api/timers/${id}`, {
        method: 'DELETE',
        method: "DELETE",
      });
      if (response.ok) {
        shopify.toast.show("Timer deleted");
        refreshTimers();
      } else {
        shopify.toast.show("Failed to delete timer");
      }
    } catch (error) {
      console.error("Error deleting timer:", error);
      shopify.toast.show("Failed to delete timer");
    }
  };

  const getTimerStatus = (timer) => {
    if (!timer.isActive) return { label: "Inactive", variant: "subdued" };
    
    if (timer.type === "fixed") {
      const now = new Date();
      const startDate = timer.startDate ? new Date(timer.startDate) : null;
      const endDate = timer.endDate ? new Date(timer.endDate) : null;
      
      if (startDate && now < startDate) {
        return { label: "Scheduled", variant: "info" };
      }
      if (endDate && now > endDate) {
        return { label: "Expired", variant: "critical" };
      }
      if (endDate && (new Date(endDate) - now) < 3600000) { // Less than 1 hour
        return { label: "Expiring Soon", variant: "warning" };
      }
      return { label: "Active", variant: "success" };
    } else {
      return { label: "Active", variant: "success" };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };


  return (
    <s-page
      heading="Countdown Timers"
      primaryAction={
        <s-button onClick={() => navigate("/app/timers/new")}>
          Create Timer
        </s-button>
      }
    >
      <s-section heading="Your Timers">
        {timers.length === 0 ? (
          <s-box padding="base">
            <s-paragraph>
              No timers yet. Create your first countdown timer to get started.
            </s-paragraph>
            <s-button onClick={() => navigate("/app/timers/new")}>
              Create Timer
            </s-button>
          </s-box>
        ) : (
          <s-stack direction="block" gap="base">
            {timers.map((timer) => {
              const status = getTimerStatus(timer);
              return (
                <s-box
                  key={timer.id}
                  padding="base"
                  borderWidth="base"
                  borderRadius="base"
                >
                  <s-stack direction="block" gap="tight">
                    <s-stack direction="inline" gap="base" alignment="space-between">
                      <s-heading level={3}>{timer.name}</s-heading>
                      <s-badge tone={status.variant}>{status.label}</s-badge>
                    </s-stack>
                    
                    <s-stack direction="inline" gap="base">
                      <s-text emphasis="subdued">Type:</s-text>
                      <s-text>{timer.type === "fixed" ? "Fixed Timer" : "Evergreen Timer"}</s-text>
                    </s-stack>
                    
                    {timer.type === "fixed" && (
                      <>
                        <s-stack direction="inline" gap="base">
                          <s-text emphasis="subdued">Start:</s-text>
                          <s-text>{formatDate(timer.startDate)}</s-text>
                        </s-stack>
                        <s-stack direction="inline" gap="base">
                          <s-text emphasis="subdued">End:</s-text>
                          <s-text>{formatDate(timer.endDate)}</s-text>
                        </s-stack>
                      </>
                    )}
                    
                    {timer.type === "evergreen" && (
                      <s-stack direction="inline" gap="base">
                        <s-text emphasis="subdued">Duration:</s-text>
                        <s-text>{timer.duration} seconds</s-text>
                      </s-stack>
                    )}
                    
                    <s-stack direction="inline" gap="base">
                      <s-text emphasis="subdued">Target:</s-text>
                      <s-text>
                        {timer.targetType === "all"
                          ? "All Products"
                          : timer.targetType === "products"
                          ? `${JSON.parse(timer.productIds || "[]").length} Products`
                          : `${JSON.parse(timer.collectionIds || "[]").length} Collections`}
                      </s-text>
                    </s-stack>
                    
                    <s-stack direction="inline" gap="base">
                      <s-text emphasis="subdued">Impressions:</s-text>
                      <s-text>{timer.impressions || 0}</s-text>
                    </s-stack>
                    
                    <s-stack direction="inline" gap="tight">
                      <s-button
                        onClick={() => navigate(`/app/timers/${timer.id}/edit`)}
                        variant="secondary"
                      >
                        Edit
                      </s-button>
                      <s-button
                        onClick={() => deleteTimer(timer.id)}
                        variant="critical"
                      >
                        Delete
                      </s-button>
                    </s-stack>
                  </s-stack>
                </s-box>
              );
            })}
          </s-stack>
        )}
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
