import SettingTemplate from "./SettingTemplate"

interface option {
  name: string
  value: string
}

export default class SelectSettingTemplate extends SettingTemplate {
  defaultValue: string
  options: option[]

  constructor(
    key: string,
    desc: string,
    defaultValue: string,
    options: option[],
  ) {
    super(key, desc)
    this.defaultValue = defaultValue
    this.options = options
  }
}
