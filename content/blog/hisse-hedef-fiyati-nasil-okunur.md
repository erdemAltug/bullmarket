---
title: 'Hisse hedef fiyatı nasıl okunur: Kurumsal Analiz ve Pozisyon Yönetimi Rehberi'
slug: hisse-hedef-fiyati-nasil-okunur
description: >-
  Hisse hedef fiyatı nasıl okunur? Analist raporlarını, getiri potansiyelini,
  iskonto modellerini ve risk/kazanç oranlarını nicel yöntemlerle yorumlayın.
date: '2026-11-20'
category: Temel Analiz
tags:
  - hedef fiyat
  - analist
  - konsensüs
  - BİST
readTime: 8
author: Bullsye Research Team
keywords:
  - hisse hedef fiyatı nasıl okunur
  - hedef fiyat hesaplama
  - analist hedef fiyatları
  - bist hedef fiyat
  - hisse değerleme modelleri
  - getiri potansiyeli formülü
  - hisse senedi iskonto oranı
publishedAt: '2026-11-20'
updatedAt: '2026-11-20'
readingMinutes: 8
toolCta:
  href: /targets
  label: Hedef Fiyatlar
  blurb: >-
    Makaledeki yöntemi canlı veriyle doğrulayın — skor, seviye ve alarm aynı
    terminalde.
faqs:
  - question: Hedef fiyat kaç aylık bir vadede gerçekleşmesi öngörülen seviyedir?
    answer: >-
      Kurumsal araştırma raporlarında yayımlanan hedef fiyatlar standart olarak
      12 aylık bir yatırım ufkunu (forward 12-month) temsil eder. Şirketin
      makroekonomik döngüsü veya finansal tablolarındaki olağanüstü sapmalar
      durumunda analistler bu vadeyi ara güncellemelerle revize edebilir.
  - question: Bir hissenin hedef fiyatına ulaşması kesin midir?
    answer: >-
      Hayır. Hedef fiyat, analistin İndirgenmiş Nakit Akımları (İNA) ve çarpan
      modellerinde kullandığı sübjektif varsayımların (WACC, terminal büyüme,
      FAVÖK marjı) bir türevidir; piyasa likiditesi, makro şoklar ve şirket içi
      operasyonel sapmalar nedeniyle kesin bir gerçekleşme taahhüdü taşımaz.
  - question: Konsensüs hedef fiyat ile tekil kurum hedefi arasındaki fark nedir?
    answer: >-
      Tekil hedef fiyat tek bir aracı kurumun modelleme çıktısıyken, konsensüs
      hedef fiyat hisseyi kapsayan tüm lisanslı analistlerin hedef fiyatlarının
      hacim veya medyan ağırlıklı ortalamasıdır. Konsensüs, tekil analist
      sapmalarını ve aşırı iyimser/kötümser uç değerleri filtreler.
  - question: Hedef fiyata yaklaşıldığında pozisyon kapatılmalı mıdır?
    answer: >-
      Cari fiyat analist konsensüs hedefine %3-5 bandında yaklaştığında veya
      aştığında, getiri potansiyeli asimetrisini kaybeder. Bu noktada yukarı
      yönlü yeni bir model revizyonu yoksa pozisyon realize edilmeli ya da sıkı
      bir takip eden stop (trailing stop) ile risk minimize edilmelidir.
canonical: 'https://bullsye.app/blog/hisse-hedef-fiyati-nasil-okunur'
pool: borsa
seedQuery: Hisse hedef fiyatı nasıl okunur
---
## 1. Hisse Hedef Fiyatı Nedir ve Mekaniği Nasıl Çalışır?

Hisse hedef fiyatı, aracı kurum analistlerinin İndirgenmiş Nakit Akımları (İNA) ve çarpan analizi modelleriyle hesapladığı, hissenin önümüzdeki 12 ayda ulaşması beklenen adil değeridir. Bu değer mutlak bir garanti değil; getiri potansiyeli, iskonto oranı, sermaye maliyeti ve piyasa risk primi varsayımlarına dayalı dinamik bir teorik projeksiyondur.

Finansal piyasalarda hedef fiyat mekanizması, şirketin geçmiş bilançolarının ötesine geçerek gelecekte üreteceği serbest nakit akımlarının (FCFF) bugüne indirgenmesi esasına dayanır. Analistler, şirketin gelir büyümesi, FAVÖK marjı, net borç dinamikleri ve işletme sermayesi ihtiyacını modelleyerek şirket değeri (Enterprise Value) ve nihai özkaynak değerine (Equity Value) ulaşır. Elde edilen toplam özkaynak değeri, tedavüldeki toplam pay sayısına bölünerek hisse başına teorik hedef fiyata varılır.

