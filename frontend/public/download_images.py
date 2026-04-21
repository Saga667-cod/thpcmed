import urllib.request
import os
import time

os.makedirs('med_images', exist_ok=True)

# Один запрос каждые 3 секунды — Wikipedia не заблокирует
IMAGES = {
    'med_mukaltin.jpg':  'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Althaea_officinalis_a1.jpg/400px-Althaea_officinalis_a1.jpg',
    'med_ambroxol.jpg':  'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Ambroxol_30_mg_Tab.jpg/400px-Ambroxol_30_mg_Tab.jpg',
    'med_spray.jpg':     'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Otrivin_Nasal_Spray.jpg/400px-Otrivin_Nasal_Spray.jpg',
    'med_vitaminc.jpg':  'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Vitamines.jpg/400px-Vitamines.jpg',
    'med_vitamind.jpg':  'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Cholecalciferol_%28Vitamin_D3%29_Pills.jpg/400px-Cholecalciferol_%28Vitamin_D3%29_Pills.jpg',
    'med_omega.jpg':     'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/2018_FIFA_World_Cup_squads_-_ages_%281%29.png/400px-2018_FIFA_World_Cup_squads_-_ages_%281%29.png',
    'med_charcoal.jpg':  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Activated_Carbon.jpg/400px-Activated_Carbon.jpg',
    'med_loratadin.jpg': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Loratadine_10_mg_oral_tablet.jpg/400px-Loratadine_10_mg_oral_tablet.jpg',
    'med_noshpa.jpg':    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Drotaverine_tablets_40_mg.jpg/400px-Drotaverine_tablets_40_mg.jpg',
    'med_valerian.jpg':  'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Valerian_officinalis_flowers.jpg/400px-Valerian_officinalis_flowers.jpg',
    'med_smecta.jpg':    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Diosmectite_powder.jpg/400px-Diosmectite_powder.jpg',
}

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'image/webp,image/apng,image/*,*/*',
    'Referer': 'https://en.wikipedia.org/',
}

total = len(IMAGES)
for i, (filename, url) in enumerate(IMAGES.items(), 1):
    path = os.path.join('med_images', filename)
    if os.path.exists(path):
        print(f"[{i}/{total}] ⏭  {filename} — уже есть")
        continue

    print(f"[{i}/{total}] Скачиваю {filename}...", end=' ', flush=True)
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = resp.read()
        with open(path, 'wb') as f:
            f.write(data)
        print(f"✅ {len(data)//1024} KB")
    except Exception as e:
        print(f"❌ {e}")

    # Пауза 3 секунды — Wikipedia не заблокирует
    if i < total:
        time.sleep(3)

print("\n✅ Готово! Папка med_images/ в public/")