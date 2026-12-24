package expo.modules.prayernotif

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PrayerNotifModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PrayerNotif")

    Function("show") { json: String ->
      appContext.reactContext?.let { PrayerLive.save(it.applicationContext, json) }
      Unit
    }

    Function("hide") {
      appContext.reactContext?.let { PrayerLive.clear(it.applicationContext) }
      Unit
    }
  }
}
