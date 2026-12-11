---
slug: kaldirac-nedir
category: kripto-risk
categoryTitle: Kripto & Risk Yönetimi
title: 'Kaldıraç Nedir? Kaldıraçlı İşlem, Likidasyon Fiyatı ve Pozisyon Büyüklüğü Hesabı'
description: 'Kaldıraç nedir, 10x kaldıraç ne demek, likidasyon fiyatı nasıl hesaplanır? Teminat, fonlama ücreti, pozisyon büyüklüğü hesabı, örnek senaryolar ve kaldıraçlı işlemde riski sınırlamanın yolları.'
keywords:
  - kaldıraç nedir
  - kaldıraçlı işlem
  - likidasyon nedir
  - 10x kaldıraç
  - kripto kaldıraç riski
  - likidasyon fiyatı hesaplama
  - kaldıraçlı işlem nedir
  - pozisyon büyüklüğü hesaplama
level: orta
publishedAt: '2026-11-04'
updatedAt: '2026-12-11'
readingMinutes: 9
toolCta:
  href: /crypto
  label: Kripto Piyasasını Aç
  blurb: Kripto fiyatlarını, oynaklığı ve teknik durumu canlı izleyin.
faqs:
  - question: 10x kaldıraç ne demek?
    answer: Hesabınızdaki paranın 10 katı büyüklüğünde pozisyon açmak demektir. Fiyat yüzde 1 hareket ederse kâr veya zararınız yüzde 10 olur.
  - question: Likidasyon nedir?
    answer: Zarar teminatınızı tüketecek seviyeye geldiğinde pozisyonunuzun otomatik olarak kapatılmasıdır. Teminatın tamamını veya büyük kısmını kaybedersiniz.
  - question: Yeni başlayanlar kaldıraç kullanmalı mı?
    answer: Genellikle önerilmez. Kaldıraç küçük fiyat hareketlerini büyük kayıplara dönüştürür; önce kaldıraçsız deneyim kazanmak daha güvenlidir.
  - question: 'Kaldıraçta fonlama ücreti nedir?'
    answer: 'Kripto vadeli işlemlerde (perpetual futures) uzun ve kısa pozisyonlar arasında belirli aralıklarla ödenen ücrettir. Pozisyonu uzun süre açık tutmak, fiyat yerinde saysa bile bu ücret nedeniyle maliyet yaratabilir.'
---

## Kaldıraç nedir?

Kaldıraç, hesabınızdaki paradan daha büyük bir pozisyon açmanızı sağlar. Örneğin 1.000 TL teminatla **10x** kaldıraç kullanırsanız 10.000 TL'lik pozisyon açarsınız.

Kaldıraç hem kârı hem zararı aynı oranda büyütür.

## Örnek

1.000 TL teminat, 10x kaldıraç, 10.000 TL pozisyon.

- Fiyat **%5 yükselirse:** Kâr 500 TL, teminatınıza göre **%50 getiri**.
- Fiyat **%5 düşerse:** Zarar 500 TL, teminatınızın **yarısı gider**.
- Fiyat **%10 düşerse:** Teminatın tamamı erir; pozisyon likide olur.

## Likidasyon nedir?

Zararınız teminatınıza yaklaştığında borsa veya aracı kurum pozisyonu otomatik kapatır. Buna **likidasyon** denir. Kaldıraç ne kadar yüksekse likidasyon fiyatı o kadar yakındır:

- 2x kaldıraçta yaklaşık %50 ters hareket
- 10x kaldıraçta yaklaşık %10 ters hareket
- 50x kaldıraçta yaklaşık %2 ters hareket

Kripto piyasasında %2-5'lik hareketler gün içinde sıkça görülür.

## Kaldıraç nerelerde kullanılır?

- **Kripto vadeli işlemler (futures)**
- **VİOP:** Borsa İstanbul'daki vadeli işlem ve opsiyon piyasası. Ayrıntılar için [VİOP rehberi](/blog/viop-nedir-nasil-islem-yapilir).
- **Forex:** Döviz çiftlerinde kaldıraçlı işlemler

## Riski azaltmak için

