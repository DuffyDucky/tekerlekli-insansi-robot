# Teknik denetim: montaj3d, arka sağ tahrik (index.html 22.12 19:01, md5 27ed7b20…)

Kritik bulgu yok. 7 önemli, 9 küçük. Sıra (braket, motor, teker) ve iki sığmama tuzağı doğru.

## Önemli
Ö1 Naylon somun elle fazla ilerliyor. etkilesim.js:16 (d0 10,2 → d1 1,4), metin.js:21, 23. Cıvata ucu plakadan 16−0,8−1,5−3 = 10,7 çıkar; naylon somun dibinden 3,6 (kendi modeli). Gerçekte elle ≈7 mm açıklıkta durur, kalan ≈10 tur aletle.
Ö2 "Sol arka aynadaki görüntü" motor için yanlış. metin.js:74. Motor aynalanamaz; mil sola dönünce kablo yuvası arkaya geçer. CAD dört motorda da yuvayı +z'de gösteriyor (arka sağ ve arka sol z −163).
Ö3 "Kaplini burk: kıpırdamıyor" yanıltır. metin.js:35, etkilesim.js:132. Gerçekte redüktörlü mil kaplinle birlikte dönebilir.
Ö4 "Kaplini dibe kadar indir … 1 mm kalır" kesin yazılmış. metin.js:32. Delik derinliği 14, taban_lib.py:168'de "tahmini"; bitiş listesinde (metin.js:75) yok.
Ö5 deney-5 sonrası M3×5'i sök denmiyor; motor delikte cıvatayla oturuyor. metin.js:28, durum.js motor-tak.
Ö6 Öbür yana yatırma uyarısı yok. metin.js:74. Takılı teker x 248,5'e çıkar, plaka 173.
Ö7 mantik.mjs metnin yönünü, set vidası / düz yüz ölçüsünü, M4 baş çapını ve iki durum kuralını sınamıyor: 11 yeni bozuktan 9'u kaçtı (bozuk.txt).

## Küçük
K1 Teker "serbest dönmeli" + ekranda savrulma (metin.js:40, etkilesim.js:125).
K2 Sıkılmış set vidası kaplinden ≈1,6 mm dışarıda (baglanti.js:56, dunya.js:101).
K3 Set vidası Ø3 çizili, alyan 2 mm; M3 set vidası 1,5 ister.
K4 Somun çevrilirken plaka kamera uçuşu boyunca (≈1,4 sn) saydam değil, köşe görüntüsü kapalı (ana.js:131).
K5 Eksik uyarılar: tel sıkışması, parmak, mile vurma, set vidasını önce geri alma; "iki kişi, takoz" yalnız Neden'de.
K6 kontrol-tel: tasarımdaki yol (Ø16 delik, x 80 z 36) söylenmiyor.
K7 "göbek" terimi teker cümlesinde yanlış açıklama açıyor (metin.js:36, 61).
K8 M3 cıvataları takılmadan kaplin, burkma denemesi ve teker yapılabiliyor (durum.js:63-66).
K9 Braket cıvatası için sökme işi yok, yalnız geri al.

Hesaplar: hesap.py. Bozmalar: bozuk.mjs, bozuk.txt. Tur: tur.txt. Görüntüler: a-*, b-*, c-*.
