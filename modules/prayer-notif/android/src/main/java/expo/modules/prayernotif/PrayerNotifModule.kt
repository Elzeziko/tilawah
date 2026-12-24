package expo.modules.prayernotif

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PrayerNotifModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PrayerNotif")

    Function("show") { json: String, live: Boolean ->
      appContext.reactContext?.let { PrayerLive.save(it.applicationContext, json, live) }
      Unit
    }

    Function("pin") {
      appContext.reactContext?.let { PrayerLive.pin(it.applicationContext) } ?: false
    }
  }
}