Bireysel yatırımcıların en sık yaptığı hata, hedef fiyatı gerçekleşmesi zorunlu bir vaat olarak görmektir. Oysa hedef fiyat, bir türev fonksiyondur. Makroekonomik faiz oranları, kur sepeti, enflasyon beklentileri veya sektörel regülasyonlar değiştiğinde modelin tüm katsayıları değişir. Bu nedenle hedef fiyat durağan bir etiket değil, piyasa koşullarıyla birlikte sürekli güncellenen bir değerleme çıpasıdır.

İcra tarafında hedef fiyatın anlam kazanması için piyasa fiyatı (spot) ile arasındaki makasın büyüklüğü ve yönü incelenmelidir. Aracı kurumlar, cari fiyat ile adil değer arasındaki farka göre hisseye "Endeks Üzeri Getiri" (Outperform), "Nötr / Endekse Paralel" (Market Perform) veya "Endeks Altı Getiri" (Underperform) tavsiyesi verir. Bu bağlamda hedef fiyat, yatırım kararı sürecinde sadece bir yön gösterici değil, risk/getiri asimetrisini ölçen kantitatif bir parametredir.

## 2. Hedef Fiyat Hesaplama Modelleri ve Matematiksel Formüller

Kurumsal araştırma departmanları hedef fiyatı tek bir sezgisel tahminle belirlemez. Değerlemede ağırlıklı olarak İndirgenmiş Nakit Akımları (İNA) ve benzer şirket çarpanları (F/K, FD/FAVÖK, PD/DD) harmanlanır. Çoğu kurum %60 İNA ve %40 Çarpan Analizi ağırlıklandırmasıyla nihai hibrit hedef fiyata ulaşır.

Analistlerin kullandığı temel teorik model, Ağırlıklı Ortalama Sermaye Maliyeti (WACC) ile iskonto edilen Serbest Nakit Akımı formülüdür:

$$\text{Firma Değeri (FD)} = \sum_{t=1}^{n} \frac{\text{FCFF}_t}{(1 + \text{WACC})^t} + \frac{\text{Terminal Değer}}{(1 + \text{WACC})^n}$$

Buradan hisse başına hedef fiyat şu formülle türetilir:

$$\text{Hedef Fiyat} = \frac{\text{Firma Değeri} - \text{Net Borç} - \text{Azınlık Payları}}{\text{Toplam Ödenmiş Sermaye (Lot Sayısı)}}$$

Yatırımcının bilmesi gereken en operasyonel metrik ise hedef fiyatın sunduğu net teorik getiri potansiyelidir:

$$\text{Getiri Potansiyeli (\%)} = \left( \frac{\text{Hedef Fiyat} - \text{Cari Fiyat}}{\text{Cari Fiyat}} \right) \times 100$$

Ayrıca birden fazla kurumun farklı varsayımlarını normalize etmek için konsensüs medyan hedef fiyat hesaplanır. $N$ adet aracı kurumun kapsama aldığı bir hissede, aşırı uç tahminlerin yarattığı gürültüyü engellemek adına medyan veya ağırlıklı ortalama hedef fiyat referans alınmalıdır:

$$\text{Konsensüs Hedef Fiyat} = \frac{1}{N} \sum_{i=1}^{N} \text{Hedef Fiyat}_i$$

Bu matematiksel kurgu, hedef fiyatın arkasındaki iskonto mantığını anlamanızı sağlar. Örneğin faizler yükseldiğinde WACC artar; formül gereği payda büyüdüğü için teorik firma değeri ve dolayısıyla hisse hedef fiyatı matematiksel olarak aşağı revize edilmek zorundadır.


