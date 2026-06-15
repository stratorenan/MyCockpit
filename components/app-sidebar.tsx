"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { ThemeSelector } from "@/components/theme-selector"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  House,
  CalendarDots,
  Kanban,
  GithubLogo,
  Gear,
  Sparkle,
} from "@phosphor-icons/react"

const navMain = [
  { title: "Dashboard", icon: House, href: "/" },
  { title: "Summary", icon: Sparkle, href: "/summary" },
  { title: "Meetings", icon: CalendarDots, href: "/meetings" },
  { title: "Work Items", icon: Kanban, href: "/workitems" },
  { title: "GitHub", icon: GithubLogo, href: "/github" },
]

export function AppSidebar() {
  const pathname = usePathname()
  const reduce = useReducedMotion()

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Kanban className="size-4" weight="bold" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">MyCockpit</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Personal workspace
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.map((item) => {
                const isActive = pathname === item.href

                return (
                  <SidebarMenuItem key={item.title}>
                    {isActive ? (
                      reduce ? (
                        <span className="absolute left-0 top-1.5 bottom-1.5 z-10 w-[2px] rounded-full bg-primary" />
                      ) : (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute left-0 top-1.5 bottom-1.5 z-10 w-[2px] rounded-full bg-primary"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )
                    ) : null}
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className="transition-[transform,background-color,color] duration-200 hover:translate-x-0.5"
                    >
                      <Link href={item.href}>
                        <item.icon className="size-4 transition-transform duration-200 group-hover/menu-item:scale-110" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">
            Data Sources
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <Popover>
                  <PopoverTrigger asChild>
                    <SidebarMenuButton tooltip="ADO: IdentityDivision">
                      <div className="live-dot size-2 rounded-full bg-chart-2 text-chart-2" />
                      <span className="text-xs">IdentityDivision</span>
                    </SidebarMenuButton>
                  </PopoverTrigger>
                  <PopoverContent side="right" className="w-72 text-sm">
                    <div className="space-y-2">
                      <p className="font-semibold">Azure DevOps — IdentityDivision</p>
                      <p className="text-xs text-muted-foreground">
                        Feeds <code className="rounded bg-muted px-1 font-mono text-[10px]">data/ado.json</code> with your assigned work items, pull requests, and pipeline runs from the Engineering project.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Data is fetched via the <strong>ADO MCP</strong> tools when you run the <code className="rounded bg-muted px-1 font-mono text-[10px]">plan-my-day</code> skill.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Popover>
                  <PopoverTrigger asChild>
                    <SidebarMenuButton tooltip="Work IQ: M365">
                      <div className="live-dot size-2 rounded-full bg-chart-1 text-chart-1" />
                      <span className="text-xs">Work IQ</span>
                    </SidebarMenuButton>
                  </PopoverTrigger>
                  <PopoverContent side="right" className="w-72 text-sm">
                    <div className="space-y-2">
                      <p className="font-semibold">Work IQ — Microsoft 365</p>
                      <p className="text-xs text-muted-foreground">
                        Feeds <code className="rounded bg-muted px-1 font-mono text-[10px]">data/workiq.json</code> with your calendar meetings and inbox emails from Outlook.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Data is fetched via the <strong>Work IQ MCP</strong> (M365 Copilot) when you run the <code className="rounded bg-muted px-1 font-mono text-[10px]">plan-my-day</code> skill.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Popover>
                  <PopoverTrigger asChild>
                    <SidebarMenuButton tooltip="GitHub">
                      <div className="live-dot size-2 rounded-full bg-chart-4 text-chart-4" />
                      <span className="text-xs">GitHub</span>
                    </SidebarMenuButton>
                  </PopoverTrigger>
                  <PopoverContent side="right" className="w-72 text-sm">
                    <div className="space-y-2">
                      <p className="font-semibold">GitHub — EMU Account</p>
                      <p className="text-xs text-muted-foreground">
                        Feeds <code className="rounded bg-muted px-1 font-mono text-[10px]">data/github.json</code> with your open pull requests, failing workflow runs, and recent commits.
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Data is fetched via the <strong>GitHub MCP</strong> when you run the <code className="rounded bg-muted px-1 font-mono text-[10px]">plan-my-day</code> skill.
                      </p>
                    </div>
                  </PopoverContent>
                </Popover>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <ThemeSelector />
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings">
              <Gear className="size-4" />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
