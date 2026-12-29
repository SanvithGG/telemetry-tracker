import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ProjectStatusDot,
  projectStatusLabel,
} from "@/app/components/dashboard/shell/ProjectStatusDot";
import { TopNavAppSwitcher } from "@/app/components/dashboard/shell/TopNavAppSwitcher";
import { TopNavProjectSwitcher } from "@/app/components/dashboard/shell/TopNavProjectSwitcher";
import type { ProjectNavHealthStatus } from "@/lib/project-nav-summary-types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/overview",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/use-dashboard-navigation", () => ({
  useDashboardNavigation: () => ({
    push: vi.fn(),
    replaceSilent: vi.fn(),
    replaceAndRefresh: vi.fn(),
    runPending: vi.fn(),
    isPending: false,
  }),
  useDashboardNavLinkProps: (href: string) => ({ href, onClick: vi.fn() }),
}));

afterEach(cleanup);

describe("ProjectStatusDot accessibility", () => {
  it.each<[ProjectNavHealthStatus, string]>([
    ["operational", "Healthy"],
    ["degraded", "Elevated errors"],
    ["outage", "Critical error rate"],
    ["idle", "No recent telemetry"],
  ])("exposes %s status as an accessible image labeled %s", (status, label) => {
    render(<ProjectStatusDot status={status} />);
    const dot = screen.getByRole("img", { name: label });
    expect(dot.getAttribute("aria-hidden")).toBeNull();
    expect(dot.getAttribute("title")).toBe(label);
    expect(projectStatusLabel(status)).toBe(label);
  });

  it("exposes health status on TopNavAppSwitcher trigger and expanded rows", () => {
    render(
      <TopNavAppSwitcher
        apps={["web", "api"]}
        projectId="proj-1"
        appNavSummaries={{
          web: { app: "web", status: "operational", primaryEnvironment: "prod" },
          api: { app: "api", status: "degraded", primaryEnvironment: "prod" },
        }}
        projectNavSummaries={{
          "proj-1": {
            projectId: "proj-1",
            status: "degraded",
            primaryEnvironment: "prod",
          },
        }}
      />,
    );

    const trigger = screen.getByRole("button", {
      name: "App: All, Elevated errors",
    });
    fireEvent.click(trigger);

    expect(
      screen.getByRole("button", { name: /Elevated errors\s*All apps/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Healthy\s*web/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Elevated errors\s*api/i }),
    ).toBeTruthy();
  });

  it("exposes health status on TopNavProjectSwitcher trigger and expanded rows", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    render(
      <TopNavProjectSwitcher
        projects={[
          { id: "proj-1", name: "Checkout", slug: "checkout" },
          { id: "proj-2", name: "Billing", slug: "billing" },
        ]}
        currentOrganizationId="org-1"
        currentProjectId="proj-1"
        projectNavSummaries={{
          "proj-1": {
            projectId: "proj-1",
            status: "outage",
            primaryEnvironment: "prod",
          },
          "proj-2": {
            projectId: "proj-2",
            status: "operational",
            primaryEnvironment: "prod",
          },
        }}
      />,
    );

    const trigger = screen.getByRole("button", {
      name: "Project: Checkout, Critical error rate",
    });
    fireEvent.click(trigger);

    expect(
      screen.getByRole("button", { name: /Critical error rate\s*Checkout/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Healthy\s*Billing/i }),
    ).toBeTruthy();
  });
});
