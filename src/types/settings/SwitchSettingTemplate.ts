import SettingTemplate from "./SettingTemplate"

export default class SwitchSettingTemplate extends SettingTemplate {
  override defaultValue: boolean

  constructor(key: string, desc: string, defaultValue: boolean) {
    super(key, desc)
    this.defaultValue = defaultValue
  }
}
