# Veri Modeli

## Çalışan

Çalışan kayıtları [employees.json](../src/data/employees.json) dosyasında bir nesne dizisi olarak tutulur.

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | Pozitif tam sayı | Çalışanın dosya içindeki benzersiz kimliği. |
| `firstName` | Metin | Çalışanın adı. |
| `lastName` | Metin | Çalışanın soyadı. |
| `department` | Metin | Çalışanın departmanı. Örnek verilerde `Yazılım`, `Test` ve `Tasarım` kullanılır. |

```json
{
  "id": 1,
  "firstName": "Ekin",
  "lastName": "Kıvılcım",
  "department": "Yazılım"
}
```

## Görev

Görev kayıtları [tasks.json](../src/data/tasks.json) dosyasında bir nesne dizisi olarak tutulur.

| Alan | Tür | Açıklama |
| --- | --- | --- |
| `id` | Pozitif tam sayı | Görevin dosya içindeki benzersiz kimliği. |
| `title` | Metin | Görevin kısa başlığı. |
| `description` | Metin | Görevde yapılacak işin açıklaması. |
| `assigneeId` | Pozitif tam sayı | Görevin atandığı çalışanın `id` değeri. |
| `status` | Metin | `pending` (bekliyor), `in_progress` (devam ediyor) veya `completed` (tamamlandı). |
| `priority` | Metin | `low` (düşük), `medium` (orta) veya `high` (yüksek). |
| `assignedAt` | ISO 8601 metni | Görevin çalışana atandığı zaman. |
| `startedAt` | ISO 8601 metni veya `null` | Görev üzerinde çalışmaya başlandığı zaman. |
| `completedAt` | ISO 8601 metni veya `null` | Görevin tamamlandığı zaman. |
| `dueDate` | ISO 8601 metni veya `null` | Hedef teslim zamanı. Teslim tarihi belirlenmemişse `null` kullanılır. |

```json
{
  "id": 1,
  "title": "Parola sıfırlama akışını düzelt",
  "description": "Süresi dolmuş bağlantıların reddedilmesini ve yeni bağlantı istenebilmesini sağla.",
  "assigneeId": 1,
  "status": "completed",
  "priority": "high",
  "assignedAt": "2026-12-01T07:00:00Z",
  "startedAt": "2026-12-01T08:30:00Z",
  "completedAt": "2026-12-04T11:30:00Z",
  "dueDate": "2026-12-03T14:00:00Z"
}
```

## Çalışan ve görev ilişkisi

İlişki bire çoktur. Bir çalışan sıfır, bir veya birden fazla göreve atanabilir. Her görev tam olarak bir çalışana atanır ve `assigneeId` mevcut bir çalışan kaydını gösterir. Örnekteki `assigneeId` değeri `1`, Ekin Kıvılcım'ın çalışan kaydına karşılık gelir.

## Tarih kuralları

`assignedAt` her görevde doludur. Sunucu `assignedAt`, `startedAt` ve `completedAt` için UTC değerleri üretir. İstemci `dueDate` için `null`, `YYYY-MM-DD` veya saat dilimi içeren ISO 8601 tarih ve saat gönderebilir. Yalnızca gün verildiğinde teslim zamanı UTC gününün sonu olarak hesaplanır.

| Durum | `startedAt` | `completedAt` |
| --- | --- | --- |
| `pending` | `null` | `null` |
| `in_progress` | Dolu | `null` |
| `completed` | Dolu | Dolu |

- Başlama zamanı, atanma zamanına eşit veya ondan sonra olmalıdır.
- Tamamlanma zamanı, başlama zamanına eşit veya ondan sonra olmalıdır.
- Teslim zamanı belirtilmişse atanma zamanına eşit veya ondan sonra olmalıdır.
- Tamamlanma zamanı teslim zamanını aşabilir. Örnekteki görev teslim tarihinden sonra tamamlanmıştır.

## JSON ile saklama

JSON, bu eğitim projesindeki küçük veri kümelerini doğrudan okuyup incelemeyi kolaylaştırır. Bir veritabanı kurulumu gerektirmeden çalışan ve görev kayıtlarının ayrı dosyalarda saklanmasını sağlar.

## JSON veri yönetimi

[fileManager.js](../src/utils/fileManager.js), veri dosyalarının yollarını kendi konumuna göre belirler. `readTasks()` ve `readEmployees()` dosyaları UTF-8 olarak okur, `JSON.parse()` ile ayrıştırır ve içeriğin dizi olduğunu doğrular. Dosya okuma ve ayrıştırma hataları çağıran koda iletilir.

`writeTasks(tasks)`, görev dizisini iki boşluk girintili UTF-8 JSON olarak önce geçici bir dosyaya yazar. Yazma tamamlandığında geçici dosya `tasks.json` dosyasının yerini alır. Böylece kaydedilen görevler uygulama kapandıktan sonra da diskte kalır. Uygulama çalışan listesini görev atamasını doğrulamak için okur.

`getNextTaskId(tasks)` boş dizide `1`, diğer durumlarda en büyük mevcut ID'nin bir fazlasını döndürür. Aradaki boşluklar kullanılmaz. En büyük ID'ye sahip görev silinirse o ID ileride yeniden kullanılabilir. Uygulama tek sunucu süreciyle çalıştırılmalıdır. Birden çok süreç aynı dosyayı kullanırsa aynı ID'yi seçebilir veya birbirinin yazdığı görevleri değiştirebilir.
