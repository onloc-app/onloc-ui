import SettingTemplate from "./SettingTemplate"

export default class ToggleSettingTemplate extends SettingTemplate {
  defaultValue: string

  constructor(key: string, desc: string, defaultValue: string) {
    super(key, desc)
    this.defaultValue = defaultValue
  }
}