💡 **İpucu:** Canlı skor için [fırsat masası](https://bullsye.app/firsatlar) · kurum hedefleri için [analist hedef fiyatları](https://bullsye.app/targets).

## 3. Piyasa Bağlamı: BİST Dinamikleri ve Enflasyonist Ortam

Türkiye pay piyasasında (BİST) hedef fiyat okumak, gelişmiş piyasalara (ör. S&P 500) kıyasla çok daha dikkatli bir analitik yaklaşım gerektirir. Yüksek enflasyonist ortamlarda nominal hedef fiyatlar hızla anlamsızlaşabilir. Bir hissenin 12 aylık hedef fiyatının %40 getiri potansiyeli sunması, risksiz faiz oranının ve yıllık enflasyonun %45-50 olduğu bir makro rejimde reel anlamda sermaye kaybı anlamına gelir.

BİST'te hedef fiyat analiz edilirken risksiz getiri oranı (Gösterge Tahvil veya TCMB Politika Faizi) ile hissenin ima ettiği getiri potansiyeli kıyaslanmalıdır. Kurumsal portföy yöneticileri, hisse senedi taşıma riskini alabilmek için risksiz faiz oranının üzerine en az 10-15 puanlık bir Özkaynak Risk Primi (ERP - Equity Risk Premium) ekler. Eğer analistlerin konsensüs hedef fiyatı risksiz faizin altında bir getiri vadediyorsa, hisse ucuz değil, makro modele göre pahalıdır.

Diğer kritik dinamik ise revizyon gecikmesidir (revision lag). Enflasyonist dönemlerde şirketler maliyetlerini ve cirolarını hızla yukarı taşırken, analist raporları çeyreklik bilançoların ardından güncellenir. Bu durum, hisse fiyatının hedef fiyatı aşmış gibi görünmesine (negatif getiri potansiyeli) yol açabilir. Bu tip durumlarda yatırımcı, [BİST 100 canlı tarama](https://bullsye.app/bist) verileri üzerinden hissenin piyasa çarpanlarının tarihsel ortalamalarına kıyasla nerede durduğunu teyit etmelidir.

Son olarak döviz kuru duyarlılığı göz ardı edilmemelidir. İhracatçı veya döviz bazlı gelir üreten şirketlerde kur projeksiyonlarındaki yukarı yönlü sapmalar, hedef fiyatların çok hızlı biçimde yukarı revize edilmesini tetikler. Buna karşın net döviz açığı olan şirketlerde kur şokları, İNA modellerindeki finansman giderlerini patlatarak hedef fiyatları eritir.

## 4. Adım Adım İcra Protokolü: Hedef Fiyata Dayalı Pozisyon İnşası

Hedef fiyata dayalı alım satım yapmak, salt bir rapordaki rakamı görüp piyasa emri göndermek değildir. Sermayeyi koruyan kurumsal bir icra protokolü şu adımları içermelidir:

*   **Adım 1: Getiri Potansiyeli Eşiğini Doğrulayın:** Cari spot fiyat ile konsensüs hedef fiyat arasındaki teorik marjın en az %35-40 bandında olduğunu teyit edin. Bu marjın altındaki potansiyeller işlem maliyeti, komisyon ve volatilite riski için yeterli güvenlik marjı (margin of safety) sunmaz.
*   **Adım 2: Model Tarihini ve Revizyon Yönünü Kontrol Edin:** İncelediğiniz hedef fiyat son 30 gün içinde mi yayımlandı? 90 günden eski hedef fiyatlar güncel makro verileri içermediği için "bayat veri" kabul edilir. Revizyonun yönü yukarı mı yoksa aşağı mı kırılmış, mutlaka [analist tavsiyeleri ve hedef fiyatları](https://bullsye.app/targets) üzerinden kontrol edin.
*   **Adım 3: Teknik Giriş Tetiği Belirleyin:** Temel değerleme hedefi belirler, ancak zamanlamayı teknik yapı yönetir. Hedef fiyatı yüksek olsa bile düşen trenddeki veya 200 günlük hareketli ortalamasının altındaki bir hisseye tek seferde girilmez. Destek onayları ve hacim artışı teknik tetik olarak kullanılır.
*   **Adım 4: Kademeli Emir ve Pozisyon Boyutu Kurgulayın:** Hedef fiyata olan mesafe genişse sermaye tek bir fiyattan kilitlenmez. Portföy büyüklüğüne göre toplam riskin maksimum %1-2'sini riske atacak şekilde lot adedi hesaplanır (ör. Sabit Kesirli Pozisyon Boyutlandırma).
*   **Adım 5: Dinamik Kâr Al ve Takip Eden Stop Entegrasyonu:** Hedef fiyata yaklaşıldıkça (%80-90 tamamlanma) pozisyonun üçte biri realize edilir. Kalan miktar için 20 günlük üssel hareketli ortalama (EMA) veya 2x ATR (Ortalama Gerçek Aralık) mesafeli takip eden stop (trailing stop) devreye sokulur.

💡 **İpucu:** Canlı skor için [fırsat masası](https://bullsye.app/firsatlar) · kurum hedefleri için [analist hedef fiyatları](https://bullsye.app/targets).

## 5. Yanlış Sinyaller, Analist Sapmaları ve Klasik Tuzaklar

Hedef fiyat verileriyle işlem yapan yatırımcıların en çok karşılaştığı tuzak, sell-side (satış tarafı) analist sapmasıdır. Aracı kurumlar, aracılık komisyonu üretme ve kurumsal finansman ilişkilerini koruma motivasyonuyla şirketler hakkında yapısal olarak daha iyimser olma eğilimindedir. Dünyada ve Türkiye'de yayımlanan raporların %75'inden fazlasının "Al" tavsiyesi taşıması bu durumun doğrudan kanıtıdır.

Bir diğer kritik yanılsama sürü psikolojisidir (herding behavior). Bir aracı kurum hedef fiyatı agresif şekilde artırdığında, diğer kurum analistleri model varsayımlarını radikal biçimde değiştirmeseler dahi geride kalmamak adına konsensüse yakın revizyonlar yapar. Bu durum konsensüs verisinde yapay bir şişkinlik yaratır. Gerçekten bağımsız modelleri yakalamak için kurumun geçmiş tahmin isabet oranı taranmalıdır.

"Ölü Hedef Fiyat" tuzağına da dikkat edilmelidir. Şirket kötü bir bilanço açıklamış, sektör krize girmiş ve fiyat %40 düşmüştür. Ancak analistler henüz resmi bir güncelleme yayımlamadığı için hissenin potansiyeli kağıt üzerinde %100 görünür. Bu tuzaktan kaçınmak için son bilanço sonrası güncellenmemiş kurum hedefleri derhal analiz havuzundan elenmelidir.

Ayrıca hedef fiyatın nakit yaratma kabiliyetiyle desteklenip desteklenmediği incelenmelidir. Şirket yüksek hedef fiyata sahip olabilir ancak serbest nakit akışı negatifse ve kârı temettüye dönüşmüyorsa değerleme kırılgandır. Bu kontrolü [temettü masası](https://bullsye.app/dividends) üzerinden nakit dağıtım disipliniyle teyit etmek, kâğıt üzerindeki kâr yanılsamasını ortadan kaldırır.

## 6. Risk Parametreleri ve Pozisyon Boyutlandırma Eşikleri

Hedef fiyat tek başına bir işlem gerekçesi olamaz; mutlaka katı bir risk yönetimi çerçevesine oturtulmalıdır. Portföy yöneticileri, hedef fiyata olan uzaklık ile üstlenilen riski simetrik biçimde dengeler. Aşağıdaki risk matrisi, kurumsal işlem masalarında hedef fiyata dayalı kurulan pozisyonlarda kullanılan parametrik eşikleri göstermektedir:

| Metrik / Parametre | Yüksek Güven (Conviction) | Orta Güven | Spekülatif / Düşük Güven |
| :--- | :--- | :--- | :--- |
| **Konsensüs Kapsamı** | ≥ 5 Bağımsız Analist | 2–4 Analist | 1 Analist veya Eski Rapor |
| **Minimum İma Edilen Potansiyel** | ≥ %45 | %30 – %45 | < %30 (Yetersiz Güvenlik) |
| **Risk/Kazanç Oranı (R:R)** | Minimum 1:3 | Minimum 1:2 | 1:1.5 altı (İşleme Girilmez) |
| **Maksimum Portföy Riski** | Portföyün %2.0'ı | Portföyün %1.0'ı | Portföyün %0.5'i |
| **Stop-Loss Mesafesi** | Cari Fiyatın %5 – %7 altı | %4 – %5 altı (Teknik Seviye) | %3 ATR Bazlı Sıkı Stop |
| **Kâr Realizasyon Eşiği** | Hedefin %90'ında %50 Satış | Hedefin %80'inde %50 Satış | Hedefin %70'inde Kademeli Çıkış |

Bu tabloyu uygularken anahtar kural Risk/Kazanç (R:R) oranıdır. Eğer bir hissenin hedef fiyatı 140 TL, spot fiyatı 100 TL ise potansiyel kazanç 40 TL'dir (%40). Bu pozisyonda göze alınan zarar (stop-loss seviyesi) 90 TL olarak kurgulanmışsa, risk 10 TL'dir. Buradaki R:R oranı 40/10 = 4.0'dır ve kurumsal olarak mükemmel bir işlem kurulumunu işaret eder. Ancak stop 80 TL'ye çekilirse R:R 2.0'a düşer ve sınır eşiğe geriler.

## 7. Bullsye Terminali ile Hedef Fiyat Doğrulama İş Akışı

Bullsye terminali, dağınık aracı kurum raporlarını tek tek okuma zahmetini ortadan kaldırarak kantitatif bir filtreleme altyapısı sunar. Ham hedef fiyat verisini alıp algoritmik bir doğrulama süzgecinden geçirmek için şu iş akışı izlenir:

İlk aşamada platformun hedef fiyat modülü açılarak ilgilenilen hissenin konsensüs dağılımı incelenir. Terminal üzerinde en yüksek hedef, en düşük hedef ve medyan değer grafik üzerinde görselleştirilir. Eğer en yüksek hedef ile en düşük hedef arasında %80'den fazla uçurum varsa, model varsayımlarında ciddi bir belirsizlik olduğu anlaşılır ve hisse inceleme listesinde daha düşük ağırlıkla puanlanır.

İkinci aşamada revizyon hızına (revision momentum) bakılır. Son 3 ay içinde hedef fiyatlar yukarı yönlü mü güncelleniyor, yoksa analistler kademeli olarak hedeflerini aşağı mı çekiyor? Bullsye terminali, hedef fiyat revizyonlarının ivmesini skorlayarak hissenin kurumsal tarafta ilgi kazanıp kazanmadığını anlık olarak gösterir.

Üçüncü aşamada hedef fiyat verisi, hissenin temel bilanço çarpanları ve momentum skorlarıyla çaprazlanır. Hedef fiyatı %60 getiri potansiyeli gösteren bir hisse, şayet Bullsye temel sağlık testlerinden düşük puan alıyorsa bu bir "değer tuzağı" (value trap) adayıdır. Böylece terminal, yatırımcının yalnızca analist iyimserliğine kapılmasını engelleyerek çok boyutlu bir teyit mekanizması sağlar.

## 8. Kurumsal Kontrol Listesi ve Karar Matrisi

Herhangi bir hisse senedinde hedef fiyata dayalı pozisyon açmadan önce aşağıdaki 8 maddelik kurumsal kontrol listesindeki tüm kutuların eksiksiz doğrulanması gerekir:

*   [ ] **1. Konsensüs Derinliği:** Hedef fiyat tek bir kurumun marjinal raporu mu, yoksa en az 3-4 farklı kurumun ortak konsensüsü mü?
*   [ ] **2. Zaman Aşımı Kontrolü:** İncelenen rapor en son bilanço döneminden sonra mı yayımlandı? (90 günü aşan raporlar geçersizdir).
*   [ ] **3. Makro Reel Getiri:** Sunulan nominal getiri potansiyeli, risksiz faiz oranı + %10 özkaynak risk primini aşıyor mu?
*   [ ] **4. Risk/Kazanç Oranı:** Kurulan pozisyonda teknik stop seviyesine olan uzaklık ile hedef fiyata olan mesafe en az 1:2.5 oranını veriyor mu?
*   [ ] **5. Şirket Borçluluk Yapısı:** Hedef fiyat hesaplanırken kullanılan Net Borç/FAVÖK çarpanı sürdürülebilir mi (3.0x altında mı)?
*   [ ] **6. Nakit Akış Uyumu:** Şirketin muhasebe kârı serbest nakit akımı ile destekleniyor mu?
*   [ ] **7. Teknik Zamanlama Tetiği:** Fiyat kritik hareketli ortalamaların üzerinde mi veya konsolidasyon kırılımı gerçekleşti mi?
*   [ ] **8. Çıkış Stratejisi:** Fiyat hedefe %90 yaklaştığında uygulanacak kâr al ve takip eden stop kuralları önceden tanımlandı mı?

Sonuç olarak, hisse hedef fiyatları doğru okunduğunda portföyün büyüme potansiyelini maksimize eden güçlü bir analitik pusuladır. Ancak bu pusulanın yanlış yöne sapmaması için analist yanlılıkları filtrelenmeli, makroekonomik dinamiklerle normalize edilmeli ve katı bir pozisyon boyutlandırma disipliniyle sahada icra edilmelidir.
