import sqlite3

def init_db():
    conn = sqlite3.connect('pharmacy.db')
    cursor = conn.cursor()

    # --- Таблица товаров ---
    cursor.execute('DROP TABLE IF EXISTS medicines')
    cursor.execute('''
        CREATE TABLE medicines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price INTEGER NOT NULL,
            category TEXT,
            description TEXT,
            image_url TEXT,
            in_stock INTEGER DEFAULT 1
        )
    ''')

    # --- Таблица заказов ---
    cursor.execute('DROP TABLE IF EXISTS orders')
    cursor.execute('''
        CREATE TABLE orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            items TEXT NOT NULL,
            total_price INTEGER NOT NULL,
            status TEXT DEFAULT 'new',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # images.weserv.nl — бесплатный CDN-прокси, снимает CORS и hotlink-защиту
    def w(url):
        return f"https://images.weserv.nl/?url={url}&w=400&h=300&fit=cover&output=jpg"

    meds = [
        ('Парацетамол', 250, 'обезболивающие',
         'Жаропонижающее и обезболивающее средство. Подходит взрослым и детям.',
         w('upload.wikimedia.org/wikipedia/commons/2/27/Paracetamol_%28Tylenol%29_Tablets.jpg'), 1),

        ('Нурофен', 1850, 'обезболивающие',
         'Ибупрофен 400 мг. Снимает боль, жар и воспаление.',
         w('upload.wikimedia.org/wikipedia/commons/a/a6/Ibuprofen_800mg.jpg'), 1),

        ('Аспирин', 450, 'обезболивающие',
         'Ацетилсалициловая кислота. Классическое обезболивающее и жаропонижающее.',
         w('upload.wikimedia.org/wikipedia/commons/9/96/Aspirin-Bayer.jpg'), 1),

        ('Мукалтин', 300, 'кашель',
         'Отхаркивающее средство на растительной основе. При влажном кашле.',
         w('upload.wikimedia.org/wikipedia/commons/b/b9/Marshmallow_root_medicine.jpg'), 1),

        ('Амброксол', 750, 'кашель',
         'Разжижает мокроту и облегчает её выведение при бронхите.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Ambroxol.jpg/320px-Ambroxol.jpg'), 1),

        ('Називин', 1200, 'насморк',
         'Оксиметазолин. Быстро снимает заложенность носа на 12 часов.',
         w('upload.wikimedia.org/wikipedia/commons/7/70/Nasal_spray.jpg'), 1),

        ('Аквамарис', 900, 'насморк',
         'Морская вода для промывания носа. Безопасен для детей с рождения.',
         w('upload.wikimedia.org/wikipedia/commons/7/70/Nasal_spray.jpg'), 1),

        ('Витамин C', 1500, 'витамины',
         'Аскорбиновая кислота 500 мг. Укрепляет иммунитет, антиоксидант.',
         w('upload.wikimedia.org/wikipedia/commons/e/e3/Redoxon_vitamin_C_tablets.jpg'), 1),

        ('Витамин D3', 2200, 'витамины',
         '1000 МЕ холекальциферола. Поддерживает кости, иммунитет и настроение.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Cholecalciferol_%28Vitamin_D3%29_Pills.jpg/320px-Cholecalciferol_%28Vitamin_D3%29_Pills.jpg'), 1),

        ('Омега-3', 3500, 'витамины',
         'Рыбий жир высокой очистки. Для сердца, мозга и суставов.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Omega3.jpg/320px-Omega3.jpg'), 1),

        ('Активированный уголь', 150, 'пищеварение',
         'Энтеросорбент при отравлениях, метеоризме и диарее.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Activated_Carbon.jpg/320px-Activated_Carbon.jpg'), 1),

        ('Смекта', 1100, 'пищеварение',
         'Диосмектит. Защищает слизистую желудка, помогает при диарее.',
         w('upload.wikimedia.org/wikipedia/commons/4/45/Diosmectite_powder.jpg'), 1),

        ('Лоратадин', 650, 'аллергия',
         'Антигистаминное 10 мг. Против аллергии, насморка, крапивницы.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Loratadine_10_mg_oral_tablet.jpg/320px-Loratadine_10_mg_oral_tablet.jpg'), 1),

        ('Зиртек', 1800, 'аллергия',
         'Цетиризин. Современный антигистамин без сонливости.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Cetirizine_10mg_Tablets.jpg/320px-Cetirizine_10mg_Tablets.jpg'), 1),

        ('Но-Шпа', 900, 'спазмолитики',
         'Дротаверин. Снимает спазмы кишечника, желчного пузыря и матки.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/a/ab/No-shpa.jpg/320px-No-shpa.jpg'), 1),

        ('Валерьяна', 400, 'успокоительные',
         'Экстракт корня валерианы. Мягкое успокоительное, улучшает сон.',
         w('upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Valerian_officinalis_flowers.jpg/320px-Valerian_officinalis_flowers.jpg'), 1),
    ]

    cursor.executemany(
        'INSERT INTO medicines (name, price, category, description, image_url, in_stock) VALUES (?, ?, ?, ?, ?, ?)',
        meds
    )

    conn.commit()
    conn.close()
    print("✅ База данных pharmacy.db успешно создана с товарами и таблицей заказов!")

if __name__ == "__main__":
    init_db()