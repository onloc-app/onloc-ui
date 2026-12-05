import SettingTemplate from "./SettingTemplate"

interface option {
  name: string
  value: string
}

export default class SelectSettingTemplate extends SettingTemplate {
  defaultValue: string
  options: option[]
  placeholder?: string

  constructor(
    key: string,
    desc: string,
    defaultValue: string,
    options: option[],
    placeholder?: string,
  ) {
    super(key, desc)
    this.defaultValue = defaultValue
    this.options = options
    this.placeholder = placeholder
  }
}
