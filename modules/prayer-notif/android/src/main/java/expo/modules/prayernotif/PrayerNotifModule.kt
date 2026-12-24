package expo.modules.prayernotif

import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PrayerNotifModule : Module() {
  companion object {
    var instance: PrayerNotifModule? = null
  }

  private val context: Context?
    get() = appContext.reactContext?.applicationContext

  fun send(action: String) {
    sendEvent("onQuranAction", mapOf("action" to action))
  }

  override fun definition() = ModuleDefinition {
    Name("PrayerNotif")
    Events("onQuranAction")

    OnCreate { instance = this@PrayerNotifModule }

    OnDestroy {
      instance = null
      context?.let { QuranLive.stopped(it) }
    }

    OnNewIntent { intent ->
      intent.getStringExtra(QuranLive.EXTRA)?.let {
        intent.removeExtra(QuranLive.EXTRA)
        send(it)
      }
    }

    Function("takeAction") {
      val intent = appContext.currentActivity?.intent
      val action = intent?.getStringExtra(QuranLive.EXTRA) ?: ""
      intent?.removeExtra(QuranLive.EXTRA)
      action
    }

    Function("show") { json: String, live: Boolean ->
      context?.let { PrayerLive.save(it, json, live) }
      Unit
    }

    Function("quran") { title: String, reciter: String, playing: Boolean ->
      context?.let { QuranLive.save(it, title, reciter, playing) }
      Unit
    }

    Function("pin") {
      context?.let { PrayerLive.pin(it) } ?: false
    }

    Function("pinQuran") {
      context?.let { QuranLive.pin(it) } ?: false
    }
  }
}
