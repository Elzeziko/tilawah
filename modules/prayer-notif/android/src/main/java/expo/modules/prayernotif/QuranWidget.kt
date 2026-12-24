package expo.modules.prayernotif

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews

object QuranLive {
  const val EXTRA = "quranAction"
  private const val PREFS = "quran_widget"

  fun save(context: Context, title: String, reciter: String, playing: Boolean) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
      .putString("title", title).putString("reciter", reciter).putBoolean("playing", playing).apply()
    refresh(context)
  }

  fun stopped(context: Context) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean("playing", false).apply()
    refresh(context)
  }

  private fun open(context: Context, action: String?, code: Int): PendingIntent? {
    val intent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: return null
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    if (action != null) intent.putExtra(EXTRA, action)
    return PendingIntent.getActivity(context, code, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
  }

  // أثناء التشغيل الأزرار كتخدم بلا ما يتحل التطبيق، وإلا كتحلو وتنفذ الأمر
  private fun button(context: Context, action: String, code: Int, playing: Boolean): PendingIntent? =
    if (playing) PendingIntent.getBroadcast(
      context, code, Intent(context, QuranReceiver::class.java).putExtra(EXTRA, action),
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
    ) else open(context, action, code)

  fun refresh(context: Context) {
    val manager = AppWidgetManager.getInstance(context)
    val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    val playing = prefs.getBoolean("playing", false)
    for (id in manager.getAppWidgetIds(ComponentName(context, QuranWidget::class.java))) {
      val options = manager.getAppWidgetOptions(id)
      val views = RemoteViews(context.packageName, R.layout.quran_widget)
      val short = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110) < 100
      val narrow = options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) < 180
      views.setTextViewText(R.id.quran_title, prefs.getString("title", "تلاوة"))
      views.setTextViewText(R.id.quran_reciter, prefs.getString("reciter", "اضغط للاستماع"))
      views.setViewVisibility(R.id.quran_reciter, if (short) View.GONE else View.VISIBLE)
      views.setViewVisibility(R.id.quran_prev, if (narrow) View.GONE else View.VISIBLE)
      views.setViewVisibility(R.id.quran_next, if (narrow) View.GONE else View.VISIBLE)
      views.setImageViewResource(R.id.quran_toggle, if (playing) R.drawable.ic_q_pause else R.drawable.ic_q_play)
      views.setOnClickPendingIntent(R.id.quran_root, open(context, null, 10))
      views.setOnClickPendingIntent(R.id.quran_toggle, button(context, "toggle", 11, playing))
      views.setOnClickPendingIntent(R.id.quran_next, button(context, "next", 12, playing))
      views.setOnClickPendingIntent(R.id.quran_prev, button(context, "prev", 13, playing))
      manager.updateAppWidget(id, views)
    }
  }

  fun pin(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false
    val manager = AppWidgetManager.getInstance(context)
    if (!manager.isRequestPinAppWidgetSupported) return false
    return manager.requestPinAppWidget(ComponentName(context, QuranWidget::class.java), null, null)
  }
}

class QuranWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
    QuranLive.refresh(context.applicationContext)
  }

  override fun onAppWidgetOptionsChanged(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
    QuranLive.refresh(context.applicationContext)
  }
}

class QuranReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val action = intent.getStringExtra(QuranLive.EXTRA) ?: return
    val module = PrayerNotifModule.instance
    // التطبيق ما بقاش خدام: نرجعو الأزرار باش تحل التطبيق فالضغطة الجاية
    if (module == null) QuranLive.stopped(context.applicationContext) else module.send(action)
  }
}
