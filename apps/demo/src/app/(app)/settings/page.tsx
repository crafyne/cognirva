"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { useTheme, type ThemeMode } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/Button";
import { Switch, TextField } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { Tabs, TabPanel, type TabItem } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/types";

const PROFILE_KEY = "cognirva.profile.v1";
const NOTIFICATIONS_KEY = "cognirva.notifications.v1";

const localeOptions: Array<{ value: Locale; label: string; description: string }> = [
  { value: "id", label: "Bahasa Indonesia", description: "Indonesia" },
  { value: "en", label: "English", description: "English" },
  { value: "zh-TW", label: "繁體中文", description: "Traditional Chinese" },
];

export default function SettingsPage() {
  const { t } = useLocale();
  const { locale, setLocale } = useLocale();
  const { role } = useRole();
  const { mode, setMode, reducedTransparency, setReducedTransparency, reducedMotion, setReducedMotion } = useTheme();
  const { toast } = useToast();

  const [tab, setTab] = useState("profile");
  const [name, setName] = useState("Demo Owner");
  const [email, setEmail] = useState("owner@demo.cognirva.test");
  const [notifications, setNotifications] = useState({ updates: true, security: true, digest: false });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const profile = window.localStorage.getItem(PROFILE_KEY);
      if (profile) {
        const parsed = JSON.parse(profile) as { name?: string; email?: string };
        if (parsed.name) setName(parsed.name);
        if (parsed.email) setEmail(parsed.email);
      }
      const stored = window.localStorage.getItem(NOTIFICATIONS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as typeof notifications;
        setNotifications((current) => ({ ...current, ...parsed }));
      }
    } catch {
      // Defaults are fine.
    }
    setHydrated(true);
  }, []);

  const tabs: TabItem[] = [
    { value: "profile", label: t("settings.profile") },
    { value: "appearance", label: t("settings.appearance") },
    { value: "language", label: t("settings.language") },
    { value: "accessibility", label: t("settings.accessibility") },
    { value: "notifications", label: t("settings.notifications") },
  ];

  function saveProfile() {
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ name, email }));
    } catch {
      // Ignore storage failures.
    }
    toast({ title: t("settings.profileSaved"), tone: "success" });
  }

  function saveNotifications() {
    try {
      window.localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    } catch {
      // Ignore storage failures.
    }
    toast({ title: t("settings.changesSaved"), tone: "success" });
  }

  return (
    <PageContainer>
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />

      <div className="mt-4">
        <Tabs items={tabs} value={tab} onChange={setTab} label={t("settings.title")} />
      </div>

      <div className="mt-4 max-w-2xl">
        <TabPanel id="profile" active={tab === "profile"}>
          <div className="rounded-panel border border-line bg-surface p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label={t("settings.displayName")} value={name} onChange={(event) => setName(event.target.value)} />
              <TextField label={t("settings.email")} type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div className="mt-4">
              <p className="text-[13px] font-medium">{t("settings.role")}</p>
              <p className="mt-1 text-sm text-muted">{t(`role.${role}`)}</p>
            </div>
            <Button variant="primary" className="mt-5" onClick={saveProfile} disabled={!hydrated}>
              {t("settings.saveProfile")}
            </Button>
            <p className="mt-3 text-[11px] leading-relaxed text-subtle">{t("settings.demoNote")}</p>
          </div>
        </TabPanel>

        <TabPanel id="appearance" active={tab === "appearance"}>
          <div className="rounded-panel border border-line bg-surface p-5">
            <fieldset>
              <legend className="text-[13px] font-medium">{t("settings.theme")}</legend>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">{t("settings.themeHint")}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {(["light", "dark", "system"] as ThemeMode[]).map((value) => (
                  <label
                    key={value}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
                      mode === value ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong",
                    )}
                  >
                    <input
                      type="radio"
                      name="theme"
                      value={value}
                      checked={mode === value}
                      onChange={() => setMode(value)}
                      className="size-4 accent-[var(--accent)]"
                    />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium">{t(`theme.${value}`)}</span>
                      <span className="mt-1 flex gap-1" aria-hidden="true">
                        <span className={cn("h-3 w-5 rounded-sm border border-line", value === "dark" ? "bg-[#101114]" : "bg-[#f5f5f7]")} />
                        <span className={cn("h-3 w-5 rounded-sm border border-line", value === "dark" ? "bg-[#292c35]" : "bg-white")} />
                        <span className="h-3 w-5 rounded-sm bg-accent" />
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 divide-y divide-[var(--line)] border-t border-line pt-2">
              <Switch
                checked={reducedTransparency}
                onChange={setReducedTransparency}
                label={t("settings.transparency")}
                description={t("settings.transparencyHint")}
              />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-subtle">{t("settings.demoNote")}</p>
          </div>
        </TabPanel>

        <TabPanel id="language" active={tab === "language"}>
          <div className="rounded-panel border border-line bg-surface p-5">
            <fieldset>
              <legend className="text-[13px] font-medium">{t("settings.language")}</legend>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">{t("settings.languageHint")}</p>
              <div className="mt-3 grid gap-2">
                {localeOptions.map((option) => (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
                      locale === option.value ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong",
                    )}
                  >
                    <input
                      type="radio"
                      name="locale"
                      value={option.value}
                      checked={locale === option.value}
                      onChange={() => setLocale(option.value)}
                      className="size-4 accent-[var(--accent)]"
                    />
                    <span>
                      <span className="block text-[13px] font-medium">{option.label}</span>
                      <span className="block text-[11px] text-muted">{option.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </TabPanel>

        <TabPanel id="accessibility" active={tab === "accessibility"}>
          <div className="rounded-panel border border-line bg-surface p-5">
            <div className="divide-y divide-[var(--line)]">
              <Switch
                checked={reducedMotion}
                onChange={setReducedMotion}
                label={t("settings.motion")}
                description={t("settings.motionHint")}
              />
              <Switch
                checked={reducedTransparency}
                onChange={setReducedTransparency}
                label={t("settings.transparency")}
                description={t("settings.transparencyHint")}
              />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-subtle">{t("settings.demoNote")}</p>
          </div>
        </TabPanel>

        <TabPanel id="notifications" active={tab === "notifications"}>
          <div className="rounded-panel border border-line bg-surface p-5">
            <div className="divide-y divide-[var(--line)]">
              <Switch
                checked={notifications.updates}
                onChange={(value) => setNotifications((current) => ({ ...current, updates: value }))}
                label={t("settings.productUpdates")}
              />
              <Switch
                checked={notifications.security}
                onChange={(value) => setNotifications((current) => ({ ...current, security: value }))}
                label={t("settings.securityAlerts")}
              />
              <Switch
                checked={notifications.digest}
                onChange={(value) => setNotifications((current) => ({ ...current, digest: value }))}
                label={t("settings.weeklyDigest")}
              />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">{t("settings.notificationsHint")}</p>
            <Button variant="primary" className="mt-4" onClick={saveNotifications}>
              {t("common.save")}
            </Button>
          </div>
        </TabPanel>
      </div>
    </PageContainer>
  );
}
