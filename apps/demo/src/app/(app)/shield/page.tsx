"use client";

import { useEffect, useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { auditEvents as seedAudit, members as seedMembers } from "@/lib/data/people";
import { can, ROLES } from "@/lib/permissions";
import type { MessageKey } from "@/lib/i18n";
import type { DemoState, Member, Role } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/utils";
import { useDocuments } from "@/components/knowledge/DocumentsProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SelectField, Switch, TextField } from "@/components/ui/Field";
import { DemoStateSelect, PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { AccessDenied, EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { Table, TBody, TD, TH, THead, TR, TableRegion } from "@/components/ui/Table";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";

type AccessLevel = "allowed" | "scoped" | "none";

const capabilityRows: Array<{ key: MessageKey; values: Record<Role, AccessLevel> }> = [
  { key: "shield.capOrg", values: { owner: "allowed", admin: "scoped", knowledge_manager: "none", member: "none", auditor: "none" } },
  { key: "shield.capUsers", values: { owner: "allowed", admin: "scoped", knowledge_manager: "none", member: "none", auditor: "none" } },
  { key: "shield.capModels", values: { owner: "allowed", admin: "scoped", knowledge_manager: "none", member: "none", auditor: "none" } },
  { key: "shield.capConnectors", values: { owner: "allowed", admin: "scoped", knowledge_manager: "scoped", member: "none", auditor: "none" } },
  { key: "shield.capKnowledge", values: { owner: "allowed", admin: "scoped", knowledge_manager: "scoped", member: "none", auditor: "none" } },
  { key: "shield.capAcl", values: { owner: "allowed", admin: "scoped", knowledge_manager: "scoped", member: "none", auditor: "none" } },
  { key: "shield.capAgents", values: { owner: "allowed", admin: "scoped", knowledge_manager: "scoped", member: "none", auditor: "none" } },
  { key: "shield.capChat", values: { owner: "allowed", admin: "allowed", knowledge_manager: "allowed", member: "allowed", auditor: "none" } },
  { key: "shield.capUsage", values: { owner: "allowed", admin: "scoped", knowledge_manager: "none", member: "scoped", auditor: "allowed" } },
  { key: "shield.capAudit", values: { owner: "allowed", admin: "allowed", knowledge_manager: "none", member: "none", auditor: "allowed" } },
  { key: "shield.capDelete", values: { owner: "scoped", admin: "none", knowledge_manager: "none", member: "none", auditor: "none" } },
];

const accessLabel: Record<AccessLevel, MessageKey> = {
  allowed: "shield.allowed",
  scoped: "shield.scoped",
  none: "shield.notAllowed",
};

export default function ShieldPage() {
  const { role } = useRole();
  const { docs } = useDocuments();
  const { t, locale } = useLocale();
  const { toast } = useToast();

  const [tab, setTab] = useState("members");
  const [members, setMembers] = useState<Member[]>(seedMembers);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("member");
  const [inviteError, setInviteError] = useState("");
  const [revokeTarget, setRevokeTarget] = useState<Member | null>(null);
  const [auditFilter, setAuditFilter] = useState("");
  const [preview, setPreview] = useState<DemoState["state"]>("ready");
  const [retention, setRetention] = useState({ chat: "90", audit: "365", backups: "30" });
  const [identity, setIdentity] = useState({ sso: true, mfa: true, scim: false });

  useEffect(() => {
    try {
      const storedRetention = window.localStorage.getItem("cognirva.retention.v1");
      if (storedRetention) {
        const parsed = JSON.parse(storedRetention) as typeof retention;
        setRetention((current) => ({ ...current, ...parsed }));
      }
      const storedIdentity = window.localStorage.getItem("cognirva.identity.v1");
      if (storedIdentity) {
        const parsed = JSON.parse(storedIdentity) as typeof identity;
        setIdentity((current) => ({ ...current, ...parsed }));
      }
    } catch {
      // Defaults are fine.
    }
  }, []);

  function saveRetention() {
    try {
      window.localStorage.setItem("cognirva.retention.v1", JSON.stringify(retention));
    } catch {
      // Ignore storage failures.
    }
    toast({ title: t("shield.retentionSaved"), tone: "success" });
  }

  function saveIdentity() {
    try {
      window.localStorage.setItem("cognirva.identity.v1", JSON.stringify(identity));
    } catch {
      // Ignore storage failures.
    }
    toast({ title: t("common.saved"), tone: "success" });
  }

  const allowed = can(role, "users") || can(role, "audit");
  const readOnly = role === "auditor";

  const groups = useMemo(() => {
    const names = Array.from(
      new Set([...members.flatMap((member) => member.groups), ...docs.flatMap((doc) => doc.aclGroups)]),
    ).sort();
    return names.map((name) => ({
      name,
      members: members.filter((member) => member.groups.includes(name)).length,
      documents: docs.filter((doc) => doc.aclGroups.includes(name)).length,
    }));
  }, [docs, members]);

  const filteredAudit = useMemo(() => {
    const term = auditFilter.trim().toLowerCase();
    if (!term) return seedAudit;
    return seedAudit.filter((event) =>
      `${event.actor} ${event.action} ${event.target} ${event.result}`.toLowerCase().includes(term),
    );
  }, [auditFilter]);

  if (!allowed) {
    return (
      <PageContainer>
        <AccessDenied
          title={t("errors.accessTitle")}
          body={t("shield.accessDenied")}
          action={{ href: "/workspace", label: t("nav.workspace") }}
        />
      </PageContainer>
    );
  }

  const tabs: TabItem[] = [
    { value: "members", label: t("shield.members"), count: members.length },
    { value: "roles", label: t("shield.roles") },
    { value: "groups", label: t("shield.groups"), count: groups.length },
    { value: "audit", label: t("shield.audit"), count: seedAudit.length },
    { value: "retention", label: t("shield.retention") },
    { value: "identity", label: t("shield.identity") },
  ];

  const memberState: DemoState["state"] = preview !== "ready" ? preview : members.length > 0 ? "ready" : "empty";

  function submitInvite() {
    const email = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError(t("shield.invalidEmail"));
      return;
    }
    if (members.some((member) => member.email.toLowerCase() === email)) {
      setInviteError(t("shield.inviteExists"));
      return;
    }
    const created: Member = {
      id: `mem-${Date.now()}`,
      name: email.split("@")[0],
      email,
      role: inviteRole,
      status: "invited",
      groups: [],
      lastActive: new Date().toISOString(),
    };
    setMembers((current) => [...current, created]);
    setInviteOpen(false);
    setInviteEmail("");
    setInviteError("");
    toast({ title: t("shield.invited"), tone: "success" });
  }

  return (
    <PageContainer>
      <PageHeader
        title={t("shield.title")}
        subtitle={t("shield.subtitle")}
        actions={
          <>
            {tab === "members" ? <DemoStateSelect value={preview} onChange={setPreview} /> : null}
            {!readOnly ? (
              <Button variant="primary" onClick={() => setInviteOpen(true)}>
                <UserPlus aria-hidden="true" className="size-4" />
                {t("shield.invite")}
              </Button>
            ) : (
              <Badge tone="warning">{t("shield.readOnly")}</Badge>
            )}
          </>
        }
      />

      <div className="mt-4">
        <Tabs items={tabs} value={tab} onChange={setTab} label={t("shield.title")} />
      </div>

      {tab === "members" ? (
        <div className="mt-4">
          {memberState === "loading" ? <LoadingState label={t("common.loading")} /> : null}
          {memberState === "error" ? (
            <ErrorState
              title={t("common.error")}
              body={t("activity.emptyBody")}
              retryLabel={t("common.retry")}
              onRetry={() => setPreview("ready")}
            />
          ) : null}
          {memberState === "empty" ? (
            <EmptyState title={t("common.empty")} body={t("shield.invite")} />
          ) : null}
          {memberState === "ready" ? (
            <TableRegion label={t("shield.members")}>
              <Table>
                <THead>
                  <TR>
                    <TH>{t("shield.member")}</TH>
                    <TH>{t("shield.role")}</TH>
                    <TH>{t("common.status")}</TH>
                    <TH>{t("shield.groups")}</TH>
                    <TH>{t("shield.lastActive")}</TH>
                    <TH>{t("common.actions")}</TH>
                  </TR>
                </THead>
                <TBody>
                  {members.map((member) => (
                    <TR key={member.id}>
                      <TD>
                        <p className="font-medium">{member.name}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-subtle">{member.email}</p>
                      </TD>
                      <TD>{t(`role.${member.role}`)}</TD>
                      <TD>
                        <StatusBadge status={member.status} label={t(`status.${member.status}`)} />
                      </TD>
                      <TD className="text-[12px] text-muted">{member.groups.join(", ") || "·"}</TD>
                      <TD className="whitespace-nowrap text-[12px] text-muted">{formatDate(member.lastActive, locale)}</TD>
                      <TD>
                        {readOnly ? (
                          <span className="text-[11px] text-subtle">{t("common.readOnly")}</span>
                        ) : member.status === "suspended" ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setMembers((current) =>
                                current.map((item) => (item.id === member.id ? { ...item, status: "active" } : item)),
                              );
                              toast({ title: t("common.saved"), tone: "success" });
                            }}
                          >
                            {t("shield.restore")}
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-danger hover:bg-danger-soft"
                            onClick={() => setRevokeTarget(member)}
                          >
                            {t("shield.revoke")}
                          </Button>
                        )}
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableRegion>
          ) : null}
          <p className="mt-2 text-[11px] leading-relaxed text-subtle">{t("shield.rolesNote")}</p>
        </div>
      ) : null}

      {tab === "roles" ? (
        <div className="mt-4">
          <p className="mb-3 text-[12px] text-muted">{t("shield.rolesNote")}</p>
          <TableRegion label={t("shield.rolesTitle")}>
            <Table>
              <THead>
                <TR>
                  <TH>{t("shield.roleCapability")}</TH>
                  {ROLES.map((value) => (
                    <TH key={value}>{t(`role.${value}`)}</TH>
                  ))}
                </TR>
              </THead>
              <TBody>
                {capabilityRows.map((row) => (
                  <TR key={row.key}>
                    <TD className="font-medium">{t(row.key)}</TD>
                    {ROLES.map((value) => {
                      const level = row.values[value];
                      return (
                        <TD key={value}>
                          <span
                            className={
                              level === "allowed"
                                ? "text-[12px] font-medium text-success"
                                : level === "scoped"
                                  ? "text-[12px] font-medium text-warning"
                                  : "text-[12px] text-subtle"
                            }
                          >
                            {t(accessLabel[level])}
                          </span>
                        </TD>
                      );
                    })}
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableRegion>
        </div>
      ) : null}

      {tab === "groups" ? (
        <div className="mt-4 divide-y divide-[var(--line)] rounded-panel border border-line bg-surface">
          {groups.map((group) => (
            <div key={group.name} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium">{group.name}</span>
                <span className="mt-0.5 block text-[11px] text-muted">
                  {group.members} {t("shield.members").toLowerCase()} · {group.documents} {t("knowledge.documents").toLowerCase()}
                </span>
              </span>
              <Badge tone={group.documents > 0 ? "warning" : "neutral"}>{t("knowledge.acl")}</Badge>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "audit" ? (
        <div className="mt-4">
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-[var(--control-border)] bg-surface px-3 focus-within:border-[var(--focus-ring)]">
            <label htmlFor="audit-filter" className="sr-only">
              {t("shield.auditFilter")}
            </label>
            <input
              id="audit-filter"
              value={auditFilter}
              onChange={(event) => setAuditFilter(event.target.value)}
              placeholder={t("shield.auditFilter")}
              className="min-h-10 w-full bg-transparent text-[16px] outline-none placeholder:text-muted sm:text-sm"
            />
          </div>
          {filteredAudit.length === 0 ? (
            <EmptyState title={t("search.noResultsTitle")} body={t("search.noResultsBody")} />
          ) : (
            <TableRegion label={t("shield.auditTitle")}>
              <Table>
                <THead>
                  <TR>
                    <TH>{t("shield.auditTime")}</TH>
                    <TH>{t("shield.auditActor")}</TH>
                    <TH>{t("shield.auditAction")}</TH>
                    <TH>{t("shield.auditTarget")}</TH>
                    <TH>{t("shield.auditResult")}</TH>
                  </TR>
                </THead>
                <TBody>
                  {filteredAudit.map((event) => (
                    <TR key={event.id}>
                      <TD className="whitespace-nowrap font-mono text-[11px] text-muted">
                        {formatDate(event.at, locale)} {formatTime(event.at, locale)}
                      </TD>
                      <TD>{event.actor}</TD>
                      <TD className="font-mono text-[11.5px]">{event.action}</TD>
                      <TD className="text-[12px] text-muted">{event.target}</TD>
                      <TD>
                        <Badge
                          tone={event.result === "allowed" ? "success" : event.result === "denied" ? "danger" : "warning"}
                        >
                          {t(`status.${event.result}`)}
                        </Badge>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableRegion>
          )}
        </div>
      ) : null}

      {tab === "retention" ? (
        <div className="mt-4 max-w-2xl rounded-panel border border-line bg-surface p-5">
          <h2 className="text-[13px] font-semibold">{t("shield.retentionTitle")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <TextField
              label={t("shield.retentionDays")}
              type="number"
              min={1}
              value={retention.chat}
              disabled={readOnly}
              onChange={(event) => setRetention((current) => ({ ...current, chat: event.target.value }))}
            />
            <TextField
              label={t("shield.retentionAudit")}
              type="number"
              min={1}
              value={retention.audit}
              disabled={readOnly}
              onChange={(event) => setRetention((current) => ({ ...current, audit: event.target.value }))}
            />
            <TextField
              label={t("shield.retentionBackups")}
              type="number"
              min={1}
              value={retention.backups}
              disabled={readOnly}
              onChange={(event) => setRetention((current) => ({ ...current, backups: event.target.value }))}
            />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">{t("shield.retentionNote")}</p>
          {!readOnly ? (
            <Button variant="primary" className="mt-4" onClick={saveRetention}>
              {t("shield.saveRetention")}
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "identity" ? (
        <div className="mt-4 max-w-2xl rounded-panel border border-line bg-surface p-5">
          <h2 className="text-[13px] font-semibold">{t("shield.identityTitle")}</h2>
          <div className="mt-2 divide-y divide-[var(--line)]">
            <Switch
              checked={identity.sso}
              onChange={(value) => setIdentity((current) => ({ ...current, sso: value }))}
              label={t("shield.sso")}
              disabled={readOnly}
            />
            <Switch
              checked={identity.mfa}
              onChange={(value) => setIdentity((current) => ({ ...current, mfa: value }))}
              label={t("shield.mfa")}
              disabled={readOnly}
            />
            <Switch
              checked={identity.scim}
              onChange={(value) => setIdentity((current) => ({ ...current, scim: value }))}
              label={t("shield.scim")}
              disabled={readOnly}
            />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">{t("shield.identityNote")}</p>
          {!readOnly ? (
            <Button variant="primary" className="mt-4" onClick={saveIdentity}>
              {t("common.save")}
            </Button>
          ) : null}
        </div>
      ) : null}

      <Dialog
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false);
          setInviteError("");
        }}
        title={t("shield.inviteTitle")}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setInviteOpen(false);
                setInviteError("");
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button variant="primary" onClick={submitInvite}>
              {t("shield.sendInvite")}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField
            label={t("shield.email")}
            type="email"
            required
            value={inviteEmail}
            error={inviteError}
            onChange={(event) => {
              setInviteEmail(event.target.value);
              setInviteError("");
            }}
          />
          <SelectField label={t("shield.role")} value={inviteRole} onChange={(event) => setInviteRole(event.target.value as Role)}>
            {ROLES.map((value) => (
              <option key={value} value={value}>
                {t(`role.${value}`)}
              </option>
            ))}
          </SelectField>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        title={t("shield.revokeTitle")}
        description={t("shield.revokeBody")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRevokeTarget(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (revokeTarget) {
                  setMembers((current) =>
                    current.map((member) =>
                      member.id === revokeTarget.id ? { ...member, status: "suspended" } : member,
                    ),
                  );
                  toast({ title: t("shield.revoked"), tone: "success" });
                }
                setRevokeTarget(null);
              }}
            >
              {t("shield.revoke")}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">{revokeTarget?.email}</p>
      </Dialog>
    </PageContainer>
  );
}
