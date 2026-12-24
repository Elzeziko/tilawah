package expo.modules.prayernotif

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONArray
import org.json.JSONObject

// الإشعار الدائم: العدّ التنازلي للصلاة القادمة، كيخدم والتطبيق مسدود
object PrayerLive {
  private const val PREFS = "prayer_live"
  private const val KEY = "list"
  private const val CHANNEL = "prayer_live"
  private const val ID = 7001

  // القائمة كتتحفظ ديما (للويدجت)، و live كيتحكم فالإشعار وحدو
  fun save(context: Context, json: String, live: Boolean) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
      .putString(KEY, json)
      .putBoolean("live", live)
      .apply()
    refresh(context)
  }

  private fun widgetIds(context: Context): IntArray =
    AppWidgetManager.getInstance(context).getAppWidgetIds(ComponentName(context, PrayerWidget::class.java))

  fun refresh(context: Context) {
    try {
      val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      val list = JSONArray(prefs.getString(KEY, null) ?: return)
      val live = prefs.getBoolean("live", true)
      val now = System.currentTimeMillis()
      var next: JSONObject? = null
      for (i in 0 until list.length()) {
        val item = list.getJSONObject(i)
        if (item.getLong("at") > now + 1000) {
          next = item
          break
        }
      }
      val ids = widgetIds(context)
      if (next == null) {
        NotificationManagerCompat.from(context).cancel(ID)
        return
      }
      if (live) show(context, next) else NotificationManagerCompat.from(context).cancel(ID)
      if (ids.isNotEmpty()) updateWidgets(context, ids, next, list)
      if (live || ids.isNotEmpty()) schedule(context, next.getLong("at"))
      else alarms(context).cancel(broadcast(context, 1))
    } catch (e: Exception) {
      android.util.Log.w("PrayerLive", "refresh failed", e)
    }
  }

  private fun openApp(context: Context): PendingIntent? =
    context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
      PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

  // كل ويدجت كيتكيف مع الحجم ديالو: صغير، متوسط، كبير (فيه الصلوات الخمس)
  private fun updateWidgets(context: Context, ids: IntArray, next: JSONObject, list: JSONArray) {
    val manager = AppWidgetManager.getInstance(context)
    val upcoming = (0 until list.length()).map { list.getJSONObject(it) }
      .filter { it.getLong("at") > System.currentTimeMillis() }.take(5)
    val cells = intArrayOf(R.id.widget_p1, R.id.widget_p2, R.id.widget_p3, R.id.widget_p4, R.id.widget_p5)
    for (id in ids) {
      val height = manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110)
      val views = RemoteViews(context.packageName, R.layout.prayer_widget)
      views.setViewVisibility(R.id.widget_title, if (height < 100) View.GONE else View.VISIBLE)
      views.setViewVisibility(R.id.widget_list, if (height < 170) View.GONE else View.VISIBLE)
      views.setTextViewText(R.id.widget_title, next.getString("title"))
      views.setTextViewText(R.id.widget_name, next.optString("name"))
      views.setTextViewText(R.id.widget_clock, next.optString("clock"))
      cells.forEachIndexed { i, cell ->
        val item = upcoming.getOrNull(i)
        views.setTextViewText(cell, if (item == null) "" else item.optString("name") + "\n" + item.optString("clock"))
      }
      val base = SystemClock.elapsedRealtime() + (next.getLong("at") - System.currentTimeMillis())
      views.setChronometerCountDown(R.id.widget_time_left, true)
      views.setChronometer(R.id.widget_time_left, base, "-%s", true)
      openApp(context)?.let { views.setOnClickPendingIntent(R.id.widget_root, it) }
      manager.updateAppWidget(id, views)
    }
  }

  fun pin(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false
    val manager = AppWidgetManager.getInstance(context)
    if (!manager.isRequestPinAppWidgetSupported) return false
    return manager.requestPinAppWidget(ComponentName(context, PrayerWidget::class.java), null, null)
  }

  private fun show(context: Context, next: JSONObject) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(CHANNEL, "العدّ التنازلي للصلاة", NotificationManager.IMPORTANCE_LOW)
      channel.setShowBadge(false)
      context.getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
    }
    val views = RemoteViews(context.packageName, R.layout.prayer_live)
    views.setTextViewText(R.id.prayer_title, next.getString("title"))
    views.setTextViewText(R.id.prayer_label, next.getString("label"))
    val base = SystemClock.elapsedRealtime() + (next.getLong("at") - System.currentTimeMillis())
    views.setChronometerCountDown(R.id.prayer_time_left, true)
    views.setChronometer(R.id.prayer_time_left, base, "-%s", true)

    val builder = NotificationCompat.Builder(context, CHANNEL)
      .setSmallIcon(R.drawable.ic_prayer)
      .setColor(0xFF1A6CF0.toInt())
      .setStyle(NotificationCompat.DecoratedCustomViewStyle())
      .setCustomContentView(views)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setShowWhen(false)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setDeleteIntent(broadcast(context, 2))

    openApp(context)?.let { builder.setContentIntent(it) }

    val manager = NotificationManagerCompat.from(context)
    if (manager.areNotificationsEnabled()) {
      try {
        manager.notify(ID, builder.build())
      } catch (e: SecurityException) {
        android.util.Log.w("PrayerLive", "no permission", e)
      }
    }
  }

  private fun alarms(context: Context) = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

  private fun broadcast(context: Context, code: Int): PendingIntent =
    PendingIntent.getBroadcast(
      context,
      code,
      Intent(context, PrayerReceiver::class.java),
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
    )

  private fun schedule(context: Context, at: Long) {
    val manager = alarms(context)
    val intent = broadcast(context, 1)
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || manager.canScheduleExactAlarms()) {
      manager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent)
    } else {
      manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent)
    }
  }
}
