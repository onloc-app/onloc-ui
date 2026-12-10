import { getPreferences, patchPreference, postPreference } from "@/api"
import { SettingList } from "@/components/common"
import { KeyList, SessionList } from "@/components/settings"
import { useAuthenticatedUser } from "@/hooks/useAuth"
import { MapProjection, PreferencesKey } from "@/types/enums"
import type { Preference, Setting } from "@/types/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import classes from "./Settings.module.css"
import type SettingTemplate from "@/types/settings/SettingTemplate"
import SwitchSettingTemplate from "@/types/settings/SwitchSettingTemplate"
import ToggleSettingTemplate from "@/types/settings/ToggleSettingTemplate"

const mapSettingTemplates: SettingTemplate[] = [
  new ToggleSettingTemplate(
    PreferencesKey.DEFAULT_PROJECTION,
    "settings.map.projection",
    MapProjection.MERCATOR,
    [
      { value: MapProjection.MERCATOR, name: "settings.map.mercator" },
      { value: MapProjection.GLOBE, name: "settings.map.globe" },
    ],
  ),
  new SwitchSettingTemplate(
    PreferencesKey.MAP_ANIMATIONS,
    "settings.map.animations",
    true,
  ),
  new SwitchSettingTemplate(
    PreferencesKey.CLUSTER_LOCATIONS,
    "settings.map.cluster_locations",
    false,
  ),
]

export default function Settings() {
  const user = useAuthenticatedUser()
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const { data: userPreferences = [], isLoading: isUserPreferencesLoading } =
    useQuery<Preference[]>({
      queryKey: ["user_preferences"],
      queryFn: getPreferences,
    })

  const patchPreferenceMutation = useMutation({
    mutationFn: (updatedPreference: Partial<Preference>) =>
      patchPreference(updatedPreference),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["user_preferences"] }),
  })

  const postPreferenceMutation = useMutation({
    mutationFn: (newPreference: Partial<Preference>) =>
      postPreference(newPreference),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["user_preferences"] }),
  })

  function handlePreferenceChange(setting: Pick<Setting, "id" | "key" | "value">) {
    if (setting.id !== -1n) {
      patchPreferenceMutation.mutate({
        id: setting.id,
        user_id: user.id,
        key: setting.key,
        value: setting.value,
      })
    } else {
      postPreferenceMutation.mutate({
        user_id: user.id,
        key: setting.key,
        value: setting.value,
      })
    }
  }

  return (
    <div className={classes["container"]}>
      <div className={classes["container__inner"]}>
        <SettingList
          name={t("settings.map.title")}
          settings={userPreferences}
          settingTemplates={mapSettingTemplates}
          isLoading={isUserPreferencesLoading}
          onChange={(setting) => {
            handlePreferenceChange(setting)
          }}
        />
        <SessionList />
        <KeyList />
      </div>
    </div>
  )
}
