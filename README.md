# Romantik görüş dəvəti

Telefon üçün hazırlanmış interaktiv görüş dəvəti: dəvət, tarix/saat seçimi, yemək seçimi və yekun plan.

## Texnologiyalar

- Saf HTML, CSS və JavaScript
- Supabase REST API və Row Level Security
- Vercel statik hosting

## Supabase

`supabase/migrations/202608300001_create_date_responses.sql` miqrasiyasını tətbiq edin. Sonra `config.js` daxilində layihənin URL-i və publishable key-i yazın. Publishable key brauzer üçün nəzərdə tutulub; secret/service-role key istifadə etməyin.

RLS siyasəti anonim istifadəçiyə yalnız yeni cavab əlavə etməyə icazə verir. Cavabları oxumaq, dəyişmək və silmək icazəsi verilmir.

## İşə salmaq

Heç bir build addımı yoxdur. `index.html` statik hostda birbaşa işləyir.
