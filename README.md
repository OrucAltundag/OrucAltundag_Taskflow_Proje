# TASKFLOW

## Proje hakkında

TASKFLOW, bir yazılım ekibinin görevleri çalışanlara atamasını, öncelik ve teslim tarihlerini belirlemesini ve ilerlemeyi izlemesini sağlayan bir REST API'dir.

## Kullanılan teknolojiler

Node.js, Express.js 5, JavaScript, CommonJS ve JSON.

## Sistem özellikleri

- Görev oluşturma, listeleme, görüntüleme, güncelleme ve silme.
- Mevcut çalışanlara görev atama, durum ve öncelik doğrulaması.
- Görev değişikliklerinin JSON dosyasına kaydedilmesi ve HTTP isteklerinin konsola yazılması.

## Klasör yapısı

```text
TASKFLOW/
├── src/
│   ├── controllers/   Görev işlemleri ve doğrulama
│   ├── routes/        HTTP yönlendirmeleri
│   ├── middleware/    İstek günlüğü
│   ├── utils/         JSON dosya yönetimi
│   ├── data/          Örnek çalışanlar ve görevler
│   └── app.js         Express uygulaması
├── docs/              Proje dokümanları
├── postman/           İçe aktarılabilir test koleksiyonu
├── screenshots/      Postman ve Logger kanıtları
├── server.js          Sunucu giriş noktası
├── package.json
└── package-lock.json
```

## Kurulum gereksinimleri

Node.js 18 veya üzeri ve npm gerekir. Postman masaüstü uygulaması, koleksiyonu çalıştırmak için kullanılır.

## Bağımlılıkların kurulması

Proje klasöründe aşağıdaki komutu çalıştırın.

```sh
npm install
```

## Sunucunun başlatılması

```sh
npm start
```

Varsayılan adres `http://localhost:3000` olup terminalde gösterilir. `GET /` isteği `200 OK` ve `{"message":"TASKFLOW API çalışıyor."}` yanıtını döndürür. Farklı bir port için PowerShell'de `npm start` öncesinde `$env:PORT = '3001'` çalıştırın. Sunucuyu `Ctrl + C` ile durdurun.

## API uç noktaları

| Metot | Yol | İşlem | Başarı kodu |
| --- | --- | --- | --- |
| `POST` | `/tasks` | Görev oluşturma | `201` |
| `GET` | `/tasks` | Görevleri listeleme | `200` |
| `GET` | `/tasks/:id` | Görev detayı | `200` |
| `PUT` | `/tasks/:id` | Görevi tam güncelleme | `200` |
| `DELETE` | `/tasks/:id` | Görevi silme | `204` |

## Görev istek örnekleri

`POST /tasks` isteğini `Content-Type: application/json` başlığıyla gönderin. `assigneeId` mevcut bir çalışanı göstermelidir. Eksik `status`, `priority` ve `dueDate` alanları sırasıyla `pending`, `medium` ve `null` olarak atanır.

```json
{
  "title": "Bildirim formunu kontrol et",
  "description": "Bildirim tercihlerini kaydetme akışını incele.",
  "assigneeId": 3
}
```

`PUT /tasks/:id` isteğinde URL'de oluşturma yanıtındaki görev kimliğini kullanın ve altı güncellenebilir alanı birlikte gönderin.

```json
{
  "title": "Bildirim formunu mobilde kontrol et",
  "description": "Dar ekranda tercihleri kaydet ve sonucu doğrula.",
  "assigneeId": 3,
  "status": "in_progress",
  "priority": "high",
  "dueDate": null
}
```

## Logger middleware

Logger, JSON ayrıştırma öncesinde UTC zaman damgası, HTTP metodu ve istek yolunu konsola yazar. Sorgu değerleri, istek gövdesi ve başlıklar kayda alınmaz.

```text
[2026-12-10T23:27:54.160Z] POST /tasks
```

## Postman koleksiyonu

Sunucuyu başlatın. Postman masaüstü uygulamasında **Import** seçeneğiyle [koleksiyon JSON dosyasını](postman/TASKFLOW.postman_collection.json) açın. `baseUrl` sunucu adresiyle eşleşmeli. `taskId` ilk istek başarılı olunca otomatik doldurulur. İstekleri 01-07 sırasıyla çalıştırın.

## Gerçek Postman test sonuçları

| İstek | HTTP kodu | Yanıt süresi | Kanıt |
| --- | --- | --- | --- |
| `POST /tasks` | `201` | 42 ms | [Görev oluşturma](screenshots/01-POST-Gorev-Ekleme.png) |
| `GET /tasks` | `200` | 4 ms | [Görev listesi](screenshots/02-GET-Gorev-Listeleme.png) |
| `GET /tasks/9` | `200` | 6 ms | [Görev detayı](screenshots/03-GET-Gorev-Detayi.png) |
| `PUT /tasks/9` | `200` | 8 ms | [Görev güncelleme](screenshots/04-PUT-Gorev-Guncelleme.png) |
| `DELETE /tasks/9` | `204` | 6 ms | [Görev silme](screenshots/05-DELETE-Gorev-Silme.png) |
| `GET /tasks/9` (silme sonrası) | `404` | 7 ms | [Görev bulunamadı](screenshots/06-GET-Gorev-Bulunamadi.png) |
| `POST /tasks` (boş başlık) | `400` | 4 ms | [Geçersiz veri](screenshots/07-POST-Gecersiz-Veri.png) |

Kodlar ve süreler tek bir Postman çalıştırmasındaki yanıt ekranlarından alınmıştır. Test scriptlerinin toplu geçiş sonucu ayrıca doğrulanmamıştır.

## Ekran görüntüleri

Yedi Postman yanıtı tablodan açılabilir. Zaman damgası, metot ve yol içeren dokuz kayıt ayrıca terminal görüntüsünde bulunur. [Logger terminal kaydı](screenshots/08-Logger.png).

## Proje dokümanları

- [Proje tanıtımı](docs/01-Proje-Tanitimi.md)
- [Proje tanıtımı (PDF)](docs/01-Proje-Tanitimi.pdf)
- [Veri modeli](docs/02-Veri-Modeli.md)
- [API tasarımı](docs/03-API-Tasarimi.md)
- [Postman test rehberi](docs/04-Postman-Test-Rehberi.md)

## Geliştirici

Oruç Altundağ · Software Persona Yazılım - Backend Geliştirme bitirme projesi.