- Düşük kaldıraç kullanın veya hiç kullanmayın.
- Her işlemde kaybetmeyi göze aldığınız tutarı önceden belirleyin; birçok yatırımcı tek işlemde sermayesinin %1-2'sinden fazlasını riske atmaz.
- Mutlaka [zarar kes (stop-loss)](/egitim/kripto-risk/kripto-stop-loss-nereye-konur) emri kullanın.
- Önemli seviyelere [fiyat alarmı](/alerts) kurun.

Kaldıraçlı ürünlerde bireysel yatırımcıların büyük çoğunluğu zarar eder.

## Likidasyon fiyatı yaklaşık nasıl hesaplanır?

Basitleştirilmiş formül (işlem ücretleri ve bakım teminatı hariç):

- **Uzun (long) pozisyon:** Likidasyon fiyatı ≈ Giriş fiyatı × (1 − 1 / Kaldıraç)
- **Kısa (short) pozisyon:** Likidasyon fiyatı ≈ Giriş fiyatı × (1 + 1 / Kaldıraç)

Örnek: Bitcoin'e 60.000 dolardan 10x uzun pozisyon açtınız. Likidasyon fiyatı ≈ 60.000 × 0,9 = **54.000 dolar**. Gerçekte borsalar bakım teminatı istediği için likidasyon bu seviyeden biraz önce gelir. Aynı pozisyonu 25x ile açsaydınız likidasyon fiyatı ≈ 57.600 dolar olurdu; yalnızca yüzde 4'lük bir düşüş yeterdi.

## Pozisyon büyüklüğü: kaldıraçtan daha önemli olan

Profesyonel yatırımcılar "kaç kat kaldıraç?" yerine "bu işlemde en fazla ne kadar kaybederim?" sorusuyla başlar:

1. Toplam sermayenizi belirleyin: örneğin 50.000 TL.
2. Tek işlemde riske atacağınız oranı seçin: yüzde 1, yani 500 TL.
3. Zarar kes seviyesini belirleyin: giriş fiyatından yüzde 4 aşağısı.
4. Pozisyon büyüklüğü = Riske atılan tutar / Zarar kes mesafesi = 500 / 0,04 = **12.500 TL**.

Bu hesapta kaldıraç sadece bir araçtır. 12.500 TL'lik pozisyonu 5.000 TL teminat ve 2,5x kaldıraçla da açabilirsiniz; zarar kes çalışırsa kaybınız yine 500 TL ile sınırlı kalır. Sorun, zarar kes kullanmadan yüksek kaldıraçla tüm teminatı tek işleme koymaktır.

## Kaldıracın gizli maliyetleri

- **Fonlama ücretleri:** Kripto vadeli işlemlerde pozisyon açık kaldıkça belirli aralıklarla ödenir ya da alınır.
- **İşlem ücretleri:** Pozisyon büyüklüğü üzerinden hesaplanır. 10x kaldıraçta, teminatınıza göre on kat daha fazla işlem ücreti ödersiniz.
- **Kayma (slippage):** Sert hareketlerde zarar kes emirleri beklediğiniz fiyattan daha kötü bir fiyattan gerçekleşebilir.

## Sık yapılan hatalar

- **Zarar eden pozisyona teminat eklemek:** Likidasyonu ertelemek için sürekli teminat eklemek, küçük bir zararı büyük bir kayba çevirir.
- **Kayıpları hemen geri kazanmaya çalışmak:** Zarardan sonra kaldıracı artırmak en yaygın hesap sıfırlama sebebidir.
- **Volatiliteyi hesaba katmamak:** Günde yüzde 8-10 oynayabilen bir altcoinde 10x kaldıraç, olağan bir gün içi dalgalanmada bile likidasyon demektir.

Kripto piyasasında günün en çok hareket eden coinlerini ve analiz skorlarını [kripto fırsatlar](/firsatlar) ekranında görebilirsiniz. Volatil varlıklarda giriş ve çıkış seviyelerinize [fiyat alarmı](/egitim/borsa-temelleri/hisse-alarmi-nasil-kurulur) kurmak, ekran başında olmadığınız anlarda da haberdar olmanızı sağlar.

Bu içerik eğitim amaçlıdır, yatırım tavsiyesi değildir.
