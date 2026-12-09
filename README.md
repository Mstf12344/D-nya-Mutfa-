# Dünya Mutfağı

Mustafa Çakmak – Mesleki Çözümleme I dönem projesi olarak başladı, artık bağımsız bir site.

10 ülkenin mutfağından hikâyeli tarifler sunan bir tarif sitesi. Site tek bir HTML dosyasından oluşur (`index.html`); kurulum veya derleme gerektirmez.

## Özellikler
- 32 özel tarif: malzemeler, adım adım yapılış, hikâye, "Nerede yenir?", diyet ve alerji bilgisi
- Wikibooks tarifleri: Wikibooks Cookbook'taki yaklaşık 1.900 dünya mutfağı tarifi sitenin listesine eklenir (alerji ve diyet bilgisi otomatik çıkarılır, kaynak ve lisans her tarifte gösterilir)
- Pişirme modu, zamanlayıcı, sesli okuma
- Şef: soru-cevap ve sesli sohbet asistanı (15 dilde ses)
- İki aşamalı yemek çarkı, arama önerileri, "Elimde ne var?"
- Hesap sistemi: kullanıcı adıyla (bu tarayıcıda) ya da e-postayla (Supabase; favoriler, notlar ve ayarlar her cihazda eşitlenir), favoriler, notlar, rozetler
- 19 tema, Türkçe/İngilizce

## Dosyalar
- `index.html` – sitenin güncel sürümü (Vercel bu dosyayı yayınlar)
- `dunya-mutfagi MUSTAFA ÇAKMAK 3 HAFTA.html`, `dunya-mutfagi MUSTAFA ÇAKMAK 4 HAFTA.html` – haftalık teslim sürümleri
- `4. Hafta Rapor/` – 4. hafta laboratuvar raporu (PDF, Word) ve ER diyagramı
- `5. Hafta Rapor/` – 5. hafta veri tabanı raporu (PDF, Word)
- `veritabani/` – SQLite veritabanı: şema, kurulum betiği (`node seed.js`), örnek sorgular ve hazır `dunya_mutfagi.db`

## Yayına alma (Vercel)
Depo Vercel'deki **dunya-mutfagi** projesine bağlıdır; `main` dalına yapılan her gönderim siteyi otomatik günceller: https://dunya-mutfagi.vercel.app
Site derleme gerektirmez; Vercel `index.html` dosyasını olduğu gibi yayınlar.

