package expo.modules.prayernotif

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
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

  fun save(context: Context, json: String) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, json).apply()
    refresh(context, json)
  }

  fun clear(context: Context) {
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove(KEY).apply()
    alarms(context).cancel(broadcast(context, 1))
    NotificationManagerCompat.from(context).cancel(ID)
  }

  fun refresh(context: Context, fresh: String? = null) {
    try {
      val json = fresh
        ?: context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
        ?: return
      val list = JSONArray(json)
      val now = System.currentTimeMillis()
      var next: JSONObject? = null
      for (i in 0 until list.length()) {
        val item = list.getJSONObject(i)
        if (item.getLong("at") > now + 1000) {
          next = item
          break
        }
      }
      if (next == null) {
        NotificationManagerCompat.from(context).cancel(ID)
        return
      }
      show(context, next)
      schedule(context, next.getLong("at"))
    } catch (e: Exception) {
      android.util.Log.w("PrayerLive", "refresh failed", e)
    }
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

    context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
      builder.setContentIntent(
        PendingIntent.getActivity(context, 0, it, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
      )
    }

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
