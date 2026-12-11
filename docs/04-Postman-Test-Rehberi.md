# TASKFLOW Postman Test Rehberi

## Sunucuyu başlatın ve koleksiyonu içe aktarın

1. PowerShell'de proje klasörünü açın. Bağımlılıklar henüz kurulu değilse `npm install` çalıştırın.
2. Test öncesi kayıtları karşılaştırabilmek için aynı terminalde şu komutla iki JSON dosyasının özetini kaydedin.

   ```powershell
   $taskflowDataFiles = 'src/data/employees.json', 'src/data/tasks.json'
   $taskflowBefore = Get-FileHash -LiteralPath $taskflowDataFiles
   ```

3. `npm start` çalıştırın. Terminalde `http://localhost:3000` adresini görünce Postman masaüstü uygulamasını açın.
4. Postman'da **Import** seçeneğini açın ve [TASKFLOW.postman_collection.json](../postman/TASKFLOW.postman_collection.json) dosyasını seçin. **Collections** altında **TASKFLOW — Backend API Testleri** koleksiyonunu açın. [Postman içe aktarma kılavuzu](https://learning.postman.com/docs/getting-started/importing-and-exporting/importing-data/).
5. Koleksiyonun **Variables** bölümünde `baseUrl` değerinin terminaldeki adresle aynı olduğunu kontrol edin. Farklı bir port kullanıyorsanız yalnızca `baseUrl` değerini değiştirin. `taskId` ilk istek başarılı olduğunda otomatik doldurulur.

## İstekleri çalıştırın ve ekran görüntülerini alın

Her isteği aşağıdaki sırayla açıp **Send** düğmesine basın. Yanıt alanında HTTP durum kodunu, **Test Results** bölümünde de ilgili kontrolün geçtiğini doğrulayın. Ekran görüntüsünde metot, URL ve durum kodu, yanıtın gövdesi varsa da **Body** bölümü görünsün. `{{taskId}}` kullanıldığında yanıt gövdesindeki kimliği veya değişkenin çözümlenen değerini de gösterebilirsiniz. Windows'ta `Win + Shift + S` ile gerekli alanı yakalayıp PNG olarak proje içindeki `screenshots/` klasörüne kaydedin.

| Adım | İstek | Beklenen durum | PNG dosya adı |
| --- | --- | --- | --- |
| 01 | `POST /tasks` | `201 Created` | `01-POST-Gorev-Ekleme.png` |
| 02 | `GET /tasks` | `200 OK` | `02-GET-Gorev-Listeleme.png` |
| 03 | `GET /tasks/{{taskId}}` | `200 OK` | `03-GET-Gorev-Detayi.png` |
| 04 | `PUT /tasks/{{taskId}}` | `200 OK` | `04-PUT-Gorev-Guncelleme.png` |
| 05 | `DELETE /tasks/{{taskId}}` | `204 No Content`, boş gövde | `05-DELETE-Gorev-Silme.png` |
| 06 | `GET /tasks/{{taskId}}` | `404 Not Found` | `06-GET-Gorev-Bulunamadi.png` |
| 07 | `POST /tasks` | `400 Bad Request` | `07-POST-Gecersiz-Veri.png` |

04 ve 05 öncesinde koleksiyon, hedef kaydın kendi oluşturduğu test görevi olduğunu ek bir `GET` isteğiyle kontrol eder. İlk istek başarısızsa veya hedef doğrulanamazsa değişiklik isteği atlanır. Bir hata olursa sıradaki adıma geçmeden önce Postman **Console** bölümündeki mesajı kontrol edin. 01 başarılı olduysa test görevini 05 ile temizleyebilmek için koleksiyon değişkenlerini koruyun.

## Logger kaydını alın ve testi bitirin

1. Sunucunun çalıştığı terminalde zaman damgası, HTTP metodu ve yolun yer aldığı satırları gösterin. Güncelleme ve silme öncesindeki doğrulama istekleri de `GET` olarak görünür. Terminal görüntüsünü `screenshots/08-Logger.png` olarak kaydedin.
2. 06 numaralı isteğin `404` verdiğini doğrulayın. Ardından tarayıcıdan `http://localhost:3000/tasks` adresini açın ve başlangıçtaki sekiz görevi kontrol edin.
3. Sunucunun çalıştığı terminalde `Ctrl + C` tuşlarına basın. Aynı terminalde aşağıdaki komutları çalıştırın. İlk komut çıktı vermiyorsa iki dosya da test öncesiyle aynı içeriğe sahiptir. İkinci komut 5 çalışan ve 8 görev göstermelidir.

   ```powershell
   Compare-Object $taskflowBefore (Get-FileHash -LiteralPath $taskflowDataFiles) -Property Path,Hash
   node -e "console.log('Çalışan:', require('./src/data/employees.json').length, 'Görev:', require('./src/data/tasks.json').length)"
   ```

## Teslim kanıtı

Projede yedi Postman yanıt görüntüsü ve bir Logger görüntüsü yer alır. Yanıt kodları ve süreler [README'deki sonuç tablosunda](../README.md#gerçek-postman-test-sonuçları) listelenir. Görüntüler HTTP yanıtlarını ve terminal kayıtlarını belgeler. Test scriptlerinin toplu sonuçlarını ayrıca belgelemek için **Test Results** görünümünü kaydedin.

Herkese açık paylaşım öncesinde Logger görüntüsünü yerel kullanıcı ve klasör yolu görünmeyecek biçimde kırpın. Zaman damgaları, metotlar ve istek yolları görüntüde kalsın. Postman Local Mode'un çalışma alanı YAML dosyaları yerel kullanım içindir. Paylaşım için proje klasöründeki Postman Collection v2.1 JSON dosyasını kullanın.