## E-postayla giriş (Supabase)
E-posta hesapları [Supabase Auth](https://supabase.com/docs/guides/auth) ile tutulur (proje: `dunya-mutfagi`, bölge eu-central-1). Her kullanıcının site verileri `profil_verisi` tablosunda tek satır JSON olarak saklanır; RLS kuralları sayesinde herkes yalnızca kendi satırını okuyup yazabilir. `index.html`'deki `SUPA_KEY` herkese açık "anon" anahtarıdır. Kayıt, `kayit` adlı Edge Function ile yapılır: hesap doğrulama e-postası beklemeden açılır (Supabase'in ücretsiz e-posta servisi yalnızca proje ekibine mail gönderdiği için). Google ile giriş için Supabase'de Google sağlayıcısı açılıp `SUPA_GOOGLE` true yapılmalıdır.

### Hoş geldin e-postası
Yeni bir hesap açıldığında (e-posta ya da Google) `auth.users` üzerindeki tetikleyici `hosgeldin` Edge Function'ını çağırır; fonksiyon kişiye Gmail üzerinden bir kez "hoş geldin" e-postası gönderir. Çalışması için Supabase'de **Edge Functions → Secrets** altında `GMAIL_USER` (gönderen Gmail adresi) ve `GMAIL_APP_PASSWORD` (Google hesabından alınan uygulama şifresi) tanımlı olmalıdır. Kod ve veritabanı değişiklikleri `supabase/` klasöründedir.

## Wikibooks tarifleri
Tarifler `index.html` içindeki `WB_DATA` alanına gömülüdür; site internetten tarif çekmez (yalnızca fotoğraflar Wikimedia Commons'tan yüklenir).

- `tools/wikibooks/cek.js` – Wikibooks API'sinden "Recipes by origin" kategorisindeki tarifleri, malzemeleri, adımları ve fotoğraf lisanslarını çeker (`tools/wikibooks/out/wikibooks_ham.json`).
- `tools/wikibooks/donustur.js` – ham veriyi sitenin biçimine çevirir ve `index.html` içine gömer.
- GitHub'da **Actions → "Wikibooks tariflerini güncelle" → Run workflow** ile ikisi birlikte çalıştırılıp güncel tarifler depoya kaydedilir.

### Lisans
Tarif metinleri [Wikibooks Cookbook](https://en.wikibooks.org/wiki/Cookbook) yazarlarına aittir ve [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.tr) lisansıyla paylaşılır; sitede her tarifin "Hikâyesi" sekmesinde kaynak sayfasına bağlantı verilir. Fotoğraflar Wikimedia Commons'tandır ve her birinin yazarı ile lisansı tarifin yanında gösterilir. Sitenin kodu ve kendi 92 tarifi bu lisansın dışındadır; bu tariflerden 57 tanesinin fotoğrafı Wikimedia Commons'tandır ve yazarı ile lisansı tarifin "Hikâyesi" sekmesinde gösterilir.

## Arama motorları (SEO)
- `tarif/` klasörü her tarif için ayrı bir sayfa içerir (Google tarif kartı için schema.org `Recipe` verisiyle); `tarif/index.html` tüm tarifleri ülkelere göre listeler.
- `sitemap.xml` ve `robots.txt` arama motorlarına bu sayfaları gösterir.
- Sayfalar `tools/seo/uret.py` ile üretilir: siteyi yerelde açıp (`python3 -m http.server 8777`) betiği çalıştır. Yeni tarif eklendiğinde ya da alan adı değiştiğinde (betikteki `SITE`) yeniden çalıştırılmalıdır.
- `/?tarif=<anahtar>&dil=tr` bağlantısı tarifi uygulamada doğrudan açar.

## Hata kaydı
Sitede oluşan JavaScript hataları anonim olarak Supabase'deki `hata_kayitlari` tablosuna yazılır (bkz. `supabase/migrations/003_hata_kayitlari.sql`). Ziyaretçiler tabloyu okuyamaz; kayıtlar 90 gün sonra silinir. Kayıtları Supabase panelindeki Table Editor'den görebilirsin.

## Telefon performansı

- `veri/wb-ozet.js`: Wikibooks tariflerinin alerjen/diyet/süre/zorluk özeti önceden hesaplanır; açılışta 2000 tarifin metnini taramaya gerek kalmaz. `veri/veri.js` ya da `WB_EXTRA` değişince yeniden üret: `python3 tools/perf/wb_ozet.py` (depo kökünde `python3 -m http.server 8777` açıkken). Özette olmayan tarifler eskisi gibi tarayıcıda hesaplanır.
- Kartlarda küçük görseller kullanılır (telefonda 330 px, bilgisayarda 500 px); tarif sayfasının kapağı büyük kalır.
- Benzer tarif önerileri için gereken hesap, sayfa boştayken parça parça yapılır.
- Süs animasyonları ekran dışındayken ve telefonda kaydırırken durur; geniş ekrandaki yan menü telefonda kaydırma sırasında ölçüm yapmaz.

## Yorumlar, puanlar ve üye tarifleri

- Veritabanı: `supabase/migrations/004_yorum_ve_uye_tarifleri.sql` (`yorumlar`, `uye_tarifleri`, `tarif_puanlari` görünümü, `tarif-fotolari` deposu, `yoneticiler`). Güvenlik kuralları (RLS) veritabanındadır: üyeler yalnız kendi içeriğini görür/düzenler, onay durumunu değiştiremez; onaylı içerik herkese açıktır. Yorumlar ve tarifler onaysız hemen yayınlanır (`005`, `006` migration); yönetici Profil → Yönetim'den kaldırır, kaldırılan içerik düzenlenerek geri açılamaz. Günlük sınır: 20 yorum, 5 tarif.
- Site kodu: `js/topluluk.js`. Tarif sayfasında puan özeti ve yorumlar, kartlarda yıldız, ızgara altında "Tarif gönder", profilde "Gönderdiklerim", alt menüde "Tarif ekle" ve yöneticiye "Yönetim" paneli.
- Yönetici eklemek için Supabase SQL ekranında: `insert into public.yoneticiler(kullanici_id) values ('<auth.users id>');`
