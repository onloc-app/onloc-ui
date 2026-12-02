import { getPreferences, patchPreference, postPreference } from "@/api"
import { SettingList } from "@/components"
import { KeyList, SessionList } from "./components"
import { useAuth } from "@/hooks/useAuth"
import { MapProjection, PreferencesKey } from "@/types/enums"
import type { Preference, Setting } from "@/types/types"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import classes from "./Settings.module.css"
import type SettingTemplate from "@/types/settings/SettingTemplate"
import SelectSettingTemplate from "@/types/settings/SelectSettingTemplate"
import SwitchSettingTemplate from "@/types/settings/SwitchSettingTemplate"

export default function Settings() {
  const auth = useAuth()
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const mapSettingTemplates: SettingTemplate[] = [
    new SelectSettingTemplate(
      PreferencesKey.DEFAULT_PROJECTION,
      "pages.settings.projection",
      MapProjection.MERCATOR,
      [
        { value: MapProjection.MERCATOR, name: "pages.settings.mercator" },
        { value: MapProjection.GLOBE, name: "pages.settings.globe" },
      ],
    ),
    new SwitchSettingTemplate(
      PreferencesKey.MAP_ANIMATIONS,
      "pages.settings.map_animations",
      true,
    ),
    new SwitchSettingTemplate(
      PreferencesKey.CLUSTER_LOCATIONS,
      "pages.settings.cluster_locations",
      false,
    ),
  ]

  const { data: userPreferences = [], isLoading: isUserPreferencesLoading } =
    useQuery<Preference[]>({
      queryKey: ["user_preferences"],
      queryFn: getPreferences,
    })

  const patchPreferenceMutation = useMutation({
    mutationFn: (updatedPreference: Preference) =>
      patchPreference(updatedPreference),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["user_preferences"] }),
  })

  const postPreferenceMutation = useMutation({
    mutationFn: (newPreference: Preference) => postPreference(newPreference),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["user_preferences"] }),
  })

  function handlePreferenceChange(setting: Setting) {
    if (!auth?.user) return

    if (setting.id !== -1n) {
      patchPreferenceMutation.mutate({
        id: setting.id,
        user_id: auth.user.id,
        key: setting.key,
        value: setting.value,
      })
    } else {
      postPreferenceMutation.mutate({
        id: -1n,
        user_id: auth.user.id,
        key: setting.key,
        value: setting.value,
      })
    }
  }

  if (!auth) return
  if (!auth.user) return

  return (
    <div className={classes["container"]}>
      <div className={classes["container__inner"]}>
        <SettingList
          name={t("pages.settings.map")}
          settings={userPreferences}
          settingTemplates={mapSettingTemplates}
          isLoading={isUserPreferencesLoading}
          onChange={(setting: Setting) => {
            handlePreferenceChange(setting)
          }}
        />
        <SessionList />
        <KeyList />
      </div>
    </div>
  )
}
