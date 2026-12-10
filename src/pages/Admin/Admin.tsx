import { getSettings, getTiers, patchSetting, postSetting } from "@/api"
import { SettingList } from "@/components/common"
import { TierAccordionList, UsersTable } from "@/components/admin"
import type { Setting, Tier } from "@/types/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { useTranslation } from "react-i18next"
import classes from "./Admin.module.css"
import type SettingTemplate from "@/types/settings/SettingTemplate"
import SwitchSettingTemplate from "@/types/settings/SwitchSettingTemplate"
import SelectSettingTemplate from "@/types/settings/SelectSettingTemplate"
import { SettingsKey } from "@/types/enums"

export default function Admin() {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const { data: serverSettings = [], isLoading: isServerSettingsLoading } =
    useQuery<Setting[]>({
      queryKey: ["server_settings"],
      queryFn: getSettings,
    })

  const { data: tiers = [] } = useQuery<Tier[]>({
    queryKey: ["tiers"],
    queryFn: getTiers,
  })

  const postSettingMutation = useMutation({
    mutationFn: (newSetting: Partial<Setting>) => postSetting(newSetting),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["server_settings"] }),
  })

  const patchSettingMutation = useMutation({
    mutationFn: (updatedSetting: Partial<Setting>) =>
      patchSetting(updatedSetting),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["server_settings"] }),
  })

  const defaultTierOptions = useMemo(() => {
    const sortedTiers = [...tiers].sort(
      (a, b) => (a.order_rank ?? 0) - (b.order_rank ?? 0),
    )
    return sortedTiers.map((tier) => ({
      name: tier.name,
      value: tier.id.toString(),
    }))
  }, [tiers])

  const serverSettingTemplates: SettingTemplate[] = useMemo(() => {
    return [
      new SwitchSettingTemplate(
        SettingsKey.REGISTRATION,
        "admin.settings.registration.description",
        false,
      ),
      new SelectSettingTemplate(
        SettingsKey.DEFAULT_TIER,
        "admin.settings.default_tier.description",
        "",
        defaultTierOptions,
        "admin.settings.default_tier.placeholder",
      ),
    ]
  }, [defaultTierOptions])

  const handleSettingChange = useCallback(
    (key: string, value: string) => {
      const existing = serverSettings.find((s) => s.key === key)
      if (existing) {
        patchSettingMutation.mutate({ ...existing, value })
      } else {
        postSettingMutation.mutate({ key, value })
      }
    },
    [serverSettings, patchSettingMutation, postSettingMutation],
  )

  return (
    <div className={classes["container"]}>
      <div className={classes["container__inner"]}>
        <SettingList
          name={t("admin.settings.title")}
          settings={serverSettings}
          settingTemplates={serverSettingTemplates}
          isLoading={isServerSettingsLoading}
          onChange={handleSettingChange}
        />
        <TierAccordionList />
        <UsersTable />
      </div>
    </div>
  )
}
