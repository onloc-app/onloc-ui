import SettingTemplate from "./SettingTemplate"

interface Option {
  name: string
  value: string
}

export default class ToggleSettingTemplate extends SettingTemplate {
  defaultValue: string
  options: Option[]

  constructor(
    key: string,
    desc: string,
    defaultValue: string,
    options: Option[],
  ) {
    super(key, desc)
    this.defaultValue = defaultValue
    this.options = options
  }
}
