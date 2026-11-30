export default abstract class SettingTemplate {
  key: string
  desc: string
  abstract defaultValue: string | boolean | number

  constructor(key: string, desc: string) {
    this.key = key
    this.desc = desc
  }
}
