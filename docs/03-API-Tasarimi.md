# API Tasarımı

Express uygulaması `GET /` isteğine `200 OK` ve API'nin çalıştığını belirten bir JSON mesajı döndürür. `/tasks` altındaki işlemler, görevleri `src/data/tasks.json` dosyasından okur veya bu dosyaya kaydeder.

| Yöntem | Yol | Başarılı yanıt |
| --- | --- | --- |
| POST | `/tasks` | `201 Created`, oluşturulan görev |
| GET | `/tasks` | `200 OK`, görev dizisi. Kayıt yoksa `[]`. |
| GET | `/tasks/:id` | `200 OK`, istenen görev |
| PUT | `/tasks/:id` | `200 OK`, güncellenen görev |
| DELETE | `/tasks/:id` | `204 No Content`, gövdesiz yanıt |

## İstek günlüğü ve hata yanıtları

Logger, JSON ayrıştırmadan önce her isteğin UTC zaman damgasını, HTTP metodunu ve `req.originalUrl` üzerinden alınan endpoint yolunu konsola yazar. Sorgu parametreleri, istek gövdesi ve HTTP başlıkları günlük kaydına alınmaz. Logger kaydın ardından `next()` ile isteği sıradaki middleware'e iletir.

```text
[2026-12-10T12:00:00.000Z] GET /tasks
```

Tanımlanmayan yollar ve bulunamayan görevler `404`, geçersiz kimlikler veya istek gövdeleri `400` ve beklenmeyen sunucu hataları `500` döndürür. Hata yanıtları `message` alanı içeren JSON nesneleridir. `500` mesajı dosya yolları veya hata yığını içermez.

## Görev veri modeli

`/tasks/:id` yollarındaki `id`, görevin benzersiz pozitif tam sayı kimliğidir. Görev kaydı `id`, `title`, `description`, `assigneeId`, `status`, `priority`, `assignedAt`, `startedAt`, `completedAt` ve `dueDate` alanlarını içerir.

`assigneeId` mevcut bir çalışanı gösterir. Geçerli durumlar `pending`, `in_progress` ve `completed`, geçerli öncelikler ise `low`, `medium` ve `high` değerleridir. Tarihler ISO 8601 biçimindedir. `startedAt`, `completedAt` ve `dueDate` alanlarının `null` olabileceği koşullar [veri modeli belgesinde](02-Veri-Modeli.md) açıklanır.

## Görev oluşturma ve güncelleme

JSON gövdesiyle gönderilen `POST` ve `PUT` isteklerinde `Content-Type: application/json` kullanın.

`POST /tasks` için boşluk dışı metin içeren `title` ve `description` ile mevcut bir çalışanın sayısal `assigneeId` değeri zorunludur. Gönderilmezse `status` için `pending`, `priority` için `medium` ve `dueDate` için `null` kullanılır. `PUT /tasks/:id` tam güncelleme yapar ve bu altı alanın tamamını ister.

`dueDate`, `null`, `YYYY-MM-DD` veya saat dilimi belirtilmiş bir ISO 8601 tarih ve saat değeri olabilir. Yalnızca gün belirtilirse son teslim zamanı UTC gününün sonu olarak değerlendirilir. Teslim zamanı, atanma zamanına eşit veya ondan sonra olmalıdır.

Sunucu `id`, `assignedAt`, `startedAt` ve `completedAt` alanlarını yönetir. İstemci bu alanları veya tanımsız alanları gönderirse istek `400` ile reddedilir. Güncellemede `id` ve `assignedAt` korunur. Görev `pending` durumuna döndüğünde başlama ve tamamlanma zamanları temizlenir. `in_progress` durumunda mevcut başlama zamanı korunur veya yeni başlama zamanı oluşturulur ve tamamlanma zamanı temizlenir. `completed` durumunda eksik başlama ve tamamlanma zamanları sunucu tarafından doldurulur.
