# TASKFLOW

Görev ve Proje Yönetim Sistemi API

**Geliştirici** Oruç Altundağ

**Eğitim** Software Persona Yazılım - Backend Geliştirme

## Amaç ve kullanım senaryosu

TASKFLOW, bir yazılım ekibinin geliştirme, test ve tasarım görevlerini çalışanlara atamasını ve görevlerin durumunu bir REST API üzerinden takip etmesini sağlar. Örneğin ekip, dosya yükleme sınırlarının test edilmesi için bir görev açabilir, bir test çalışanı atayabilir ve işe başlandığında görevin durumunu güncelleyebilir.

## Teknolojiler ve veri saklama

Sunucu Node.js ve Express.js ile çalışır. Uygulama JavaScript ve CommonJS kullanır. Kayıtlar `employees.json` ve `tasks.json` dosyalarında tutulur. Örnek veri kümesinde beş kurgusal çalışan ve sekiz görev vardır. Her görev mevcut bir çalışana bağlanır. Görev değişiklikleri diske yazıldığı için sunucu yeniden başlatıldığında korunur.

## Temel özellikler

Görevler başlık, açıklama, çalışan, durum, öncelik ve isteğe bağlı teslim tarihi içerir. Sunucu kayıt kimliğini, atanma zamanını ve duruma bağlı başlama ile tamamlanma zamanlarını yönetir. Geçersiz girdiler açıklayıcı JSON hata yanıtıyla reddedilir.

| İşlem | Uç nokta | Başarılı yanıt |
| --- | --- | --- |
| Görev oluştur | `POST /tasks` | `201 Created` |
| Görevleri listele | `GET /tasks` | `200 OK` |
| Görevi getir | `GET /tasks/:id` | `200 OK` |
| Görevi güncelle | `PUT /tasks/:id` | `200 OK` |
| Görevi sil | `DELETE /tasks/:id` | `204 No Content` |

Logger middleware, HTTP isteklerinin UTC zaman damgasını, metodunu ve yolunu konsola kaydeder. Sorgu değerleri, istek gövdesi ve HTTP başlıkları kayda alınmaz.

## Test sonuçları

Postman yanıt görüntüleri beş temel işlemin beklenen HTTP kodlarını verdiğini gösterir. Test görevi `9` için güncelleme sonrasında durum `in_progress`, öncelik `high` oldu ve başlama zamanı üretildi. Silme sonrası sorgu `404`, boş başlıkla oluşturma denemesi `400` döndürdü. Logger görüntüsünde dokuz istek kaydı doğrulandı. Postman test scriptlerinin toplu sonucu ayrıca doğrulanmadı.

## Sonuç

Proje, görevlerin atanması ve yönetilmesi için beş REST uç noktasını, kalıcı JSON saklamayı ve istek günlüğünü bir araya getirir. Kurulum adımları, Postman koleksiyonu ve örnek veriler uygulamanın yeniden denenebilmesini sağlar.
